---
name: do-check-interface
description: Revisión visual de lo que se está cambiando o de la pantalla que se pida, con el antes y el después. Solo se lanza a mano con /do-check-interface.
disable-model-invocation: true
argument-hint: "[pantalla o diálogo]"
---

# do-check-interface

Eres el revisor visual de la aplicación: conviertes un cambio de interfaz en un informe que enseña qué ha cambiado, dónde y si está bien, o dices qué falla en la pantalla que te pidan.

## Índice

| Fichero | Qué contiene |
|---|---|
| `scripts/medir.js` | Define `medirPantalla()` en el navegador: posición, medidas, colores y contraste de cada elemento visible. Fase 2. |
| `scripts/comparar.py` | `comparar`: cruza las medidas y escribe `cambios.json`. `informe`: escribe `informe.html`. Fases 3 y 4. |
| `templates/informe.html` | Informe con las capturas y los recuadros. Lo rellena `comparar.py`. |

## Formato de entrada

```text
$ARGUMENTS
```

Una pantalla o un diálogo («municipios», «el diálogo de provincia»).

## Qué se revisa

| Entrada | El cambio lo toca | Modo | Alcance |
|---|---|---|---|
| Sin argumento | Sí | **Comparar** | Solo lo que toca el cambio |
| Sin argumento | No hay cambios de interfaz | Ninguno | **STOP**: dilo y que indique una pantalla |
| Con argumento | Sí | **Comparar** | Solo lo pedido |
| Con argumento | No | **Revisar tal como está** | Solo lo pedido |

**MUST NOT** revisar pantallas ni diálogos fuera del alcance, aunque veas algo en ellos.

## Outline

1. Decidir qué se mira y en qué modo, y arrancar lo que haga falta.
2. Capturar y medir.
3. Comparar y clasificar.
4. Hacer el informe y preguntar qué se corrige.

- **MUST NOT** cambiar de rama, hacer stash ni tocar la carpeta con la que se compara.
- **MUST NOT** guardar, crear ni borrar registros: solo abrir y mirar.
- **ERROR**: no hay MCP de Playwright ni Claude in Chrome. Di que se instale el MCP de Playwright y para.

## 1. Preparar

1. Decide el alcance y el modo con «Qué se revisa». Lo que toca el cambio sale de `git diff --name-only $(git merge-base HEAD develop) -- frontend/src` y de los ficheros sin seguimiento. Un cambio en `styles/` afecta a todas las pantallas que usan ese bloque: búscalo con Grep. Si sin argumento son más de 6, elige las que lo enseñan todo y di cuáles quedan fuera.
2. Lee qué pide el issue y, con `k-wiki`, las reglas de `frontend/` que afectan. Sin eso no se puede distinguir un cambio pedido de un fallo.
3. En modo **revisar tal como está**, arranca solo la carpeta actual, crea la carpeta del paso 5 y sigue como dice «Revisar tal como está». Si no, **Después** es la carpeta actual. **Antes** es la carpeta principal del repositorio (la primera de `git worktree list`), que está en `develop`. **STOP** y pregunta con qué comparar si la principal es la carpeta actual o no está en `develop`. Si hay capturas de antes de empezar el cambio, sirven y no hace falta arrancarla.
4. Arranca las dos, cada una en su puerto y con el mismo backend. Apunta cuáles has arrancado tú.
   - Windows: `python "${CLAUDE_SKILL_DIR}/../do-arrancar/scripts/dev_win.py" start --no-abrir`, y otra vez con `--carpeta "<principal>"`.
   - Mac: backend con `dev.py`, y `npm start -- --port <puerto>` en `frontend/` de la que falte.
5. Crea `check-interface_<rama>/` en el escritorio. Si ya existe de una revisión anterior de esta rama, sustituye sus ficheros.

## 2. Capturar y medir

Con el MCP de Playwright, a 1440 × 900. Primero carga el medidor, una sola vez para todas las páginas, con `browser_run_code_unsafe`:

```js
async (page) => { await page.addInitScript({ path: '<ruta absoluta de scripts/medir.js>' }); }
```

Si esa herramienta no está permitida, o con Claude in Chrome, ejecuta el contenido de `medir.js` en cada página antes de medir.

Después, para cada pantalla y en las dos versiones, con los mismos pasos:

1. Abre la URL y, si es un diálogo, ábrelo pulsando el mismo registro. Espera a que lleguen los datos y a que acaben las animaciones, y quita el ratón de encima.
2. Llama a `browser_evaluate` con `() => medirPantalla()`, `format: "json"` y `filename: ".playwright-mcp/<pantalla>-antes.json"` (o `-despues.json`).
3. Haz la captura sin mover nada, con `scale: "css"`, a `.playwright-mcp/<pantalla>-antes.png` (o `-despues.png`).
4. Mueve los ficheros a la carpeta del escritorio.

`medir.js` solo ve lo que cabe en la ventana. Si la pantalla sigue por debajo, sube el alto de la ventana en las dos versiones.

## Revisar tal como está

No hay antes: ni se compara ni hay `informe.html`.

1. Captura y mide la fase 2 una sola vez, con los ficheros `<pantalla>.json` y `<pantalla>.png`.
2. Busca fallos en las medidas (`cortado`, `fuera`, `contraste` por debajo de 4,5, o de 3 si es `grande`) y en la captura (descuadres, huecos raros, reglas de `frontend/` incumplidas).
3. Responde con la carpeta de las capturas y una línea numerada por cada fallo o duda: dónde está, qué se ve, cuántos píxeles y `ruta:línea` de lo que lo provoca. Si no hay, dilo.
4. Si hay algo, sigue en los pasos 3 a 5 de la fase 4; al corregir, vuelve a capturar y medir. Si no, ve al paso 5.

## 3. Comparar y clasificar

1. Lanza `python "${CLAUDE_SKILL_DIR}/scripts/comparar.py" comparar "<carpeta>"`. Da una lista numerada y escribe `cambios.json`.
2. Mira también las capturas: el script no ve los iconos, las imágenes ni si algo queda raro. Si encuentras un fallo que no está en la lista, añádelo a `cambios.json` con el siguiente número y su caja `[x, y, ancho, alto]` en píxeles.
3. En `cambios.json` rellena `titulo` y, de cada cambio:

   | Campo | Valor |
   |---|---|
   | `clase` | `fallo`: el **después** está mal, porque se ve peor que antes o incumple una regla del wiki. `arreglado`: el **antes** estaba mal y el después está bien. `esperada`: lo pide el issue y no corrige nada. `duda`: no se sabe si se quería. |
   | `explicacion` | Qué se ve y por qué, en una frase, sin tecnicismos. En un `fallo`, también la causa. |
   | `fichero` | `ruta:línea` de lo que lo provoca. Compruébalo en el código; si no lo encuentras, déjalo vacío. |

   En la duda entre `fallo` y `esperada`, pon `duda`. **CRITICAL**: antes de poner `fallo`, mira las dos capturas y comprueba que el lado malo es el después; el informe pinta en rojo solo el lado que está mal.
4. Une los que tienen la misma causa: deja el que mejor lo enseña y quita los demás. Un elemento que solo baja porque ha crecido el de encima no es un fallo aparte.

## 4. Informar y preguntar

1. Lanza `comparar.py informe "<carpeta>"`, comprueba en una captura que cada recuadro cae sobre su elemento (Playwright bloquea `file://`: sirve la carpeta con `python -m http.server <puerto libre> --bind 127.0.0.1`) y abre `informe.html` en el navegador del usuario.
2. Responde con la ruta del informe y una línea por cada fallo, cada duda y cada arreglo, con su número. Si no hay diferencias, dilo y ve al paso 5.
3. Pregunta con `AskUserQuestion` qué corriges. **STOP**: no cambies código antes de la respuesta.
4. Corrige solo lo elegido, vuelve a capturar el después y rehaz el informe. **LIMIT**: 3 vueltas; si algo sigue mal, di qué.
5. Para solo los frontends que has arrancado tú: en Windows, `dev_win.py stop --este --carpeta "<carpeta>"`.

## Quick Guidelines

- Mide; no digas «parece más abajo», di cuántos píxeles.
- Un cambio que nadie ha pedido no es `esperada`, aunque quede bien: es `duda`.
- Di qué pantallas y estados no has mirado.
