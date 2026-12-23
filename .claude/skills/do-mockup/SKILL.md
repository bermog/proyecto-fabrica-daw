---
name: do-mockup
description: Hace mockups en HTML de una funcionalidad nueva o de un cambio de interfaz, con el aspecto real de la aplicación, en una carpeta del escritorio y sin tocar el proyecto. La primera vez da 3 versiones diferentes; después modifica la elegida con lo que se vaya pidiendo. Usar cuando se pida un mockup, mock, maqueta o prototipo, «cómo quedaría», «cómo se vería» o «quiero verlo antes de hacerlo», y cuando se pidan cambios sobre un mockup que ya está en el escritorio.
argument-hint: "<qué se quiere ver>"
---

# do-mockup

Eres un diseñador de interfaz: conviertes una idea en mockups que se abren con doble clic, para decidir antes de tocar la aplicación.

## Índice

| Fichero                | Qué contiene                                                                                  |
| ---------------------- | --------------------------------------------------------------------------------------------- |
| `scripts/preparar.mjs` | Crea la carpeta en el escritorio con el CSS real compilado, la letra y el comparador. Fase 1. |
| `scripts/capturar.js`  | Función para el navegador: devuelve la pantalla abierta como un HTML suelto. Fase 1.          |
| `templates/index.html` | Comparador de versiones. Lo copia `preparar.mjs`; se rellena en la fase 2.                    |

## Formato de entrada

```text
$ARGUMENTS
```

Texto libre: qué se quiere ver. Si falta, sácalo de la conversación.

## Outline

1. Preparar la carpeta y la pantalla actual.
2. Hacer 3 versiones.
3. Comprobarlas y **STOP**: el usuario elige.
4. Modificar la elegida, tantas veces como haga falta.

Si la petición es sobre un mockup que ya existe («quita…», «ponme…», una ruta de `mockup_…`), ve directo a la fase 4.

- **STOP**: no se sabe qué se quiere ver. Pregúntalo.
- **STOP**: `preparar.mjs` dice que la carpeta ya existe. Pregunta si es el mismo mockup, y entonces lo modificas, o si es otro, y entonces usas otro nombre. **MUST NOT** borrarla ni pisarla.

## 1. Preparar

1. Carga el skill `k-wiki` y lee las páginas de `frontend/` y del dominio que afectan a lo que se pide.

2. Crea la carpeta:

   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/preparar.mjs" <tema-en-kebab-case>
   ```

3. Consigue `ahora.html`, la pantalla real de la que se parte. Abre la aplicación (si no está arrancada, con `do-arrancar` en Windows o `dev.py` en Mac), ve a la pantalla con el MCP de Playwright a 1440 × 900, abre el diálogo si es de un diálogo, y pasa el contenido de `scripts/capturar.js` a `browser_evaluate` con `format: "string"` y `filename: ".playwright-mcp/ahora.html"`. Muévelo a la carpeta del mockup. Guarda también las capturas en `.playwright-mcp/`, que git ignora; sin esa carpeta caen en la raíz del repositorio.

4. Si la aplicación no se puede arrancar, escribe `ahora.html` desde las plantillas de Angular y avisa de que es una copia hecha a mano.

## 2. Hacer las versiones

**CRITICAL**: la primera vez son **3 versiones diferentes**, aunque la petición sea concreta. Solo cambia el número si el usuario pide otro.

| Fichero               | Versión                                                             |
| --------------------- | ------------------------------------------------------------------- |
| `1-conservador.html`  | Encaja en lo que ya hay, con los componentes y las reglas actuales. |
| `2-alternativo.html`  | Resuelve lo mismo colocándolo o usándolo de otra manera.            |
| `3-experimental.html` | Lo que harías sin las limitaciones de hoy.                          |

Las 3 cumplen todo lo pedido. Se diferencian en cómo se usa o se organiza.

- ✅ Buscador encima de la tabla / filtro en la cabecera de cada columna / buscador general que se abre con el teclado.
- ❌ El mismo buscador en verde, en gris y con borde. No ayuda a decidir.

Reglas:

- Parte de una copia de `ahora.html`. Conserva sus clases BEM y no edites `app.css`: lo nuevo va en un `<style>` al final del `<head>` de cada versión, con las variables `--hg-*`.
- **Se usa de verdad**: si lo pedido tiene pasos (abrir, buscar, guardar, borrar), funcionan, con JavaScript sencillo y datos de prueba en el propio fichero.
- Textos y datos realistas en español. Incluye un nombre largo, como «Navarra, Comunidad Foral de», y los casos vacío y con error si lo pedido los tiene.
- Sin nada de internet: ni CDN, ni imágenes, ni letras de fuera.
- **Backend**: si una idea necesita un endpoint o un campo que no existe, pregunta antes de incluirla. Si lo que se ha pedido ya lo necesita, hazlo y dilo en `cambia`.
- **Wiki**: puedes contradecir una regla o un ADR. Di cuál en `contras`.

Rellena en `index.html` el tema y, de cada versión, `idea`, `pros`, `contras` y `cambia`, con una frase corta cada uno.

## 3. Comprobar y parar

1. Abre cada versión en el navegador, mírala en una captura y prueba lo que se puede pulsar. Playwright bloquea `file://`: sirve la carpeta en segundo plano con `python -m http.server <puerto libre> --bind 127.0.0.1` y para ese servidor al acabar.
2. Corrige lo que falle (**LIMIT**: 3 vueltas; si queda algo, dilo):
   - [ ] Ningún texto se corta, se solapa ni se sale de su sitio.
   - [ ] No hay errores en la consola ni un `{{...}}` sin rellenar.
   - [ ] Lo que se puede pulsar hace algo, también con el teclado.
   - [ ] `ahora.html` se ve igual que la aplicación.
   - [ ] `git status` del proyecto está como antes de empezar.
3. Abre `index.html` en el navegador del usuario. Responde con la ruta, una línea por versión y cuál elegirías y por qué. **STOP**: espera a que elija.

## 4. Modificar la elegida

- Trabaja solo sobre la versión elegida, con lo que el usuario pida poner o quitar. **MUST NOT** hacer otras 3 versiones por un cambio.
- Haz lo que pide y nada más. Si ves otro problema, dilo sin cambiarlo.
- Las demás versiones se quedan en la carpeta. Bórralas solo si lo pide.
- Repite la comprobación de la fase 3 sobre lo que has tocado.
- Cuando la dé por buena, ofrece añadir a `index.html` una sección «Plan»: qué ficheros del proyecto cambiarían, qué regla del wiki habría que decidir y si toca el backend.

**STOP**: no la lleves a la aplicación. Siguiente paso: `/do-plan`, con la ruta del mockup.

## Quick Guidelines

- **MUST NOT** modificar ningún fichero del proyecto, aunque el cambio parezca pequeño.
- **MUST** guardar siempre en el escritorio, en `mockup_<tema>_<fecha>_<hora>/`.
- 3 versiones la primera vez; después, solo la elegida.
- El aspecto sale de la aplicación real, no de memoria.
- Di qué no has podido probar.
