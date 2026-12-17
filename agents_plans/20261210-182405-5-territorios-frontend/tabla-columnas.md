---
description: Escribir las columnas de hg-tabla en el HTML con hg-columna y pasar la carga y el error a la tabla, en comunidades, provincias y municipios (issue 5).
sources:
  - resource: simplificar-codigo.md
---

# Territorios 7 · Las columnas de la tabla, en el HTML

Cambiar la forma de usar `hg-tabla`: las columnas se escriben en el HTML con `<hg-columna>`, la tabla recibe el recurso entero y ella misma muestra la carga y el error. Se aplica a comunidades, provincias y municipios.

## Intención

El profesor ha revisado el listado de comunidades y ha propuesto otra estructura. Hoy cada pantalla mezcla en el HTML lo que se ve con lógica de TypeScript (`@if`, `hasValue()`, `value()`, `error()`), y las columnas están en otro fichero. Es difícil de explicar y de defender.

Su idea es que el código sea sencillo, «para que en un año, cuando lo leas, entiendas lo que es». De ahí sale la regla que manda en este plan: **el HTML dice qué se ve y el `.ts`, cómo se consigue**.

Al acabar:

- Las tres tablas se escriben igual: quien entiende una, entiende las tres.
- El HTML que usa la tabla no tiene lógica de carga.
- Lo difícil está en un solo sitio, `tabla.ts`, en métodos pequeños con nombre.

Si algo no sale como está previsto, entre dos formas que funcionan se elige la que el usuario pueda explicar. No se trata de mover la complicación de sitio: `tabla.html` también se tiene que entender al leerlo.

## Contexto

`A` es `frontend/src/app`.

- **La tabla** está en `A/shared/ui/componentes/tabla/` (`tabla.ts`, `tabla.html`, `tabla.spec.ts`). Recibe `columnas`, `filas` (una lista) y `campoEnlace`, y avisa con `enlace`. Su estilo es global, `_c-tabla.scss`.
- **Se usa en tres sitios**, todos en `A/features/territorio/`:

  | Sitio | Recurso | Cómo está hoy |
  |-------|---------|---------------|
  | `paginas/comunidad-listado/` | `comunidades`, una lista | `@if` con datos, error y «Cargando…» |
  | `dialogos/comunidad/` | `provincias`, una lista | `@if` del error; las filas salen del método `filas()`, que también usa el título de la lista |
  | `dialogos/provincia/` | `municipios`, un `Pagina<Municipio>` (`{ content, page }`) | `@if` del error; las filas son una señal que guarda un `effect` |

- **`comunidad-listado.html` tiene cambios sin comitear**: el bloque antiguo y el del profesor, uno detrás de otro, con comentarios. Con los dos a la vez no compila, porque `hg-columna` no existe.
- **Recursos:** todos son `httpResource`. Con `reload()` conservan su valor mientras llega el nuevo. Al cambiar de página, en cambio, se quedan sin valor, y por eso hay que recordar las filas (ADR-04).
- `shared/ui` solo puede importar de `shared/ui`: la tabla no puede usar el tipo `Pagina<T>` de `api/`.
- `hg-columna` es el primer uso de `contentChildren` en el proyecto.
- **Tests afectados:** `tabla.spec.ts` usa `columnas` y `campoEnlace`; `comunidad-listado.spec.ts` lee `component.columnas`. En `provincia-dialogo.spec.ts`, «al cambiar de página la tabla sigue en pantalla con las filas anteriores hasta que llegan las nuevas» protege lo que no se puede romper.
- Un `.spec.ts` no espera a `fixture.whenStable()` con una petición de `httpResource` pendiente.

## Cómo queda

```html
<hg-tabla [filas]="comunidades" (enlace)="abrirComunidad($event)">
  <hg-columna campo="codigo" titulo="Código" tipo="texto" />
  <hg-columna campo="nombre" titulo="Comunidad" tipo="texto" click="true" />
</hg-tabla>
```

Provincias y municipios son iguales, con `[filas]="provincias"` y el título «Provincia», y con `[filas]="municipios"` y el título «Municipio».

`tabla.html` pregunta con nombres claros:

```html
@if (hayError()) {
  <p>No se han podido cargar los datos</p>
} @else if (cargando()) {
  <p>Cargando…</p>
} @else {
  <table class="c-tabla">…</table>
}
```

## Tareas

Se hacen en `frontend/`. Los fragmentos son orientativos: mandan el comportamiento y la sencillez. Antes de escribir código con `contentChildren`, `booleanAttribute` o `Resource`, se consulta la documentación actual de Angular. Las tareas 1 y 2 añaden y cambian piezas; el build vuelve a verde al acabar la 3.

- [✅] **1. Crear `hg-columna`**, en `A/shared/ui/componentes/columna/columna.ts` con su `columna.spec.ts`.
  - Clase `Columna`, selector `hg-columna` y plantilla vacía: no dibuja nada, solo guarda cómo es una columna para que la lea `hg-tabla`. Lo dice un comentario corto.
  - Entradas: `campo` y `titulo`, textos obligatorios; `tipo`, de tipo `TipoColumna`, que hoy solo admite `'texto'` y es su valor por defecto; y `click`, `false` por defecto, con `booleanAttribute` para admitir `click="true"`.
  - Un comentario dice que `tipo` es para pintar de otra forma una fecha o un precio cuando haga falta, y otro que `click` marca la columna cuyo texto es un botón, aunque pulsar en cualquier parte de la fila también avisa.
  - Hecho: un test comprueba que `click="true"` llega como `true` y que sin él es `false`.
- [✅] **2. Cambiar `hg-tabla`.**
  - `tabla.ts`: desaparecen `columnas` como entrada, `campoEnlace` y `ColumnaTabla`. Las columnas se leen con `contentChildren(Columna)`.
  - `filas` recibe el recurso entero, de una lista o de una página. El tipo de la página se declara en `tabla.ts` solo con lo que usa, `{ content: T[] }`.
  - Un `effect` guarda en un `signal` las últimas filas cuando el recurso tiene datos. Mientras llega otra página nadie lo toca y se siguen viendo las anteriores. Un comentario lo dice (ADR-04).
  - Métodos con nombre, con `if` y `return` y sin ternarios: `hayError()`, `cargando()` (todavía no ha llegado ningún dato), `leerFilas()` (la lista, o el `content` si es una página) y `valor(fila, columna)`, el texto de una celda.
  - `tabla.html`: como en «Cómo queda». La tabla por dentro no cambia: toda la fila avisa con `enlace` una sola vez y la columna con `click` es el botón `c-enlace`.
  - `tabla.spec.ts`: se reescribe con un componente de prueba que escribe la tabla y sus columnas en su HTML. Conserva los casos de ahora (títulos, sin «Acciones», pulsar la fila y pulsar el botón avisan una vez) y añade: «Cargando…», el error, las filas de una página, y que las filas anteriores siguen mientras carga otra.
  - Hecho: en `tabla.html` no hay `hasValue()`, `.value()`, `.error()` ni ternarios, y cada método de `tabla.ts` se puede explicar en una frase.
- [✅] **3. Usarla en comunidades, provincias y municipios.**
  - Los tres HTML quedan como en «Cómo queda», sin el `@if` de la carga o del error y sin los comentarios que hablaban de él. En `comunidad-listado.html` se borran el bloque antiguo y los dos comentarios «ESTO ES LO…». Los tres `.ts` importan `Columna` y pierden `columnas` y `ColumnaTabla`.
  - `comunidad-dialogo`: `filas()` se queda, porque lo usa el título de la lista.
  - `provincia-dialogo`: desaparece la señal `filas`. El `effect` sigue guardando `total` y volviendo a la página anterior si la actual llega vacía. El comentario del paginador se adapta, porque ya no hay `@if`.
  - `comunidad-listado.spec.ts`: el test de las columnas lee las cabeceras de la tabla en pantalla, que siguen siendo «Código» y «Comunidad».
  - Se comprueba que al borrar el único municipio de la última página la tabla no se queda vacía mientras llega la anterior. Si no hay un test que lo cubra, se añade.
  - Hecho: `ng build` y `ng test --watch=false` en verde; los tests de `provincia-dialogo.spec.ts` y `comunidad-dialogo.spec.ts` que ya existían pasan sin cambios; `grep` no encuentra `ColumnaTabla` ni `campoEnlace` en `src`; y en los tres HTML no hay `hasValue()`, `.value()` ni `.error()`.
- [✅] **4. Comprobarlo en el navegador**, con `npm run api` y `npm start`.
  1. Las tres tablas enseñan las columnas de siempre, con el mismo aspecto. Se miran también los nombres más largos.
  2. Se abre una fila pulsando el nombre, pulsando el código y con el teclado (Tab e Intro). Se abre un solo diálogo.
  3. En una provincia con varias páginas, cambiar de página no hace parpadear la tabla ni mueve el diálogo.
  4. Crear, editar y borrar recarga cada tabla.
  5. Con json-server parado, cada tabla dice «No se han podido cargar los datos».
  6. La consola no tiene errores nuevos. Se paran los servidores arrancados y `db.json` queda como estaba.
- [✅] **5. Actualizar las preguntas de defensa**, en [preguntas-defensa.md](preguntas/preguntas-defensa.md), con su mismo estilo.
  - Corregir lo que habla de `columnas`, `campoEnlace`, `keyof T` en las columnas, el `@if` de la carga en el HTML y la señal `filas` de la provincia.
  - Añadir: por qué las columnas van en el HTML y la lógica en el `.ts`; qué es `hg-columna` si no dibuja nada; qué hace `contentChildren`; por qué la tabla recibe el recurso y no la lista; cómo entiende una página; por qué `campo="nombre"` no lleva corchetes y `[filas]` sí, y en qué se diferencia del código del profesor; para qué está `tipo`; y qué se pierde, que un campo mal escrito ya no da error al compilar.
  - Hecho: ninguna respuesta nombra código que ya no existe.

Al acabar, **se para** y se explica al usuario, con palabras sencillas, qué ha cambiado, por qué y qué le pueden preguntar.

## Decisiones

Tomadas por el usuario.

- **El HTML dice qué se ve y el `.ts`, cómo se consigue:** es el criterio del profesor. Candidata a ADR, dentro de ADR-01.
- **La nueva forma, en los tres sitios:** queda una sola manera de usar la tabla y se borra la antigua.
- **La tabla recibe el recurso entero:** así puede mostrar ella la carga y el error, como en el código del profesor.
- **La tabla entiende también páginas:** el HTML de municipios es igual que los otros dos. A cambio, `tabla.ts` tiene un método más. Reescribe ADR-04.
- **Un solo texto de error, «No se han podido cargar los datos»:** la tabla es genérica y no necesita otra entrada.
- **`click` sustituye a `campoEnlace` y toda la fila sigue abriendo el diálogo:** no cambia lo que ve el usuario.
- **`tipo` existe, solo con `'texto'`:** el código y el nombre son textos. Se amplía cuando una tabla tenga una fecha o un precio.
- **Mismas columnas, orden y títulos que ahora.**
- **Los textos de `hg-columna`, sin corchetes:** `campo="nombre"` hace lo mismo que `[campo]="'nombre'"` y se lee mejor. Si hay corchetes, hay algo del `.ts` detrás.
- **Se actualizan las preguntas de defensa.**

Consecuencias que se le han dicho al usuario: en los diálogos sale «Cargando…» al abrirlos, donde antes había una tabla vacía con su cabecera, y un `campo` mal escrito deja la celda vacía en vez de dar error al compilar.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Decisiones del frontend](/agents_wiki/frontend/ADR.md):** se reescriben ADR-01 y ADR-04.
  > ## ADR-01 · Las tablas y los formularios sencillos son componentes genéricos
  >
  > **Contexto**: Las pantallas de mantenimiento repiten la tabla y el formulario. En clase se enseña que las tablas configurables van en `shared/`. Una pantalla con la lógica de la carga en el HTML y las columnas en el `.ts` es difícil de entender tiempo después.
  > **Decisión**: Hay componentes genéricos con HTML propio y clases BEM en `shared/ui/componentes/`, y cada pantalla les pasa sus datos, según [Componentes genéricos](componentes-genericos.md). El HTML dice qué se ve y el `.ts`, cómo se consigue: las columnas de una tabla se escriben en el HTML con `hg-columna`, y la carga y el error los resuelve `hg-tabla`. El botón es `button[hgBoton]` (ADR-07).
  > **Alternativas descartadas**: Escribir el HTML y las clases en cada página, porque repite lo mismo en cada pantalla. Un solo formulario para todos los casos, porque cada excepción le añade condiciones. Las columnas en una lista del `.ts`, porque separan lo que se ve del HTML. Un `@if` de carga en cada pantalla, porque repite la misma lógica.
  > **Consecuencias**: Cambiar una tabla se hace en 1 sitio y afecta a todas las pantallas. Un formulario con comportamiento propio se escribe aparte. TypeScript no avisa si el `campo` de una columna está mal escrito: la celda sale vacía.

  > ## ADR-04 · El total y las filas de un listado por páginas se guardan en señales
  >
  > **Contexto**: El `httpResource` no tiene valor mientras carga otra página. El paginador necesita el total, y una tabla que desaparece mientras carga hace que el diálogo encoja y el scroll salte.
  > **Decisión**: El total y las filas son un `signal` que un `effect` actualiza solo cuando hay datos, según [Arquitectura del frontend](architecture.md#listados-por-páginas). El total lo guarda la pantalla, que se lo da al paginador, y las filas, `hg-tabla`. Mientras carga, conservan lo anterior.
  > **Alternativas descartadas**: Un `linkedSignal`, que es lo que aconseja Angular para copiar estado, porque no se da en clase y es más difícil de defender. Un `computed`, porque no recuerda su valor anterior y el total bajaría a 0 en cada cambio de página. Que cada pantalla guarde sus filas, porque la tabla por páginas se usaría de otra forma que las demás.
  > **Consecuencias**: Ni la tabla ni el paginador parpadean al cambiar de página, y hasta que llega la nueva se ven las filas anteriores. El `effect` de la pantalla vuelve a la página anterior si la actual llega vacía.

- **[Componentes genéricos](/agents_wiki/frontend/componentes-genericos.md):** la fila de `hg-tabla` y una nueva de `hg-columna` en «Qué usar»; la sección «Listados», con el ejemplo nuevo, `click` en lugar de `campoEnlace`, para qué está `tipo`, y que la carga y el error los muestra la tabla; y la `description`.
- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** «Componentes», con la regla de qué va en el HTML y qué en el `.ts`; «Carga y errores», que ahora resuelve `hg-tabla`; y «Listados por páginas», donde las filas las guarda la tabla y ya no hay `@if` de error en la pantalla.
- **[Índice](/agents_wiki/index.md):** las líneas de las páginas cuya descripción cambie.

## Dudas pendientes

Ninguna.

## Discrepancias con los planes anteriores

- **[simplificar-codigo.md](simplificar-codigo.md):** la tarea 2 usa `keyof T` en `campo` y `campoEnlace`, para que un campo mal escrito no compile. Con las columnas en el HTML esa comprobación se pierde. La carga y el error dejan de estar en cada pantalla.

## Descartado

- **La tabla con las dos formas a la vez:** habría dos maneras de hacer lo mismo.
- **Pasar solo la lista y hacer el `value()` en cada pantalla:** la tabla necesitaría más entradas para saber si está cargando o ha fallado.
- **Que municipios siga pasando su lista guardada y con su `@if`:** menos cambios, pero su HTML sería distinto de los otros dos.
- **Un texto de error por pantalla:** añade una entrada y la tabla ya está en su contexto.
- **Que solo la columna con `click` abra el diálogo:** cambia lo que ve el usuario.
- **Más tipos de columna (número, fecha, moneda):** sería código sin uso que defender.
- **«Nombre» primero y como título:** el usuario prefiere las columnas de ahora.
- **`[campo]="'nombre'"`:** los corchetes hacen pensar que hay una variable detrás.

## Fuera de alcance

- Los ternarios de los títulos de las listas (`'Provincia'` o `'Provincias'`, `'Municipio'` o `'Municipios'`) y la lógica de los demás HTML.
- Los formularios y los demás componentes genéricos.
- El backend y los estilos.
- Los commits, el issue #5 y el resumen HTML: se hacen cuando lo pida el usuario.
