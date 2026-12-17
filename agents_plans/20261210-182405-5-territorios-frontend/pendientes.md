---
description: Cosas pendientes de las pantallas de territorios (issue 4 del roadmap), para más adelante — no bloquean nada.
sources:
  - resource: municipios-pantalla.md
---

# Territorios · Pendientes para el futuro

Salieron al aplicar el plan de municipios. No forman parte de él.

- **Última página vacía:** al borrar el único municipio de la última página, la tabla se queda en esa página, sin filas. Habría que volver a la anterior.
- **Código repetido sin motivo:** json-server responde 500 sin `detail`, así que sale «No se ha podido completar la operación». Comprobar con el backend real que el 409 muestra su motivo.
- **Avisos `NG0912` en la consola de desarrollo:** Angular avisa de que los diálogos parecidos (detalles y formulario) generan el mismo identificador. Ya pasaba entre comunidad y provincia. No sale en `ng build`.
- **Total de municipios de una comunidad:** hoy el diálogo de la comunidad pide el total de cada provincia (`contarDeProvincia`, `?page=0&size=1`) y los suma, hasta 9 peticiones. Al conectar con el backend de Damián: confirmar la forma de la página (`page.totalElements`) y pedirle que ponga el número de municipios en la respuesta de la provincia o de la comunidad. Si lo hace, se borran el `effect` y las peticiones extra.
- **E2E «ver València entre los municipios»:** València está en la página 13. Se decide en el issue de tests.
