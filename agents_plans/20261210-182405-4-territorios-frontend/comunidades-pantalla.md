---
description: Segundo plan de las pantallas de territorios (issue 4 del roadmap) — json-server, la API y la página de comunidades autónomas con tabla, diálogos de detalles y de edición, y borrado.
sources:
  - resource: comunidades-piezas.md
---

# Territorios 2 · Página de comunidades

Hacer la página de comunidades autónomas: verlas en una tabla, ver sus detalles, crearlas, editarlas y borrarlas, con datos de json-server.

## Intención

La de [comunidades-piezas.md](comunidades-piezas.md). La página actual solo tiene el título. Al acabar, es la primera pantalla completa del proyecto, y su forma se repetirá en provincias y en otros módulos. El backend de Damian aún no existe, así que los datos los da json-server, y cambiar de uno a otro tiene que ser solo cambiar el proxy.

## Contexto

- **Hace falta el plan 1 aplicado:** `ConfirmacionService` y `AvisoService`.
- **Reglas:** [arquitectura del frontend](/agents_wiki/frontend/architecture.md) y [territorios](/agents_wiki/domain/territorios.md). Una página y un diálogo no tienen selector; una página no tiene `.scss`.
- **Código que cambia**, en `frontend/`: `src/app/app.config.ts` no tiene cliente HTTP; `src/app/features/territorio/paginas/territorio.routes.ts` carga la página en la ruta `''`; `src/app/features/territorio/paginas/comunidad-listado/` solo tiene el `<h1>`; `angular.json` no tiene proxy.
- **Estilos:** para el título con el botón, `l-extremo l-extremo--align-items-center`, con `l-extremo__area-izquierda` y `l-extremo__area-derecha`. Para espacios, `g--padding-N` y `g--margin-N`; en los diálogos hacen falta, porque su relleno es 0. Los botones y la tabla usan el tema de Material tal cual.
- **Datos:** `C:\Users\ferna\Downloads\comunidades.csv` (19 filas, `codigo,nombre`) y `provincias.csv` (52 filas, `codigo,nombre,codigo_comunidad`). UTF-8, con comas y comillas en los nombres que llevan coma, como `"Rioja, La"`.
- **json-server 0.17.4:** con `--id codigo` usa el código como identificador. Un `POST` con un código repetido da un error 500. No valida nada más y no da el motivo del error en `detail`.
- **Errores del backend real:** un `ProblemDetail`, con el motivo en `detail`.
- **`httpResource`:** Angular aconseja no usarlo para `POST`, `PUT` ni `DELETE`. Se crea en el inicializador de un campo, porque necesita el contexto de inyección.

### Contrato con el backend

Provisional, hasta que exista `territorios.yaml`. Todos los campos son texto.

| Operación | Endpoint |
|-----------|----------|
| Listar y crear comunidades | `GET` y `POST` de `/api/comunidades` |
| Leer, editar y borrar una | `GET`, `PUT` y `DELETE` de `/api/comunidades/{codigo}` |
| Listar sus provincias | `GET /api/comunidades/{codigo}/provincias` |

Comunidad: `codigo` y `nombre`. Provincia: `codigo`, `nombre` y `codigoComunidad`.

## Tareas

Todas se hacen en `frontend/`.

- [ ] **1. Poner json-server y el proxy.**
  - `npm install -D json-server@0.17.4`.
  - `json-server/db.json`, con las listas `comunidades` y `provincias` sacadas de los CSV. Los códigos son texto, con su cero inicial; las comillas del CSV se quitan, y `codigo_comunidad` pasa a `codigoComunidad`.
  - `json-server/routes.json`, en este orden:

    ```json
    {
      "/api/comunidades/:codigo/provincias": "/provincias?codigoComunidad=:codigo",
      "/api/*": "/$1"
    }
    ```

  - Script `api` en `package.json`: `json-server json-server/db.json --routes json-server/routes.json --id codigo --port 3000`.
  - `proxy.conf.json`, que manda `/api` a `http://localhost:3000`, y `"proxyConfig": "proxy.conf.json"` en las `options` de `serve` de `angular.json`.
  - Hecho: con `npm run api` y `npm start`, `http://localhost:4200/api/comunidades` da 19 comunidades y `http://localhost:4200/api/comunidades/10/provincias` da 3 provincias. Se paran los dos servidores.
- [ ] **2. Hacer la API.**
  - `provideHttpClient()` en `src/app/app.config.ts`.
  - `src/app/api/api.ts`: la URL base `/api`, y una función que recibe un error y devuelve su `detail` si la respuesta lo trae o, si no, «No se ha podido completar la operación».
  - `src/app/api/comunidad-autonoma/`: `comunidad-autonoma.model.ts`, con la interfaz `ComunidadAutonoma`, y `comunidad-autonoma-api.ts`, con `ComunidadAutonomaApi`: `httpResource` para el listado, y `HttpClient` para crear, editar y borrar.
  - `src/app/api/provincia/`: `provincia.model.ts`, con la interfaz `Provincia`, y `provincia-api.ts`, con `ProvinciaApi`: un `httpResource` con las provincias de una comunidad. El resto de provincias es del plan 3.
  - Hecho: `ng build` pasa.
- [ ] **3. Hacer la tabla y las rutas.**
  - `territorio.routes.ts`: `comunidades` carga `ComunidadListado`, y `''` redirige a `comunidades`. El menú no cambia.
  - `ComunidadListado`: el título «Comunidades autónomas», el botón «Nueva comunidad» y una `mat-table` con las columnas Código, Nombre y Acciones. En Acciones, los iconos de editar y borrar, con su `aria-label`. Los botones no hacen nada todavía.
  - Mientras carga, «Cargando…»; si falla, «No se han podido cargar las comunidades» en lugar de la tabla.
  - Se ajusta el `.spec.ts`, con `provideHttpClient` y `provideHttpClientTesting`. Cuidado: con la petición pendiente, `whenStable()` no termina.
  - Hecho: `ng build` y `ng test --watch=false` pasan, y `/territorios` lleva a `/territorios/comunidades`, con las 19 comunidades.
- [ ] **4. Hacer el diálogo de detalles**, en `src/app/features/territorio/dialogos/comunidad-detalles/`, con su `comunidad-detalles-service.ts`.
  - Muestra el código, el nombre y la lista de los nombres de sus provincias, con un botón «Cerrar».
  - Se abre al hacer clic en una fila. Un clic en los botones de Acciones **no** lo abre: se para con `$event.stopPropagation()`.
  - Hecho: `ng build` y `ng test --watch=false` pasan, y el de Aragón muestra Huesca, Teruel y Zaragoza.
- [ ] **5. Hacer el diálogo de crear y editar**, en `src/app/features/territorio/dialogos/comunidad-formulario/`, con su `comunidad-formulario-service.ts`.
  - Es uno solo para las dos cosas, con Reactive Forms: título «Nueva comunidad» o «Editar comunidad», y botones «Cancelar» y «Guardar».
  - Código: obligatorio y de exactamente 2 dígitos. Al editar, sale desactivado. Nombre: obligatorio.
  - Errores bajo cada campo: «El código es obligatorio», «El código tiene que tener 2 dígitos» y «El nombre es obligatorio».
  - «Guardar» con errores los muestra y no llama a la API. Si la API falla, sale el aviso con `AvisoService` y el diálogo **sigue abierto**. Si va bien, se cierra y la tabla se recarga. No hay aviso de éxito.
  - Cuidado: un campo desactivado no sale en `form.value`; hay que usar `getRawValue()`.
  - Lo abren «Nueva comunidad» y el icono de editar.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [ ] **6. Hacer el borrado.** El icono de borrar abre `ConfirmacionService`, con el título «Borrar comunidad», el mensaje «¿Borrar la comunidad "Aragón"?» (con el nombre de la fila) y el botón «Borrar». Al aceptar, se borra y la tabla se recarga; si falla, sale el aviso.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [ ] **7. Comprobar que todo funciona:**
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
- **`comunidad-autonoma` en la API:** coincide con el modelo `ComunidadAutonoma` del backend. La URL es `/api/comunidades`.
- **`/territorios/comunidades`:** las provincias cuelgan de ahí, en `/territorios/comunidades/:codigo/provincias`.
- **Provincias en `/api/comunidades/{codigo}/provincias`:** lo habitual en REST.
- **json-server 0.17.4 en el proyecto:** permite usar `codigo` como identificador, y lo tiene quien descargue el repositorio.
- **`db.json` en git:** lo más simple; los cambios de las pruebas se descartan.
- **Tabla básica:** con 19 filas no hacen falta buscador, orden ni páginas.
- **Clic en la fila para los detalles**, con las provincias, porque el código y el nombre ya están en la tabla.
- **El aviso muestra el `detail` o un texto genérico:** con el backend real saldrá el motivo sin tocar nada.
- **El fallo al cargar, en la página:** un snackbar desaparece y la deja vacía sin explicación.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** en un servicio de la API, los métodos que leen devuelven un `httpResource`, y los que crean, editan o borran usan `HttpClient`.
- **[Tecnología del frontend](/agents_wiki/frontend/technology.md):** json-server como backend simulado, el comando `npm run api` y el proxy de `/api`. Si cambia su descripción, también su línea de `index.md`.

No hay ADR nuevos.

## Dudas pendientes

- **El contrato de la API** hay que acordarlo con Damian. Si cambia, se ajustan los servicios de `api/`.
- **El título «Borrar comunidad»** de la confirmación se ha puesto al redactar el plan.

## Discrepancias con los planes anteriores

- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), tarea 4:** la página estaba en `/territorios`. Pasa a `/territorios/comunidades`, y `/territorios` redirige.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), «Fuera de alcance»:** json-server tenía solo las comunidades. Ahora también las provincias.

## Descartado

- **`HttpClient` para todo:** se aparta de la wiki y obliga a gestionar a mano la carga.
- **json-server 1.0:** está en beta y obliga a llamar `id` al código.
- **json-server global:** quien descargue el proyecto no lo tendría.
- **Una copia de `db.json` sin subir a git:** un paso más al arrancar.
- **`/api/provincias?codigoComunidad=10`:** se prefiere la ruta anidada.
- **Editar, borrar y ver provincias desde el diálogo de detalles:** se quedan en la tabla.
- **Buscador, orden y paginador**.

## Fuera de alcance

- El botón «Provincias» y su página: van en [provincias-pantalla.md](provincias-pantalla.md).
- Los municipios.
- El backend real. json-server deja borrar una comunidad con provincias; el real lo rechazará.
- Los tests E2E, que son del issue 5.
- Crear el issue o la rama, y hacer commits: lo hace el usuario.
