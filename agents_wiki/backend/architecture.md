---
description: Los 8 módulos de negocio del monolito modular más shared, las capas de cada módulo y qué va en cada paquete, las reglas de nombres, qué módulo puede usar cuál, los DTOs y mappers de cada capa, las transacciones y los handlers de errores. Leer cuando añades, mueves o renombras una clase o un paquete, o cambias cómo depende un módulo de otro.
---

# Arquitectura del backend

El backend es un monolito modular con arquitectura limpia dentro de cada módulo. Las fuentes de esta página son [modular-monolith.md](/modular-monolith.md) y [module-structure.md](/module-structure.md), las decisiones están en [las decisiones del backend](ADR.md), y las reglas se comprueban con tests de arquitectura. El backend no tiene esos tests, según [Tests](testing.md#tipos-de-test), así que ninguna regla se comprueba en el build.

## Carpetas

El backend es el proyecto Maven de [backend](/backend), con su fichero de build [pom.xml](/backend/pom.xml). El paquete base es `com.woodam.factory`, con la clase [FabricaApplication](/backend/src/main/java/com/woodam/factory/FabricaApplication.java) en su raíz y 1 paquete por módulo. La tabla es el diseño: en el código solo existe `shared`, sin `Dinero`, `FabricaProperties`, `RabbitConfig` ni los contadores.

| Módulo | Contenido |
|--------|-----------|
| `shared` | Código técnico sin lógica de negocio: `Dinero`, `BusinessException`, `NotFoundException`, `FabricaProperties`, `GlobalExceptionHandler`, `MapStructConfig`, `RabbitConfig` y los contadores de documentos. |
| `territorios` | Comunidades autónomas, provincias y municipios del INE. |
| `usuarios` | Tiendas (clientes), trabajadores, el login con JWT, las API keys y toda la configuración de seguridad. |
| `catalogo` | Muebles, fotos y categorías. |
| `inventario` | Materiales, stock y mínimos. |
| `fabricacion` | Despieces, líneas de la planta y la fabricación de los pedidos. |
| `ventas` | Carrito, pedidos, pagos de las Tiendas, facturas emitidas, albaranes, configuración y la API para las Tiendas. |
| `compras` | Compras al Proveedor y al Transporte, facturas recibidas y pagos realizados. |
| `contabilidad` | IVA trimestral y dinero esperado en el banco. Solo lectura, sin tablas. |

La decisión de repartir así el dominio es ADR-02 de [las decisiones del backend](ADR.md). El árbol de cada módulo, con cada clase, está en [modular-monolith.md](/modular-monolith.md#módulos).

Los recursos de [backend/src/main/resources](/backend/src/main/resources) tienen `application.yml`, `application-dev.yml` según [Despliegue](../common/deployment.md), 1 contrato OpenAPI por módulo llamado `<modulo>.yaml` en la carpeta openapi, y 1 migración de Flyway por módulo llamada `V<n>__<modulo>.sql` en la carpeta db/migration. Los contratos y las migraciones son el diseño: el código no tiene la carpeta openapi, y db/migration solo tiene un `.gitkeep`.

### Paquetes de un módulo

Cada módulo sigue la plantilla de [module-structure.md](/module-structure.md):

- La raíz del módulo: solo la interfaz `XxxModule`, los eventos y `package-info.java`.
- `dto`: los DTOs públicos del módulo, expuestos con `@NamedInterface("dto")`.
- `internal.application`: `XxxModuleImpl`, los use cases en `usecase` con sus implementaciones en `usecase.impl`, y `mapper`. Cuando el módulo los necesita, también `client` (interfaces de sistemas externos), `event` (eventos internos), `listener` (reacciones a eventos de otros módulos) y `storage` (solo `catalogo`).
- `internal.controller`: los controllers REST, `dto` con las clases generadas desde OpenAPI en target/generated-sources, `handler`, `mapper` y `pdf` (solo `ventas`). En `pdf`, `FacturaPdfRenderer` y `AlbaranPdfRenderer` construyen el PDF con OpenPDF, con párrafos y tablas desde Java, a partir de `FacturaView` y `AlbaranView`: solo dan formato y no consultan nada. El controller responde con el content type application/pdf y `Content-Disposition: attachment`.
- `internal.domain`: solo `model`, `dto`, `mapper`, `service` y `repository`.
- `internal.persistence`: `entity`, `dto` para las projections, `repository.impl`, `repository.dao` y `mapper`.
- Solo donde hacen falta: `internal.client` (llamadas HTTP al Transporte, al Banco y al Proveedor), `internal.messaging` (RabbitMQ), `internal.storage` (fotos en disco, solo `catalogo`) e `internal.security` (solo `usuarios`).

## Convenciones de nombres

- Los módulos y las entidades van en español sin tildes, como en el enunciado: `ventas`, `Pedido`, `Despiece`. Las capas y los sufijos técnicos van en inglés: `application`, `PedidoRepository`. `shared` va en inglés porque es técnico (ADR-03).
- Sufijos de cada capa:

| Capa | Paquete | Nombres |
|------|---------|---------|
| API pública | `<modulo>.dto` | `XxxDto`, un record |
| Controller | `internal.controller.dto` | `XxxRequest`, `XxxResponse`, generados desde OpenAPI |
| Dominio | `internal.domain.dto` | `NuevoXxxDto` para una creación, acción + `Dto` para otra operación (`RegistrarPagoDto`), `XxxView` para una salida |
| Persistencia | `internal.persistence.dto` | `XxxProjection` |
| Client | `internal.client.dto` | sistema + `Request` o `Response` (`PedidoTransporteRequest`) |
| Messaging | `internal.messaging.dto` | `XxxMessage` |

- Los demás DTOs también son records, salvo las entities JPA. Cada clase cuyo nombre acaba en `Dto` está en un paquete `dto`.
- Use cases: `XxxUseCase` y `XxxUseCaseImpl`. Repositories: `XxxRepository` en el dominio, `XxxRepositoryImpl` sobre la interfaz de Spring Data `XxxDaoJpa`. Entities: `XxxEntity`.
- Mappers, todos interfaces de MapStruct con `config = MapStructConfig.class`, que fija `componentModel = "spring"` y `unmappedTargetPolicy = ReportingPolicy.ERROR`: `XxxApiMapper` (controller), `XxxDtoMapper` (de la view al DTO público), `XxxDomainMapper` (del DTO de entrada al modelo, y del modelo a la view), `XxxEntityMapper` (entity y modelo). Los mappers de messaging se llaman como su listener (`CompraEstadoMessageMapper`), porque `ventas` y `compras` reciben mensajes con el mismo nombre.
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

- El `package-info.java` de cada módulo declara sus dependencias permitidas con `@ApplicationModule(allowedDependencies = ...)`, como `"modulo :: **"`, porque un `"modulo"` a secas rechaza el uso de sus DTOs. `shared` tiene `{}`.
- Un módulo solo usa la API pública de otro: `XxxModule`, los eventos de su raíz y los DTOs de su paquete `dto`. Nunca su paquete `internal` (ADR-04).
- Para avisar a un módulo del que no depende, un módulo publica un evento: `fabricacion` publica `FabricacionTerminada`, y `ventas` lo trata con un `@EventListener` síncrono en la misma transacción.
- Un módulo nunca lee las tablas de otro. Guarda la clave (`muebleId`, `municipioCodigo`), según [Persistencia](persistence.md).
- Una pantalla que necesita datos de 2 módulos que no pueden depender entre sí recibe 1 endpoint de cada módulo, y el frontend los combina (ADR-01 de [las decisiones comunes](../common/ADR.md)).

### Entre capas

- El controller solo llama a los use cases. Nunca usa `internal.domain.model` salvo sus enums, ni `internal.domain.repository`, `internal.domain.service` o `internal.persistence`. Toma el id del usuario con `@AuthenticationPrincipal(expression = "id") Long usuarioId`, no con el DTO de `usuarios`.
- `internal.application` e `internal.domain` nunca usan los adaptadores: controller, persistence, client, messaging, storage.
- `internal.domain` no usa ninguna otra capa, ni JPA, Spring Data o Hibernate.
- Solo `application.usecase` y `application.mapper` usan los DTOs públicos de otros módulos. El use case pasa al dominio valores o DTOs propios. `XxxModuleImpl` y los listeners delegan en los use cases (ADR-05). Un DTO público nunca contiene un DTO de otro módulo: `PedidoDto` guarda `municipioCodigo`, no un `MunicipioDto`.
- Las interfaces de `application.client` reciben y devuelven DTOs de `domain.dto`. `client.impl` y `client.mapper` los traducen, así que `application` no depende de `client`.

### Modelos y use cases

- Los modelos de dominio son ricos (ADR-13): protegen sus reglas con métodos de negocio, como `pedido.registrarPago(pago)` o `material.consumir(cantidad)`, y no tienen setters públicos.
- Un modelo se crea con `Xxx.crear(...)` y se carga con `Xxx.reconstruir(...)`, que no repite las comprobaciones de creación ni emite eventos. Los mappers los llaman con `@ObjectFactory`, e ignoran las colecciones con `@Mapping(target = "lineas", ignore = true)` para que las cargue el método de factoría.
- `domain.service` solo tiene reglas que cruzan varios modelos o necesitan un repository, como la comprobación de stock de la planta. No hay un service por entidad.
- Los use cases orquestan: cargan, llaman al modelo, guardan, publican eventos y devuelven una view, nunca un modelo. Reciben y devuelven DTOs de `domain.dto`.

### Transacciones

- `@Transactional` solo está en `application.usecase.impl`. `XxxModuleImpl`, los services y los repositories se unen a la transacción del use case que los llama.
- Así, el bloqueo de la comprobación de stock dura toda la operación: el use case de `ventas` abre la transacción y llama a `FabricacionModule`, que comprueba el stock en `InventarioModule`.

### Errores

- Cada módulo tiene `<Modulo>ExceptionHandler` en `internal.controller.handler`, un `@RestControllerAdvice(basePackages = "com.woodam.factory.<modulo>")` con `@Order(Ordered.HIGHEST_PRECEDENCE)` (ADR-11).
- `BusinessException` de `shared` lleva un mensaje en español para el usuario, y `NotFoundException` la extiende.
- [GlobalExceptionHandler](/backend/src/main/java/com/woodam/factory/shared/handler/GlobalExceptionHandler.java), en `shared.handler`, tiene `@Order(Ordered.LOWEST_PRECEDENCE)` y trata los errores comunes. Sus respuestas llevan `title` y `detail` en español:

| Error | Estado | Cuerpo |
|-------|--------|--------|
| `MethodArgumentNotValidException` | 400 | La propiedad `errores`, una lista de `{campo, mensaje}` con 1 elemento por campo que falla. El `mensaje` es el de Bean Validation. |
| `NotFoundException` | 404 | El mensaje de la excepción en `detail`. |
| `BusinessException` que su módulo no trata | 409 | El mensaje de la excepción en `detail`. |
| Cualquier otra `Exception` | 500 | Un mensaje genérico, sin traza. La traza va al log. |

- El handler extiende `ResponseEntityExceptionHandler`, así que las excepciones de Spring MVC, como una ruta que no existe, un método no admitido o un JSON ilegible, conservan su estado en vez de acabar en el 500. Las de estado 4xx llevan los `title` y `detail` de Spring, en inglés. Las de estado 5xx, como un fallo al escribir la respuesta, llevan el mismo mensaje genérico en español que el 500 y su traza va al log.
- El panel y la tienda web reciben `ProblemDetail`. La API para las Tiendas tiene su propio formato, según [Integraciones](integrations.md).
- Un borrado que rechaza una foreign key `RESTRICT` se traduce en un error de negocio.
