---
description: Tareas del issue 9 (tarea 6 del sprint 1) — el frontend usa el backend real con proxy.conf.json (apuntando a :8080), se quita json-server, se prueba el CRUD con un script de Playwright desechable y se actualizan el roadmap y la wiki con el ADR-12.
sources:
  - resource: /agents_plans/roadmap.md
  - resource: /agents_wiki/frontend/technology.md
---

# Tareas del backend real en lugar de json-server

Las pantallas de territorios dejan de usar json-server y llaman al backend Spring real en `localhost:8080`. Se quita todo lo de json-server y se comprueba en el navegador que el CRUD y sus errores funcionan de punta a punta.

## Intención

El issue #9 es la tarea 6 del sprint 1 del [roadmap](../roadmap.md). Mientras Damian hacía el backend de territorios (#6), Fernando hizo las pantallas (#5) contra json-server. `frontend/json-server/server.cjs` imitaba el contrato: páginas, orden por código, 409 y 404 con `detail` y código generado. El backend real ya está hecho y cumple `territorios.yaml`, así que el simulador sobra:

- Duplica en JavaScript reglas que ya tiene el backend.
- Puede separarse del contrato sin que nadie se dé cuenta.
- Obliga a elegir entre dos comandos para arrancar el frontend.

Al acabar, `npm start` va al backend real, no queda rastro de json-server en el frontend, y una prueba en el navegador confirma que el alta, la edición, el borrado y los avisos de error funcionan contra el backend.

## Contexto

Todo esto se ha comprobado leyendo el código en la rama `backend-real-9`.

**Proxy y scripts** (`frontend/`):
- En `package.json`, el script `start` es `ng serve`, `start:backend` es `ng serve --proxy-config proxy.backend.conf.json` y `api` es `node json-server/server.cjs`. `json-server` `^0.17.4` está en `devDependencies` y en `package-lock.json`.
- En `angular.json`, `serve.options.proxyConfig` es `"proxy.conf.json"` (línea 64). No hay configuraciones de proxy por entorno.
- `proxy.conf.json` es `{ "/api": { "target": "http://localhost:3000" } }`.
- `proxy.backend.conf.json` es `{ "/api": { "target": "http://localhost:8080" } }`.
- `frontend/json-server/` tiene `db.json`, `routes.json` y `server.cjs`. Fuera de `src/`, así que no entra en el build: `tsconfig.app.json` solo incluye `src/**/*.ts`, y `angular.json` solo copia `public` como assets.
- `.vscode/launch.json` y `tasks.json` usan el script `start`, que se queda.

**El frontend ya cumple el contrato real**, así que no hay que tocar código TypeScript:
- `URL_API = '/api'` (`src/app/api/api.ts:1`) y `BaseCrud` usan `/api/{recurso}` y `/api/{recurso}/{id}`.
- Las rutas anidadas son `/api/comunidades/{id}/provincias` y `/api/provincias/{id}/municipios?page=&size=`, y las páginas tienen la forma `{content, page:{size, number, totalElements, totalPages}}`, que es la del contrato (`MunicipioPaginaResponse`).
- Los PUT mandan `{codigo, nombre}`, `{codigo, nombre, comunidadId}` y `{codigo, nombre, provinciaId}`, con números, que es lo que exigen los `*UpdateRequest`.
- Los POST quitan el código vacío (`codigo || undefined`) y el backend lo genera.
- Nadie llama a `listar()` de municipios (`GET /api/municipios` devuelve una página en el backend).

**Errores:**
- `mensajeDeError` (`src/app/shared/ui/dialogos/mensaje-de-error.ts`) muestra `error.error?.detail`, o «No se ha podido completar la operación» si no viene.
- El backend responde con ProblemDetail (`application/problem+json`). `TerritoriosExceptionHandler` da:
  - 404: «No existe la comunidad/provincia/el municipio con id N».
  - 409 «Código repetido»: «Ya existe … {codigo}».
  - 409 «Borrado no permitido»: «{territorio} tiene {hijos}».
  - 409 «Códigos agotados».
- Una validación da 400 con `detail` «Revisa los campos indicados.» y una lista `errores` que el frontend no lee (decisión 2).

**Backend en local:**
- Se levanta con `cp .env.example .env` (si no existe) y `docker compose up -d --build` desde la raíz, según `agents_wiki/common/deployment.md`. En IntelliJ, `.run/Fabrica.run.xml` hace lo mismo.
- El backend queda en el puerto 8080, sin context path ni CORS, que no hace falta porque va por el proxy. La base de datos sale de `V1__territorios.sql` con los datos del INE y los mismos ids que `db.json`.
- No se usa `mvn spring-boot:run` (ADR de `agents_wiki/common/ADR.md`).

**Menciones de json-server fuera del código:**
- `agents_wiki/frontend/technology.md`: la `description`, la lista de librerías, los «Comandos», la sección «Backend simulado» y la restricción de la versión 0.17.4.
- `agents_wiki/index.md:44`.
- Los planes antiguos de `agents_plans/`, que son historia y no se tocan.

**Pendientes del plan anterior:** `agents_plans/20261210-182405-5-territorios-frontend/pendientes.md` tenía apuntado comprobar con el backend real que un código repetido muestra su motivo, porque json-server daba 500. La tarea 4 lo comprueba.

## Tareas

- [✅] **1. El proxy apunta al backend real.** Renombrar `frontend/proxy.backend.conf.json` a `frontend/proxy.conf.json`, en lugar del de json-server, así que `proxy.conf.json` manda `/api` a `http://localhost:8080`. `angular.json` sigue nombrando `proxy.conf.json`. Quitar el script `start:backend` de `frontend/package.json`, porque `npm start` ya hace lo mismo.
  - Hecho cuando `proxy.conf.json` apunta a `http://localhost:8080`, `proxy.backend.conf.json` no existe y `package.json` no tiene `start:backend`.
  - Se aplicó primero dejando `proxy.backend.conf.json` (ver decisión 1) y después se renombró.

- [✅] **2. Quitar json-server.** Desde `frontend/`, ejecutar `npm uninstall json-server`, que lo quita de `devDependencies` y actualiza `package-lock.json`. Quitar el script `api` de `package.json` y borrar la carpeta `frontend/json-server/` entera.
  - Hecho cuando `grep -rn "json-server\|proxy.conf.json\|start:backend\|npm run api" frontend --exclude-dir=node_modules` no encuentra nada.

- [✅] **3. El frontend compila.** Desde `frontend/`, `npx ng build` termina sin errores. El aviso del bundle de 550 kB, si sale, es el de siempre y no cuenta como error.

- [✅] **4. Prueba de punta a punta con un script de Playwright desechable.** Nada de esto entra en el repositorio.
  - **Preparar:**
    - Levantar el backend desde la raíz del repositorio: si no hay `.env`, `cp .env.example .env` (y borrarlo al acabar si lo creó esta tarea), y luego `docker compose up -d --build`. Esperar a que `curl -s localhost:8080/api/comunidades` devuelva la lista.
    - Levantar el frontend en segundo plano con `npm start` desde `frontend/` y esperar a que `http://localhost:4200` responda.
    - En una carpeta temporal fuera del repositorio (`mktemp -d`), `npm init -y`, `npm i -D playwright` y `npx playwright install chromium`, y escribir allí el script.
  - **Qué comprueba el script**, en `http://localhost:4200`, usando las pantallas como un usuario, con capturas de cada paso en la carpeta temporal. Primero hay que mirar las pantallas para saber dónde están los botones y diálogos de territorios.
    - La consulta en cascada: elegir «Comunitat Valenciana», luego «Valencia/València», y ver municipios. Las páginas de municipios avanzan.
    - Comunidad: alta sin código (el backend le da el siguiente código libre), edición del nombre y borrado.
    - Provincia: alta dentro de la comunidad creada para la prueba, edición y borrado.
    - Municipio: alta dentro de esa provincia, edición y borrado.
    - Alta de una comunidad con el código `01`, que ya existe: el aviso «Error» muestra el `detail` del 409 («Ya existe …»), no el texto genérico.
    - Borrar «Andalucía», que tiene provincias: el aviso muestra el `detail` del 409 de borrado no permitido, y Andalucía sigue en la lista.
    - Un 404 con su `detail`: con `page.request` por el proxy (`GET http://localhost:4200/api/provincias/999999`), la respuesta es 404 y su `detail` es «No existe la provincia con id 999999».
  - **Limpiar:**
    - Todo lo creado se borra en el propio script, aunque falle a medias (en un `finally`).
    - Al terminar, comprobar con `curl` que comunidades, provincias y municipios tienen los mismos totales que antes de la prueba.
    - Parar el `npm start`.
    - `docker compose down` sin `-v`, para conservar el volumen de MariaDB.
    - Borrar la carpeta temporal.
  - **Si algo no se comporta como se describe aquí**, la tarea queda en ❌ con lo que ha fallado (la petición, la respuesta y la captura). No se cambia código para arreglarlo (decisión 4).
  - Hecho cuando todos los puntos pasan y la limpieza está hecha.

- [✅] **5. Marcar la tarea en el roadmap.** En `agents_plans/roadmap.md`, cambiar a `[x]` el título «Tarea 6: backend real en lugar de json-server» y sus 3 puntos. Respetar los demás cambios que ya tenga el fichero.

- [✅] **6. Actualizar la wiki.** Cargar antes el skill k-wiki del proyecto (`.claude/skills/`). Hacer los cambios de la sección [Documentación](#documentación) y pasar el index check del skill.

## Decisiones

1. **El proxy es `proxy.conf.json`, hacia el backend real.** `proxy.backend.conf.json` se renombra a `proxy.conf.json`, se quita el script `start:backend`, y `npm start` va al backend real. Al principio se decidió mantener `proxy.backend.conf.json` porque lo nombraba el issue, pero con un solo proxy el sufijo ya no distingue nada, y `proxy.conf.json` es el nombre de la documentación de Angular. Deja un solo comando para arrancar.
2. **Los `errores` de un 400 no se muestran.** `mensajeDeError` sigue leyendo solo `detail`. Los formularios validan lo mismo que el backend, así que un 400 casi no puede salir desde la SPA, y los 404 y 409 ya traen su motivo.
3. **La comprobación es un script de Playwright desechable, fuera del repositorio.** Los tests E2E de verdad son del sprint 2 y los hace Fernando.
4. **Si la prueba falla, se para y se avisa**, sin arreglar nada. Lo que se ha visto en el código hace pensar que no fallará. Si falla, el arreglo se decide con el usuario.
5. **El backend y el frontend se arrancan por separado.** El backend con IntelliJ (`.run/Fabrica.run.xml`) o con `docker compose`, y el frontend con `npm start`. El backend tarda en construirse y se reinicia poco, el frontend se reinicia a menudo, y `package.json` es solo del proyecto Angular.
6. **El plan marca la tarea 6 en el roadmap** al acabar.
7. **El frontend en local usa el backend real, sin backend simulado.** **Candidata a ADR** en `agents_wiki/frontend/ADR.md` (ADR-12, ver Documentación).

## Documentación

- `agents_wiki/frontend/technology.md`:
  - **`description`:** quitar «y el backend simulado con json-server, con sus ids, sus 409 y el orden de los listados, y cómo arrancar contra el backend real» y poner «y que en local va contra el backend real». Quitar también «o cambias los datos simulados».
  - **Lista de librerías:** quitar la línea de json-server.
  - **Comandos:**
    - `npm start` arranca el frontend con `ng serve` y manda `/api` al backend real en `http://localhost:8080` según [proxy.conf.json](/frontend/proxy.conf.json). Antes hay que tener el backend levantado, con IntelliJ o con Docker Compose, según [Despliegue](../common/deployment.md).
    - Quitar las líneas de `npm run api` y `npm run start:backend`.
  - **Sección «Backend simulado»:** quitarla entera.
  - **Restricciones técnicas:** quitar «json-server se queda en 0.17.4…».
- `agents_wiki/index.md`, línea de [Tecnología del frontend]: la misma descripción que la nueva `description`.
- `agents_wiki/frontend/ADR.md`, ADR nuevo, al final:

  ```markdown
  ## ADR-12 · El frontend en local usa el backend real, sin backend simulado

  **Contexto**: Las pantallas de territorios se hicieron contra json-server mientras se hacía el backend. Para cumplir el contrato, `server.cjs` copiaba en JavaScript las reglas del backend: las páginas, el orden por código, los 409 de código repetido y de borrado con hijos, los 404 y el código generado. Con el backend hecho, había 2 implementaciones de las mismas reglas y 2 comandos para arrancar el frontend.
  **Decisión**: En local, `ng serve` manda `/api` al backend real en `http://localhost:8080` según `proxy.conf.json`, y el backend se levanta con Docker Compose. No hay backend simulado.
  **Alternativas descartadas**: Mantener json-server, porque sus reglas se separan del contrato sin que nadie se dé cuenta y los errores que se ven no son los reales. Un simulador por cada módulo nuevo, porque repite el mismo trabajo en cada uno.
  **Consecuencias**: Para trabajar en el frontend hay que tener el backend y MariaDB levantados. Una pantalla de un módulo nuevo se prueba cuando su API existe, así que el contrato se escribe antes, y el backend de ese módulo va por delante o a la vez que sus pantallas. Lo que se crea al probar queda en la base de datos local.
  ```

## Dudas pendientes

Nada.

## Descartado

- **Dejar el proxy como `proxy.backend.conf.json`:** el sufijo solo servía para distinguirlo del proxy a json-server.
- **Mantener el script `start:backend`:** haría lo mismo que `npm start`.
- **Mostrar los `errores` de un 400 en el aviso:** casi nunca salen desde la SPA, y sus mensajes son los de Bean Validation por defecto.
- **Que el agente arregle lo que falle en la prueba:** lo que no prevé el plan se decide con el usuario.
- **Un script de npm que arranque también el backend:** mezcla el proyecto Angular con Docker y relanzaría Compose en cada `npm start`.

## Fuera de alcance

- **El total de municipios en la respuesta de la provincia o la comunidad**, para quitar las peticiones `?page=0&size=1` del diálogo de la comunidad. Es una nota de `pendientes.md`: funciona tal cual contra el backend real.
- **Los tests E2E de territorios en el repositorio**, con Playwright en `tests/`: son del sprint 2 y los hace Fernando.
- **Actualizar `pendientes.md` y los demás planes antiguos** que nombran json-server: son historia.
