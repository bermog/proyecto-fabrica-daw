---
description: Los frameworks y librerías del frontend Angular, con TypeScript 6 en modo strict, Angular Material, Sass, la letra Inter y los iconos, su build servido por nginx, y los comandos para arrancarlo, hacer el build y pasar los tests unitarios desde la carpeta frontend. Leer cuando añades una dependencia, ejecutas un comando o eliges una herramienta en el frontend.
---

# Tecnología del frontend

## Frameworks y librerías

Las versiones están en [Tecnología común](../common/technology.md).

- Angular 22: la aplicación, con la tienda web para las Tiendas y el panel para los Trabajadores.
- Angular Material: los componentes de las pantallas.
- TypeScript 6.x, HTML 5 y CSS 3 con Sass (SCSS): el código y los estilos.
- Inter: la letra de la aplicación, del paquete `@fontsource-variable/inter`, así que va dentro del build.
- Material Symbols Outlined: los iconos de `mat-icon`, que `index.html` carga de Google Fonts.
- Vitest: los tests unitarios, en los ficheros `.spec.ts`.
- Node.js y npm, con el Angular CLI: el build y los scripts.

## Comandos

Ejecuta cada comando desde `frontend/`.

- `npm start`: arranca el frontend en local con `ng serve`.
- `ng build`: hace el build del frontend que sirve nginx, según [Arquitectura común](../common/architecture.md).
- `ng test`: pasa los tests unitarios. Con `--watch=false` los pasa 1 vez y termina.

## Restricciones técnicas

Según [Tecnología común](../common/technology.md):

- TypeScript se queda en 6.x y no en 7.0, porque el compilador nativo de TypeScript 7 aún no da soporte estable al chequeo de templates de Angular (`strictTemplates`).
- TypeScript corre en modo `strict`, sin `any` implícito. Los `tsconfig` no lo escriben, porque TypeScript 6 lo activa por defecto.
- Cada campo que valida un formulario lo valida también el backend.
