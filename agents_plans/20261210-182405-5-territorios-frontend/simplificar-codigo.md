---
description: Simplificar el código del frontend (issue 5) al nivel de los apuntes de Salva, con Angular Material solo para los diálogos y sin cambiar las pantallas ni las carpetas.
sources:
  - resource: rediseno-dialogos.md
---

# Territorios 6 · Simplificar el código

Reescribir por dentro lo que es más difícil que el código de clase, para que el usuario pueda entenderlo y defenderlo. Las pantallas hacen lo mismo y la arquitectura no cambia.

## Intención

El usuario es estudiante de DAW y tiene que **defender y exponer** este proyecto. Parte del código usa técnicas que no ha visto en clase, así que no podría explicarlas. La referencia de nivel son los apuntes y proyectos de su profesor Salva.

Al acabar:

- Donde Salva hace lo mismo de una forma más sencilla, el código la usa.
- Lo que no tiene equivalente y hace falta se queda, lo más claro posible y con su explicación preparada.
- El usuario ve en pantalla lo mismo que antes.

Si algo no sale como está previsto, manda esa idea: **entre dos formas que funcionan, la que el usuario pueda explicar**. No se añade nada que no esté aquí.

## Contexto

`A` es `frontend/src/app`.

### La referencia

Está en `C:\Users\ferna\Desktop\FP DAW\2o curso\Salva`, y **solo se lee**. La más parecida es `a00_app2DAW-main`:

| Técnica | Ejemplo de Salva, en `a00_app2DAW-main/src/app` |
|---------|--------------------------------------------------|
| `effect` con `subscribe` y `onCleanup`, `toSignal(valueChanges)`, `viewChild` | `features/products/product-edit/product-edit.ts` |
| `HttpClient` con `pipe(map())` | `core/services/products-api.service.ts` |
| `httpResource` | `core/services/customers-api.service.ts` |
| Validador que devuelve una función | `core/validators/image-path-validator.ts` |
| Preguntar si hay cambios sin guardar | `core/guards/unsaved-changes-guard.ts` |

- **No aparecen en su código:** `forkJoin`, `of`, `firstValueFrom`, `async/await`, `rxResource`, `linkedSignal` (está en la carpeta «No lo veremos» del temario), `createComponent`, `InjectionToken`, `ngDoCheck`, `keyof` ni `as const`.
- **Otros apuntes:** la clase del 4 de diciembre (`C:\Users\ferna\Desktop\prueba_fabrica\20261204_Modales_Arquitectura_Angular_Noota.md`) enseña los diálogos con un servicio por diálogo que llama a `MatDialog.open()`. La del 14 de diciembre (`C:\Users\ferna\Desktop\20261214_Servicio_CRUD_Generico_Angular_Noota.md`), la clase base `BaseCrud<T>`.

### Lo que ya está al nivel y no se toca

`BaseCrud` como clase base, `model()` (está en el temario, en «Signals 5 Two-way»), `codigoConPrefijo` (tiene la misma forma que `imagePathValidator`), `httpResource`, `FormRecord`, los huecos de `hg-formulario`, y las funciones `guardar`, `borrar` y `confirmacionBorrado` que cada diálogo pasa a `hg-dialogo-edicion`.

### Lo que hay que saber de los diálogos

- Hoy los abre `A/shared/ui/dialogos/dialogos-service.ts`, que crea un `<dialog>` nativo a mano, con `dialogo-ref.ts`. Antes se usaba Material: el commit `ea7e1a8` enseña el cambio al revés, y sirve de guía.
- Abren diálogos seis servicios: `AvisoService`, `ConfirmacionService`, `FormularioDialogoService`, `ComunidadDialogoService`, `ProvinciaDialogoService` y `MunicipioDialogoService`. Usan `DialogoRef` o `DATOS_DIALOGO` los componentes de esos diálogos, `hg-dialogo`, `hg-formulario` y `hg-dialogo-edicion`.
- **Lo que hay que conservar:** 480 px de ancho, o 640 px en comunidad y provincia, con un máximo de 90vw; el aspecto de `c-ventana`; la cortina solo en el primer diálogo; el foco en la ventana al abrir y de vuelta donde estaba al cerrar; el `role="alertdialog"` de la confirmación, y que se abran sin animación.
- `@angular/material` y `@angular/cdk` 22.3.3 admiten Angular 22. `MatDialogRef` tiene `disableClose`, `backdropClick()`, `keydownEvents()`, `close()` y `afterClosed()`, que devuelve un `Observable`.
- `ng build` avisa si el arranque pasa de 500 kB. Los territorios se cargan aparte, así que Material no debería entrar en el arranque.

## Tareas

Se hacen en `frontend/`. Cada una deja `ng build` y `ng test --watch=false` en verde. Los fragmentos son orientativos: mandan el comportamiento y la sencillez. Un test solo cambia si prueba una forma interna que desaparece, nunca para tapar un fallo.

- [✅] **1. API y campos.**
  - `A/api/base-crud.ts`: en `leer()`, un `if` con `return` en vez del ternario. `http` pasa a `protected`.
  - `municipio-api.ts`: usa el `http` heredado y deja de inyectar otro `HttpClient`.
  - `campos-territorio.ts`, `campoCodigo`: las validaciones se guardan en una variable y la del prefijo se añade con un `if`, en vez de `...(prefijo ? [...] : [])`. El patrón de dígitos va como texto, sin `new RegExp`; Angular ya le pone el principio y el final.
  - Hecho: no hay dos `HttpClient` en `MunicipioApi`, y un código con más o menos dígitos sigue dando error.
- [✅] **2. Tipos de los iconos y de la tabla.**
  - `icono.ts`: `NombreIcono` es una unión de textos (`'menu' | 'mapa' | ...`) y `TRAZOS` un `Record<NombreIcono, string>`. Desaparecen `as const` y `keyof typeof`.
  - `tabla.ts`: `keyof T` en vez de `keyof T & string`, en `campo` y en `campoEnlace`.
  - Hecho: `ng build` pasa, y un nombre de icono o de columna que no existe da error al compilar. Se prueba y se deshace.
- [✅] **3. `hg-boton` lee sus clases una vez.** En `boton.ts`, `ngOnInit` en vez de `ngDoCheck`, escrito en pasos: coger las clases del `<hg-boton>`, quedarse con las que empiezan por `c-boton` y ponérselas al `<button>`. Sigue siendo un botón propio con BEM: **nunca el de Material**.
  - Se borra el test «sigue una clase que cambia en hg-boton». Ninguna pantalla cambia esas clases después de crear el botón.
  - Hecho: los demás tests del botón pasan sin cambios.
- [✅] **4. `hg-formulario` más claro.**
  - Se quita `desactivado` de `CampoFormulario`, que no usa nadie.
  - Sin campos desactivados, `valores` puede ser `toSignal(this.formulario.valueChanges, ...)`, como en `product-edit.ts`, sin `pipe(map())`.
  - `mensaje()` se escribe en pasos con nombre: si el campo no tiene errores, vacío; si no se ha tocado ni se ha intentado guardar, vacío; si no, el texto del primer error.
  - Hecho: los tests de `formulario.spec.ts` pasan sin cambios.
- [✅] **5. El título editable, sin `linkedSignal`.** En `dialogo-edicion`, la plantilla usa `[titulo]="titulo()"` y `(tituloChange)`, que llama a un método que escribe el valor en el campo con `enTitulo` por medio de `poner()`. Desaparecen `nombreEscrito` y el `effect`.
  - Hecho: escribir en el título enciende «Guardar»; vaciarlo e intentar guardar enseña el error del nombre; al guardar, el título enseña lo guardado. Un test comprueba el primer caso.
- [✅] **6. El total del paginador, sin `linkedSignal`.** En `provincia-dialogo.ts`, `total` es `signal(0)`. El `effect` que ya existe, cuando hay datos, guarda el total y, si la página ha llegado vacía y no es la primera, resta uno a `pagina`. Mientras carga otra página no hay datos, nadie toca `total` y conserva el valor anterior. Lleva un comentario que lo dice.
  - Hecho: los tests de `provincia-dialogo.spec.ts` pasan sin cambios, y uno nuevo comprueba que el total no baja a 0 mientras carga otra página.
- [✅] **7. Los municipios de una comunidad, con `effect` y `subscribe`.** En `comunidad-dialogo.ts` desaparecen `rxResource`, `forkJoin`, `of` y `reduce`:

  ```ts
  effect((onCleanup) => {
    this.totalMunicipios.set(0);
    if (!this.provincias.hasValue()) {
      return;
    }
    const peticiones = this.provincias.value().map((provincia) =>
      this.municipioApi.contarDeProvincia(provincia.codigo).subscribe({
        next: (total) => this.totalMunicipios.update((suma) => suma + total),
        error: () => undefined, // si una falla, queda la suma de las demás
      }),
    );
    // Si llega otra lista de provincias, se cancelan las peticiones anteriores
    onCleanup(() => peticiones.forEach((peticion) => peticion.unsubscribe()));
  });
  ```

  - Mientras no hay provincias, el dato sale vacío, como ahora. Después, el campo sigue vacío hasta que llegan todas las respuestas, y entonces sale el total.
  - Hecho: los tests de `comunidad-dialogo.spec.ts` pasan sin cambios, y al recargar las provincias no se suman respuestas antiguas.
- [✅] **8. Los diálogos, con `MatDialog`.**
  - Instalar `@angular/material` y `@angular/cdk` con `npm install`, no con `ng add`, para que no cambie los estilos.
  - Los seis servicios llaman a `this.dialog.open(Componente, { data, ... }).afterClosed()`, sin `from()`. Sus métodos devuelven lo mismo que ahora, y quien los llama no cambia.
  - Los componentes usan `MAT_DIALOG_DATA` y `MatDialogRef`. Se borran `dialogos-service.ts`, `dialogos-service.spec.ts` y `dialogo-ref.ts`.
  - Las opciones comunes (480 px, 90vw, foco en la ventana, sin animación y clase de los estilos) se escriben una sola vez, con `MAT_DIALOG_DEFAULT_OPTIONS`. Comunidad y provincia solo añaden 640 px, y la confirmación, su `role`.
  - La × de `hg-dialogo` emite un `output` llamado `cerrar`. Aviso, confirmación y alta cierran. El de edición pregunta.
  - `hg-dialogo-edicion` pone `disableClose` a `true` y llama a un solo método desde la ×, `backdropClick()` y la tecla Escape de `keydownEvents()`: sin cambios, cierra; con cambios, pregunta con `descartarCambios()` y cierra si se confirma. Cerrar desde el código, como tras borrar, no pregunta.
  - De Material solo se usa el diálogo: ni botones, ni tablas, ni campos, ni `mat-dialog-title`, `mat-dialog-content` o `mat-dialog-actions`. El contenido sigue con `hg-dialogo` y BEM.
  - Tests: los que simulaban `DialogoRef` simulan `MatDialogRef`. En `dialogo-edicion.spec.ts` se prueba que la ×, el clic fuera y Escape cierran sin cambios y preguntan con cambios, y que cancelar la pregunta deja el diálogo abierto.
  - Hecho: `grep` no encuentra en `src` `DialogosService`, `DialogoRef` (salvo `MatDialogRef`), `DATOS_DIALOGO`, `createComponent(` fuera de los tests, `firstValueFrom` ni `linkedSignal`. Si `ng build` avisa del límite de 500 kB, **se para y se pregunta al usuario**; no se sube el límite.
- [✅] **9. El aspecto de los diálogos, igual que ahora.** Antes de escribir estilos, cargar el skill `sass-tokens-componentes`.
  - Fondo, texto, bordes, sombra, relleno y cortina salen de las variables `--hg-*`, como en `_ventana.scss`. Se adapta solo el diálogo, sin instalar un tema de Material para toda la aplicación.
  - Solo el primer diálogo oscurece y desenfoca el fondo. Se borra lo que quede sin uso en `_ventana.scss`.
  - **El scroll no pasa a la pantalla de atrás.** Al llegar al final de lo que se desplaza dentro de un diálogo, la página de detrás no se mueve. De forma sencilla: `overscroll-behavior: contain` en el elemento del diálogo que tiene el scroll, y se deja el `scrollStrategy` por defecto de `MatDialog`, que ya bloquea el scroll de la página. No se escribe nada más.
  - Hecho: capturas de antes y después de la confirmación, el alta, una comunidad y tres diálogos apilados, en escritorio y en ancho de móvil, sin diferencias de diseño. Las de antes se sacan con el código del último commit anterior a la tarea 8.
- [✅] **9b. El icono, con etiqueta propia.** Decidido por el usuario durante la aplicación: el selector `svg[hgIcono]` no se ha visto en clase.
  - `icono.ts`: el selector pasa a ser `hg-icono`, con una entrada `nombre` (`NombreIcono`) y el `<svg>` dentro de su plantilla (con su `viewBox`, `fill`, `stroke` y `aria-hidden`). Se quitan del `host` los atributos del `<svg>`.
  - Los cinco usos, en tres plantillas (`menu-lateral.html`, `dialogo.html` y `paginador.html`), pasan de `<svg class="c-icono" hgIcono="close">` a `<hg-icono class="c-icono" nombre="close" />`.
  - El tamaño sigue saliendo de `.c-icono`: `hg-icono` es `inline-flex` y el `<svg>` ocupa todo el elemento. El color sigue siendo `currentColor`.
  - Se borran los trazos `menu` y `delete`, que no usa nadie, y `NombreIcono` los pierde.
  - Hecho: `ng build` y `ng test --watch=false` en verde, un nombre de icono que no existe da error al compilar, y las capturas del diálogo (× y lápiz del título), el paginador y el menú lateral no tienen diferencias de diseño con las de la tarea 9.
- [✅] **10. Métodos densos de los diálogos.**
  - `dialogo-edicion.ts`: el borrado se separa en dos métodos, uno pide la confirmación y otro borra, para no tener un `subscribe` dentro de otro en el mismo método. Donde se llama a `this.borrar()()` o `this.guardar()(valores)`, primero se guarda la función en una variable con nombre.
  - Diálogos de comunidad, provincia y municipio: los ternarios con `hasValue()` de `datos`, de la lista de comunidades y de la petición de la comunidad pasan a métodos privados con nombre, con `if` y `return`.
  - Comentarios cortos, solo donde el porqué no se ve en el código.
  - Hecho: no quedan ternarios de varias líneas en esos ficheros, y los tests pasan sin cambios.
- [✅] **10b. Sin ternarios en `formulario.html`.** Decidido por el usuario durante la aplicación.
  - `formulario.ts`: dos métodos con `if` y `return`: `idError(campo)` devuelve `undefined` si el campo no tiene error y el id del mensaje si lo tiene, y `columnasDe(campo)` devuelve `undefined` si el campo no ocupa varias columnas y `span N` si las ocupa.
  - `formulario.html`: `[attr.aria-invalid]="!!error"`, `[attr.aria-describedby]="idError(campo)"` y `[style.grid-column]="columnasDe(campo)"`. Al principio de cada campo, `@let error = mensaje(campo);`, y se usa `error` en lugar de llamar a `mensaje(campo)` varias veces.
  - Hecho: no quedan `?` ni `:` de ternario en `formulario.html`, los tests de `formulario.spec.ts` pasan sin cambios y las capturas del alta y de la edición salen iguales (el `aria-invalid` es lo único que puede cambiar, de ausente a `false`).
- [✅] **10c. La colocación, con layout, en el formulario y los diálogos.** Decidido por el usuario durante la aplicación, siguiendo los apuntes de Lorenzo (`C:\Users\ferna\Desktop\FP DAW\2o curso\Lorenzo\Diseño de Interfaces Web\20261020 - layouts`, solo lectura): hay dos clases de bloques. Los **layouts** (`l-*`, en `s05_layouts`) solo colocan y no tienen estética; los **componentes** (`c-*`) solo se ven y **no colocan nada**, ni sus propios elementos BEM ni otros bloques. Se carga antes el skill `sass-tokens-componentes`.
  - Se mira en `s04_components` lo que coloca (`display: flex` o `grid`, `justify-content`, `align-items`, `gap`, `order`, `grid-*`, márgenes `auto`...) en `c-form`, `c-dialogo` y `c-ventana`, y se pasa a clases `l-*` escritas en el HTML (`l-extremo` y sus áreas, `l-flex`, `l-columns`...), con los hijos dentro de las áreas del layout, como en el ejemplo `l-extremo__izquierda` / `l-extremo__derecha` de Lorenzo. Si falta una disposición, se añade a `s05_layouts`, nunca al componente.
  - En particular desaparecen `c-form__accion-izquierda` (el botón «Borrar» de `dialogo-edicion.html`) y `c-form__acciones`, y los elementos `c-form__campos`, `c-form__campo` y `c-dialogo__*` dejan solo su aspecto (colores, tipografía, bordes, relleno visual).
  - Hecho: capturas de antes y después de edición (con y sin «Borrar»), alta, comunidad, provincia, municipio y tres diálogos apilados, en escritorio y en móvil, sin diferencias de diseño (0 píxeles); en `_form.scss`, `_dialogo.scss` y `_ventana.scss` ya no queda ninguna regla que coloque.
- [✅] **10d. La colocación, con layout, en el resto de componentes.** Lo mismo que la 10c en `c-cabecera`, `c-menu`, `c-paginador`, `c-tabla`, `c-boton`, `c-input` y los demás de `s04_components`, y en las plantillas que los usan (`app`, `menu-lateral`, `cabecera`, `paginador`, `tabla`, las páginas de territorios). Un `c-*` que necesita ser una fila o una rejilla para verse bien por dentro (por ejemplo, un botón con icono y texto) se trata caso a caso: si lo que hace es colocar hijos, pasa a un `l-*` en el HTML; si es parte de su aspecto y no tiene sentido sin ello, se deja y se explica en un comentario corto. Las capas `s05_layouts` no llevan colores, bordes ni fuentes.
  - Hecho: `grep` de `display: flex|grid`, `justify-content`, `align-items`, `gap` y `margin-*: auto` en `s04_components` solo encuentra lo explicado en un comentario, y capturas de antes y después de la cabecera, el menú lateral (abierto y cerrado), el listado de comunidades con tabla y paginador y los diálogos, en escritorio y en móvil, sin diferencias de diseño.
- [✅] **11. Comprobar que todo funciona**, con `npm run api` y `npm start`:
  1. `ng build`, sin errores ni avisos, y `ng test --watch=false`, en verde.
  2. Comunitat Valenciana → Valencia/València → página 13 → València: tres diálogos apilados, que se cierran de uno en uno. Al cambiar de página, el total no parpadea.
  3. Los municipios de Castilla y León, la comunidad con más provincias, acaban en el total correcto.
  4. Con cambios, la ×, el clic fuera y Escape (también dos veces seguidas) preguntan una sola vez. Sin cambios, cierran.
  5. El foco queda en el diálogo al abrir y vuelve a la fila al cerrar. Todo se puede hacer con el teclado.
  6. Se crean, editan y borran una comunidad, una provincia y un municipio. Borrar Aragón muestra el aviso con su motivo.
  7. Pulsar una etiqueta lleva al campo del diálogo de encima.
  8. En ancho de móvil los diálogos caben y se puede bajar por ellos. Al llegar al tope del scroll de un diálogo, la pantalla de atrás no se mueve (con la rueda y con el dedo).
  9. Con json-server parado, cada tabla dice que no se ha podido cargar.
  10. La consola no tiene errores nuevos. Se paran los servidores arrancados y `db.json` queda como estaba.
- [✅] **12. Actualizar las preguntas de defensa**, en [preguntas-defensa.md](preguntas/preguntas-defensa.md), con su mismo estilo.
  - Corregir lo que cambia: cómo se abre y se cierra un diálogo, `linkedSignal`, el título editable, `ngDoCheck` y el total de municipios.
  - Añadir las que faltan sobre lo difícil que se queda: `MatDialog`, `MAT_DIALOG_DATA` y `afterClosed()`, los genéricos de `BaseCrud<T>` y `hg-tabla`, `FormRecord`, `toSignal`, el `effect` con `onCleanup`, y las funciones que se pasan como entradas. En cada una, en qué se parece a lo de Salva.
  - Incluir estas tres: por qué Material solo en los diálogos, por qué el botón no es de Material, y por qué un `effect` para el total si Angular prefiere `linkedSignal`.
  - Hecho: ninguna respuesta nombra código que ya no existe.
- [✅] **13. Añadir este plan al issue #5 de GitHub**, con el skill `do-git`: un punto más en su lista, «`simplificar-codigo.md`: código más sencillo, al nivel de clase, y Angular Material solo para los diálogos», y el número de planes corregido. El resto del texto no cambia y el issue sigue abierto.
  - Hecho: `gh issue view 5` lo enseña.

Al acabar, **se para**: se explica al usuario, con palabras sencillas, qué ha cambiado, por qué y qué le pueden preguntar.

## Decisiones

Tomadas por el usuario.

- **Solo el frontend, TypeScript y HTML:** es donde está casi todo el código y lo único comparable con los apuntes de Salva.
- **La arquitectura se queda:** se cambian métodos y código, no carpetas ni capas. Desaparece la base propia de los diálogos, que sustituye Material.
- **Lo difícil sin equivalente se mantiene y se explica.**
- **Angular Material solo para los diálogos**, con las reglas y el diseño de ahora: es lo más sencillo y lo que se enseña en clase. Candidata a ADR, en `agents_wiki/frontend/ADR.md`.
- **Tabla, formulario, paginador, botones e iconos siguen siendo propios. El botón, siempre con BEM y nunca de Material:** lo complicaría todo mucho. Va en el mismo ADR.
- **Un calendario o un buscador con sugerencias** son los casos en los que se volvería a pensar en Material. Va en el mismo ADR.
- **`linkedSignal` fuera:** Salva no lo da, y un `signal` también conserva su valor hasta el siguiente `set`. Reescribe ADR-04.
- **Municipios con `effect` y `subscribe`:** se acepta que el número suba mientras llegan las respuestas; son 9 peticiones como mucho.
- **`hg-boton` lee sus clases en `ngOnInit`:** se pierde cambiarlas después, que no se usa. Reescribe ADR-07.
- **La × avisa con un `output`:** quien usa `hg-dialogo` decide si cierra o pregunta.
- **Cerrar con cambios, con un `if` y `subscribe`:** se lee en orden, sin promesas.
- **La colocación va siempre en el layout, en todo el proyecto:** ningún `c-*` coloca elementos, ni sus propios elementos BEM ni otros bloques; se escribe con las clases `l-*` en el HTML, y un layout no lleva estética. Es el criterio de los apuntes de Lorenzo. Va en ADR-09.
- **El icono con etiqueta propia y el formulario sin ternarios** (tareas 9b y 10b): salen de la revisión del usuario al aplicar el plan.
- **Entran los cambios pequeños:** ternarios y métodos densos, tipos, `campoCodigo`, `HttpClient` y opciones sin uso.
- **Un solo plan, con las tareas seguidas.**
- **Se actualizan las preguntas de defensa y el issue #5.**

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Decisiones del frontend](/agents_wiki/frontend/ADR.md):** se reescriben ADR-04 y ADR-07, y se añaden ADR-08 y ADR-09.
  > ## ADR-04 · El total de un listado por páginas se guarda en una señal
  >
  > **Contexto**: El `httpResource` no tiene valor mientras carga otra página, y el paginador necesita el total.
  > **Decisión**: El total es un `signal` que un `effect` actualiza solo cuando hay datos, según [Arquitectura del frontend](architecture.md#listados-por-páginas). Mientras carga, conserva el anterior.
  > **Alternativas descartadas**: Un `linkedSignal`, que es lo que aconseja Angular para copiar estado, porque no se da en clase y es más difícil de defender. Un `computed`, porque no recuerda su valor anterior y el total bajaría a 0 en cada cambio de página.
  > **Consecuencias**: El paginador no parpadea al cambiar de página. El mismo `effect` vuelve a la página anterior si la actual llega vacía.

  > ## ADR-07 · El botón es el componente `hg-boton` y su aspecto va en clases BEM
  >
  > **Contexto**: El SCSS ya define el botón con el bloque `c-boton` y sus modificadores. Un componente con entradas de aspecto (`destacado`, `peligroso`) obligaba a traducirlas a esas clases y cada variante nueva pedía una entrada nueva.
  > **Decisión**: El botón es `<hg-boton>` y quien lo usa escribe en él las clases BEM, según [Componentes genéricos](componentes-genericos.md#botones). El componente pone `c-boton`, copia al `<button>` de dentro las clases `c-boton*` al crearse y se encarga del `type="button"` por defecto, el `disabled` y la etiqueta de los botones de solo icono. No tiene entradas de aspecto.
  > **Alternativas descartadas**: El botón de Angular Material, porque adaptar su aspecto al del proyecto complica mucho el código. Entradas de aspecto en el componente, porque duplican lo que ya dice el SCSS. Un `<button>` suelto con las clases en cada plantilla, porque cada uso repite `c-boton` y `type="button"` y olvidarlo dentro de un `<form>` lo convierte en botón de envío. Un selector de atributo `button[hgBoton]`, porque no se ha visto en clase y es más difícil de defender. Revisar las clases en cada ciclo con `ngDoCheck`, porque ninguna pantalla las cambia después de crear el botón.
  > **Consecuencias**: El HTML y el SCSS usan los mismos nombres. Las clases de colocación (`l-*`) se quedan en `<hg-boton>` y las `c-boton*` pasan al `<button>`. Una clase `c-boton*` que cambia después, por ejemplo con `[class.x]`, no llega al `<button>`.

  > ## ADR-08 · Angular Material solo se usa para los diálogos
  >
  > **Contexto**: Una ventana modal es difícil de hacer bien: el foco, Escape, apilar varias y crear el componente de dentro. Hacerla a mano con un `<dialog>` nativo eran unas 130 líneas que no se han visto en clase. En clase se enseña `MatDialog`.
  > **Decisión**: Los diálogos se abren con `MatDialog` desde el servicio de cada uno, según [Arquitectura del frontend](architecture.md#diálogos). El contenido y el aspecto son propios, con `hg-dialogo`, BEM y las variables `--hg-*`. Las tablas, los formularios, el paginador, los botones y los iconos no usan Material.
  > **Alternativas descartadas**: El `<dialog>` nativo creado a mano, porque es el código más difícil del proyecto. Una lista de diálogos en un `signal` pintada con `ngComponentOutlet`, porque es más código propio y tampoco se ha visto en clase. Material en toda la aplicación, porque sus tablas, campos y botones son más difíciles de explicar que el HTML propio y hay que adaptar su aspecto.
  > **Consecuencias**: El proyecto depende de `@angular/material` y `@angular/cdk`, que se actualizan con Angular. El aspecto de Material se adapta en un solo sitio. Si hace falta un calendario o un buscador con sugerencias, se vuelve a valorar usar Material para esa pieza.

  > ## ADR-09 · La disposición de los elementos va siempre en las clases de layout
  >
  > **Contexto**: Hay dos clases de bloques: los layouts (`l-*`) colocan y los componentes (`c-*`) se ven. Colocar elementos con reglas dentro de un componente, como una clase `c-form__accion-izquierda` puesta en un botón, mezcla las dos cosas y repite lo que ya hacen las clases `l-*`.
  > **Decisión**: Los elementos se colocan (en fila, en columna, a un extremo, con huecos) con las clases `l-*` de la capa de layouts (`l-flex`, `l-columns`, `l-extremo`...), escritas en el HTML. Un `c-*` no coloca a sus hijos ni a otros bloques. Si falta una disposición, se añade al layout, no al componente.
  > **Alternativas descartadas**: Elementos del componente que colocan (`c-form__accion-izquierda`), porque ponen una clase de un bloque en un elemento de otro. Un `display: flex` dentro de cada componente que necesite fila, porque se repite en cada uno.
  > **Consecuencias**: El HTML dice cómo se coloca cada cosa y el SCSS de los componentes solo dice cómo se ve. Cambiar una disposición no obliga a tocar el SCSS del componente.

- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** «Diálogos» y «Cerrar con cambios sin guardar» (`MatDialog` en lugar de `DialogosService`, `DialogoRef` y el `<dialog>` nativo, y la × con `output`), y «Listados por páginas» (el total en un `signal`).
- **[Componentes genéricos](/agents_wiki/frontend/componentes-genericos.md):** cómo se cierra un diálogo desde un botón, el aviso `cerrar` de `hg-dialogo`, el título editable y cuándo lee sus clases `hg-boton`.
- **[Tecnología del frontend](/agents_wiki/frontend/technology.md):** Angular Material y su CDK, solo para los diálogos.
- **[Índice](/agents_wiki/index.md):** las líneas de las páginas cuya descripción cambie.

## Dudas pendientes

Ninguna.

## Discrepancias con los planes anteriores

- **[rediseno-dialogos.md](rediseno-dialogos.md):** dice que el frontend no usa Material ni CDK, abre los diálogos con `DialogosService`, pone la comprobación de cierre en `DialogoRef` (tarea 4) y guarda el total en un `linkedSignal` (tarea 8). Cambia cómo se hace, no lo que ve el usuario. Su tarea 10 quitaba `hg-boton`; después se recuperó (ADR-07) y aquí se mantiene.
- **[comunidades-piezas.md](comunidades-piezas.md):** usa diálogos nativos con `DATOS_DIALOGO` y `DialogoRef`. Ahora son de Material.

## Descartado

- **Partir `DialogosService` en métodos con nombre:** lo ordena, pero hay que seguir explicando `createComponent`, `attachView` y el resto.
- **Los diálogos abiertos en un `signal`, pintados con `@for` y `ngComponentOutlet`:** sencillo, pero con Material hay todavía menos código propio.
- **Un `Subject` en `DialogoRef`:** con `afterClosed()` no hace falta.
- **Material en la tabla, el formulario, el paginador, los iconos o el botón:** más que explicar y que adaptar que el código de ahora.
- **Mantener `forkJoin` o quitar el número de municipios:** lo primero no se ha dado; lo segundo pierde información.
- **Que la × cierre siempre:** se perderían cambios sin preguntar.
- **Una guía aparte que compare cada pieza con la de Salva:** basta con las preguntas de defensa.

## Fuera de alcance

- El backend.
- Cambiar las carpetas, las pantallas o los textos, o el aspecto de los estilos. Solo se mueve a `l-*` la colocación (tareas 10c y 10d), sin que se vea ninguna diferencia.
- Un calendario o un buscador con sugerencias.
- Los tests E2E, que van en otro issue.
- Cerrar el issue, hacer commits y regenerar el resumen HTML: se hace cuando lo pida el usuario.
