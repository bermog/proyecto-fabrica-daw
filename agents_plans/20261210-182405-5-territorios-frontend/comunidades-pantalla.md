---
description: Segundo plan de las pantallas de territorios (issue 4 del roadmap) — json-server con comunidades, provincias y municipios, la API y la página de comunidades autónomas con tabla, diálogos de detalles y de edición, y borrado.
sources:
  - resource: comunidades-piezas.md
---

# Territorios 2 · Página de comunidades

Hacer la página de comunidades autónomas: verlas en una tabla, ver sus detalles, crearlas, editarlas y borrarlas, con datos de json-server.

## Intención

La de [comunidades-piezas.md](comunidades-piezas.md). La página actual solo tiene el título. Al acabar, es la primera pantalla completa del proyecto, y su forma se repetirá en provincias y en otros módulos. El backend de Damian aún no existe, así que los datos los da json-server, y cambiar de uno a otro tiene que ser solo cambiar el proxy.

## Contexto

- **Hace falta el plan 1 aplicado:** `DialogoConfirmarService` y `AvisoService`.
- **Reglas:** [arquitectura del frontend](/agents_wiki/frontend/architecture.md) y [territorios](/agents_wiki/domain/territorios.md). Una página y un diálogo no tienen selector; una página no tiene `.scss`.
- **Código que cambia**, en `frontend/`: `src/app/app.config.ts` no tiene cliente HTTP; `src/app/features/territorio/paginas/territorio.routes.ts` carga la página en la ruta `''`; `src/app/features/territorio/paginas/comunidad-listado/` solo tiene el `<h1>`; `angular.json` no tiene proxy.
- **Estilos:** para el título con el botón, `l-extremo l-extremo--align-items-center`, con `l-extremo__area-izquierda` y `l-extremo__area-derecha`. Para espacios, `g--padding-N` y `g--margin-N`; los botones y la tabla llevan sus clases `c-boton` y `c-tabla`.
- **Datos:** `C:\Users\ferna\Downloads\comunidades.csv` (19 filas, `codigo,nombre`), `provincias.csv` (52 filas, `codigo,nombre,codigo_comunidad`) y `municipios.csv` (8.132 filas, `codigo,nombre,codigo_provincia`). UTF-8, con comas y comillas en los nombres que llevan coma, como `"Rioja, La"`.
- **json-server 0.17.4:** se puede usar como módulo de Node, y con `router.db._.id = 'codigo'` usa el código como identificador. Un `POST` con un código repetido da un error 500. No valida nada más y no da el motivo del error en `detail`. Con `_page` (desde 1) y `_limit` pagina, pero devuelve una lista y el total en la cabecera `X-Total-Count`. Un `PUT` cambia el objeto entero: los campos que no se envían se pierden.
- **`httpResource`:** Angular aconseja no usarlo para `POST`, `PUT` ni `DELETE`. Se crea en el inicializador de un campo, porque necesita el contexto de inyección.

### Contrato con el backend

Es el `territorios.yaml` de Damian, en `backend/src/main/resources/openapi/territorios.yaml` de la rama `territorios-backend-6`. **Es la fuente de verdad:** si algo de este plan no coincide con él, manda el yaml. Aquí se copia lo que usa el frontend. Todos los campos son texto.

| Operación | Endpoint | Cuerpo | Respuesta |
|-----------|----------|--------|-----------|
| Listar comunidades | `GET /api/comunidades` | — | 200, lista ordenada por código |
| Crear una | `POST /api/comunidades` | `codigo`, `nombre` | 201, la comunidad |
| Leer una | `GET /api/comunidades/{codigo}` | — | 200, la comunidad |
| Editarla | `PUT /api/comunidades/{codigo}` | solo `nombre` | 200, la comunidad |
| Borrarla | `DELETE /api/comunidades/{codigo}` | — | 204 |
| Listar sus provincias | `GET /api/comunidades/{codigo}/provincias` | — | 200, lista ordenada por código |
| Listar los municipios de una provincia | `GET /api/provincias/{codigo}/municipios?page=0&size=20` | — | 200, una página |

- **Comunidad:** `codigo` y `nombre`. **Provincia:** `codigo`, `nombre` y `comunidadCodigo`. **Municipio:** `codigo`, `nombre` y `provinciaCodigo`.
- **Página:** `{ content: [...], page: { size, number, totalElements, totalPages } }`. `page` empieza en 0; `size` vale 20 si no se da, y 100 como mucho.
- El resto de operaciones de provincias y municipios están en [provincias-pantalla.md](provincias-pantalla.md) y [municipios-pantalla.md](municipios-pantalla.md). Aquí solo hace falta que json-server las sirva.
- **Validaciones:** el código, 2 dígitos; el nombre, obligatorio, no solo espacios y de 100 caracteres como mucho.
- **Errores:** 400 (datos no válidos), 404 (no existe) y 409 (el código ya existe, o la comunidad tiene provincias al borrarla). Son `application/problem+json`, con el motivo en `detail` y, en los 400, la lista `errores` con `campo` y `mensaje`.

## Tareas

Todas se hacen en `frontend/`.

- [✅] **1. Poner json-server y el proxy.** Se monta una vez, con los tres recursos, para que los planes 3 y 4 no lo toquen.
  - `npm install -D json-server@0.17.4`.
  - `json-server/db.json`, con las listas `comunidades`, `provincias` y `municipios` sacadas de los CSV. Los códigos son texto, con su cero inicial; las comillas del CSV se quitan; `codigo_comunidad` pasa a `comunidadCodigo` y `codigo_provincia` a `provinciaCodigo`, como en el contrato.
  - `json-server/routes.json`, en este orden:

    ```json
    {
      "/api/comunidades/:codigo/provincias": "/provincias?comunidadCodigo=:codigo",
      "/api/provincias/:codigo/municipios": "/municipios?provinciaCodigo=:codigo",
      "/api/*": "/$1"
    }
    ```

  - `json-server/server.cjs`: arranca json-server 0.17.4 como módulo en el puerto 3000, con `db.json`, el id `codigo` y las reglas de `routes.json`. Tiene dos arreglos, cada uno con un comentario de una línea que dice por qué está:
    - **Páginas:** en los listados de municipios, pasa `page` (desde 0) a `_page` (desde 1) y `size` a `_limit`, con 20 si no viene `size`, y devuelve `{ content, page }` como el contrato, con el total de `X-Total-Count`.
    - **`PUT` como `PATCH`:** así, un municipio editado solo con `{ nombre }` no pierde su `provinciaCodigo`.
  - Script `api` en `package.json`: `node json-server/server.cjs`.
  - `proxy.conf.json`, que manda `/api` a `http://localhost:3000`, y `"proxyConfig": "proxy.conf.json"` en las `options` de `serve` de `angular.json`.
  - Hecho: con `npm run api` y `npm start`, en `http://localhost:4200`:
    - `/api/comunidades` da 19 comunidades, y `/api/comunidades/10/provincias`, 3 provincias;
    - `/api/provincias/46/municipios` da una página con 20 municipios en `content`, `page.number` 0 y `page.totalElements` mayor que 20, y con `?page=1` da los 20 siguientes;
    - un `PUT` de `/api/municipios/46001` con solo `{ "nombre": "Prueba" }` conserva su `provinciaCodigo`. Después se le devuelve su nombre.
    - Se paran los dos servidores.
- [✅] **2. Hacer la API.**
  - `provideHttpClient()` en `src/app/app.config.ts`.
  - `src/app/api/api.ts`: la URL base `/api`, y una función que recibe un error y devuelve su `detail` si la respuesta lo trae o, si no, «No se ha podido completar la operación».
  - `src/app/api/comunidad/`: `comunidad.model.ts`, con la interfaz `Comunidad`, y `comunidad-api.ts`, con `ComunidadApi`: `httpResource` para el listado, y `HttpClient` para crear, editar y borrar. Editar envía solo `{ nombre }`.
  - `src/app/api/provincia/`: `provincia.model.ts`, con la interfaz `Provincia` (`codigo`, `nombre` y `comunidadCodigo`), y `provincia-api.ts`, con `ProvinciaApi`: un `httpResource` con las provincias de una comunidad. El resto de provincias es del plan 3.
  - Hecho: `ng build` pasa.
- [✅] **3. Hacer la tabla y las rutas.**
  - `territorio.routes.ts`: `comunidades` carga `ComunidadListado`, y `''` redirige a `comunidades`. El menú no cambia.
  - `ComunidadListado`: el título «Comunidades autónomas», el botón «Nueva comunidad» y una tabla (`c-tabla`) con las columnas Código, Nombre y Acciones. En Acciones, los iconos de editar y borrar, con su `aria-label`. Los botones no hacen nada todavía.
  - Mientras carga, «Cargando…»; si falla, «No se han podido cargar las comunidades» en lugar de la tabla.
  - Se ajusta el `.spec.ts`, con `provideHttpClient` y `provideHttpClientTesting`. Cuidado: con la petición pendiente, `whenStable()` no termina.
  - Hecho: `ng build` y `ng test --watch=false` pasan, y `/territorios` lleva a `/territorios/comunidades`, con las 19 comunidades.
- [✅] **4. Hacer el diálogo de detalles**, en `src/app/features/territorio/dialogos/comunidad-detalles/`, con su `comunidad-detalles-service.ts`.
  - Muestra el código, el nombre y la lista de los nombres de sus provincias, con un botón «Cerrar».
  - Se abre al hacer clic en una fila. Un clic en los botones de Acciones **no** lo abre: se para con `$event.stopPropagation()`.
  - Hecho: `ng build` y `ng test --watch=false` pasan, y el de Aragón muestra Huesca, Teruel y Zaragoza.
- [✅] **5. Hacer el diálogo de crear y editar**, en `src/app/features/territorio/dialogos/comunidad-formulario/`, con su `comunidad-formulario-service.ts`.
  - Es uno solo para las dos cosas, con Reactive Forms: título «Nueva comunidad» o «Editar comunidad», y botones «Cancelar» y «Guardar».
  - Código: obligatorio y de exactamente 2 dígitos. Al editar, sale desactivado y no se envía. Nombre: obligatorio, no vale solo con espacios, y de 100 caracteres como mucho.
  - Errores bajo cada campo: «El código es obligatorio», «El código tiene que tener 2 dígitos», «El nombre es obligatorio» y «El nombre no puede tener más de 100 caracteres».
  - «Guardar» con errores los muestra y no llama a la API. Si la API falla, sale el diálogo de aviso con `AvisoService`, con el título «Error» y el motivo como mensaje, y el formulario **sigue abierto** debajo. Si va bien, se cierra y la tabla se recarga. No hay aviso de éxito.
  - Cuidado: un campo desactivado no sale en `form.value`; hay que usar `getRawValue()`.
  - Lo abren «Nueva comunidad» y el icono de editar.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [✅] **6. Hacer el borrado.** El icono de borrar abre `DialogoConfirmarService`, con el título «Borrar comunidad», el mensaje «¿Borrar la comunidad "Aragón"?» (con el nombre de la fila) y el botón «Borrar». Al aceptar, se borra y la tabla se recarga; si falla, sale el aviso.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [✅] **7. Comprobar que todo funciona:**
  1. `ng build`, sin errores ni avisos, y `ng test --watch=false`, en verde.
  2. Con `npm run api` y `npm start`: se listan las 19 comunidades, el clic en una fila abre sus detalles, y los botones de la fila no los abren.
  3. Se crea la comunidad `20`, «Prueba», se edita su nombre (con el código desactivado) y se borra. «Cancelar» no borra.
  4. El formulario no deja guardar sin código, sin nombre ni con el código `abc`.
  5. Crear otra con el código `01` muestra el aviso y deja el diálogo abierto.
  6. Con json-server parado, al recargar sale «No se han podido cargar las comunidades».
  7. La consola no tiene más errores que los de las peticiones que se hacen fallar. Se paran los servidores arrancados y `db.json` queda con sus datos originales.

Al acabar, **se para**: se explica al usuario, con palabras sencillas, qué hace cada archivo, por qué está en esa carpeta y qué le pueden preguntar. No se sigue con el plan 3.

## Decisiones

Tomadas por el usuario. Ninguna es candidata a ADR.

- **`httpResource` para leer y `HttpClient` para escribir:** es lo que aconseja Angular. El usuario lo acepta porque cambiarlo después es fácil: está todo en el servicio y en la página que lee el listado.
- **`comunidad` en la API:** coincide con `Comunidad` del backend y con `ComunidadResponse` de `territorios.yaml`. La URL es `/api/comunidades`.
- **`/territorios/comunidades`:** las provincias cuelgan de ahí, en `/territorios/comunidades/:codigo/provincias`.
- **Provincias en `/api/comunidades/{codigo}/provincias`:** lo habitual en REST, y es la ruta de `territorios.yaml`.
- **json-server 0.17.4 en el proyecto:** permite usar `codigo` como identificador, y lo tiene quien descargue el repositorio.
- **json-server con los tres recursos desde el principio:** el servidor simulado se monta una vez y se parece al contrato, páginas incluidas. Los municipios entran en este issue desde el principio.
- **`db.json` en git:** lo más simple; los cambios de las pruebas se descartan.
- **Tabla básica:** con 19 filas no hacen falta buscador, orden ni páginas.
- **Clic en la fila para los detalles**, con las provincias, porque el código y el nombre ya están en la tabla.
- **El aviso muestra el `detail` o un texto genérico:** con el backend real saldrá el motivo sin tocar nada.
- **El fallo al cargar, en la página:** se ve en el sitio de la tabla, y la página no queda vacía sin explicación.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** en un servicio de la API, los métodos que leen devuelven un `httpResource`, y los que crean, editan o borran usan `HttpClient`.
- **[Tecnología del frontend](/agents_wiki/frontend/technology.md):** json-server como backend simulado, el comando `npm run api` y el proxy de `/api`. Si cambia su descripción, también su línea de `index.md`.

No hay ADR nuevos.

## Dudas pendientes

- **El título «Borrar comunidad»** de la confirmación se ha puesto al redactar el plan.

## Discrepancias con los planes anteriores

- **Este mismo plan, antes:** usaba un contrato provisional. Lo sustituye el `territorios.yaml` de Damian: la provincia lleva `comunidadCodigo` (antes `codigoComunidad`), editar una comunidad envía solo el nombre, el nombre tiene un máximo de 100 caracteres, y `ComunidadAutonoma` pasa a llamarse `Comunidad`.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), tarea 4:** la página estaba en `/territorios`. Pasa a `/territorios/comunidades`, y `/territorios` redirige.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), «Fuera de alcance»:** json-server tenía solo las comunidades. Ahora también las provincias y los municipios.
- **Este mismo plan, antes:** dejaba los municipios fuera y arrancaba json-server desde la línea de comandos. Ahora `db.json` los tiene, y hace falta `server.cjs` para las páginas y el `PUT`.

## Descartado

- **`HttpClient` para todo:** se aparta de la wiki y obliga a gestionar a mano la carga.
- **json-server 1.0:** está en beta y obliga a llamar `id` al código.
- **json-server global:** quien descargue el proyecto no lo tendría.
- **json-server desde la línea de comandos:** no da la forma de página del contrato, y un `PUT` con solo el nombre borra el resto del municipio.
- **Una copia de `db.json` sin subir a git:** un paso más al arrancar.
- **`/api/provincias?comunidadCodigo=10`:** se prefiere la ruta anidada, que es la del contrato.
- **Editar, borrar y ver provincias desde el diálogo de detalles:** se quedan en la tabla.
- **Buscador, orden y paginador** en la tabla de comunidades.

## Fuera de alcance

- El botón «Provincias» y su página: van en [provincias-pantalla.md](provincias-pantalla.md).
- La página de municipios: va en [municipios-pantalla.md](municipios-pantalla.md).
- El backend real. json-server deja borrar una comunidad con provincias; el real lo rechaza con un 409.
- Los tests E2E, que son del issue 5.
- Crear el issue o la rama, y hacer commits: lo hace el usuario.
