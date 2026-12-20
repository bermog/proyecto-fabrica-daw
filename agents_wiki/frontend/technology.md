---
description: Los frameworks y librerías del frontend Angular, con TypeScript 6 en modo strict, Sass con BEM, la letra Inter, los iconos y Angular Material solo para los diálogos, su build servido por nginx con el límite de 550 kB del bundle inicial, los comandos para arrancarlo, hacer el build y pasar los tests unitarios desde la carpeta frontend, y que en local va contra el backend real. Leer cuando añades una dependencia, ejecutas un comando o eliges una herramienta en el frontend.
---

# Tecnología del frontend

## Frameworks y librerías

Las versiones están en [Tecnología común](../common/technology.md).

- Angular 22: la aplicación, con la tienda web para las Tiendas y el panel para los Trabajadores.
- TypeScript 6.x, HTML 5 y CSS 3 con Sass (SCSS): el código y los estilos.
- Inter: la letra de la aplicación, del paquete `@fontsource-variable/inter`, así que va dentro del build.
- Angular Material y Angular CDK 22: solo para abrir los diálogos con `MatDialog` (ADR-08 de [las decisiones](ADR.md)). Se instalaron con `npm install` y no con `ng add`, para que no cambien los estilos: el aspecto de los diálogos es propio. Las tablas, los formularios, el paginador, los botones y los iconos no usan Material.
- Iconos: trazos SVG propios en el componente `hg-icono` (`Icono`), con el `<svg>` dentro, sin librería de iconos.
- Vitest: los tests unitarios, en los ficheros `.spec.ts`.
- Node.js y npm, con el Angular CLI: el build y los scripts.

## Comandos

Ejecuta cada comando desde `frontend/`.

- `npm start`: arranca el frontend con `ng serve` y manda `/api` al backend real en `http://localhost:8080` según [proxy.conf.json](/frontend/proxy.conf.json). Antes hay que tener el backend levantado, con IntelliJ o con Docker Compose, según [Despliegue](../common/deployment.md). `python3 dev.py start`, desde la raíz del repositorio, arranca los 2.
- `ng build`: hace el build del frontend que sirve nginx, según [Arquitectura común](../common/architecture.md).
- `ng test`: pasa los tests unitarios. Con `--watch=false` los pasa 1 vez y termina.

## Restricciones técnicas

Según [Tecnología común](../common/technology.md):

- TypeScript se queda en 6.x y no en 7.0, porque el compilador nativo de TypeScript 7 aún no da soporte estable al chequeo de templates de Angular (`strictTemplates`).
- TypeScript corre en modo `strict`, sin `any` implícito. Los `tsconfig` no lo escriben, porque TypeScript 6 lo activa por defecto.
- Cada campo que valida un formulario lo valida también el backend.
- `ng build` avisa si el bundle inicial pasa de 550 kB (`budgets` de [angular.json](/frontend/angular.json)). El arranque pesa unos 514 kB porque Material entra en él: `app.config.ts` y los servicios en root lo importan. El límite se subió de 500 kB por eso.
- Un `.spec.ts` no espera a `fixture.whenStable()` mientras una petición de `httpResource` está pendiente, porque no termina.
