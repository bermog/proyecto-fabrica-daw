---
description: Rediseño de las pantallas de territorios (issue 5) — un solo listado de comunidades y, al pulsar, diálogos apilados con los campos ya editables, Guardar, Borrar y la tabla de lo que cuelga de cada uno.
sources:
  - resource: pendientes.md
---

# Territorios 5 · Rediseño con diálogos editables

Cambiar las tres páginas de territorios por una sola, con el listado de comunidades. Al pulsar una fila se abre un diálogo con los datos ya editables y, debajo, la tabla de sus provincias. Con la provincia y el municipio pasa lo mismo, cada uno en un diálogo encima del anterior.

## Intención

Las pantallas de los planes anteriores funcionan, pero el profesor no las da por buenas. Hoy cada fila tiene editar, borrar y una flecha que lleva a otra página, y para cambiar un dato hay que ver primero los detalles y pulsar después «Editar». Su ejemplo es el carrito de Amazon: al abrirlo ya salen todas las opciones, sin un paso previo para poder editar. Lo de ahora no le parece intuitivo ni fácil para el usuario.

Al acabar:

- `Territorios` enseña solo código y comunidad, más el botón de alta.
- Pulsar algo abre todo lo que se puede hacer con ello: verlo, editarlo, borrarlo y entrar en lo que contiene.
- Nunca hay que pulsar «Editar» antes de editar.

Si algo no sale como está previsto, manda esa idea: **lo que parece un campo se puede editar, y no hay pasos de más**.

## Contexto

Todo está en `frontend/`, en Angular 22 sin Material ni CDK. `A` es `src/app`.

- **Página y rutas:** `A/features/territorio/paginas/` tiene `comunidad-listado`, `provincia-listado` y `municipio-listado`, con sus rutas en `territorio.routes.ts`. El borrado con confirmación y aviso está copiado en las tres.
- **Diálogos de territorio:** `A/features/territorio/dialogos/detalles/` (solo lectura) y `dialogos/formulario/` (alta y edición, con `campos-territorio.ts`).
- **`DialogosService`** (`A/shared/ui/dialogos/dialogos-service.ts`) crea un `<dialog>` nativo. Admite `width`, 480 px por defecto, con un tope de 90vw. Los diálogos ya se pueden apilar: el aviso de error sale encima del formulario. La × llama a `ref.cerrar()`, el clic fuera llama a `ventana.close()` y Escape lo cierra el navegador, así que ahora nada puede impedir el cierre.
- **`hg-boton`** solo tiene primario (`destacado`), primario rojo (`peligroso`) y terciario. No tiene secundario, terciario peligroso ni apagado. El SCSS `_boton.scss` ya tiene `--importancia-secundaria`, `--funcion-peligrosa` y `:disabled`.
- **`hg-tabla`** pone siempre la columna «Acciones». La fila no se puede pulsar, solo el campo de `campoEnlace`. El estilo ya resalta la fila entera al pasar por encima.
- **`hg-formulario`** solo tiene campos de texto, lleva fijos «Cancelar» y «Guardar», crea sus controles en `ngOnInit` y no sabe si hay cambios. Los `id` de sus campos son siempre `campo-codigo` y `campo-nombre`: **con diálogos apilados se repetirían, y pulsar una etiqueta llevaría al campo de otro diálogo**.
- **`DetallesService`** (`A/shared/ui/dialogos/detalles/`) solo lo usan los tres diálogos de detalles de territorio.
- **json-server** (`json-server/server.cjs`) ya rechaza con un 409 borrar algo con hijos. En un `PUT` ignora el código sin dar error, porque es su identificador.
- **`db.json`** tiene datos de prueba en git: la comunidad `20`, las provincias `00` y `53`, y los municipios `00123` y `53123`.
- **Reglas del código:** 2 dígitos en comunidad y provincia, 5 en municipio, y los 2 primeros son los de su provincia.
- **La wiki no coincide con el código:** [Tecnología del frontend](/agents_wiki/frontend/technology.md) dice que json-server borra aunque haya hijos, y ya no es así. Además, `shared/ui/dialogos/formulario/formulario-dialogo.ts` importa `mensajeDeError` de `api/`, y [Arquitectura del frontend](/agents_wiki/frontend/architecture.md) dice que `shared/ui/` solo importa de `shared/ui/`.

### Contrato: el código pasa a ser editable

Hoy el `territorios.yaml` de la rama `territorios-backend-6` solo deja editar el nombre («El código no cambia»), y en la provincia, también su comunidad. Damián ya sabe que esto cambia y lo va a cambiar. Este plan supone lo siguiente; si el yaml acaba siendo distinto, **manda el yaml**:

| Operación | Cuerpo |
|-----------|--------|
| `PUT /api/comunidades/{codigo}` | `codigo`, `nombre` |
| `PUT /api/provincias/{codigo}` | `codigo`, `nombre`, `comunidadCodigo` |
| `PUT /api/municipios/{codigo}` | `codigo`, `nombre` |

- El código de la dirección es el actual, y el del cuerpo, el nuevo. Responde 200 con el objeto ya cambiado.
- 409, con el motivo en `detail`, si el código nuevo ya existe, o si cambia el código de una comunidad con provincias o de una provincia con municipios.

Lo que toca en el backend: los tres esquemas `Update…Request`, los textos «El código no cambia», el 409 en los tres `PUT`, y guardar el cambio de una clave primaria, que con JPA no es un guardado normal.

### Cómo queda cada diálogo

De arriba abajo:

1. Título con el nombre guardado, y la ×.
2. Campos editables.
3. Datos como texto, con `c-dato`.
4. «Guardar» (secundario) y «Borrar» (terciario peligroso).
5. Título de la tabla con su botón de alta, la tabla y, en municipios, el paginador.

| Diálogo | Ancho | Campos | Datos como texto | Tabla |
|---------|-------|--------|------------------|-------|
| Comunidad | 640 px | Código, nombre | Número de provincias y de municipios | Provincias: «Código» y «Provincia» |
| Provincia | 640 px | Código, nombre, comunidad (lista) | Número de municipios | Municipios: «Código» y «Municipio», de 20 en 20 |
| Municipio | 480 px | Código, nombre | Provincia y comunidad | — |

## Tareas

Todas se hacen en `frontend/`. Los nombres nuevos son orientativos. Los tests son unitarios, junto a cada fichero.

- [✅] **1. Preparar json-server.**
  - Quitar de `db.json` la comunidad `20`, las provincias `00` y `53`, y los municipios `00123` y `53123`.
  - En `server.cjs`, tratar el `PUT` que cambia el código según [el contrato](#contrato-el-código-pasa-a-ser-editable): 409 con `title`, `status` y `detail` si el código nuevo ya existe o si tiene hijos, reutilizando `dependientes`; si no, cambiarlo en `router.db`, guardar y responder 200 con el objeto. json-server no cambia su identificador, así que esa petición no puede llegar al router. Para leer el cuerpo antes del router hace falta `jsonServer.bodyParser`. Un `PUT` con el mismo código sigue como hasta ahora.
  - Ordenar por código los listados de los tres recursos, también los que van por páginas, con `_sort` y `_order` de json-server.
  - Hecho: hay 19 comunidades, 52 provincias y 8.132 municipios. Una comunidad `00` sale la primera. Cambiar el código de un municipio funciona y conserva su `provinciaCodigo`; cambiar el de la comunidad `02`, o poner a un municipio un código que ya existe, da un 409 con su motivo. `db.json` queda solo con los datos del INE.
- [✅] **2. Ampliar `hg-boton`** con secundario, terciario peligroso y apagado, usando las clases que ya tiene `_boton.scss`.
  - Los botones actuales no cambian de aspecto: `peligroso` solo sigue siendo primario rojo en la confirmación.
  - Apagado es el `disabled` del `<button>` de dentro. Un clic sobre `hg-boton` apagado no debe hacer nada.
  - Hecho: tests de las variantes nuevas y del apagado; `ng build` y `ng test --watch=false` pasan.
- [✅] **3. Ampliar `hg-formulario`.**
  - Campo de tipo lista: un `<select>` con opciones de valor y texto, que pueden llegar después de crear el formulario.
  - `id` únicos por formulario, también en `for` y `aria-describedby`.
  - Saber si hay cambios: comparar los valores con los últimos guardados, no con si se ha tocado el campo. Tras guardar, los valores nuevos pasan a ser los guardados.
  - Botones configurables. Por defecto, «Cancelar» y «Guardar» como ahora, para el alta. En la edición, «Guardar» secundario, apagado sin cambios, y sitio para otro botón y para los datos que van entre los campos y los botones.
  - Con cambios y errores, «Guardar» se puede pulsar y enseña los errores, sin llamar a la API.
  - Hecho: tests de apagado sin cambios, encendido al cambiar, apagado al volver al valor original o al guardar, lista y `id` distintos en dos formularios; el alta sigue igual.
- [✅] **4. Preguntar antes de cerrar un diálogo con cambios.**
  - `DialogoRef` admite una comprobación opcional que decide si se puede cerrar. `DialogosService` la usa para la ×, el clic fuera y Escape. Sin ella, todo sigue como ahora. Un cierre desde el código, como tras borrar, no pregunta.
  - Para Escape hay que parar la tecla (`keydown`) además del evento `cancel`: Chrome no siempre deja parar `cancel` si se pulsa Escape dos veces seguidas.
  - La pregunta es la de `ConfirmacionService`: «¿Descartar los cambios?», con el botón «Descartar». No se abren dos a la vez.
  - Hecho: tests de que con la comprobación no se cierra sin confirmar por ninguna de las tres vías, y de que sin ella se cierra.
- [✅] **5. Cambiar la tabla y dejar una sola página.** Van juntas, porque las páginas de provincias y municipios usan lo que se quita.
  - `hg-tabla`: se quitan la columna «Acciones», la flecha y sus avisos. Toda la fila avisa al pulsarla, una sola vez. El texto de la columna principal sigue siendo un botón, para llegar con Tab y pulsar con Intro.
  - Borrar `provincia-listado/` y `municipio-listado/` y sus rutas. Antes, mirar en ellas lo que hace falta en las tareas 8 y 9; después, están en git.
  - `territorio.routes.ts` queda con una sola ruta, `''`, que carga `ComunidadListado`. Se quitan `comunidades` y la redirección. El menú ya lleva a `/territorios`.
  - `comunidad-listado`: columnas «Código» y «Comunidad», y «Nueva comunidad». Se quitan editar, borrar y flecha. De momento, la fila abre los detalles que ya hay.
  - Hecho: tests de pulsar la fila y del botón; `ng build` y `ng test --watch=false` pasan, y `/territorios` enseña las 19 comunidades sin cambiar de dirección.
- [✅] **6. Hacer la base común de los diálogos de edición**, en `A/shared/ui/dialogos/`.
  - Antes, mover `mensajeDeError` de `A/api/api.ts` a un fichero propio en `A/shared/ui/dialogos/`, y cambiar el import de quien la use. Así nada de `shared/ui/` importa de `api/`.
  - Un componente genérico que usan los tres diálogos: recibe el título, los campos, los datos como texto, cómo guardar, cómo borrar y el texto de la confirmación, y deja un hueco para la tabla. Usa `hg-dialogo` y `hg-formulario`.
  - Guardar: si va bien, el diálogo sigue abierto, «Guardar» se apaga y quien lo usa recibe el objeto guardado, para actualizar el título y las peticiones con el código nuevo. Si falla, sale el aviso con `mensajeDeError` y no se pierde lo escrito.
  - Borrar: pide confirmación como ahora («Borrar provincia», «¿Borrar la provincia "Teruel"?», «Borrar»). Si va bien, el diálogo se cierra; si falla, sale el aviso y sigue abierto.
  - Con cambios sin guardar, usa la comprobación de la tarea 4.
  - Hecho: tests de guardar bien y mal, borrar bien y mal, y cerrar con cambios; ningún fichero de `shared/ui/` importa de `api/`; `ng build` y `ng test --watch=false` pasan.
- [✅] **7. Hacer el diálogo del municipio**, en `A/features/territorio/dialogos/`, con su servicio, sobre la base de la tarea 6.
  - `campoCodigo` deja de desactivarse al editar. El código tiene que seguir empezando por el de su provincia.
  - Datos como texto: provincia y comunidad, con las peticiones de `municipio-detalles-service.ts`.
  - Su formulario queda solo para el alta, y se borra `municipio-detalles-service.ts`.
  - Hecho: `ng build` y `ng test --watch=false` pasan, con un test de que enseña sus campos y envía `codigo` y `nombre`.
- [✅] **8. Hacer el diálogo de la provincia.**
  - La comunidad es una lista con todas las comunidades de `ComunidadApi.listar()`.
  - Tabla de municipios con `hg-paginador`, `listarDeProvincia` y el total en un `linkedSignal` (ADR-04). El número de municipios sale de ese total.
  - Pulsar un municipio abre su diálogo encima. Al cerrarse, la tabla se vuelve a pedir en la misma página. **Si esa página se ha quedado vacía y no es la primera, se va a la anterior.**
  - «Nuevo municipio» abre el formulario de alta de ahora; al guardar se cierra y la tabla se actualiza.
  - «Cargando…» y «No se han podido cargar los municipios» salen en el sitio de la tabla.
  - Su formulario queda solo para el alta, y se borra `provincia-detalles-service.ts`.
  - Hecho: `ng build` y `ng test --watch=false` pasan, con tests de la página vacía y de abrir un municipio.
- [✅] **9. Hacer el diálogo de la comunidad y conectarlo.**
  - Tabla de provincias con `listarDeComunidad`, y los totales como en `comunidad-detalles-service.ts`. Pulsar una provincia abre su diálogo encima; al cerrarse se actualizan la tabla y los totales. «Nueva provincia» abre el formulario de alta.
  - Carga y error en el sitio de la tabla.
  - La fila de `comunidad-listado` abre este diálogo; al cerrarse, el listado se vuelve a pedir.
  - Su formulario queda solo para el alta. Se borran `comunidad-detalles-service.ts`, `A/shared/ui/dialogos/detalles/` y lo que quede sin uso.
  - Hecho: `ng build` y `ng test --watch=false` pasan, con un test de abrir una provincia.
- [✅] **10. Quitar `hg-boton` y `hg-boton-icono`: los botones son `<button>` con clases BEM.**
  - Las plantillas escriben el botón con las clases del bloque, por ejemplo `<button type="button" class="c-boton c-boton--size-m c-boton--funcion-peligrosa c-boton--importancia-terciaria">Borrar</button>`. Un botón de solo icono lleva `aria-label` y `title`, y dentro `<svg class="c-icono" hgIcono="close">`. Se borran `shared/ui/componentes/boton/` y `boton-icono/`, y todos los sitios que los usan (el formulario, el diálogo, el paginador, los diálogos de aviso y confirmación, los de edición y las páginas) pasan a `<button>`.
  - Apagado es el `disabled` del propio `<button>`. Un botón con `[disabled]` ya no recibe el clic, así que se quita el apaño del `pointer-events` del host.
  - Se quedan los componentes que aportan comportamiento y no solo una clase: `hg-tabla`, `hg-formulario`, `hg-paginador`, `hg-dialogo` y `hg-dialogo-edicion`, y el icono `svg[hgIcono]`. Ninguno decide su aspecto con una entrada: quien los usa escribe las clases.
  - Los botones no cambian de aspecto: confirmar, primario rojo; aceptar y cerrar, primarios; «Guardar» del alta, primario; «Guardar» de la edición, secundario; «Borrar» del diálogo de edición, terciario rojo; la ×, el paginador y el resto, terciarios de solo icono.
  - En `_boton.scss`, quitar la regla `hg-boton` si ya no se usa. Si hace falta tocar los estilos, con el skill `sass-tokens-componentes`.
  - Los tests que probaban `hg-boton` pasan a probar quien lo usa: «Guardar» apagado sin cambios, y el botón de borrar. Se borran los specs de `hg-boton` y `hg-boton-icono`.
  - Hecho: `grep` no encuentra `hg-boton` ni `BotonIcono` en `src`; `ng build` y `ng test --watch=false` pasan.
- [✅] **11. Comprobar que todo funciona**, con `npm run api` y `npm start`:
  1. `ng build`, sin errores ni avisos, y `ng test --watch=false`, en verde.
  2. `/territorios` enseña 19 comunidades, con solo código y comunidad. Se puede recorrer y abrir con el teclado.
  3. Comunitat Valenciana → Valencia/València → página 13 → València: tres diálogos apilados, que se cierran de uno en uno.
  4. «Guardar» está apagado al abrir, se enciende al escribir y se apaga al guardar. El nombre nuevo sale en el título y, al cerrar, en la tabla de debajo.
  5. Con cambios, la ×, pulsar fuera y Escape (también dos veces seguidas) preguntan. Sin cambios, cierran.
  6. Cambiar el código de Aragón, o borrarla, muestra el aviso con el motivo y no pierde lo escrito.
  7. Se crean una comunidad, una provincia y un municipio; se les cambia el código, cuando no tienen hijos; se cambia la provincia de comunidad; y se borran.
  8. Con 21 municipios en una provincia, borrar el de la segunda página lleva a la primera.
  9. Pulsar una etiqueta lleva al campo del diálogo de encima.
  10. En una ventana de ancho de móvil, los diálogos caben y se puede bajar por ellos.
  11. Con json-server parado, cada tabla dice que no se ha podido cargar.
  12. La consola no tiene más errores que los de las peticiones que se hacen fallar y los `NG0912` ya conocidos. Se paran los servidores arrancados y `db.json` queda como tras la tarea 1.
- [✅] **12. Actualizar las preguntas de defensa**, en `agents_plans/20261210-182405-5-territorios-frontend/preguntas/preguntas-defensa.md`.
  - Corregir o quitar lo que ya no es verdad: las páginas de provincias y municipios, sus rutas, la flecha, la columna «Acciones», los detalles de solo lectura y el código desactivado.
  - Añadir preguntas, con el mismo estilo, sobre lo nuevo: por qué diálogos y no páginas, cómo se sabe si hay cambios, cómo se pregunta antes de cerrar, qué hace la base común y qué pasa al cambiar un código.
  - Hecho: ninguna respuesta nombra un fichero o un comportamiento que ya no existe.
- [✅] **13. Añadir este plan al issue #5 de GitHub**, con el skill `do-git`: un quinto punto en su lista, «`rediseno-dialogos.md`: un solo listado y diálogos editables en lugar de las páginas de provincias y municipios», y «cinco planes» donde dice «cuatro». El resto del texto no cambia y el issue sigue abierto.
  - Hecho: `gh issue view 5` enseña los cinco planes.

Al acabar, **se para**: se explica al usuario, con palabras sencillas, qué ha cambiado, por qué y qué le pueden preguntar.

## Decisiones

Tomadas por el usuario tras hablar con su profesor.

- **Un listado y diálogos en lugar de tres páginas:** es lo que pide el profesor. Candidata a ADR, en `agents_wiki/frontend/ADR.md`.
- **Campos siempre editables y «Guardar» apagado sin cambios:** nunca hace falta un «Editar» previo.
- **El código se puede cambiar:** lo ha hablado el usuario, y Damián lo sabe. Cambia una regla del dominio.
- **Con hijos, el código no se cambia:** es la misma regla que al borrar, y evita que los municipios queden con un código que no empieza por el de su provincia.
- **Diálogos apilados:** al cerrar uno se vuelve al anterior tal como estaba.
- **El municipio también tiene diálogo:** conserva su edición y su borrado, que pide el roadmap.
- **Alta con un botón junto a cada título y el formulario de ahora:** la tabla queda limpia y se mantiene el alta.
- **Tras guardar, el diálogo sigue abierto:** se puede seguir con lo que contiene.
- **Cerrar con cambios pregunta:** con los campos siempre editables es fácil cambiar algo sin querer.
- **Toda la fila se puede pulsar.**
- **Borrar confirma y avisa si falla:** la regla la decide solo la API.
- **Se mantienen todos los detalles, como texto, y la comunidad de la provincia se elige en una lista.**
- **Botones bajo los campos, antes de la tabla:** se ven sin bajar y quedan junto a lo que guardan y borran.
- **Los botones son `<button>` con clases BEM, sin `hg-boton` ni `hg-boton-icono`:** lo pide el usuario, para que el HTML use los mismos nombres que el SCSS. Se mantienen los componentes con comportamiento (tabla, formulario, paginador, diálogos).
- **Un diálogo por entidad con una base común:** el profesor ya ha dado por buena esa forma de organizarlo.
- **640 px con tabla y 480 px sin ella.**
- **Columnas «Código» y «Comunidad», «Provincia» o «Municipio».**
- **Se borran las páginas y rutas de provincias y municipios:** no quedan dos formas de hacer lo mismo. Se pierde entrar en una provincia por su dirección.
- **La página pasa a `/territorios`:** ya no hay más páginas, y la dirección queda más corta.
- **Sin botón «Cerrar»:** se cierra con la ×, Escape o pulsando fuera, y quedan solo los botones que pide el profesor.
- **Al borrar se cierra solo ese diálogo** y se vuelve al anterior.
- **«Guardar» se apaga al volver a escribir el valor original:** no hay nada que guardar.
- **Si una provincia cambia de comunidad, su diálogo sigue abierto**, como con cualquier otro cambio. Al cerrarlo, ya no está en la tabla de debajo.
- **En el alta, «Guardar» sigue siendo primario:** ahí es la acción principal.
- **Las tablas de debajo se actualizan al cerrar el diálogo de encima**, no al guardar: es más sencillo, y mientras tanto quedan casi tapadas.
- **Los textos al cerrar con cambios:** «¿Descartar los cambios?», con «Cancelar» y «Descartar».
- **json-server ordena por código**, como el contrato.
- **Se arregla la última página vacía y se limpia `db.json`.**
- **Tests unitarios del comportamiento nuevo.**
- **`mensajeDeError` pasa a `shared/ui/`:** solo lee el texto de un error, no sabe nada de la fábrica, y la regla de que `shared/ui/` no importa de `api/` queda sin excepciones.
- **Las preguntas de defensa se actualizan y el issue #5 recoge este plan:** el usuario va a defender lo nuevo, no lo que se quita.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Territorios](/agents_wiki/domain/territorios.md):** el código se puede cambiar si no tiene provincias o municipios, y no se puede repetir. Un municipio sigue sin cambiar de provincia.
- **[Componentes genéricos](/agents_wiki/frontend/componentes-genericos.md):** los botones como `<button class="c-boton ...">` en lugar de `hg-boton` y `hg-boton-icono`, la fila pulsable de `hg-tabla` sin «Acciones» ni flecha, las listas y la detección de cambios de `hg-formulario`, y la base de los diálogos de edición en lugar de «Detalles».
- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** el alta y la edición ya no son el mismo diálogo, el código ya no sale desactivado, cerrar con cambios pregunta, `mensajeDeError` ya no está en `api.ts` (también lo dice la tabla de carpetas), y los ejemplos de listado por páginas y de rutas apuntan a ficheros que se borran.
- **[Tecnología del frontend](/agents_wiki/frontend/technology.md):** json-server rechaza borrar con hijos, trata el cambio de código y ordena por código.
- **[Decisiones del frontend](/agents_wiki/frontend/ADR.md):** en ADR-02, al editar ya se envía el código; en ADR-03, ninguna página usa ahora un parámetro de la ruta, aunque la regla sigue para las próximas; y un ADR nuevo:

  > ## ADR-06 · El mantenimiento se hace en diálogos editables, no en páginas de detalle
  >
  > **Contexto**: Para cambiar un dato había que abrir los detalles y pulsar «Editar», y para ver lo que cuelga de una fila, ir a otra página. Al profesor no le parece intuitivo.
  > **Decisión**: Pulsar una fila abre un diálogo con los campos ya editables, «Guardar», «Borrar» y la tabla de lo que contiene. Lo que se abre desde esa tabla sale en otro diálogo encima.
  > **Alternativas descartadas**: Una página por nivel con acciones en cada fila, porque reparte las opciones y añade pasos. Un diálogo de solo lectura con un botón «Editar», porque obliga a un paso que no aporta nada. Un solo diálogo que cambia de contenido, porque hay que decidir qué pasa con los cambios sin guardar al moverse.
  > **Consecuencias**: Todo lo que se puede hacer con un elemento está en un sitio. No se puede enlazar a una provincia por su dirección. Cerrar con cambios sin guardar tiene que preguntar.

- **[Índice](/agents_wiki/index.md):** las líneas de las páginas cuya descripción cambie.

## Dudas pendientes

Ninguna. Falta que Damián confirme que su contrato queda como supone [este plan](#contrato-el-código-pasa-a-ser-editable).

## Discrepancias con los planes anteriores

- **[comunidades-pantalla.md](comunidades-pantalla.md):** el clic en la fila abría unos detalles de solo lectura y se editaba desde la tabla; descartaba «Editar, borrar y ver provincias desde el diálogo de detalles». Ahora es justo eso. El código ya no sale desactivado, y el `PUT` envía también el código. La página estaba en `/territorios/comunidades` y pasa a `/territorios`.
- **[provincias-pantalla.md](provincias-pantalla.md) y [municipios-pantalla.md](municipios-pantalla.md):** sus páginas, sus rutas, «Volver» y la flecha desaparecen. La comunidad de una provincia pasa a poder cambiarse.
- **[pendientes.md](pendientes.md):** «Última página vacía» se resuelve aquí. Los demás siguen pendientes.
- **[roadmap.md](/agents_plans/roadmap.md), issue 2:** dice que los códigos «no se cambian al editar». Ahora sí.

## Descartado

- **Un botón «Editar» que pasa a «Guardar»:** sin cambios apenas haría nada, y es el paso de más que no quiere el profesor.
- **Ocultar «Guardar» sin cambios:** los botones se moverían al aparecer.
- **El código en el título o desactivado:** el código tiene que poder editarse.
- **Cambiar en cascada los códigos de los hijos:** mucho más trabajo, sobre todo en el backend.
- **Actualizar los hijos sin tocar el código de los municipios:** incumple la regla del INE.
- **Apagar «Borrar» si tiene hijos:** con los datos del INE saldría casi siempre apagado.
- **Un solo diálogo que cambia de contenido, con «Volver»:** obliga a programar esa navegación.
- **Tres diálogos independientes:** guardar, borrar y avisar se repetirían tres veces.
- **Dejar las páginas antiguas sin enlazar:** código sin uso que habría que mantener y defender.
- **Abrir el diálogo de lo recién creado:** un paso más que programar.
- **Botones después de la tabla:** en una provincia habría que bajar 20 filas.

## Fuera de alcance

- El backend y el `territorios.yaml`: los cambia Damián.
- Los tests E2E, que van en otro issue.
- Cambiar un municipio de provincia.
- Buscador, orden y selector de tamaño de página.
- El resto de [pendientes.md](pendientes.md).
- Cerrar el issue, hacer commits y regenerar el resumen HTML: se hace cuando lo pida el usuario.
