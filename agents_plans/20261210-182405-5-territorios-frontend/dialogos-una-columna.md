---
description: Volver a los diálogos de una columna con los campos en una línea, sin líneas divisorias y con más espacio, en comunidad, provincia y municipio (issue 5).
sources:
  - resource: tabla-columnas.md
---

# Territorios 8 · Diálogos en una columna, separados con espacio

Los diálogos de comunidad, provincia y municipio pasan al diseño del mockup `C:/Users/ferna/Desktop/1-campos-en-linea.html`: título, campos en una línea, botones y lista, uno debajo de otro, sin líneas divisorias y con más espacio.

## Intención

Hoy la comunidad y la provincia se editan en un diálogo de dos columnas, con los datos a la izquierda y la lista a la derecha. Al profesor le gusta más el diseño en lista del mockup, y no le gustan los divisores. Se basa en el libro *Refactoring UI*: los grupos se distinguen por el espacio, no por líneas.

Al acabar, los tres diálogos se ven iguales y se leen de arriba abajo. Si algo no sale como está previsto, manda esta idea: **más hueco entre grupos que dentro de cada grupo**.

## Contexto

`A` es `frontend/src/app` y `S`, `frontend/src/styles`.

- **El plan [tabla-columnas.md](tabla-columnas.md) toca los mismos ficheros.** Al escribir este tenía pendientes las tareas 3, 4 y 5, con cambios sin commit. Este plan empieza cuando aquel esté acabado y con su commit.
- **El diseño del mockup casi existe ya:** es `hg-dialogo-edicion` (`A/shared/ui/dialogos/edicion/`), que usa el municipio. Comunidad y provincia usan `hg-dialogo-ficha` (`A/shared/ui/dialogos/ficha/`), que hereda de él y solo cambia la plantilla.
- **Antes de las dos columnas** (commit `81a86f1`) comunidad y provincia ya usaban `hg-dialogo-edicion` a 640 px. `git show 81a86f1` sirve de referencia.
- **El formulario** (`A/shared/ui/componentes/formulario/`) tiene una rejilla de 3 columnas, que comparten el alta y la edición. `columnas` dice cuántas ocupa un campo; una lista sin `columnas` ocupa la fila y va al final.
- **Las líneas** están en `S/s04_components/_c-dialogo.scss`: `__cabecera` (`border-bottom`) y `__seccion` (`border-top`). `hg-dialogo` pone la cabecera de todos los diálogos, también la del alta, el aviso y la confirmación.
- **Los huecos de hoy** son de 16 px entre la cabecera y el contenido (`l-flex--gap-3` en el host de `hg-dialogo`) y de 24 px dentro del formulario (`l-flex--gap-4`).
- **Anchos:** comunidad y provincia, 720 px; municipio, los 480 px de `app.config.ts`. El catálogo `$widths` de `S/s01_utilities/_system_tokens.scss` no tiene 640 px.
- **Reglas que le afectan:** los layouts `l-*` colocan y los `c-*` solo se ven (ADR-09), y ninguna medida se escribe a mano fuera de `s01_utilities/` (lo comprueba `medidas-con-token.spec.ts`).

## Cómo queda

- **Ancho:** 640 px los tres.
- **Campos en una línea**, en una rejilla de 5 columnas con 16 px de hueco, que da casi las medidas del mockup:
  - Comunidad: código 1, provincias 2, municipios 2.
  - Provincia: código 1, municipios 1, comunidad (lista) 3.
  - Municipio: código 1, provincia (lista) 2, comunidad 2.
  - Por debajo del punto de corte `tablet`, un campo debajo de otro.
- **Los totales** son campos desactivados, como en el mockup, no cifras grandes.
- **Espacio:** 24 px entre título, campos y botones; 48 px entre los botones y la lista; 16 px entre el título de la lista y la tabla. Entre una etiqueta y su campo siguen los 4 px.
- **Botones:** «Borrar…» a la izquierda y «Guardar» a la derecha, bajo los campos.
- **Sin líneas** bajo la cabecera ni sobre la lista, en ningún diálogo.
- **No cambia:** las líneas entre filas de las tablas, el paginador con sus flechas apagadas en la primera y la última página, los 8 municipios por página y los botones «Añadir provincia» y «Añadir municipio» con borde azul.

## Tareas

Antes de empezar se releen las reglas de `agents_wiki/frontend/`, y al acabar se comprueba el diff contra ellas.

- [✅] **1. Rejilla de 5 columnas en la edición.**
  - En `formulario.html` y `formulario.ts`, el modo `edicion` usa 5 columnas y el modo `alta` sigue con 3. En la edición se usan las clases `@tablet` de `l-columns`, para que en una pantalla estrecha se apilen.
  - `columnas` admite de 1 a 5 en `CampoFormulario` y en `DatoEdicion`. Una lista sin `columnas` y el error de un campo `enTitulo` siguen ocupando la fila entera en los dos modos.
  - `dialogo-edicion.html` da a los `datos` las mismas clases de columnas que el formulario a sus campos.
  - El orden en pantalla tiene que ser el de «Cómo queda»: en la provincia, la comunidad va después de los municipios, y en el municipio, la provincia va junto al código.
  - Hecho: hay tests de la rejilla en los dos modos y el alta se ve igual que antes.
- [✅] **2. Espacio en lugar de líneas.**
  - En `_c-dialogo.scss` se quitan el `border-bottom` de `__cabecera` y el `border-top` de `__seccion`, con los paddings que solo separaban de la línea y los tokens que queden sin uso. El subrayado del título al editarlo se queda.
  - Los huecos de «Cómo queda» se ponen con clases `l-*` en el HTML. Si falta una disposición, se añade a `s05_layouts/`.
  - El municipio no tiene lista: no puede quedar un hueco vacío bajo sus botones.
  - Hecho: `medidas-con-token.spec.ts` en verde y los diálogos de alta, aviso y confirmación siguen bien separados sin la línea.
- [✅] **3. Pasar los tres diálogos al diseño nuevo.**
  - Se añade `640px` al final de `$widths`, para no cambiar el número de los demás tokens, y los tres servicios lo usan como `width`.
  - Comunidad y provincia usan `hg-dialogo-edicion`. Conservan `position: { top: '5vh' }` y el alto mínimo de 540 px, para que no se muevan ni encojan al cargar. Se corrigen los comentarios que hablan de dos columnas.
  - Los campos y los datos llevan las `columnas` de «Cómo queda».
  - El título de la lista sigue en singular cuando hay un solo elemento. El paginador va debajo de la tabla, a la derecha.
  - Se adaptan `comunidad-dialogo.spec.ts` y `provincia-dialogo.spec.ts`, que leen `.c-ficha__numero` y `.c-ficha__etiqueta` y buscan los campos por su posición. Se conserva lo que comprueban: el total vacío hasta que llegan todas las respuestas y que no baja a 0 al cambiar de página.
  - Hecho: los specs de los tres diálogos en verde.
- [✅] **4. Borrar lo que queda sin uso.**
  - La carpeta `A/shared/ui/dialogos/ficha/`, `_c-ficha.scss` y `_esquina.scss` con sus líneas en los `_index.scss`, y `l-extremo--reserva-derecha-*`.
  - `apilado` en el formulario, `conCerrar` en `hg-dialogo` y `etiquetaSingular` en `DatoEdicion`, con sus condiciones en el HTML y los comentarios que los nombran. Antes de borrar el spec de la ficha se comprueba que lo que prueba de «Guardar», «Borrar» y la × está también en `dialogo-edicion.spec.ts`.
  - Hecho: `grep` no encuentra en `src` `ficha`, `l-esquina`, `reserva-derecha`, `apilado`, `conCerrar` ni `etiquetaSingular`; y `ng build` y `ng test --watch=false` en verde.
- [✅] **5. Comprobarlo en el navegador**, con `npm run api` y `npm start`, al lado del mockup.
  1. Los tres diálogos tienen el orden, el ancho y los huecos de «Cómo queda», y ninguna de las dos líneas.
  2. Los nombres largos se ven enteros: «Navarra, Comunidad Foral de», «Santa Cruz de Tenerife» y el municipio «Sant Vicent del Raspeig/San Vicente del Raspeig». Si uno no cabe en su campo, se para y se le pregunta al usuario cómo repartir las columnas.
  3. Los errores del código y del nombre salen bien colocados.
  4. En una provincia con varias páginas, cambiar de página no mueve el diálogo, y las flechas se apagan en la primera y en la última.
  5. Crear, editar, borrar y cerrar con cambios funcionan como antes.
  6. Los diálogos de alta, aviso y confirmación se ven bien, y los tres de edición también en una pantalla estrecha.
  7. La consola no tiene errores nuevos. Se paran los servidores arrancados y `db.json` queda como estaba.
- [✅] **6. Actualizar las preguntas de defensa**, en [preguntas-defensa.md](preguntas/preguntas-defensa.md), con su mismo estilo.
  - Se quita o corrige lo que habla de las dos columnas, `DialogoFicha`, `apilado`, las cifras grandes y los anchos de 720 y 480 px de estos diálogos.
  - Se añade: por qué una columna; por qué espacio y no líneas; por qué las tablas sí conservan las suyas; y por qué la edición usa 5 columnas y el alta 3.
  - Hecho: ninguna respuesta nombra código que ya no existe.

Al acabar, **se para** y se explica al usuario, con palabras sencillas, qué ha cambiado, por qué y qué le pueden preguntar.

## Decisiones

Tomadas o confirmadas por el usuario.

- **Una columna, como el mockup:** lo prefiere el profesor. Candidata a ADR, reescribe ADR-10.
- **Se quitan solo las dos líneas del diálogo:** las tablas conservan la línea fina entre filas, como en el mockup. Va en el mismo ADR.
- **8 municipios por página:** el diálogo queda más corto.
- **Los botones de alta, como ahora:** «Añadir…» con borde azul; el cambio es posterior al mockup.
- **El municipio, también a 640 px y en una línea:** los tres diálogos quedan iguales.
- **El paginador, como ahora:** el mockup tiene la versión antigua de las flechas.
- **Las medidas de espacio (24, 48 y 16 px) y el reparto en 5 columnas** de «Cómo queda».
- **Borrar `hg-dialogo-ficha`:** nadie más lo usa, y sigue en el historial de git.

Consecuencia que se le ha dicho al usuario: en un portátil de poca altura hay que bajar un poco para ver los últimos municipios y las flechas. Evitarlo era el motivo de las dos columnas.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Decisiones del frontend](/agents_wiki/frontend/ADR.md):** se reescribe ADR-10.
  > ## ADR-10 · Los diálogos de edición van en una columna y se separan con espacio
  >
  > **Contexto**: Con dos columnas y líneas divisorias, el diálogo se ve partido y recargado. Al profesor le parece más claro en lista.
  > **Decisión**: El título, los campos en una línea, los botones y la lista van uno debajo de otro, según [Componentes genéricos](componentes-genericos.md#diálogos-de-edición). Los grupos se separan con espacio, mayor entre grupos que dentro de ellos, y no con líneas. Las filas de las tablas conservan la suya. Los municipios se ven de 8 en 8.
  > **Alternativas descartadas**: Dos columnas, con los datos a la izquierda y la lista a la derecha, porque parten el diálogo. Líneas entre las partes, porque añaden ruido y el espacio ya separa. 20 municipios por página, porque el diálogo es mucho más alto.
  > **Consecuencias**: Los tres diálogos se ven iguales. En una pantalla baja hay que desplazarse para ver el final de la lista.
- **[Componentes genéricos](/agents_wiki/frontend/componentes-genericos.md):** se quitan la sección «Diálogos en dos columnas», la fila de `hg-dialogo-ficha` y `apilado`; se cuenta la rejilla de 5 columnas de la edición; y cambia la `description`.
- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** los anchos de los diálogos, `l-esquina`, las menciones a `hg-dialogo-ficha` y a las 2 columnas, y la regla de separar con espacio.
- **[Índice](/agents_wiki/index.md):** las líneas de las páginas cuya descripción cambie.

## Dudas pendientes

Ninguna.

## Discrepancias con los planes anteriores

- **[tabla-columnas.md](tabla-columnas.md):** dejaba los estilos fuera de alcance y sus diálogos iban en dos columnas. Su forma de escribir las tablas se conserva.

## Descartado

- **Quitar también las líneas entre filas:** el usuario prefiere conservarlas.
- **20 o 10 municipios por página:** el diálogo sería más alto.
- **«Nueva provincia» y «Nuevo municipio» solo con texto:** son los botones antiguos del mockup.
- **Dejar el municipio a 480 px:** sería distinto de los otros dos.
- **La provincia del municipio desactivada, como en el mockup:** ahora se puede cambiar, y se mantiene.
- **Guardar `hg-dialogo-ficha` sin uso:** sería código que defender sin que haga nada.

## Fuera de alcance

- Las flechas del paginador.
- El listado de comunidades, la cabecera de la aplicación y el backend.
- Los commits, cerrar el issue 5 y el resumen HTML: se hacen cuando lo pida el usuario.
