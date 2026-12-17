---
description: Los frameworks y librerías del frontend Angular, con TypeScript 6 en modo strict, Sass con BEM, la letra Inter, los iconos y Angular Material solo para los diálogos, su build servido por nginx con el límite de 550 kB del bundle inicial, los comandos para arrancarlo, hacer el build y pasar los tests unitarios desde la carpeta frontend, y el backend simulado con json-server, con sus ids, sus 409 y el orden de los listados, y cómo arrancar contra el backend real. Leer cuando añades una dependencia, ejecutas un comando, eliges una herramienta en el frontend o cambias los datos simulados.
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
- json-server: el [backend simulado](#backend-simulado) en local.
- Node.js y npm, con el Angular CLI: el build y los scripts.

## Comandos

Ejecuta cada comando desde `frontend/`.

- `npm start`: arranca el frontend en local con `ng serve`, que manda `/api` a `http://localhost:3000` según [proxy.conf.json](/frontend/proxy.conf.json).
- `npm run api`: arranca el [backend simulado](#backend-simulado) en el puerto 3000, o en el de la variable `PORT`.
- `npm run start:backend`: como `npm start`, pero manda `/api` al backend real en `http://localhost:8080` según [proxy.backend.conf.json](/frontend/proxy.backend.conf.json).
- `ng build`: hace el build del frontend que sirve nginx, según [Arquitectura común](../common/architecture.md).
- `ng test`: pasa los tests unitarios. Con `--watch=false` los pasa 1 vez y termina.

## Backend simulado

En local, json-server sirve la API de comunidades, provincias y municipios con los datos del INE. Está en [frontend/json-server](/frontend/json-server), y la aplicación solo lo conoce por el proxy, así que usar uno u otro es elegir el comando que arranca el frontend.

- [server.cjs](/frontend/json-server/server.cjs) adapta json-server al contrato: las páginas de municipios, el código repetido, el borrado con hijos, el padre que no existe y el orden. Las rutas anidadas están en [routes.json](/frontend/json-server/routes.json).
- Cada elemento se identifica por su `id` numérico, y enlaza con su padre por `comunidadId` o `provinciaId`.
- Un alta o un `PUT` con un código que ya existe da un 409 con su `detail`.
- Borrar una comunidad con provincias o una provincia con municipios da un 409 con su `detail`, según [Territorios](../domain/territorios.md).
- Pedir las provincias o los municipios de un padre que no existe, o guardar una provincia o un municipio con él, da un 404 con su `detail`.
- Los listados salen ordenados por código, también los de páginas.
- Los cambios se guardan en `frontend/json-server/db.json`, que está en git y tiene solo los datos del INE, con los mismos ids que la migración del backend, así que los datos de una prueba se descartan antes de hacer commit.
- Un alta sin código recibe el siguiente al último, y si no queda ninguno, un 409 con su `detail`, según [Territorios](../domain/territorios.md).
- No valida los datos.

## Restricciones técnicas

Según [Tecnología común](../common/technology.md):

- TypeScript se queda en 6.x y no en 7.0, porque el compilador nativo de TypeScript 7 aún no da soporte estable al chequeo de templates de Angular (`strictTemplates`).
- TypeScript corre en modo `strict`, sin `any` implícito. Los `tsconfig` no lo escriben, porque TypeScript 6 lo activa por defecto.
- Cada campo que valida un formulario lo valida también el backend.
- json-server se queda en 0.17.4 y no en la 1.0, porque la 1.0 está en beta.
- `ng build` avisa si el bundle inicial pasa de 550 kB (`budgets` de [angular.json](/frontend/angular.json)). El arranque pesa unos 514 kB porque Material entra en él: `app.config.ts` y los servicios en root lo importan. El límite se subió de 500 kB por eso.
- Un `.spec.ts` no espera a `fixture.whenStable()` mientras una petición de `httpResource` está pendiente, porque no termina.
