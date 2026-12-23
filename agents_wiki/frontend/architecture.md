---
description: Las carpetas de código del frontend Angular con qué va en cada una y cuál puede importar de cuál, las reglas de nombres de ficheros, clases, selectores y métodos, cuándo se comenta el código, el routing, las 2 áreas tienda web y panel, que cada componente organiza sus elementos y los layouts colocan bloques, la identidad visual con sus colores, logo y favicon, los diálogos abiertos con MatDialog con los que se avisa al usuario y se le pide confirmación, los diálogos de edición apilados con los que se crea y se mantiene una entidad, con el padre ya elegido cuando se abren desde él, y que preguntan al cerrar con cambios, los mensajes de error en el formulario, cómo se muestran la carga y los errores de la API, cómo se hace un listado por páginas, y las pantallas que combinan datos de varios módulos del backend. Leer cuando añades o cambias una pantalla, un listado, un componente, un formulario, un diálogo, un mensaje al usuario o un servicio de la API, cambias un color, el logo o el favicon, o cambias cómo llama el frontend al backend.
---

# Arquitectura del frontend

## Carpetas

El frontend es el proyecto Angular de `frontend/`. Sus carpetas de código siguen la guía de estilo de Angular con la estructura de carpetas de [Angular: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas). Dentro de `frontend/src/app`:

| Carpeta | Contenido |
|---------|-----------|
| `api/` | Todo lo que habla con el backend. `api.ts` tiene lo que comparte toda la API, como la URL base y `ApiResponse<T>`, la forma de toda respuesta con `Messages`, `ErrorMessage` y `Pagination`, y `base-crud.ts`, las operaciones que comparten sus servicios. 1 carpeta por cada módulo del backend, con su mismo nombre, y dentro 1 carpeta por cada controller del módulo, en kebab-case y sin `Controller`, como `api/territorios/comunidad/`, con su servicio `<controller>-api.ts` y sus modelos `<controller>.model.ts`. `api/views/` tiene los modelos que devuelven varios controllers. |
| `core/` | Los servicios de toda la aplicación que no se muestran, agrupados por tema: `core/auth/` tiene la sesión, el login y el logout, los guards y el interceptor que manda al usuario al login cuando caduca la sesión. |
| `shared/ui/` | Piezas genéricas que no saben nada de esta aplicación: `componentes/` y `dialogos/` (con `mensaje-de-error.ts`, que convierte un error de la API en la lista de mensajes de `hg-mensajes`). |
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
- Un servicio de la API es `<controller>-api.ts` con la clase `<Controller>Api`. Extiende [BaseCrud](/frontend/src/app/api/base-crud.ts), que ya tiene `list`, `get`, `create`, `update` y `delete`, con el tipo de su modelo (`BaseCrud<Provincia>`), así que solo le pasa su recurso en el constructor, con `super()`, y añade lo que no es estándar (ADR-02 de [las decisiones](ADR.md)). Los métodos que añade se nombran como los del backend, con el verbo en inglés y el sustantivo en español: `listByComunidad`, `listByProvincia`. Las constantes de [api.ts](/frontend/src/app/api/api.ts) también van en inglés: `API_URL` y `PAGE_SIZE`. Sus métodos que leen devuelven un `httpResource`, y los que crean, editan o borran usan `HttpClient` y devuelven un `Observable`, porque Angular desaconseja `httpResource` para escribir. Todos devuelven el envoltorio `ApiResponse<T>` tal cual, sin sacar `data`, y el borrado `ApiResponse<null>` (ADR-19 de [las decisiones](ADR.md)). Un fichero de modelos acaba en `.model.ts`, con 1 tipo por entidad, el de la respuesta: `Provincia` lleva su `comunidad` entera. Las pantallas crean y editan con ese tipo, y si la petición se diferencia, el servicio la construye en `toRequest`: [ProvinciaApi](/frontend/src/app/api/territorios/provincia/provincia-api.ts) envía solo el `comunidadId`. Un diálogo que elige el padre en una lista recibe el padre entero, porque la lista guarda el objeto (ADR-17 de [las decisiones](ADR.md)). Un diálogo de una funcionalidad es `<entidad>-dialogo.ts` con su servicio `<entidad>-dialogo-service.ts`; el mismo diálogo sirve para crear y para editar.
- El prefijo es `hg-`, de Fábrica Hermanos García, en los selectores y en las variables CSS de los estilos, como `--hg-sys-*` y `--hg-sem-*`. Una página y un diálogo no tienen selector.
- Funcionalidades en singular. URLs en plural y en kebab-case: `/pedidos`, `/pedidos/:id`.
- Los métodos son verbo y nombre, cortos. Un manejador de evento se nombra por la acción, no por el evento: `guardarRegistro`, no `alGuardar` ni `handleClick`. Si un nombre necesita más de 3 palabras, el método probablemente hace 2 cosas.
- Un comentario es el último recurso. Antes se renombra o se extrae un método, o se mueve la explicación al wiki. Solo se comenta un «por qué» que el código no puede decir (una decisión de diseño, un workaround, una restricción externa o la referencia a un ADR), en una línea. No se comenta lo que el nombre o el tipo ya dicen, no hay cabeceras de sección (salvo en `$radios-semanticos`, que lleva la medida de cada posición, y en `s04_components/`, que sigue la estructura del skill `sass-tokens-componentes`: una línea arriba que dice qué componente es, las etiquetas `// Tokens de diseño`, `// Estado privado`, `// Propiedades CSS`, `// Modificadores` y `// Elementos`, y el valor de cada token de medida al final de su línea, como `// 16px`) ni valores repetidos (`// 0px`), y no se deja código comentado. La documentación de uso de un componente va en [Componentes genéricos](componentes-genericos.md), y el código lleva, como mucho, un enlace.
- Una página no tiene `.scss`. Solo pueden tener estilos propios los componentes de negocio de `features/`, y hoy ninguno los tiene: todo el SCSS está en `src/styles/`. `main-layout` ocupa la pantalla con el layout `l-app`.

## Routing

- `app.routes.ts` tiene 1 ruta por funcionalidad, cargada con `loadChildren` desde su `<funcionalidad>.routes.ts`. Las rutas que necesitan login son hijas de `main-layout`, y el login queda fuera.
- `app.routes.ts` carga `main-layout` con `loadComponent`, para que el bundle inicial no crezca. Aun así, el arranque pesa unos 514 kB, porque Material entra en él (ADR-08 de [las decisiones](ADR.md)), y el aviso de `angular.json` está en 550 kB.
- La última ruta de `app.routes.ts` es `**`: una dirección que no existe redirige a `territorios`, para que la pantalla no se quede vacía.
- Una funcionalidad carga cada página con `loadComponent`. Una subfuncionalidad cuelga de una ruta sin página que solo agrupa a sus hijas.

- Los parámetros de la ruta, como `:codigo`, llegan a la página como inputs (ADR-03 de [las decisiones](ADR.md)). Hoy ninguna página tiene uno.
- `Territorios` es un grupo desplegable del menú lateral con 3 páginas independientes, cada una con su URL: `/territorios/comunidades` ([comunidad-listado](/frontend/src/app/features/territorio/paginas/comunidad-listado)), `/territorios/provincias` y `/territorios/municipios`. `/territorios` redirige a las comunidades. Son listados: la edición sigue en diálogos (ADR-06 y ADR-16 de [las decisiones](ADR.md)). Las provincias y los municipios también salen en el diálogo de su padre.

## Componentes

- Las tablas, los formularios sencillos, el paginador y los diálogos de edición se hacen con los [componentes genéricos](componentes-genericos.md). El botón es `<button hgBoton>` con las clases `c-boton--*` escritas en él, y el icono es `<hg-icono nombre="...">`.
- El HTML dice qué se ve y el `.ts`, cómo se consigue (ADR-01 de [las decisiones](ADR.md)): las columnas de una tabla se escriben en el HTML, y la lógica de la carga está en `hg-tabla`.
- Los componentes se dibujan con HTML propio y clases BEM globales: bloques `c-*` en `s04_components/`, layouts `l-*` en `s05_layouts/` y modificadores globales `g--*` en `s06_global/`. Un bloque se nombra por su forma, no por el negocio.
- Hay 2 clases de bloques (ADR-09 de [las decisiones](ADR.md)). Un componente `c-*` organiza sus propios elementos: su SCSS lleva la disposición que tiene siempre (`display: flex` o `inline-flex`, dirección, alineación y, si tiene varios hijos, un hueco con token propio), como el botón que centra su icono y su texto o la cabecera, el menú y el diálogo, que ordenan sus hijos. Un componente no decide su lugar en la página: es una regla del proyecto, no de los apuntes de clase. Los layouts `l-*` solo colocan otros bloques, sin colores, bordes ni fuentes: `l-flex` (fila o columna, huecos, alineación), `l-columns` (rejilla, con áreas que ocupan varias columnas), `l-extremo` (una cosa a cada extremo) y `l-contents` (sin caja propia), y si falta una disposición se añade a `s05_layouts/`. Las cajas sin clase `c-*`, como el `<li>` de cada mensaje o la caja de una etiqueta y su campo, se colocan con `l-*` en el HTML. En cada etiqueta hay un solo bloque o elemento: no se junta un `c-*` con un `l-*`, y si un componente necesita un layout por dentro, lo lleva anidado (`c-mensajes` con un `l-extremo` dentro). Un componente sí puede ser el área de un layout, como `l-extremo__area-derecha c-boton`. `c-mensajes` lleva `display: grid` para que el `l-extremo` de dentro llene su alto.
- Un valor de diseño (color, medida, letra) solo existe en `s01_utilities/`. Los demás ficheros usan las variables `--hg-*`. Los tokens de sistema `--hg-sys-*` se generan en `s03_base/_system-tokens.scss` y los semánticos `--hg-sem-*` en `s03_base/_semantic_tokens.scss`, un fichero propio separado de `_system-tokens.scss` por decisión del proyecto (en `s01_utilities/` están los catálogos: `_system_tokens.scss` y `_semantic_tokens.scss`). El test [medidas-con-token.spec.ts](/frontend/src/styles/medidas-con-token.spec.ts) falla si un fichero de `src/app` o `src/styles` fuera de `s01_utilities/` escribe una medida en `px`, `rem` o `em`. No comprueba los colores ni la letra. Los comentarios y las medidas de la pantalla (`vw`, `vh`) sí se permiten.
- El catálogo completo se ve en `s01_utilities/` y `s03_base/`: sus listas y tokens pueden tener valores que ningún componente usa todavía, y no se quitan por eso. En `s04_components/` es al revés: un componente solo declara los tokens que usa, para que se lea fácil (ADR-20 de [las decisiones](ADR.md)). Las listas de valores van de menor a mayor. Al insertar o quitar un valor cambian las posiciones de los siguientes, así que se actualizan todos los `var(--hg-sys-*-N)` que las usan. `$font-weights` lleva nombres en vez de posiciones, porque se leen mejor.
- El radio, la sombra, el foco y el borde se usan por su token semántico, no por el de sistema (ADR-20 de [las decisiones](ADR.md)). El radio y la sombra llevan el nombre del elemento, el mismo que su bloque `c-*`: `--hg-sem-border-radius-boton`, `--hg-sem-sombra-tarjeta`. Salen de las listas `$radios-semanticos` y `$sombras-semanticas` de [_semantic_tokens.scss](/frontend/src/styles/s01_utilities/_semantic_tokens.scss), y un elemento nuevo con radio o sombra se añade a ellas. El foco y el borde son iguales en toda la aplicación y tienen un solo nombre: `--hg-sem-color-foco`, `--hg-sem-foco-width`, `--hg-sem-color-borde` y `--hg-sem-border-width`. Hay 2 excepciones: el borde de `c-input` es más oscuro, para que se vea que es una caja donde se escribe, y el foco de `c-enlace--dato` es del color del texto.
- Los títulos `h1`, `h2` y `h3` se estilan por su etiqueta en [_typography.scss](/frontend/src/styles/s03_base/_typography.scss), sin clases en las plantillas: los 3 en `semibold` y con el mismo interlineado, y `h1` de 20 px, `h2` de 18 px y `h3` de 16 px. El `h1` es el título de la página, el `h2` el del diálogo y el `h3` el encabezado de una sección dentro del diálogo. Un título nuevo usa la etiqueta que le toca por su nivel en el documento, no por su tamaño.
- Un componente de Angular envuelve un bloque BEM, como `hg-tabla` con `c-tabla`. El aspecto se cambia con clases BEM, y en el botón se escriben en el propio `<button hgBoton>` (ADR-07 de [las decisiones](ADR.md)).
- La aplicación es un panel de escritorio: `l-app` deja el menú lateral siempre fijo, sin versión para móvil (ADR-11 de [las decisiones](ADR.md)).
- El código de los estilos está en [frontend/src/styles](/frontend/src/styles).

## Identidad visual

La aplicación tiene una identidad propia de la fábrica, con un verde teal, grises y blancos tintados del mismo tono (hue 180), su logo y su favicon (ADR-12 y ADR-14 de [las decisiones](ADR.md)).

- Las gamas de [_system_tokens.scss](/frontend/src/styles/s01_utilities/_system_tokens.scss) se llaman por un color básico, como `verde`, `gris` o `marron`. Para qué sirve cada una lo dicen los nombres semánticos de [_semantic_tokens.scss](/frontend/src/styles/s01_utilities/_semantic_tokens.scss), como `principal`, `texto` o `fondo`, y esos son los que usan los componentes.
- `principal` y `exito` apuntan a la misma gama, `verde`. La acción y los enlaces usan el tono 5 de `principal`. Los mensajes de color son los de `hg-mensajes` (`c-mensajes`): el panel usa el tono 9 de su color de fondo, el 7 en el borde y el 3 en el texto, con `peligroso` para un error, `aviso` para un warning y `principal` para una información.
- Cada gama tiene 9 tonos, del más oscuro al más claro, con pasos graduales en los que la luminosidad sube siempre y el color no da saltos. El tono 5 es el de referencia, el que llevan los botones con fondo. Al cambiar un tono se comprueban también los 2 de al lado.
- `alternativo` es solo para botones y `aviso` solo para mensajes, porque sus tonos más oscuros y más claros se parecen. El botón alternativo primario lleva el tono 5, un amarillo vivo, con el texto oscuro `texto-1`. El secundario y el terciario, que no tienen fondo, llevan el tono 3, porque el amarillo vivo no se lee sobre blanco.
- El fondo de la aplicación es un gris con matiz teal. La cabecera, el menú y las tarjetas son blancos y se separan con bordes finos; la tarjeta lleva además una sombra suave. El favicon lleva los colores escritos a mano, `#DEF0EC` de fondo y `#004337` de trazo.
- Las sombras son 5 niveles de elevación, `--hg-sys-sombra-1` a `--hg-sys-sombra-5`, como en los apuntes de [Diseño Web: Sistema de diseño](https://logongas.es/doku.php?id=clase:daw:diw:diseno-web-sistema-diseno), y cada tipo de elemento usa siempre el suyo: 1 los botones, 2 las tarjetas, 3 los menús desplegables, 4 los avisos flotantes y 5 los diálogos. Los componentes los usan por su nombre semántico, como `--hg-sem-sombra-ventana`. Los niveles 3 y 4 ya tienen el suyo, `menu-desplegable` y `aviso-flotante`, aunque esos elementos aún no existen. Los niveles 1 a 4 son sombras de 2 capas, una grande y suave y otra pegada y más oscura que se atenúa al subir de nivel, y el 5 es de 1 capa. Todas van teñidas con el color `rgb(8 20 14)`, un verde casi negro que acompaña a los grises verdosos, en vez de negro puro. Sus valores están en [_system_tokens.scss](/frontend/src/styles/s01_utilities/_system_tokens.scss). La cabecera de una tabla es clara, con el texto gris en mayúsculas y la misma línea fina que las filas.
- Los datos no llevan marca: el texto de los datos es `texto-1`, el negro con matiz teal más oscuro de la gama `gris`, y el nombre de una fila de tabla es `c-enlace c-enlace--dato`, del mismo color. Los enlaces `c-enlace` que no son un dato van en verde. Los dos van en seminegrita y solo se subrayan al pasar el ratón y con el foco del teclado (`:focus-visible`), que los distingue del texto sin depender del color. El verde de marca queda para el menú, los botones y la acción.
- La opción activa del menú lleva un fondo verde muy claro (el tono 9 de `principal`), el texto verde y la seminegrita, también con el ratón encima. La que tiene el ratón encima sin estar activa lleva el gris del fondo de la aplicación.
- El logo es un SVG escrito en [cabecera.html](/frontend/src/app/shared/common/cabecera/cabecera.html), con la letra de la aplicación y el color de un token. El logo es un enlace a `/`, con el nombre accesible «Hermanos García, ir al inicio» y el foco por dentro de su hueco, y como `/` redirige a `territorios`, lleva al listado de comunidades. El favicon es [favicon.svg](/frontend/public/favicon.svg).
- 2 excepciones a que un valor de diseño solo existe en `s01_utilities/`: el SVG del logo lleva `font-size`, `font-weight` y `stroke-width` escritos en el HTML, que son unidades del dibujo, y el favicon lleva sus colores escritos, porque un fichero suelto no lee las variables.

## Diálogos

Los avisos y las confirmaciones al usuario son [diálogos](glossary.md): no se usa un snackbar, porque desaparece solo. Los 2 diálogos genéricos están en [shared/ui/dialogos](/frontend/src/app/shared/ui/dialogos), y cada uno se abre por su servicio:

- Pedir confirmación: `ConfirmacionService.confirmar()`, con el título, el mensaje y el texto del botón que confirma. Devuelve un `Observable<boolean | undefined>` que solo da `true` con ese botón. «Cancelar» da `false`, y la ×, Escape y pulsar fuera dan `undefined`.
- Informar de algo que no es de un formulario: `AvisoService.mostrar()`, con el título y el mensaje. No devuelve nada.

Al guardar en un diálogo de edición, el panel de mensajes lo confirma con un mensaje de info que forma `hg-dialogo-edicion` con el `messages.info` del backend y el registro guardado: `${info}: «${descripcionDeRegistro}».`, igual al crear que al editar, como «Provincia actualizada: «46 - Valencia/València».». `descripcionDeRegistro` da «código - nombre», o solo el nombre si no hay código. Si la respuesta no trae `info`, no hay mensaje. Al borrar no se avisa, aunque el backend mande su `info`: el diálogo se cierra y el listado se ve sin el registro.

Los diálogos se abren con `MatDialog` de Angular Material (ADR-08 de [las decisiones](ADR.md)), y de Material solo se usa eso. El servicio de cada diálogo llama a `dialog.open(Componente, { data })` y devuelve `afterClosed()`, un `Observable` con lo que se pasó a `close()`. El componente recibe sus datos con `inject(MAT_DIALOG_DATA)` y se cierra con `MatDialogRef.close(valor)`, que cierra sin preguntar. Todos empiezan con `<hg-dialogo [titulo]>`, que pone la cabecera con la ×, y la × solo avisa con su `output` `cerrar`: quien usa `hg-dialogo` decide si cierra o pregunta. La cabecera se separa del contenido con 16 px de espacio y sin línea, en todos los diálogos (ADR-10 de [las decisiones](ADR.md)).

- Las opciones de todos los diálogos están escritas una sola vez en `MAT_DIALOG_DEFAULT_OPTIONS` de [app.config.ts](/frontend/src/app/app.config.ts): 480 px de ancho con un máximo de 90vw, el foco en la ventana al abrir (`autoFocus: 'dialog'`), la clase `c-ventana` en el panel, la clase `c-cortina` en el fondo y sin animación. Un servicio solo añade lo suyo: 640 px en los diálogos de edición y `role: 'alertdialog'` en la confirmación.
- El aspecto de la ventana está en [_c-ventana.scss](/frontend/src/styles/s04_components/_c-ventana.scss), con las variables `--hg-*` y sin un tema de Material, y el de la cortina en [_c-cortina.scss](/frontend/src/styles/s04_components/_c-cortina.scss). Ningún diálogo oscurece ni desenfoca el fondo: la ventana se destaca con un borde fino (`--hg-sem-color-borde`) y la sombra 5. Ningún diálogo lleva velo, ni siquiera los apilados: la cortina es transparente y solo impide pulsar lo de atrás. El scroll de un diálogo largo no pasa a la pantalla de atrás, por `overscroll-behavior: contain`.
- Escape y pulsar fuera cierran sin resultado, salvo en el diálogo de edición, que pregunta antes según [Cerrar con cambios sin guardar](#cerrar-con-cambios-sin-guardar).

### Crear y editar son la misma pantalla

No hay un diálogo de alta aparte: «Añadir …» abre el mismo diálogo de edición de la entidad, sin registro (`abrir({})`), con los mismos campos en los mismos sitios (ADR-16 de [las decisiones](ADR.md)). Hay un `Observable<boolean | undefined>` que da `true` si se ha borrado, y quien lo abrió vuelve a pedir su listado al cerrarse, se haya hecho lo que se haya hecho.

- En nuevo los campos salen vacíos, los contadores valen 0, y «Borrar», «Añadir …» y la tabla de lo que contiene están apagados u ocultos hasta guardar. Al guardar, el diálogo guarda el `id` que devuelve la API y pasa a ser el de un registro que existe.
- El diálogo de un municipio se queda abierto al guardar, igual que los de comunidad y provincia, para que se vea la confirmación en el panel; no tiene lista debajo, así que solo caben los campos y los botones. Quien lo abrió vuelve a pedir su lista al cerrarse.
- El código es opcional al crear y obligatorio al editar. Un alta sin código no lo envía, y lo genera la API según [Territorios](../domain/territorios.md). Si un registro recién creado se vacía de código, la API lo rechaza y el motivo sale en el panel.
- `hg-dialogo-edicion` decide entre `crear` y `editar` por si tiene `id`, y escribe los textos y los mensajes. El diálogo de cada entidad solo dice sus campos, sus datos y cómo llama a su API.
- El botón secundario depende de si hay registro. Al crear es «Cancelar», siempre encendido, y cierra por el mismo camino que la × (ADR-18 de [las decisiones](ADR.md)). Al editar es «Deshacer cambios»: devuelve los campos a los últimos valores guardados sin cerrar el diálogo, y antes pregunta «¿Deshacer los cambios?» con «Seguir editando» y «Deshacer cambios», con `ConfirmacionService.confirmarDeshacerCambios()`. Es otra pregunta que la de cerrar con cambios, porque esa cierra. Al guardar en el alta, la etiqueta pasa sola de «Cancelar» a «Deshacer cambios».

### Diálogos de edición

La edición y el borrado de una entidad no son una página: pulsar una fila del listado abre un diálogo de edición con los campos ya editables, «Guardar», «Borrar» y la tabla de lo que contiene (ADR-06 de [las decisiones](ADR.md)). Cada entidad tiene el suyo, en `dialogos/<entidad>/`, con `<entidad>-dialogo.ts`, `.html`, `.spec.ts` y `<entidad>-dialogo-service.ts`, como [provincia-dialogo](/frontend/src/app/features/territorio/dialogos/provincia). Los de la comunidad, la provincia y el municipio usan [hg-dialogo-edicion](componentes-genericos.md#diálogos-de-edición).

- El diálogo recibe con `MAT_DIALOG_DATA` un objeto con su entidad (sin ella, es nueva) y, si se abre desde su padre, el padre entero, como `DatosProvinciaDialogo`. El diálogo guarda su `id` en una señal que enlaza con el `[(id)]` de `hg-dialogo-edicion`, que lo cambia al guardar un registro nuevo, y con ella pide lo que contiene el registro. Guarda también lo último que ha devuelto la API (`guardado`), para abrir un hijo nuevo con su padre recién creado.
- La URL del PUT lleva el `id`, y el cuerpo, el código, el nombre y el `id` del padre (`comunidadId` en la provincia, `provinciaId` en el municipio), que pone el `toRequest` del servicio. La lista del padre guarda el objeto elegido, así que el diálogo pasa los valores con `valores as Provincia`, sin convertir ids. El nombre es un campo más, como el código: el título es solo texto.
- El diálogo es el mismo se abra desde su página (Provincias, Municipios) o desde el de su padre: el padre es siempre una lista, y desde el padre sale con él elegido. Se puede cambiar en los dos casos. El PUT manda el `id` del padre y el backend no lo limita. El municipio enseña la comunidad de la provincia elegida, que lee de esa provincia, sin pedir la comunidad.
- Lo que se abre desde su tabla sale en otro diálogo encima: la comunidad abre la provincia y la provincia abre el municipio. Los diálogos se cierran de uno en uno.
- Al cerrarse el de encima, se haya borrado o editado algo, la tabla del de debajo se vuelve a pedir, no al guardar.
- El diálogo de la comunidad enseña el número de sus municipios con 1 lectura de `MunicipioApi.listByComunidad`, un `httpResource` con `size=1` del que solo interesa `pagination.totalElements`. El campo sale vacío mientras el total no llega o si la petición falla. Al cerrarse un diálogo de encima se recargan las provincias y el total de municipios.
- La comunidad con provincias y la provincia con municipios no se pueden borrar. El diálogo lo sabe por los hijos que ya ha pedido para su tabla, así que avisa con `motivoNoBorrable`, con el mismo texto que el backend y sin enviar el `DELETE`. Si los hijos no han llegado o su petición ha fallado, envía el `DELETE` y decide el backend, que comprueba la regla siempre.
- Los 3 diálogos de edición miden 640 px y van en 1 columna, según [Componentes genéricos](componentes-genericos.md#distribución). Los de la comunidad y la provincia se abren además a `5vh` del borde de arriba y con 540 px de alto mínimo, para que no se muevan ni encojan mientras llegan los datos. El municipio no tiene tabla. Un ancho o un alto fijo se pasa a `MatDialog` con su token, como `width: 'var(--hg-sys-width-15)'`, no en píxeles.

### Colocación de los campos en los diálogos de territorio

Los 3 diálogos ponen **Código y Nombre** en la primera fila (1 + 4 columnas), y debajo el padre y el dato, con la etiqueta arriba y el valor o la caja debajo. La primera columna mide 240 px (`l-columns--5-primera-ancha`) para que el nombre de comunidad más largo («Navarra, Comunidad Foral de») quepa en una línea, y para que lo de la columna 1 y lo de las columnas 2 a 5 queden alineados en todos los diálogos. El total de municipios va siempre a la izquierda, para que el mismo dato esté en el mismo sitio.

- Comunidad: dos datos, Municipios (1 columna, bajo el código) y Provincias (4, bajo el nombre).
- Provincia: el total de municipios, un dato (1 columna, bajo el código), y la comunidad, un campo con `alFinal` (4 columnas, bajo el nombre).
- Municipio: la comunidad, un dato (1 columna, bajo el código), y la provincia, un campo con `alFinal` (4 columnas, bajo el nombre). Un nombre de comunidad largo pasa a tres líneas en esa columna estrecha.

### Cerrar con cambios sin guardar

Hay 2 caminos para cerrar un diálogo de edición:

- Desde el código, como tras borrar: `MatDialogRef.close(valor)`, que cierra sin preguntar.
- Desde el usuario: «Cancelar» (solo al crear), la ×, pulsar fuera y Escape. `hg-dialogo-edicion` pone `disableClose` a `true`, para que Material no cierre solo, y hace que las 4 llamen a un solo método, `intentarCerrar()`: «Cancelar» por el `output` `cancelar` de `hg-formulario`, la × por el `output` `cerrar` de `hg-dialogo`, y el clic fuera y Escape por `backdropClick()` y `keydownEvents()` del `MatDialogRef`.

`intentarCerrar()` se lee en orden: sin cambios sin guardar, cierra. Con cambios, pregunta con `ConfirmacionService.confirmarDescartarCambios()` («¿Descartar los cambios?», con «Seguir editando» y «Descartar») y cierra solo si se confirma. La pregunta no lleva un botón «Cancelar», porque se abre justo después de pulsar uno. Una bandera `preguntando` evita abrir una segunda pregunta si se pulsa «Cancelar», Escape o se hace clic fuera mientras hay una abierta.

## Carga y errores

- La carga de unos datos y su error se dicen en el sitio de los datos, no en un diálogo.
- En un listado lo resuelve [hg-tabla](componentes-genericos.md#listados), que recibe el `httpResource` entero: la pantalla no pone un `@if` de carga ni de error.
- Todo error de un formulario sale en el panel de [hg-mensajes](componentes-genericos.md#mensajes), encima de los botones y dentro de `hg-formulario`, no en otro diálogo: los de la API (crear, editar y borrar) y los de validación de los campos. El error se dice una sola vez, en el panel: el campo con error solo se marca con el borde rojo (`c-input--estado-error`), que sale al tocarlo o al intentar guardar, y no hay un texto rojo bajo el campo. `mensajesDeError()` de [mensaje-de-error.ts](/frontend/src/app/shared/ui/dialogos/mensaje-de-error.ts) convierte la respuesta en la lista: lee `messages.error` y da un mensaje por cada `{code, field, description}`, con `description` como texto y `tipo: 'error'`, en su campo si trae `field` y del formulario entero (`campo: null`) si no. Un error sin envoltorio, como un 502 sin cuerpo, da el texto genérico «No se ha podido completar la operación». Los errores siguen llegando por `HttpErrorResponse`. Los mensajes no desaparecen solos: los quita la × o un guardado correcto.
- `AvisoService` queda para un error fuera de un formulario, y hoy no hay ninguno.

## Listados por páginas

Cuando la API responde un listado por páginas, como los municipios de una provincia o todos los municipios ([municipio-listado](/frontend/src/app/features/territorio/paginas/municipio-listado)), se hace como [provincia-dialogo](/frontend/src/app/features/territorio/dialogos/provincia):

- El método del servicio de la API devuelve un `httpResource` de `ApiResponse<T[]>`, de [api.ts](/frontend/src/app/api/api.ts), y recibe una señal con el número de página, que empieza en 0. Al cambiar la señal, se vuelve a pedir. El `list` heredado de `BaseCrud` no sirve, porque no manda la página ni el tamaño.
- El tamaño de página es la constante `PAGE_SIZE` de `api.ts` (`PAGE_SIZE_LISTADO` en las páginas de listado): el servicio la pide a la API y el diálogo se la pasa al paginador, para que los dos cuenten igual.
- El diálogo o la página pone un `hg-paginador` debajo de la tabla, sin selector de tamaño, con `[(pagina)]` enlazado a su señal.
- El `hg-paginador` va fuera de la tabla, así que no desaparece si falla la carga de una página.
- El total lo da `totalPaginado(recurso, pagina)` de [paginacion.ts](/frontend/src/app/shared/ui/componentes/paginador/paginacion.ts), que lee `pagination.totalElements` y, si la respuesta no trae `pagination`, cuenta las filas de `data`: un `signal` que un `effect` actualiza solo cuando el `httpResource` tiene datos. Las filas las guarda igual `hg-tabla`. Mientras carga otra página no hay datos, nadie los toca y conservan el valor anterior (ADR-04 de [las decisiones](ADR.md)).
- La `hg-tabla` recibe el recurso y no va dentro de un `@if`: con las filas anteriores sigue en pantalla mientras llega otra página.
- Al guardar o borrar, `reload()` vuelve a pedir la misma página. Si se borra el único elemento de una página que no es la primera, la página llega vacía y `totalPaginado` vuelve a la anterior. La tabla no se queda vacía porque ese `effect` se ejecuta antes que el de `hg-tabla` y cambia de página antes de que la tabla lea la lista vacía. Depende de ese orden, así que `totalPaginado` se llama al crear el componente, antes de sus hijos, y lo comprueba [provincia-dialogo.spec.ts](/frontend/src/app/features/territorio/dialogos/provincia/provincia-dialogo.spec.ts).
- `filasMinimasDe(total, tamano)`, de la misma carpeta, da la `filasMinimas` de la tabla: el tamaño de página con más de 1 página y 0 si no.
- Las tablas de las páginas de listado tienen 10 filas por página (`PAGE_SIZE_LISTADO`) y las de los diálogos, 8 (`PAGE_SIZE`), de [api.ts](/frontend/src/app/api/api.ts).
- La página de Provincias también tiene paginador, aunque la API da las 52 de una vez: pagina en el navegador con un `slice` de la lista ya ordenada, y vuelve a la página 0 al ordenar.
- La API da el padre entero (ADR-27 del backend): las columnas de las páginas de Provincias y Municipios leen el nombre del padre con una ruta con puntos, como `campo="provincia.comunidad.nombre"`, sin copiarlo en la fila. Mostrar otro dato del padre solo cambia el HTML.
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
