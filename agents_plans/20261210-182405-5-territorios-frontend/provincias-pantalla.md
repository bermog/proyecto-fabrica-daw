---
description: Tercer plan de las pantallas de territorios (issue 4 del roadmap) — la página de provincias de una comunidad, a la que se llega con un botón desde el listado de comunidades.
sources:
  - resource: comunidades-pantalla.md
---

# Territorios 3 · Página de provincias

Hacer la página con las provincias de una comunidad, a la que se llega con un botón desde la tabla de comunidades.

## Intención

La de [comunidades-piezas.md](comunidades-piezas.md). El usuario quiere que las provincias entren ya, con un botón al lado de cada comunidad. La página hace lo mismo que la de comunidades, **con la misma forma**: así, quien entiende una entiende la otra.

## Contexto

- **Hacen falta los planes 1 y 2 aplicados.** Antes de escribir nada, se mira cómo quedaron la página `comunidad-listado`, sus diálogos y `ComunidadApi`, y se copia su forma y sus nombres.
- **Ya hecho en el plan 2:** las 52 provincias y los municipios en `json-server/db.json`, la regla de `/api/comunidades/{codigo}/provincias`, la interfaz `Provincia` y `ProvinciaApi`, que solo lee.
- **Contrato:** el `territorios.yaml` de Damian, resumido en [comunidades-pantalla.md](comunidades-pantalla.md#contrato-con-el-backend). Es la fuente de verdad. Lo que añade este plan, todo como texto:
  - `POST /api/provincias`, con `codigo`, `nombre` y `comunidadCodigo`: 201, con la provincia.
  - `PUT /api/provincias/{codigo}`, con `nombre` y `comunidadCodigo` (sin el código): 200, con la provincia.
  - `DELETE /api/provincias/{codigo}`: 204, o 409 si tiene municipios.
  - `GET /api/comunidades/{codigo}`, para el título de la página: 404 si no existe.
  - Los errores, 400, 404 y 409, traen el motivo en `detail`. Un 409 al crear es un código repetido; un 404, una comunidad que no existe.
- **El código de una provincia** también son 2 dígitos y no cambia al editar.
- **Componentes genéricos:** la tabla, los botones y el formulario son los de `shared/ui/componentes/`, según [componentes genéricos](/agents_wiki/frontend/componentes-genericos.md). No se escribe una `<table>`, un `<button>` ni un formulario a mano.

## Tareas

Todas se hacen en `frontend/`.

- [✅] **1. Completar la API.**
  - `ProvinciaApi`: crear, editar y borrar, con `HttpClient`.
  - `ComunidadApi`: leer una comunidad por su código, con `httpResource`, si aún no lo hace. La página la necesita para su título.
  - Hecho: `ng build` pasa.
- [✅] **2. Hacer la página y el botón.**
  - `src/app/features/territorio/paginas/provincia-listado/`: clase `ProvinciaListado`, sin selector ni `.scss`, en la ruta `comunidades/:codigo/provincias` de `territorio.routes.ts`. Toma el código de la ruta.
  - El título «Provincias de Aragón» (con el nombre de la comunidad), un botón «Volver», que lleva a `/territorios/comunidades`, y otro «Nueva provincia». Debajo, `hg-tabla`, con las columnas Código y Nombre; la columna Acciones, con editar y borrar, la pone la tabla. Los botones con texto son `hg-boton`.
  - «Cargando…», y «No se han podido cargar las provincias» si falla.
  - `hg-tabla` solo tiene editar y borrar, así que se le añade un botón opcional con texto: un input `textoAccion` (sin él no sale el botón) y un output `accion` con la fila. Es un `hg-boton`, antes de los iconos, y su clic no llega a la fila.
  - La tabla de comunidades lo usa con el texto «Provincias», y lleva a `/territorios/comunidades/{codigo}/provincias` sin abrir los detalles.
  - Hecho: `ng build` y `ng test --watch=false` pasan, y el botón de Aragón lleva a una página con Huesca, Teruel y Zaragoza, que también funciona al recargar.
- [✅] **3. Hacer los diálogos**, en `src/app/features/territorio/dialogos/`, cada uno con su servicio:
  - `provincia-detalles/`: el código, el nombre y la comunidad, con «Cerrar» (`hg-boton`). Se abre con `enlace` de la tabla.
  - `provincia-formulario/`: usa `hg-formulario`, con su lista de campos. «Nueva provincia» o «Editar provincia», con las mismas validaciones, mensajes y comportamiento que el de comunidades (también el máximo de 100 caracteres del nombre). Solo tiene código y nombre: la comunidad es la de la página y no se puede cambiar, pero `comunidadCodigo` **se envía**: al crear, con el código y el nombre, y al editar, con el nombre pero sin el código, porque el contrato no lo admite en el `PUT`.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [✅] **4. Hacer el borrado**, con `DialogoConfirmarService`: título «Borrar provincia», mensaje «¿Borrar la provincia "Teruel"?» (con el nombre de la fila) y botón «Borrar». Si falla, sale el aviso.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [✅] **5. Comprobar que todo funciona:**
  1. `ng build`, sin errores ni avisos, y `ng test --watch=false`, en verde.
  2. Con `npm run api` y `npm start`: «Provincias» en Comunitat Valenciana lleva a `/territorios/comunidades/10/provincias`, con sus 3 provincias y su título, y «Volver» regresa.
  3. El clic en una fila abre sus detalles, con la comunidad, y los botones de la fila no los abren.
  4. Se crea la provincia `60`, «Prueba», se edita (y sigue en la misma comunidad) y se borra. «Cancelar» no borra.
  5. El formulario no deja guardar sin código, sin nombre ni con el código `abc`. Con el código `01` sale el aviso y el diálogo sigue abierto.
  6. Con json-server parado, al recargar sale «No se han podido cargar las provincias».
  7. La página de comunidades sigue funcionando.
  8. La consola no tiene más errores que los de las peticiones que se hacen fallar. Se paran los servidores arrancados y `db.json` queda con sus datos originales.

Al acabar, **se para**: se explica al usuario, con palabras sencillas, qué hace cada archivo, en qué se parece a comunidades y qué le pueden preguntar.

## Decisiones

Tomadas por el usuario. Ninguna es candidata a ADR.

- **Las provincias entran ya, con todo:** ver, detalles, crear, editar y borrar. Es lo que pide el roadmap.
- **Otra página, en `/territorios/comunidades/:codigo/provincias`:** la comunidad va en la dirección, así que se puede recargar y volver atrás.
- **Un botón con el texto «Provincias»**, no un icono: se entiende sin explicación.
- **Comunidad fija:** el formulario queda con dos campos, igual que el de comunidades.
- **Detalles con código, nombre y comunidad.**

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Componentes genéricos](/agents_wiki/frontend/componentes-genericos.md):** el botón opcional con texto de `hg-tabla` (`textoAccion` y `accion`).

## Dudas pendientes

- **El título «Borrar provincia»** de la confirmación se ha puesto al redactar el plan.

## Discrepancias con los planes anteriores

- **Este mismo plan, antes:** usaba un contrato provisional. Lo sustituye el `territorios.yaml` de Damian: el campo es `comunidadCodigo` (antes `codigoComunidad`), el `PUT` no lleva el código, y `ComunidadAutonomaApi` pasa a llamarse `ComunidadApi`.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), «Fuera de alcance»:** dejaba las provincias para después de este issue. Ahora entran.
- **[roadmap.md](/agents_plans/roadmap.md), issue 4:** pide también los municipios. Van en este mismo issue, en [municipios-pantalla.md](municipios-pantalla.md).

## Descartado

- **Provincias de solo lectura:** dejaría pendiente parte del issue 4.
- **Un icono para ir a las provincias:** hay que adivinar qué hace.
- **Elegir la comunidad en el formulario:** más código.
- **`/territorios/:codigo/provincias`:** se prefiere la dirección más explícita.

## Fuera de alcance

- **Los municipios:** la página y el botón «Municipios» de esta tabla van en [municipios-pantalla.md](municipios-pantalla.md).
- El backend real.
- Los tests E2E, que son del issue 5.
- Crear el issue o la rama, y hacer commits: lo hace el usuario.
