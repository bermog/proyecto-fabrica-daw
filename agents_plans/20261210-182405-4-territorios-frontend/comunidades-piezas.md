---
description: Primer plan de las pantallas de territorios (issue 4 del roadmap) — el diálogo genérico de confirmación y el aviso de error, en shared/ui.
sources:
  - resource: /agents_plans/20261210-172727-3-frontend-base/tareas.md
---

# Territorios 1 · Piezas compartidas

Hacer las dos piezas genéricas que usarán las pantallas de comunidades y provincias: el diálogo de confirmación y el aviso de error.

## Intención

El issue 4 del [roadmap](/agents_plans/roadmap.md) pide las pantallas de territorios. Se reparte en tres planes, con una parada tras cada uno:

1. **Este:** las piezas de `shared/ui`.
2. [comunidades-pantalla.md](comunidades-pantalla.md): la página de comunidades.
3. [provincias-pantalla.md](provincias-pantalla.md): la página de provincias.

Como en [el plan del frontend base](/agents_plans/20261210-172727-3-frontend-base/tareas.md), el usuario tiene que **defender** el código: se escribe el más sencillo que cumpla la wiki, no se añade nada que no esté aquí, y al acabar se para y se explica.

## Contexto

- **Reglas:** [arquitectura del frontend](/agents_wiki/frontend/architecture.md). `shared/ui/` solo puede importar de `shared/ui/`. Un diálogo no tiene selector, y su servicio es `<diálogo>-service.ts`, junto a él.
- **Estado del código:** no existen `api/`, `core/` ni `shared/ui/`. Los componentes tienen la plantilla en su `.html`, y los ficheros no llevan `.component`.
- **Espacio de los diálogos:** `src/styles/s02_vendor/material/_dialog.scss` pone a 0 el relleno del título y del contenido, así que hay que darlo con clases `g--padding-*`.
- **Animaciones:** Angular Material 22 no necesita `@angular/animations`; no se instala.
- **Rama:** el issue 4 está en el roadmap, pero no en GitHub. La rama la prepara el usuario.

## Tareas

Todas se hacen en `frontend/`.

- [ ] **1. Hacer el diálogo de confirmación**, en `src/app/shared/ui/dialogos/confirmacion/`:
  - `confirmacion.ts`, con su `.html` y su `.spec.ts`: clase `Confirmacion`, sin selector. Recibe por `MAT_DIALOG_DATA` tres textos: `titulo`, `mensaje` y `textoBoton`. Tiene dos botones: «Cancelar», que cierra con `false`, y el de `textoBoton`, que cierra con `true`.
  - `confirmacion-service.ts`: clase `ConfirmacionService`, con un método `confirmar(datos)` que abre el diálogo con `MatDialog` y devuelve un `Observable<boolean>`. Cerrar con Escape o pulsando fuera cuenta como `false`.
  - El `.spec.ts` es el de «se crea», con `MAT_DIALOG_DATA` y `MatDialogRef` simulados.
  - No nombra nada de territorios: es genérico.
  - Hecho: `ng build` y `ng test --watch=false` pasan.
- [ ] **2. Hacer el aviso**, en `src/app/shared/ui/aviso/aviso-service.ts`: clase `AvisoService`, con un método `mostrar(texto: string)` que abre el `MatSnackBar` con ese texto y un botón «Cerrar», durante 5 segundos. No sabe nada de HTTP: solo recibe el texto.
  - Hecho: `ng build` pasa.
- [ ] **3. Comprobar que todo funciona:** `ng build` sin errores ni avisos y `ng test --watch=false` en verde. En el navegador no se ve nada nuevo todavía.

Al acabar, **se para**: se explica al usuario, con palabras sencillas, qué hace cada archivo, por qué está en esa carpeta y qué le pueden preguntar. No se sigue con el plan 2.

## Decisiones

Tomadas por el usuario. Ninguna es candidata a ADR.

- **Tres planes, con una parada tras cada uno:** las fases de un mismo plan se aplican seguidas, sin parar.
- **Aquí solo van las piezas de `shared`:** json-server y la API van con la pantalla, para probarlos juntos.
- **Confirmación genérica** en `shared/ui`: la reutilizan todas las pantallas.
- **`AvisoService` en vez de `MatSnackBar` en cada sitio:** para no repetir el botón y la duración.
- **Solo los tests que genera Angular:** el comportamiento lo prueban los E2E del issue 5.
- **«Diálogo» significa ventana modal:** en el código, en el wiki y en los planes.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **`agents_wiki/frontend/glossary.md`, nuevo:** un glosario del frontend, con su línea en `index.md`. Término:

  ```markdown
  - **Diálogo**: Una ventana modal. Siempre que se habla de un diálogo, se habla de una ventana modal.
  ```

- **[Arquitectura del frontend](/agents_wiki/frontend/architecture.md):** `shared/ui/` tiene también `aviso/`, con el servicio que muestra los avisos.

No hay ADR nuevos.

## Dudas pendientes

Valores puestos al redactar el plan, fáciles de cambiar: los 5 segundos del aviso y su botón «Cerrar».

## Discrepancias con los planes anteriores

- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), «Fuera de alcance»:** dejaba las provincias para después y preveía dos partes. Ahora entran las provincias, y son tres planes.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), «Contexto»:** la carpeta `frontend-territorios-guardado` ya no existe. No hay código de referencia.
- **[tareas.md](/agents_plans/20261210-172727-3-frontend-base/tareas.md), tarea 3:** pide un botón de menú en la cabecera, y el código actual no lo tiene. No afecta a este plan.
## Descartado

- **`MatSnackBar` directo en cada componente:** repite código.
- **Un solo plan sin parada, o dos planes:** queda demasiado para entenderlo de golpe.
- **Meter json-server y la API en este plan:** no se podrían probar en el navegador hasta el siguiente.
- **Poner «Diálogo» en `domain/glossary.md`:** es un término técnico, y ese glosario es del negocio.
- **Avisar también cuando todo sale bien:** ya se ve en la tabla.

## Fuera de alcance

- Las páginas de comunidades y provincias: van en los planes 2 y 3.
- Los municipios.
- Los tests E2E, que son del issue 5.
- Crear el issue o la rama, y hacer commits: lo hace el usuario.
