---
description: Las palabras del frontend con un significado propio del proyecto, como diálogo, diálogo de edición y layout, 1 línea cada una. Leer cuando nombras una pieza de la interfaz en el código, una pantalla o una página.
---

# Glosario del frontend

- **Diálogo**: Una ventana modal. Siempre que se habla de un diálogo, se habla de una ventana modal.
- **Diálogo de edición**: El diálogo que se abre al pulsar una fila, con los campos ya editables, «Guardar», «Borrar» y la tabla de lo que contiene. No se llama «detalles» ni «ficha».
- **Layout**: Un bloque `l-*` de `s05_layouts/` que solo coloca bloques y cajas (fila, columna, rejilla, extremos) y no tiene estética. Un componente `c-*` organiza sus propios elementos en su SCSS, pero no decide su lugar en la página.
- **Dato**: Un valor de solo lectura, como el número de municipios, que se ve como texto y no como una caja de texto (`hg-dato`).
- **Mensajes**: El panel de un formulario, encima de los botones, con los errores y avisos de los campos y de la API, y la confirmación de que se ha guardado un registro (`hg-mensajes`).
