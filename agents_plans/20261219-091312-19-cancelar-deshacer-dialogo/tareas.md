---
description: Tareas del issue 19 — el botón secundario del formulario del diálogo de edición es «Cancelar» al crear (siempre encendido, cierra preguntando si hay cambios) y «Deshacer cambios» al editar (sustituye a «Restablecer»); las preguntas de descartar y de deshacer usan «Seguir editando», y el ADR-16 se simplifica con el ADR-18 nuevo.
---

# Tareas · Cancelar al crear, Deshacer cambios al editar (issue 19)

Dar al alta del diálogo de edición una salida con nombre («Cancelar») y cambiar el «Restablecer» de la edición por «Deshacer cambios», sin repetir «Cancelar» en las preguntas que salen después. Es el issue 19 («Diálogo de edición: «Cancelar» al crear y «Deshacer cambios» al editar»), en la rama `dialogo-edicion-cancelar-crear-19`.

## Intención

En el diálogo de edición, que es el mismo para crear y para editar (ADR-16), la única salida visible es la ×. Escape y el clic fuera también cierran, pero no se ven. Al profesor no le gustan los caminos escondidos (su ejemplo es el carrito de Amazon). Además, en el alta el botón «Restablecer» solo vacía los campos, algo que casi nunca se quiere, y la palabra «Restablecer» suena a volver a los valores por defecto, no a lo último guardado.

El botón secundario del formulario se adapta al modo:

- **Creando** (sin `id`): el botón es **«Cancelar»** y está siempre encendido. Cierra el diálogo y, si hay cambios sin guardar, pregunta antes. Se comporta igual que la ×, Escape y el clic fuera.
- **Editando** (con `id`): el botón es **«Deshacer cambios»** (antes «Restablecer»). Está apagado sin cambios, pregunta «¿Deshacer los cambios?» y, si se confirma, vuelve a lo guardado sin cerrar.

El botón significa siempre «quitar lo no guardado». Por eso, al guardar en el alta, la etiqueta pasa sola de «Cancelar» a «Deshacer cambios»: desde ese momento hay algo guardado a lo que volver, y «Cancelar» ya no tiene sentido porque el registro existe. Pasa lo mismo que con «Borrar», que se enciende en ese instante.

La pregunta «¿Descartar los cambios?» deja de tener un botón «Cancelar». Se abriría justo después de pulsar un botón llamado «Cancelar», y dos «Cancelar» seguidos con significados opuestos es justo el tipo de detalle que cuesta puntos. Sus botones pasan a ser «Seguir editando» y «Descartar». La pregunta de deshacer usa el mismo par: «Seguir editando» y «Deshacer cambios».

## Contexto

Las rutas de código son de `frontend/src/app/`. Las líneas se comprobaron en el commit `37b5564`.

- `shared/ui/componentes/formulario/formulario.html:45-46`: tiene «Restablecer» como botón secundario (`[disabled]="!hayCambios()"`, `(click)="confirmarYRestablecer()"`) y «Guardar» como primario (`tipo="submit"`, también apagado sin cambios). `hg-formulario` no sabe si el registro existe: no tiene ningún input de id ni de modo.
- `formulario.ts`:
  - entradas y salidas: `campos` (l.60), `guardar` (l.63), `mensajes` (l.73) y `hayCambios` (l.80-84);
  - métodos públicos: `confirmarGuardado()` (l.98), `cargarGuardado()` (l.102), `valor()` (l.112) y `restablecer()` (l.125);
  - `confirmarYRestablecer()` es protegido (l.116-122);
  - el comentario de la clase (l.44-48) nombra «Restablecer» y «Guardar».
- `shared/ui/dialogos/edicion/dialogo-edicion.ts`:
  - `id = model<number | undefined>(undefined)` (l.66); `undefined` quiere decir que el registro es nuevo;
  - `intentarCerrar()` (l.103-118) cierra sin cambios y, con cambios, llama a `confirmarDescartarCambios()`;
  - la bandera `preguntando` (l.62) evita una segunda pregunta;
  - tras guardar se hace `this.id.set(guardado.id)` (l.133);
  - ejemplos de `computed`: `titulo` y `textoBorrar` (l.86-90).
- `dialogo-edicion.html`: el `(cerrar)` de `hg-dialogo` llama a `intentarCerrar()`, y `hg-formulario` se usa con `[(mensajes)]`, `[campos]` y `(guardar)`. En l.193 hay un comentario que nombra «Restablecer».
- `shared/ui/dialogos/confirmacion/`:
  - `confirmacion.ts:5-9`: `DatosConfirmacion` tiene `titulo`, `mensaje` y `textoBoton`;
  - `confirmacion.html:6`: el botón secundario es «Cancelar» fijo, con `ref.close(false)`;
  - `confirmacion.spec.ts`: solo tiene «should create».
- `confirmacion-service.ts`:
  - `confirmarRestablecer()` (l.16-22): pregunta «¿Restablecer el formulario?» / «Se perderá lo que has escrito y no has guardado.» / «Restablecer»;
  - `confirmarDescartarCambios()` (l.25-31): pregunta «¿Descartar los cambios?» / «Se perderán los cambios que no has guardado.» / «Descartar»;
  - la pregunta de borrar la compone `dialogo-edicion.ts:148-153`;
  - el servicio no tiene spec.
- Specs:
  - `formulario.spec.ts`: el bloque «mensajes y restablecer» está en l.210-286, con el helper `botonRestablecer` (l.211-214) y el test «en un formulario nuevo, «Restablecer» deja los campos vacíos» (l.268-274). El mock de `ConfirmacionService` solo tiene `confirmarRestablecer` (l.15 y 77-84).
  - `dialogo-edicion.spec.ts`: el bloque «cerrar desde la ×, el clic fuera o Escape» está en l.215-272 (3 tests por cada forma de cerrar, más «Escape o clic dos veces seguidas preguntan una sola vez»). Hay un test de «Restablecer» en l.185 y el mock está en l.39.
  - `features/territorio/dialogos/comunidad/comunidad-dialogo.spec.ts`: tiene un test de alta, ««Restablecer» deja los campos vacíos» (l.235-239), y uno de edición con «Restablecer» (l.150-163). Hay mocks en l.43 y l.193.
  - `provincia-dialogo.spec.ts` (mocks en l.56 y 274) y `municipio-dialogo.spec.ts` (mock en l.46) no prueban «Restablecer», pero su mock de `ConfirmacionService` tiene `confirmarRestablecer`.
- `frontend/public/guia-estilos-documento.html` (HTML de líneas muy largas):
  - sección `formularios` (l.5802): fila «Borrar comunidad autónoma» + «Restablecer» + «Guardar» en l.5832 y su `doc-pie` en l.5834;
  - pregunta de borrar en l.5837: dice «¿Seguro que quieres borrar «Aragón»?», que no es el texto real de `dialogo-edicion.ts:151` (`¿Borrar la comunidad autónoma "Aragón"?`);
  - diálogo de edición de comunidad autónoma en l.5838, con la misma fila y su `doc-pie`;
  - no hay ningún ejemplo de «¿Descartar los cambios?» ni de «¿Restablecer el formulario?».
- Órdenes, desde `frontend/`: `npm run build` (`ng build`) y `npm test` (`ng test`, con Vitest). `AGENTS.md` pide releer las reglas de `agents_wiki/frontend/` antes de tocar la interfaz y comprobar el diff contra ellas al acabar.
- **La wiki está desfasada respecto al código**: `agents_wiki/frontend/architecture.md` nombra `ConfirmacionService.restablecer()`, `ConfirmacionService.descartarCambios()` y `cerrarDesdeUsuario()`, que en el código son `confirmarRestablecer()`, `confirmarDescartarCambios()` e `intentarCerrar()`. Se corrige al aplicar este plan (ver «Documentación»).
- **Lo que está vigente del ADR-16** (comprobado contra el código):
  - Sigue en vigor: los datos sin marca; la cortina transparente; caja para lo que se escribe y `hg-dato` para lo que no; `hg-mensajes`, que respeta el `tipo` de la API; crear igual a editar; el padre como lista; `Territorios` con 3 listados; que no hay buscador.
  - Siguen siendo ciertos: el código opcional tras crear hasta reabrir, `AvisoService` sin uso en producción (solo lo proveen los specs) y que la ordenación de los municipios y el `tipo` siguen pendientes de la API.
  - Obsoleto: el modo `alta`, `FormularioDialogoService` y los `*-formulario-service` ya no existen; la historia de T17; todo lo de «Restablecer».
- **Discrepancia ajena a este plan**: las tareas del issue 18 (`agents_plans/20261218-172924-18-territorios-padre-completo/tareas.md`) dicen `BaseCrud<T, TRequest = T>` con `ProvinciaRequest` y `MunicipioRequest`, y están marcadas ✅, pero el código tiene `BaseCrud<Municipio>` y un solo tipo por modelo. No se toca aquí.

## Tareas

Antes de tocar nada de interfaz, releer las reglas de `agents_wiki/frontend/` que afectan a lo que se cambia (componentes genéricos, arquitectura y `ADR.md`), como manda `AGENTS.md`. Todas las rutas son de `frontend/src/app/`, salvo que se diga otra cosa.

- [✅] **1. `DatosConfirmacion` admite el texto del botón secundario.**
  - En `shared/ui/dialogos/confirmacion/confirmacion.ts`, añadir `textoBotonSecundario?: string` a `DatosConfirmacion`.
  - En `confirmacion.html`, el botón secundario muestra `{{ datos.textoBotonSecundario || 'Cancelar' }}` y sigue haciendo `ref.close(false)`.
  - Tests en `confirmacion.spec.ts`:
    - sin `textoBotonSecundario`, el botón secundario dice «Cancelar»;
    - con `textoBotonSecundario: 'Seguir editando'`, dice ese texto;
    - el secundario cierra con `false` y el principal con `true`.
  - Hecho cuando `npm test` pasa en verde.
- [✅] **2. Preguntas de descartar y de deshacer cambios en `ConfirmacionService`.**
  - En `shared/ui/dialogos/confirmacion/confirmacion-service.ts`:
    - `confirmarDescartarCambios()` añade `textoBotonSecundario: 'Seguir editando'`. El título, el mensaje y `textoBoton: 'Descartar'` no cambian.
    - `confirmarRestablecer()` se renombra a `confirmarDeshacerCambios()` y pasa a tener título «¿Deshacer los cambios?», mensaje «Volverás a lo último que guardaste.», `textoBoton: 'Deshacer cambios'` y `textoBotonSecundario: 'Seguir editando'`. Se actualiza su comentario.
    - `confirmar()` no cambia: la pregunta de borrar sigue con «Cancelar» y «Borrar».
  - Renombrar `confirmarRestablecer` por `confirmarDeshacerCambios` en todas las llamadas y en todos los mocks, para que todo compile: `formulario.ts`, `formulario.spec.ts`, `dialogo-edicion.spec.ts`, `comunidad-dialogo.spec.ts`, `provincia-dialogo.spec.ts` y `municipio-dialogo.spec.ts`. Comprobarlo con `grep -rn confirmarRestablecer frontend/src`, que no debe devolver nada.
  - Hecho cuando `npm run build` y `npm test` pasan en verde.
- [✅] **3. `hg-formulario`: «Deshacer cambios» por defecto y botón secundario configurable.**
  - En `shared/ui/componentes/formulario/formulario.ts`:
    - renombrar `confirmarYRestablecer()` a `confirmarYDeshacerCambios()` y `restablecer()` a `deshacerCambios()`, y actualizar sus llamadas (buscarlas con `grep -rn "restablecer\|Restablecer" frontend/src`);
    - añadir el input `textoSecundario = input<string | undefined>()` y el output `cancelar = output<void>()`;
    - actualizar el comentario de la clase (l.44-48) y los demás comentarios que nombren «Restablecer».
  - En `formulario.html`:
    - si hay `textoSecundario()`, el botón secundario muestra ese texto, no lleva `[disabled]` y su `(click)` hace `cancelar.emit()`;
    - si no, se llama «Deshacer cambios», está apagado sin cambios y llama a `confirmarYDeshacerCambios()`;
    - en los dos casos sigue siendo `type="button"`, de importancia secundaria.
  - Tests en `formulario.spec.ts`:
    - el bloque pasa a llamarse «mensajes y deshacer cambios» y el helper `botonRestablecer` pasa a `botonDeshacerCambios`, que busca «Deshacer cambios»; los tests que ya hay se adaptan al nombre nuevo y siguen en verde sin el input nuevo;
    - el test «en un formulario nuevo, … deja los campos vacíos» **se mantiene** con «Deshacer cambios» y sin el input: `hg-formulario` sigue haciéndolo, aunque el diálogo ya no lo muestre;
    - nuevos, con `textoSecundario="Cancelar"`: el botón se llama «Cancelar» y no hay ningún botón «Deshacer cambios»; está encendido con cambios y sin ellos; al pulsarlo emite `cancelar` una sola vez, no llama a `confirmarDeshacerCambios` y no toca los campos.
  - Hecho cuando `npm run build` y `npm test` pasan en verde.
- [✅] **4. `hg-dialogo-edicion`: la etiqueta depende del modo y «Cancelar» sale por el mismo camino que la ×.**
  - En `shared/ui/dialogos/edicion/dialogo-edicion.ts`, añadir `protected readonly textoSecundario = computed(() => (this.id() === undefined ? 'Cancelar' : undefined));`, con un comentario que diga por qué la etiqueta cambia al guardar en el alta.
  - En `dialogo-edicion.html`:
    - pasar `[textoSecundario]="textoSecundario()"` y `(cancelar)="intentarCerrar()"` a `hg-formulario`;
    - el comentario de l.193 pasa a decir: «Borrar» a la izquierda; «Cancelar» (al crear) o «Deshacer cambios» (al editar) y «Guardar» a la derecha.
  - Tests en `dialogo-edicion.spec.ts`:
    - el bloque «cerrar desde la ×, el clic fuera o Escape» añade el botón «Cancelar» (con el diálogo en alta) como cuarta forma de cerrar y se renombra a «cerrar desde «Cancelar», la ×, el clic fuera o Escape». Sus tres casos (sin cambios cierra sin preguntar; con cambios pregunta una vez y cierra si se confirma; no cierra si se responde `false`) se repiten para «Cancelar»;
    - la prueba de «dos veces seguidas preguntan una sola vez» incluye dos pulsaciones de «Cancelar» con la pregunta abierta;
    - aparte: sin `id`, el botón se llama «Cancelar», está encendido sin cambios y no hay «Deshacer cambios»;
    - tras guardar en el alta (cuando el `id` ya está definido), el botón se llama «Deshacer cambios» y está apagado sin cambios; al tocar un campo y pulsarlo, llama a `confirmarDeshacerCambios` y no cierra;
    - el test de l.185 pasa a «Deshacer cambios».
  - Hecho cuando `npm run build` y `npm test` pasan en verde.
- [✅] **5. Specs de entidad.**
  - En `features/territorio/dialogos/comunidad/comunidad-dialogo.spec.ts`:
    - el test de alta ««Restablecer» deja los campos vacíos» (l.235-239) se convierte en uno sobre «Cancelar»: en el alta existe el botón «Cancelar», está encendido, al pulsarlo no vacía los campos y no hay ningún «Deshacer cambios»;
    - el test de edición con «Restablecer» (l.150-163) pasa a «Deshacer cambios».
  - `provincia-dialogo.spec.ts` y `municipio-dialogo.spec.ts` no necesitan más cambios que el de la tarea 2.
  - `grep -rn "Restablecer\|restablecer" frontend/src` no devuelve nada.
  - Hecho cuando `npm test` pasa en verde.
- [✅] **6. Guía de estilos pública** (`frontend/public/guia-estilos-documento.html`).
  - En la sección `formularios` (l.5832) y en el diálogo de edición de la comunidad autónoma (l.5838):
    - el ejemplo de edición pasa a ser «Borrar comunidad autónoma» + «Deshacer cambios» (apagado) + «Guardar» (apagado);
    - se añade la variante de alta: «Borrar comunidad autónoma» apagado a la izquierda y, a la derecha, «Cancelar» encendido + «Guardar» apagado.
  - Actualizar los dos `doc-pie` (l.5834 y el de l.5838): «Borrar» a la izquierda; a la derecha, «Cancelar» al crear o «Deshacer cambios» al editar, y «Guardar». «Guardar» y «Deshacer cambios» se apagan mientras no hay cambios. «Deshacer cambios» pregunta antes de volver a lo guardado y «Cancelar», que siempre está encendido, cierra preguntando si hay cambios.
  - En la pregunta de borrar (l.5837), el texto pasa a ser el real: `¿Borrar la comunidad autónoma "Aragón"?`, con el mismo formato que `dialogo-edicion.ts:148-153`. Sus botones siguen siendo «Cancelar» y «Borrar».
  - Hecho cuando la guía se abre en el navegador sin errores y enseña las dos variantes.
- [✅] **7. Comprobación final.**
  - Desde `frontend/`: `npm run build` sin errores ni avisos, y `npm test` en verde.
  - Comprobar el diff contra las reglas de `agents_wiki/frontend/`, como pide `AGENTS.md`.
  - A mano, en el PC y con la API en marcha:
    - abrir el alta de una comunidad autónoma sin escribir nada: «Cancelar» está encendido y cierra sin preguntar;
    - escribir algo y pulsar «Cancelar»: sale «¿Descartar los cambios?» con «Seguir editando» y «Descartar»;
    - guardar: el botón pasa a «Deshacer cambios», apagado;
    - tocar un campo: «Deshacer cambios» se enciende, pregunta «¿Deshacer los cambios?» con «Seguir editando» y «Deshacer cambios», y vuelve a lo guardado sin cerrar;
    - la ×, Escape y el clic fuera se comportan como «Cancelar».
  - **El ancho**: en el diálogo de edición de 480 px, la fila «Borrar comunidad autónoma» + «Deshacer cambios» + «Guardar» cabe en una sola línea. Si se parte, la tarea se marca ❌ y se para, para decidir cómo arreglarlo (ver «Dudas pendientes»). El móvil no se mira.

## Decisiones

1. **Un solo botón secundario, que cambia según el modo.** Sin `id` es «Cancelar» y llama a `intentarCerrar()`, el mismo camino que la ×, Escape y el clic fuera: sin cambios cierra, con cambios pregunta, y nunca hay dos preguntas a la vez. Con `id` es «Deshacer cambios». Nunca hay dos botones de deshacer a la vez. **Candidata a ADR** (ADR-18 de `agents_wiki/frontend/ADR.md`).
2. **«Cancelar» nunca se apaga**, porque un botón de salida apagado no tiene sentido. Sigue siendo `type="button"` y de importancia secundaria.
3. **La etiqueta cambia al guardar en el alta**: «Cancelar» pasa a «Deshacer cambios» en el mismo instante en que `id()` deja de ser `undefined`, como ya hace «Borrar».
4. **«Deshacer cambios» en vez de «Restablecer».** Dice exactamente lo que hace. «Restablecer» suena a volver a los valores por defecto. El ADR-16 no usó «Descartar cambios» porque al crear no había nada guardado que descartar, pero ahora el botón solo sale al editar, así que esa razón ya no se aplica. Tampoco se usa «Descartar cambios», porque «Descartar» ya es el botón de la pregunta de cerrar. **Candidata a ADR** (ADR-18).
5. **Texto de las preguntas.** La de deshacer es «¿Deshacer los cambios?» / «Volverás a lo último que guardaste.», con «Seguir editando» y «Deshacer cambios». La de descartar mantiene su título y su mensaje, pero sus botones pasan a «Seguir editando» y «Descartar». La de borrar no cambia: «Cancelar» y «Borrar».
6. **También se renombra el código**: `confirmarRestablecer()` pasa a `confirmarDeshacerCambios()`, `confirmarYRestablecer()` a `confirmarYDeshacerCambios()` y `restablecer()` a `deshacerCambios()`, con sus specs. Así el código habla como la interfaz.
7. **Desaparece el «Restablecer» del alta** (que vaciaba los campos). Para vaciar un campo se vacía el campo; para irse, «Cancelar». `hg-formulario` sin `textoSecundario` sigue sabiendo volver a vacío, y su test se mantiene.
8. **«Cancelar» pregunta si hay cambios**, igual que la ×, Escape y el clic fuera. Las cuatro salidas se comportan igual, y el spec las prueba en el mismo bloque.
9. **Tests**: el test de alta de comunidad pasa a ser de «Cancelar», y el del formulario nuevo de `formulario.spec.ts` se mantiene sin el input.
10. **Se aprovecha para corregir**, al actualizar la wiki, los nombres desfasados de `architecture.md` y, en la guía, el texto de la pregunta de borrar.
11. **ADR-18 nuevo y ADR-16 simplificado**: el ADR-16 se queda solo con lo que está en vigor tras este plan, sin historia ni nada de «Restablecer».
12. **Solo en el PC**: se comprueba el ancho del diálogo de 480 px, no el del móvil.

## Documentación

Al aplicar, con el skill `k-wiki` del proyecto (`.claude/skills/k-wiki`), al acabar las tareas:

- **[Componentes genéricos](/agents_wiki/frontend/componentes-genericos.md)**:
  - en «Formularios» (l.72), los botones son «Deshacer cambios» (secundario, apagado sin cambios, pregunta y vuelve a lo guardado) y «Guardar». Con el input `textoSecundario`, el secundario lleva ese texto, siempre está encendido y emite `cancelar`;
  - en la parte del diálogo de edición (l.101-102): «Cancelar» al crear y «Deshacer cambios» al editar, y la etiqueta cambia al guardar. Releer la página antes de editarla, porque las líneas pueden no ser exactamente esas.
- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md)**:
  - l.108: las formas de cerrar incluyen el botón «Cancelar» del alta;
  - l.132-137: «Restablecer» pasa a «Deshacer cambios», solo al editar, con `ConfirmacionService.confirmarDeshacerCambios()` y la pregunta «¿Deshacer los cambios?» con «Seguir editando»;
  - en «Cerrar con cambios sin guardar»: «Cancelar» es una forma más de cerrar, y la pregunta usa «Seguir editando» y «Descartar»;
  - de paso, se corrigen los nombres desfasados: `restablecer()` → `confirmarDeshacerCambios()`, `descartarCambios()` → `confirmarDescartarCambios()` y `cerrarDesdeUsuario()` → `intentarCerrar()`.
- **[Decisiones del frontend](/agents_wiki/frontend/ADR.md)**:
  - **ADR-16, reescrito** con solo lo que está en vigor:

    > ## ADR-16 · Se adapta el frontend a la revisión de Lorenzo: datos sin marca, crear = editar y mensajes unificados
    >
    > **Contexto**: En la revisión del 18 de diciembre, Lorenzo (profesor) criticó que los datos llevaran el verde de marca, la mezcla de cajas y lápiz, las cajas deshabilitadas, los errores en dos formas distintas, el fondo oscurecido y desenfocado de los diálogos, que «Nuevo» y «Editar» cambiaran de sitio los campos y que provincias y municipios solo se vieran en diálogos.
    > **Decisión**:
    > - Los datos no llevan marca: el texto de datos es `texto-1` (con el croma del tono 1 de `gris` en 0.012) y el nombre de una tabla, `c-enlace--dato`. El verde se queda en el menú y la acción.
    > - Los diálogos no oscurecen ni desenfocan: llevan borde fino y sombra, también los apilados: la cortina es transparente.
    > - Una caja es siempre algo que se puede escribir. Lo que no se puede cambiar es `hg-dato`, un texto. El nombre se edita en una caja, como el código, y el título es solo texto, sin lápiz, y dice qué es, no su nombre.
    > - Todo error y aviso de un formulario sale en `hg-mensajes` (`campo`, `mensaje`, `tipo`), dentro de `hg-formulario`. El `tipo` de la API se respeta cuando llegue; sin él es `error`.
    > - Crear y editar son el mismo diálogo. Lo que depende de que exista el registro está apagado hasta guardar. Sus botones, en el ADR-18.
    > - La provincia y el municipio son el mismo diálogo se abran desde su página o desde el de su padre: el padre es una lista, y desde el padre sale elegido. El backend no lo limita.
    > - `Territorios` es un grupo del menú con 3 listados independientes (Comunidades, Provincias y Municipios), cada uno con su URL. Las respuestas traen el padre entero (ADR-27 del backend), así que la tabla enseña su nombre sin pedirlo aparte, y ordena en el navegador (en los municipios, pendiente de la API). No hay buscador.
    > **Alternativas descartadas**: Todo con lápiz, porque no dice «aquí se puede escribir». Un `disabled` en el input, porque sigue pareciendo una caja. Un velo mínimo en los apilados, que se probó y se quitó. Ocultar el padre, porque Lorenzo dijo que se vea. `mat-table`, `MatSort` y `MatTableDataSource`, por el ADR-08 y porque con los municipios en el servidor solo verían 8 filas. Un diálogo de alta aparte, porque cambia los campos de sitio.
    > **Consecuencias**: Un registro recién creado deja el código opcional hasta que se vuelve a abrir. `AvisoService` queda sin uso en los formularios. El ADR-06 se matiza: hay páginas, pero son listados. El orden de los municipios y el `tipo` de los mensajes quedan pendientes de la API.

  - **ADR-18, nuevo**, al final del fichero:

    > ## ADR-18 · Al crear, el botón secundario del formulario es «Cancelar», y al editar, «Deshacer cambios»
    >
    > **Contexto**: En el alta del diálogo de edición la única salida que se veía era la ×: Escape y el clic fuera no se ven, y el botón secundario del alta solo vaciaba los campos. Al profesor no le gustan los caminos escondidos.
    > **Decisión**: Sin registro guardado, el botón secundario es «Cancelar»: siempre encendido, cierra por el mismo camino que la ×, Escape y el clic fuera, y pregunta si hay cambios. Con registro guardado es «Deshacer cambios»: apagado sin cambios, pregunta «¿Deshacer los cambios?» y vuelve a lo guardado sin cerrar. La etiqueta cambia sola al guardar en el alta. Las preguntas de descartar y de deshacer tienen «Seguir editando» como botón secundario. Las reglas están en [Componentes genéricos](componentes-genericos.md#formularios) y en [Arquitectura del frontend](architecture.md).
    > **Alternativas descartadas**: «Cancelar» siempre, porque se pierde deshacer sin cerrar. «Cancelar» y «Deshacer cambios» juntos al editar, porque son tres botones a la derecha y dos formas de no guardar. «Cancelar» sin preguntar, porque rompe la igualdad con la ×, Escape y el clic fuera. «Limpiar campos» en el alta, porque rara vez es lo que se quiere. «Restablecer», porque suena a volver a los valores por defecto, no a lo guardado. «Descartar cambios», porque «Descartar» es ya el botón de la pregunta de cerrar. «Cancelar» como botón de la pregunta de descartar, porque serían dos «Cancelar» seguidos con significados opuestos.
    > **Consecuencias**: En el alta no se vacía el formulario de golpe: para vaciar, se vacía cada campo, y para irse, «Cancelar». En el alta la fila queda «Cancelar» encendido y «Guardar» apagado, así que los dos botones de la derecha ya no se apagan siempre juntos sin cambios. «Deshacer cambios» es más largo que «Restablecer» y tiene que caber junto a «Borrar …» y «Guardar» en el diálogo de 480 px.

- **[Índice](/agents_wiki/index.md)**: actualizarlo si cambia la descripción de alguna página. Pasar el index check de `k-wiki`.
- **La guía de estilos pública** no es wiki: va en la tarea 6.

## Dudas pendientes

- **Si la fila no cabe en el diálogo de 480 px** (tarea 7), se decide entonces cómo arreglarlo. La solución que prefiere el usuario es ensanchar un poco el diálogo de edición (las opciones de los diálogos están en `MAT_DIALOG_DEFAULT_OPTIONS`, en `app/app.config.ts`, según `architecture.md` l.98). No se hace sin hablarlo.

## Descartado

- **«Cancelar» siempre, también al editar**: se pierde «Deshacer cambios», que vuelve a lo guardado sin cerrar.
- **«Cancelar» y «Deshacer cambios» juntos al editar**: tres botones a la derecha y dos formas de no guardar.
- **«Cancelar» sin preguntar**: rompe la igualdad con la ×, Escape y el clic fuera, que sí preguntan.
- **«Limpiar campos» en el alta**: rara vez es lo que se quiere; para eso se vacía el campo.
- **Mantener «Restablecer»**: suena a volver a los valores por defecto; «Deshacer cambios» dice lo que hace.
- **«Descartar cambios»**: «Descartar» ya es el botón de la pregunta de cerrar, que tiene otro efecto (cierra).
- **«Cancelar» en las preguntas de descartar y de deshacer**: dos «Cancelar» seguidos con significados opuestos.
- **Cambiar solo los textos sin renombrar el código**: el código diría «restablecer» y la pantalla, «Deshacer cambios».
- **Retirar el test del formulario nuevo que vuelve a vacío**: `hg-formulario` sigue sabiendo hacerlo y merece su test.
- **Recoger la decisión dentro del ADR-16**: ya es muy largo y mezcla muchas cosas.

## Fuera de alcance

- El backend y la API.
- Los tests E2E.
- El móvil: de momento la aplicación es solo para PC.
- La pregunta de borrar, salvo igualar su texto en la guía de estilos.
- El texto de la cabecera del diálogo y el resto de la revisión de Lorenzo.
- Que el código siga opcional tras crear hasta volver a abrir el diálogo, y borrar `AvisoService` (código muerto).
- La discrepancia de las tareas del issue 18 con el código (`BaseCrud<T, TRequest>`, `ProvinciaRequest` y `MunicipioRequest`).
