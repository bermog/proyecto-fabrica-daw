---
description: Tareas del issue 22 — la disposición fija de cada componente pasa de las clases l-flex del HTML a su SCSS, cada etiqueta queda con un solo bloque, sin cambios en pantalla (comparado píxel a píxel), y se corrigen la guía de estilos, el ADR-09, el ADR-07 y las preguntas de defensa.
---

# Tareas · Cada componente organiza sus propios elementos (issue 22)

Que el SCSS de cada `c-*` diga cómo se ordena por dentro, y que las clases `l-*` queden para colocar cajas y bloques. La pantalla se ve igual que antes. Lo aplica Fernando.

Este plan sustituye al borrador del escritorio, que se ha contrastado con el código y con los apuntes de Lorenzo.

## Intención

Hoy el botón nace con esta cadena, y el icono repite otra parecida en 8 sitios:

```ts
class: 'c-boton l-flex l-flex--inline l-flex--align-items-center l-flex--justify-content-center l-flex--gap-2'
```

```html
<hg-icono class="c-icono l-flex l-flex--inline l-flex__area l-flex__area--fijo" nombre="close" />
```

Cuesta leerla y obliga a copiar en cada uso algo que nunca cambia. Un botón siempre centra su icono y su texto: eso es parte del botón, no de su lugar en la página.

El origen es el ADR-09, que prohíbe a un `c-*` colocar incluso sus propios elementos y lo apoya en los apuntes de Lorenzo. Los apuntes no dicen eso (ver «Contexto»).

Al acabar, el host del botón es `'c-boton'`, un icono se escribe `<hg-icono nombre="close" />` y ninguna etiqueta lleva a la vez una clase `c-*` y un bloque `l-*`.

## Contexto

### Lo que dicen los apuntes

- [Sistema de diseño: BEM](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-bem):
  - El layout «solo se dedica a indicar como se colocan otros bloques dentro de él» y «sirve para organizar los divs dentro de la página».
  - «Un componente visual también dice como se organizan sus elementos dentro de la página pero no se dedica en exlusiva a colocar cosas» (la errata es de la página).
  - «En cada tag solo puede haber una clase de bloque o de elemento». Hoy `c-boton l-flex` la incumple.
  - En su ejemplo grande, un componente que necesita un layout lo lleva **dentro**: `<body class="c-body">` y, dentro, `<div class="l-page">`. Las cajas intermedias de `c-menu` y `c-form` no tienen elemento propio.
- [Sistema de diseño: Layout](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-layout): los `l-*` no llevan colores ni fuentes. Un componente sí puede ser un **área**: `<button class="l-extremo__area-izquierda c-boton">`.
- [Creación de componentes](https://logongas.es/doku.php?id=clase:daw:diw:angular-creacion-componentes): el `.c-boton` lleva `display: inline-block`. Es el único `display` de un `c-*` en estas páginas.
- Que un `c-*` no decida su lugar en la página **no** sale en los apuntes: es una regla del proyecto.

### Lo que hay en el código

- Las rutas de código son de `frontend/src/`. Los componentes están en `app/shared/ui/componentes/`, `app/shared/ui/dialogos/` y `app/shared/common/`, y sus estilos en `styles/s04_components/`.
- `styles.scss` carga `s05_layouts` después de `s04_components`: si en un elemento se queda una clase `l-flex`, gana a lo que diga el componente.
- Ninguno de los componentes que se tocan declara hoy `display` ni un token de hueco.
- `l-flex--gap-N` es `gap: var(--hg-sys-margin-N)`. `l-flex__area` pone `min-width: 0` y `l-flex__area--fijo`, `flex: none`. Al icono y a la marca no les hace falta ese `min-width`, porque tienen ancho propio y `flex: none`.
- `styles/medidas-con-token.spec.ts` falla si se escribe una medida en `px`, `rem` o `em`: cada hueco va con un token propio del componente, como `--boton-gap: var(--hg-sys-margin-2)`.
- `features/` no usa `l-flex`. Sus botones con `l-extremo__area-derecha` son áreas y no cambian.
- El issue 21 (Damián, rama `respuestas-backend-data-21`, sin integrar el 20 de diciembre de 2026) no toca estilos ni plantillas HTML, pero sí `ADR.md`, `architecture.md`, `componentes-genericos.md` e `index.md` de la wiki.

## Tareas

Antes de tocar nada, releer `agents_wiki/frontend/architecture.md`, `componentes-genericos.md` y `ADR.md`, como manda `AGENTS.md`. En cada tarea, el hueco y la alineación son los mismos que ponían las clases que se quitan. «Hueco N» es `var(--hg-sys-margin-N)`, en un token del componente con un comentario con su valor. Se respeta la estructura de los ficheros de `s04_components/` (tokens, estado privado, propiedades, modificadores, elementos).

- [✅] **1. Capturas de antes.** Con el backend y el frontend arrancados, escribir un script de Playwright desechable **fuera del repositorio**, en `C:\Users\ferna\AppData\Local\Temp\capturas-22\`, que guarde las capturas en una carpeta `antes\` o `despues\` según un argumento. Tiene que dar siempre lo mismo: tamaño de ventana fijo, sin animaciones, esperando a los datos y a la letra, y sin guardar ni borrar nada en la base de datos. Está hecho cuando 2 pasadas seguidas sobre el código sin cambiar salen idénticas. Parar los servidores al acabar. Captura:
  - los 3 listados, también con la tabla ordenada por una columna;
  - los diálogos de comunidad, provincia y municipio, al crear y al editar, con los nombres más largos («Navarra, Comunidad Foral de»);
  - una confirmación («¿Deshacer los cambios?»);
  - el panel de mensajes con 1 mensaje y con varios, intentando guardar con errores de validación;
  - el menú con los grupos abiertos y cerrados;
  - la página de diseño y la guía de estilos entera;
  - los listados y los diálogos también en una ventana estrecha.
- [✅] **2. Botón.** En `_c-boton.scss`, añadir `--boton-gap` (hueco 2), `display: inline-flex`, `align-items: center`, `justify-content: center` y `gap`. En `boton.ts`, el host queda en `class: 'c-boton'`. En `boton.spec.ts`, borrar el test «coloca el icono y el texto con el layout l-flex»; el anterior ya comprueba que el host lleva `c-boton` y conserva las clases de quien lo usa.
- [✅] **3. Icono.** En `_c-icono.scss`, añadir `display: inline-flex` y `flex: none`. En `icono.ts`, poner `host: { class: 'c-icono' }`. Quitar `c-icono` y las clases `l-flex*` de sus 8 usos: `menu-lateral.html` (2), `dialogo.html` (1), `mensajes.html` (2), `paginador.html` (2) y `tabla.html` (1). Solo se conserva `c-icono--size-s` donde está. Crear `icono.spec.ts`, como el del botón: el host lleva `c-icono` y conserva `c-icono--size-s` si se la escriben.
- [✅] **4. Componentes con la disposición en el host.** Pasarla a su SCSS con `display: flex` y dejar en el host solo la clase `c-*`:
  - `c-cabecera` (`cabecera.ts`): fila centrada, hueco 2;
  - `c-menu` (`menu-lateral.ts`): columna, hueco 4;
  - `c-dato` (`dato.ts`): columna, hueco 1;
  - `c-dialogo` (`dialogo.ts`): columna, hueco 3;
  - `c-paginador` (`paginador.ts`): fila centrada y al final (`justify-content: flex-end`), hueco 2.
- [✅] **5. Elementos y bloques con la disposición en el HTML.** Igual, quitando sus clases `l-flex`. Con `display: flex`, no `inline-flex`, porque cambiaría su ancho:
  - `c-cabecera__marca`: fila centrada, `flex: none` y `align-self: stretch` (se quitan también sus `l-flex__area*`);
  - `c-menu__item`: fila centrada; el hueco 2 solo en `--grupo`;
  - `c-dato__valor`: centrado vertical;
  - `c-mensajes__lista`: columna, hueco 2; conserva sus `l-extremo__area-*`;
  - `c-form`: columna, hueco 4;
  - `c-dialogo__zona`: columna, hueco 3; conserva las clases `l-flex__area*`, también `--oculto-vacio`, que tiene que seguir ocultando la zona vacía del municipio.

  Con `display: inline-flex`: `c-tabla__orden`, centrado, hueco 1.
- [✅] **6. Un solo bloque por etiqueta.**
  - En `mensajes.html`, `c-mensajes` (con su modificador de tipo y `role="alert"`) queda fuera y lleva dentro un `<div class="l-extremo">` con la lista y la ×. El `[class.l-extremo--align-items-center]` de cuando hay 1 mensaje pasa a ese `<div>`.
  - En `_c-dialogo.scss`, `c-dialogo__zona` lleva el margen negativo que ponía `l-sangrado` (0 arriba, y `calc(-1 * var(--dialogo-padding))` a los lados y abajo). Quitar `l-sangrado` de `dialogo-edicion.html`.
  - Está hecho cuando ninguna etiqueta de `app/` lleva a la vez una clase `c-*` y un bloque `l-*` (`l-flex`, `l-extremo`, `l-columns`...). Las áreas (`__area`) sí pueden.
- [✅] **7. Limpiar los layouts.** Buscar cada modificador en `frontend/src`, también dentro de `[class.…]` (`mensajes.html` usa así `--align-items-center` y `--align-items-flex-start`, que se quedan), y borrar los que no use nadie. Previsibles en `_flex.scss`: `--inline`, `--justify-content-center`, `--justify-content-flex-end`, `__area--fijo` y `__area--align-self-stretch`. No tocar el bucle de `--gap-N`. Borrar `_sangrado.scss` y su línea de `s05_layouts/_index.scss`.
- [✅] **8. Guía de estilos.** `frontend/public/guia-estilos-documento.html` lleva su propia copia del CSS compilado y líneas muy largas (no abrirlo entero: buscar y cambiar por partes). Pasar a esa copia los cambios de las tareas 2 a 7, y en sus ejemplos quitar las mismas clases y anidar `l-extremo` en `c-mensajes`. Como es HTML sin Angular, sus iconos y botones conservan `c-icono` y `c-boton` escritos. Si un ejemplo usa un modificador borrado en un elemento sin `c-*`, se reescribe sin él. Corregir la frase «Los componentes `c-*` solo se ven; la colocación la ponen las clases `l-*`». La de «Las clases `l-*` solo colocan» sigue siendo cierta.
- [✅] **9. Comprobar.** Desde `frontend/`, pasan `npm test` y `npm run build`. Repetir las capturas con el script de la tarea 1 y compararlas píxel a píxel: no hay diferencias, salvo el texto corregido de la guía. Si sale otra, se arregla en el SCSS, no se da por buena. Parar los servidores.
- [✅] **10. Preguntas de defensa.** En `agents_plans/20261210-182405-5-territorios-frontend/preguntas/preguntas-defensa.md`, corregir las respuestas afectadas (líneas a 20 de diciembre de 2026):
  - 627, 657-658 y 892: el botón ya no lleva `l-flex`; se centra en el SCSS de `c-boton`;
  - 655, 666 y 675: `<hg-icono>` se escribe sin clases, y `c-icono` la pone su host;
  - 811: la fila «Nada: es su regla»;
  - 873 y 876: qué es un `l-*` y qué es un `c-*`, y por qué la colocación no va siempre en layouts, con las frases de los apuntes de «Contexto».

  Buscar además `l-sangrado`, «solo se ven» y «no colocan nada» por si queda alguna.
- [✅] **11. Títulos por su etiqueta.** Pedido después de aplicar las tareas 1 a 10. En `s03_base/_typography.scss`, una regla para `h1`, `h2` y `h3` (`semibold`, `interlineado-1`, color de texto) con `h1` en `font-size-5` (20 px), `h2` en `font-size-4` (18 px) y `h3` en `font-size-3` (16 px). Quitar las clases `g--font-size-*`, `g--interlineado-1` y `g--font-weight-semibold` de los 3 `h1` de los listados y los 2 `h3` de los diálogos, y `c-dialogo__titulo` y sus 5 variables de `hg-dialogo` y de `_c-dialogo.scss`. Pasar lo mismo a la guía de estilos y a la wiki (`architecture.md` y `componentes-genericos.md`). Cambia lo que se ve: el título del diálogo sube de 16 a 18 px y el encabezado de su lista baja de 18 a 16 px.

## Decisiones

- **La disposición fija de un componente va en su SCSS.** Es lo que dicen los apuntes y quita la cadena repetida. Candidata a ADR: reescribe el ADR-09 de `agents_wiki/frontend/ADR.md`.
- **En cada etiqueta hay un solo bloque o elemento, salvo un componente puesto como área de un layout.** Es la regla de los apuntes y el mejor argumento para sacar `l-flex` del botón. Va en el mismo ADR-09.
- **Un componente que por dentro necesita un layout lo anida**, como `c-body` y `l-page` en los apuntes. Así se arregla `c-mensajes` sin SCSS nuevo.
- **El margen de `l-sangrado` pasa a `c-dialogo__zona`**, porque solo compensa el relleno de `c-dialogo`, y así los dos salen del mismo token.
- **Las cajas sin clase `c-*` siguen con `l-*`**: el `<li>` de cada mensaje, las `<ul>` del menú, la caja de etiqueta y campo, la de los botones del formulario y las columnas de los diálogos. El layout «organiza los divs», y los ejemplos de los apuntes no crean elementos para ellas.
- **Se cambian todos los componentes en el mismo issue**, para no tener dos criterios a la vez.
- **La guía de estilos se actualiza en este issue**, para que no quede desfasada.
- **`hg-icono` gana un test**, porque ahora su clase la pone el componente.
- **Las capturas se comparan píxel a píxel con un script**, porque a ojo se escapa un hueco de pocos píxeles.
- **El código se hace ya y la wiki, al final**, porque solo la wiki choca con el issue 21.

## Documentación

Antes de tocar la wiki, mirar si el issue 21 ya está en `develop`. Si lo está, traer `develop` a la rama con el skill `do-git` y escribir sobre esa versión. Si no, escribirla igualmente: quien integre segundo resuelve los conflictos. Se hace con el skill `k-wiki` y se pasa su index check.

- `agents_wiki/frontend/ADR.md`, ADR-09 reescrito:

  > ## ADR-09 · Un componente organiza sus elementos y un layout coloca bloques
  >
  > **Contexto**: Según [BEM](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-bem), los layouts (`l-*`) se dedican solo a colocar otros bloques, un componente (`c-*`) también dice cómo se organizan sus elementos, y en cada etiqueta solo puede haber una clase de bloque o de elemento. Antes ningún `c-*` podía colocar nada, así que el botón y el icono juntaban 2 bloques en la misma etiqueta y repetían una cadena de clases `l-flex` que nunca cambiaba.
  > **Decisión**: La disposición que un bloque o un elemento `c-*` tiene siempre, lo use quien lo use, va en su SCSS. Las cajas sin clase `c-*` y la colocación de un bloque respecto a otros se escriben en el HTML con las clases `l-*`, según [Arquitectura del frontend](architecture.md#componentes). Una etiqueta no lleva a la vez un `c-*` y un bloque `l-*`: si un componente necesita un layout, lo anida dentro. Sí puede ser el área de un layout, como `l-extremo__area-derecha c-boton`. Como regla del proyecto, un bloque `c-*` no decide su lugar en la página.
  > **Alternativas descartadas**: Toda la colocación en clases `l-*`, porque llena el HTML de clases repetidas y junta 2 bloques en una etiqueta. Un elemento para cada caja intermedia (`c-form__campo`, `c-menu__lista`), porque añade clases que solo colocan. Elementos de un componente puestos en otro bloque para colocarlo (`c-form__accion-izquierda`), porque mezclan 2 bloques.
  > **Consecuencias**: El HTML es más corto y cambiar cómo se ordena un componente se hace en un solo sitio. Un `display: flex` puede repetirse en varios componentes. Los layouts siguen sin colores, bordes ni fuentes. Los layouts se cargan después de los componentes, así que una clase `l-flex` que se quede por error en un `c-*` gana a su SCSS.

- `ADR.md`, ADR-07: el host aporta `c-boton` y `type="button"`; quitar la mención a las clases `l-flex`.
- `architecture.md`: la regla de las 2 clases de bloques en «Componentes», sin `l-sangrado`, y la `description`, que dice que «los layouts colocan y los componentes solo se ven».
- `index.md`: la misma frase, en la línea de Arquitectura del frontend.
- `componentes-genericos.md`: la mención al ADR-09 en la introducción, el uso de `<hg-icono>` sin clases, las clases del host del botón, la mención a `l-sangrado` en «Distribución» y la frase de los huecos que hay debajo de su tabla.
- `glossary.md`: la entrada «Layout», que dice que los `c-*` «solo se ven y no colocan».

## Dudas pendientes

Ninguna.

## Descartado

- **Partir la cadena en un array dentro del `.ts`**: se lee mejor, pero siguen siendo las mismas clases repetidas.
- **Una clase compuesta como `l-flex--centrado`**: acorta la cadena sin resolver de quién es la disposición.
- **Solo el botón y el icono**: deja dos criterios en el proyecto.
- **Pasar al SCSS las cajas sin clase `c-*`**: también cumple los apuntes, pero añade clases y agranda el issue.
- **Un modificador en `c-mensajes` para centrar con 1 mensaje**: es más código y repite lo que ya hace `l-extremo`.
- **Dejar `c-mensajes l-extremo` y `c-dialogo__zona l-sangrado` como estaban**: incumplen la regla nueva del ADR-09.
- **Esperar a que se integre el issue 21**: el código no choca y obligaría a depender de él.
- **Comparar las capturas a ojo**: un cambio pequeño puede no verse.

## Fuera de alcance

- Cualquier cambio visual, de colores, de medidas o de textos de la aplicación.
- El backend.
