---
description: Cuarto plan de las pantallas de territorios (issue 4 del roadmap) — la página de municipios de una provincia, por páginas, a la que se llega con una flecha desde el listado de provincias.
sources:
  - resource: provincias-pantalla.md
---

# Territorios 4 · Página de municipios

Hacer la página con los municipios de una provincia, por páginas, a la que se llega con una flecha desde la tabla de provincias. Con ella se cierra la consulta en cascada: comunidades → provincias → municipios.

## Intención

La de [comunidades-piezas.md](comunidades-piezas.md). El roadmap pide los municipios en este issue, con su alta, edición y borrado. La página hace lo mismo que la de provincias, **con la misma forma**. Solo cambia una cosa: los municipios llegan por páginas, porque hay más de 8.000.

## Contexto

- **Hacen falta los planes 1, 2 y 3 aplicados.** Antes de escribir nada, se mira cómo quedaron la página `provincia-listado`, sus diálogos y `ProvinciaApi`, y se copia su forma y sus nombres.
- **Ya hecho en el plan 2:** los municipios en `json-server/db.json` y `json-server/server.cjs`, que sirve `/api/provincias/{codigo}/municipios` por páginas, como el contrato, y trata el `PUT` como `PATCH`.
- **Contrato:** el `territorios.yaml` de Damian, resumido en [comunidades-pantalla.md](comunidades-pantalla.md#contrato-con-el-backend). Es la fuente de verdad. Lo que usa este plan, todo como texto:
  - `GET /api/provincias/{codigo}/municipios?page=0&size=20`: 200, con una página `{ content, page: { size, number, totalElements, totalPages } }`, ordenada por código. `page` empieza en 0. 404 si la provincia no existe.
  - `GET /api/provincias/{codigo}`: 200, con la provincia. Sirve para el título y para «Volver».
  - `POST /api/municipios`, con `codigo`, `nombre` y `provinciaCodigo`: 201, con el municipio.
  - `PUT /api/municipios/{codigo}`, **solo con `nombre`**: 200. El código y la provincia no cambian.
  - `DELETE /api/municipios/{codigo}`: 204.
  - Los errores, 400, 404 y 409, traen el motivo en `detail`. Un 409 al crear es un código repetido.
- **El código de un municipio** tiene 5 dígitos, y los 2 primeros son los de su provincia ([territorios](/agents_wiki/domain/territorios.md)). No cambia al editar.
- **Servicios de la API:** heredan de `BaseCrud` (`src/app/api/base-crud.ts`), que ya tiene `listar`, `leer`, `crear`, `editar` y `borrar`. Cada uno solo le pasa su recurso en el constructor, con `super()`, y añade lo que no es estándar, como `comunidad-api.ts` y `provincia-api.ts`.
- **La flecha de la tabla:** `hg-tabla` tiene `etiquetaFlecha` y el aviso `flecha`, como usa la página de comunidades con «Ver provincias».
- **Componentes genéricos:** la tabla, los botones y el formulario son los de `shared/ui/componentes/`, según [componentes genéricos](/agents_wiki/frontend/componentes-genericos.md). No se escribe una `<table>`, un `<button>` ni un formulario a mano.
- **Datos para probar:** Valencia/València (`46`) tiene 266 municipios, así que son 14 páginas. El primero es `46001`, Ademuz, y València es `46250`.

## Tareas

Todas se hacen en `frontend/`.

- [✅] **1. Completar la API.**
  - `src/app/api/api.ts`: la interfaz genérica `Pagina<T>`, con `content: T[]` y `page`, que lleva `size`, `number`, `totalElements` y `totalPages`, como en el contrato.
  - `src/app/api/territorios/municipio/`: `municipio.model.ts`, con la interfaz `Municipio` (`codigo`, `nombre` y `provinciaCodigo`), y `municipio-api.ts`, con `MunicipioApi`:
    - extiende `BaseCrud<Municipio>` y le pasa el recurso `municipios` con `super()`: de ahí salen `crear`, `borrar` y `editar`, que solo envía `{ nombre }`. No se vuelven a escribir;
    - añade un `httpResource` con la página de municipios de una provincia, que se vuelve a pedir cuando cambia la señal con el número de página. El `listar` heredado no se usa, porque `/api/municipios` responde por páginas.
  - `ProvinciaApi` no cambia: `leer` ya lo hereda.
  - Hecho: `ng build` pasa.
- [✅] **2. Hacer la página y el botón.**
  - `src/app/features/territorio/paginas/municipio-listado/`: clase `MunicipioListado`, sin selector ni `.scss`. Va en la ruta `provincias/:codigo/municipios` de `territorio.routes.ts`, que es la de la API sin `/api`, y toma el código de la ruta.
  - El título es «Municipios de Valencia/València», con el nombre de la provincia. Hay un botón «Volver», que lleva a `/territorios/comunidades/{comunidadCodigo}/provincias` con la comunidad de la provincia, y otro «Nuevo municipio».
  - Debajo, `hg-tabla`, con las columnas Código y Nombre (la columna Acciones la pone la tabla), y un `hg-paginador` de 20 por página, sin selector de tamaño, con el total de `page.totalElements`. Al cambiar de página, se piden los municipios de esa página.
  - Se ve «Cargando…» y, si falla, «No se han podido cargar los municipios».
  - En la tabla de provincias, la flecha de `hg-tabla` (`etiquetaFlecha` y `flecha`) con el texto «Ver municipios». Lleva a `/territorios/provincias/{codigo}/municipios` y no abre los detalles.
  - Hecho: `ng build` y `ng test --watch=false` pasan. La flecha de Valencia/València lleva a una página con Ademuz el primero y 266 municipios en total, y la página también funciona al recargar.
- [✅] **3. Hacer los diálogos**, en `src/app/features/territorio/dialogos/`, cada uno con su servicio:
  - `municipio-detalles/`: el código, el nombre y la provincia, con «Cerrar» (`hg-boton`). Se abre con `enlace` de la tabla.
  - `municipio-formulario/`: usa `hg-formulario`, con su lista de campos. «Nuevo municipio» o «Editar municipio», con el mismo comportamiento que los otros formularios. Tiene código y nombre, y la provincia es la de la página.
    - Código: obligatorio, de exactamente 5 dígitos y que empiece por el código de la provincia. Al editar, sale desactivado. Mensajes: «El código es obligatorio», «El código tiene que tener 5 dígitos» y «El código tiene que empezar por 46», con el código de la provincia. Esta comprobación es un validator propio con la clave `prefijo`, porque 2 `Validators.pattern` comparten la clave y solo podrían tener 1 mensaje.
    - Nombre: las mismas reglas y mensajes que en comunidades.
    - Al crear se envían `codigo`, `nombre` y `provinciaCodigo`; al editar, solo `nombre`.
  - Al guardar o borrar, la tabla se recarga en la misma página.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [✅] **4. Hacer el borrado**, con `DialogoConfirmarService`: título «Borrar municipio», mensaje «¿Borrar el municipio "Ademuz"?» (con el nombre de la fila) y botón «Borrar». Si falla, sale el aviso.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [✅] **5. Comprobar que todo funciona:**
  1. `ng build`, sin errores ni avisos, y `ng test --watch=false`, en verde.
  2. Con `npm run api` y `npm start`, la cascada: Comunitat Valenciana → «Ver provincias» → Valencia/València → «Ver municipios». Salen 20 municipios y el paginador con 266. En la página 13 está València.
  3. «Volver» regresa a `/territorios/comunidades/10/provincias`.
  4. El clic en una fila abre sus detalles, con la provincia, y los botones de la fila no los abren.
  5. Se crea el municipio `46999`, «Prueba», se edita su nombre y sigue en Valencia/València, y se borra. «Cancelar» no borra.
  6. El formulario no deja guardar sin código, sin nombre, con el código `4699` ni con `03999`. Con el código `46001` sale el aviso y el diálogo sigue abierto.
  7. Con json-server parado, al recargar sale «No se han podido cargar los municipios».
  8. Las páginas de comunidades y provincias siguen funcionando.
  9. La consola no tiene más errores que los de las peticiones que se hacen fallar. Se paran los servidores arrancados y `db.json` queda con sus datos originales.

Al acabar, **se para**: se explica al usuario, con palabras sencillas, qué hace cada archivo, en qué se parece a provincias, cómo funciona el paginador y qué le pueden preguntar.

## Decisiones

Tomadas por el usuario. Ninguna es candidata a ADR.

- **Los municipios entran en este issue, en un cuarto plan:** el roadmap los pide, y cada parada queda corta y fácil de defender.
- **Por páginas, de 20 en 20:** es lo que da el contrato, y 8.000 filas no caben en una tabla.
- **La ruta `/territorios/provincias/:codigo/municipios`:** es la de la API sin `/api`. La comunidad se saca de la provincia para «Volver».
- **La provincia fija:** el contrato no deja cambiar de provincia a un municipio.
- **El código empieza por el de la provincia:** es una regla del dominio, así que el formulario la comprueba antes de llamar a la API.

- **Los servicios heredan de `BaseCrud`** y **una flecha con ayuda** lleva a lo que cuelga de cada fila, en vez de un botón con texto: cambios pedidos por el usuario después del plan 3.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** un listado por páginas usa `Pagina<T>` de `api/api.ts` y un `hg-paginador`, y el `httpResource` depende de la señal con el número de página.

No hay ADR nuevos.

## Dudas pendientes

- **El E2E del roadmap «ver València entre los municipios»** tendrá que pasar a la página 13, porque València no está en la primera. Otra opción es pedir a Damian un filtro por nombre en el contrato. Se decide en el issue de tests.
- **Los textos «Borrar municipio» y «El código tiene que empezar por 46»** se han puesto al redactar el plan.

## Discrepancias con los planes anteriores

- **[provincias-pantalla.md](provincias-pantalla.md), «Fuera de alcance»:** dejaba los municipios para después. Ahora entran aquí.
- **[roadmap.md](/agents_plans/roadmap.md), issue 4:** dice «un formulario de código y nombre obligatorios». Aquí, además, el código tiene que empezar por el de la provincia.

- **[provincias-pantalla.md](provincias-pantalla.md), tarea 2 y «Decisiones»:** ponían un botón con el texto «Provincias» (`textoAccion` y `accion`). Ahora es una flecha (`etiquetaFlecha` y `flecha`) con la ayuda «Ver provincias».
- **[provincias-pantalla.md](provincias-pantalla.md), tarea 1:** cada servicio escribía sus peticiones. Ahora las heredan de `BaseCrud`.

## Descartado

- **Cargar todos los municipios de una provincia de golpe:** el contrato siempre da páginas.
- **Elegir la provincia en el formulario:** el contrato no deja cambiarla.
- **`/territorios/comunidades/:c/provincias/:p/municipios`:** la dirección es más larga, y la provincia ya dice cuál es su comunidad.
- **Buscador y selector del tamaño de página:** el contrato no tiene filtro, y 20 basta.

## Fuera de alcance

- El backend real. json-server no comprueba que el código empiece por el de la provincia; el real lo rechaza (se ve qué error da al juntar las dos partes).
- Borrar un municipio que usa una dirección: aún no hay direcciones.
- Los tests E2E, que son del issue de tests.
- Crear el issue o la rama, y hacer commits: lo hace el usuario.
