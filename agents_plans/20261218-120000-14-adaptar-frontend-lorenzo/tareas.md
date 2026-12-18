---
description: Plan del issue 14 — adaptar el frontend a lo que pidió Lorenzo (T01-T05, T07-T09, T16-T20 de tareas_fernando.md) - estilos, hg-dato, hg-mensajes, nuevo y editar como la misma pantalla, padre fijo, menú Territorios desplegable con 3 páginas, columnas con padres y filtro y orden en hg-tabla.
sources:
  - resource: /agents_plans/roadmap.md
  - resource: /agents_wiki/frontend/architecture.md
  - resource: /agents_wiki/frontend/componentes-genericos.md
---

# Adaptar el frontend a Lorenzo (issue 14)

## Intención

La revisión con Lorenzo pide que la app se parezca a un ERP de fábrica: listados por módulo y detalle al pulsar una fila. Este plan reúne en un solo issue el trabajo de frontend de Fernando (los issues 15, 16 y 17 eran duplicados). El backend y `territorios.yaml` son de Damian y no se tocan.

## Decisiones (todas por defecto, a confirmar con Lorenzo)

- **T01**: nuevo modificador `c-enlace--dato` (texto `texto-1`, seminegrita, subrayado en hover y foco). `c-enlace` sigue verde. Solo afecta a los nombres de las tablas; títulos, cabeceras y «Añadir…» no cambian.
- **T02**: el texto de datos pasa de `texto-2` a `texto-1`, y el croma del tono 1 de `gris` sube de 0.008 a 0.012 (hue 180).
- **T03**: la cortina deja de desenfocar y de oscurecer. Solo los diálogos apilados (`c-cortina--destacada`) llevan un velo mínimo. `c-ventana` gana borde fino.
- **T04**: `hg-dato` (etiqueta + valor como texto) con el bloque `c-dato`.
- **T05**: opción A. El nombre es un campo más del formulario; el título es solo texto; se quita el lápiz (`enTitulo`, `editable`, `poner`).
- **T07**: `hg-mensajes` con `MensajeVista {campo, mensaje, tipo}`, dentro de `hg-formulario`, encima de los botones. No desaparece solo; la × vacía el array.
- **T08**: los errores de la API y los de validación del front salen en el panel (los de validación también bajo el campo). `AvisoService` queda para errores fuera de un formulario (hoy ninguno).
- **T09**: `mensajesDeError(error)` en `shared/ui/dialogos/mensaje-de-error.ts`. Sin `tipo` en la respuesta, usa `'error'`; ya lee `tipo` si llega.
- **T16**: «Nuevo» y «Editar» son el mismo diálogo (`hg-dialogo-edicion`). En nuevo, «Borrar», la lista de hijos y «Añadir…» están deshabilitados y los contadores valen 0. Tras guardar, el diálogo pasa a edición. Se elimina el modo `alta`, `FormularioDialogo` y los `*-formulario-service`. «Restablecer» (secundario) pregunta «¿Restablecer el formulario?» y, si se confirma, restaura lo guardado.
- **T17**: `campo.soloLectura` pinta el campo con `hg-dato` en la misma posición. Un diálogo abierto desde su padre lo usa; abierto desde su página, no.
- **T18**: `Territorios` es un grupo desplegable con Comunidades, Provincias y Municipios (`/territorios/comunidades|provincias|municipios`). `/territorios` redirige a comunidades.
- **T19**: Provincias y Municipios cruzan `comunidadId`/`provinciaId` con las listas de comunidades y provincias en un `computed`. `hg-tabla` acepta cualquier fuente con `hasValue/value/error`.
- **T20**: `hg-columna ordenable`, `hg-tabla` con `[(orden)]` y `aria-sort`. Comunidades y Provincias ordenan en el navegador. El buscador (`hg-buscador`) se hizo y después se quitó: para este sprint no entraba (acordado con Damian). Municipios guarda `orden` en una señal sin conectarla a la petición (espera a T21).

## Descartado

- `mat-table`, `MatSort`, `MatTableDataSource` (ADR-08).
- Ocultar el campo del padre (se muestra en solo lectura).

## Fuera de alcance

T10, T11, T12, T14, T15, T21 (Damian o compartidas). **T13** queda pendiente hasta que existan el contrato y el backend de T10 y T12. La parte de Municipios de T20 queda sin conectar.

## Documentación que cambia

ADR-06, ADR-10, ADR-12, nuevo ADR-16; `architecture.md` (Routing, Identidad visual, Diálogos, Carga y errores), `componentes-genericos.md`, `index.md` y el glosario.
