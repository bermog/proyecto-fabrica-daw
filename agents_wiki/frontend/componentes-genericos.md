---
description: Los componentes genéricos de shared/ui, hg-tabla con hg-columna, hg-formulario con hg-mensajes, hg-dato, hg-paginador, hg-dialogo y hg-dialogo-edicion, con qué recibe cada uno, cómo se usan desde una página, cómo se escribe el botón `button[hgBoton]` con las clases BEM, el icono `hg-icono`, cómo se cierra un diálogo y cuándo se hace un formulario propio. Leer cuando creas o cambias una tabla, un listado, un formulario, un diálogo de edición o un botón.
---

# Componentes genéricos

Las tablas, los formularios sencillos y los diálogos de edición se hacen con los componentes de [shared/ui/componentes](/frontend/src/app/shared/ui/componentes) y [shared/ui/dialogos](/frontend/src/app/shared/ui/dialogos). No saben nada de la fábrica: cada pantalla les pasa sus datos y decide qué hacer cuando avisan, según [ADR-01](ADR.md). El botón es `button[hgBoton]` (ADR-07). Los diálogos los abre `MatDialog` (ADR-08). Cada componente lleva en su SCSS cómo ordena sus elementos, y la colocación de los bloques y de las cajas sin clase `c-*` va en clases `l-*` (ADR-09).

## Qué usar

| Necesidad | Componente | Qué recibe | De qué avisa |
|-----------|------------|------------|--------------|
| Un listado | `hg-tabla` | `filas`, el `httpResource` entero (o cualquier `FuenteFilas`), `filasMinimas` si va por páginas, y dentro 1 `hg-columna` por columna | `enlace`, con la fila, y `[(orden)]` |
| Una columna de un listado | `hg-columna` | `campo`, `titulo` y, si hace falta, `tipo`, `click` y `ordenable` | Nada: no dibuja nada, la lee `hg-tabla` |
| Un dato que no se puede escribir | `hg-dato` | `etiqueta` y `valor` | Nada |
| Un formulario de creación o de edición | `hg-formulario` | `campos`, una lista de `CampoFormulario`, y `textoSecundario` si el botón secundario no es «Deshacer cambios» | `guardar`, con los valores, solo si no hay errores, `cancelar`, solo con `textoSecundario`, y `[(mensajes)]` |
| Los mensajes de un formulario | `hg-mensajes` | `[(mensajes)]`, una lista de `MensajeVista` | El cambio de `mensajes` |
| Los botones de página de un listado | `hg-paginador` | `total`, `tamano` y `[(pagina)]` | El cambio de `pagina` |
| La cabecera de un diálogo | `hg-dialogo` | `titulo` | `cerrar`, al pulsar la ×: quien lo usa decide si cierra o pregunta |
| Un diálogo de edición | `hg-dialogo-edicion` | `entidad`, `[(id)]`, `campos`, `datos`, `crear`, `editar`, `borrar` y, si hace falta, `motivoNoBorrable` | `guardado`, con lo que devuelve la API al guardar. Además cambia su `[(id)]` si el registro era nuevo |
| Un botón | `button[hgBoton]` | `tipo`, más las clases `c-boton--*` y el `disabled` nativo | El `click` del propio `<button>` |
| Un icono | `hg-icono` | `nombre` (sin clases: su host ya lleva `c-icono`), el de un trazo de [Icono](/frontend/src/app/shared/ui/componentes/icono/icono.ts) | Nada |

## Botones

Un botón es un `<button hgBoton>` con las clases del bloque `c-boton` (sin la base, que la pone el host), según [Arquitectura del frontend](architecture.md#componentes):

```html
<button hgBoton class="c-boton--size-m c-boton--importancia-terciaria c-boton--funcion-peligrosa" (click)="borrar()">Borrar</button>
```

- `c-boton--importancia-primaria`, `-secundaria` o `-terciaria` da el peso del botón, `c-boton--funcion-peligrosa` lo pone rojo y `c-boton--funcion-alternativa`, amarillo, para una acción que debe destacar junto a la principal. Hoy ninguna pantalla usa la alternativa. El botón que confirma un borrado es primario rojo, «Guardar» es primario (en la edición, apagado mientras no hay cambios) y «Borrar» del diálogo de edición es terciario rojo.
- Al pasar el ratón, el secundario, transparente y con borde, gana un fondo gris verdoso claro y el terciario se subraya, sin fondo, porque `c-boton--ras-izquierda` quita el relleno izquierdo y un fondo quedaría pegado al texto. Un botón terciario de solo icono no tiene texto que subrayar y casi no cambia.
- El botón tiene esquina de 6 px y 4 estados: reposo, hover, foco y apagado. No tiene estado `:active` propio: al pulsar el ratón ya está encima y se ve el hover.
- El host pone `type="button"` por defecto; el botón que envía un formulario lleva `tipo="submit"`.
- Un botón de solo icono lleva `aria-label` y `title` escritos a mano, y dentro `<hg-icono nombre="close" />`, sin clases porque su host ya lleva `c-icono`. En vez de `c-boton--size-m` lleva `c-boton--size-icono`, un cuadrado de 32 px sin relleno (la × de los diálogos). El tamaño del icono sale de `c-icono` y su color, del texto del botón.
- Apagado es el atributo nativo, `[disabled]="true"`.
- El host solo aporta `c-boton`; el SCSS de `c-boton` centra el icono y el texto en una fila con su hueco (ADR-09). Angular fusiona esa clase con las que escribe quien lo usa, también las que cambian después con `[class.x]`. Las `c-boton*` dan el aspecto y, si el botón es el área de un layout, lleva su clase de área (`l-extremo__area-derecha`), todas en el mismo `<button>`. Si se olvida importar `Boton`, sale un `<button>` sin estilos y sin error.
- Para cerrar un diálogo desde un botón, el `(click)` llama a `ref.close(valor)` del `MatDialogRef`, que cierra sin preguntar. La × de `hg-dialogo` no cierra: emite `cerrar`, y el diálogo de edición lo atiende preguntando si hay cambios sin guardar.
- El estilo está en [_c-boton.scss](/frontend/src/styles/s04_components/_c-boton.scss).

## Listados

La página escribe las columnas en su HTML, dentro de la tabla, y atiende el aviso, como [comunidad-listado](/frontend/src/app/features/territorio/paginas/comunidad-listado/comunidad-listado.html):

```html
<hg-tabla [filas]="filas" [(orden)]="orden" (enlace)="abrirComunidad($event)">
  <hg-columna campo="codigo" titulo="Código" tipo="texto" ordenable />
  <hg-columna campo="nombre" titulo="Comunidad autónoma" tipo="texto" click="true" ordenable />
</hg-tabla>
```

El componente importa `Tabla` y `Columna`.

La primera columna, el código, tiene un ancho fijo de 120 px, para que las demás no se muevan al cambiar de página.

En un listado por páginas, `filasMinimas` dice cuántas filas tiene una página llena. Con menos, la tabla se rellena con filas invisibles (`c-tabla__fila--relleno`) y lo de debajo, como el paginador, no sube. Solo hace falta con más de 1 página: `filasMinimasDe(total, tamano)` de [paginacion.ts](/frontend/src/app/shared/ui/componentes/paginador/paginacion.ts) da el tamaño de página en ese caso y 0 si no. En la misma carpeta, `totalPaginado(recurso, pagina)` da el total para el paginador, según [Arquitectura del frontend](architecture.md#listados-por-páginas).

- `filas` es el recurso entero, no su valor, y vale para una lista y para una respuesta por páginas, y la tabla pinta su `data`. Recibe siempre `{ data }`, también las fuentes calculadas de los listados, como unas filas ordenadas en el navegador.
- La carga y el error los muestra la tabla, con «Cargando…» y «No se han podido cargar los datos», así que la página no pone un `@if`, según [Arquitectura del frontend](architecture.md#carga-y-errores).
- `campo` es el nombre de la propiedad de la fila o, para un dato del padre, su ruta con puntos, como `provincia.comunidad.nombre`. La lee [leerCampo](/frontend/src/app/shared/ui/componentes/tabla/leer-campo.ts), la misma función que usa `ordenar()`, y si falta el padre la celda sale vacía. Es un texto, así que se escribe sin corchetes, y si está mal escrito la celda sale vacía y no hay error al compilar.
- `tipo` dice qué clase de dato tiene la columna. Solo admite `'texto'`, su valor por defecto, y la tabla pinta el valor tal como llega.
- Toda la fila avisa con `enlace` al pulsarla, 1 sola vez. La tabla no tiene columna de acciones ni flecha: lo que se hace con una fila se hace en el diálogo que abre.
- `click="true"` marca la columna cuyo texto es un botón `c-enlace c-enlace--dato`, para llegar con Tab y pulsar con Intro. No avisa por su cuenta: su clic sube a la fila.
- `filas` también acepta una `FuenteFilas`, un objeto con `hasValue()`, `value()` y `error()`, para las filas calculadas en la página, como las provincias, que se ordenan y se paginan en el navegador, según [Arquitectura del frontend](architecture.md#listados-por-páginas).
- `ordenable` convierte el título de la columna en un botón con un indicador y `aria-sort`. Cada pulsación pasa de ascendente a descendente y a sin orden, y se lo dice a la página por `[(orden)]`. La tabla no ordena: la página guarda el `Orden` en una señal.
- El orden de las comunidades y las provincias (unas 19 y 52 filas) se hace en el navegador con `ordenar()` de [orden.ts](/frontend/src/app/shared/ui/componentes/tabla/orden.ts), en un `computed` de la página. No hay buscador: se quitó para este sprint, de acuerdo con Damian, y el filtro necesitaría `q` en el backend para los municipios. Los municipios (unos 8.100, paginados en el servidor) guardan el orden en una señal sin mandarlo a la API, a la espera de `sort` en el backend. No se usa `mat-table`, `MatSort` ni `MatTableDataSource` (ADR-08).
- La tabla no pagina: muestra las filas que recibe. El paginador lo pone la página, según [Arquitectura del frontend](architecture.md#listados-por-páginas).

## Formularios

`hg-formulario` pone los campos, sus errores, el panel de mensajes y los botones, y es la base de la creación y de la edición. Los campos van en una rejilla `l-columns` de 5 columnas en la que la primera es ancha, de 240 px (`l-columns--5-primera-ancha`), para que lo de la columna 1 y lo de las columnas 2 a 5 queden alineados en todos los diálogos (1 columna en una pantalla estrecha, por debajo del punto de corte `tablet`) con 16 px de hueco, el panel de mensajes encima de los botones y los botones en una fila `l-extremo`, según ADR-09. Los botones son «Deshacer cambios» (secundario) y «Guardar» (primario), apagados los dos mientras no hay cambios, y un hueco `hgFormularioAccionIzquierda` a la izquierda del todo. «Deshacer cambios» pregunta «¿Deshacer los cambios?» con `ConfirmacionService.confirmarDeshacerCambios()` y vuelve a lo guardado sin cerrar. Con el input `textoSecundario`, el botón secundario lleva ese texto en vez de «Deshacer cambios», siempre está encendido y solo emite el output `cancelar`, sin preguntar ni tocar los campos; quien lo usa decide qué hacer. El otro hueco, `hgFormularioDatos`, va dentro de la rejilla. Lo usa `hg-dialogo-edicion`.

Cada campo ocupa 1 columna, y `columnas`, de 1 a 5, lo cambia. Los campos se pintan en este orden:

1. Los campos, en el orden de la lista.
2. Los datos de `hgFormularioDatos`, con las `columnas` de cada uno.
3. Los campos con `alFinal`, que van detrás de los datos. Sirve para que un dato quede antes que un campo de la misma fila.
4. En una fila entera, una lista sin `columnas`.

`hg-formulario` proyecta 2 huecos: `hgFormularioDatos`, un `<div>` que va en la rejilla de los campos a continuación de ellos, y `hgFormularioAccionIzquierda`, un `<button hgBoton>` que va en la fila de botones, a la izquierda del todo. Con `textoSecundario` el botón secundario lleva ese texto, no se apaga y solo emite `cancelar`, sin tocar los campos; sin él es «Deshacer cambios» y se apaga mientras no hay cambios.

Dónde va cada campo y cada dato en los diálogos de territorio está en [Arquitectura del frontend](architecture.md#colocación-de-los-campos-en-los-diálogos-de-territorio).

`hayCambios` compara los valores de los campos con los últimos guardados, no con si se ha tocado el campo, así que volver a escribir el valor original apaga «Guardar». Quien recibe el resultado de guardar llama a `cargarGuardado(valores)`, que pone en los campos lo que devuelve la API, o a `confirmarGuardado()`, y los valores de ahora pasan a ser los guardados. `deshacerCambios()` es el camino de vuelta (en un formulario nuevo, a vacío): restaura los guardados en el `FormRecord`, pone `intentado` a `false` y vacía `mensajes`.

Las etiquetas (`c-form__etiqueta`, también las de `hg-dato`) van en mayúsculas, con el tamaño y el espaciado de letra de las cabeceras de la tabla: `text-transform: uppercase` en el estilo, y el texto en el HTML se escribe normal («Código»).

Los campos que se repiten entre pantallas se escriben una vez, como [campos-formulario-territorio](/frontend/src/app/features/territorio/dialogos/campos-formulario-territorio.ts): `campoCodigo`, `campoNombre`, `campoComunidad` y `campoProvincia`.

- Cada campo lleva sus `validaciones` y, en `errores`, 1 mensaje por cada una, con la clave del error de la validación. 2 `Validators.pattern` comparten la clave `pattern`, así que una segunda comprobación de formato necesita un validator propio con otra clave.
- Un campo es de texto o, con `opciones`, una lista. `opciones` es una función, para que lleguen después de crear el formulario, como las comunidades que pide la provincia.
- El valor de una opción puede ser un objeto de la API, y la lista guarda el objeto entero: `campoComunidad` da como valor la comunidad elegida, no su id (ADR-17 de [las decisiones](ADR.md)). La lista marca su opción, y `hayCambios` compara, con `mismoValor`: 2 objetos son el mismo si tienen el mismo `id`, porque el padre que llega con la entidad y el de la lista son copias distintas. Una lista sin opción elegida vale `null`.
- `guardar` da los valores por el nombre de cada campo, en un `ValoresFormulario`, que admite cualquier tipo. La funcionalidad que los recibe dice cuál, como `valores as Provincia` en el diálogo de la provincia.
- `valor(nombre)` da el valor de ahora de un campo, guardado o no, y es reactivo. `hg-dialogo-edicion` tiene el mismo método, sin tipo, para que un dato dependa de lo que se está eligiendo, como la comunidad del municipio, que sale de la provincia elegida en la lista y el diálogo convierte a `Provincia`.
- Los `id` de los campos y de sus errores llevan un número por formulario (`formulario-N-codigo`), para que no se repitan con diálogos apilados: sin él, pulsar una etiqueta llevaría al campo de otro diálogo.
- Va dentro de un diálogo. El campo con error lleva el borde rojo solo después de tocarlo o de intentar guardar, pero el texto del error no sale bajo el campo: al intentar guardar con errores salen una sola vez en el panel de mensajes.
- Es para formularios sencillos: campos de texto o de lista, validaciones normales y la rejilla. Un formulario con campos que dependen de otro, fotos, líneas que se añaden o una distribución especial se escribe propio, en `dialogos/` de su funcionalidad.

## Mensajes

`hg-mensajes` es el panel de avisos de un formulario. `[(mensajes)]` es una lista de `MensajeVista { campo: string | null, mensaje, tipo: 'info' | 'warning' | 'error' }`, un tipo que `shared/ui` define porque no puede importar de `api/` y que es igual al del contrato.

- Sin mensajes no pinta nada ni ocupa sitio (`@if (mensajes().length)`).
- Es un panel suave con un listado, un icono por tipo y la × que vacía la lista. El panel toma el color del mensaje más grave. No desaparece solo: lo quita la ×, un guardado correcto o «Deshacer cambios».
- `campo` es el campo al que se refiere, o `null` si es del formulario entero. `hg-formulario` lo lleva debajo de los campos, así que ninguna pantalla se acuerda de ponerlo: el padre rellena `mensajes()` con `mensajesDeError()`, según [Arquitectura del frontend](architecture.md#carga-y-errores), o con los suyos propios, como la confirmación de que se ha guardado, que escribe `hg-dialogo-edicion`.

## Dato de solo lectura

`hg-dato` pinta una etiqueta (`c-form__etiqueta`, la misma que la de «Código» y «Nombre») con el valor debajo como texto, sin caja, porque una caja dice «aquí se puede escribir» y estos valores no se pueden cambiar: los contadores de un diálogo de edición (los municipios de una provincia), y la comunidad del municipio. No es un `disabled` de un input: se dibuja siempre así. Ocupa el sitio de un campo en la rejilla y mide lo mismo que una caja de texto (36 px), y el valor empieza donde empieza el texto de una caja (el relleno y el borde de `c-input`), así que queda alineado con el de la caja de arriba, así que el padre editable y el fijo quedan a la misma altura, y un valor largo, como el de una comunidad, pasa a otra línea.

## Diálogos de edición

`hg-dialogo-edicion` es la base de los diálogos en los que se edita y se borra algo, según [ADR-06](ADR.md) y [Arquitectura del frontend](architecture.md#diálogos-de-edición). Se usa dentro de la plantilla del diálogo de cada entidad y pone `hg-dialogo`, `hg-formulario` y «Borrar».

- `entidad` dice qué se edita: su `nombre` en singular («comunidad autónoma») y si es `femenina`. Con eso el diálogo escribe el título y «Borrar comunidad autónoma», y la confirmación del borrado, donde `femenina` da el artículo («la comunidad», «el municipio»). Cada diálogo de entidad solo dice sus campos, sus datos y cómo llama a la API.
- `[(id)]` es el `id` del registro. Sin él el registro es nuevo: «Guardar» llama a `crear` y «Borrar» está apagado. Con él, «Guardar» llama a `editar(id, valores)`. `crear` y `editar` reciben los valores del formulario y devuelven la petición, con el envoltorio de la API (`RespuestaGuardado<T>`, la copia que declara `shared/ui` de lo que lee: `data` con `id`, `codigo` y `nombre`, y `messages.info`), y `borrar(id)` devuelve la del borrado. Quien usa el diálogo guarda el `id` en una señal y la enlaza, porque la necesita para pedir lo que contiene el registro.
- `motivoNoBorrable` es opcional y dice por qué no se puede borrar el registro, como «La provincia tiene municipios». Con él, «Borrar» sigue encendido, pero al pulsarlo sale el motivo como error en el panel de mensajes, sin confirmación ni petición. Sin él, el borrado sigue su curso.
- `datos` son los valores que no se editan, como los totales y la comunidad del municipio: se enseñan con `hg-dato` en la rejilla de los campos, con 1 columna o las que diga su `columnas`, para que un texto largo se vea entero. Cada valor es una función, para que uno que llega de una petición se actualice en pantalla, y se pinta tal como llega, sin separador de miles.
- El título es solo texto y dice qué es el registro («Comunidad autónoma», «Provincia», «Municipio»), no su nombre, que es un campo del formulario; y el nombre es un campo del formulario, como el código: todo lo que se escribe es una caja.
- Lo que se escribe dentro de la etiqueta, como la tabla de lo que contiene con su título y su botón de alta, sale debajo de los botones, fuera del formulario. Si no se escribe nada, como en el municipio, ese sitio no se pinta y no deja un hueco (`l-flex__area--oculto-vacio`). El título de la lista y su singular los escribe cada diálogo.
- Al guardar bien, el diálogo sigue abierto, «Guardar» se apaga y el `id` que devuelve la API pasa a `[(id)]`. El panel de mensajes confirma con un mensaje de info que forma el propio diálogo con el `messages.info` del backend: `${info}: «${descripcionDeRegistro(registro)}».`, igual al crear que al editar, con «código - nombre» (o solo el nombre si no hay código), como «Provincia actualizada: «46 - Valencia/València».». Sin `info` en la respuesta no hay mensaje. Si falla, sale el motivo en el panel de mensajes y no se pierde lo escrito.
- «Borrar» lleva lo que se borra (`Borrar` y el nombre de la entidad, por ejemplo «Borrar comunidad autónoma»). Va a la izquierda y el botón secundario y «Guardar» a la derecha, en la misma fila, bajo los campos. El secundario es «Cancelar» al crear y «Deshacer cambios» al editar (ADR-18 de [las decisiones](ADR.md)): `hg-dialogo-edicion` pasa `textoSecundario` al formulario solo mientras no hay `id`, y su `cancelar` llama al mismo método que la ×, así que al guardar en el alta la etiqueta pasa sola de «Cancelar» a «Deshacer cambios». «Cancelar» está siempre encendido; «Deshacer cambios» y «Guardar» se apagan mientras no hay cambios. Pide confirmación con el nombre guardado más reciente y, si va bien, cierra el diálogo con `true`. Si falla, sale el motivo en el panel y sigue abierto.
- «Cancelar» (al crear), la ×, pulsar fuera y Escape cierran sin cambios y, con cambios sin guardar, preguntan «¿Descartar los cambios?» con «Seguir editando» y «Descartar», según [Arquitectura del frontend](architecture.md#cerrar-con-cambios-sin-guardar). Cerrar tras borrar no pregunta.

### Distribución

El diálogo de edición va en 1 columna, de arriba abajo, con el título, los campos, los botones y la lista, sin líneas entre ellos (ADR-10 de [las decisiones](ADR.md)). Todo el diálogo va sobre blanco; la lista va en su zona (`c-dialogo__zona`), que llega hasta los bordes de la ventana con un margen negativo que compensa el relleno del diálogo. La cabecera es compacta: el título es un `h2` de 18 px y la × es un cuadrado de 32 px, así que mide 32 px de alto. Los grupos se distinguen por el espacio, que es mayor entre grupos que dentro de cada uno:

| Entre | Hueco |
|-------|-------|
| La cabecera (el título y la ×) y los campos | 16 px |
| Los campos, el panel de mensajes y los botones | 24 px |
| Los botones y la zona de la lista | 24 px |
| El borde de arriba de la zona y el título de la lista | 16 px |
| El título de la lista (un `h3` de 16 px), la tabla y el paginador | 16 px |
| Una etiqueta y su campo | 4 px |

Los huecos de cada componente son un token de su SCSS (`--dialogo-gap`, `--mensajes-lista-gap`...), y los de las cajas sin clase `c-*` se ponen con las clases de hueco de `l-flex` y `l-columns` en las plantillas. Las tablas sí conservan la línea entre sus filas.

## Cambiar un componente

Un cambio en un componente genérico cambia todas las pantallas que lo usan. Para un caso de 1 sola pantalla se le añade un dato con un valor por defecto que no cambie las demás, como `textoSecundario` en el formulario. Ningún componente decide su aspecto con una entrada: quien lo usa escribe las clases.
