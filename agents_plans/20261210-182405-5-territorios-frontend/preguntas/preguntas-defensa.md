# Preguntas para defender las pantallas de territorios

Preguntas que me pueden hacer, con sus respuestas. Al cerrar el issue, van en una página del resumen de do-summary.

## Piezas compartidas: los diálogos

Código en `frontend/src/app/shared/ui/dialogos/`.

### Qué se ha hecho

**¿Qué es un diálogo?**
Una ventana modal: sale encima de la pantalla y hay que cerrarla para seguir usando lo de detrás.

**¿Qué diálogos hay en `shared/ui/dialogos/`?**
Cuatro, todos genéricos:

| Diálogo | Para qué sirve |
|---|---|
| `Confirmacion` | Pregunta «¿seguro?» antes de hacer algo, como borrar o descartar cambios. |
| `Aviso` | Informa de algo, como un error. |
| `FormularioDialogo` | El formulario de alta: título, campos y una función `guardar`. |
| `DialogoEdicion` | La base común de los diálogos de edición (`hg-dialogo-edicion`). Se explica más abajo. |

**¿Qué hace cada archivo?**

| Archivo | Qué hace |
|---|---|
| `aviso/`, `confirmacion/` y `formulario/` | El componente, el HTML y el servicio de cada diálogo. El servicio llama a `MatDialog.open()`. |
| `confirmacion/confirmacion-service.ts` | Tiene `confirmar()` y también `descartarCambios()`, la pregunta de «¿Descartar los cambios?». |
| `edicion/` | `DialogoEdicion`: la base de los diálogos de edición. La usan los tres: comunidad, provincia y municipio. |
| `mensaje-de-error.ts` | `mensajeDeError()`: saca el motivo de un error de la API. |
| `frontend/src/app/app.config.ts` | Las opciones por defecto de los diálogos: 480 px de ancho (los tres de edición piden 640 px), 90vw como máximo, sin animación y las clases del aspecto. |
| `*.spec.ts` | El test de cada pieza. |

### Carpetas y nombres

**¿Por qué están en `shared/ui/`?**
Porque son genéricos: no saben nada de territorios ni de la fábrica y sirven para cualquier pantalla.

**¿De dónde puede importar `shared/ui/`?**
Solo de `shared/ui/` (y de librerías como Angular). Si importara de `features/` o de `api/`, dejaría de ser genérico. Por eso `mensajeDeError()` está en `shared/ui/dialogos/` y no en `api/`: solo lee el texto de un error y no sabe nada de la fábrica.

**¿Qué es el `selector`?**
El nombre de la etiqueta con la que se pone un componente dentro del HTML de otro. Con `selector: 'hg-cabecera'` se escribe `<hg-cabecera />`.

**¿Qué componentes llevan selector y cuáles no, y por qué?**

| Componente | ¿Selector? | Por qué |
|---|---|---|
| `App` | Sí, `hg-root` | `index.html` lo pone como etiqueta. |
| `Cabecera` | Sí, `hg-cabecera` | `main-layout.html` escribe `<hg-cabecera />`. |
| `MenuLateral` | Sí, `hg-menu-lateral` | `main-layout.html` escribe `<hg-menu-lateral />`. |
| `MainLayout` | Sí, `hg-main-layout` | Lo carga el router, así que hoy nadie usa la etiqueta. Se podría quitar. |
| `ComunidadListado` (página) | No | La crea el router al entrar en su ruta. |
| `Confirmacion`, `Aviso` y `FormularioDialogo` | No | Los abre `MatDialog` desde el código de su servicio. |
| `ComunidadDialogo`, `ProvinciaDialogo` y `MunicipioDialogo` | No | También los abre `MatDialog` desde el código de su servicio. |
| `Dialogo`, `DialogoEdicion`, `Tabla`, `Formulario`, `Paginador`, `Boton` e `Icono` | Sí, salvo el botón: `hg-dialogo`, `hg-dialogo-edicion`, `hg-tabla`, `hg-formulario`, `hg-paginador` y `hg-icono`; el botón es `button[hgBoton]` | Se escriben como etiqueta en los HTML que los usan; el botón es un atributo sobre un `<button>`. |

La regla: lleva selector lo que se escribe como etiqueta en un HTML. Es lo que se explicó en la clase del 4 de diciembre.

**¿Por qué el prefijo es `hg-`?**
Es el de Fábrica Hermanos García. El `mlt-` de los apuntes es el del profesor.

**¿Por qué no `app-`, que es el de Angular?**
`app` es el prefijo por defecto. Se puso el del proyecto para distinguir nuestros componentes de los de otras librerías. Por eso `index.html` escribe `<hg-root>`.

**¿Los estilos no llevan el mismo prefijo? ¿No se confunden?**
Sí, lo llevan, porque identifica al proyecto en todo lo que es nuestro. No pueden chocar: un componente es una etiqueta (`<hg-tabla>`) y una variable CSS empieza por `--` (`--hg-sys-*`).

**Si `shared/ui/` es genérico, ¿por qué lleva las siglas de la fábrica?**
Genérico significa que no depende del negocio, no que no tenga dueño. En otro proyecto funcionaría igual y solo se cambiaría el prefijo.

**¿Por qué no se llaman `.component.ts`?**
Es la regla del proyecto: el componente toma el nombre de su carpeta.

### Cómo funciona

**¿Para qué sirve el servicio, si ya existe el diálogo?**
Para no repetir en cada pantalla el código que lo abre. La pantalla llama a `confirmar()`, a `mostrar()` o a `abrir()`, y el servicio es el único que conoce `MatDialog`. Es la forma que se enseñó en clase: un servicio por diálogo.

**¿Cómo llegan los textos al diálogo?**
El servicio los pasa en `data` al llamar a `this.dialog.open(Componente, { data })`, y el diálogo los lee con `inject(MAT_DIALOG_DATA)`.

**¿Qué es `inject()`?**
La forma de pedirle a Angular algo que la clase necesita, sin crearlo con `new`.

**¿Para qué es la `interface`?**
Para decir qué datos necesita el diálogo. Si falta uno, TypeScript da error al compilar.

**¿Qué hace `(click)="ref.close(true)"`?**
`ref` es el `MatDialogRef` del diálogo, el mando de esa ventana abierta. `close(true)` la cierra y hace que el servicio reciba `true`. En la confirmación, «Cancelar» cierra con `false` y «Borrar» con `true`.

**¿Qué es un `Observable<boolean | undefined>`?**
Una respuesta que llega más tarde: cuando el usuario cierra el diálogo. Es lo que devuelve `afterClosed()`. Se recoge con `subscribe`:

```ts
this.confirmacionService
  .confirmar({ titulo: 'Borrar', mensaje: '¿Seguro?', textoBoton: 'Borrar' })
  .subscribe((confirmado) => {
    if (confirmado) {
      // aquí se borra
    }
  });
```

**¿Qué pasa si cierro con Escape o pulsando fuera?**
En la confirmación y en el aviso no llega `true` ni `false`, sino `undefined`. En el `if`, `undefined` cuenta como `false`, así que no se hace nada. En un diálogo de edición con cambios sin guardar no se cierra directamente: antes pregunta «¿Descartar los cambios?».

**¿Por qué `mostrar()` no devuelve nada?**
Porque el aviso solo informa: no hay respuesta que esperar.

**¿Qué es `@Service()`?**
La forma nueva de Angular 22 de declarar un servicio. Equivale a `@Injectable({ providedIn: 'root' })`.

**¿Para qué es `imports` dentro de `@Component`?**
Para decir qué componentes usa el HTML del componente, como `Dialogo` o `Formulario`.

**¿Por qué solo el primer diálogo oscurece y desenfoca el fondo?**
Cada diálogo de `MatDialog` va en su propio contenedor, con su propia cortina. Con tres diálogos, uno encima de otro, el fondo se oscurecería y se desenfocaría tres veces. En `_cortina.scss` la cortina (clase `c-cortina`, que se pone con `backdropClass` en `app.config.ts`) oscurece y desenfoca, y una regla con `~` («un hermano que viene después») deja transparente la de los contenedores que vienen detrás del primero.

### Cerrar un diálogo con cambios

**¿Cómo se pregunta antes de cerrar?**
`DialogoEdicion` le dice a Material que no cierre solo (`disableClose = true`) y escucha él mismo los tres modos de cerrar: la × de `hg-dialogo`, el clic fuera (`backdropClick()`) y la tecla Escape (`keydownEvents()`). Los tres llaman al mismo método, `cerrarDesdeUsuario()`.

**¿Qué hace `cerrarDesdeUsuario()`?**
Si el formulario no tiene cambios, cierra con `ref.close()`. Si los tiene, abre la confirmación `descartarCambios()` («¿Descartar los cambios?», con «Cancelar» y «Descartar») y solo cierra si el usuario responde que sí. Se lee en orden, con un `if` y un `subscribe`.

**¿En qué se diferencia de cerrar desde el código?**
Cerrar con `ref.close(true)` no pregunta. Es lo que se hace tras borrar bien: el usuario ya ha confirmado y no tiene sentido volver a preguntar.

**¿Por qué existe la variable `preguntando`?**
Si se pulsa Escape dos veces seguidas, o Escape y luego un clic fuera, no deben salir dos preguntas. Mientras hay una abierta, `cerrarDesdeUsuario()` no abre otra.

**¿Y si un diálogo no necesita preguntar, como el aviso?**
Se deja con el comportamiento de Material: Escape y el clic fuera cierran. La × de `hg-dialogo` solo avisa con un `output` llamado `cerrar`, y el aviso, la confirmación y el alta lo conectan a `ref.close()`. El de edición lo conecta a `cerrarDesdeUsuario()`.

### Decisiones

**¿Por qué un diálogo y no un snackbar para los errores?**
El snackbar desaparece solo. Se decidió que todos los mensajes al usuario sean diálogos.

**¿Por qué diálogos para confirmar y avisar, y no uno solo para todo?**
Uno solo mezclaría cosas distintas. Pequeños y separados se entienden mejor: confirmar, avisar, dar de alta y editar.

**¿El aviso se puede cerrar sin pulsar «Aceptar»?**
Sí, con Escape o pulsando fuera. Es lo que hace `MatDialog` por defecto.

### Tests

**¿Qué comprueban los tests?**
`DialogoEdicion` tiene tests de guardar bien y mal, borrar bien, mal y cancelando, y de cerrar con la ×, el clic fuera y Escape: sin cambios cierra, con cambios pregunta, y si se cancela la pregunta el diálogo sigue abierto. También prueba que dos Escape seguidos preguntan una sola vez. `Confirmacion`, `Aviso` y `FormularioDialogo` solo prueban que se crean y enseñan lo que reciben. El comportamiento completo en el navegador se probará con los tests E2E.

**¿Por qué los tests dan valores falsos a `MAT_DIALOG_DATA` y `MatDialogRef`?**
Porque en el test no se abre ninguna ventana real, y sin ellos el diálogo no se puede crear.

## Territorios: un listado y diálogos

Código en `frontend/src/app/features/territorio/`, `frontend/src/app/api/` y `frontend/json-server/`.

### Qué se ha hecho

**¿Qué hace la pantalla?**
Hay una sola página, `/territorios`, con la tabla de comunidades (solo «Código» y «Comunidad») y el botón «Añadir comunidad». Pulsar una fila abre un diálogo con los datos de la comunidad ya editables, «Guardar», «Borrar» y la tabla de sus provincias. Pulsar una provincia abre su diálogo encima, y pulsar un municipio abre el suyo.

**¿Qué hace cada archivo?**

| Archivo | Qué hace |
|---|---|
| `json-server/db.json` | Los datos del INE: comunidades, provincias y municipios. |
| `json-server/routes.json` | Traduce las URL del contrato a las de json-server. |
| `json-server/server.cjs` | Arranca el servidor y lo ajusta: páginas, orden por código, código de un alta sin él, 404 y 409. |
| `proxy.conf.json` | Manda las peticiones a `/api` al puerto 3000, el de json-server. |
| `proxy.backend.conf.json` | Las manda al puerto 8080, el del backend real. |
| `api/api.ts` | La URL base y la forma de una página (`Pagina<T>`). |
| `api/base-crud.ts` | Listar, leer, crear, editar y borrar, para todos los servicios. |
| `api/territorios/*/` | Un servicio por recurso (`ComunidadApi`, `ProvinciaApi`, `MunicipioApi`) y su `*.model.ts`, la forma de los datos. |
| `paginas/comunidad-listado/` | La tabla de comunidades, «Añadir comunidad» y abrir el diálogo de una fila. |
| `paginas/territorio.routes.ts` | La ruta de territorios, que es una sola. |
| `dialogos/comunidad/`, `dialogos/provincia/` y `dialogos/municipio/` | El diálogo de edición de cada entidad, con su servicio que lo abre. |
| `dialogos/<entidad>/<entidad>-formulario-service.ts` | El alta de cada entidad: qué campos y qué petición de crear usa. |
| `dialogos/campos-formulario-territorio.ts` | Los campos de código, nombre, comunidad y provincia, que comparten los formularios de las tres entidades. |
| `shared/ui/dialogos/edicion/` | La base de los diálogos de edición. |
| `shared/ui/dialogos/formulario/` | El diálogo genérico del alta. |

### Carpetas y nombres

**¿Por qué la API está en `api/` y no dentro de `features/territorio/`?**
Porque es la regla del proyecto: todo lo que habla con el backend va en `api/`, con una carpeta por cada módulo del backend y, dentro, una por cada controller. Así lo puede usar cualquier funcionalidad.

**¿Por qué `api/territorios/` va en plural y `features/territorio/` en singular?**
`api/` copia el nombre del módulo del backend, que es `territorios`. En `features/` la regla es el singular.

**¿Por qué los diálogos están en `features/territorio/dialogos/` y no en `shared/ui/`?**
Porque saben de comunidades, provincias y municipios. En `shared/ui/` solo van las piezas genéricas.

**¿Por qué la página no tiene `.scss`?**
Una página no lleva estilos propios. Se usan las clases globales de los estilos (`l-*`, `c-*` y `g--*`).

### Por qué diálogos y no páginas

**¿Por qué diálogos y no una página por nivel?**
Lo pidió el profesor. Antes cada fila tenía editar, borrar y una flecha que llevaba a otra página, y para cambiar un dato había que ver primero los detalles y pulsar «Editar». Su ejemplo es el carrito de Amazon: al abrirlo ya salen todas las opciones, sin un paso previo para poder editar. Ahora pulsar algo abre todo lo que se puede hacer con ello: verlo, editarlo, borrarlo y entrar en lo que contiene. La idea rectora es que lo que parece un campo se puede editar y no hay pasos de más.

**¿Qué se ha quitado?**
Las páginas de provincias y municipios con sus rutas, la flecha y la columna «Acciones» de la tabla, y los diálogos de solo lectura de detalles. Ya no hay dos formas de hacer lo mismo.

**¿Qué se pierde?**
Entrar en una provincia por su dirección: ya no hay una URL para una provincia. Es el precio de no tener dos formas de hacer lo mismo.

**¿Por qué los diálogos se apilan y no hay uno que cambia de contenido?**
Un solo diálogo que cambia de contenido obligaría a programar un «Volver» y a decidir qué pasa con los cambios sin guardar al moverse. Apilados, cada uno es independiente y al cerrar uno se vuelve al anterior tal como estaba. Es una de las ventajas que se vieron en clase: el componente de debajo sigue vivo.

**¿Por qué la página vuelve a pedir el listado al cerrar el diálogo, y no al guardar?**
Es más sencillo: al cerrar, la página (o el diálogo de debajo) vuelve a pedir su tabla con `reload()`. Mientras el diálogo está abierto, lo de detrás queda casi tapado.

**¿Qué pasa en la tabla de debajo si cambio la comunidad de una provincia?**
El diálogo de la provincia sigue abierto, como con cualquier otro cambio. Al cerrarlo, la provincia ya no está en la tabla de la comunidad antigua, porque la tabla se vuelve a pedir.

### Backend simulado

**¿Qué es json-server y para qué lo usas?**
Un servidor que simula una API a partir de un fichero JSON. Lo uso porque el backend real está en la rama de Damián y todavía no se ha juntado con el frontend. Se arranca con `npm run api`. Sus datos tienen los mismos ids que la migración de su base de datos.

**¿Cómo cambias al backend real?**
Arrancando con `npm run start:backend`, que usa `proxy.backend.conf.json` (puerto 8080). El código de Angular no se toca.

**¿Lo habéis probado con el backend real?**
Todavía no. Las pantallas están probadas contra json-server. El frontend ya sigue su contrato (`territorios.yaml`): ids numéricos, `comunidadId` y `provinciaId`. Falta juntar las dos ramas y probarlas juntas.

**¿Para qué sirve el proxy?**
La aplicación pide `/api/...` a su propio servidor (`ng serve`), y este reenvía la petición al puerto 3000. Así el código no lleva escrita la dirección del backend.

**¿Por qué hace falta `server.cjs`?**
Porque json-server no hace varias cosas como el contrato:

| Qué | Por qué |
|---|---|
| Páginas de municipios | El contrato usa `page` desde 0 y responde `{ content, page }`; json-server usa otra forma. |
| Orden | Los listados salen ordenados por código. |
| 409 con un código repetido | json-server lo guardaría; el backend no. |
| 409 al borrar algo con hijos | json-server lo borraría; el backend no. |
| Código de un alta sin él | El siguiente al último, como el backend; si no queda ninguno, 409. |
| 404 si el padre no existe | Al listar sus hijos o al guardar con él, como el backend. |

**¿En qué se diferencia todavía del backend?**
No valida el formato de los datos (el backend responde 400). Desde las pantallas no se llega a ese caso, porque el formulario valida.

### El id y el código

**¿Qué diferencia hay entre el `id` y el código?**
El `id` es un número que pone la base de datos: identifica cada comunidad, provincia o municipio y no cambia nunca. El código es el del INE: es único, pero se puede editar.

**¿Qué datos recibe el frontend?**

| Entidad | Campos |
|---|---|
| Comunidad | `id`, `codigo`, `nombre` |
| Provincia | `id`, `codigo`, `nombre`, `comunidadId` |
| Municipio | `id`, `codigo`, `nombre`, `provinciaId` |

**¿Y `comunidad_id`?**
Es el nombre de la columna en la base de datos. En el JSON va como `comunidadId`.

**¿Qué se envía al guardar?**

| Operación | Cuerpo |
|---|---|
| `PUT /api/comunidades/{id}` | `codigo`, `nombre` |
| `PUT /api/provincias/{id}` | `codigo`, `nombre`, `comunidadId` |
| `PUT /api/municipios/{id}` | `codigo`, `nombre`, `provinciaId` |

**¿Se puede cambiar un código si tiene hijos?**
Sí. Los hijos enlazan con su padre por el `id`, no por el código, así que no se rompe nada. Solo da un 409, con el motivo en `detail`, si el código nuevo ya lo tiene otro.

**¿Por qué se cambió de código a `id`?**
Para seguir el contrato del backend. Con el código como identificador, cambiarlo obligaba a cambiar también la URL y a los hijos.

**¿Se puede cambiar un municipio de provincia?**
Sí, con la lista «Provincia» de su diálogo, igual que la provincia cambia de comunidad. El `PUT` envía la `provinciaId` elegida, y la comunidad que se enseña es la de esa provincia.

### La API

**¿Qué es `BaseCrud`?**
Una clase con las operaciones que se repiten: listar, leer, crear, editar y borrar. Cada servicio la extiende y solo dice su recurso. Es la idea de la clase del 14 de diciembre: una clase base genérica y servicios hijos que solo ponen lo suyo.

**¿Qué es la `T` de `BaseCrud<T>` y qué hace?**
Es un hueco para un tipo que rellena cada servicio. En `ComunidadApi extends BaseCrud<Comunidad>`, todas las `T` pasan a ser `Comunidad`:

| Método | Con comunidades |
|---|---|
| `listar()` | devuelve `Comunidad[]` |
| `leer()` | devuelve una `Comunidad` |
| `crear(dato: T)` | recibe una `Comunidad` |
| `editar(id, cambios: Partial<T>)` | recibe parte de una `Comunidad` |
| `borrar()` | no usa `T` |

Así el código se escribe una sola vez y TypeScript sigue comprobando los tipos: por ejemplo, avisa si al crear una comunidad falta el nombre.

**¿Por qué la clase es `abstract`?**
Porque no se usa sola: no tiene un recurso propio. Siempre se usa a través de un servicio que la extiende.

**¿Qué hacen el `constructor` y `super()` de cada servicio?**
`super('comunidades')` llama al constructor de `BaseCrud` y le pasa el recurso, con el que se forma la URL.

**¿Por qué `http` es `protected` en `BaseCrud`?**
Para que los servicios hijos lo usen sin pedir otro `HttpClient`. `MunicipioApi` lo usa en `contarDeProvincia()`, que hace una petición propia.

**¿Qué significa `Partial<T>` en `editar`?**
`T`, pero con todos los campos opcionales. Así cada `PUT` envía solo los campos que pide el contrato. El inconveniente es que TypeScript no avisa si falta alguno. Es solo una comprobación al programar: al ejecutar no hace nada.

**¿Por qué `Partial<T>` y no otra cosa?**
Porque cada `PUT` pide campos distintos: comunidades `codigo` y `nombre`, provincias además `comunidadId` y municipios `provinciaId`, y ninguno envía el `id` en el cuerpo. Con `object` TypeScript aceptaría cualquier cosa. Con `Partial<T>` sigue avisando si el nombre de un campo está mal escrito.

**¿`municipioApi.listar()` funciona?**
No. Lo hereda de `BaseCrud`, que espera una lista, y la API de municipios responde por páginas. Por eso se usa `listarDeProvincia()`. A `listar()` no lo llama nadie.

**¿Por qué `httpResource` para leer y `HttpClient` para escribir?**
Es lo que aconseja Angular. `httpResource` pide los datos solo y lleva el estado de carga y de error. Crear, editar y borrar son acciones que se lanzan cuando el usuario pulsa.
Para defenderlo en una frase: «`httpResource` para leer, porque lleva la carga y el error; `HttpClient` para guardar y borrar, porque se lanzan cuando el usuario pulsa».

**¿Cuándo se envía una petición de `HttpClient`?**
Cuando alguien hace `subscribe`. Sin `subscribe` no se envía nada.

**¿Para qué sirve `reload()`?**
Para volver a pedir un listado después de crear, editar o borrar, y que la tabla se actualice.

**¿Para qué sirve `mensajeDeError()`?**
Saca el motivo del error (`detail`) de la respuesta. Si no viene, pone «No se ha podido completar la operación». Está en `shared/ui/dialogos/mensaje-de-error.ts`.

**¿Para qué sirve `provideHttpClient()`?**
Configura `HttpClient`. Solo es obligatorio para añadir opciones, como interceptores; está porque lo pide el plan. No lleva `withFetch()`: en Angular 22 `fetch` ya es el valor por defecto y esa función está obsoleta.

### La tabla y la ruta

**¿Cómo funciona la tabla?**
Es una `<table class="c-tabla">` dentro de `hg-tabla`. La página o el diálogo escribe las columnas en su HTML con `<hg-columna>` y le pasa el recurso en `[filas]`. Un `@for` crea una celda de cabecera por cada columna y otro `@for` por fila crea sus celdas. No añade ninguna columna por su cuenta.

**¿Cómo se sabe si está cargando o ha fallado?**
Lo resuelve `hg-tabla`, igual en las tres pantallas. Su HTML pregunta primero `hayError()` (sale «No se han podido cargar los datos»), después `cargando()` (todavía no ha llegado ningún dato: «Cargando…») y, si no, pinta la tabla. El HTML de la página o del diálogo no tiene nada de la carga.

**¿Cómo se hace pulsable la fila?**
El `<tr>` lleva `(click)="enlace.emit(fila)"`, así que toda la fila avisa con la fila pulsada. En la columna que lleva `click="true"` el texto es un `<button class="c-enlace">` sin ningún `(click)` propio. Sirve para llegar con Tab y pulsar con Intro, y como el clic sube hasta la fila, el aviso sale una sola vez.

**¿Por qué el botón de la fila no avisa por su cuenta?**
Porque entonces el clic avisaría dos veces: una por el botón y otra por la fila. Con un solo `(click)` en la fila, `$event.stopPropagation()` ya no hace falta.

**¿Qué pasa al entrar en `/territorios`?**
La ruta de `territorio.routes.ts` es una sola, `''`, y carga `ComunidadListado`. La raíz `/` redirige a `/territorios`, y `pathMatch: 'full'` hace que solo redirija si no hay nada más en la URL.

**¿Qué es `loadComponent`?**
Carga el código de la página solo cuando se entra en ella.

**¿Para qué está `withComponentInputBinding()` si ya no hay parámetros en la ruta?**
Está en `app.config.ts` desde que había páginas con `:codigo`. Ahora ninguna página lo usa, pero es la regla para las próximas páginas: el parámetro de la ruta llega como un `input()`. Se puede quitar si el profesor lo pide.

### Los formularios

**¿Cómo sirve el mismo formulario para el alta y para la edición?**
`hg-formulario` tiene el input `modo`. En `alta` (por defecto) lleva «Cancelar» y «Guardar» primario. En `edicion` lleva solo «Guardar», también primario pero apagado mientras no haya cambios, y deja dos huecos: `hgFormularioDatos`, dentro de la rejilla de los campos, para los datos (que se ven como campos desactivados, con el mismo aspecto que el código); y `hgFormularioAccionIzquierda`, en la fila de botones, para «Borrar» (a la izquierda, con «Guardar» a la derecha). La lista de lo que contiene no va dentro del formulario: la pone `DialogoEdicion` debajo.

**¿Qué son los Reactive Forms?**
Formularios cuyos campos y validaciones se definen en TypeScript, y el HTML se enlaza con `formGroup` y `formControlName`. Aquí cada entidad escribe la lista de campos y `hg-formulario` crea un control por cada uno.

**¿Por qué el alta y la edición no son el mismo diálogo?**
Son parecidos pero no iguales. El alta (`FormularioDialogo`) es un título, los campos y una función `guardar`, y se cierra al guardar. La edición (`DialogoEdicion`) sigue abierta tras guardar, tiene «Borrar», los datos en campos desactivados y la tabla de lo que contiene. Cada alta de entidad (`*-formulario-service.ts`) solo dice sus campos y su petición de crear. `campoCodigo`, `campoNombre`, `campoComunidad` y `campoProvincia` evitan repetir los campos.

**¿Qué validaciones tiene?**
El código tiene 2 dígitos (5 en municipio), es opcional al crear y obligatorio al editar, porque el `PUT` lo exige. El nombre es obligatorio, no vale solo con espacios (`/\S/`) y tiene 100 caracteres como mucho. La comunidad de una provincia y la provincia de un municipio son obligatorias.

**¿Qué pasa si creo sin código?**
El servicio pone `codigo: undefined`, que no viaja en el JSON, y lo genera la API: el siguiente al último, y en un municipio el siguiente entre los que empiezan por el código de su provincia. Si no queda ninguno (99, o 999 en un municipio), responde 409 y el aviso pide indicar un código libre.

**¿Basta con validar en el frontend?**
No. El backend también valida, porque se le puede llamar sin pasar por la pantalla.

**¿Por qué `getRawValue()` y no `value`?**
`value` deja fuera los campos desactivados. `getRawValue()` incluye todos. Hoy ningún campo se desactiva, así que da lo mismo, pero `getRawValue()` no falla si algún día se desactiva uno.

**¿Qué pasa si la API falla al guardar?**
Sale el diálogo de aviso con el motivo y el formulario sigue abierto con lo escrito.

**¿Por qué los controles se crean en `ngOnInit`?**
Porque antes de `ngOnInit` la lista `campos` todavía no ha llegado.

**¿Cómo se sabe si hay cambios?**
`hg-formulario` guarda los últimos valores guardados y compara con ellos los de ahora en `hayCambios`. No mira si se ha tocado el campo, sino si el valor es distinto. Por eso, si escribo algo y vuelvo a escribir el valor original, «Guardar» se apaga: no hay nada que guardar. Al abrir, los valores guardados son los que llegan de la API.

**¿Qué pasa con los valores guardados después de guardar?**
Quien recibe la respuesta de la API llama a `marcarGuardado()` con el objeto guardado. Los campos pasan a mostrarlo, esos valores son ahora los guardados, `hayCambios` vale `false` y «Guardar» se apaga.

**¿Qué pasa si «Guardar» se pulsa con errores?**
Si hay cambios y hay errores, «Guardar» se puede pulsar: enseña los errores bajo los campos y no llama a la API. Por eso no se apaga cuando el formulario no es válido, solo cuando no hay cambios.

**¿Por qué «Guardar» está apagado en vez de oculto?**
Si se ocultara, los botones se moverían al aparecer. Apagado es el `disabled` del `<button>`: un botón apagado no recibe el clic.

**¿Cómo se evita que se repitan los `id` entre formularios abiertos a la vez?**
Con tres diálogos abiertos habría tres formularios con un campo `codigo`, y pulsar una etiqueta llevaría al campo de otro diálogo. Cada `Formulario` toma un número de un contador compartido (`formulario-1`, `formulario-2`...) y lo antepone al nombre del campo: `formulario-2-codigo`. El `for` de la etiqueta y el `aria-describedby` del error usan el mismo `id`.

**¿Cómo es el campo de la comunidad en la provincia?**
Una lista (`<select>`) con todas las comunidades, que se piden con `ComunidadApi.listar()`. `campoComunidad` recibe las opciones como una función y no como un valor, porque la petición todavía no ha llegado cuando se crea el formulario: la función lee la señal cuando ya está. La primera opción es «Elige una opción» con valor vacío, y `required` impide guardarla. La lista da el `id` como texto, así que antes de enviarlo se convierte con `Number(comunidadId)`.

**¿Para qué sirve `alFinal` en un campo?**
Para pintarlo detrás de los datos. En la provincia, los campos se escriben antes que el dato «Municipios», pero en pantalla la lista «Comunidad» tiene que ir después de él: código, municipios y comunidad. Con `alFinal: true` el formulario le pone la clase `l-columns__area--order-1`, que en la rejilla lo pinta detrás de los que no la llevan. Las filas enteras (como el error del nombre) llevan `order-2` y quedan al final del todo.

**¿Por qué en `formulario.html` hay un `@let error = mensaje(campo);`?**
Para llamar una sola vez a `mensaje(campo)` por cada campo y usar después `error` donde haga falta: la clase roja del campo, el `aria-invalid` y el texto del error. Es una variable local de la plantilla.

**¿Qué hacen `idError(campo)` y `columnasDe(campo)`?**
Dos métodos pequeños que sustituyen a un ternario dentro del HTML. `idError` devuelve el `id` del mensaje de error si el campo tiene error, y `undefined` si no. Un atributo con `undefined` no se escribe, así que el HTML no queda con atributos vacíos. `columnasDe` devuelve la clase que dice cuántas columnas ocupa el campo (`l-columns__area--span2` en el alta, `l-columns__area--span2@tablet` en la edición), y un texto vacío si no lo dice: la colocación sale del catálogo de layouts y no de un estilo en línea. Cada método se lee como una frase con un `if` y un `return`.

### La base común de los diálogos de edición

**¿Qué hace `DialogoEdicion`?**
Es el componente con lo común de los diálogos de edición (`<hg-dialogo-edicion>`). Lo usan los tres: comunidad, provincia y municipio. Pone el marco `hg-dialogo`, el formulario en modo edición, los datos en campos desactivados y el botón «Borrar». Se ocupa de:

- Guardar. Si va bien, el diálogo sigue abierto, «Guardar» se apaga y avisa con `guardado` del objeto guardado. Si falla, sale el aviso con el motivo y no se pierde lo escrito.
- Borrar. Pide confirmación. Si va bien, el diálogo se cierra con `ref.close(true)`. Si falla, sale el aviso y sigue abierto.
- Preguntar «¿Descartar los cambios?» si se cierra con cambios sin guardar.

**¿Qué recibe y qué avisa?**

| | Qué es |
|---|---|
| `titulo` | El nombre guardado. |
| `subtitulo` | Texto pequeño sobre el título que dice qué es («Comunidad autónoma»). |
| `textoBorrar` | El texto del botón que borra («Borrar comunidad»). |
| `campos` | Los campos del formulario. |
| `datos` | Los datos que no se editan (`etiqueta`, una función `valor` y, si hace falta, `columnas`). |
| `guardar` | Una función que hace la petición de guardar y devuelve el objeto guardado. |
| `borrar` | Una función que hace la petición de borrar. |
| `confirmacionBorrado` | Una función que da el texto de la confirmación. |
| `(guardado)` | Avisa con lo que devolvió la API. |
| Contenido entre las etiquetas | Se proyecta debajo de los botones: la tabla de lo que contiene. |

**¿Por qué `datos` y `confirmacionBorrado` son funciones y no valores?**
Para que usen siempre lo más reciente. Un número que llega de una petición (los municipios de una provincia) o el nombre guardado después de editar se leen cuando se pintan o cuando se pulsa «Borrar», y no cuando se crea el diálogo.

**¿Cómo lo usa cada diálogo?**
Cada diálogo de entidad rellena esos huecos y proyecta su tabla:

| Diálogo | Ancho | Campos (columnas) | Datos desactivados (columnas) | Tabla proyectada |
|---|---|---|---|---|
| `ComunidadDialogo` | 640 px | Código (1) | Provincias (2) y Municipios (2) | Provincias, con «Añadir provincia» |
| `ProvinciaDialogo` | 640 px | Código (1) y Comunidad, una lista (3) | Municipios (1) | Municipios, con «Añadir municipio» y paginador |
| `MunicipioDialogo` | 640 px | Código (1) y Provincia, una lista (2) | Comunidad (2) | Ninguna |

En los tres, el nombre se escribe en el título. Cada línea suma las 5 columnas de la rejilla.

**¿Por qué una base común y un diálogo por entidad, y no tres diálogos independientes?**
Guardar, borrar, avisar y preguntar al cerrar se repetirían tres veces. Con la base se escriben una vez, y cada diálogo solo dice lo suyo: sus campos, sus peticiones y su tabla. El profesor ya ha dado por buena esa forma de organizarlo.

**¿Por qué hay un servicio por diálogo (`ComunidadDialogoService`...)?**
Para no repetir en cada pantalla el código que lo abre: la página llama a `abrir(comunidad)` y recibe un `Observable` que emite cuando se cierra (`afterClosed()`). Los tres servicios de edición ponen `width: 'var(--hg-sys-width-23)'` (640 px). Los de comunidad y provincia ponen además `minHeight: 'var(--hg-sys-width-22)'` (540 px) y `position: { top: '5vh' }`, para que la ventana no encoja ni se mueva mientras llega la lista. El alta, el aviso y la confirmación usan los 480 px de `app.config.ts`.

**¿Por qué se ven los totales de provincias y municipios en el diálogo de la comunidad?**
Las provincias salen de la tabla. Los municipios son la suma de los de cada provincia: se pide a cada una una página de un solo municipio (`contarDeProvincia`) y se queda con el total que informa la API. Se vuelven a calcular cada vez que llega una lista de provincias nueva.

**¿Cómo se suman los municipios de una comunidad?**
Con un `effect` en el constructor de `ComunidadDialogo`. Cada vez que llega una lista de provincias, pone el total a 0, hace una petición por provincia y en cada respuesta suma el número al total. El campo «Municipios» queda vacío hasta que han llegado todas las respuestas (cuenta las que faltan con una señal) para no enseñar una suma a medias: son 9 peticiones como mucho (Castilla y León, la comunidad con más provincias). Si una petición falla, el total queda con la suma de las demás. Es el mismo patrón que Salva usa en `product-edit.ts`: un `effect` que lee una señal, hace `subscribe` y limpia con `onCleanup`.

**¿Qué pasa si llega otra lista de provincias antes de que terminen las peticiones?**
Se cancelan. El `effect` recibe `onCleanup`, que se ejecuta justo antes de volver a lanzar el `effect` y cuando se destruye el diálogo. Ahí se hace `unsubscribe()` de cada petición, para que una respuesta vieja no se sume a la lista nueva.

**¿De dónde salen la provincia y la comunidad en el diálogo del municipio?**
El municipio solo trae el `id` de su provincia (`provinciaId`). Se piden todas las provincias (`ProvinciaApi.listar()`) para la lista, y cada una trae su `comunidadId`. Con la provincia elegida en la lista se pide su comunidad (`ComunidadApi.leer`) para mostrar el nombre. Si se elige otra provincia, se pide la suya.

**¿Cómo sabe el diálogo qué provincia se está eligiendo, antes de guardar?**
Con `valor('provinciaId')`: `hg-formulario` da el valor de ahora de un campo y `DialogoEdicion` lo pasa a quien lo usa, que llega a él con `viewChild`. Lee una señal, así que la petición de la comunidad se repite sola al cambiar la lista.

**¿Por qué hay métodos con nombre como `nombreDeComunidad()` o `numeroDeMunicipios()`?**
Para no escribir un ternario con `hasValue()` dentro de otra expresión. Cada método dice con un `if` qué pasa mientras la petición no ha llegado (vacío, `undefined` o una lista vacía) y con un `return` qué se devuelve cuando ya llegó. Se leen en orden, como una frase.

### Los diálogos en una columna

**¿Cómo es un diálogo de edición por dentro?**
De arriba abajo: el título, los campos en una línea, los botones y, en comunidad y provincia, la lista con su título y su botón de alta. Los tres se ven igual.

**¿Por qué una sola columna?**
Es como el diseño en lista del mockup, que al profesor le gusta más que dos columnas. Se lee de arriba abajo, sin partir el diálogo en dos, y los tres diálogos quedan iguales. El precio es que en un portátil de poca altura hay que bajar un poco para ver los últimos municipios y el paginador.

**¿Por qué se separa con espacio y no con líneas?**
Porque las cosas que están juntas se ven como un grupo, y un hueco más grande ya dice que empieza otro. Las líneas añaden ruido y hacen que el diálogo parezca recargado. La idea es del libro *Refactoring UI*: más hueco entre grupos que dentro de cada grupo.

**¿Qué huecos hay?**

| Entre | Hueco |
|---|---|
| Una etiqueta y su campo | 4 px |
| El título de la lista y la tabla | 16 px |
| El título del diálogo, los campos y los botones | 24 px |
| Los botones y la lista | 48 px |

Se ponen con clases de layout (`l-flex--gap-*`) en el HTML.

**¿Por qué las tablas sí conservan las líneas?**
Porque hacen otra cosa. No separan grupos: separan las filas de una misma lista y ayudan a seguir una fila desde el código hasta el nombre. El mockup también las tiene. Las líneas que se han quitado son las dos del diálogo: la de debajo del título y la de encima de la lista.

**¿Por qué la edición usa 5 columnas y el alta 3?**
El alta tiene pocos campos en 480 px: el código ocupa una columna y el nombre dos, así que con 3 basta. La edición, en 640 px, pone en la misma línea el código, los datos y las listas, que necesitan anchos distintos; con 5 columnas se reparten mejor (1, 2 y 2, o 1, 1 y 3). Lo decide el método `rejilla()` de `hg-formulario`, que además pone 16 px entre columnas en la edición y 24 en el alta.

**¿Qué pasa en una pantalla estrecha?**
En la edición, por debajo de 768 px (el punto de corte `tablet`) los campos van uno debajo de otro.

**¿Cómo no queda un hueco vacío en el diálogo del municipio?**
`DialogoEdicion` deja debajo de los botones una caja para la lista. El municipio no tiene lista, así que la caja queda vacía, y la clase `l-flex__area--oculto-vacio` la oculta cuando no tiene nada dentro (`:empty`). Así no suma los 48 px de separación.

**¿Por qué los municipios van de 8 en 8?**
Para que el diálogo no sea muy alto. El precio es que hay más páginas.

### Tests

**¿Qué prueban los tests?**
Los diálogos de comunidad, provincia y municipio tienen tests de que enseñan sus campos y su tabla, de que al guardar envían el código y el nombre y siguen usando el `id`, y de abrir lo de dentro (una provincia o un municipio) y volver a pedir la tabla al cerrarse. El de comunidad prueba también que al recargar las provincias no se suman respuestas antiguas. El de provincia prueba que, si la página queda vacía, vuelve a la anterior sin que la tabla se quede en blanco mientras llega, y que el total no baja a 0 mientras carga otra página. La página prueba abrir una fila y el botón «Añadir comunidad». `Formulario`, `Tabla`, `Columna`, `Boton` y `DialogoEdicion` tienen sus propios tests. Son 86 en 20 ficheros, contando el que comprueba que no haya medidas a mano. El del municipio prueba además cambiar de provincia, y el de su alta, crear sin código y el 409. Las altas de comunidad y provincia prueban qué se envía a la API. No hay tests E2E: van en otro issue. Es el punto más débil.

**¿Por qué los tests usan `provideHttpClientTesting()`?**
Para que no se hagan peticiones reales en el test.

**¿Por qué no usan `await fixture.whenStable()` con una petición pendiente?**
La petición se queda sin respuesta y `whenStable()` no terminaría.

### Estilos y escritorio

**¿Por qué las medidas no se escriben en píxeles?**
Porque un valor de diseño solo existe en `s01_utilities/` y lo demás usa las variables `--hg-*`. Así una medida se cambia en un solo sitio. En TypeScript también: un diálogo recibe `width: 'var(--hg-sys-width-23)'`. Los 640 px no existían y se añadieron al final de la lista `$widths`, para que los demás tokens no cambiaran de número.

**¿Cómo se comprueba esa regla?**
Con un test, `medidas-con-token.spec.ts`: lee los ficheros de `src/app` y `src/styles` y falla si alguno, fuera del catálogo, escribe `px`, `rem` o `em`. Dice el fichero y la línea. No comprueba colores ni letra, y permite `vw`, `vh` y los comentarios.

**¿Se puede usar la aplicación en un móvil?**
No bien. Es un panel de escritorio: el menú lateral está siempre fijo (ADR-11) y el listado se sale por la derecha. Los diálogos sí se adaptan. Para hacerla responsive habría que añadir un modificador de `l-app` que esconda el menú y un botón que lo abra.

**¿Por qué los botones del paginador se desactivan en vez de desaparecer?**
Para que no se muevan de sitio al llegar a la primera o a la última página.

**¿Por qué los diálogos lanzan un error si no hay `id`?**
El modelo tiene `id?`, porque un alta todavía no lo tiene. Un diálogo de edición siempre es de algo ya guardado, así que se comprueba una vez en el constructor y después `id` es un `number`, sin usar `!`.

### Límites que me pueden señalar

**¿Dónde está el login?**
No está hecho. El backend de territorios no lo pide.

**¿Qué le falta a la pantalla?**
- Dos clics seguidos en «Guardar» podrían enviar dos peticiones.
- Si una tabla de un diálogo no carga, sale un mensaje pero no hay botón para reintentar.
- No se puede enlazar a una provincia por su dirección.
- No hay buscador, orden ni selector del tamaño de página.
- Falta probarlo con el backend real.
- No tiene versión para móvil: el menú lateral está siempre fijo.

## Componentes genéricos

Código en `frontend/src/app/shared/ui/componentes/`.

### Qué se ha hecho

**¿Qué componentes genéricos hay?**

| Componente | Qué recibe | De qué avisa |
|---|---|---|
| `hg-tabla` | `filas` (el recurso) y, entre sus etiquetas, las columnas | `enlace`, al pulsar una fila |
| `hg-columna` | `campo`, `titulo`, `tipo` y `click` | Nada |
| `hg-formulario` | `campos` y `modo` (`alta` o `edicion`) | `guardar` |
| `hg-paginador` | `total`, `tamano` y `pagina` | Cambia `pagina` |
| `hg-dialogo` | `titulo`, `subtitulo`, `editable` y el contenido | `cerrar` (la ×) y `tituloChange` (al escribir en el título) |
| `hg-dialogo-edicion` | Lo que se explica en «La base común de los diálogos de edición» | `guardado` |
| `button[hgBoton]` | `tipo`, las clases `c-boton*` y el `disabled` nativo | Nada: el `(click)` es el del propio `<button>` |
| `hg-icono` | `nombre` | Nada |

**¿Por qué están en `shared/ui/componentes/`?**
Porque no saben nada de comunidades ni de la fábrica: sirven para cualquier pantalla.

### La tabla y sus columnas

**¿Cómo se escribe una tabla?**

```html
<hg-tabla [filas]="comunidades" (enlace)="abrirComunidad($event)">
  <hg-columna campo="codigo" titulo="Código" tipo="texto" />
  <hg-columna campo="nombre" titulo="Comunidad" tipo="texto" click="true" />
</hg-tabla>
```

Las de provincias y municipios son iguales, cambiando el recurso, el método y el título.

**¿Por qué las columnas van en el HTML y la lógica en el `.ts`?**
Es el criterio del profesor: el HTML dice qué se ve y el `.ts`, cómo se consigue. Leyendo el HTML se sabe qué columnas tiene la tabla sin abrir otro fichero, y lo difícil (la carga, el error y las páginas) está en un solo sitio, `tabla.ts`, en métodos pequeños con nombre.

**¿Qué es `hg-columna`, si no dibuja nada?**
Un componente con la plantilla vacía que solo guarda cómo es una columna: el campo, el título, el tipo y si es pulsable. Quien dibuja es `hg-tabla`, que lee esos datos.

**¿Qué hace `contentChildren`?**
`contentChildren(Columna)` da a `hg-tabla` una señal con la lista de los `hg-columna` que se han escrito entre sus etiquetas, en ese orden. Con ella hace las cabeceras y las celdas. No es `<ng-content />`: no pone esas etiquetas en pantalla, solo lee sus datos.

**¿Por qué la tabla recibe el recurso y no la lista?**
Porque el recurso sabe si hay datos o si ha fallado, y la lista sola no. Con el recurso entero, `hg-tabla` muestra ella la carga y el error, y las pantallas no repiten esa lógica.

**¿Cómo entiende una página?**
Las comunidades y las provincias llegan como una lista, y los municipios como una página (`{ content, page }`). El método `leerFilas()` pregunta con `Array.isArray()`: si es una lista, la devuelve; si no, devuelve su `content`. La tabla declara su propio tipo `Pagina<T>`, solo con `content`, porque `shared/ui/` no puede importar de `api/`.

**¿Por qué al cambiar de página no desaparece la tabla?**
Porque mientras llega la nueva el recurso no tiene valor. `hg-tabla` guarda las últimas filas en un `signal`, `ultimasFilas`, y un `effect` solo lo cambia cuando hay datos (`hasValue()`). Hasta entonces se ven las anteriores.

**¿Por qué `campo="nombre"` no lleva corchetes y `[filas]` sí?**
Sin corchetes se pasa el texto tal cual. Con corchetes, lo de dentro de las comillas es código: `[filas]="comunidades"` pasa lo que hay en la variable `comunidades`, no la palabra. Si hay corchetes, hay algo del `.ts` detrás.

**¿En qué se diferencia del código del profesor?**
El suyo era `<hg-columna [campo]="'nombre'" [titulo]="'Nombre'" [tipo]="'texto'" click="true" />`. Hace lo mismo: `[campo]="'nombre'"` es código que devuelve el texto `'nombre'` (por eso las comillas simples). Sin corchetes se lee mejor y no parece que haya una variable detrás. En el listado, además, el título es «Comunidad».

**¿Por qué `click="true"` llega como booleano, si es un texto?**
Porque la entrada usa `booleanAttribute`, que convierte el texto en `true` o `false`. Si no se escribe `click`, vale `false`.

**¿Para qué está `tipo`, si solo admite `'texto'`?**
Para pintar de otra forma una fecha o un precio cuando haga falta. Hoy el código y el nombre son textos, así que es el valor por defecto y la tabla no hace nada distinto según el tipo.

**¿Qué se pierde al escribir las columnas en el HTML?**
Un `campo` mal escrito ya no da error al compilar: `campo` es un texto cualquiera y la celda sale vacía. En `tabla.ts`, `valor()` lo trata como una clave de la fila (`as keyof T`), pero eso es fiarse de lo escrito, no comprobarlo.

### Los botones

**¿Por qué el botón es `button[hgBoton]` y no una etiqueta `<hg-boton>`?**
Porque así el elemento real sigue siendo el `<button>` nativo, con su `disabled`, su foco y su `click`, y el componente solo le añade lo común: la clase `c-boton`, el `type="button"` por defecto; el SCSS de `c-boton` centra el icono y el texto. Es el componente de atributo del tema 12 de DIW. La versión anterior era una etiqueta `<hg-boton>` con un `<button>` dentro y tenía que copiar las clases al crearse (`ngOnInit`) y ocultar el `<button>` con un parche en el SCSS hasta que las recibía. Va en `shared/ui/componentes/`, como pidieron en clase para los botones base, y un cambio en el SCSS de `c-boton` afecta a todos.

**¿Cómo llegan las clases `c-boton*` al `<button>`?**
Se escriben en el propio `<button>`. El `host` del componente pone `class: 'c-boton'`, y Angular las fusiona con las que escribe quien lo usa, también las que cambian después con `[class.x]`. Ya no hay copia.

**¿Qué pasa si se olvida importar `Boton`?**
No hay error: Angular deja el `<button>` como un elemento normal y sale sin estilos. Es el precio de un selector de atributo, y por eso `Boton` está en el `imports` de cada componente que lo usa.

**¿Por qué `type="button"` por defecto?**
Porque un `<button>` dentro de un `<form>` envía el formulario si no se dice otra cosa. El host pone `type="button"`; con `tipo="submit"` se pide el envío a propósito.

**¿Cómo se escribe un botón?**
Con `<button hgBoton>` y las clases del bloque `c-boton` (la base la pone el host):

```html
<button hgBoton class="c-boton--size-m c-boton--importancia-terciaria c-boton--funcion-peligrosa" (click)="borrar()">Borrar</button>
```

| Clase | Qué hace |
|---|---|
| `c-boton--size-m` | El tamaño. |
| `c-boton--importancia-primaria`, `-secundaria`, `-terciaria` | La importancia: relleno de color, relleno suave o solo texto. |
| `c-boton--funcion-peligrosa` | Cambia las variables de color por las del color de peligro, es decir, rojo. |

**¿Cómo se pone rojo el botón de borrar?**
Con la clase `c-boton--funcion-peligrosa`, que cambia las variables de color del bloque `c-boton` por las del color de peligro. La confirmación la usa en el botón que confirma (primario rojo) y «Borrar» del diálogo de edición la usa como terciario rojo.

**¿Cómo se apaga un botón?**
Con `[disabled]="true"`, el atributo nativo del `<button>`. Un botón apagado no recibe el clic, así que no hace falta ningún apaño.

**¿Qué hace falta en un botón que es solo un icono?**
Escribir a mano `aria-label` y `title` para que se sepa qué hace, y dentro un `<hg-icono nombre="close" />`, sin clases: el host del icono ya pone `c-icono`.

**¿Por qué los botones no llevan clases `l-flex`?**
Porque un botón siempre centra su icono y su texto, y eso es parte del botón, no de su lugar en la página. El SCSS de `c-boton` los centra con `display: inline-flex` y un `gap`. Así el host es solo `class: 'c-boton'` y nadie copia una cadena de clases `l-flex` que nunca cambia. Además, en cada etiqueta solo puede haber una clase de bloque, y `c-boton l-flex` eran dos.

**¿Por qué el botón no es el de Angular Material, si ya usáis Material en los diálogos?**
Porque el botón de Material trae su propio aspecto, y habría que cambiárselo para que se vea como el diseño del proyecto, que ya tiene su bloque `c-boton` en los estilos. Eso complica el código mucho más que escribir un `button[hgBoton]` de unas quince líneas. Además, un botón propio con clases BEM es lo que se ve en clase de diseño: el HTML y el SCSS usan los mismos nombres. Un botón de Material en unos sitios y el nuestro en otros daría dos aspectos distintos en la misma pantalla. Por eso el botón es siempre nuestro, también dentro de los diálogos de Material.

### Los iconos

**¿De dónde salen los iconos?**
Son trazos SVG propios, en [icono.ts](/frontend/src/app/shared/ui/componentes/icono/icono.ts). `<hg-icono nombre="edit" />` pinta el trazo que se llama como se escribe.

**¿Por qué `hg-icono` es una etiqueta con `nombre` y no un atributo sobre un `<svg>`?**
Porque una etiqueta propia con un `input` es lo que se ha visto en clase: es un componente como los demás. El `<svg>` está dentro de la plantilla del icono, con su `viewBox`, el color `currentColor` y `aria-hidden`. Antes el componente se ponía como atributo de un `<svg>`, y eso no se ha visto en clase.

**¿Qué pasa si escribo un nombre de icono que no existe?**
No compila. `NombreIcono` es una unión de textos (`'mapa' | 'close' | 'edit' | ...`), y `nombre` solo acepta uno de ellos.

**¿De dónde sale el tamaño del icono?**
De la clase `c-icono`, que pone el host de `hg-icono` (con `c-icono--size-s` se pide el pequeño). `hg-icono` es una caja `inline-flex` y el `<svg>` la llena al 100 %. El color es el del texto de alrededor.

### Cómo funciona

**¿Qué es `input()`?**
Un dato que el componente recibe de quien lo usa. Se lee llamándolo: `campos()`. Con `input.required` es obligatorio ponerlo, como el `nombre` de `hg-icono`.

**¿Qué es `<ng-content />`?**
El hueco donde el componente pone lo que se escribe entre sus etiquetas. En `hg-dialogo` se proyecta el contenido del diálogo, y en `hg-dialogo-edicion` la tabla. Se llama proyección de contenido. `hg-formulario` tiene dos huecos con nombre, `[hgFormularioDatos]` y `[hgFormularioAccionIzquierda]`, para poner los datos desactivados y el botón «Borrar» en su sitio. `hg-dialogo-edicion` tiene además un `<ng-content />` para la lista de lo que contiene.

**¿Qué es `output()`?**
Un aviso del componente hacia quien lo usa. Con `enlace.emit(fila)` la tabla avisa, y el diálogo lo recoge con `(enlace)="abrirProvincia($event)"`. La × de `hg-dialogo` hace lo mismo con `cerrar`.

**¿Qué es `model()` en el paginador y en el título?**
Un `input` que el componente también puede cambiar. En el paginador, `[(pagina)]="pagina"` enlaza en los dos sentidos: el diálogo pasa la página y el paginador la cambia con los botones, y el `httpResource` que la lee vuelve a pedir los datos. `hg-dialogo` hace lo mismo con el `titulo`.

**¿Si dos diálogos usan `hg-formulario` a la vez, se mezclan?**
No. Cada etiqueta crea un componente distinto, con sus datos, sus valores y su propio `id` (`formulario-1`, `formulario-2`...).

**¿Qué es la `<T>` de `Tabla<T>`?**
Un tipo genérico: la tabla sirve para comunidades, provincias o cualquier otra cosa. Angular saca la `T` del recurso que se pasa en `[filas]`, y así `(enlace)` avisa con una fila de ese tipo. Lo que ya no se comprueba con `T` es el nombre de las columnas (se explica en «La tabla y sus columnas»).

**¿Qué es `computed()`?**
Un valor que se calcula a partir de otros y se actualiza solo. `hg-formulario` lo usa para `hayCambios` (compara los valores de ahora con los guardados) y `hg-paginador` para el texto «1 – 8 de 266» y la última página.

**¿Cómo elige el mensaje de error?**
El método `mensaje()` se lee en pasos: si el campo no tiene errores, devuelve vacío; si no se ha tocado ni se ha intentado guardar, devuelve vacío; si no, devuelve el texto del primer error (`required`, `pattern`, `maxlength`...), que saca de `errores`.

### Límites que me pueden señalar

**¿Qué no hacen todavía?**
- El formulario solo tiene campos de texto y listas.
- La tabla no ordena ni busca.

**¿Todos los formularios usarán el genérico?**
No. Los sencillos sí. Uno con campos que dependen de otro, fotos o líneas que se añaden se escribe aparte.

## Provincias y municipios dentro de los diálogos

Código en `frontend/src/app/features/territorio/dialogos/`.

### El listado por páginas

**¿Por qué los municipios van por páginas?**
Hay más de 8.000, y la API los da por páginas. Se piden de 8 en 8 (`TAMANO_PAGINA`, en `api.ts`).

**¿Cómo se pide otra página?**
El paginador cambia la señal `pagina` del diálogo de la provincia, y el `httpResource`, que la lee, vuelve a pedir los datos.

**¿Cómo se guarda el total del paginador?**
En un `signal`, `total`, que empieza en 0. Un `effect` del constructor de `ProvinciaDialogo` lo actualiza solo cuando hay datos (`hasValue()`): guarda `page.totalElements`. Mientras carga otra página no hay datos, el `effect` no hace nada y `total` conserva el valor anterior. Sin eso, al cambiar de página el total bajaría a 0 y el paginador se descuadraría. También de ese total sale el número de municipios que enseña el diálogo.

**¿Por qué un `effect` para el total, si Angular aconseja `linkedSignal` para estas cosas?**
`linkedSignal` es justo la herramienta pensada para eso: un valor que se calcula a partir de otro y que se puede cambiar a mano. Pero no se ha visto en clase (está en la carpeta «No lo veremos» del temario de Salva) y sería más difícil de defender. Lo que hace falta aquí se consigue con piezas conocidas: un `signal` guarda su valor hasta el siguiente `set`, y un `effect` (como el de `product-edit.ts` de Salva) lo actualiza cuando llegan datos. Se pierde un poco de elegancia, pero se entiende leyéndolo en orden y se explica sin nombres nuevos. Una respuesta corta: «Un `computed` no recuerda su valor anterior, y `linkedSignal` no lo hemos dado; un `signal` y un `effect` hacen lo mismo y sí».

**¿Por qué el paginador está fuera de la tabla?**
Va debajo de la tabla, a la derecha. Está fuera para que no desaparezca si falla la carga de una página: la tabla cambia sus filas por el mensaje de error y el paginador sigue debajo.

**¿Por qué el paginador es nuestro y no el de una librería?**
Material se usa solo para los diálogos. `hg-paginador` es un componente pequeño con el texto «1 – 8 de 266» y los botones de anterior y siguiente, hecho con las clases de los estilos.

### Los diálogos y la tabla

**¿En qué se parecen los tres diálogos?**
Tienen la misma forma: título con el nombre, campos y datos en una línea, «Borrar» y «Guardar», y la tabla de lo que contiene (el municipio no tiene). Quien entiende uno entiende los otros.

**¿Cómo se llega de una comunidad a una provincia y a un municipio?**
Se pulsa una fila de la tabla. La tabla avisa con `enlace` y el diálogo abre el de esa provincia o municipio con su servicio (`ProvinciaDialogoService`, `MunicipioDialogoService`), encima del actual. Se cierran de uno en uno.

**¿Cómo se actualiza la tabla de debajo cuando cierro un diálogo?**
El servicio devuelve un `Observable` (el `afterClosed()` de Material) que emite al cerrarse el diálogo. Quien lo abrió se suscribe y vuelve a pedir su tabla con `reload()` (si es la provincia, la misma página de municipios). Así se ve el nombre nuevo, el código nuevo o que se ha borrado.

**¿Qué diferencias hay entre los formularios del alta?**

| | Provincia | Municipio |
|---|---|---|
| Código (opcional) | 2 dígitos | 5 dígitos |
| Al crear se envía | `codigo`, `nombre` y `comunidadId` | `codigo`, `nombre` y `provinciaId` |

La comunidad o la provincia son las del diálogo desde el que se pulsa «Añadir provincia» o «Añadir municipio».

**¿Tiene que empezar el código del municipio por el de su provincia?**
Ya no. El backend de territorios no lo exige, porque la provincia se guarda en `provinciaId`, así que se quitó el validator propio del prefijo.

### El borrado

**¿Qué pasa al pulsar «Borrar»?**
Sale la confirmación con el nombre guardado («Borrar provincia», «¿Borrar la provincia "Teruel"?», «Borrar»). Si se acepta, `DialogoEdicion` llama a `borrar()` y, si va bien, cierra el diálogo con `ref.close(true)`. Al cerrarse, la tabla de debajo se vuelve a pedir y ya no está la fila.

**¿Por qué hay dos `subscribe`, uno en cada método?**
`alBorrar()` pide la confirmación y espera la respuesta del usuario. Si se acepta, llama a `borrarYCerrar()`, que hace la petición y espera la del servidor. Están en dos métodos para no tener un `subscribe` dentro de otro.

**¿Qué pasa si no se puede borrar?**
Sale el aviso con el motivo y el diálogo sigue abierto. Tanto el backend real como json-server rechazan con un 409 borrar una comunidad con provincias o una provincia con municipios.

**¿Por qué no se apaga «Borrar» si tiene hijos?**
Con los datos del INE saldría casi siempre apagado, y el usuario no sabría por qué. Es la API la que decide la regla, y la pantalla avisa si falla.

**¿Qué pasa si borro el único municipio de la última página?**
La tabla se vuelve a pedir en la misma página y llega vacía. Como no es la primera, el mismo `effect` que guarda el total resta uno a `pagina`, y se ve la página anterior. Si era la primera, se queda en ella, sin filas.

**¿Y la tabla no se queda vacía mientras llega la página anterior?**
No. Al llegar la página vacía hay dos `effect` pendientes: el de `ProvinciaDialogo` y el de `hg-tabla`. Se ejecuta antes el del diálogo, que cambia `pagina`; con eso el recurso vuelve a estar cargando y ya no tiene valor. Cuando le toca al de `hg-tabla`, `hasValue()` es `false` y no guarda la lista vacía: siguen las filas anteriores hasta que llegan las nuevas. Como depende del orden, hay un test en `provincia-dialogo.spec.ts` que lo comprueba.

### El título editable

**¿Cómo se cambia el nombre desde el título del diálogo?**
El título de `hg-dialogo` es un `model`. Con `editable` se dibuja como un `<textarea>` de una fila con `[(ngModel)]`. Parece un título y se ve el campo al pasar el ratón o al escribir. `hg-dialogo-edicion` lo enlaza así: `[titulo]="titulo()"` para pintar el nombre guardado y `(tituloChange)="alEscribirTitulo($event)"` para enterarse de lo que se escribe.

**¿Por qué un `textarea` y no un `input`?**
Porque un `input` no pasa de línea y un nombre largo se cortaba. Con `field-sizing: content` el `textarea` mide lo que mide el texto y crece hacia abajo si no cabe. Intro no escribe un salto de línea: `(keydown.enter)` llama a `preventDefault()`, porque el nombre es de una sola línea.

**¿Qué pasa con el campo «Nombre» del formulario?**
Es el mismo dato, así que no se repite: el campo `nombre` lleva `enTitulo`, el formulario no lo dibuja (solo enseña su error si está vacío) y `alEscribirTitulo()` copia lo que se escribe en el título a ese campo con `poner()`. Guardar, «Guardar» apagado sin cambios y la pregunta de descartar funcionan igual, porque el campo sigue en el formulario. Al guardar, el título pasa a enseñar lo guardado.

**¿Cómo se separa la lista del formulario?**
Con espacio: 48 px entre los botones y la lista, más que entre el título, los campos y los botones. No hay ninguna línea.

**¿Por qué «Añadir municipio» está arriba y no abajo con el paginador?**
Porque la acción va junto a lo que modifica, encima de la tabla, como en Carbon (IBM) y PatternFly (Red Hat). Abajo solo va la paginación, y en móvil no hay que pasar toda la lista para llegar al botón.

## Lo difícil que queda, con palabras sencillas

Lo que no está igual en los apuntes de Salva (o de Lorenzo para los estilos), y cómo explicarlo. La regla del proyecto: entre dos formas que funcionan, la que se pueda explicar.

### Qué se parece a Salva y qué no

| Pieza | Parecido en los apuntes | Lo que no está en los apuntes |
|---|---|---|
| `effect` con `subscribe` y `onCleanup` | `product-edit.ts` de Salva, con el mismo patrón | Usarlo para sumar varias peticiones |
| `toSignal(valueChanges)` | `product-edit.ts` | Nada: es igual |
| `httpResource` | `customers-api.service.ts` | Nada |
| `MatDialog.open()` desde un servicio | Clase del 4 de diciembre, un servicio por diálogo | `MAT_DIALOG_DATA`, `MAT_DIALOG_DEFAULT_OPTIONS` y los eventos del `MatDialogRef` |
| `BaseCrud<T>` | Clase del 14 de diciembre | Los genéricos en `hg-tabla` y `Partial<T>` |
| `hg-columna` y `contentChildren` | Las tablas configurables van en `shared/` | `contentChildren` y `booleanAttribute` |
| `FormRecord` | Salva usa `FormGroup` y `FormArray` | `FormRecord` |
| `l-*` y `c-*` | Apuntes de layouts de Lorenzo | Que un `c-*` no decida su lugar en la página es una regla del proyecto, no de los apuntes |

### Los diálogos con Material

**¿Qué es `MatDialog`?**
El servicio de Angular Material que abre ventanas modales. Se le dice qué componente poner dentro y qué datos darle, y se ocupa de lo difícil: la cortina, el foco, Escape, apilar varias y crear el componente. Es lo que se enseñó en clase el 4 de diciembre: cada diálogo tiene un servicio que llama a `MatDialog.open()`.

**¿Qué es `MAT_DIALOG_DATA`?**
La forma de que el diálogo reciba los datos con los que se abrió. El servicio los pasa con `open(Componente, { data })`, y el componente los pide con `inject(MAT_DIALOG_DATA)`. Es como un `input()`, pero para componentes que no se escriben como etiqueta. No está en los apuntes con ese nombre: se explica como «los datos que me pasa quien me abre».

**¿Qué es `MatDialogRef`?**
El mando de una ventana abierta. El componente lo pide con `inject(MatDialogRef)` y llama a `ref.close(valor)` para cerrarla y devolver un resultado. `DialogoEdicion` lo usa además para escuchar el clic fuera y las teclas.

**¿Qué es `afterClosed()`?**
Un `Observable` que emite una vez, cuando se cierra el diálogo, con el valor que se pasó a `close()` (o `undefined` si se cerró sin valor). Es como un `subscribe` normal: se pide y se espera la respuesta. Se parece a los `subscribe` de las peticiones `HttpClient` que ya se saben.

**¿Qué son los tipos de `open<Componente, Datos, Resultado>(...)`?**
Son genéricos: el componente que se abre, los datos que recibe y lo que devuelve al cerrarse. Con ellos TypeScript avisa si los datos no son del tipo que el diálogo espera.

**¿Cómo adaptáis el aspecto de Material al del proyecto?**
No se instala ningún tema de Material para toda la aplicación. De Material solo se usa la ventana: el contenido, los botones y el título son nuestros (`hg-dialogo`, `button[hgBoton]`). La ventana recibe la clase `c-ventana` y su fondo la clase `c-cortina`, con `panelClass` y `backdropClass`. Esas clases están en los estilos del proyecto y usan las variables `--hg-*`. Las opciones comunes se escriben una sola vez en `app.config.ts` con `MAT_DIALOG_DEFAULT_OPTIONS`.

**¿Por qué Material solo para los diálogos?**
Porque una ventana modal es lo más difícil de hacer bien a mano: el foco que entra y vuelve, Escape, apilar varias, la cortina, bloquear el scroll de atrás y crear el componente de dentro. Se probó a hacerla con el `<dialog>` nativo y salían unas 130 líneas con técnicas que no se han visto en clase. Con `MatDialog` es lo que se enseñó en clase y hay mucho menos código propio. En cambio, la tabla, el formulario, el paginador, el botón y los iconos son HTML sencillo con las clases del proyecto: adaptar los de Material al diseño sería más trabajo y más cosas que explicar. Si algún día hace falta un calendario o un buscador con sugerencias, se volvería a valorar usar Material para esa pieza. Está en la decisión ADR-08 de la wiki.

**¿Qué es `disableClose`?**
Una opción de Material que le dice que no cierre el diálogo solo al pulsar fuera o Escape. `DialogoEdicion` la activa porque necesita preguntar antes si hay cambios. Después escucha por su cuenta `backdropClick()` (el clic fuera) y `keydownEvents()` (las teclas), y decide.

### Genéricos, formularios y señales

**¿Qué es un genérico, con una frase?**
Un tipo «con un hueco»: la clase se escribe una vez y quien la usa dice con qué tipo trabaja. `BaseCrud<Comunidad>` es una `BaseCrud` donde `T` es `Comunidad`.

**¿Qué diferencia hay entre `BaseCrud<T>` y `hg-tabla` (`Tabla<T>`)?**
Es el mismo mecanismo. En `BaseCrud<T>`, `T` es el tipo de dato que lee y escribe la API. En `Tabla<T>`, `T` es el tipo de cada fila. En `valor()` aparece `keyof T`, que se lee como «una de las claves de `T`». En Salva está el genérico de `BaseCrud<T>` (clase del 14 de diciembre); `keyof` no.

**¿Qué es `FormRecord`?**
Un grupo de controles al que se le añaden campos en marcha, con `addControl`. Es como un `FormGroup` normal (que es lo que se da en clase), pero `hg-formulario` no sabe de antemano qué campos va a tener: los recibe en una lista y crea un control por cada uno en `ngOnInit`. La respuesta corta: «Es un `FormGroup` para cuando los campos no se conocen al escribir el código».

**¿Qué es `toSignal`?**
Convierte un `Observable` en una señal, para leerla en la plantilla o en un `computed` sin hacer `subscribe` a mano. `hg-formulario` lo usa con `valueChanges`, que emite cada vez que cambia un campo, y de ahí sale `hayCambios`. Es el mismo uso que hace Salva en `product-edit.ts`, con `toSignal(this.productForm.valueChanges, ...)`. Se limpia solo al destruir el componente.

**¿Qué es un `effect`?**
Una función que Angular vuelve a ejecutar cada vez que cambia una señal que lee dentro. Sirve para «hacer algo cuando cambia esto», como pedir datos o actualizar otra señal. En `ComunidadDialogo` suma los municipios en `ProvinciaDialogo` guarda el total y en `hg-tabla` guarda las últimas filas.

**¿Qué es `onCleanup` dentro de un `effect`?**
Una función que Angular ejecuta justo antes de volver a lanzar el `effect`, y cuando se destruye el componente. Se usa para deshacer lo del turno anterior. En `ComunidadDialogo`, cada ejecución lanza varias peticiones con `subscribe`, y `onCleanup` las cancela con `unsubscribe()` si llega una lista de provincias nueva. Sin él, una respuesta vieja podría sumarse al total nuevo. En `product-edit.ts` de Salva se hace igual: `effect(onCleanup => { ... })`.

**¿Qué es pasar una función como entrada?**
Que un `input()` no reciba un valor sino una función que se llama más tarde. Pasa en `DialogoEdicion` (`guardar`, `borrar`, `confirmacionBorrado` y el `valor` de cada dato) y en `campoComunidad` (las opciones). Hay dos razones:

- Para que haga algo cuando el usuario lo pide, como `guardar`: la petición no se hace al crear el diálogo, sino al pulsar «Guardar».
- Para que lea siempre lo más reciente, como `datos` o `opciones`: la función se llama al pintar, cuando la señal ya tiene valor.

En los apuntes de Salva no aparece un `input()` que reciba una función; la idea es la misma que la de una función que se pasa a otra para llamarla más tarde. En el código se escribe como `input.required<() => Observable<unknown>>()`, que se lee «una función que no recibe nada y devuelve un `Observable`».

**¿Por qué se pasa `guardar` como función y no se hace la petición dentro de `DialogoEdicion`?**
Porque `DialogoEdicion` es genérico: no sabe si guarda una comunidad, una provincia o un municipio. Cada diálogo de entidad le pasa su propia función. Así el guardado, los avisos de error y la pregunta de cerrar se escriben una sola vez.

### Colocar y ver: layouts y componentes

**¿Qué es un `l-*` y qué es un `c-*`?**
Viene de los apuntes de Lorenzo. Los **layouts** (`l-*`) «solo se dedica[n] a indicar como se colocan otros bloques dentro de él»: ponen cosas en fila, en columna, a los extremos o en rejilla, y no llevan colores ni fuentes. Los **componentes** (`c-*`) son lo que se ve: colores, tipografía, bordes, sombra. Y según los apuntes, «Un componente visual también dice como se organizan sus elementos dentro de la página pero no se dedica en exlusiva a colocar cosas» (la errata es de la página). Por eso un `c-*` puede organizar sus propios elementos por dentro, como el botón con su icono y su texto. Su ejemplo es `l-extremo`, con `l-extremo__izquierda` y `l-extremo__derecha`: dos botones, uno a cada lado, que se quedan en los extremos aunque la página se haga más grande.

**¿Por qué la colocación no va siempre en layouts?**
Depende de qué se coloca. El sitio de un componente en la página lo dice un layout (`l-flex`, `l-columns`, `l-extremo`), y que un `c-*` no decida su propio lugar es una regla del proyecto, no de los apuntes. Pero lo que está dentro del componente y nunca cambia, como el icono y el texto de un botón, lo organiza el propio `c-*`. En cada etiqueta solo puede haber una clase de bloque o de elemento, así que un layout no se mezcla con un componente en la misma etiqueta. Lo normal es que el componente lleve el layout dentro: `c-mensajes`, por ejemplo, anida un `l-extremo`. La excepción que permiten los apuntes es un componente puesto como área de un layout, como `l-extremo__area-derecha c-boton`. Con esto, cambiar una disposición no obliga a tocar el SCSS del componente, y una disposición como «una fila con huecos» se escribe una vez y se reutiliza en todos los sitios. Antes, un botón tenía una clase de otro bloque (algo como un elemento del formulario puesto en el botón «Borrar») para ir a la izquierda: mezclaba las dos cosas y repetía lo que los layouts ya hacen. Ahora «Borrar» va en el área izquierda de un `l-extremo` y «Guardar» en la derecha. Está en la decisión ADR-09 de la wiki.

**¿Y si falta una disposición?**
Se añade al layout (en la capa de layouts de los estilos), nunca al componente.

**¿Cómo están ordenados los ficheros de estilos?**
En capas numeradas, como en el tema 19 de DIW: `s01_utilities` (catálogos y funciones), `s02_vendor`, `s03_base` (reset y variables `--hg-*`), `s04_components` (un fichero por bloque: `_c-boton.scss`, `_c-ventana.scss`...), `s05_layouts` (`l-*`) y `s06_global` (clases `g--*`). Los ficheros de componentes llevan el prefijo `c-` como su bloque, y los globales se agrupan en cuatro: `_g-tipografia`, `_g-espaciado`, `_g-caja` y `_g-color`.

**¿Por qué los tokens semánticos están en un fichero aparte, si los apuntes los juntan?**
Es una decisión del proyecto: `s03_base/_semantic_tokens.scss` (`--hg-sem-*`) queda separado de `_system-tokens.scss` (`--hg-sys-*`), por simetría con la división de `s01_utilities` en catálogo y decisiones. Se sabe que los apuntes los ponen en un solo fichero.

**¿Cambió el CSS al reordenar los ficheros?**
No cambió ninguna regla: el CSS compilado tiene las mismas líneas, solo en otro orden dentro de las clases `g--*` (al agrupar, cada familia pone primero las normales y luego las de pantalla grande). Ninguna se pisa con otra, porque cada clase toca una propiedad distinta.


**¿Hay alguna excepción?**
Ya no hay excepción con el botón: su host es solo `class: 'c-boton'` y el SCSS de `c-boton` centra el icono y el texto con `display: inline-flex` y un `gap`, porque eso es cómo organiza sus propios elementos. Lo que sí se puede ver es un componente puesto como área de un layout, como `l-extremo__area-derecha c-boton`.

**¿Cómo se enseñan los datos que no se editan?**
Como un `<input disabled>`: tienen el mismo aspecto que un campo y se ve que no se editan. Son la comunidad en el municipio y los totales de provincias y municipios en los otros dos. Los totales salen sin separador de miles (por ejemplo, `1248`), porque el número se pone tal cual en el campo.

**¿Por qué la tabla no se mueve al cambiar de página?**
Por dos cosas. La columna del código tiene un ancho fijo, así que la del nombre empieza siempre en el mismo punto. Y en la última página, que trae menos municipios, `hg-tabla` rellena hasta `filasMinimas` con filas invisibles (`c-tabla__fila--relleno`), así que la tabla mide lo mismo y las flechas del paginador no suben.
