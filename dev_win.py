#!/usr/bin/env python3
"""Arranca o para la aplicación en local: python dev_win.py start | stop (versión para Windows de dev.py)"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import signal
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FRONTEND = ROOT / "frontend"
FRONT_PID = FRONTEND / ".angular" / "dev-server.pid"
FRONT_LOG = FRONTEND / ".angular" / "dev-server.log"
FRONT_URL = "http://localhost:4200"
WAIT_SECONDS = 120
IS_WINDOWS = os.name == "nt"


def main() -> None:
    parser = argparse.ArgumentParser(description="Arranca o para la aplicación en local.")
    parser.add_argument("action", choices=["start", "stop"])
    action = parser.parse_args().action

    if action == "start":
        create_env()
        start_back()
        start_front()
    else:
        stop_front()
        # docker compose necesita las variables del .env también para parar.
        create_env()
        run("docker", "compose", "down")


def create_env() -> None:
    env = ROOT / ".env"
    if not env.exists():
        shutil.copyfile(ROOT / ".env.example", env)
        print("Creado .env desde .env.example.")


# --- Backend ---


def start_back() -> None:
    url = back_url()
    if url and fetch(url) is not None:
        print("Backend:  ya estaba arrancado.")
    else:
        run("docker", "compose", "up", "-d", "--build")
        print("Esperando al backend...")
        url = wait_for_back()
        print(f"Backend:  {url}")
    open_browser(f"{url}/swagger-ui/index.html")


def wait_for_back() -> str:
    for _ in range(WAIT_SECONDS):
        url = back_url()
        if url and fetch(url) is not None:
            return url
        time.sleep(1)
    sys.exit("Error: el backend no responde. Mira: docker compose logs backend")


def back_url() -> str | None:
    """La URL del backend, o None si su contenedor no está en marcha."""
    address = output("docker", "compose", "port", "backend", "8080")
    return f"http://localhost:{address.rsplit(':', 1)[1]}" if ":" in address else None


# --- Frontend ---


def start_front() -> None:
    if front_process() or "<hg-root" in (fetch(FRONT_URL) or ""):
        print("Frontend: ya estaba arrancado.")
        open_browser(FRONT_URL)
        return

    if not (FRONTEND / "node_modules").is_dir():
        run("npm", "ci", cwd=FRONTEND)
    launch_front()
    print("Esperando al frontend...")
    wait_for_front()
    print(f"Frontend: {FRONT_URL}")


def launch_front() -> None:
    """Arranca ng serve separado de esta terminal, para que siga en marcha al acabar el script."""
    FRONT_PID.parent.mkdir(exist_ok=True)
    if IS_WINDOWS:
        detached = {"creationflags": subprocess.CREATE_NO_WINDOW}
    else:
        detached = {"start_new_session": True}

    with FRONT_LOG.open("w") as log:
        process = subprocess.Popen(
            [find_program("npm"), "start", "--", "-o"],
            cwd=FRONTEND,
            stdin=subprocess.DEVNULL,
            stdout=log,
            stderr=subprocess.STDOUT,
            **detached,
        )
    FRONT_PID.write_text(str(process.pid))


def wait_for_front() -> None:
    for _ in range(WAIT_SECONDS):
        if "Local:" in front_log():
            return
        if not front_process():
            break
        time.sleep(1)
    print(front_log(), file=sys.stderr)
    if front_process():
        stop_front()
    sys.exit("Error: el frontend no ha arrancado.")


def stop_front() -> None:
    pid = front_process()
    if pid is None:
        print("El frontend no estaba arrancado con este script.")
    else:
        # npm lanza ng serve como proceso hijo: hay que parar los 2.
        if IS_WINDOWS:
            run("taskkill", "/PID", str(pid), "/T", "/F")
        else:
            os.killpg(pid, signal.SIGTERM)
        print("Frontend parado.")
    if FRONT_PID.exists():
        FRONT_PID.unlink()


def front_process() -> int | None:
    """El pid del frontend que arrancó este script, o None si ya no está en marcha."""
    if not FRONT_PID.exists():
        return None
    pid = FRONT_PID.read_text().strip()
    # Se mira también el programa, porque el sistema puede dar el mismo pid a otro proceso.
    if IS_WINDOWS:
        running = "cmd.exe" in output("tasklist", "/FI", f"PID eq {pid}", "/NH")
    else:
        running = "npm" in output("ps", "-o", "command=", "-p", pid)
    return int(pid) if running else None


def front_log() -> str:
    text = FRONT_LOG.read_text(encoding="utf-8", errors="replace")
    # En Windows, ng serve escribe colores ANSI también en un fichero y parten el texto buscado.
    return re.sub(r"\x1b\[[0-9;]*m", "", text)


# --- Utilidades ---


def find_program(name: str) -> str:
    # En Windows, npm es npm.cmd, y subprocess solo lo encuentra con su ruta completa.
    return shutil.which(name) or sys.exit(f"Error: no se encuentra {name}. ¿Está instalado?")


def run(program: str, *args: str, cwd: Path = ROOT) -> None:
    result = subprocess.run([find_program(program), *args], cwd=cwd)
    if result.returncode != 0:
        sys.exit(f"Error: ha fallado {program} {' '.join(args)}")


def output(program: str, *args: str) -> str:
    """Lo que escribe el comando, o un texto vacío si falla."""
    result = subprocess.run(
        [find_program(program), *args],
        cwd=ROOT,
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


def open_browser(url: str) -> None:
    if not webbrowser.open(url):
        print(f"No se ha podido abrir el navegador: {url}")


if __name__ == "__main__":
    main()
