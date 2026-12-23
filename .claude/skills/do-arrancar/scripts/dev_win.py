#!/usr/bin/env python3
"""Arranca o para la aplicación en local, en Windows. En otro sistema se usa dev.py.

python dev_win.py start [--port N] [--carpeta RUTA] [--no-abrir]
python dev_win.py stop [--este] [--carpeta RUTA]
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser
from pathlib import Path

DOCKER_PROJECT = "fabrica"  # El `name` de compose.yaml, el mismo en todos los worktrees.
FIRST_PORT = 4200
PORTS_TO_TRY = 50
WAIT_SECONDS = 120


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    if os.name != "nt":
        sys.exit("Error: este script es solo para Windows. Usa dev.py, en la raíz del repositorio.")

    parser = argparse.ArgumentParser(description="Arranca o para la aplicación en local.")
    parser.add_argument("action", choices=["start", "stop"])
    parser.add_argument("--port", type=int, default=FIRST_PORT, help="primer puerto que se prueba")
    parser.add_argument("--este", action="store_true", help="para solo el frontend de esta carpeta")
    parser.add_argument("--no-abrir", action="store_true", help="no abre el navegador")
    parser.add_argument("--carpeta", type=Path, default=Path.cwd(), help="carpeta que se arranca o se para")
    args = parser.parse_args()

    root = repository_root(args.carpeta)
    if args.action == "start":
        create_env(root)
        start_back(root, not args.no_abrir)
        start_front(root, args.port, not args.no_abrir)
    else:
        stop(root, args.este)


def repository_root(folder: Path) -> Path:
    root = output("git", "-C", str(folder), "rev-parse", "--show-toplevel")
    if not root or not (Path(root) / "frontend" / "angular.json").exists():
        sys.exit(f"Error: {folder} no está dentro del repositorio de la fábrica.")
    return Path(root)


def create_env(root: Path) -> None:
    env = root / ".env"
    if not env.exists():
        shutil.copyfile(root / ".env.example", env)
        print("Creado .env desde .env.example.")


# --- Backend ---


def start_back(root: Path, open_it: bool) -> None:
    url = back_url()
    if url and fetch(url) is not None:
        print(f"Backend:  ya estaba arrancado, en {url}")
        warn_if_back_differs(root)
    else:
        run("docker", "compose", "up", "-d", "--build", cwd=root)
        print("Esperando al backend...")
        url = wait_for_back()
        print(f"Backend:  {url}")
    if open_it:
        webbrowser.open(f"{url}/swagger-ui/index.html")


def warn_if_back_differs(root: Path) -> None:
    """Todas las carpetas comparten el backend: el que está en marcha puede ser el de otra rama."""
    base = output("git", "-C", str(root), "merge-base", "HEAD", "develop")
    changed = base and output("git", "-C", str(root), "diff", "--name-only", base, "--", "backend")
    new = output("git", "-C", str(root), "ls-files", "--others", "--exclude-standard", "--", "backend")
    if changed or new:
        print("AVISO: esta rama cambia el backend, y el que está en marcha puede ser el de otra carpeta.")
        print(f'       Para usar el de esta: docker compose --project-directory "{root}" up -d --build')


def wait_for_back() -> str:
    for _ in range(WAIT_SECONDS):
        url = back_url()
        if url and fetch(url) is not None:
            return url
        time.sleep(1)
    sys.exit("Error: el backend no responde. Mira: docker logs fabrica-backend-1")


def back_url() -> str | None:
    """La URL del backend, o None si su contenedor no está en marcha."""
    ports = output(
        "docker", "ps", "--format", "{{.Ports}}",
        "--filter", f"label=com.docker.compose.project={DOCKER_PROJECT}",
        "--filter", "label=com.docker.compose.service=backend",
    )
    match = re.search(r":(\d+)->8080", ports)
    return f"http://localhost:{match[1]}" if match else None


# --- Frontend ---


def start_front(root: Path, first_port: int, open_it: bool) -> None:
    for front in front_processes([root]):
        if front["port"]:
            url = f"http://localhost:{front['port']}"
            print("Frontend: ya estaba arrancado.")
            print_result(root, url)
            if open_it:
                webbrowser.open(url)
            return

    frontend = root / "frontend"
    if not (frontend / "node_modules").is_dir():
        run("npm", "ci", cwd=frontend)

    port = free_port(first_port)
    if port != first_port:
        print(f"El puerto {first_port} está ocupado por {port_owner(first_port)}: se usa el {port}.")
    process = launch_front(frontend, port)
    print("Esperando al frontend...")
    wait_for_front(frontend, process)
    url = f"http://localhost:{port}"
    print_result(root, url)
    if open_it:
        webbrowser.open(url)


def launch_front(frontend: Path, port: int) -> subprocess.Popen:
    """Arranca ng serve separado de esta terminal, para que siga en marcha al acabar el script."""
    log = front_log_path(frontend)
    log.parent.mkdir(exist_ok=True)
    with log.open("w") as file:
        return subprocess.Popen(
            [find_program("npm"), "start", "--", "--port", str(port)],
            cwd=frontend,
            stdin=subprocess.DEVNULL,
            stdout=file,
            stderr=subprocess.STDOUT,
            creationflags=subprocess.CREATE_NO_WINDOW,
        )


def wait_for_front(frontend: Path, process: subprocess.Popen) -> None:
    for _ in range(WAIT_SECONDS):
        log = front_log(frontend)
        if "Local:" in log:
            return
        if "bundle generation failed" in log or process.poll() is not None:
            break
        time.sleep(1)
    kill(process.pid)
    print(front_log(frontend)[-4000:], file=sys.stderr)
    sys.exit("Error: el frontend no ha arrancado. Arriba está su log.")


def front_log_path(frontend: Path) -> Path:
    return frontend / ".angular" / "dev-server.log"


def front_log(frontend: Path) -> str:
    text = front_log_path(frontend).read_text(encoding="utf-8", errors="replace")
    # ng serve escribe colores ANSI también en un fichero y parten el texto buscado.
    return re.sub(r"\x1b\[[0-9;]*m", "", text)


def print_result(root: Path, url: str) -> None:
    print(f"Frontend: {url}")
    print(f"Rama:     {output('git', '-C', str(root), 'branch', '--show-current') or '(sin rama)'}")
    print(f"Carpeta:  {root}")


# --- Parar ---


def stop(root: Path, only_this: bool) -> None:
    fronts = front_processes([root] if only_this else worktrees(root))
    for front in fronts:
        kill(front["pid"])
        print(f"Frontend parado: puerto {front['port'] or '(sin abrir)'}, {front['root']}")
    if not fronts:
        print("No había ningún frontend arrancado.")

    ports = {front["port"] for front in fronts if front["port"]}
    if not only_this:
        # Sin compose.yaml: así no hace falta el .env. No borra el volumen de MariaDB.
        containers = output(
            "docker", "ps", "-aq", "--filter", f"label=com.docker.compose.project={DOCKER_PROJECT}"
        )
        if containers:
            run("docker", "compose", "-p", DOCKER_PROJECT, "down", cwd=Path.home())
            print("Contenedores parados. Los datos de MariaDB se conservan.")
        else:
            print("No había contenedores en marcha.")
        ports |= {FIRST_PORT, 8080}

    time.sleep(1)
    for port in sorted(ports):
        if port_in_use(port):
            print(f"Puerto {port}: ocupado por {port_owner(port)}. No se ha tocado.")
        else:
            print(f"Puerto {port}: libre.")


def worktrees(root: Path) -> list[Path]:
    lines = output("git", "-C", str(root), "worktree", "list", "--porcelain").splitlines()
    return [Path(line[len("worktree "):]) for line in lines if line.startswith("worktree ")]


# --- Procesos y puertos ---


def front_processes(roots: list[Path]) -> list[dict]:
    """Los ng serve de esas carpetas, también los que no arrancó este script, con su puerto."""
    fronts = []
    for process in powershell_json(
        "$ports = @{}; Get-NetTCPConnection -State Listen | ForEach-Object { $ports[[int]$_.OwningProcess] = $_.LocalPort };"
        "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object {"
        " [pscustomobject]@{ pid = $_.ProcessId; line = $_.CommandLine; port = $ports[[int]$_.ProcessId] } }"
    ):
        line = (process["line"] or "").replace("/", "\\").lower()
        if "ng.js" not in line or " serve" not in line:
            continue
        for root in roots:
            # Con la barra final, la carpeta principal no se confunde con sus worktrees.
            if f"{root}\\frontend\\".replace("/", "\\").lower() in line:
                fronts.append({"pid": process["pid"], "port": process["port"], "root": root})
    return fronts


def free_port(first: int) -> int:
    for port in range(first, first + PORTS_TO_TRY):
        if not port_in_use(port):
            return port
    sys.exit(f"Error: no hay ningún puerto libre entre {first} y {first + PORTS_TO_TRY - 1}.")


def port_in_use(port: int) -> bool:
    for family, address in ((socket.AF_INET, "127.0.0.1"), (socket.AF_INET6, "::1")):
        with socket.socket(family, socket.SOCK_STREAM) as connection:
            connection.settimeout(0.5)
            if connection.connect_ex((address, port)) == 0:
                return True
    return False


def port_owner(port: int) -> str:
    owners = powershell_json(
        f"Get-NetTCPConnection -State Listen -LocalPort {port} | Select-Object -First 1 | ForEach-Object {{"
        " $p = Get-CimInstance Win32_Process -Filter \"ProcessId=$($_.OwningProcess)\";"
        " [pscustomobject]@{ pid = $p.ProcessId; name = $p.Name; line = $p.CommandLine } }"
    )
    if not owners:
        return "otro programa"
    owner = owners[0]
    folder = re.search(r"([a-z]:\\[^\"]*?)\\node_modules\\", owner["line"] or "", re.IGNORECASE)
    return f"{owner['name']} (pid {owner['pid']}{', ' + folder[1] if folder else ''})"


def powershell_json(script: str) -> list[dict]:
    text = output(
        "powershell", "-NoProfile", "-Command",
        "[Console]::OutputEncoding = [Text.Encoding]::UTF8; $ErrorActionPreference = 'SilentlyContinue';"
        f"ConvertTo-Json -Compress -InputObject @({script})",
    )
    return json.loads(text) if text else []


def kill(pid: int) -> None:
    # Con /T caen también los procesos hijos, como el de esbuild.
    subprocess.run(["taskkill", "/PID", str(pid), "/T", "/F"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


# --- Utilidades ---


def find_program(name: str) -> str:
    # npm es npm.cmd, y subprocess solo lo encuentra con su ruta completa.
    return shutil.which(name) or sys.exit(f"Error: no se encuentra {name}. ¿Está instalado?")


def run(program: str, *args: str, cwd: Path) -> None:
    sys.stdout.flush()
    result = subprocess.run([find_program(program), *args], cwd=cwd)
    if result.returncode != 0:
        sys.exit(f"Error: ha fallado {program} {' '.join(args)}")


def output(program: str, *args: str) -> str:
    """Lo que escribe el comando, o un texto vacío si falla."""
    result = subprocess.run(
        [find_program(program), *args],
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        encoding="utf-8",
        errors="replace",
    )
    return result.stdout.strip() if result.returncode == 0 else ""


def fetch(url: str) -> str | None:
    """El cuerpo de la respuesta, también si es un error HTTP, o None si nadie responde."""
    try:
        with urllib.request.urlopen(url, timeout=5) as response:
            return response.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as error:
        return error.reason
    except OSError:
        return None


if __name__ == "__main__":
    main()
