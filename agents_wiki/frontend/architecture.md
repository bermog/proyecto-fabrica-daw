---
description: Las carpetas de código del frontend Angular con qué va en cada una y cuál puede importar de cuál, las reglas de nombres de ficheros, clases y selectores, el routing, las 2 áreas tienda web y panel, y las pantallas que combinan datos de varios módulos del backend. Leer cuando añades o cambias una pantalla, un componente, un diálogo o un servicio de la API, o cambias cómo llama el frontend al backend.
---

# Arquitectura del frontend

## Carpetas

El frontend es el proyecto Angular de `frontend/`. Sus carpetas de código siguen la guía de estilo de Angular con la estructura de carpetas de [Angular: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas). Dentro de `frontend/src/app`:

| Carpeta | Contenido |
|---------|-----------|
| `api/` | Todo lo que habla con el backend. `api.ts` tiene lo que comparte toda la API, como la URL base y los mensajes de error. 1 carpeta por cada controller del backend, en kebab-case y sin `Controller`, con su servicio `<controller>-api.ts` y sus modelos `<controller>.model.ts`. `api/views/` tiene los modelos que devuelven varios controllers. |
| `core/` | Los servicios de toda la aplicación que no se muestran, agrupados por tema: `core/auth/` tiene la sesión, el login y el logout, los guards y el interceptor que manda al usuario al login cuando caduca la sesión. |
| `shared/ui/` | Piezas genéricas que no saben nada de esta aplicación: `componentes/`, `dialogos/` y `layout/`. |
| `shared/common/` | Piezas de esta aplicación que no son una funcionalidad: `main-layout/` (cabecera, menú lateral, contenido y pie), la cabecera, el menú lateral, el pie y el login. |
| `features/` | 1 carpeta por cada funcionalidad del menú, en singular. Dentro: `paginas/` con `<funcionalidad>.routes.ts` y 1 carpeta por página, `dialogos/`, `componentes/`, y 1 carpeta por cada subfuncionalidad con su propia opción de menú, con las mismas carpetas dentro. |

- `app.ts` solo tiene el router outlet. `app.config.ts` da el router, el cliente HTTP con el interceptor de auth, el locale `es-ES` y la moneda `EUR`.
- Los estilos globales están en `frontend/src/styles.scss` y su carpeta `styles/`.

### Imports entre carpetas

| Carpeta | Puede importar de |
|---------|-------------------|
| `features/` | `shared/`, `api/`, y los `componentes/` y `dialogos/` de otras funcionalidades. Nunca una página de otra funcionalidad: llega a ella el router. |
| `shared/common/` | `shared/ui/`, `core/`, `api/` |
| `core/` | `api/` |
| `shared/ui/` | Solo `shared/ui/` |
| `api/` | Solo `api/`. Un modelo que comparten varios controllers va en `api/views/`. |

## Áreas

El frontend tiene 2 áreas, según [Producto](../domain/product.md):

- La tienda web, para las Tiendas: el catálogo público, el registro, el carrito, los pedidos con sus pagos y documentos, y los datos de la Tienda.
- El panel, solo para los Trabajadores: pedidos, muebles, categorías, materiales, planta, compras, facturas emitidas y recibidas, cuentas, clientes, trabajadores y territorios.

## Convenciones de nombres

- Carpetas y ficheros en kebab-case, clases en PascalCase. Nombres en español, como los módulos del backend y el [glosario](../domain/glossary.md).
- Sin sufijo de tipo de Angular como `.component.ts`: un componente toma el nombre de su carpeta, `producto-listado/producto-listado.ts` con su `.html`, `.spec.ts` y, si tiene estilos, `.scss`. Su clase es `ProductoListado`.
- Un servicio de la API es `<controller>-api.ts` con la clase `<Controller>Api`, y sus métodos devuelven un `httpResource`. Un fichero de modelos acaba en `.model.ts`. El servicio de un diálogo es `<diálogo>-service.ts`, junto a su diálogo.
- El prefijo es `fhg-`, de Fábrica Hermanos García, en los selectores y en las variables CSS de los estilos, como `--fhg-sys-*` y `--fhg-sem-*`. Una página y un diálogo no tienen selector.
- Funcionalidades en singular. URLs en plural y en kebab-case: `/pedidos`, `/pedidos/:id`.
- Una página no tiene `.scss`. Solo tienen estilos propios los componentes de negocio de `features/` y `main-layout`, para ocupar toda la pantalla.

## Routing

- `app.routes.ts` tiene 1 ruta por funcionalidad, cargada con `loadChildren` desde su `<funcionalidad>.routes.ts`. Las rutas que necesitan login son hijas de `main-layout`, y el login queda fuera.
- `app.routes.ts` carga `main-layout` con `loadComponent`, porque si va en el bundle inicial se supera su presupuesto de 500 kB de `angular.json` y `ng build` avisa.
- Una funcionalidad carga cada página con `loadComponent`. Una subfuncionalidad cuelga de una ruta sin página que solo agrupa a sus hijas.

## Componentes

- Angular Material se usa directamente. Un componente que envuelve a otro solo se crea cuando Material no tiene ese componente o cuando el mismo código se repite en varias páginas.
- Nunca se dan estilos a las clases internas de Material (`.mdc-*`, `.mat-mdc-*`): se usan sus mixins de overrides.

## Dependencias

- El frontend llama al backend por HTTP bajo /api, a través de nginx, según [Arquitectura común](../common/architecture.md). Cada módulo del backend tiene su propio contrato OpenAPI, según [Arquitectura del backend](../backend/architecture.md#carpetas).
- Una pantalla que necesita datos de 2 módulos del backend llama a 1 endpoint de cada uno y combina los datos (ADR-01 de [las decisiones comunes](../common/ADR.md)), según [Monolito modular](../backend/modular-monolith.md#pantallas-con-datos-de-varios-módulos):

| Pantalla | Datos | Endpoint de |
|----------|-------|-------------|
| Materiales | Stock y mínimo | `inventario` |
| Materiales | Cantidad pedida al Proveedor y no recibida | `compras` |
| Detalle de un material | Muebles que lo usan | `fabricacion` |
| Clientes | Datos de la Tienda | `usuarios` |
| Clientes | Número de pedidos de cada Tienda | `ventas` |
