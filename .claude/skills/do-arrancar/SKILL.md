---
name: do-arrancar
description: "Arranca y para la aplicación (backend y frontend) en local, en Windows, desde la carpeta principal o desde el worktree de un issue, y usa otro puerto si está ocupado. Usar cuando se pida arrancar, lanzar o abrir la app («arranca», «arranca para verla», «ábrelo en localhost 4300») o pararla («para la app», «cierra todos los puertos», «para los procesos»). En Mac no se usa; allí está dev.py. No usar para lanzar tests, builds ni scripts: solo la aplicación."
argument-hint: "[puerto] | parar [este]"
---

# do-arrancar

Arrancas o paras la aplicación con un script y das la URL.

## Índice

| Fichero | Qué contiene |
|---|---|
| `scripts/dev_win.py` | Arranca y para el backend (Docker) y el frontend (`ng serve`), busca un puerto libre y reconoce qué procesos son del proyecto. |

## Formato de entrada

```text
$ARGUMENTS
```

| Entrada | Orden |
|---|---|
| Vacía, o «arranca» | `start` |
| Un número, o «en el 4300» | `start --port 4300` |
| `parar`, o «cierra todos los puertos» | `stop` |
| `parar este`, o «para solo este» | `stop --este` |

## Outline

1. **Elige** la orden con la tabla de arriba.
2. **Lanza** el script desde la carpeta en la que está la sesión, con la herramienta Bash y un `timeout` de 600000, porque la primera vez instala dependencias y construye el backend:

   ```bash
   python "${CLAUDE_SKILL_DIR}/scripts/dev_win.py" <orden>
   ```

3. **Responde** con el formato de «Resultado esperado» y para.

- **ERROR**: el sistema no es Windows. Di que se use `python3 dev.py start` o `stop`.
- **ERROR**: el script falla. Lee su salida, di la causa en una frase y enseña la línea del error. Si es que Docker no está abierto, pide que lo abra.
- **STOP**: sale un `AVISO` de que el backend puede ser el de otra rama. Enséñalo con su orden y no lo reconstruyas sin que te lo pidan, porque cambia el backend de todas las carpetas.

## Resultado esperado

- Al arrancar: la URL, la rama y la carpeta. Si ha cambiado de puerto, di cuál estaba ocupado y por quién.
- Al parar: qué se ha parado y qué puertos quedan libres u ocupados por otro programa.

## Quick Guidelines

- No preguntes nada antes de arrancar.
- **MUST NOT** cerrar un programa que no sea del proyecto, aunque ocupe un puerto.
- `parar` cierra los frontends de la carpeta principal y de todos los worktrees, y los contenedores, sin borrar los datos.
