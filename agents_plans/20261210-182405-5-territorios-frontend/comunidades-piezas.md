---
description: Primer plan de las pantallas de territorios (issue 4 del roadmap) — los diálogos genéricos de confirmación y de aviso de error, en shared/ui.
sources:
  - resource: /agents_plans/20261210-172727-3-frontend-base/tareas.md
---

# Territorios 1 · Piezas compartidas

Hacer las dos piezas genéricas que usarán las pantallas de comunidades, provincias y municipios: el diálogo de confirmación y el diálogo de aviso de error.

## Intención

El issue 4 del [roadmap](/agents_plans/roadmap.md) pide las pantallas de territorios. Se reparte en cuatro planes, con una parada tras cada uno:

1. **Este:** las piezas de `shared/ui`.
2. [comunidades-pantalla.md](comunidades-pantalla.md): la página de comunidades.
3. [provincias-pantalla.md](provincias-pantalla.md): la página de provincias.
4. [municipios-pantalla.md](municipios-pantalla.md): la página de municipios.

Como en [el plan del frontend base](/agents_plans/20261210-172727-3-frontend-base/tareas.md), el usuario tiene que **defender** el código: se escribe el más sencillo que cumpla la wiki, no se añade nada que no esté aquí, y al acabar se para y se explica.

## Contexto

- **Reglas:** [arquitectura del frontend](/agents_wiki/frontend/architecture.md). `shared/ui/` solo puede importar de `shared/ui/`. Un diálogo no tiene selector, y su servicio es `<diálogo>-service.ts`, junto a él.
- **Estado del código:** no existen `api/`, `core/` ni `shared/ui/`. Los componentes tienen la plantilla en su `.html`, y los ficheros no llevan `.component`.
- **Espacio de los diálogos:** `src/styles/s02_vendor/material/_dialog.scss` pone a 0 el relleno del título y del contenido, así que hay que darlo con clases `g--padding-*`.
- **Animaciones:** los diálogos nativos (`<dialog>`) no necesitan `@angular/animations`; no se instala.
- **Rama:** el issue 4 está en el roadmap, pero no en GitHub. La rama la prepara el usuario.

## Tareas

Todas se hacen en `frontend/`.

- [✅] **1. Hacer el diálogo de confirmación**, en `src/app/shared/ui/dialogos/dialogo-confirmar/`:
  - `dialogo-confirmar.ts`, con su `.html` y su `.spec.ts`: clase `DialogoConfirmar`, sin selector. Recibe por `DATOS_DIALOGO` tres textos: `titulo`, `mensaje` y `textoBoton`. Tiene dos botones: «Cancelar», que cierra con `false`, y el de `textoBoton`, que cierra con `true`.
  - `dialogo-confirmar-service.ts`: clase `DialogoConfirmarService`, con un método `confirmar(datos)` que abre el diálogo con `DialogosService` y devuelve un `Observable<boolean>`. Cerrar con Escape o pulsando fuera cuenta como `false`.
  - El `.spec.ts` es el de «se crea», con `DATOS_DIALOGO` y `DialogoRef` simulados.
  - No nombra nada de territorios: es genérico.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [✅] **2. Hacer el diálogo de aviso**, en `src/app/shared/ui/dialogos/aviso/`, con la misma forma que el de confirmación:
  - `aviso.ts`, con su `.html` y su `.spec.ts`: clase `Aviso`, sin selector. Recibe por `DATOS_DIALOGO` dos textos: `titulo` y `mensaje`. Tiene un solo botón, «Aceptar», que lo cierra.
  - `aviso-service.ts`: clase `AvisoService`, con un método `mostrar(datos)` que abre el diálogo con `DialogosService`. No devuelve nada: solo informa.
  - El `.spec.ts` es el de «se crea», con `DATOS_DIALOGO` y `DialogoRef` simulados.
  - No sabe nada de HTTP ni de territorios: solo recibe los textos.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [✅] **3. Comprobar que todo funciona:** `ng build` sin errores ni avisos y `ng test --watch=false` en verde. En el navegador no se ve nada nuevo todavía.

Al acabar, **se para**: se explica al usuario, con palabras sencillas, qué hace cada archivo, por qué está en esa carpeta y qué le pueden preguntar. No se sigue con el plan 2.

## Decisiones

Tomadas por el usuario. Ninguna es candidata a ADR.

- **Cuatro planes, con una parada tras cada uno:** las fases de un mismo plan se aplican seguidas, sin parar.
- **Aquí solo van las piezas de `shared`:** json-server y la API van con la pantalla, para probarlos juntos.
- **Confirmación genérica** en `shared/ui`: la reutilizan todas las pantallas.
- **El aviso es un diálogo, no un snackbar:** todos los mensajes al usuario son diálogos, como la confirmación. No se usa un snackbar en el proyecto. El aviso no desaparece solo: hay que pulsar «Aceptar». Si sale con un formulario abierto, queda encima y, al cerrarlo, se vuelve al formulario.
- **`AvisoService` en vez de abrir el diálogo en cada sitio:** para no repetir el código de abrirlo.
- **Solo los tests que genera Angular:** el comportamiento lo prueban los E2E del issue 5.
- **«Diálogo» significa ventana modal:** en el código, en el wiki y en los planes.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **`agents_wiki/frontend/glossary.md`, nuevo:** un glosario del frontend, con su línea en `index.md`. Término:

  ```markdown
  - **Diálogo**: Una ventana modal. Siempre que se habla de un diálogo, se habla de una ventana modal.
  ```

- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** `shared/ui/dialogos/` tiene `dialogo-confirmar/` y `aviso/`, cada uno con su servicio. Los mensajes al usuario son diálogos: no se usa un snackbar.

No hay ADR nuevos.

## Dudas pendientes

Valores puestos al redactar el plan, fáciles de cambiar: el texto «Aceptar» del botón del aviso.

## Discrepancias con los planes anteriores

- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), «Fuera de alcance»:** ponía los errores en un aviso abajo (snackbar). Ahora son un diálogo, y no se usa un snackbar.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), «Fuera de alcance»:** dejaba las provincias para después y preveía dos partes. Ahora entran las provincias y los municipios, y son cuatro planes.
- **Este mismo plan, antes:** eran tres planes y los municipios quedaban fuera. El roadmap los pide en este issue, así que entran en el plan 4.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), «Contexto»:** la carpeta `frontend-territorios-guardado` ya no existe. No hay código de referencia.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), tarea 3:** pide un botón de menú en la cabecera, y el código actual no lo tiene. No afecta a este plan.
## Descartado

- **Un snackbar  para el aviso:** desaparece solo, y el usuario quiere que todos los mensajes sean diálogos.
- **Usar `DialogoConfirmar` con un solo botón para el aviso:** mezcla dos cosas en un componente; dos diálogos pequeños se entienden mejor.
- **Un solo plan sin parada, o dos planes:** queda demasiado para entenderlo de golpe.
- **Meter json-server y la API en este plan:** no se podrían probar en el navegador hasta el siguiente.
- **Poner «Diálogo» en `domain/glossary.md`:** es un término técnico, y ese glosario es del negocio.
- **Avisar también cuando todo sale bien:** ya se ve en la tabla.

## Fuera de alcance

- Las páginas de comunidades, provincias y municipios: van en los planes 2, 3 y 4.
- Los tests E2E, que son del issue 5.
- Crear el issue o la rama, y hacer commits: lo hace el usuario.
