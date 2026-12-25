---
description: Los 8 módulos de negocio del monolito modular más shared, las capas de cada módulo y qué va en cada paquete, las reglas de nombres, qué módulo puede usar cuál, los DTOs y mappers de cada capa, las transacciones, los handlers de errores con sus `code`, la forma de las respuestas y las convenciones HTTP que se siguen y las que se descartan. Leer cuando añades, mueves o renombras una clase o un paquete, cambias cómo depende un módulo de otro, añades un error o un endpoint o decides un estado HTTP.
---

# Arquitectura del backend

El backend es un monolito modular con arquitectura limpia dentro de cada módulo. El detalle de cada módulo está en [Monolito modular](modular-monolith.md), la plantilla de paquetes en [Plantilla de un módulo](module-structure.md), las decisiones están en [las decisiones del backend](ADR.md), y las reglas se comprueban en cada `mvn package` con los tests de arquitectura de [ArchitectureArchTest](/backend/src/test/java/com/hg/factory/ArchitectureArchTest.java), según [Tests](testing.md#tests-de-arquitectura).

## Carpetas

El backend es el proyecto Maven de [backend](/backend), con su fichero de build [pom.xml](/backend/pom.xml). El paquete base es `com.hg.factory`, con la clase [FabricaApplication](/backend/src/main/java/com/hg/factory/FabricaApplication.java) en su raíz y 1 paquete por módulo. La tabla es el diseño: en el código solo existen `shared` y `territorios`, y `shared` solo tiene los subpaquetes `domain`, `exception`, `mapper`, `handler`, `response` y `config`, este último solo con `OpenApiConfig`, sin `Dinero`, `FabricaProperties`, `RabbitConfig` ni `contador`.

| Módulo | Contenido |
|--------|-----------|
| `shared` | Código técnico sin lógica de negocio, en subpaquetes según quién los usa: `domain` (`ValueObject`, `Dinero`, `Page`), `exception`, `mapper` (`MapStructConfig`, `ValueObjectMapper`), `config` (`OpenApiConfig`, `FabricaProperties`, `RabbitConfig`), `contador`, `handler` (`GlobalExceptionHandler`) y `response` (`ApiResponse`, `Messages`, `ErrorMessage`, `Pagination`). El detalle está en [Monolito modular](modular-monolith.md#0-shared). |
| `territorios` | Comunidades autónomas, provincias y municipios del INE. |
| `usuarios` | Tiendas (clientes), trabajadores, el login con JWT, las API keys y toda la configuración de seguridad. |
| `catalogo` | Muebles, fotos y categorías. |
| `inventario` | Materiales, stock y mínimos. |
| `fabricacion` | Despieces, líneas de la planta y la fabricación de los pedidos. |
| `ventas` | Carrito, pedidos, pagos de las Tiendas, facturas emitidas, albaranes, configuración y la API para las Tiendas. |
| `compras` | Compras al Proveedor y al Transporte, facturas recibidas y pagos realizados. |
| `contabilidad` | IVA trimestral y dinero esperado en el banco. Solo lectura, sin tablas. |

La decisión de repartir así el dominio es ADR-02 de [las decisiones del backend](ADR.md). El árbol de cada módulo, con cada clase, está en [Monolito modular](modular-monolith.md#módulos).

Los recursos de [backend/src/main/resources](/backend/src/main/resources) tienen `application.yml`, sin un fichero por perfil, según [Despliegue](../common/deployment.md), 1 contrato OpenAPI por módulo llamado `<modulo>.yaml` en la carpeta openapi, y 1 migración de Flyway por módulo llamada `V<n>__<modulo>.sql` en la carpeta db/migration. Hoy el código tiene `openapi/territorios.yaml` y `db/migration/V1__territorios.sql`, y los demás contratos y migraciones son el diseño.

### Paquetes de un módulo

Cada módulo sigue la [plantilla de un módulo](module-structure.md):

- La raíz del módulo: solo la interfaz `XxxModule`, los eventos y `package-info.java`.
- `dto`: los DTOs públicos del módulo, expuestos con `@NamedInterface("dto")`.
- `internal.application`: `XxxModuleImpl`, los use cases en `usecase` con sus implementaciones en `usecase.impl` y sus DTOs en `usecase.dto`, y `mapper` con los `XxxUseCaseMapper` y, solo para un resumen público sin `XxxUseCaseMapper` del mismo nombre, los `XxxSummaryMapper`. Cuando el módulo los necesita, también `client` (interfaces de sistemas externos), `event` (eventos internos), `listener` (reacciones a eventos de otros módulos) y `storage` (solo `catalogo`).
- `internal.controller`: los controllers REST, `api` con las interfaces y `dto` con los DTOs, ambos generados desde OpenAPI en target/generated-sources, `handler`, `mapper` y `pdf` (solo `ventas`). En `pdf`, `FacturaPdfRenderer` y `AlbaranPdfRenderer` construyen el PDF con OpenPDF, con párrafos y tablas desde Java, a partir de `FacturaResult` y `AlbaranResult`: solo dan formato y no consultan nada. El controller responde con el content type application/pdf y `Content-Disposition: attachment`.
- `internal.domain`: solo `model`, `service`, `repository` y `exception`, con los errores de negocio del módulo según [Errores](#errores). Los value objects van en `model.vo`. No tiene DTOs ni mappers, y no depende de `application` ni de MapStruct (ADR-12).
- `internal.persistence`: `entity`, `dto` para las projections, `repository.impl`, `repository.dao` y `mapper`.
- Solo donde hacen falta: `internal.client` (llamadas HTTP al Transporte, al Banco y al Proveedor), `internal.messaging` (RabbitMQ), `internal.storage` (fotos en disco, solo `catalogo`) e `internal.security` (solo `usuarios`).

## Convenciones de nombres

- Los sustantivos del dominio van en español sin tildes, como en el enunciado: módulos, entidades, campos y value objects (`ventas`, `Pedido`, `Despiece`, `codigo`, `TerritorioNombre`). Los verbos y los términos técnicos van en inglés: capas, prefijos, sufijos y métodos (`application`, `PedidoRepository`, `PedidoCreateCommand`, `listByComunidad`, `pedido.registerPago(pago)`). Las preposiciones de un nombre también van en inglés (`existsInProvincia`, `listByComunidad`). `shared` va en inglés porque es técnico (ADR-03).
- Un comentario es el último recurso: solo un «por qué» que el código no puede decir, en una línea, como en el frontend. Se conserva el Javadoc de la API pública de un módulo (`TerritoriosModule`) y el de `GlobalExceptionHandler`.
- Los `operationId` del contrato OpenAPI siguen la misma regla: `listComunidades`, `getProvincia`, `createMunicipio`, `updateProvincia`, `deleteComunidad`.
- Sufijos de cada capa:

| Capa | Paquete | Nombres |
|------|---------|---------|
| API pública | `<modulo>.dto` | `XxxSummary` para lo que el módulo devuelve, `XxxDto` para lo que recibe (`LineaAFabricarDto`), un record |
| Controller | `internal.controller.dto` | `XxxCreateRequest`, `XxxUpdateRequest` (entidad + acción + `Request`) y `XxxResponse`, generados desde OpenAPI. Las interfaces `XxxApi` van en `internal.controller.api` |
| Use case | `internal.application.usecase.dto` | `XxxCreateCommand` para una creación, `XxxUpdateCommand` para una edición, entidad + acción + `Command` para otra operación que cambia datos (`PagoRegisterCommand`), entidad + acción + `Query` para los filtros de una consulta (`MuebleSearchQuery`), `XxxResult` para una salida (`ProvinciaResult`, `XxxPageResult`). El mapper del controller pasa de `Request` a `Command` con `toCommand` |
| Persistencia | `internal.persistence.dto` | `XxxProjection` |
| Client | `internal.client.dto` | sistema + `Request` o `Response` (`PedidoTransporteRequest`) |
| Messaging | `internal.messaging.dto` | `XxxMessage` |

- Los demás DTOs también son records, salvo las entities JPA. Cada clase cuyo nombre acaba en `Dto` está en un paquete `dto`.
- Use cases: `XxxUseCase` y `XxxUseCaseImpl`. Repositories: `XxxRepository` en el dominio, `XxxRepositoryImpl` sobre el DAO `XxxDao`, que `XxxDaoImpl` implementa con `EntityManager`. Entities: `XxxEntity`.
- Mappers, todos interfaces de MapStruct con `config = MapStructConfig.class`, que fija `componentModel = "spring"`, `unmappedTargetPolicy = ReportingPolicy.ERROR` y `uses = ValueObjectMapper.class`: `XxxMapper` (controller), `XxxUseCaseMapper` (en `application.mapper`, del DTO de entrada al modelo cuando el use case crea un modelo entero, del modelo o de una `Page` de modelos al `XxxResult`, y del `XxxResult` al resumen público con `toSummary`), `XxxSummaryMapper` (del `XxxResult` al resumen público, solo cuando no hay un `XxxUseCaseMapper` del mismo nombre), `XxxEntityMapper` (entity y modelo). Los mappers de messaging se llaman como su listener (`CompraEstadoMessageMapper`), porque `ventas` y `compras` reciben mensajes con el mismo nombre.
- Handlers de errores: `<Modulo>ExceptionHandler`. Configuración de colas: `<Modulo>RabbitConfig`.

## Dependencias

### Entre módulos

Una flecha significa "usa". No hay ciclos. Cada módulo puede usar `shared`, y `shared` no usa ninguno.

```mermaid
graph TD
    usuarios --> territorios
    fabricacion --> catalogo
    fabricacion --> inventario
    ventas --> territorios
    ventas --> usuarios
    ventas --> catalogo
    ventas --> fabricacion
    compras --> territorios
    compras --> inventario
    compras --> ventas
    contabilidad --> ventas
    contabilidad --> compras
```

- El `package-info.java` de cada módulo declara sus dependencias permitidas con `@ApplicationModule(allowedDependencies = ...)`, como `"modulo :: **"`, porque un `"modulo"` a secas rechaza el uso de sus DTOs. `shared` tiene `{}`, y los demás módulos permiten `"shared :: **"`, porque `shared` expone cada subpaquete como named interface y su raíz no tiene clases.
- Un módulo solo usa la API pública de otro: `XxxModule`, los eventos de su raíz y los DTOs de su paquete `dto`. Nunca su paquete `internal` (ADR-04).
- Para avisar a un módulo del que no depende, un módulo publica un evento: `fabricacion` publica `FabricacionTerminada`, y `ventas` lo trata con un `@EventListener` síncrono en la misma transacción.
- Un módulo nunca lee las tablas de otro. Guarda la clave (`muebleId`, `municipioId`), según [Persistencia](persistence.md).
- Una pantalla que necesita datos de 2 módulos que no pueden depender entre sí recibe 1 endpoint de cada módulo, y el frontend los combina (ADR-01 de [las decisiones comunes](../common/ADR.md)).

### Entre capas

- El controller solo llama a los use cases. Nunca usa `internal.domain.model` salvo sus enums, ni `internal.domain.repository`, `internal.domain.service` o `internal.persistence`. Toma el id del usuario con `@AuthenticationPrincipal(expression = "id") Long usuarioId`, no con el DTO de `usuarios`.
- `internal.application` e `internal.domain` nunca usan los adaptadores: controller, persistence, client, messaging, storage.
- `internal.domain` no usa ninguna otra capa, ni JPA, Spring Data o Hibernate. De `shared` solo usa `shared.domain` y `shared.exception`.
- Solo `application.usecase` y `application.mapper` usan los DTOs públicos de otros módulos. El use case pasa al dominio valores, value objects o modelos. `XxxModuleImpl` y los listeners delegan en los use cases (ADR-05). Un DTO público nunca contiene un DTO de otro módulo: `PedidoSummary` guarda `municipioId`, no un `MunicipioSummary`.
- Dentro de un módulo, una respuesta lleva a su padre con el `XxxResult` y el `XxxResponse` del padre, un `XxxSummary` lleva el `XxxSummary` de su padre, y la petición solo su id (ADR-27).
- Las interfaces de `application.client` reciben y devuelven DTOs de `application.usecase.dto`. `client.impl` y `client.mapper` los traducen, así que `application` no depende de `client`.

### Modelos y use cases

- Los modelos de dominio son ricos (ADR-13): protegen sus reglas con métodos de negocio, como `pedido.registerPago(pago)` o `material.consume(cantidad)`, y no tienen setters públicos.
- Un modelo se crea con `Xxx.create(...)` y se carga con `Xxx.reconstitute(...)`, que no repite las comprobaciones de creación ni emite eventos. Los mappers los llaman con `@ObjectFactory`, e ignoran las colecciones con `@Mapping(target = "lineas", ignore = true)` para que las cargue el método de factoría.
- Los códigos y nombres con un formato fijo son value objects: records de `domain.model.vo` con un único componente `valor` que implementan `ValueObject` de `shared.domain`, llamados con la entidad primero (`ComunidadCodigo`, `TerritorioNombre`), que comprueban el formato en el constructor y lanzan `DomainValidationException` (ADR-21). Solo los usan los modelos, los repositories del dominio y los use cases. `application.usecase.dto`, el controller y la persistencia usan `String`, y los mappers convierten un value object en `String` con el método estático `toText(ValueObject)` de [ValueObjectMapper](/backend/src/main/java/com/hg/factory/shared/mapper/ValueObjectMapper.java), que `MapStructConfig` añade a todos. De `String` a value object convierte el use case con `new` cuando pasa valores sueltos al service, como `new TerritorioNombre(command.nombre())` en `ComunidadUseCaseImpl`. Los métodos `@ObjectFactory` lo hacen al llamar a `Xxx.create(...)` desde un `XxxUseCaseMapper`, o a `Xxx.reconstitute(...)` desde un `XxxEntityMapper` al cargar de la base de datos. Un formato inválido que llega al dominio da 400. Las reglas que dependen solo del formato, como el siguiente código de un territorio, son métodos del value object, que devuelven `Optional` en lugar de lanzar cuando el resultado no cabe en el formato, para que el service elija la excepción de negocio.
- Cada modelo con repository tiene su `XxxService` en `domain.service`, una interfaz con su implementación `XxxServiceImpl` en `domain.service.impl`, como los use cases (ADR-23). El service es el único que llama a los repositories: carga, comprueba las reglas que necesitan datos guardados (un padre que no existe, un padre con hijos), llama a los métodos del modelo y guarda. Un valor repetido no lo comprueba el service: lo frena la clave `UNIQUE` y el repository lo traduce a la excepción de negocio (ADR-25). Recibe y devuelve modelos y value objects. Puede usar el repository de otro modelo de su módulo, como `ProvinciaServiceImpl` con `ComunidadRepository`, pero no otro service.
- Los use cases nunca llaman a un repository: convierten los datos de entrada en value objects y modelos, llaman a los services del dominio, publican eventos y devuelven un `XxxResult`, nunca un modelo. Llevan la transacción (`@Transactional`). Reciben y devuelven DTOs de `application.usecase.dto`, y pasan al dominio modelos y value objects, nunca DTOs.

### Transacciones

- `@Transactional` solo está en `application.usecase.impl`. `XxxModuleImpl`, los services y los repositories se unen a la transacción del use case que los llama.
- Así, el bloqueo de la comprobación de stock dura toda la operación: el use case de `ventas` abre la transacción y llama a `FabricacionModule`, que comprueba el stock en `InventarioModule`.

### Errores

Toda respuesta de error es el envoltorio de [ADR-03 de las decisiones comunes](../common/ADR.md): `data` es `null` y `messages.error` es una lista de `{code, field, description}`. `ApiResponse`, `Messages`, `ErrorMessage` y `Pagination` son records de `shared.response`, expuesto con `@NamedInterface("response")`, y los usan los controllers y los handlers. No están en `shared.dto` porque `ArchitectureArchTest` solo deja usar el `dto` de otro módulo a `application.usecase` y `application.mapper`.

- Cada módulo tiene `<Modulo>ExceptionHandler` en `internal.controller.handler`, un `@RestControllerAdvice(basePackages = "com.hg.factory.<modulo>")` con `@Order(Ordered.HIGHEST_PRECEDENCE)` (ADR-11). Trata sus excepciones por su clase padre y lee `ex.getCode()` y `ex.getMessage()`: `NotFoundException` (404), `BusinessException` (409) y `DomainValidationException` (400). El de `DomainValidationException` hace falta en el handler de cualquier módulo, porque extiende `BusinessException` y el del módulo, de mayor precedencia, la recogería como 409.
- `BusinessException` de `shared.exception` lleva un `code` y un mensaje en español para el usuario, y `NotFoundException` y `DomainValidationException` la extienden. El `code` es un `String` que declara cada excepción en su constructor, con `super(code, mensaje)`, no un enum, para que `shared` no conozca los `code` de los módulos. No hay una clase de constantes: cada `code` es un literal en su excepción o en su handler. `DomainValidationException` es un dato que incumple una regla del dominio por sí mismo, que fallaría igual con cualquier estado guardado. `BusinessException` es una operación que choca con el estado guardado, como un código repetido o un borrado con hijos.
- Cada error de negocio de un módulo es una excepción propia en `internal.domain.exception`, como `ProvinciaNotFoundException` o `CodigoAlreadyExistsException` en territorios, que arma su `code` y su mensaje en el constructor a partir de los datos, así que el service solo escribe `throw new ProvinciaNotFoundException(id)`. Extiende `NotFoundException` o `BusinessException`, nunca `RuntimeException`. Los `code` de un módulo son su excepción en mayúsculas con guiones bajos y sin `Exception`: `PROVINCIA_NOT_FOUND`, `CODIGO_ALREADY_EXISTS`. Extienden las de `shared` porque el advice del módulo solo atiende a sus propios controllers: si la excepción llega a un controller de otro módulo, por ejemplo por `TerritoriosModule`, la trata `GlobalExceptionHandler` por su clase padre con el 404 o el 409 genérico, y no con el 500.
- [GlobalExceptionHandler](/backend/src/main/java/com/hg/factory/shared/handler/GlobalExceptionHandler.java), en `shared.handler`, tiene `@Order(Ordered.LOWEST_PRECEDENCE)` y trata los errores comunes. Cada respuesta lleva su estado y estos `code`:

| Error | Estado | `code` | `description` |
|-------|--------|--------|---------------|
| `MethodArgumentNotValidException` | 400 | `VALIDATION`, 1 error por campo, con `field` | El `x-pattern-message` o `x-size-message` del campo en el contrato o, sin ellos, el mensaje de Bean Validation en el idioma del `Accept-Language` del cliente |
| `ConstraintViolationException` (parámetro de ruta o query) | 400 | `VALIDATION`, con `field` | El mismo |
| `DomainValidationException` | 400 | `INVALID_DATA` | El mensaje de la excepción |
| `NotFoundException` que su módulo no trata | 404 | `NOT_FOUND` | El mensaje de la excepción |
| `BusinessException` que su módulo no trata | 409 | `BUSINESS_RULE` | El mensaje de la excepción |
| Las 4xx de Spring MVC: ruta inexistente, método no admitido, JSON ilegible… | Su 4xx | `REQUEST_ERROR` | «La petición no es válida.» El `detail` de Spring, en inglés, va al log en `debug` |
| Cualquier otra `Exception`, y cualquier 5xx de Spring MVC | 500 | `INTERNAL_ERROR` | «Se ha producido un error inesperado. Inténtalo de nuevo más tarde. (ref. 7f3a9c1e)» |

- `field` solo va en `VALIDATION`, con la ruta completa del campo: `nombre` o `lineas[2].cantidad`. Para un parámetro de ruta o query, `parameterPath` une con «.» los nodos de la ruta que no son el método, así que `listMunicipios.size` da `size`.
- La referencia del 500 son los 8 primeros caracteres de un `UUID` aleatorio. Sale en la `description` y en el log, `Error inesperado (ref. 7f3a9c1e)` con la traza, para que quien recibe el error pueda dar la referencia y se encuentre su traza. Las trazas no salen en la respuesta.
- `TerritoriosExceptionHandler` tiene 4 métodos: `DomainValidationException` (400), `NotFoundException` (404), `BusinessException` (409) y `DataIntegrityViolationException` (409, `DATA_CONFLICT`, «La operación entra en conflicto con otros datos guardados», con la causa en el log como aviso).
- Las interfaces `XxxApi` que genera OpenAPI llevan `@Validated` de clase, así que Spring valida los parámetros de ruta y query con un proxy AOP, que lanza `ConstraintViolationException`, y no con la validación propia de Spring MVC, que lanzaría `HandlerMethodValidationException`. Por eso el handler no trata `HandlerMethodValidationException`.
- El handler extiende `ResponseEntityExceptionHandler`, así que las excepciones de Spring MVC conservan su estado y sus cabeceras en vez de acabar en el 500.
- El panel y la tienda web reciben el envoltorio (ADR-03 de [las decisiones comunes](../common/ADR.md)). La API para las Tiendas tiene su propio formato, según [Integraciones](integrations.md).
- `UNAUTHORIZED` (401) y `FORBIDDEN` (403) son los `code` por convención para cuando exista Spring Security, según [Seguridad](security.md).
- Un borrado que rechaza una foreign key `RESTRICT` se traduce en un error de negocio.

### Respuestas correctas

- Cada método del controller que llama a un use case lo hace en pasos de una línea, con el tipo explícito y sin `var`: `XxxUpdateCommand command = mapper.toCommand(request);`, `XxxResult result = useCase.update(id, command);` y `XxxResponse response = mapper.toResponse(result);`. Nunca anida una llamada al mapper o al use case dentro de otra. Lo siguen `get`, `create` y `update`; `delete` solo llama al use case. Un listado sin paginar usa `List<XxxResult> results` y `List<XxxResponse> responses`, y uno paginado de municipios pasa su `MunicipioPageResult result` al método privado `pageResponse`, como en [MunicipioController](/backend/src/main/java/com/hg/factory/territorios/internal/controller/MunicipioController.java).
- El controller forma la respuesta: `ApiResponse.of(data)` en una lectura, `ApiResponse.of(data, info)` en un alta o una edición, `ApiResponse.info(info)` en un borrado, sin `data`, y `ApiResponse.page(data, pagination)` en un listado paginado, que convierte la `Page` del dominio en `data` más `Pagination` (ADR-22).
- El `info` es un texto fijo por operación y entidad, escrito a mano en el controller con su género y sin punto final, como «Provincia creada», «Municipio actualizado» o «Comunidad autónoma borrada». El frontend le añade el registro. Las lecturas no llevan `info`.
- Los estados HTTP son los de siempre: 200 en las lecturas y las ediciones, 201 en las altas, sin `Location`, y 200 en el DELETE, con `data: null` y su `info`.
- `data` va siempre, también `null`. `messages` y `pagination` solo van si tienen contenido.

## Convenciones HTTP

Valen para el panel y la tienda web. La API para las Tiendas sigue el formato del enunciado, según [Integraciones](integrations.md).

- Se siguen:
  - Los recursos son sustantivos en plural, anidados cuando el hijo no existe sin su padre: `/api/provincias/{id}/municipios`.
  - Cada método HTTP significa lo suyo: `GET` lee, `POST` crea, `PUT` reemplaza el recurso entero y `DELETE` lo borra.
  - Un cambio de estado es un subrecurso, no un campo que se edita: `POST /pedidos/{id}/fabricacion`.
  - 401 es no autenticado y 403 es sin permiso.
  - `page`, `size` y `sort` y los filtros van como parámetros de la consulta.
  - Las fechas son ISO 8601 y el dinero es `BigDecimal`.
- Se descartan a propósito: `PATCH` (un `PUT` entero y un subrecurso para cada cambio de estado), `422` (los errores de validación son `400` con `VALIDATION` y los de negocio `409`), `ETag` e `If-Match`, HATEOAS y enlaces en las respuestas, y la versión en la URL.
