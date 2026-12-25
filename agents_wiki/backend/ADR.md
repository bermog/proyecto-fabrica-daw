---
description: Las decisiones técnicas del backend con su contexto, alternativas descartadas y consecuencias, desde el monolito modular y sus 8 módulos hasta los DTOs, los mappers, los mensajes, los PDF, la numeración, las fotos, la API key, los value objects, los listados paginados y las claves de las tablas. Leer cuando propones un cambio en el backend.
---

# Decisiones del backend

Solo hay decisiones con una alternativa real descartada y un porqué que no se ve en el código. Las reglas que aplican están en [Arquitectura](architecture.md) y en las demás páginas del backend. Cada entrada está en vigor; una decisión nueva se añade al final con el número siguiente, y nunca se reutiliza un número, porque el código y otras páginas citan las entradas por su número.

## ADR-01 · El backend es un monolito modular

**Contexto**: El dominio tiene áreas con reglas propias: venta, taller, compras y cuentas. Los requisitos fijan una sola aplicación Spring Boot con una base de datos MariaDB.
**Decisión**: 1 aplicación dividida en módulos con límites comprobados por tests (ADR-06), cada uno con sus capas internas, según [Arquitectura](architecture.md#paquetes-de-un-módulo).
**Alternativas descartadas**: Un monolito por capas, con `controller`, `service` y `repository` globales, porque las reglas de áreas distintas se mezclan y cualquier clase puede usar cualquier otra. Microservicios, porque necesitan varios despliegues y bases de datos que el proyecto no necesita.
**Consecuencias**: 1 despliegue y transacciones locales entre módulos. Los límites no los impone la red, así que los comprueban los tests.

## ADR-02 · El despiece va en fabricacion y las facturas recibidas en compras

**Contexto**: Hay que repartir las entidades del enunciado en módulos sin dependencias cíclicas. Los módulos están en [Arquitectura](architecture.md#carpetas).
**Decisión**: El despiece va en `fabricacion`, no en `catalogo`, porque la tienda ve muebles y el taller ve piezas. Las facturas emitidas van en `ventas` y las recibidas en `compras`, sin un módulo de facturación.
**Alternativas descartadas**: El despiece en `catalogo`, porque `catalogo` tendría que conocer los materiales y `fabricacion` dependería de su interior. Un módulo `facturacion` con las facturas emitidas y recibidas, porque dependería de `ventas` y de `compras`, y estos de él para registrar las facturas, con un ciclo.
**Consecuencias**: El grafo de dependencias no tiene ciclos. `ventas` es el módulo más grande, y `compras` depende de él para contratar el transporte.

## ADR-03 · Sustantivos del dominio en español, verbos y términos técnicos en inglés

**Contexto**: El enunciado está en español, y las convenciones de Spring y de la plantilla, en inglés.
**Decisión**: Los sustantivos del dominio (módulos, entidades, campos y value objects) se nombran en español sin tildes, como el enunciado; los verbos y los términos técnicos (capas, prefijos, sufijos y métodos), en inglés. Las reglas están en [Arquitectura](architecture.md#convenciones-de-nombres).
**Alternativas descartadas**: Todo en inglés, porque obliga a traducir el vocabulario del enunciado (despiece, albarán) y a mantener esa traducción. Todo en español, porque choca con los nombres de Spring y de la plantilla (`Controller`, `Repository`). Los verbos en español (`crear`, `listar`), porque mezclan idiomas dentro de la misma convención técnica (`create`, `findById`) sin aportar vocabulario del enunciado.
**Consecuencias**: El código usa los sustantivos del enunciado. Conviven 2 idiomas en un mismo nombre (`listByComunidad`, `ProvinciaCreateCommand`).

## ADR-04 · Los módulos se comunican por su API pública y por eventos

**Contexto**: `ventas` inicia la fabricación y necesita saber cuándo termina. Si los 2 módulos se llamaran entre sí, habría un ciclo.
**Decisión**: Un módulo llama a la API pública de los módulos de los que depende, y avisa por eventos a los que no. Los DTOs públicos van en un paquete `dto` propio del módulo. Un módulo no lee las tablas de otro: guarda su clave. Las reglas están en [Arquitectura](architecture.md#entre-módulos).
**Alternativas descartadas**: Una interfaz de aviso definida en `fabricacion` e implementada en `ventas`, más explícita, pero con 1 interfaz más por cada aviso. DTOs públicos en la raíz del módulo, porque mezcla la fachada con los datos. DTOs públicos en `internal.application.dto`, porque exponer un paquete `internal` contradice su nombre.
**Consecuencias**: Cada módulo cambia por dentro sin afectar a los demás. El flujo por eventos se ve menos al leer el código. Las foreign keys entre módulos fijan el orden de las migraciones.

## ADR-05 · Solo los use cases y sus mappers usan DTOs de otros módulos

**Contexto**: Los DTOs públicos de un módulo cambian según las necesidades de todos sus consumidores.
**Decisión**: Dentro de un módulo, solo `application.usecase` y `application.mapper` usan los DTOs públicos de otros módulos, y pasan al dominio valores, value objects o modelos. Las reglas están en [Arquitectura](architecture.md#entre-capas).
**Alternativas descartadas**: Que el dominio reciba DTOs de otros módulos, menos código, pero un cambio en `catalogo` obligaría a cambiar los modelos de `ventas` y sus tests. Permitirlos en todo `application`, porque los listeners y `XxxModuleImpl` acabarían coordinando módulos, que es trabajo del use case.
**Consecuencias**: Un cambio en el DTO de otro módulo solo afecta a los use cases y mappers que lo usan. Para saber de qué módulos depende una operación basta con leer su use case.

## ADR-06 · Los límites se comprueban con Spring Modulith y ArchUnit

**Contexto**: Los requisitos piden tests de arquitectura en `mvn package`.
**Decisión**: Spring Modulith comprueba las dependencias entre módulos, y ArchUnit, las capas y las convenciones dentro de cada módulo. Las reglas son estrictas: fallan si no encuentran ninguna clase que comprobar. Los tests están en [Tests del backend](testing.md).
**Alternativas descartadas**: Solo Spring Modulith, porque no comprueba las capas dentro de un módulo. Solo ArchUnit, porque habría que escribir a mano las reglas entre módulos que Modulith ya trae. Reglas que aceptan no encontrar clases, porque un paquete mal escrito dejaría pasar la regla sin comprobar nada.
**Consecuencias**: Con los tests en el proyecto, un ciclo, un acceso al paquete `internal` de otro módulo o una capa mal usada hace fallar el build. Hay 2 herramientas que mantener, y la regla de un paquete se añade junto con su primera clase.

## ADR-07 · La persistencia usa JPA con entities separadas del dominio

**Contexto**: Los requisitos fijan MariaDB y Flyway, pero no la tecnología de acceso a datos.
**Decisión**: JPA con `EntityManager`, en DAOs con interfaz e implementación que escriben sus consultas en JPQL, y con las entities JPA separadas de los modelos de dominio, según [Persistencia](persistence.md#clases).
**Alternativas descartadas**: JDBC, más control del SQL, pero mucho más código repetitivo, sobre todo en entidades con líneas como `Pedido`. Interfaces de Spring Data JPA como DAOs, con menos código, porque las consultas salen del nombre del método o de anotaciones, y cada consulta se tiene que poder leer y defender en el propio DAO. Anotar los modelos de dominio con JPA, menos clases, pero los modelos ricos necesitarían constructor vacío y campos modificables (ADR-13).
**Consecuencias**: Cada consulta, incluida la del total de una página, se escribe en JPQL, y un error en ella solo salta al ejecutarla. Hay que convertir entre entity y modelo, y vigilar las consultas N+1 y la carga lazy.

## ADR-08 · Cada endpoint declara su permiso con PreAuthorize

**Contexto**: La configuración de seguridad necesita Tiendas, trabajadores y API keys, y `shared` no puede depender de ningún módulo.
**Decisión**: La configuración de seguridad vive en `usuarios`, y cada endpoint declara su permiso con `@PreAuthorize`, también los públicos. Las reglas están en [Seguridad](security.md).
**Alternativas descartadas**: Todos los permisos por URL en `SecurityConfig`, 1 solo sitio, pero cambiar una ruta de otro módulo obliga a tocar `usuarios`. Un módulo `seguridad` aparte, un noveno módulo sin reglas de negocio propias.
**Consecuencias**: Los permisos están junto a cada ruta. Con `SecurityArchitectureTest` en el proyecto, un endpoint sin `@PreAuthorize` hace fallar el build, pero el test no comprueba que el rol sea el adecuado. Un endpoint público se declara 2 veces.

## ADR-09 · Las piezas fabricadas y las acabadas son 2 entidades

**Contexto**: Cada fila de piezas es una cantidad en un depósito intermedio de la planta, no una pieza suelta.
**Decisión**: `PiezaFabricada` (tipo de pieza y material) y `PiezaAcabada` (además, el acabado), como en el diagrama del enunciado.
**Alternativas descartadas**: Una sola `Pieza` con `acabado` opcional, menos duplicación, pero `null` significaría «sin acabar», y en MariaDB una unique key admite filas repetidas si una de sus columnas es `NULL`.
**Consecuencias**: `acabado` es obligatorio en `PiezaAcabada`, y el montaje no puede usar piezas sin acabar. Hay 2 tablas y 2 repositories parecidos.

## ADR-10 · Los mensajes se publican después del commit, sin outbox

**Contexto**: Cada cambio de estado de un pedido y cada factura emitida se publica en RabbitMQ para la Tienda.
**Decisión**: Se publican después del commit de la transacción, y los mensajes recibidos repetidos se detectan con unique keys, según [Integraciones](integrations.md#colas-de-rabbitmq).
**Alternativas descartadas**: Publicar dentro de la transacción, porque avisaría de cambios que luego se deshacen. Una tabla outbox con reintentos, ningún aviso se pierde, pero añade una tabla y un proceso que el enunciado no pide.
**Consecuencias**: Si RabbitMQ falla justo después del commit, el cambio queda guardado y la Tienda no recibe el aviso.

## ADR-11 · Cada módulo traduce sus excepciones con su propio handler

**Contexto**: Cada módulo tiene sus excepciones de negocio. Un handler global las conocería todas y dependería de todos los módulos.
**Decisión**: Cada módulo tiene su propio `@RestControllerAdvice`, con más prioridad que el global de `shared`, que solo trata los errores comunes. Cada excepción declara su `code` en el constructor, y el handler del módulo trata sus excepciones por su clase padre y lee `getCode()`, también `DomainValidationException`, que extiende `BusinessException` y de otro modo saldría como 409. Las reglas están en [Arquitectura](architecture.md#errores).
**Alternativas descartadas**: Un solo handler global, porque `shared` dependería de las excepciones de todos los módulos.
**Consecuencias**: Las excepciones de un módulo no salen de él. Hay que mantener el orden con `@Order`, porque Spring usa el primer advice que sabe tratar la excepción.

## ADR-12 · Cada capa tiene sus propios DTOs, y el dominio no tiene ninguno

**Contexto**: Con modelos ricos (ADR-13), un modelo que llega al controller puede recibir llamadas a métodos de negocio fuera de la transacción. Además, un mismo use case se usa desde el panel, la API para las Tiendas y RabbitMQ.
**Decisión**: Cada capa tiene sus propios DTOs. Los use cases reciben y devuelven los suyos, en `application.usecase.dto` (`XxxResult` como salida), nunca modelos, y pasan al dominio modelos y value objects. El dominio no tiene DTOs ni mappers. Los DTOs del controller se generan desde 1 contrato OpenAPI por módulo. Los paquetes y nombres están en [Arquitectura](architecture.md#convenciones-de-nombres).
**Alternativas descartadas**: Devolver modelos al controller, menos clases, pero expone los métodos de negocio fuera de la transacción. DTOs y mappers en `domain.dto` y `domain.mapper`, porque el dominio dependería de MapStruct y de la forma de los datos de cada operación, y los repositories devolverían DTOs en vez de modelos. Recibir en los use cases los DTOs generados desde OpenAPI, porque `application` dependería del contrato HTTP. Un solo contrato OpenAPI para toda la aplicación, porque el generador dejaría todos los DTOs en un paquete común que Modulith trataría como un módulo más.
**Consecuencias**: Un cambio en el contrato HTTP no llega a los use cases. `Pedido` tiene 5 representaciones: request y response, DTO de entrada, `PedidoResult`, modelo y entity. Los services y repositories del dominio solo trabajan con modelos y value objects.

## ADR-13 · Los modelos de dominio son ricos

**Contexto**: Casi todas las reglas pertenecen a una sola entidad: los estados y pagos de `Pedido` y `Compra`, o el stock de `Material`.
**Decisión**: Los modelos protegen sus reglas con métodos de negocio, sin setters públicos. Los services del dominio (ADR-23) cargan y guardan los modelos y llaman a esos métodos, pero no cambian su estado por su cuenta. Las reglas están en [Arquitectura](architecture.md#modelos-y-use-cases).
**Alternativas descartadas**: Modelos anémicos, con las reglas en los services y setters públicos, porque las reglas quedan repartidas y un modelo puede quedar en un estado inválido si alguien usa sus setters.
**Consecuencias**: Un modelo no puede quedar en un estado inválido, venga el cambio del panel, de la API o de RabbitMQ. Los módulos casi CRUD, como `territorios`, tienen modelos finos.

## ADR-14 · Todas las conversiones se hacen con MapStruct

**Contexto**: Con DTOs en cada capa (ADR-12), cada modelo tiene varias conversiones.
**Decisión**: Todas las conversiones, también entre entity y modelo, se hacen con MapStruct, con una configuración común que hace fallar la compilación ante un campo sin mapear. Los modelos ricos se crean desde los mappers con su método de creación o de reconstrucción, nunca con setters. Las reglas están en [Arquitectura](architecture.md#convenciones-de-nombres).
**Alternativas descartadas**: Conversiones a mano, control total, pero mucho código repetitivo. MapStruct solo para DTO a DTO, y a mano de entity a modelo, más claro en la reconstrucción, pero con 2 criterios distintos.
**Consecuencias**: Sin conversiones escritas a mano, y un campo sin mapear hace fallar la compilación. MapStruct solo se usa en `application`, `controller` y `persistence`, nunca en `domain`. Las conversiones de modelos con listas internas quedan en métodos `@ObjectFactory` que hay que probar.

## ADR-15 · Los PDF se generan con OpenPDF

**Contexto**: La Tienda y el Trabajador descargan la factura y el albarán en PDF.
**Decisión**: OpenPDF, con párrafos y tablas construidos desde Java, según [Arquitectura](architecture.md#paquetes-de-un-módulo).
**Alternativas descartadas**: iText, la más conocida, porque su licencia AGPL obliga a publicar el código de toda la aplicación si se ofrece por red, o a pagar una licencia comercial. Apache PDFBox, licencia Apache, pero de bajo nivel: hay que colocar cada texto por coordenadas. Una plantilla HTML con Thymeleaf convertida con Open HTML to PDF, más fácil de maquetar, pero añade un motor de plantillas solo para 2 documentos.
**Consecuencias**: Licencia libre (LGPL 2.1 o MPL 2.0) y 1 sola dependencia. El diseño de la factura y del albarán está en código Java, así que cambiarlo exige recompilar.

## ADR-16 · Los números de documento salen de una tabla de contadores

**Contexto**: El mueble, el pedido, la factura, el albarán y la compra tienen números con contador propio. Todos salvo el del mueble se reinician cada año, y 2 peticiones a la vez no pueden recibir el mismo número.
**Decisión**: Una tabla de contadores con 1 fila por serie y año, leída con bloqueo e incrementada en la misma transacción que crea el documento, según [Persistencia](persistence.md#números-de-documento).
**Alternativas descartadas**: Secuencias de MariaDB, sin bloqueos, pero reiniciarlas cada año exige crearlas o reiniciarlas, y una transacción deshecha deja huecos en la numeración, que en las facturas no se admiten. Calcular el siguiente número con `MAX()`, porque 2 peticiones a la vez obtienen el mismo número.
**Consecuencias**: Sin números repetidos ni huecos. 2 documentos de la misma serie se crean uno detrás de otro, porque comparten la fila bloqueada.

## ADR-17 · El nombre, el CIF y el IBAN de la fábrica van en application.yml

**Contexto**: La factura necesita quién la emite, el detalle del pedido necesita a qué cuenta pagar, y los nombres de las colas que lee la fábrica llevan su CIF.
**Decisión**: Van en `application.yml`, según [Tecnología](technology.md#restricciones-técnicas), y no en la tabla de configuración editable.
**Alternativas descartadas**: La tabla `Configuracion`, editable desde el panel, porque las colas se declaran al arrancar, así que cambiar el CIF en marcha no cambiaría las colas ya declaradas.
**Consecuencias**: Cambiar esos datos exige reiniciar la aplicación. Los gastos de envío y la dirección de la fábrica siguen en `Configuracion`, editables.

## ADR-18 · Las fotos se guardan en una carpeta del servidor

**Contexto**: Cada mueble tiene fotos, y el catálogo es público.
**Decisión**: Se guardan como ficheros en una carpeta montada como volumen de Docker, y se sirven por una ruta pública, según [Persistencia](persistence.md#lo-que-no-tiene-tabla).
**Alternativas descartadas**: Guardarlas en la base de datos, en una columna `BLOB`, sin volumen y con copias de seguridad completas, pero la base de datos crece y servir imágenes es más lento.
**Consecuencias**: Hay que montar el volumen en el despliegue e incluirlo en las copias de seguridad. Las fotos se sirven sin pasar por la base de datos.

## ADR-19 · fabricacion guarda el pedido de cada pieza y de cada fabricación

**Contexto**: El diagrama del enunciado no relaciona las piezas fabricadas ni las acabadas con el pedido, y `fabricacion` no puede depender de `ventas`. Pero al pulsar Fabricar hay que restar del stock lo que aún deben gastar las fabricaciones en curso (ADR-01 de [las decisiones del dominio](../domain/ADR.md)), y la planta tiene que saber qué falta montar de cada pedido.
**Decisión**: La fabricación, sus líneas y las piezas guardan el id del pedido, sin foreign key, según [Persistencia](persistence.md#claves-y-relaciones).
**Alternativas descartadas**: Ceñirse al diagrama, con piezas compartidas por todos los pedidos, porque un pedido podría montar con las piezas de otro, y no se sabría cuánto material falta por gastar. Preguntar a `ventas` qué falta de cada pedido, porque crearía un ciclo entre `ventas` y `fabricacion`.
**Consecuencias**: El cálculo del stock disponible y el montaje no dependen de otros módulos. Hay 2 tablas más que en el diagrama, y un id de pedido sin foreign key, porque las tablas de `ventas` se crean después.

## ADR-20 · La API key solo vale en las rutas de la API para las Tiendas

**Contexto**: El enunciado fija `POST /api/pedidos` y `POST /api/pedidos/{numero}/cancelacion` para las aplicaciones de las Tiendas, con `X-API-Key`. La tienda web y el panel también crean y cancelan pedidos, con JWT.
**Decisión**: Solo esas 2 rutas aceptan la API key, y la tienda web y el panel usan rutas propias solo con JWT, según [Seguridad](security.md#api-key).
**Alternativas descartadas**: Las mismas rutas para la API key y el JWT, con una precedencia entre filtros, menos rutas, pero cada petición puede llegar autenticada de 2 formas y la respuesta de error depende de cuál se use.
**Consecuencias**: Cada ruta tiene 1 solo mecanismo de autenticación y 1 solo formato de error. Hay más rutas para la misma operación.

## ADR-21 · Los códigos y nombres del dominio son value objects solo dentro del dominio

**Contexto**: Los códigos del INE tienen un formato fijo (2 o 5 dígitos). Bean Validation los comprueba en el contrato, pero el dominio puede usarse sin pasar por el controller, y el controller no puede usar `internal.domain.model` (ADR-12).
**Decisión**: Los códigos y nombres con reglas son records de `domain.model.vo` con la entidad primero en el nombre, que comprueban su formato en el constructor y lanzan `DomainValidationException`. Solo los usan los modelos, los repositories del dominio y los use cases, y el resto de capas usan `String`, según [Arquitectura](architecture.md#modelos-y-use-cases).
**Alternativas descartadas**: Solo Bean Validation en el contrato, porque el dominio aceptaría códigos inválidos que no vinieran del controller. Value objects también en los DTOs de `application.usecase.dto`, porque el controller dependería de `domain.model` y habría que abrir una excepción en la regla de capas.
**Consecuencias**: Un modelo no puede tener un código o un nombre inválido. Cada value object implementa `ValueObject` de `shared.domain`, y un único `ValueObjectMapper`, que `MapStructConfig` añade a todos los mappers, lo convierte en `String`. Un formato inválido que llegue al dominio da 400, como el que rechaza Bean Validation, pero sin `field`, porque el value object no sabe qué campo del contrato lo trae.

## ADR-22 · Los listados paginados devuelven la página en data y sus metadatos en pagination

**Contexto**: Los municipios son 8.132 y hay que paginarlos. El controller devuelve los tipos generados desde OpenAPI, y el dominio no puede usar Spring Data ni conocer HTTP.
**Decisión**: El use case recibe `page` y `size` como `int`, el DAO lee la página y el total, el `RepositoryImpl` devuelve una `Page<Modelo>` de `shared.domain`, y el use case la convierte en su `XxxPageResult`, según [Persistencia](persistence.md#clases). El controller la convierte en `data` (la lista) más `Pagination` de `shared.response` (`number`, `size`, `totalElements`, `totalPages`), el envoltorio común de ADR-03 de [las decisiones comunes](../common/ADR.md).
**Alternativas descartadas**: Devolver `PagedModel` de Spring con `schemaMappings` y `x-spring-paginated`, porque el generador maneja mal los genéricos y `Pageable` llegaría a capas que no deben conocer Spring Data. Un formato de página con otra forma, o la de `PagedModel` (`content` y `page`), porque el envoltorio común ya da 1 sola forma para toda respuesta. Que el repository devuelva `Pagination`, porque el dominio dependería de HTTP.
**Consecuencias**: `Page` es la misma para todos los listados y `Pagination` es solo el bloque de metadatos del JSON. Cada listado paginado tiene su propio `XxxPageResult` y su envoltorio de página en el contrato.

## ADR-23 · Los use cases solo llaman a services, y solo los services llaman a los repositories

**Contexto**: La guía del curso ([Monolito modular](https://cesguiro.es/doku.php/clase/daw/dws/modulith)) recorre una petición como controller → use case → service → repository. Con los use cases llamando a los repositories, cada uno repetía las mismas comprobaciones de existencia y de hijos.
**Decisión**: Cada modelo con repository tiene un `XxxService` en `domain.service`, y es el único que llama a los repositories. Los use cases convierten los datos, llevan la transacción y llaman a los services, según [Arquitectura](architecture.md#modelos-y-use-cases).
**Alternativas descartadas**: Que los use cases llamen a los repositories y haya services solo para las reglas entre varios modelos, porque una petición tendría 2 caminos distintos hasta la base de datos y las comprobaciones de un modelo quedarían repartidas entre use cases. Que un service llame a otro service, porque crearía dependencias entre services del mismo módulo; un service usa el repository del otro modelo.
**Consecuencias**: Un use case no importa nada de `domain.repository`. Las reglas que necesitan datos guardados de un modelo están en un solo sitio, su service, que también usan los use cases de otros flujos. Un módulo casi CRUD, como `territorios`, tiene services finos que delegan en el repository.

## ADR-24 · Las tablas tienen un id autoincremental como primary key y el código como clave única

**Contexto**: Los territorios usaban su código INE como primary key, y los hijos apuntaban a ese código. Cambiar un código obligaba a borrar la fila y volver a insertarla, y solo era posible sin hijos. Las direcciones de otros módulos también guardarían ese código.
**Decisión**: Cada tabla tiene `id BIGINT AUTO_INCREMENT` como primary key, `Long` con `GenerationType.IDENTITY` en la entity, y su código de negocio es una clave `UNIQUE` aparte. Las foreign keys, y las claves que guardan otros módulos, apuntan al id. Las rutas de la API y la API pública de un módulo identifican un recurso por su id, según [Persistencia](persistence.md#claves-y-relaciones).
**Alternativas descartadas**: El código como primary key, porque un cambio de código rompe las relaciones. Mantener el código en las rutas, porque la URL de un recurso cambiaría al editarlo. `INT`, porque cada módulo podría acabar con un tipo distinto. Un value object para el id, porque no tiene reglas.
**Consecuencias**: El código se edita como cualquier otro campo, y la clave `UNIQUE` impide que se repita (ADR-25). Las respuestas llevan `id`. Cambiar `V1__territorios.sql` obligó a recrear la base de datos.

## ADR-25 · Un código repetido lo frena la clave UNIQUE y no una consulta previa del service

**Contexto**: Cada service de territorios consultaba `existsByCodigo` antes de crear o de cambiar el código, con el mismo método repetido en los 3 services y en las 3 capas de cada repository. La consulta no evitaba la carrera de 2 altas a la vez, que acababa en el 409 genérico.
**Decisión**: El service no comprueba si el código existe. La clave `UNIQUE` de la tabla lo frena, y el repository convierte esa violación en la excepción de negocio del módulo, según [Persistencia](persistence.md#claves-y-relaciones).
**Alternativas descartadas**: La consulta previa en el service, porque repite código en cada territorio y no cubre la carrera. Leer el nombre de la constraint, porque depende del formato del mensaje de MariaDB; basta el tipo `UNIQUE` de Hibernate, porque cada tabla tiene una sola clave `UNIQUE`.
**Consecuencias**: Crear o cambiar un código repetido da siempre «Código repetido» con el código en el mensaje, también en una carrera. Una tabla con una segunda clave `UNIQUE` tendría que distinguir cuál ha fallado.

## ADR-26 · Dentro de un módulo, el modelo de dominio guarda su padre entero y la entity lo enlaza con @ManyToOne

**Contexto**: Una `Provincia` necesita su `Comunidad`, y un `Municipio` su `Provincia`, por ejemplo para dar el primer código de un municipio con el código de su provincia. Con solo el id del padre, el service tenía que cargar el padre aparte.
**Decisión**: `Provincia` guarda su `Comunidad` y `Municipio` su `Provincia`, y sus entities enlazan al padre con `@ManyToOne` lazy, según [Persistencia](persistence.md#claves-y-relaciones).
**Alternativas descartadas**: Guardar el id en la entity y que el `XxxRepositoryImpl` cargue el padre con su DAO para montar el modelo, porque es más código y hace 1 consulta más por fila en los listados.
**Consecuencias**: El service carga el padre al crear o al mover un hijo, y esa carga da el 404 de un padre que no existe. Los listados leen el padre con `join fetch` para evitar las consultas N+1.

## ADR-27 · Las respuestas y los resúmenes de un territorio llevan su padre entero con los tipos que ya existen, y las peticiones solo su id

**Contexto**: El modelo de una provincia o un municipio ya guarda su padre entero (ADR-26), y los listados lo leen con `join fetch`, pero la respuesta y el `XxxSummary` solo daban su id. Para enseñar la comunidad de un municipio, el frontend la pedía aparte.
**Decisión**: `ProvinciaResponse.comunidad` es un `ComunidadResponse` y `MunicipioResponse.provincia` un `ProvinciaResponse`, con su comunidad, y lo mismo `ProvinciaResult` y `MunicipioResult` con `ComunidadResult` y `ProvinciaResult`. Igual en la API pública: `ProvinciaSummary.comunidad` es un `ComunidadSummary` y `MunicipioSummary.provincia` un `ProvinciaSummary`. Las peticiones y los Command reciben solo el id del padre (`comunidadId`, `provinciaId`), según [Arquitectura](architecture.md#entre-capas).
**Alternativas descartadas**: Recibir el padre entero en la petición, porque el servidor tendría que ignorar en silencio su código y su nombre, que Jackson no rechaza, o validarlos, y el service lo carga igualmente para dar el 404 y generar el código. `{ "provincia": { "id": 28 } }` en la petición, porque solo cambia la forma. Un tipo reducido `ComunidadRef` o `ProvinciaRef`, porque el sufijo no está en la convención de nombres y hoy coincide con el Result y el Response. Los `XxxSummary` dentro de los Result, porque son la API pública para otros módulos (ADR-05), invertirían el mapeo modelo → Result → Summary y no sirven en el contrato OpenAPI. Los `XxxSummary` planos, con el id del padre, porque también suponen lo que necesitará cada consumidor, con la forma contraria a la de las respuestas, y un módulo que necesite el nombre del padre, como `compras` para el Transporte, haría 2 llamadas.
**Consecuencias**: Una respuesta se lee sin pedir su padre, sin consultas nuevas. Un cambio en `ComunidadResponse` o `ProvinciaResponse` cambia también las respuestas de sus hijos, y uno en `ComunidadSummary` o `ProvinciaSummary`, los resúmenes de sus hijos: si `ProvinciaResponse` gana campos que solo necesita su propia pantalla, el padre embebido pasa a un tipo reducido con su sufijo en la convención. El frontend tiene un solo tipo por entidad, con el padre entero, y su servicio de la API envía solo el id del padre (ADR-02 del frontend).

## ADR-28 · El formato del backend lo fija google-java-format AOSP a 120 columnas y lo comprueba mvn package

**Contexto**: El backend no tenía formateador: había 182 líneas de más de 120 caracteres e imports desordenados, y el código se defiende leyéndolo en directo.
**Decisión**: Spotless con google-java-format en estilo AOSP (4 espacios), 120 columnas, Javadoc formateado, imports ordenados y sin los que sobran, sobre `src/main` y `src/test`. `spotless:check` va en la fase `validate`, así que `mvn package` falla con Java sin formatear, y `mvn spotless:apply` lo arregla. El Dockerfile lo salta con `-Dspotless.check.skip=true`.
**Alternativas descartadas**: Palantir Java Format, porque es menos conocido. Eclipse JDT con un fichero de reglas, porque hay que mantener y justificar cada regla. Dejar el check en `verify`, su fase por defecto, porque el proyecto usa `mvn package` y nadie lo pasaría.
**Consecuencias**: Nadie formatea a mano ni discute el formato; un cambio sin formatear rompe el build hasta lanzar `mvn spotless:apply`. Los strings literales pueden pasar de 120.
