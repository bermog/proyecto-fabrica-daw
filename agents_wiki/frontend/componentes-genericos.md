---
description: Los componentes genéricos de shared/ui, hg-tabla con hg-columna, hg-formulario, hg-paginador, hg-dialogo y hg-dialogo-edicion, con qué recibe cada uno, cómo se usan desde una página, cómo se escribe el botón `button[hgBoton]` con las clases BEM, el icono `hg-icono`, cómo se cierra un diálogo y cuándo se hace un formulario propio. Leer cuando creas o cambias una tabla, un listado, un formulario, un diálogo de edición o un botón.
---

# Componentes genéricos

Las tablas, los formularios sencillos y los diálogos de edición se hacen con los componentes de [shared/ui/componentes](/frontend/src/app/shared/ui/componentes) y [shared/ui/dialogos](/frontend/src/app/shared/ui/dialogos). No saben nada de la fábrica: cada pantalla les pasa sus datos y decide qué hacer cuando avisan, según [ADR-01](ADR.md). El botón es `button[hgBoton]` (ADR-07). Los diálogos los abre `MatDialog` (ADR-08) y la colocación de lo que hay dentro va en clases `l-*` (ADR-09).

## Qué usar

| Necesidad | Componente | Qué recibe | De qué avisa |
|-----------|------------|------------|--------------|
| Un listado | `hg-tabla` | `filas`, el `httpResource` entero, y dentro 1 `hg-columna` por columna | `enlace`, con la fila |
| Una columna de un listado | `hg-columna` | `campo`, `titulo` y, si hace falta, `tipo` y `click` | Nada: no dibuja nada, la lee `hg-tabla` |
| Un formulario de alta o de edición | `hg-formulario` | `campos`, una lista de `CampoFormulario`, y `modo` | `guardar`, con los valores, solo si no hay errores |
| Los botones de página de un listado | `hg-paginador` | `total`, `tamano` y `[(pagina)]` | El cambio de `pagina` |
| La cabecera de un diálogo | `hg-dialogo` | `[(titulo)]` y, si se puede editar, `editable` | El cambio de `titulo` y `cerrar`, al pulsar la ×: quien lo usa decide si cierra o pregunta |
| Un diálogo de edición | `hg-dialogo-edicion` | `titulo`, `campos`, `datos`, `guardar`, `borrar` y `confirmacionBorrado` | `guardado`, con el objeto que devuelve la API |
| Un botón | `button[hgBoton]` | `tipo`, más las clases `c-boton--*` y el `disabled` nativo | El `click` del propio `<button>` |
| Un icono | `hg-icono` | `nombre`, el de un trazo de [Icono](/frontend/src/app/shared/ui/componentes/icono/icono.ts) | Nada |

## Botones

Un botón es un `<button hgBoton>` con las clases del bloque `c-boton` (sin la base, que la pone el host), según [Arquitectura del frontend](architecture.md#componentes):

```html
<button hgBoton class="c-boton--size-m c-boton--importancia-terciaria c-boton--funcion-peligrosa" (click)="borrar()">Borrar</button>
```

- `c-boton--importancia-primaria`, `-secundaria` o `-terciaria` da el peso del botón, `c-boton--funcion-peligrosa` lo pone rojo y `c-boton--funcion-alternativa`, amarillo, para una acción que debe destacar junto a la principal. Hoy ninguna pantalla usa la alternativa. El botón que confirma un borrado es primario rojo, «Guardar» es primario (en la edición, apagado mientras no hay cambios) y «Borrar» del diálogo de edición es terciario rojo.
- Al pasar el ratón, el secundario, transparente y con borde, gana un fondo gris verdoso claro y el terciario se subraya, sin fondo, porque `c-boton--ras-izquierda` quita el relleno izquierdo y un fondo quedaría pegado al texto. Un botón terciario de solo icono no tiene texto que subrayar y casi no cambia.
- El botón tiene esquina de 6 px y 4 estados: reposo, hover, foco y apagado. No tiene estado `:active` propio: al pulsar el ratón ya está encima y se ve el hover.
- El host pone `type="button"` por defecto; el botón que envía un formulario lleva `tipo="submit"`.
- Un botón de solo icono lleva `aria-label` y `title` escritos a mano, y dentro `<hg-icono class="c-icono" nombre="close" />`. El tamaño del icono sale de `c-icono` y su color, del texto del botón.
- Apagado es el atributo nativo, `[disabled]="true"`.
- Angular fusiona las clases del host (`c-boton` y las `l-flex` que colocan el icono y el texto en fila) con las que escribe quien lo usa, también las que cambian después con `[class.x]`. Las `c-boton*` dan el aspecto y las `l-*` colocan el botón, todas en el mismo `<button>`. Si se olvida importar `Boton`, sale un `<button>` sin estilos y sin error.
- Para cerrar un diálogo desde un botón, el `(click)` llama a `ref.close(valor)` del `MatDialogRef`, que cierra sin preguntar. La × de `hg-dialogo` no cierra: emite `cerrar`, y el diálogo de edición lo atiende preguntando si hay cambios sin guardar.
- El estilo está en [_c-boton.scss](/frontend/src/styles/s04_components/_c-boton.scss).

## Listados

La página escribe las columnas en su HTML, dentro de la tabla, y atiende el aviso, como [comunidad-listado](/frontend/src/app/features/territorio/paginas/comunidad-listado/comunidad-listado.html):

```html
<hg-tabla [filas]="comunidades" (enlace)="abrirComunidad($event)">
  <hg-columna campo="codigo" titulo="Código" tipo="texto" />
  <hg-columna campo="nombre" titulo="Comunidad" tipo="texto" click="true" />
</hg-tabla>
```

El componente importa `Tabla` y `Columna`.

La primera columna, el código, tiene un ancho fijo de 120 px, para que las demás no se muevan al cambiar de página.

En un listado por páginas, `filasMinimas` dice cuántas filas tiene una página llena. Con menos, la tabla se rellena con filas invisibles (`c-tabla__fila--relleno`) y lo de debajo, como el paginador, no sube. La provincia lo usa solo si hay más de 1 página.

- `filas` es el recurso entero, no su valor, y vale para una lista y para una respuesta por páginas, de la que la tabla pinta el `content`.
- La carga y el error los muestra la tabla, con «Cargando…» y «No se han podido cargar los datos», así que la página no pone un `@if`, según [Arquitectura del frontend](architecture.md#carga-y-errores).
- `campo` es el nombre de la propiedad de la fila. Es un texto, así que se escribe sin corchetes, y si está mal escrito la celda sale vacía y no hay error al compilar.
- `tipo` dice qué clase de dato tiene la columna. Solo admite `'texto'`, su valor por defecto, y la tabla pinta el valor tal como llega.
- Toda la fila avisa con `enlace` al pulsarla, 1 sola vez. La tabla no tiene columna de acciones ni flecha: lo que se hace con una fila se hace en el diálogo que abre.
- `click="true"` marca la columna cuyo texto es un botón `c-enlace`, para llegar con Tab y pulsar con Intro. No avisa por su cuenta: su clic sube a la fila.
- La tabla no pagina: muestra las filas que recibe. El paginador lo pone la página, según [Arquitectura del frontend](architecture.md#listados-por-páginas).

## Formularios

`hg-formulario` pone los campos, sus errores y los botones, y es la base del alta y de la edición. Los campos van en una rejilla `l-columns` y los botones en una fila `l-extremo`, según ADR-09. Tiene 2 modos:

- `alta`, el de por defecto: «Cancelar» y «Guardar» primario. `FormularioDialogoService.abrir({ titulo, campos, guardar })` abre un diálogo con el título y `hg-formulario` en este modo. La funcionalidad escribe su título, su lista de campos y una función `guardar` que devuelve la petición a la API, como [comunidad-formulario-service](/frontend/src/app/features/territorio/dialogos/comunidad/comunidad-formulario-service.ts). El diálogo cierra con `true` si la petición va bien y muestra un aviso si falla.
- `edicion`: solo «Guardar», apagado mientras no hay cambios, y 2 huecos: `hgFormularioDatos`, dentro de la rejilla de los campos, y `hgFormularioAccionIzquierda`, en la fila de botones, a la izquierda del todo. Lo usa `hg-dialogo-edicion`.

La rejilla depende del modo:

| Modo | Columnas | Hueco | En una pantalla estrecha, por debajo del punto de corte `tablet` |
|------|----------|-------|---------------------------------------------------------------|
| `alta` | 3 | 24 px | Sigue con 3 columnas |
| `edicion` | 5 | 16 px | 1 columna, con 1 campo debajo de otro |

Cada campo ocupa 1 columna, y `columnas`, de 1 a 5, lo cambia. Los campos se pintan en este orden:

1. Los campos, en el orden de la lista.
2. En la edición, los datos de `hgFormularioDatos`.
3. Los campos con `alFinal`, como la comunidad de la provincia, que va detrás del total de municipios.
4. En una fila entera, una lista sin `columnas` y el error de un campo `enTitulo`.

`hayCambios` compara los valores de los campos con los últimos guardados, no con si se ha tocado el campo, así que volver a escribir el valor original apaga «Guardar». Quien recibe el resultado de guardar llama a `marcarGuardado()`, y los valores de ahora pasan a ser los guardados.

Los campos que se repiten entre pantallas se escriben una vez, como [campos-formulario-territorio](/frontend/src/app/features/territorio/dialogos/campos-formulario-territorio.ts): `campoCodigo`, `campoNombre`, `campoComunidad` y `campoProvincia`.

- Cada campo lleva sus `validaciones` y, en `errores`, 1 mensaje por cada una, con la clave del error de la validación. 2 `Validators.pattern` comparten la clave `pattern`, así que una segunda comprobación de formato necesita un validator propio con otra clave.
- Un campo es de texto o, con `opciones`, una lista. `opciones` es una función, para que lleguen después de crear el formulario, como las comunidades que pide la provincia.
- `valor(nombre)` da el valor de ahora de un campo, guardado o no, y es reactivo. `hg-dialogo-edicion` tiene el mismo método, para que un dato dependa de lo que se está eligiendo, como la comunidad del municipio, que sale de la provincia de la lista.
- Los `id` de los campos y de sus errores llevan un número por formulario (`formulario-N-codigo`), para que no se repitan con diálogos apilados: sin él, pulsar una etiqueta llevaría al campo de otro diálogo.
- Va dentro de un diálogo, y el error de un campo sale bajo el campo solo después de tocarlo o de intentar guardar.
- Es para formularios sencillos: campos de texto o de lista, validaciones normales y la rejilla de su modo. Un formulario con campos que dependen de otro, fotos, líneas que se añaden o una distribución especial se escribe propio, en `dialogos/` de su funcionalidad, sin pasar por `FormularioDialogoService`.

## Diálogos de edición

`hg-dialogo-edicion` es la base de los diálogos en los que se edita y se borra algo, según [ADR-06](ADR.md) y [Arquitectura del frontend](architecture.md#diálogos-de-edición). Se usa dentro de la plantilla del diálogo de cada entidad y pone `hg-dialogo`, `hg-formulario` en modo `edicion` y «Borrar».

- `guardar` es una función que recibe los valores y devuelve la petición, y `borrar` la del borrado. `datos` son los valores que no se editan, como los totales y la comunidad del municipio: se enseñan como campos desactivados en la rejilla de los campos, con 1 columna o las que diga su `columnas`, para que un texto largo se vea entero. Cada valor es una función, para que uno que llega de una petición se actualice en pantalla, y se pinta tal como llega, sin separador de miles. `confirmacionBorrado` también es una función, para usar el nombre guardado más reciente.
- El título del diálogo de edición es un campo de texto de `hg-dialogo` (`editable`). Es el campo `nombre` del formulario, marcado con `enTitulo`: el formulario no lo dibuja, solo enseña su error. Al escribir en el título, `hg-dialogo` emite `tituloChange` y `hg-dialogo-edicion` escribe el texto en ese campo con `poner()` de `hg-formulario`, así que el formulario ve el cambio, enciende «Guardar» y valida el nombre.
- Lo que se escribe dentro de la etiqueta, como la tabla de lo que contiene con su título y su botón de alta, sale debajo de los botones, fuera del formulario. Si no se escribe nada, como en el municipio, ese sitio no se pinta y no deja un hueco (`l-flex__area--oculto-vacio`). El título de la lista y su singular los escribe cada diálogo.
- Al guardar bien, el diálogo sigue abierto, «Guardar» se apaga y `guardado` da el objeto que devuelve la API, para que quien lo usa actualice su título y el código de sus peticiones. Si falla, sale el aviso y no se pierde lo escrito.
- «Borrar» lleva lo que se borra (`textoBorrar`, por ejemplo «Borrar comunidad»). Va a la izquierda y «Guardar» a la derecha, en la misma fila, bajo los campos. Pide confirmación y, si va bien, cierra el diálogo con `true`. Si falla, sale el aviso y sigue abierto.
- La ×, pulsar fuera y Escape cierran sin cambios y, con cambios sin guardar, preguntan «¿Descartar los cambios?», según [Arquitectura del frontend](architecture.md#cerrar-con-cambios-sin-guardar). Cerrar tras borrar no pregunta.

### Distribución

El diálogo de edición va en 1 columna, de arriba abajo, con el título, los campos, los botones y la lista, sin líneas entre ellos (ADR-10 de [las decisiones](ADR.md)). Todo el diálogo va sobre blanco; la lista va en su zona (`c-dialogo__zona`), que llega hasta los bordes de la ventana (`l-sangrado`). Los grupos se distinguen por el espacio, que es mayor entre grupos que dentro de cada uno:

| Entre | Hueco |
|-------|-------|
| El título, los campos y los botones | 24 px |
| Los botones y la zona de la lista, y dentro de él hasta su título | 24 px |
| El título de la lista, la tabla y el paginador | 16 px |
| Una etiqueta y su campo | 4 px |

Los huecos se ponen con las clases de hueco de `l-flex` y `l-columns` en las plantillas. Las tablas sí conservan la línea entre sus filas.

## Cambiar un componente

Un cambio en un componente genérico cambia todas las pantallas que lo usan. Para un caso de 1 sola pantalla se le añade un dato con un valor por defecto que no cambie las demás, como `modo` en el formulario. Ningún componente decide su aspecto con una entrada: quien lo usa escribe las clases.
