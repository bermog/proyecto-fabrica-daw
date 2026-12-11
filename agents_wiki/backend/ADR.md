---
description: Las decisiones técnicas del backend con su contexto, alternativas descartadas y consecuencias, desde el monolito modular y sus 8 módulos hasta los DTOs, los mappers, los mensajes, los PDF, la numeración, las fotos y la API key. Leer cuando propones un cambio en el backend.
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

## ADR-03 · Módulos y entidades en español, capas en inglés

**Contexto**: El enunciado está en español, y las convenciones de Spring y de la plantilla, en inglés.
**Decisión**: Los módulos y las entidades se nombran en español sin tildes, como el enunciado; las capas y los sufijos técnicos, en inglés. Las reglas están en [Arquitectura](architecture.md#convenciones-de-nombres).
**Alternativas descartadas**: Todo en inglés, porque obliga a traducir el vocabulario del enunciado (despiece, albarán) y a mantener esa traducción. Todo en español, porque choca con los nombres de Spring y de la plantilla (`Controller`, `Repository`).
**Consecuencias**: El código usa las palabras del enunciado. Conviven 2 idiomas en un mismo nombre.

## ADR-04 · Los módulos se comunican por su API pública y por eventos

**Contexto**: `ventas` inicia la fabricación y necesita saber cuándo termina. Si los 2 módulos se llamaran entre sí, habría un ciclo.
**Decisión**: Un módulo llama a la API pública de los módulos de los que depende, y avisa por eventos a los que no. Los DTOs públicos van en un paquete `dto` propio del módulo. Un módulo no lee las tablas de otro: guarda su clave. Las reglas están en [Arquitectura](architecture.md#entre-módulos).
**Alternativas descartadas**: Una interfaz de aviso definida en `fabricacion` e implementada en `ventas`, más explícita, pero con 1 interfaz más por cada aviso. DTOs públicos en la raíz del módulo, porque mezcla la fachada con los datos. DTOs públicos en `internal.application.dto`, porque exponer un paquete `internal` contradice su nombre.
**Consecuencias**: Cada módulo cambia por dentro sin afectar a los demás. El flujo por eventos se ve menos al leer el código. Las foreign keys entre módulos fijan el orden de las migraciones.

## ADR-05 · Solo los use cases y sus mappers usan DTOs de otros módulos

**Contexto**: Los DTOs públicos de un módulo cambian según las necesidades de todos sus consumidores.
**Decisión**: Dentro de un módulo, solo `application.usecase` y `application.mapper` usan los DTOs públicos de otros módulos, y pasan al dominio valores o DTOs propios. Las reglas están en [Arquitectura](architecture.md#entre-capas).
**Alternativas descartadas**: Que el dominio reciba DTOs de otros módulos, menos código, pero un cambio en `catalogo` obligaría a cambiar los modelos de `ventas` y sus tests. Permitirlos en todo `application`, porque los listeners y `XxxModuleImpl` acabarían coordinando módulos, que es trabajo del use case.
**Consecuencias**: Un cambio en el DTO de otro módulo solo afecta a los use cases y mappers que lo usan. Para saber de qué módulos depende una operación basta con leer su use case.

## ADR-06 · Los límites se comprueban con Spring Modulith y ArchUnit

**Contexto**: Los requisitos piden tests de arquitectura en `mvn package`.
**Decisión**: Spring Modulith comprueba las dependencias entre módulos, y ArchUnit, las capas y las convenciones dentro de cada módulo. Las reglas son estrictas: fallan si no encuentran ninguna clase que comprobar. Los tests están en [Tests del backend](testing.md).
**Alternativas descartadas**: Solo Spring Modulith, porque no comprueba las capas dentro de un módulo. Solo ArchUnit, porque habría que escribir a mano las reglas entre módulos que Modulith ya trae. Reglas que aceptan no encontrar clases, porque un paquete mal escrito dejaría pasar la regla sin comprobar nada.
**Consecuencias**: Con los tests en el proyecto, un ciclo, un acceso al paquete `internal` de otro módulo o una capa mal usada hace fallar el build. Hay 2 herramientas que mantener, y la regla de un paquete se añade junto con su primera clase.

## ADR-07 · La persistencia usa JPA con entities separadas del dominio

**Contexto**: Los requisitos fijan MariaDB y Flyway, pero no la tecnología de acceso a datos.
**Decisión**: Spring Data JPA, con las entities JPA separadas de los modelos de dominio, según [Persistencia](persistence.md#clases).
**Alternativas descartadas**: JDBC, más control del SQL, pero mucho más código repetitivo, sobre todo en entidades con líneas como `Pedido`. Anotar los modelos de dominio con JPA, menos clases, pero los modelos ricos necesitarían constructor vacío y campos modificables (ADR-13).
**Consecuencias**: Menos SQL a mano. Hay que convertir entre entity y modelo, y vigilar las consultas N+1 y la carga lazy.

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
**Decisión**: Cada módulo tiene su propio `@RestControllerAdvice`, con más prioridad que el global de `shared`, que solo trata los errores comunes. Las reglas están en [Arquitectura](architecture.md#errores).
**Alternativas descartadas**: Un solo handler global, porque `shared` dependería de las excepciones de todos los módulos.
**Consecuencias**: Las excepciones de un módulo no salen de él. Hay que mantener el orden con `@Order`, porque Spring usa el primer advice que sabe tratar la excepción.

## ADR-12 · Cada capa tiene sus propios DTOs

**Contexto**: Con modelos ricos (ADR-13), un modelo que llega al controller puede recibir llamadas a métodos de negocio fuera de la transacción. Además, un mismo use case se usa desde el panel, la API para las Tiendas y RabbitMQ.
**Decisión**: Cada capa tiene sus propios DTOs, y los use cases reciben y devuelven DTOs del dominio, nunca modelos. Los DTOs del controller se generan desde 1 contrato OpenAPI por módulo. Los paquetes y nombres están en [Arquitectura](architecture.md#convenciones-de-nombres).
**Alternativas descartadas**: Devolver modelos al controller, menos clases, pero expone los métodos de negocio fuera de la transacción. Commands en `application.command` como entrada, porque el dominio no podría recibirlos, ya que no depende de `application`. Recibir en los use cases los DTOs generados desde OpenAPI, porque `application` dependería del contrato HTTP. Un solo contrato OpenAPI para toda la aplicación, porque el generador dejaría todos los DTOs en un paquete común que Modulith trataría como un módulo más.
**Consecuencias**: Un cambio en el contrato HTTP no llega a los use cases. `Pedido` tiene 5 representaciones: request y response, DTO de dominio, view, modelo y entity.

## ADR-13 · Los modelos de dominio son ricos

**Contexto**: Casi todas las reglas pertenecen a una sola entidad: los estados y pagos de `Pedido` y `Compra`, o el stock de `Material`.
**Decisión**: Los modelos protegen sus reglas con métodos de negocio, sin setters públicos, y los use cases solo orquestan. Las reglas están en [Arquitectura](architecture.md#modelos-y-use-cases).
**Alternativas descartadas**: Modelos anémicos con un service por entidad, porque las reglas quedan repartidas y un modelo puede quedar en un estado inválido si alguien usa sus setters.
**Consecuencias**: Un modelo no puede quedar en un estado inválido, venga el cambio del panel, de la API o de RabbitMQ. Los módulos casi CRUD, como `territorios`, tienen modelos finos.

## ADR-14 · Todas las conversiones se hacen con MapStruct

**Contexto**: Con DTOs en cada capa (ADR-12), cada modelo tiene varias conversiones.
**Decisión**: Todas las conversiones, también entre entity y modelo, se hacen con MapStruct, con una configuración común que hace fallar la compilación ante un campo sin mapear. Los modelos ricos se crean desde los mappers con su método de creación o de reconstrucción, nunca con setters. Las reglas están en [Arquitectura](architecture.md#convenciones-de-nombres).
**Alternativas descartadas**: Conversiones a mano, control total, pero mucho código repetitivo. MapStruct solo para DTO a DTO, y a mano de entity a modelo, más claro en la reconstrucción, pero con 2 criterios distintos.
**Consecuencias**: Sin conversiones escritas a mano, y un campo sin mapear hace fallar la compilación. `domain` depende de las anotaciones de MapStruct. Las conversiones de modelos con listas internas quedan en métodos `@ObjectFactory` que hay que probar.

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
