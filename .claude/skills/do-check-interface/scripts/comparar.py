"""Compara las medidas de cada pantalla antes y después, y escribe el informe.

python comparar.py comparar <carpeta>   lee <pantalla>-antes.json y -despues.json, y escribe cambios.json
python comparar.py informe <carpeta>    escribe informe.html con cambios.json ya clasificado
"""

from __future__ import annotations

import json
import sys
from difflib import SequenceMatcher
from pathlib import Path

TOLERANCIA = 0.5  # px: por debajo no se ve.
DESALINEADO_MAXIMO = 12  # px: por encima ya no parece un descuido, sino otra colocación.
CLASES = {"fallo": "Fallo", "duda": "Duda", "arreglado": "Arreglado", "esperada": "Esperada"}


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    if len(sys.argv) != 3 or sys.argv[1] not in ("comparar", "informe"):
        sys.exit(__doc__)
    carpeta = Path(sys.argv[2])
    comparar(carpeta) if sys.argv[1] == "comparar" else informe(carpeta)


# --- Comparar ---


def comparar(carpeta: Path) -> None:
    pantallas = sorted(f.name[: -len("-despues.json")] for f in carpeta.glob("*-despues.json"))
    if not pantallas:
        sys.exit(f"Error: no hay ningún <pantalla>-despues.json en {carpeta}")
    cambios, numero = [], 0
    for pantalla in pantallas:
        antes, despues = (leer(carpeta / f"{pantalla}-{lado}.json") for lado in ("antes", "despues"))
        for lado in ("antes", "despues"):
            if not (carpeta / f"{pantalla}-{lado}.png").exists():
                sys.exit(f"Error: falta la captura {pantalla}-{lado}.png")
        if antes["ventana"] != despues["ventana"]:
            sys.exit(f"Error: {pantalla} está capturada con dos tamaños de ventana distintos.")
        encontrados = diferencias(antes["elementos"], despues["elementos"])
        for cambio in encontrados:
            numero += 1
            cambios.append({"n": numero, "pantalla": pantalla, **cambio, "clase": "", "explicacion": "", "fichero": ""})
        print(f"\n{pantalla}: {len(encontrados) or 'sin'} diferencias")
        for c in cambios[len(cambios) - len(encontrados):]:
            print(f"  {c['n']}. [{c['tipo']}] {c['elemento']}: {c['detalle']}")
    ventana = leer(carpeta / f"{pantallas[0]}-despues.json")["ventana"]
    escribir(carpeta / "cambios.json", {"titulo": "", "ventana": ventana, "pantallas": pantallas, "cambios": cambios})


def diferencias(antes: list[dict], despues: list[dict]) -> list[dict]:
    pares = emparejar(antes, despues)
    inverso = {a: d for d, a in pares.items()}
    lista: list[dict] = []

    for d, a in pares.items():
        lineas = [
            f"{nombre}: {valor(nombre, antes[a]['estilo'][nombre])} → {valor(nombre, nuevo)}"
            for nombre, nuevo in despues[d]["estilo"].items()
            if nuevo != antes[a]["estilo"][nombre] and not heredado(nombre, d, a, antes, despues, pares)
        ]
        medida = [
            f"{nombre}: {antes[a]['caja'][i]:g} → {despues[d]['caja'][i]:g} px"
            for nombre, i in (("ancho", 2), ("alto", 3))
            if abs(antes[a]["caja"][i] - despues[d]["caja"][i]) > TOLERANCIA
        ]
        # Si solo cambia la medida y también la de un hijo, la causa está en el hijo.
        if lineas or (medida and not cambia_un_hijo(d, antes, despues, pares)):
            lista.append(cambio("cambiado", nombre_de(despues[d]), "; ".join(lineas + medida), antes[a]["caja"], despues[d]["caja"]))

    for d, e in enumerate(despues):
        if d not in pares and (e["padre"] in pares or e["padre"] == -1):
            lista.append(cambio("nuevo", nombre_de(e), "no estaba antes", None, e["caja"]))
    for a, e in enumerate(antes):
        if a not in inverso and (e["padre"] in inverso or e["padre"] == -1):
            lista.append(cambio("quitado", nombre_de(e), "ya no está", e["caja"], None))

    lista += movidos(antes, despues, pares) + desalineados(antes, despues, pares) + problemas(antes, despues, pares)
    return lista


def emparejar(antes: list[dict], despues: list[dict]) -> dict[int, int]:
    """Qué elemento de antes es cada elemento de después: primero por contenido y luego por su sitio en el padre."""
    clave = lambda e: (e["etiqueta"], e["texto"], e["clases"].split(" ")[0])
    pares: dict[int, int] = {}
    bloques = SequenceMatcher(None, [clave(e) for e in antes], [clave(e) for e in despues], autojunk=False)
    for a, d, largo in bloques.get_matching_blocks():
        pares.update({d + i: a + i for i in range(largo)})
    usados = set(pares.values())
    for d, e in enumerate(despues):
        if d in pares or (e["padre"] != -1 and e["padre"] not in pares):
            continue
        padre = pares.get(e["padre"], -1)
        for a, candidato in enumerate(antes):
            if a not in usados and candidato["padre"] == padre and candidato["etiqueta"] == e["etiqueta"]:
                pares[d] = a
                usados.add(a)
                break
    return dict(sorted(pares.items()))


def heredado(nombre: str, d: int, a: int, antes: list[dict], despues: list[dict], pares: dict[int, int]) -> bool:
    """Si el padre cambia igual, el cambio es suyo."""
    padre = despues[d]["padre"]
    if padre not in pares or nombre not in ("tamaño de letra", "grosor de letra", "interlineado", "color de texto", "alineación de texto"):
        return False
    viejo, nuevo = antes[pares[padre]]["estilo"][nombre], despues[padre]["estilo"][nombre]
    return (viejo, nuevo) == (antes[a]["estilo"][nombre], despues[d]["estilo"][nombre])


def cambia_un_hijo(d: int, antes: list[dict], despues: list[dict], pares: dict[int, int]) -> bool:
    hijos_antes = {a for a, e in enumerate(antes) if e["padre"] == pares[d]}
    for h, e in enumerate(despues):
        if e["padre"] != d:
            continue
        if h not in pares:
            return True
        hijos_antes.discard(pares[h])
        if any(abs(x - y) > TOLERANCIA for x, y in zip(desplazamiento(h, antes, despues, pares) + e["caja"][2:], [0, 0] + antes[pares[h]]["caja"][2:])):
            return True
    return bool(hijos_antes)


def desplazamiento(d: int, antes: list[dict], despues: list[dict], pares: dict[int, int]) -> list[float]:
    """Cuánto se ha movido dentro de su padre: si se mueve el padre entero, los hijos no cuentan."""
    caja, vieja = despues[d]["caja"], antes[pares[d]]["caja"]
    padre = despues[d]["padre"]
    movido = [0.0, 0.0]
    if padre in pares:
        movido = [despues[padre]["caja"][i] - antes[pares[padre]]["caja"][i] for i in (0, 1)]
    return [round(caja[i] - vieja[i] - movido[i], 1) for i in (0, 1)]


def movidos(antes: list[dict], despues: list[dict], pares: dict[int, int]) -> list[dict]:
    grupos: dict[tuple, list[int]] = {}
    for d in pares:
        x, y = desplazamiento(d, antes, despues, pares)
        if abs(x) > TOLERANCIA or abs(y) > TOLERANCIA:
            grupos.setdefault((despues[d]["padre"], x, y), []).append(d)
    lista = []
    for (_, x, y), grupo in grupos.items():
        partes = []
        if abs(y) > TOLERANCIA:
            partes.append(f"{abs(y):g} px más {'abajo' if y > 0 else 'arriba'}")
        if abs(x) > TOLERANCIA:
            partes.append(f"{abs(x):g} px más a la {'derecha' if x > 0 else 'izquierda'}")
        nombre = nombre_de(despues[grupo[0]]) + (f" y {len(grupo) - 1} más" if len(grupo) > 1 else "")
        lista.append(cambio("movido", nombre, " y ".join(partes), union([antes[pares[d]]["caja"] for d in grupo]), union([despues[d]["caja"] for d in grupo])))
    return lista


def desalineados(antes: list[dict], despues: list[dict], pares: dict[int, int]) -> list[dict]:
    """Hermanos que antes compartían línea (centro, o borde izquierdo) y ahora se separan por poco, o al revés."""
    lista = []
    for d, a in pares.items():
        for otro, b in pares.items():
            if otro <= d or despues[d]["padre"] != despues[otro]["padre"]:
                continue
            for nombre, linea in (
                ("en horizontal", lambda c: c[1] + c[3] / 2),
                ("por la izquierda", lambda c: c[0]),
            ):
                habia = abs(linea(antes[a]["caja"]) - linea(antes[b]["caja"]))
                hay = abs(linea(despues[d]["caja"]) - linea(despues[otro]["caja"]))
                if habia <= 1 and 1 < hay <= DESALINEADO_MAXIMO:
                    tipo, detalle = "desalineado", f"antes estaba alineado {nombre} con {nombre_de(despues[otro])}; ahora hay {hay:.1f} px de diferencia"
                elif hay <= 1 and 1 < habia <= DESALINEADO_MAXIMO:
                    tipo, detalle = "ya alineado", f"antes había {habia:.1f} px de diferencia {nombre} con {nombre_de(despues[otro])}; ahora está alineado"
                else:
                    continue
                cajas = union([antes[a]["caja"], antes[b]["caja"]]), union([despues[d]["caja"], despues[otro]["caja"]])
                lista.append(cambio(tipo, nombre_de(despues[d]), detalle, *cajas))
    return lista


def problemas(antes: list[dict], despues: list[dict], pares: dict[int, int]) -> list[dict]:
    """Lo que ahora se ve mal y antes no, y lo que antes se veía mal y ya no."""
    lista = []
    for d, e in enumerate(despues):
        viejo = antes[pares[d]] if d in pares else {}
        if viejo.get("cortado") and not e["cortado"]:
            lista.append(cambio("ya no se corta", nombre_de(e), "antes el texto se cortaba", viejo["caja"], e["caja"]))
        if e["cortado"] and not viejo.get("cortado"):
            lista.append(cambio("cortado", nombre_de(e), "el texto no cabe y se corta", viejo.get("caja"), e["caja"]))
        if e["fuera"] and not viejo.get("fuera"):
            lista.append(cambio("fuera", nombre_de(e), "se sale de la ventana por la derecha", viejo.get("caja"), e["caja"]))
        minimo = 3 if e["grande"] else 4.5
        contraste, contraste_viejo = e["contraste"] or minimo, viejo.get("contraste") or minimo
        if contraste_viejo < minimo <= contraste:
            lista.append(cambio("ya se lee", nombre_de(e), f"contraste {contraste_viejo:g} → {contraste:g}, y el mínimo es {minimo:g}", viejo["caja"], e["caja"]))
        if contraste < minimo <= contraste_viejo:
            lista.append(cambio("contraste", nombre_de(e), f"contraste {e['contraste']:g}, y el mínimo es {minimo:g}", viejo.get("caja"), e["caja"]))
    return lista


def cambio(tipo: str, elemento: str, detalle: str, antes: list | None, despues: list | None) -> dict:
    return {"tipo": tipo, "elemento": elemento, "detalle": detalle, "caja_antes": antes, "caja_despues": despues}


def nombre_de(e: dict) -> str:
    clase = next((c for c in e["clases"].split() if c.startswith(("c-", "l-", "hg-"))), "")
    return e["etiqueta"] + (f".{clase}" if clase else "") + (f" «{e['texto']}»" if e["texto"] else "")


def valor(nombre: str, texto: str) -> str:
    if "color" in nombre or nombre == "fondo":
        partes = [int(p) for p in texto.split()]
        if len(partes) == 4:
            return "transparente" if partes[3] == 0 else "#" + "".join(f"{p:02x}" for p in partes[:3])
    return texto or "ninguno"


def union(cajas: list[list[float]]) -> list[float]:
    izquierda, arriba = min(c[0] for c in cajas), min(c[1] for c in cajas)
    derecha, abajo = max(c[0] + c[2] for c in cajas), max(c[1] + c[3] for c in cajas)
    return [round(v, 1) for v in (izquierda, arriba, derecha - izquierda, abajo - arriba)]


# --- Informe ---


def informe(carpeta: Path) -> None:
    datos = leer(carpeta / "cambios.json")
    sin_clase = [str(c["n"]) for c in datos["cambios"] if c["clase"] not in CLASES or not c["explicacion"]]
    if sin_clase:
        sys.exit(f"Error: faltan la clase (fallo, duda, arreglado o esperada) o la explicación de: {', '.join(sin_clase)}")
    plantilla = Path(__file__).resolve().parent.parent / "templates" / "informe.html"
    # «</» cerraría la etiqueta script si un texto de la pantalla la llevara.
    texto = json.dumps(datos, ensure_ascii=False).replace("</", "<\\/")
    (carpeta / "informe.html").write_text(plantilla.read_text(encoding="utf-8").replace("/*DATOS*/null", texto), encoding="utf-8")
    cuenta = {nombre: sum(c["clase"] == clave for c in datos["cambios"]) for clave, nombre in CLASES.items()}
    print(f"Informe: {carpeta / 'informe.html'}")
    print(", ".join(f"{nombre}: {total}" for nombre, total in cuenta.items()))


def leer(fichero: Path) -> dict:
    if not fichero.exists():
        sys.exit(f"Error: falta {fichero}")
    return json.loads(fichero.read_text(encoding="utf-8"))


def escribir(fichero: Path, datos: dict) -> None:
    fichero.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
