---
description: Las carpetas de código del frontend Angular con qué va en cada una y cuál puede importar de cuál, las reglas de nombres de ficheros, clases y selectores, el routing, las 2 áreas tienda web y panel, que los layouts colocan y los componentes solo se ven, la identidad visual con sus colores, logo y favicon, los diálogos abiertos con MatDialog con los que se avisa al usuario y se le pide confirmación, los diálogos de formulario para el alta, los diálogos de edición apilados con los que se mantiene una entidad y que preguntan al cerrar con cambios, cómo se muestran la carga y los errores de la API, cómo se hace un listado por páginas, y las pantallas que combinan datos de varios módulos del backend. Leer cuando añades o cambias una pantalla, un listado, un componente, un formulario, un diálogo, un mensaje al usuario o un servicio de la API, cambias un color, el logo o el favicon, o cambias cómo llama el frontend al backend.
---

# Arquitectura del frontend

## Carpetas

El frontend es el proyecto Angular de `frontend/`. Sus carpetas de código siguen la guía de estilo de Angular con la estructura de carpetas de [Angular: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas). Dentro de `frontend/src/app`:

| Carpeta | Contenido |
|---------|-----------|
| `api/` | Todo lo que habla con el backend. `api.ts` tiene lo que comparte toda la API, como la URL base y `Pagina<T>`, la respuesta de un listado por páginas, y `base-crud.ts`, las operaciones que comparten sus servicios. 1 carpeta por cada módulo del backend, con su mismo nombre, y dentro 1 carpeta por cada controller del módulo, en kebab-case y sin `Controller`, como `api/territorios/comunidad/`, con su servicio `<controller>-api.ts` y sus modelos `<controller>.model.ts`. `api/views/` tiene los modelos que devuelven varios controllers. |
| `core/` | Los servicios de toda la aplicación que no se muestran, agrupados por tema: `core/auth/` tiene la sesión, el login y el logout, los guards y el interceptor que manda al usuario al login cuando caduca la sesión. |
| `shared/ui/` | Piezas genéricas que no saben nada de esta aplicación: `componentes/` y `dialogos/` (con `mensaje-de-error.ts`, que lee el texto de un error de la API). |
| `shared/common/` | Piezas de esta aplicación que no son una funcionalidad: `main-layout/` (cabecera, menú lateral, contenido y pie), la cabecera, el menú lateral, el pie y el login. |
| `features/` | 1 carpeta por cada funcionalidad del menú, en singular. Dentro: `paginas/` con `<funcionalidad>.routes.ts` y 1 carpeta por página, `dialogos/`, `componentes/`, y 1 carpeta por cada subfuncionalidad con su propia opción de menú, con las mismas carpetas dentro. |

- `app.ts` solo tiene el router outlet. `app.config.ts` da el router, el cliente HTTP, las opciones comunes de los diálogos, el locale `es-ES` y la moneda `EUR`.
- Los estilos globales están en `frontend/src/styles.scss` y su carpeta `styles/`.

### Imports entre carpetas

| Carpeta | Puede importar de |
|---------|-------------------|
| `features/` | `shared/`, `api/`, y los `componentes/` y `dialogos/` de otras funcionalidades. Nunca una página de otra funcionalidad: llega a ella el router. |
| `shared/common/` | `shared/ui/`, `core/`, `api/` |
| `core/` | `api/` |
| `shared/ui/` | Solo `shared/ui/` |
| `api/` | Solo `api/`. Un modelo que comparten varios controllers va en `api/views/`. |

## Áreas

El frontend tiene 2 áreas, según [Producto](../domain/product.md):

- La tienda web, para las Tiendas: el catálogo público, el registro, el carrito, los pedidos con sus pagos y documentos, y los datos de la Tienda.
- El panel, solo para los Trabajadores: pedidos, muebles, categorías, materiales, planta, compras, facturas emitidas y recibidas, cuentas, clientes, trabajadores y territorios.

## Convenciones de nombres

- Carpetas y ficheros en kebab-case, clases en PascalCase. Nombres en español, como los módulos del backend y el [glosario](../domain/glossary.md), salvo en la carpeta `api/`, donde los verbos y los términos técnicos van en inglés y los sustantivos del dominio en español, como en el backend (ADR-15 de [las decisiones](ADR.md)).
- Sin sufijo de tipo de Angular como `.component.ts`: un componente toma el nombre de su carpeta, `producto-listado/producto-listado.ts` con su `.html`, `.spec.ts` y, si tiene estilos, `.scss`. Su clase es `ProductoListado`.
- Un servicio de la API es `<controller>-api.ts` con la clase `<Controller>Api`. Extiende [BaseCrud](/frontend/src/app/api/base-crud.ts), que ya tiene `list`, `get`, `create`, `update` y `delete`, así que solo le pasa su recurso en el constructor, con `super()`, y añade lo que no es estándar (ADR-02 de [las decisiones](ADR.md)). Los métodos que añade se nombran como los del backend, con el verbo en inglés y el sustantivo en español: `listByComunidad`, `countByProvincia`. Las constantes de [api.ts](/frontend/src/app/api/api.ts) también van en inglés: `API_URL` y `PAGE_SIZE`. Sus métodos que leen devuelven un `httpResource`, y los que crean, editan o borran usan `HttpClient` y devuelven un `Observable`, porque Angular desaconseja `httpResource` para escribir. Un fichero de modelos acaba en `.model.ts`. Un diálogo de una funcionalidad es `<entidad>-dialogo.ts` con su servicio `<entidad>-dialogo-service.ts`, y el de alta, `<entidad>-formulario-service.ts`.
- El prefijo es `hg-`, de Fábrica Hermanos García, en los selectores y en las variables CSS de los estilos, como `--hg-sys-*` y `--hg-sem-*`. Una página y un diálogo no tienen selector.
- Funcionalidades en singular. URLs en plural y en kebab-case: `/pedidos`, `/pedidos/:id`.
- Una página no tiene `.scss`. Solo tienen estilos propios los componentes de negocio de `features/` y `main-layout`, para ocupar toda la pantalla.

## Routing

- `app.routes.ts` tiene 1 ruta por funcionalidad, cargada con `loadChildren` desde su `<funcionalidad>.routes.ts`. Las rutas que necesitan login son hijas de `main-layout`, y el login queda fuera.
- `app.routes.ts` carga `main-layout` con `loadComponent`, para que el bundle inicial no crezca. Aun así, el arranque pesa unos 514 kB, porque Material entra en él (ADR-08 de [las decisiones](ADR.md)), y el aviso de `angular.json` está en 550 kB.
- La última ruta de `app.routes.ts` es `**`: una dirección que no existe redirige a `territorios`, para que la pantalla no se quede vacía.
- Una funcionalidad carga cada página con `loadComponent`. Una subfuncionalidad cuelga de una ruta sin página que solo agrupa a sus hijas.

- Los parámetros de la ruta, como `:codigo`, llegan a la página como inputs (ADR-03 de [las decisiones](ADR.md)). Hoy ninguna página tiene uno.
- Los territorios son 1 sola página, `/territorios`, [comunidad-listado](/frontend/src/app/features/territorio/paginas/comunidad-listado), y las provincias y los municipios se ven en diálogos (ADR-06 de [las decisiones](ADR.md)).

## Componentes

- Las tablas, los formularios sencillos, el paginador y los diálogos de edición se hacen con los [componentes genéricos](componentes-genericos.md). El botón es `<button hgBoton>` con las clases `c-boton--*` escritas en él, y el icono es `<hg-icono nombre="...">`.
- El HTML dice qué se ve y el `.ts`, cómo se consigue (ADR-01 de [las decisiones](ADR.md)): las columnas de una tabla se escriben en el HTML, y la lógica de la carga está en `hg-tabla`.
- Los componentes se dibujan con HTML propio y clases BEM globales: bloques `c-*` en `s04_components/`, layouts `l-*` en `s05_layouts/` y modificadores globales `g--*` en `s06_global/`. Un bloque se nombra por su forma, no por el negocio.
- Hay 2 clases de bloques (ADR-09 de [las decisiones](ADR.md)). Los layouts `l-*` solo colocan, sin colores, bordes ni fuentes, y los componentes `c-*` solo se ven y no colocan nada, ni sus elementos BEM ni otros bloques. La colocación se escribe en el HTML con `l-flex` (fila o columna, huecos, alineación), `l-columns` (rejilla, con áreas que ocupan varias columnas), `l-extremo` (una cosa a cada extremo) `l-contents` (sin caja propia) y `l-sangrado` (hasta los bordes de su contenedor), y si falta una disposición se añade a `s05_layouts/`. Un `c-*` solo conserva `position`, `z-index` y `overflow` de la barra lateral, el `display` que muestra u oculta según el ancho, y `text-align`.
- Un valor de diseño (color, medida, letra) solo existe en `s01_utilities/`. Los demás ficheros usan las variables `--hg-*`. Los tokens de sistema `--hg-sys-*` se generan en `s03_base/_system-tokens.scss` y los semánticos `--hg-sem-*` en `s03_base/_semantic_tokens.scss`, un fichero propio separado de `_system-tokens.scss` por decisión del proyecto (en `s01_utilities/` están los catálogos: `_system_tokens.scss` y `_semantic_tokens.scss`). El test [medidas-con-token.spec.ts](/frontend/src/styles/medidas-con-token.spec.ts) falla si un fichero de `src/app` o `src/styles` fuera de `s01_utilities/` escribe una medida en `px`, `rem` o `em`. No comprueba los colores ni la letra. Los comentarios y las medidas de la pantalla (`vw`, `vh`) sí se permiten.
- Las listas de valores de `s01_utilities/` solo guardan los valores que algún componente usa, y van de menor a mayor. Un valor sin uso se quita de la lista. Al insertar o quitar un valor cambian las posiciones de los siguientes, así que se actualizan todos los `var(--hg-sys-*-N)` que las usan. `$font-weights` lleva nombres en vez de posiciones, porque se leen mejor.
- Un componente de Angular envuelve un bloque BEM, como `hg-tabla` con `c-tabla`. El aspecto se cambia con clases BEM, y en el botón se escriben en el propio `<button hgBoton>` (ADR-07 de [las decisiones](ADR.md)).
- La aplicación es un panel de escritorio: `l-app` deja el menú lateral siempre fijo, sin versión para móvil (ADR-11 de [las decisiones](ADR.md)).
- El código de los estilos está en [frontend/src/styles](/frontend/src/styles).

## Identidad visual

La aplicación tiene una identidad propia de la fábrica, con un verde teal, grises y blancos tintados del mismo tono (hue 180), su logo y su favicon (ADR-12 y ADR-14 de [las decisiones](ADR.md)).

- Las gamas de [_system_tokens.scss](/frontend/src/styles/s01_utilities/_system_tokens.scss) se llaman por un color básico, como `verde`, `gris` o `marron`. Para qué sirve cada una lo dicen los nombres semánticos de [_semantic_tokens.scss](/frontend/src/styles/s01_utilities/_semantic_tokens.scss), como `principal`, `texto` o `fondo`, y esos son los que usan los componentes.
- `principal` y `exito` apuntan a la misma gama, `verde`. La acción y los enlaces usan el tono 5 de `principal`. Hoy la aplicación no muestra mensajes de color. Uno de aviso o de error usa el tono 9 de su color de fondo, el 7 en el borde y el 3 en el texto, y uno de éxito, el 9, el 7 y el 5.
- Cada gama tiene 9 tonos, del más oscuro al más claro, con pasos graduales en los que la luminosidad sube siempre y el color no da saltos. El tono 5 es el de referencia, el que llevan los botones con fondo. Al cambiar un tono se comprueban también los 2 de al lado.
- `alternativo` es solo para botones y `aviso` solo para mensajes, porque sus tonos más oscuros y más claros se parecen. El botón alternativo primario lleva el tono 5, un amarillo vivo, con el texto oscuro `texto-1`. El secundario y el terciario, que no tienen fondo, llevan el tono 3, porque el amarillo vivo no se lee sobre blanco.
- El fondo de la aplicación es un gris con matiz teal. La cabecera, el menú y las tarjetas son blancos y se separan con bordes finos; la tarjeta lleva además una sombra suave. El favicon lleva los colores escritos a mano, `#DEF0EC` de fondo y `#004337` de trazo.
- Las sombras son 5 niveles de elevación, `--hg-sys-sombra-1` a `--hg-sys-sombra-5`, como en los apuntes de [Diseño Web: Sistema de diseño](https://logongas.es/doku.php?id=clase:daw:diw:diseno-web-sistema-diseno), y cada tipo de elemento usa siempre el suyo: 1 los botones, 2 las tarjetas, 3 los menús desplegables, 4 los avisos flotantes y 5 los diálogos. Los niveles 3 y 4 están reservados, porque esos elementos aún no existen. Los niveles 1 a 4 son sombras de 2 capas, una grande y suave y otra pegada y más oscura que se atenúa al subir de nivel, y el 5 es de 1 capa. Todas van teñidas con el color `rgb(8 20 14)`, un verde casi negro que acompaña a los grises verdosos, en vez de negro puro. Sus valores están en [_system_tokens.scss](/frontend/src/styles/s01_utilities/_system_tokens.scss). La cabecera de una tabla es clara, con el texto gris en mayúsculas y la misma línea fina que las filas.
- Los enlaces `c-enlace` van en verde y en seminegrita, que los distingue del texto sin depender del color, y solo se subrayan al pasar el ratón y con el foco del teclado (`:focus-visible`).
- La opción activa del menú tiene el mismo fondo que la que tiene el ratón encima: la distinguen el texto verde y la seminegrita.
- El logo es un SVG escrito en [cabecera.html](/frontend/src/app/shared/common/cabecera/cabecera.html), con la letra de la aplicación y el color de un token. El logo es un enlace a `/`, con el nombre accesible «Hermanos García, ir al inicio» y el foco por dentro de su hueco, y como `/` redirige a `territorios`, lleva a la única pantalla. El favicon es [favicon.svg](/frontend/public/favicon.svg).
- 2 excepciones a que un valor de diseño solo existe en `s01_utilities/`: el SVG del logo lleva `font-size`, `font-weight` y `stroke-width` escritos en el HTML, que son unidades del dibujo, y el favicon lleva sus colores escritos, porque un fichero suelto no lee las variables.

## Diálogos

Los avisos y las confirmaciones al usuario son [diálogos](glossary.md): no se usa un snackbar, porque desaparece solo. Los 2 diálogos genéricos están en [shared/ui/dialogos](/frontend/src/app/shared/ui/dialogos), y cada uno se abre por su servicio:

- Pedir confirmación: `ConfirmacionService.confirmar()`, con el título, el mensaje y el texto del botón que confirma. Devuelve un `Observable<boolean | undefined>` que solo da `true` con ese botón. «Cancelar» da `false`, y la ×, Escape y pulsar fuera dan `undefined`.
- Informar, por ejemplo de un error: `AvisoService.mostrar()`, con el título y el mensaje. No devuelve nada.

Cuando una acción sale bien no se avisa, porque el resultado ya se ve en la pantalla.

Los diálogos se abren con `MatDialog` de Angular Material (ADR-08 de [las decisiones](ADR.md)), y de Material solo se usa eso. El servicio de cada diálogo llama a `dialog.open(Componente, { data })` y devuelve `afterClosed()`, un `Observable` con lo que se pasó a `close()`. El componente recibe sus datos con `inject(MAT_DIALOG_DATA)` y se cierra con `MatDialogRef.close(valor)`, que cierra sin preguntar. Todos empiezan con `<hg-dialogo [titulo]>`, que pone la cabecera con la ×, y la × solo avisa con su `output` `cerrar`: quien usa `hg-dialogo` decide si cierra o pregunta. La cabecera se separa del contenido con 24 px de espacio y sin línea, en todos los diálogos (ADR-10 de [las decisiones](ADR.md)).

- Las opciones de todos los diálogos están escritas una sola vez en `MAT_DIALOG_DEFAULT_OPTIONS` de [app.config.ts](/frontend/src/app/app.config.ts): 480 px de ancho con un máximo de 90vw, el foco en la ventana al abrir (`autoFocus: 'dialog'`), la clase `c-ventana` en el panel, la clase `c-cortina` en el fondo y sin animación. Un servicio solo añade lo suyo: 640 px en los diálogos de edición y `role: 'alertdialog'` en la confirmación.
- El aspecto de la ventana está en [_c-ventana.scss](/frontend/src/styles/s04_components/_c-ventana.scss), con las variables `--hg-*` y sin un tema de Material, y el de la cortina en [_c-cortina.scss](/frontend/src/styles/s04_components/_c-cortina.scss). Solo el primer diálogo oscurece y desenfoca el fondo; al navegar de uno a otro (comunidad → provincia) no vuelve a salir. La excepción son los diálogos pequeños que se abren encima de otro, los de «Nueva…» (`FormularioDialogoService`), la confirmación (`ConfirmacionService`), el aviso (`AvisoService`) y el municipio (`MunicipioDialogoService`), que añaden la clase `c-cortina--destacada` para que su cortina tape también el diálogo de atrás y destaque el pequeño. El scroll de un diálogo largo no pasa a la pantalla de atrás, por `overscroll-behavior: contain`.
- Escape y pulsar fuera cierran sin resultado, salvo en el diálogo de edición, que pregunta antes según [Cerrar con cambios sin guardar](#cerrar-con-cambios-sin-guardar).

### Diálogos de formulario

El alta de una entidad es un diálogo con Reactive Forms, normalmente con [hg-formulario](componentes-genericos.md#formularios), en la carpeta de su entidad, `dialogos/<entidad>/`, como [comunidad-formulario-service](/frontend/src/app/features/territorio/dialogos/comunidad/comunidad-formulario-service.ts), que usa `FormularioDialogoService`. Su servicio devuelve un `Observable<boolean | undefined>` que solo da `true` si se ha guardado, y entonces quien lo abrió recarga su listado. «Cancelar», Escape y pulsar fuera no dan `true`.

- El error de un campo sale bajo el campo, con `c-form__error`, solo después de tocar el campo o de intentar guardar, y con errores no se llama a la API.
- Si la API falla, sale el aviso encima y el formulario sigue abierto.
- El código es opcional al crear y obligatorio al editar. Un alta sin código no lo envía, y lo genera la API según [Territorios](../domain/territorios.md).
- El código se puede escribir al crear y al editar: no sale desactivado, y la API decide si el cambio es válido.

### Diálogos de edición

La edición y el borrado de una entidad no son una página ni el diálogo del alta: pulsar una fila del listado abre un diálogo de edición con los campos ya editables, «Guardar», «Borrar» y la tabla de lo que contiene (ADR-06 de [las decisiones](ADR.md)). Cada entidad tiene el suyo, en `dialogos/<entidad>/`, con `<entidad>-dialogo.ts`, `.html`, `.spec.ts` y `<entidad>-dialogo-service.ts`, como [provincia-dialogo](/frontend/src/app/features/territorio/dialogos/provincia). Los de la comunidad, la provincia y el municipio usan [hg-dialogo-edicion](componentes-genericos.md#diálogos-de-edición).

- El diálogo recibe su entidad con `MAT_DIALOG_DATA`. Las peticiones usan su `id`, que no cambia, y el título usa el nombre guardado, que está en una señal que `guardado` actualiza.
- La URL del PUT lleva el `id`, y el cuerpo, el código, el nombre y el `id` del padre (`comunidadId` en la provincia, `provinciaId` en el municipio). Los campos del formulario guardan texto, así que el diálogo convierte con `Number()` el `id` elegido en una lista. La provincia cambia de comunidad y el municipio de provincia con su lista, y el municipio enseña la comunidad de la provincia elegida.
- Lo que se abre desde su tabla sale en otro diálogo encima: la comunidad abre la provincia y la provincia abre el municipio. Solo el primero oscurece y desenfoca el fondo. Los diálogos se cierran de uno en uno.
- Al cerrarse el de encima, se haya borrado o editado algo, la tabla del de debajo se vuelve a pedir, no al guardar.
- El diálogo de la comunidad enseña el número de sus municipios, que es la suma de los de cada provincia: un `effect` pide con `subscribe` el total de cada provincia cuando llega la lista, suma las respuestas, deja el campo vacío hasta que han llegado todas y cancela las peticiones anteriores con `onCleanup` si llega otra lista. Si una petición falla, queda la suma de las demás.
- Los 3 diálogos de edición miden 640 px y van en 1 columna, según [Componentes genéricos](componentes-genericos.md#distribución). Los de la comunidad y la provincia se abren además a `5vh` del borde de arriba y con 540 px de alto mínimo, para que no se muevan ni encojan mientras llegan los datos. El municipio no tiene tabla. Un ancho o un alto fijo se pasa a `MatDialog` con su token, como `width: 'var(--hg-sys-width-15)'`, no en píxeles.
- Para «Nuevo …» se abre el formulario de alta, y al guardar se recarga la tabla.

### Cerrar con cambios sin guardar

Hay 2 formas de cerrar un diálogo de edición:

- Desde el código, como tras borrar: `MatDialogRef.close(valor)`, que cierra sin preguntar.
- Desde el usuario: la ×, pulsar fuera y Escape. `hg-dialogo-edicion` pone `disableClose` a `true`, para que Material no cierre solo, y hace que los 3 llamen a un solo método, `cerrarDesdeUsuario()`: la × por el `output` `cerrar` de `hg-dialogo`, y el clic fuera y Escape por `backdropClick()` y `keydownEvents()` del `MatDialogRef`.

`cerrarDesdeUsuario()` se lee en orden: sin cambios sin guardar, cierra. Con cambios, pregunta con `ConfirmacionService.descartarCambios()` («¿Descartar los cambios?», con «Cancelar» y «Descartar») y cierra solo si se confirma. Una bandera `preguntando` evita abrir una segunda pregunta si se pulsa Escape o se hace clic fuera mientras hay una abierta.

## Carga y errores

- La carga de unos datos y su error se dicen en el sitio de los datos, no en un diálogo.
- En un listado lo resuelve [hg-tabla](componentes-genericos.md#listados), que recibe el `httpResource` entero: la pantalla no pone un `@if` de carga ni de error.
- El error de crear, editar o borrar sale en el aviso, con el título «Error» y el texto de `mensajeDeError()` de [mensaje-de-error.ts](/frontend/src/app/shared/ui/dialogos/mensaje-de-error.ts), que es el `detail` de la respuesta o, si no lo trae, un mensaje genérico.

## Listados por páginas

Cuando la API responde un listado por páginas, como los municipios de una provincia, se hace como [provincia-dialogo](/frontend/src/app/features/territorio/dialogos/provincia):

- El método del servicio de la API devuelve un `httpResource` de `Pagina<T>`, de [api.ts](/frontend/src/app/api/api.ts), y recibe una señal con el número de página, que empieza en 0. Al cambiar la señal, se vuelve a pedir. El `listar` heredado de `BaseCrud` no sirve, porque espera una lista.
- El tamaño de página es la constante `TAMANO_PAGINA` de `api.ts`: el servicio la pide a la API y el diálogo se la pasa al paginador, para que los dos cuenten igual.
- El diálogo o la página pone un `hg-paginador` debajo de la tabla, sin selector de tamaño, con `[(pagina)]` enlazado a su señal.
- El `hg-paginador` va fuera de la tabla, así que no desaparece si falla la carga de una página.
- El total es un `signal(0)` del diálogo o de la página, que un `effect` actualiza solo cuando el `httpResource` tiene datos. Las filas las guarda igual `hg-tabla`. Mientras carga otra página no hay datos, nadie los toca y conservan el valor anterior (ADR-04 de [las decisiones](ADR.md)).
- La `hg-tabla` recibe el recurso y no va dentro de un `@if`: con las filas anteriores sigue en pantalla mientras llega otra página.
- Al guardar o borrar, `reload()` vuelve a pedir la misma página. Si se borra el único elemento de una página que no es la primera, la página llega vacía y el `effect` del total vuelve a la anterior. La tabla no se queda vacía porque ese `effect` se ejecuta antes que el de `hg-tabla` y cambia de página antes de que la tabla lea la lista vacía. Depende de ese orden, y lo comprueba [provincia-dialogo.spec.ts](/frontend/src/app/features/territorio/dialogos/provincia/provincia-dialogo.spec.ts).
- Los textos en español del paginador están en [hg-paginador](/frontend/src/app/shared/ui/componentes/paginador/paginador.ts).

## Dependencias

- El frontend llama al backend por HTTP bajo /api, a través de nginx, según [Arquitectura común](../common/architecture.md). Cada módulo del backend tiene su propio contrato OpenAPI, según [Arquitectura del backend](../backend/architecture.md#carpetas).
- Una pantalla que necesita datos de 2 módulos del backend llama a 1 endpoint de cada uno y combina los datos (ADR-01 de [las decisiones comunes](../common/ADR.md)), según [Monolito modular](../backend/modular-monolith.md#pantallas-con-datos-de-varios-módulos):

| Pantalla | Datos | Endpoint de |
|----------|-------|-------------|
| Materiales | Stock y mínimo | `inventario` |
| Materiales | Cantidad pedida al Proveedor y no recibida | `compras` |
| Detalle de un material | Muebles que lo usan | `fabricacion` |
| Clientes | Datos de la Tienda | `usuarios` |
| Clientes | Número de pedidos de cada Tienda | `ventas` |
