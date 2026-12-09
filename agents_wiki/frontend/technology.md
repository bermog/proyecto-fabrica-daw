---
description: Los frameworks del frontend Angular, TypeScript 6 en modo strict, Angular Material y Sass, su build servido por nginx, y los comandos npm para arrancarlo, pasar el lint, hacer el build y probarlo desde la carpeta frontend. Leer cuando añades una dependencia, ejecutas un comando o eliges una herramienta en el frontend.
---

# Tecnología del frontend

## Frameworks y librerías

Las versiones están en [tech.md](/tech.md).

- Angular 22: la aplicación, con la tienda web para las Tiendas y el panel para los Trabajadores.
- Angular Material: los componentes de las pantallas.
- TypeScript 6.x, HTML 5 y CSS 3 con Sass (SCSS): el código y los estilos.
- Node.js y npm, con el Angular CLI: el build y los scripts.

## Comandos

Ejecuta cada comando desde `frontend/`.

- `npm start`: arranca el frontend en local con `ng serve`.
- `npm run lint`: revisa el código con `ng lint`.
- `ng build`: hace el build del frontend que sirve nginx, según [Arquitectura común](../common/architecture.md).
- `npm run test:e2e`: los tests end-to-end, según [Tests comunes](../common/testing.md).

## Restricciones técnicas

Según [tech.md](/tech.md):

- TypeScript se queda en 6.x y no en 7.0, porque el compilador nativo de TypeScript 7 aún no da soporte estable al chequeo de templates de Angular (`strictTemplates`).
- TypeScript corre en modo `strict`, sin `any` implícito.
- Cada campo que valida un formulario lo valida también el backend.
