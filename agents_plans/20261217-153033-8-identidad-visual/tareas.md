---
description: Identidad visual de Hermanos García en el frontend, con paleta verde bosque y grises salvia, tarjetas, enlaces, logo y favicon, cambiando solo estilos.
---

# Identidad visual de Hermanos García

Dar al frontend una identidad propia de la fábrica de muebles, con sus colores, su logo y su favicon, sin cambiar lo que hace ni cómo se coloca nada (issue #8).

## Intención

El frontend base salió con azules y grises azulados genéricos, que no dicen nada de la empresa. Se quiere una identidad creada para Hermanos García: un verde bosque para la acción principal, grises con tinte salvia y tarjetas blancas sobre un fondo casi blanco.

Al acabar, la aplicación se ve como la marca y se comporta igual que antes. Los componentes, las clases y los layouts no cambian, salvo las excepciones aprobadas en «Decisiones». Si al aplicar hace falta algo que no está aquí, se para y se pide permiso diciendo qué cambia, por qué y qué se crea o se elimina.

## Contexto

- Los valores de diseño solo existen en `frontend/src/styles/s01_utilities/`. Los demás ficheros usan `--hg-sys-*` y `--hg-sem-*`.
- `medidas-con-token.spec.ts` falla si se escribe `px`, `rem` o `em` fuera de `s01_utilities/`.
- Nadie usa las gamas `azul` y `pizarra` por su nombre fuera de `s01_utilities/`.
- Cabecera, menú (salvo la opción activa, tarea 7), tabla, campos, diálogos, cortina y fondo ya usan tokens semánticos: toman los colores sin tocar su fichero.
- La letra (Inter), los tamaños, los espacios, los pesos y la lista de sombras no cambian.
- La columna de la marca mide 240px con 16px de relleno izquierdo: quedan 224px para el logo.
- `ng build` avisa si el bundle inicial pasa de 550 kB. Según la wiki, pesa unos 525 kB.

## Tareas

- [✅] **1. Paleta.** En `s01_utilities/_system_tokens.scss`, dentro de `$colores`, sustituir `azul` por `bosque` y `pizarra` por `salvia`, y cambiar los valores de `naranja` y `nieve`. Las otras gamas no se tocan. En `_semantic_tokens.scss`, `principal` apunta a `bosque` y `texto` a `salvia`. Hecho cuando no queda ningún `azul` ni `pizarra` en `frontend/src` y compila.

  ```scss
  'bosque': (oklch(22% 0.035 160), oklch(27% 0.045 160), oklch(31% 0.053 160), oklch(35% 0.06 160), oklch(40% 0.066 160), oklch(52% 0.08 160), oklch(74% 0.055 158), oklch(93% 0.018 155), oklch(96% 0.01 155)),
  'naranja': (oklch(30% 0.065 55), oklch(37% 0.08 58), oklch(44% 0.095 60), oklch(51% 0.11 62), oklch(58% 0.127 64), oklch(66% 0.14 68), oklch(78% 0.12 75), oklch(93.5% 0.045 80), oklch(96.5% 0.02 82)),
  'salvia': (oklch(20% 0.01 145), oklch(27% 0.012 145), oklch(40% 0.015 145), oklch(50% 0.016 145), oklch(56% 0.016 145), oklch(64% 0.014 140), oklch(78% 0.012 135), oklch(93% 0.008 130), oklch(96.5% 0.005 130)),
  'nieve': (oklch(90% 0.012 135), oklch(92.5% 0.011 135), oklch(94% 0.01 135), oklch(96.8% 0.006 130), oklch(97.5% 0.005 130), oklch(98.3% 0.004 130), oklch(98.8% 0.002 130), oklch(99.4% 0.001 130), oklch(100% 0 130))
  ```

- [✅] **2. Tarjeta.** Añadir `16px` al final de `$border-radius` en `_system_tokens.scss`, que crea `--hg-sys-border-radius-8` y la clase `g--border-radius-8` sin mover los demás. En `s04_components/_c-tarjeta.scss`, `--tarjeta-border-radius` pasa a `var(--hg-sys-border-radius-8)` y `--tarjeta-sombra` a `var(--hg-sys-sombra-2)`. Corregir el comentario «12px, como la ventana» por «16px». El ancho máximo y el relleno no cambian. Hecho cuando la tarjeta del listado se ve con ese radio y esa sombra.

- [✅] **3. Enlaces.** Cambiar el aspecto del enlace en `s04_components/_c-enlace.scss`. Hecho cuando los nombres de las tablas se ven en verde y subrayados sin pasar el ratón.
  - `--enlace-color-normal` pasa a `var(--hg-sem-color-principal-5)` y `--enlace-color-hover` a `var(--hg-sem-color-principal-2)`.
  - Añadir `--enlace-color-foco` (`--hg-sem-color-principal-6`), `--enlace-width-1` (`--hg-sys-width-1`) y `--enlace-duracion` (`--hg-sys-duracion-1`).
  - En la regla base, subrayado siempre visible: `text-decoration-line: underline`, grosor `--enlace-width-12`, `text-decoration-skip-ink: none` y `transition: color var(--enlace-duracion)`.
  - Quitar el `text-decoration-line` del `:hover`.
  - En `:focus-visible`, el contorno usa `--enlace-color-foco` con separación `--enlace-width-1`.
  - Conservar lo demás, incluidos `white-space: normal`, `text-align`, `cursor` y el radio del foco.

- [✅] **4. Logo en la cabecera.** En `frontend/src/app/shared/common/cabecera/cabecera.html`, sustituir el `<span class="c-cabecera__titulo">` por el SVG de abajo, dentro del mismo `div`. Hecho cuando se ve a 190 x 40px, con la letra Inter y sin cortarse.
  - En `_c-cabecera.scss`, quitar `&__titulo` y sus 3 variables (`--cabecera-color-titulo`, `--cabecera-titulo-font-size` y `--cabecera-titulo-font-weight`), que quedan sin uso.
  - Añadir `--cabecera-color-logo` (`--hg-sem-color-principal-2`), `--cabecera-logo-height` (`--hg-sys-width-11`, 40px) y `&__logo` con `height`, `width: auto` y `color`.
  - `cabecera.ts` no cambia.

  ```html
  <svg class="c-cabecera__logo" viewBox="0 0 570 120" role="img" aria-label="Hermanos García">
    <path transform="scale(0.08578) translate(-28 61)" fill="none" stroke="currentColor" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" d="M312 276 747 52 1139 257M669 93 747 134 1046 303 1139 257M312 276 408 322 747 147M312 276V1180L408 1226 748 1050 1046 1190 1139 1148V775M408 322V1226M747 147V505M1046 303V705M1139 257V653M1046 798V1190M408 675 747 505 1046 655M408 680 752 852 1408 515M408 780 748 952 1408 612V515L1139 372M752 852 748 1050M312 360 47 497V597L312 733M47 507 312 613" />
    <text x="140" y="79" fill="currentColor" font-size="52" font-weight="700" textLength="420" lengthAdjust="spacingAndGlyphs">Hermanos García</text>
  </svg>
  ```

- [✅] **5. Favicon.** Crear `frontend/public/favicon.svg` con el contenido de abajo, eliminar `frontend/public/favicon.ico` y cambiar la línea de `frontend/src/index.html` a `<link rel="icon" type="image/svg+xml" href="favicon.svg">`. Hecho cuando la pestaña muestra el símbolo.

  ```svg
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" role="img" aria-label="Hermanos García">
    <rect width="32" height="32" rx="7" fill="#EEF5EF"/>
    <path fill="none" stroke="#0F2D1F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -0.75)" d="M9 8.5 16 4.5 23 8.5M9 8.5V29L16 25.5 23 29V8.5M16 4.5V14L9 17.5M16 14 23 17.5M9 12.5 3 15.5 16 22 29 15.5 23 12.5M16 22V25.5"/>
  </svg>
  ```

- [✅] **6. Botones al pasar el ratón.** En `s04_components/_c-boton.scss`, el secundario gana un fondo verde claro y los terciarios se subrayan. Hecho cuando «Añadir provincia» muestra el fondo, «Cancelar» y «Borrar comunidad» se subrayan sin fondo y un botón desactivado no cambia.
  - Añadir `--boton-color-hover-fondo` (`--hg-sem-color-principal-9`) y `--boton-subrayado-width` (`--hg-sys-width-12`).
  - Añadir el estado privado `--boton-privateState-hover-fondo`, con `--boton-color-hover-fondo`.
  - En `&--importancia-secundaria`, un `&:hover` que pone `--boton-privateState-background-color` a `--boton-privateState-hover-fondo`.
  - En `&--importancia-terciaria`, un `&:hover` con `text-decoration-line: underline` y `text-decoration-thickness: var(--boton-subrayado-width)`.
  - Los botones de solo icono (la × y las flechas) son terciarios y no tienen texto que subrayar: se quedan sin fondo. Se conserva `c-boton--ras-izquierda`.

- [✅] **7. Opción activa del menú.** En `s04_components/_c-menu.scss`, `--menu-color-item-active-fondo` pasa a `var(--hg-sem-color-principal-8)`. Hecho cuando la opción activa tiene fondo verde claro y se distingue de la que tiene el ratón encima.

- [✅] **8. Comprobación.** Comprobar desde `frontend/` que todo funciona y se ve bien:
  - `npm run build` sin errores ni avisos nuevos, y `npm test -- --watch=false` en verde.
  - Con `npm run api` y `npm start`, revisar en el navegador la cabecera, el menú, el listado, los diálogos de comunidad, provincia y municipio, la confirmación de borrado y la pestaña.
  - Mirar los estados: ratón encima, foco con Tab, desactivado, error de campo y fila señalada.
  - Repetirlo en escritorio y en móvil con los nombres más largos: nada cortado por los estilos nuevos. En móvil el menú sigue fijo y el listado se sale por la derecha, como ya dice la ADR-11.
  - Medir el contraste: 4,5:1 en los textos, y 3:1 en el borde de los campos y en el foco. Si algo no llega, avisar antes de cambiar un valor.
  - Comprobar el diff contra las reglas de `agents_wiki/frontend/`.

## Decisiones

- **Renombrar las gamas** a `bosque` y `salvia`: un `azul` con valores verdes engaña.
- **Tarjeta** con radio de 16px y `sombra-2`: se separa mejor del fondo casi blanco.
- **Botón secundario** en el color principal, que pasa a verde por la paleta, y con fondo verde claro al pasar el ratón: sin él casi no cambiaba.
- **Botones terciarios** subrayados al pasar el ratón y sin fondo. En los de solo icono se acepta que casi no cambien.
- **Opción activa del menú** con fondo verde claro: con el gris se confundía con la del ratón encima.
- **Enlaces** en verde con subrayado fijo: se reconocen sin depender del color. Al pasar el ratón usan `principal-2`, porque con `principal-4` casi no se notaba.
- **Logo** con el nombre y sin lema, a 40px: el lema se vería a unos 7px. Va como SVG en el HTML, con la letra ya cargada y el color de un token.
- **Favicon** propio en SVG, en lugar del `.ico`.
- **Identidad propia**: el código, la wiki y los commits la presentan como creada para esta fábrica.
- **Mockup antes de aplicar**: el plan no se aplica hasta que el usuario haya visto un mockup de las pantallas y lo dé por bueno. El mockup queda fuera del repositorio.
- **Candidata a ADR** (`agents_wiki/frontend/ADR.md`): la paleta y el papel de cada color.

## Documentación

- `agents_wiki/frontend/architecture.md`, junto a la regla de que los valores solo existen en `s01_utilities/`: una frase con las gamas y el logo de la cabecera, y enlace a la ADR-12.
- `agents_wiki/frontend/ADR.md`, ADR nueva:

  > ## ADR-12 · La identidad visual usa verde bosque y grises salvia
  >
  > **Contexto**: El frontend empezó con azules genéricos, que no identifican a la empresa. Hermanos García es una fábrica de muebles y su aplicación necesita una identidad propia.
  > **Decisión**: El color principal es un verde bosque y marca la acción, los enlaces, el foco y la opción activa del menú. Los textos, los bordes y los fondos son grises con tinte salvia. El rojo, el naranja y el verde de éxito se reservan para los estados y las acciones peligrosas. Las tarjetas son blancas, sin borde, sobre un fondo casi blanco. Los enlaces van siempre subrayados.
  > **Alternativas descartadas**: Los azules iniciales, porque son genéricos. Enlaces que solo se subrayan al pasar el ratón, porque se distinguirían solo por el color. El logo con lema en la cabecera, porque a ese tamaño no se lee. El logo como imagen, porque incrusta otra vez la letra y no toma el color de un token.
  > **Consecuencias**: Cambiar la paleta se hace en `s01_utilities/`. El favicon es la excepción: lleva sus colores escritos, porque un fichero suelto no lee las variables.

## Dudas pendientes

Ninguna. Los cambios salidos de revisar el mockup ya están en este plan.

## Descartado

- Conservar `azul` y `pizarra` junto a las gamas nuevas: deja variables y clases sin uso.
- Cambiar solo los valores sin renombrar: los nombres mentirían.
- Botón secundario neutro, con borde gris y texto oscuro: se prefiere en el color principal.
- Fondo al pasar el ratón en los terciarios: en «Borrar», con `c-boton--ras-izquierda`, sobresale por la izquierda.
- Fondo solo en los botones de icono: se prefiere que todos los terciarios vayan sin fondo.
- Logo con lema o como fichero de 65 kB: no se lee o pesa de más.
- Líneas divisorias en los diálogos: la ADR-10 ya las descartó.

## Fuera de alcance

- Todo lo que no sea visual: comportamiento, rutas, servicios y datos.
- Cambios en otros componentes, clases o layouts. Las únicas excepciones son las de las tareas 2 a 7.
