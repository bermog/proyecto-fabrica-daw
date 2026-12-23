---
description: Las decisiones del frontend con sus alternativas descartadas. Leer cuando propones un cambio en el frontend.
---

# Decisiones del frontend

## ADR-01 · Las tablas y los formularios sencillos son componentes genéricos

**Contexto**: Las pantallas de mantenimiento repiten la tabla y el formulario. En clase se enseña que las tablas configurables van en `shared/`. Una pantalla con la lógica de la carga en el HTML y las columnas en el `.ts` es difícil de entender tiempo después.
**Decisión**: Hay componentes genéricos con HTML propio y clases BEM en `shared/ui/componentes/`, según [Componentes genéricos](componentes-genericos.md), y el botón es `button[hgBoton]` (ADR-07). El HTML dice qué se ve y el `.ts`, cómo se consigue: las columnas de una tabla se escriben en el HTML con `hg-columna`, y la carga y el error los resuelve `hg-tabla`.
**Alternativas descartadas**: Escribir el HTML y las clases en cada página, porque repite lo mismo en cada pantalla. Un solo formulario para todos los casos, porque cada excepción le añade condiciones. Las columnas en una lista del `.ts`, porque separan lo que se ve del HTML. Un `@if` de carga en cada pantalla, porque repite la misma lógica. Pasar a la tabla solo la lista, porque necesitaría más entradas para saber si está cargando o ha fallado.
**Consecuencias**: Cambiar una tabla se hace en 1 sitio y afecta a todas las pantallas. Un formulario con comportamiento propio se escribe aparte. TypeScript no avisa si el `campo` de una columna está mal escrito: la celda sale vacía.

## ADR-02 · Los servicios de la API heredan el CRUD de una clase base

**Contexto**: Los servicios de comunidades, provincias y municipios hacen las mismas peticiones con otra ruta. En clase se enseña una clase base genérica para ellas.
**Decisión**: Cada servicio de la API extiende `BaseCrud<T>`, con un solo tipo para lo que recibe y lo que envía, y le pasa su recurso en el constructor. Si la API pide otra forma al crear o editar, el servicio sobrescribe `toRequest`, según [Arquitectura del frontend](architecture.md#convenciones-de-nombres).
**Alternativas descartadas**: Que cada servicio escriba sus peticiones, porque repite el mismo código en cada uno. Una clase base también para las páginas, porque lo que hace cada botón es distinto en cada pantalla. Un segundo tipo en `BaseCrud` y un `XxxRequest` en el modelo para lo que se envía, porque cuesta más de entender y cada pantalla maneja 2 formas de la misma entidad.
**Consecuencias**: Un cambio en una petición se hace en 1 sitio. Un servicio hereda las 5 operaciones aunque no use todas, y la que responde de otra forma, como un listado por páginas, se escribe aparte. Al crear o editar, la pantalla da la entidad entera, con su padre, y TypeScript avisa si falta un campo. Lo que viaja en la petición solo se ve en el `toRequest` del servicio.

## ADR-03 · Los parámetros de la ruta llegan a la página como inputs

**Contexto**: Una página que necesita un valor que va en su dirección, como un código, tiene que leerlo de la ruta.
**Decisión**: El router se crea con `withComponentInputBinding()` y la página declara el parámetro con `input.required()`, según [Arquitectura del frontend](architecture.md#routing).
**Alternativas descartadas**: Leerlo con `ActivatedRoute` y `snapshot.paramMap`, porque obliga a inyectar la ruta, repetir el nombre del parámetro como texto y, si la dirección cambia sin crear otra página, se queda con el código anterior.
**Consecuencias**: El input todavía no tiene valor al crear la clase, así que los servicios de la API reciben una señal o una función y la leen al hacer la petición. Un test de la página le da el valor con `setInput()`. Ninguna página usa hoy un parámetro de la ruta, porque los territorios se mantienen en diálogos (ADR-06), pero la regla vale para la próxima que lo necesite.

## ADR-04 · El total y las filas de un listado por páginas se guardan en señales

**Contexto**: El `httpResource` no tiene valor mientras carga otra página. El paginador necesita el total, y una tabla que desaparece mientras carga hace que el diálogo encoja y el scroll salte.
**Decisión**: El total y las filas son un `signal` que un `effect` actualiza solo cuando hay datos, según [Arquitectura del frontend](architecture.md#listados-por-páginas). El total lo guarda `totalPaginado()`, que la pantalla llama y se lo da al paginador, y las filas, `hg-tabla`.
**Alternativas descartadas**: Un `linkedSignal`, que es lo que aconseja Angular para copiar estado, porque no se da en clase y es más difícil de defender. Un `computed`, porque no recuerda su valor anterior y el total bajaría a 0 en cada cambio de página. Que cada pantalla guarde sus filas, porque la tabla por páginas se usaría de otra forma que las demás.
**Consecuencias**: Ni la tabla ni el paginador parpadean al cambiar de página, y hasta que llega la nueva se ven las filas anteriores. El `effect` de `totalPaginado()` vuelve a la página anterior si la actual llega vacía.

## ADR-06 · El mantenimiento se hace en diálogos editables, no en páginas de detalle

**Estado**: el ADR-16 matiza que haya páginas de listado por territorio. La edición sigue en diálogos.

**Contexto**: Para cambiar un dato había que abrir los detalles y pulsar «Editar», y para ver lo que cuelga de una fila, ir a otra página. Al profesor no le parece intuitivo.
**Decisión**: Pulsar una fila abre un diálogo con los campos ya editables, «Guardar», «Borrar» y la tabla de lo que contiene. Lo que se abre desde esa tabla sale en otro diálogo encima, según [Arquitectura del frontend](architecture.md#diálogos-de-edición).
**Alternativas descartadas**: Una página por nivel con acciones en cada fila, porque reparte las opciones y añade pasos. Un diálogo de solo lectura con un botón «Editar», porque obliga a un paso que no aporta nada. Un solo diálogo que cambia de contenido, porque hay que decidir qué pasa con los cambios sin guardar al moverse.
**Consecuencias**: Todo lo que se puede hacer con un elemento está en un sitio. No se puede enlazar a una provincia por su dirección. Cerrar con cambios sin guardar tiene que preguntar. Crear es el mismo diálogo (ADR-16).

## ADR-07 · El botón es el componente de atributo `button[hgBoton]`

**Contexto**: El SCSS ya define el botón con el bloque `c-boton` y sus modificadores. Un componente con entradas de aspecto (`destacado`, `peligroso`) obligaba a traducirlas a esas clases y cada variante nueva pedía una entrada nueva. El tema 12 de DIW ([componentes de atributo](https://logongas.es/doku.php?id=clase:daw:diw:angular-atributos-componentes)) enseña a poner el componente sobre el propio elemento nativo, y se ve en clase desde su actualización de octubre de 2026.
**Decisión**: El botón es el componente de atributo `button[hgBoton]`, según [Componentes genéricos](componentes-genericos.md#botones). El host aporta `c-boton` y `type="button"` por defecto; el SCSS de `c-boton` centra su icono y su texto en una fila (ADR-09). Quien lo usa escribe en el `<button>` las clases `c-boton*` (aspecto) y el `disabled` nativo, y solo una clase de área de un layout (`l-extremo__area-derecha`) si el botón es un área. El icono de un botón es `<hg-icono>`. No tiene entradas de aspecto.
**Alternativas descartadas**: El botón de Angular Material, porque adaptar su aspecto al del proyecto complica mucho el código. Entradas de aspecto en el componente, porque duplican lo que ya dice el SCSS. Un `<button>` suelto con las clases en cada plantilla, porque cada uso repite `c-boton` y `type="button"` y olvidarlo dentro de un `<form>` lo convierte en botón de envío. El componente de etiqueta `<hg-boton>` con copia de clases al crear, porque añade un envoltorio al DOM, la copia es frágil (solo se hace en `ngOnInit`) y necesitaba un parche en el SCSS para ocultar el `<button>` hasta recibir sus clases.
**Consecuencias**: El HTML y el SCSS usan los mismos nombres y el `<button>` es el elemento real, con su `disabled`, su foco y su `click` nativos. Si se olvida importar `Boton` no hay error: sale un `<button>` sin estilos. Los botones de solo icono necesitan `aria-label` y `title` escritos a mano. El `type="button"` por defecto lo cubre el host.

## ADR-08 · Angular Material solo se usa para los diálogos

**Contexto**: Una ventana modal es difícil de hacer bien: el foco, Escape, apilar varias y crear el componente de dentro. Hacerla a mano con un `<dialog>` nativo eran unas 130 líneas que no se han visto en clase. En clase se enseña `MatDialog`.
**Decisión**: Los diálogos se abren con `MatDialog` desde el servicio de cada uno, según [Arquitectura del frontend](architecture.md#diálogos). El contenido y el aspecto son propios, con `hg-dialogo`, BEM y las variables `--hg-*`. Las tablas, los formularios, el paginador, los botones y los iconos no usan Material.
**Alternativas descartadas**: El `<dialog>` nativo creado a mano, porque es el código más difícil del proyecto. Una lista de diálogos en un `signal` pintada con `ngComponentOutlet`, porque es más código propio y tampoco se ha visto en clase. Material en toda la aplicación, porque sus tablas, campos y botones son más difíciles de explicar que el HTML propio y hay que adaptar su aspecto.
**Consecuencias**: El proyecto depende de `@angular/material` y `@angular/cdk`, que se actualizan con Angular. El aspecto de Material se adapta en un solo sitio. Como `app.config.ts` y los servicios en root importan Material, entra en el bundle inicial, que pesa unos 514 kB, y por eso el aviso de `angular.json` está en 550 kB. Si hace falta un calendario o un buscador con sugerencias, se vuelve a valorar usar Material para esa pieza.

## ADR-09 · Un componente organiza sus elementos y un layout coloca bloques

**Contexto**: Según [BEM](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-bem), los layouts (`l-*`) se dedican solo a colocar otros bloques, un componente (`c-*`) también dice cómo se organizan sus elementos, y en cada etiqueta solo puede haber una clase de bloque o de elemento. Antes ningún `c-*` podía colocar nada, así que el botón y el icono juntaban 2 bloques en la misma etiqueta y repetían una cadena de clases `l-flex` que nunca cambiaba.
**Decisión**: La disposición que un bloque o un elemento `c-*` tiene siempre, lo use quien lo use, va en su SCSS. Las cajas sin clase `c-*` y la colocación de un bloque respecto a otros se escriben en el HTML con las clases `l-*`, según [Arquitectura del frontend](architecture.md#componentes). Una etiqueta no lleva a la vez un `c-*` y un bloque `l-*`: si un componente necesita un layout, lo anida dentro. Sí puede ser el área de un layout, como `l-extremo__area-derecha c-boton`. Como regla del proyecto, un bloque `c-*` no decide su lugar en la página.
**Alternativas descartadas**: Toda la colocación en clases `l-*`, porque llena el HTML de clases repetidas y junta 2 bloques en una etiqueta. Un elemento para cada caja intermedia (`c-form__campo`, `c-menu__lista`), porque añade clases que solo colocan. Elementos de un componente puestos en otro bloque para colocarlo (`c-form__accion-izquierda`), porque mezclan 2 bloques.
**Consecuencias**: El HTML es más corto y cambiar cómo se ordena un componente se hace en un solo sitio. Un `display: flex` puede repetirse en varios componentes. Los layouts siguen sin colores, bordes ni fuentes. Los layouts se cargan después de los componentes, así que una clase `l-flex` que se quede por error en un `c-*` gana a su SCSS.

## ADR-10 · Los diálogos de edición van en una columna y se separan con espacio

**Contexto**: Un diálogo de edición junta los datos, los botones y la lista de lo que contiene. Partirlo en columnas o con líneas divisorias lo recarga, y al profesor le parece más claro en lista.
**Decisión**: El título, los campos, los botones y la lista van uno debajo de otro, según [Componentes genéricos](componentes-genericos.md#distribución). Los grupos se separan con espacio, mayor entre grupos que dentro de ellos, y no con líneas, salvo las filas de las tablas. Todo el diálogo va sobre blanco. Los municipios se ven de 8 en 8.
**Alternativas descartadas**: Dos columnas, con los datos a la izquierda y la lista a la derecha, porque parten el diálogo. Líneas entre las partes, porque añaden ruido y el espacio ya separa. Un color de fondo para distinguir los datos de la lista, porque se prefiere el diálogo entero en blanco. Quitar también las líneas entre las filas, que se prefiere conservar. 10 o 20 municipios por página, porque el diálogo es más alto.
**Consecuencias**: Los 3 diálogos de edición comparten el diseño y el ancho, y crear y editar son la misma pantalla (ADR-16). El nombre ya no se edita en el título: es un campo más. En una pantalla baja hay que desplazarse para ver el final de la lista.

## ADR-11 · La aplicación es un panel de escritorio, con el menú lateral siempre fijo

**Contexto**: La aplicación es el panel de gestión de la fábrica y se usa en un ordenador.
**Decisión**: El layout `l-app` pone siempre el menú lateral al lado del contenido, en [_app.scss](/frontend/src/styles/s05_layouts/_app.scss). Solo el hueco del contenido cambia con el ancho de la pantalla.
**Alternativas descartadas**: Un menú responsive, que se esconde y se abre con un botón en las pantallas estrechas, porque añade estados y estilos para un uso que la aplicación no tiene.
**Consecuencias**: En un móvil el menú ocupa la mayor parte del ancho y el listado se sale por la derecha. Los diálogos sí se adaptan a una pantalla estrecha. Para que la aplicación sea responsive hay que cambiar esta decisión: un modificador de `l-app` que esconda el menú y un botón en la cabecera que lo abra.

## ADR-12 · La identidad visual usa un solo verde apagado sobre grises verdosos

**Estado**: el ADR-14 sustituye el tono del verde y de los grises. El ADR-16 quita el verde de los datos: los nombres de las tablas llevan el color del texto. Lo demás sigue en vigor.
**Contexto**: Hermanos García es una fábrica de muebles y su aplicación necesita una identidad propia. Los azules genéricos no identifican a la empresa.
**Decisión**: El color principal es un verde apagado y el éxito usa la misma gama. El fondo de la aplicación es gris verdoso, sobre el que la cabecera, el menú y las tarjetas blancos se separan con bordes finos, según [Arquitectura del frontend](architecture.md#identidad-visual). El color alternativo es un amarillo vivo, que destaca junto al verde. Las gamas se llaman por colores básicos.
**Alternativas descartadas**: Azules, porque son genéricos. Fondo crema, porque está muy visto en diseños hechos con IA. Fondo blanco y grises sin matiz verde, porque al compararlos en mockups se prefiere el gris verdoso. Un verde vivo aparte para el éxito, también como 2 gamas `verde-bosque` y `verde`, porque se prefiere 1 sola gama. Gamas llamadas `bosque`, `salvia`, `forest` o `stone`, porque no son nombres de colores básicos. Botón secundario con fondo claro y sin borde, porque se prefiere transparente y con borde. Enlaces siempre subrayados, porque al compararlos en mockups se prefiere el listado sin subrayados. Enlaces en un tono más claro que la acción, porque se ven demasiado claros. La cabecera de tabla con fondo gris verdoso o con una línea verde gruesa, porque al compararlas en un mockup se prefiere la clara. El logo con lema en la cabecera, porque a ese tamaño no se lee. El logo como fichero de imagen, porque incrusta otra vez la letra y no toma el color de un token. Para el color alternativo, un azul o un morado apagados, porque son tan oscuros como el verde y el botón no destaca, un magenta, porque queda más cerca del rojo de borrar y pega menos con una fábrica de muebles, y un amarillo oscuro, porque parece marrón y se confunde con el aviso. Generar cada gama mezclando el tono 5 con blanco y negro puros, porque los tonos oscuros salen casi negros y los claros, grisáceos.
**Consecuencias**: La paleta se cambia en `s01_utilities/`, salvo los colores del favicon. Como el principal y el éxito comparten gama, un mensaje de éxito no se distingue de una acción solo por el color. En reposo, un enlace `c-enlace` no lleva subrayado y su contraste frente al texto es de unos 1,5:1, así que va en seminegrita para no distinguirse solo por el color. Los nombres de las tablas ya no son verdes (ADR-16) y se distinguen por la seminegrita y el subrayado al pasar el ratón. Los tonos extremos del amarillo y del naranja se parecen, así que el alternativo es solo para botones y el aviso, solo para mensajes.

## ADR-13 · El frontend en local usa el backend real, sin backend simulado

**Contexto**: Las pantallas de territorios se hicieron contra json-server mientras se hacía el backend. Para cumplir el contrato, `server.cjs` copiaba en JavaScript las reglas del backend: las páginas, el orden por código, los 409 de código repetido y de borrado con hijos, los 404 y el código generado. Con el backend hecho, había 2 implementaciones de las mismas reglas y 2 comandos para arrancar el frontend.
**Decisión**: En local, `ng serve` manda `/api` al backend real en `http://localhost:8080` según `proxy.conf.json`, y el backend se levanta con Docker Compose. No hay backend simulado.
**Alternativas descartadas**: Mantener json-server, porque sus reglas se separan del contrato sin que nadie se dé cuenta y los errores que se ven no son los reales. Un simulador por cada módulo nuevo, porque repite el mismo trabajo en cada uno.
**Consecuencias**: Para trabajar en el frontend hay que tener el backend y MariaDB levantados. Una pantalla de un módulo nuevo se prueba cuando su API existe, así que el contrato se escribe antes, y el backend de ese módulo va por delante o a la vez que sus pantallas. Lo que se crea al probar queda en la base de datos local.

## ADR-14 · La identidad visual pasa del verde apagado al verde teal

**Contexto**: El verde apagado del ADR-12, con un croma de 0.05, se percibía grisáceo y poco vivo. Se compararon 5 gamuts en un mockup y se eligió el teal.
**Decisión**: La gama `verde` es un verde teal, de hue 176 a 180 y hasta 0.105 de croma, y `gris` y `blanco` se tiñen del mismo hue 180. La gama sigue llamándose `verde`, y `principal` sigue apuntando a ella. La estructura del panel no cambia: lienzo tintado con cabecera, menú y tarjetas blancos. Las gamas están en [_system_tokens.scss](/frontend/src/styles/s01_utilities/_system_tokens.scss), según [Arquitectura del frontend](architecture.md#identidad-visual).
**Alternativas descartadas**: Un verde bosque vivo (hue 158), porque se prefiere el teal. Un índigo (hue 265), porque contradice el descarte de los azules del ADR-12. Un nogal o terracota, porque chocaba con el color semántico `madera`. Un carbón con ámbar, porque la aplicación pierde un color propio.
**Consecuencias**: El favicon y la guía de estilos de [frontend/public](/frontend/public/guia-estilos-documento.html) llevan los colores nuevos escritos, porque un fichero suelto no lee las variables. El éxito sigue compartiendo gama con el principal. Los grises y blancos de la aplicación tienen un matiz teal en vez de verdoso.

## ADR-15 · La carpeta `api/` del frontend nombra los verbos en inglés, como el backend

**Contexto**: El backend nombra los verbos y los términos técnicos en inglés y los sustantivos del dominio en español (ADR-03 de [las decisiones del backend](../backend/ADR.md)). Los servicios de la API del frontend usaban verbos en español (`listar`, `editar`, `listarDeComunidad`), así que un mismo método se llamaba distinto a cada lado de la petición.
**Decisión**: En la carpeta `api/` los verbos y los términos técnicos van en inglés y los sustantivos del dominio, en español, según [Arquitectura del frontend](architecture.md#convenciones-de-nombres). Los métodos de `BaseCrud` son `list`, `get`, `create`, `update` y `delete`, y los de cada servicio llevan el mismo nombre que su use case del backend, como `listByComunidad`. El resto del frontend sigue en español.
**Alternativas descartadas**: Todo el frontend en inglés, porque obliga a traducir el vocabulario del glosario en las pantallas, los diálogos y las clases CSS sin que el backend lo pida. Dejar la API en español, porque mezcla idiomas con el backend en la misma llamada. Nombrar con verbos en español y preposiciones en inglés, porque no sigue la regla del backend.
**Consecuencias**: Quien lee una llamada del frontend encuentra el mismo nombre en el backend. Los modelos y sus campos (`Comunidad`, `codigo`, `nombre`) no cambian. Una pantalla que llama a la API mezcla idiomas en una misma línea: `this.comunidadApi.update(this.id, { codigo, nombre })`.

## ADR-16 · Se adapta el frontend a la revisión de Lorenzo: datos sin marca, crear = editar y mensajes unificados

**Contexto**: En la revisión del 18 de diciembre, Lorenzo (profesor) criticó que los datos llevaran el verde de marca, la mezcla de cajas y lápiz, las cajas deshabilitadas, los errores en dos formas distintas, el fondo oscurecido y desenfocado de los diálogos, que «Nuevo» y «Editar» cambiaran de sitio los campos y que provincias y municipios solo se vieran en diálogos.
**Decisión**:
- Los datos no llevan marca: el texto de datos es `texto-1` (con el croma del tono 1 de `gris` en 0.012) y el nombre de una tabla, `c-enlace--dato`. El verde se queda en el menú y la acción.
- Los diálogos no oscurecen ni desenfocan: llevan borde fino y sombra, también los apilados: la cortina es transparente.
- Una caja es siempre algo que se puede escribir. Lo que no se puede cambiar es `hg-dato`, un texto. El nombre se edita en una caja, como el código, y el título es solo texto, sin lápiz, y dice qué es, no su nombre.
- Todo error y aviso de un formulario sale en `hg-mensajes` (`campo`, `mensaje`, `tipo`), dentro de `hg-formulario`. Los errores de la API son siempre `error`: el backend no manda `tipo`.
- Crear y editar son el mismo diálogo. Lo que depende de que exista el registro está apagado hasta guardar. Sus botones, en el ADR-18.
- La provincia y el municipio son el mismo diálogo se abran desde su página o desde el de su padre: el padre es una lista, y desde el padre sale elegido. El backend no lo limita.
- `Territorios` es un grupo del menú con 3 listados independientes (Comunidades, Provincias y Municipios), cada uno con su URL. Las respuestas traen el padre entero (ADR-27 del backend), así que la tabla enseña su nombre sin pedirlo aparte, y ordena en el navegador (en los municipios, pendiente de la API). No hay buscador.
**Alternativas descartadas**: Todo con lápiz, porque no dice «aquí se puede escribir». Un `disabled` en el input, porque sigue pareciendo una caja. Un velo mínimo en los apilados, que se probó y se quitó. Ocultar el padre, porque Lorenzo dijo que se vea. `mat-table`, `MatSort` y `MatTableDataSource`, por el ADR-08 y porque con los municipios en el servidor solo verían 8 filas. Un diálogo de alta aparte, porque cambia los campos de sitio.
**Consecuencias**: Un registro recién creado deja el código opcional hasta que se vuelve a abrir. `AvisoService` queda sin uso en los formularios. El ADR-06 se matiza: hay páginas, pero son listados. El orden de los municipios queda pendiente de la API.

## ADR-17 · Una lista del formulario guarda el objeto elegido, no su id

**Contexto**: La provincia y el municipio llevan su padre entero (ADR-02 y ADR-27 del backend), y el padre se elige en una lista de `hg-formulario`. Con un `<select>` de textos, la lista daba el id como texto, y el diálogo buscaba el padre por ese id para que el servicio de la API sacara otra vez el id.
**Decisión**: El valor de una opción es el objeto de la API, con `[ngValue]` y un `compareWith` que compara por `id`, así que `guardar` y `valor()` dan el padre entero, según [Componentes genéricos](componentes-genericos.md#formularios).
**Alternativas descartadas**: El id como texto y buscar el padre al guardar, porque cada diálogo repite la búsqueda y la conversión a número. Recibir el padre entero en la petición del backend, porque el servidor solo usa su id (ADR-27 del backend).
**Consecuencias**: Los valores del formulario no son solo textos: son un `ValoresFormulario`, que admite cualquier tipo, y cada funcionalidad los convierte al suyo con `as`, como `valores as Provincia`. `valor()` da `unknown` y quien lo lee también lo convierte. Un test que elige una opción lo hace por su posición o su texto, no por su `value`.

## ADR-18 · Al crear, el botón secundario del formulario es «Cancelar», y al editar, «Deshacer cambios»

**Contexto**: En el alta del diálogo de edición la única salida que se veía era la ×: Escape y el clic fuera no se ven, y el botón secundario del alta solo vaciaba los campos. Al profesor no le gustan los caminos escondidos.
**Decisión**: Sin registro guardado, el botón secundario es «Cancelar»: siempre encendido, cierra por el mismo camino que la ×, Escape y el clic fuera, y pregunta si hay cambios. Con registro guardado es «Deshacer cambios»: apagado sin cambios, pregunta «¿Deshacer los cambios?» y vuelve a lo guardado sin cerrar. La etiqueta cambia sola al guardar en el alta. Las preguntas de descartar y de deshacer tienen «Seguir editando» como botón secundario. Las reglas están en [Componentes genéricos](componentes-genericos.md#diálogos-de-edición) y en [Arquitectura del frontend](architecture.md#cerrar-con-cambios-sin-guardar).
**Alternativas descartadas**: «Cancelar» siempre, porque se pierde deshacer sin cerrar. «Cancelar» y «Deshacer cambios» juntos al editar, porque son tres botones a la derecha y dos formas de no guardar. «Cancelar» sin preguntar, porque rompe la igualdad con la ×, Escape y el clic fuera. «Limpiar campos» en el alta, porque rara vez es lo que se quiere. «Restablecer», porque suena a volver a los valores por defecto, no a lo guardado. «Descartar cambios», porque «Descartar» es ya el botón de la pregunta de cerrar. «Cancelar» como botón de la pregunta de descartar, porque serían dos «Cancelar» seguidos con significados opuestos.
**Consecuencias**: En el alta no se vacía el formulario de golpe: para vaciar, se vacía cada campo, y para irse, «Cancelar». En el alta la fila queda «Cancelar» encendido y «Guardar» apagado, así que los dos botones de la derecha ya no se apagan siempre juntos sin cambios. «Deshacer cambios» es más largo que «Restablecer» y tiene que caber junto a «Borrar …» y «Guardar» en el diálogo de edición (640 px, comprobado que cabe).

## ADR-19 · Los servicios de `api/` devuelven el envoltorio de la respuesta tal cual

**Contexto**: El backend responde siempre `{ data, messages, pagination }` (ADR-03 de [las decisiones comunes](../common/ADR.md)). Las pantallas necesitan `data`, los listados `pagination` y el diálogo de edición `messages.info`.
**Decisión**: Todos los métodos de `BaseCrud` y de los servicios de `api/`, lecturas y escrituras, devuelven `ApiResponse<T>` tal cual. Las pantallas leen `.value().data`, y `shared/ui` declara su propia copia de la forma que lee. Las reglas están en [Arquitectura del frontend](architecture.md#carga-y-errores).
**Alternativas descartadas**: Que las lecturas saquen `data` y las escrituras devuelvan el envoltorio, porque serían 2 estilos. Un tipo propio `{ valor, info }`, porque es una conversión más sin ventaja. Una señal `ultimoInfo` en el servicio, porque es estado compartido que pisan 2 diálogos apilados. Un `HttpInterceptor` que desenvuelva y publique los mensajes, porque es magia oculta y estado compartido.
**Consecuencias**: `.data` en cada lectura. Las pantallas y los fixtures de los tests dependen de la forma del envoltorio, y `shared/ui` tiene un tipo duplicado más.

## ADR-20 · El radio, la sombra, el foco y el borde son tokens semánticos

**Contexto**: Los componentes leían el radio y la sombra por su posición (`--hg-sys-border-radius-2`), que no dice para qué elemento es. En la revisión del sprint 1, el profesor propuso dar al radio un nombre semántico, como el de un botón o el de una tarjeta.
**Decisión**: El radio y la sombra tienen un token semántico con el nombre del elemento, y el foco y el borde, uno común a todos. `s01_utilities/` y `s03_base/` guardan el catálogo completo, se use o no, y cada componente declara solo lo que usa. Las reglas están en [Arquitectura del frontend](architecture.md#componentes).
**Alternativas descartadas**: Nombres por función para el radio, como `control` o `contenedor`, porque no se entiende a primera vista qué elementos abarcan. Hacer semánticos también los `padding` y los `margin`, porque muchos son propios de un solo componente. Variables de Sass para el foco y el borde, porque con un solo valor añaden un salto sin ventaja. Quitar del catálogo los valores sin uso, porque se pierde ver de un vistazo todo lo que hay.
**Consecuencias**: Cambiar a la vez el radio del botón y el del campo toca 2 líneas, juntas en la misma lista. Un valor sin uso en el catálogo no es un error.
