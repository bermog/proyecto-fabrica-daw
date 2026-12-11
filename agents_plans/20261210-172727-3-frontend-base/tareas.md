---
description: Tareas del issue 3 del sprint 1, el frontend base — proyecto Angular 22 con los estilos de la fábrica, la cabecera, el menú lateral y la página Territorios vacía.
sources:
  - resource: /agents_plans/roadmap.md
  - resource: /agents_wiki/frontend/architecture.md
  - resource: /agents_wiki/frontend/technology.md
---

# Tareas del frontend base

Dejar un proyecto Angular que arranca, con los estilos de la fábrica, la cabecera y el menú lateral, y una página «Territorios» que solo tiene el título.

## Intención

El repositorio solo tiene el esqueleto del backend y la wiki: no hay frontend. Este plan crea la base sobre la que el issue 4 hará las pantallas de territorios.

El usuario es estudiante de DAW. La IA escribe el código, pero el usuario tiene que **defenderlo**. El profesor recomienda mantenerlo simple al principio. Por eso:

- El código es el más sencillo que cumpla la wiki, y no se añade nada que no esté aquí.
- Al acabar se para y se explica.

## Contexto

- **Estructura y nombres:** [arquitectura del frontend](/agents_wiki/frontend/architecture.md). Coincide con el árbol de carpetas del profesor: `api/`, `core/`, `shared/ui/`, `shared/common/` y `features/`, y los estilos en `styles/`, de `s01_utilities` a `s06_global`. Solo se crean las carpetas que se usan.
- **Estilos ya hechos:** `C:\Users\ferna\Desktop\exportar-estilos`, que **solo se lee**. Su `LEEME.md` explica cómo copiarlos. Traen los tokens, el tema de Material y los layouts `l-*`; `s04_components` está vacío. Usan el prefijo `mlt-`.
- **`c-body`:** está en `exportar-estilos/opcional/s04_components/_body.scss`. Sin él, la página no tiene el fondo ni la letra del diseño.
- **Referencia:** `C:\Users\ferna\Desktop\frontend-territorios-guardado\frontend` es un intento anterior, con la cabecera, el menú y el marco ya hechos en `src/app/shared/common/`. **Se mira, pero el proyecto se crea de cero**.
- **Herramientas:** Angular CLI 22.1.8, Node 24.18.0 y npm 12.0.2.
- **Enlaces rotos en la wiki:** cita `/product.md`, `/tech.md`, `/module-structure.md` y `/modular-monolith.md`, que no están en el repositorio. No se corrige aquí.

## Tareas

- [✅] **1. Crear el proyecto Angular**, desde la raíz del repositorio:

  ```bash
  ng new frontend --prefix fhg --style scss --routing --ssr false --skip-git --ai-config none
  ```

  - En `src/index.html`, `lang="es"` y el título «Fábrica Hermanos García».
  - Hecho: Angular es 22 y TypeScript 6 con `strict`, y `ng build` pasa desde `frontend/`.
- [✅] **2. Poner los estilos.**
  - Instalar desde `frontend/`: `npm install @angular/material@22 @angular/cdk@22 @fontsource-variable/inter`, y `npm install -D sass` si no está. No se usa `ng add`, para que no cambie los estilos.
  - Copiar `src/styles.scss` y `src/styles/` de `exportar-estilos` a `frontend/src/`. No se copian `.claude/`, `AGENTS.md`, `CLAUDE.md` ni `guia/`.
  - Copiar `opcional/s04_components/_body.scss` a `src/styles/s04_components/`, añadir `@forward "body";` a su `_index.scss` y poner `class="c-body"` en el `body` de `src/index.html`.
  - Cambiar `mlt-` por `fhg-` en todo lo copiado.
  - Cargar en `src/index.html` la fuente de iconos que usa `mat-icon`, como en la referencia.
  - Hecho: `ng build` pasa sin errores ni avisos de Sass, y no queda ningún `mlt-` en `frontend/src`.
- [✅] **3. Hacer la cabecera y el menú** en `src/app/shared/common/`, con Angular Material.
  - `cabecera/` (`fhg-cabecera`): un `mat-toolbar` con un botón de icono `menu` y el texto «Fábrica Hermanos García». Al pulsarlo avisa a su padre con un `output()`.
  - `menu-lateral/` (`fhg-menu-lateral`): un `mat-nav-list` con una sola opción, «Territorios», que enlaza a `/territorios`.
  - `main-layout/` (`fhg-main-layout`): la cabecera arriba y, debajo, un `mat-sidenav-container` con el menú en `mode="side"`, abierto al empezar, y el `router-outlet`. Su `.scss` solo hace que ocupe toda la pantalla.
  - Se conservan los `.spec.ts` que genera Angular, ajustados para que pasen. No se añaden más.
  - Hecho: `ng build` pasa.
- [✅] **4. Hacer las rutas y la página de territorios.**
  - `src/app/features/territorio/paginas/comunidad-listado/`: una página con el título «Comunidades autónomas», sin selector ni `.scss`.
  - `src/app/features/territorio/paginas/territorio.routes.ts`: la ruta `''` carga esa página con `loadComponent`.
  - `app.routes.ts`: `main-layout` en la ruta vacía, con `territorios` como hija, cargada con `loadChildren`. `/` redirige a `/territorios`.
  - `app.ts` tiene solo el `router-outlet`: se quita la página de bienvenida de Angular y se ajusta su `.spec.ts`.
  - `app.config.ts`: el router, el locale `es-ES` y la moneda `EUR`.
  - Hecho: `ng build` pasa.
- [✅] **5. Comprobar que todo funciona**, desde `frontend/`:
  1. `ng build`, sin errores ni avisos, y `ng test --watch=false`, en verde.
  2. `npm start`: `http://localhost:4200/` lleva a `/territorios` y se ven la cabecera, el menú y el título, con el fondo y la letra Inter del diseño.
  3. El botón de la cabecera abre y cierra el menú, y «Territorios» lleva a su página.
  4. La consola del navegador no tiene errores. Se para el servidor que se ha arrancado.

Al acabar, **se para**: se explica al usuario, con palabras sencillas, qué hace cada archivo, por qué está en esa carpeta y qué le pueden preguntar.

## Decisiones

Tomadas o confirmadas por el usuario. Ninguna es candidata a ADR.

- **Issues separados:** aquí solo el proyecto y el marco. Las comunidades van en el issue 4, con su rama y su plan.
- **Angular 22 y TypeScript 6:** es lo que dice la wiki y lo que ya está instalado.
- **Proyecto de cero:** para entenderlo paso a paso; lo guardado es solo referencia.
- **Angular Material con el tema de la fábrica:** cumple la wiki y lleva menos código.
- **Prefijo `fhg-`** (Fábrica Hermanos García), en selectores y estilos: `mlt-` es el de los apuntes del profesor.
- **Menú «Territorios», en `/territorios` y `features/territorio/`:** provincias y municipios colgarán de ahí.
- **Cabecera y menú como en el proyecto guardado**, sin logo ni barra azul.
- **`main-layout` con un `.scss` propio:** es la excepción a la regla de la wiki.
- **Solo los tests que genera Angular:** los E2E son del issue 5.
- **Parar y explicar al acabar**.

## Documentación

Al aplicar el plan:

- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** el prefijo pasa de `mlt-` a `fhg-`, y los estilos propios se permiten también en `main-layout`.
- **[Tecnología del frontend](/agents_wiki/frontend/technology.md):** la letra Inter. Se corrigen los comandos que no existan en el `package.json`, como `npm run lint` y `npm run test:e2e`.

No hay ADR nuevos.

## Discrepancias con los planes anteriores

- **[roadmap.md](/agents_plans/roadmap.md), issue 3:** dice Angular 21 y TypeScript 5.9. Se usan 22 y 6.
- **El issue 3 de GitHub** pide la wiki de diseño y una skill, y deja fuera crear el proyecto. Manda el roadmap; el texto del issue lo corrige el usuario.

## Descartado

- **Copiar el proyecto guardado y seguir:** más rápido, pero el usuario prefiere entenderlo desde cero.
- **Los componentes `c-*` del prototipo**, como `c-tabla` o `c-menu`: van contra la wiki y son más código que defender.
- **La barra azul con logo:** hay que traer más estilos.
- **Hacerlo todo en una sola rama** con las comunidades.

## Fuera de alcance

- La wiki de diseño y la skill `do-diseno`.
- El login y `core/`.
- El backend: los endpoints en Java y sus tests son de Damian.
- `ng lint`, que Angular no trae instalado.
- Hacer commits o subir la rama: lo hace el usuario.
- **Todo lo del issue 4.** El usuario ya ha decidido esto, para su plan:
  - Solo comunidades autónomas: una tabla, y un modal para crear y editar con Reactive Forms. Provincias y municipios, después.
  - Borrar con un botón en la tabla y un modal de confirmación genérico en `shared/ui`.
  - Los errores, en un aviso abajo (snackbar); el modal de guardar sigue abierto.
  - Los datos, con json-server a partir de `C:\Users\ferna\Downloads\comunidades.csv`, dentro del frontend y no en la wiki, hasta que esté la API de Damian. Contrato propuesto: `GET`, `POST`, `PUT` y `DELETE` de `/api/comunidades`, con `codigo` y `nombre` como texto.
  - Dos partes, con una parada tras cada una: las piezas de `shared` y la pantalla de comunidades.
