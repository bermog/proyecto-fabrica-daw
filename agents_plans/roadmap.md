# Plan de implementación: Fábrica Hermanos García

Cinco sprints de dos semanas, del miércoles 9 de diciembre de 2026 al martes 16 de febrero de 2027. El 16 de febrero tiene que estar todo implementado y desplegado, integraciones incluidas. El producto está en [el índice del wiki](../agents_wiki/index.md) y [Usuarios](../agents_wiki/domain/users.md).

| Sprint | Fechas         | Objetivo                                                                                         | Estado                       |
| ------ | -------------- | ------------------------------------------------------------------------------------------------ | ---------------------------- |
| 1      | 9 dic – 22 dic | Arquitectura básica y `territorios`, en local                                                    | En curso: tareas 1–10 hechas |
| 2      | 23 dic – 5 ene | Primer despliegue, login real, tiendas, trabajadores y API key (`usuarios`)                      | Pendiente                    |
| 3      | 6 ene – 19 ene | Catálogo, materiales y configuración de la planta (`catalogo`, `inventario`, `fabricacion`)      | Pendiente                    |
| 4      | 20 ene – 2 feb | Pedidos, pagos y facturas, con la API para tiendas y sus colas (`ventas`)                        | Pendiente                    |
| 5      | 3 feb – 16 feb | Fabricar, compras, cuentas e integraciones de compras (`fabricacion`, `compras`, `contabilidad`) | Pendiente                    |

Cada integración se hace en el mismo sprint que el módulo al que pertenece, no al final. Así, el último sprint no acumula todas las integraciones, y cada paso manual y su versión integrada se prueban juntos.

## Reparto

Somos 2 personas. Cada una se encarga sobre todo de una capa, pero ninguna está atada a ella: los 2 trabajan en el backend y en el frontend según lo que pida cada tarea. El nombre de una tarea o de un bloque dice quién la lleva, no quién puede tocar su código.

- **Damian, sobre todo backend:** el proyecto Maven, los módulos, las migraciones, los contratos OpenAPI, la seguridad, las integraciones, los tests unitarios, de arquitectura, de API y de carga, y el despliegue (`compose.yaml` de este repositorio y el servidor).
- **Fernando, sobre todo frontend:** el proyecto Angular, las pantallas de la tienda y del panel, los formularios con su validación, y los tests E2E.

Para trabajar cada uno por su lado:

- **El contrato es la frontera.** Damian escribe el `<modulo>.yaml` de cada módulo al principio del sprint, antes que su código, y Fernando lo revisa antes de que nadie programe contra él. Cuando lo aprueba, cada uno programa contra él sin esperar al otro.
- **Fernando no espera al backend:** programa contra un servidor simulado generado desde el contrato. Las dos partes se juntan al final del sprint, con los tests E2E contra el backend real.
- **Un issue de GitHub y una rama por trabajo**, con `/do-git`, desde `develop`. No hay PRs: `/do-git issue-finish` lleva el issue a `develop` en un solo commit.
- **Cada uno planifica sus issues** con do-plan. Lo que cambie el contrato se acuerda entre los 2 antes de programarlo.
- **Cambiar el contrato a mitad de sprint** se avisa, y el otro revisa el contrato antes de programarlo, porque rompe el trabajo de los 2.
- **La demo de cada sprint se hace juntos**, con el flujo completo en el servidor.

## Cómo se trabaja en cada sprint

- **API first:** cada módulo empieza por su contrato `resources/openapi/<modulo>.yaml`. Backend y frontend se programan contra él.
- **Hecho** significa:
  - `mvn package` pasa: tests unitarios, de arquitectura y Error Prone.
  - Pitest pasa sobre `domain` y los casos de uso de los módulos del sprint.
  - Los tests de API (`npm run test:api`) y E2E (`npm run test:e2e`) del sprint pasan.
  - Todo lo que valida un formulario también lo valida el backend.
  - Está desplegado en `http://<alumno>.daw.cip.fpmislata.com`. Lo que no está desplegado no existe. Se exige desde el sprint 2; el sprint 1 se da por hecho en local.
- Cada módulo nuevo añade su migración (`V<n>__<modulo>.sql`), su `package-info.java` y su `<Modulo>ExceptionHandler`.
- Las llamadas HTTP a otros sistemas se prueban con un servidor simulado, y las colas, con un RabbitMQ en contenedor. No se espera a que las aplicaciones de los otros grupos estén listas.
- Cada sprint termina con una demo del flujo que cierra.

## Sprint 1 (9 dic – 22 dic): arquitectura básica y `territorios`

**Objetivo:** la estructura mínima del backend y del frontend funcionando en local, con un módulo de punta a punta: un CRUD de comunidades, provincias y municipios en el backend, y una SPA con una implementación sencilla de cada pantalla. Los tests se hacen al final, en una tarea aparte.

El sprint se divide en 10 tareas. Las 4 primeras van en 2 líneas en paralelo: Damian hace la 1 y después la 2, y Fernando, la 3 y después la 4. Damian escribe el contrato `territorios.yaml` antes de que Fernando empiece la tarea 4. Después, Fernando hace la 5 (estilos), y Damian, la 6 (backend real), la 7 (tests), la 8 (padre en las respuestas), la 9 (envoltorio de las respuestas y Swagger UI, en el backend y en el frontend) y la 10 (script de arranque en local). Cada tarea tiene su propio issue de GitHub y su carpeta de plan `AAAA-MM-DD-<issue>`, con la cadena `especificacion.md` → `diseno.md` → `tareas.md`, y se planifica cuando su responsable termina la anterior.

En este sprint, **hecho** es que la aplicación arranca en local y el CRUD funciona desde la SPA. Al cerrar la tarea 7 también pasan los tests unitarios y de arquitectura del backend. El resto de la definición de hecho (Error Prone, Pitest, tests de API y E2E, y despliegue) se cumple en el sprint 2.

### [x] Tarea 1: backend base (`backend-base`), Damian, #2

- [x] Proyecto Maven con Spring Boot 4.2.0, Spring Modulith 2.2.0, MapStruct, `openapi-generator-maven-plugin`, Flyway y MariaDB.
- [x] `application.yml` con `ddl-auto=validate` y `open-in-view=false`.
- [x] `shared`, solo lo que usa `territorios`: `BusinessException`, `NotFoundException`, `GlobalExceptionHandler` y `MapStructConfig`.

### [x] Tarea 2: CRUD de `territorios` (`territorios-backend`), Damian, #6

- [x] `territorios` siguiendo la plantilla de paquetes:
  - [x] contrato `territorios.yaml`;
  - [x] modelos, casos de uso, repositorios, entidades y mappers de `ComunidadAutonoma`, `Provincia` y `Municipio`;
  - [x] CRUD de los tres recursos, con el listado de las provincias de una comunidad y de los municipios de una provincia, que usa la SPA de la tarea 4;
  - [x] `V1__territorios.sql`, con las tablas y los datos del INE (en `INSERT` de varias filas, no uno por fila) de [Provincias y municipios](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:provincias-municipios): `comunidades.csv`, `provincias.csv` y el `municipios.csv` de `municipios.zip`;
  - [x] los códigos del INE son texto, no números, para no perder los ceros a la izquierda (`01`, `03014`): 2 dígitos la comunidad y la provincia, y 5 el municipio. Cambiado por el plan `territorios-clave-natural`: la clave es un id `BIGINT` y el código del INE es una clave natural única que se puede cambiar;
  - [x] borrados con `RESTRICT`: una comunidad con provincias o una provincia con municipios no se borra;
  - [x] `TerritoriosModule` con `MunicipioSummary` (en el plan, `MunicipioDto`), que usará `usuarios`.

### [x] Tarea 3: frontend base (`frontend-base`), Fernando, #3

- [x] Estructura mínima del panel del trabajador: barra, menú lateral y rutas.

### [x] Tarea 4: pantallas de `territorios` (`territorios-frontend`), Fernando, #5

- [x] Una implementación sencilla de cada pantalla de la SPA, con los datos de los endpoints de la tarea 2:
  - [x] consulta en cascada: comunidades, las provincias de la comunidad elegida y los municipios de la provincia elegida;
  - [x] alta, edición y borrado de cada una de las tres listas, con un formulario de código y nombre obligatorios, una confirmación antes de borrar y el error del backend mostrado al usuario.

### [x] Tarea 5: aplicación de estilos (`aplicacion-estilos`), Fernando, #8

- [x] Los estilos de la marca Hermanos García en el frontend.

### [x] Tarea 6: backend real en lugar de json-server (`territorios-backend-real`), Damian, #9

- [x] Las pantallas de `territorios` llaman al backend real (`proxy.conf.json`, hacia `localhost:8080`) en lugar de a json-server.
- [x] Quitar json-server: la carpeta `frontend/json-server`, el script `api`, la dependencia y `proxy.conf.json`.
- [x] El CRUD funciona de punta a punta en local, con los errores del backend mostrados al usuario.

### [x] Tarea 7: tests del backend (`territorios-tests`), Damian, #11

- [x] Tests unitarios, con JUnit 5 y Mockito, de los modelos y casos de uso de `territorios`.
- [x] Tests de arquitectura, con ArchUnit: `ArchitectureTest`, `LayerArchitectureTest` y las reglas de `ConventionArchitectureTest` que ya tienen clases que comprobar.

**Nota:** las reglas de ArchUnit fallan si no encuentran clases que comprobar. Las de paquetes que aún no existen (`security`, `storage`, `client`, `messaging`, eventos, `persistence/dto`) se añaden en el sprint en que aparece su primer paquete.

### [x] Tarea 8: el padre completo en las respuestas (`territorios-padre`), Damian, #18

Las respuestas de provincias y municipios devuelven su padre completo, igual que cuando se pide ese padre, en lugar de solo su id. Las peticiones siguen recibiendo solo el id (`comunidadId`, `provinciaId`). Cambia el contrato, y Damian también hace los cambios del frontend.

- [x] Backend:
  - [x] en `territorios.yaml`, `ProvinciaResponse.comunidad` es un `ComunidadResponse` y `MunicipioResponse.provincia`, un `ProvinciaResponse`: un municipio trae su provincia y la comunidad de esta;
  - [x] igual en `usecase.dto`: `ProvinciaResult.comunidad` es un `ComunidadResult` y `MunicipioResult.provincia`, un `ProvinciaResult`. No hay tipos nuevos;
  - [x] los resúmenes públicos también llevan el padre: `ProvinciaSummary.comunidad` es un `ComunidadSummary` y `MunicipioSummary.provincia`, un `ProvinciaSummary`.
- [x] Frontend:
  - [x] `provincia.model.ts` y `municipio.model.ts` usan el padre en lugar de su id;
  - [x] el diálogo de municipio lee la comunidad de la provincia elegida y deja de pedirla con `ComunidadApi`.
- [x] Tests: mappers, casos de uso y tests de API de las respuestas.
- [x] Wiki: ADR del padre embebido en las respuestas, con los tipos que ya existen, y solo el id en las peticiones. Si `ProvinciaResponse` gana campos que solo necesita su propia pantalla, el padre embebido pasa a un tipo reducido con su sufijo en la convención.

### [x] Tarea 9: envoltorio de las respuestas y Swagger UI (`respuestas-envoltorio`), Damian, #21

Todas las respuestas del backend usan el mismo envoltorio, que sustituye a `ProblemDetail` (RFC 9457) y al par `content`/`page` de los listados, y el frontend pasa a leerlo. El backend y el frontend se cambian en el mismo issue, para que la aplicación no quede rota entre medias. Plan: [20261219-214009-21-respuestas-envoltorio](20261219-214009-21-respuestas-envoltorio/tareas.md), en 2 fases.

- [x] Fase 1, Swagger UI y municipios por comunidad:
  - [x] Swagger UI con springdoc-openapi 3.3.0, solo en desarrollo con la variable `SWAGGER_UI_ENABLED`, que enseña los contratos de `resources/openapi` tal cual, servidos por `shared.config.OpenApiConfig`;
  - [x] `GET /api/comunidades/{id}/municipios` paginado, en espejo del de la provincia (404 si la comunidad no existe);
  - [x] el diálogo de la comunidad lee el total de municipios con 1 sola petición en lugar de 1 por provincia, y desaparece `countByProvincia`.
- [x] Fase 2, el envoltorio:
  - [x] `data` siempre, también `null` en los errores y los borrados; `pagination` solo en los listados paginados (`number`, `size`, `totalElements` y `totalPages`); `messages` solo cuando hay algo que decir;
  - [x] `messages.info` es 1 texto fijo por operación con su género («Provincia creada», «Comunidad autónoma actualizada», «Municipio borrado»), y el diálogo de edición enseña `${info}: «${código} - ${nombre}».`; el borrado no se enseña;
  - [x] `messages.error` es una lista de `{code, field, description}`, con `code` en texto (`MUNICIPIO_NOT_FOUND`, `VALIDATION`…), `field` solo en los errores de validación, con la ruta completa, y `description` en español; el `500` lleva una referencia de 8 caracteres que también va al log;
  - [x] los códigos de estado HTTP no cambian, salvo `DELETE`, que pasa de `204` a `200` para llevar el mensaje;
  - [x] backend: `ApiResponse`, `Messages`, `ErrorMessage` y `Pagination` en `shared.response`, mapeados desde el contrato con `schemaMappings`; cada excepción declara su `code`;
  - [x] frontend: todos los métodos de los servicios de `api/` devuelven el envoltorio tal cual, y las pantallas leen `data` y `pagination`; `mensajesDeError` lee `messages.error`.
- [x] Tests: unitarios, de arquitectura y del frontend adaptados. Los tests de API quedan para el sprint 2.
- [x] Wiki: ADR del envoltorio (inspirado en JSON:API y la guía JSON de Google, y por qué sustituye a RFC 9457), los errores de [Arquitectura](../agents_wiki/backend/architecture.md#errores), las convenciones HTTP que se siguen (subrecursos para los cambios de estado, `401` frente a `403`, `page`/`size`/`sort`, fechas ISO 8601, dinero en `BigDecimal`) y las que se descartan a propósito (PATCH, `422`, ETag, HATEOAS, versión en la URL).

### [x] Tarea 10: script de arranque en local (`script-arranque`), Damian, #23

Un solo comando, `dev.py` en la raíz, en Python para que funcione en macOS, Linux y Windows, arranca y para el backend y el frontend en local.

- [x] `python3 dev.py start`:
  - [x] crea el `.env` desde `.env.example` si no existe, y no toca uno que ya existe;
  - [x] arranca solo la parte que está parada: el backend y MariaDB con `docker compose up -d --build`, y el frontend con `ng serve -o`, con `npm ci` antes si falta `node_modules`;
  - [x] abre en el navegador Swagger UI y el frontend, y termina cuando los 2 responden.
- [x] `python3 dev.py stop`: para el frontend que arrancó el script y los contenedores, sin borrar los datos de MariaDB.
- [x] Wiki: el script en [Despliegue](../agents_wiki/common/deployment.md#arrancar-en-local) y en las páginas de tecnología.

## Sprint 2 (23 dic – 5 ene): login, `usuarios` y API key

Coincide con las vacaciones de Navidad, así que tiene menos trabajo que los demás.

**Objetivo:** lo hecho en el sprint 1 está desplegado, el login funciona, con JWT y roles, las tiendas se registran y el trabajador les da su API key.

**Despliegue (`despliegue`), lo primero del sprint (Damian):**

- [ ] Añadir a `compose.yaml` nginx con el frontend y `/api` hacia Java (el servidor Java y MariaDB ya están).
- [ ] Desplegado en el servidor del instituto, con `territorios` del sprint 1. Desde aquí, cada sprint se despliega al terminar.

**Backend (Damian):**

- [ ] `usuarios`: `Cliente` y `Trabajador`, `AuthUseCase`, `V2__usuarios.sql` con `admin`/`admin` cifrado con BCrypt.
- [ ] `security/`: `SecurityConfig` con `@EnableMethodSecurity`, `JwtFilter`, `JwtService` y `ApiKeyFilter`.
- [ ] `@PreAuthorize("hasRole('TRABAJADOR')")` en los endpoints de `territorios`, y `FabricaProperties` con `fabrica.*` en `application.yml`.
- [ ] Registro de la tienda, cambio de sus datos (sin nombre ni CIF) y de su contraseña.
- [ ] Alta y baja de trabajadores (nadie se da de baja a sí mismo), y cambio de los datos y la contraseña propios.
- [ ] `generarApiKey`: una clave nueva invalida la anterior, y solo se guarda su hash.
- [ ] `SecurityArchitectureTest` y la regla «`security` solo en `usuarios`».

**Frontend (Fernando):**

- [ ] Pantalla de login: formulario de email y contraseña con su validación. Llama al backend, guarda el token y redirige según el rol.
- [ ] Guardas de rutas: el panel solo para trabajadores.
- [ ] Registro de la tienda y página «Mis datos».
- [ ] Mantenimiento de trabajadores, y listado de clientes con el botón «Dar API key» (sin el número de pedidos, que llega con `ventas`).

**Pendiente del sprint 1 (`territorios`):**

- [ ] Error Prone y Pitest en el `pom.xml` (Damian).
- [ ] Tests de API: CRUD de los tres recursos y los borrados rechazados (Damian).
- [ ] Tests E2E (Fernando):
  - [ ] elegir «Comunitat Valenciana» y «Valencia/València» y ver «València» entre los municipios;
  - [ ] alta, edición y borrado de una provincia y de un municipio;
  - [ ] borrado rechazado de una comunidad con provincias.

**Tests (API: Damian; E2E: Fernando):** login correcto e incorrecto, acceso denegado al panel para una tienda, registro, baja de trabajadores, y `401` sin cuerpo con una API key inválida.

## Sprint 3 (6 ene – 19 ene): `catalogo`, `inventario` y configuración de la planta

**Objetivo:** la tienda ve el catálogo sin registrarse, y el trabajador lleva muebles, materiales, despieces y líneas de planta.

**Backend (Damian):**

- [ ] `shared`: `Dinero` y `contador/` con `ContadorService` y `V3__shared.sql`, que usa `catalogo` desde este sprint.
- [ ] `catalogo`: muebles (con peso y medidas del bulto, y baja lógica), categorías y fotos.
  - [ ] `V4__catalogo.sql`.
  - [ ] Fotos por `multipart`, en la carpeta de `fabrica.fotos.directorio`, servidas por `GET /api/fotos/{fichero}`.
  - [ ] Búsqueda pública con `BuscarMueblesDto`.
  - [ ] Números `HG-PROD-0012` con `ContadorService`.
  - [ ] Reglas de ArchUnit de `storage`.
  - [ ] Volumen de las fotos en `compose.yaml`.
- [ ] `inventario`: materiales con stock y mínimo, `V5__inventario.sql`, `MaterialView.bajoMinimo`.
- [ ] `fabricacion`, primera parte: tipos de pieza, acabados, despieces y líneas de fabricación. `V6__fabricacion.sql` completo, también con `Fabricacion`, `LineaFabricada` y las piezas. `MueblePorMaterialProjection`.

**Frontend (Fernando):**

- [ ] Tienda: catálogo con filtros por categoría, nombre y precio, y ficha del mueble.
- [ ] Panel: muebles con sus fotos, categorías, materiales con el filtro «bajo mínimo», tipos de pieza, acabados, despieces y líneas de planta.

**Tests (API: Damian; E2E: Fernando):** búsqueda del catálogo, subida de fotos, filtro de bajo mínimo, despiece de un mueble y borrado rechazado de un acabado en uso.

## Sprint 4 (20 ene – 2 feb): `ventas` con sus integraciones

**Objetivo:** la tienda hace un pedido y lo paga, desde la web o desde su aplicación, y recibe los avisos por cola.

**Backend (Damian):**

- [ ] Carrito y pedido (`HG-PED-2026-0047`), con los precios y el IVA del momento. `V7__ventas.sql`.
- [ ] Gastos de envío: fijos en `Configuracion` o pedidos a `POST /api/calculos` del transporte (`CalculoEnvioClient`, con `RestClient`).
- [ ] Pagos, único o en dos plazos: apuntados a mano o recibidos por `comercio.transferencia.recibida.{CIF}`, sin procesar dos veces el mismo `idTransferencia`. El primero pasa el pedido a `RECIBIDO` y emite la factura (`HG-F-2026-0033`).
- [ ] Cancelación en `PENDIENTE_DE_PAGO`.
- [ ] Factura en PDF con OpenPDF.
- [ ] API para tiendas: `POST /api/pedidos` y `POST /api/pedidos/{numero}/cancelacion`, con `PedidoApiExceptionHandler` (`422` con motivo, `404` sin cuerpo).
- [ ] Publicación de `pedido.estado` (con `subestado: null`) y `factura.emitida` después del commit.
- [ ] `RabbitConfig` en `shared` y `VentasRabbitConfig`. Reglas de ArchUnit de `client` y `messaging`.
- [ ] `PedidosPorClienteProjection` y `PagoDto` para `contabilidad`.

**Frontend (Fernando):**

- [ ] Tienda: carrito, hacer el pedido (dirección, forma de pago, envío y total), mis pedidos con lo pagado y lo pendiente, cancelar y descargar la factura.
- [ ] Panel: pedidos filtrados por estado, apuntar pagos, gastos de envío y número de pedidos en el listado de clientes.

**Despliegue (Damian):** RabbitMQ accesible desde el servidor Java, y las claves de los otros sistemas en `application.yml`.

**Tests (API: Damian; E2E: Fernando):**

- [ ] API: pedido por la API con API key, cancelación (`204`, `404`, `422`), transferencia repetida.
- [ ] E2E: pedido desde la web hasta `RECIBIDO`, pago en dos plazos y descarga de la factura.

## Sprint 5 (3 feb – 16 feb): fabricar, `compras`, `contabilidad` y cierre

**Objetivo:** el ciclo del pedido llega hasta `ENTREGADO`, con compras y cuentas, a mano y con integración.

**Backend (Damian):**

- [ ] `fabricacion`, segunda parte:
  - [ ] «Fabricar», con la comprobación del stock bloqueada y el aviso de falta de stock en el listado de pedidos;
  - [ ] la planta pieza a pieza (gasta el stock), acabados y montaje;
  - [ ] `FabricacionTerminada`, que pasa el pedido a `PREPARADO` o `PENDIENTE_DEL_SEGUNDO_PAGO`.
- [ ] `compras` (`V8__compras.sql`):
  - [ ] compra de materiales al proveedor, con su catálogo (`GET /api/materiales`) y su pedido por HTTP;
  - [ ] pagos realizados, a mano o con `POST /api/transferencias` del banco;
  - [ ] recepción de la mercancía (`reponer`);
  - [ ] contratación del transporte con expediciones y bultos, a mano o por HTTP; `ENVIADO` genera el albarán (`HG-ALB-2026-0029`);
  - [ ] cancelación de compras, también en el sistema de quien vende;
  - [ ] estados a mano o por `comercio.pedido.estado.{CIF}`, y facturas recibidas a mano o por `comercio.factura.emitida.{CIF}`.
- [ ] `contabilidad`: IVA trimestral y dinero que debería haber en el banco.

**Frontend (Fernando):**

- [ ] Panel: pantalla de la planta, compras, facturas recibidas con el filtro de pendientes, y cuentas.
- [ ] Tienda: descarga del albarán.
- [ ] Pantalla de materiales completa: cantidad pedida al proveedor y muebles que usan cada material.

**Cierre (últimos días):**

- [ ] Pruebas de carga con JMeter de los endpoints principales (Damian).
- [ ] Prueba de punta a punta con las aplicaciones de los otros grupos, si están desplegadas (los 2).

**Tests (API: Damian; E2E: Fernando):** pedido de punta a punta hasta `ENTREGADO`, falta de stock y compra al proveedor, factura recibida por cola antes y después del pago, e IVA de un trimestre.

## Riesgos

- **Sprint 5 es el más cargado**, y no puede pasar nada a después de febrero. Para aligerarlo:
  - `V6__fabricacion.sql` y la configuración de la planta se adelantan al sprint 3;
  - `contabilidad` solo consulta, así que se puede programar en paralelo desde el primer día del sprint, con datos de prueba.
    Si al final del sprint 4 no está terminado `ventas`, hay que recortar alcance o añadir horas antes de empezar el 5, no al final.
- **Sprint 2 en Navidad:** si no se completa, el registro de tiendas y la API key pasan al principio del sprint 3. El despliegue no se aplaza: es lo primero del sprint 2.
- **Carga desigual entre los 2:** las integraciones, las colas y el despliegue son del backend, así que los sprints 4 y 5 cargan más a Damian. Si al final de un sprint Damian va atrasado y Fernando no, Fernando toma los tests de API del sprint siguiente o un módulo de solo consulta, como `contabilidad`, con su contrato ya aprobado.
- **Aplicaciones de otros grupos:** puede que no estén listas a tiempo. Las integraciones se prueban contra servidores simulados, y cada paso tiene su versión manual.
- **Primera integración del despliegue:** se hace al principio del sprint 2 a propósito, para no descubrir problemas del servidor al final. Hasta entonces, el sprint 1 solo se prueba en local.
