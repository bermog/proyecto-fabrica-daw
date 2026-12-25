---
description: Cómo guarda los datos el backend con JPA y EntityManager, MariaDB y Flyway, las clases de entity y repository, las claves entre módulos, el guardado de un modelo existente, los bloqueos, las projections y los contadores de los números de documento. Leer cuando añades una tabla, una columna, una entity, un repository, una migración o un número de documento.
---

# Persistencia del backend

Las decisiones de esta página son ADR-07, ADR-16 y ADR-19 de [las decisiones del backend](ADR.md). Las claves de cada relación están en [Monolito modular](modular-monolith.md#cardinalidades).

Esta página es el diseño, salvo en `territorios`, el único módulo del código con entities y repositories, y su ejemplo es [territorios](/backend/src/main/java/com/hg/factory/territorios/internal/persistence). El código no tiene ningún contador. [db/migration](/backend/src/main/resources/db/migration) solo tiene `V1__territorios.sql`, que Flyway aplica, y Hibernate valida con sus entities las tablas de `territorios`.

## Clases

- Las entities JPA `XxxEntity` están en `internal.persistence.entity`, separadas de los modelos de dominio, o en `shared`. El dominio no usa ninguna anotación JPA. Una entity tiene constructor público sin argumentos y getters y setters, porque MapStruct los necesita.
- `XxxDao` es una interfaz de `internal.persistence.repository.dao`, y `XxxDaoImpl`, de su subpaquete `impl`, la implementa con `@Repository` y el `EntityManager` que inyecta `@PersistenceContext`, como [ProvinciaDaoImpl](/backend/src/main/java/com/hg/factory/territorios/internal/persistence/repository/dao/impl/ProvinciaDaoImpl.java) (ADR-07). Cada consulta es JPQL escrita en el DAO, y sus métodos se nombran por lo que devuelven, como `findAll` o `findByComunidad`, sin el orden, que está en la consulta. `XxxRepositoryImpl` implementa con el DAO la interfaz de dominio `XxxRepository`, y convierte entre `XxxEntity` y el modelo con `XxxEntityMapper`. Spring traduce las excepciones de JPA de un `@Repository`, así que el `XxxRepositoryImpl` recibe las de Spring, como `DataIntegrityViolationException`.
- `XxxRepositoryImpl` inserta un modelo sin id y lo devuelve con el id generado. Para guardar un modelo que ya existe, carga la entity por su id, la actualiza con un método `@MappingTarget` del mapper y la guarda, sin `merge`: la entity cargada está gestionada, y el `flush` escribe sus cambios. El `save` del DAO hace `persist` solo si la entity no tiene id, y termina con `flush`, para que un error de la base de datos salte dentro del use case. `deleteById` hace `remove` y `flush` por la misma razón. Una colección con `orphanRemoval` se vacía y se vuelve a llenar, nunca se sustituye, porque sustituirla falla en Hibernate.
- Un listado paginado lo recibe el use case como `page` y `size` en `int`. El DAO da la página de entities con `setFirstResult(page * size)` y `setMaxResults(size)`, como `findPage` de `MunicipioDaoImpl`, y el total con una consulta `count` aparte. `XxxRepositoryImpl` devuelve una `Page<Modelo>` de `shared.domain`, como `Page<Municipio>` (ADR-22). `XxxEntityMapper` monta esa `Page` con las entities, `page`, `size` y el total en un método `default` `toPage`, como el `toPageResult` del `XxxUseCaseMapper`. `toPage` usa `Page.of`, que calcula `totalPages`. Una página puede llevar `join fetch` de los padres, pero no de una colección, porque Hibernate cargaría todas las filas y paginaría en memoria.
- Un listado lee las entities, como `findAll` de `ComunidadDao`. Cuando necesita datos calculados o de otras tablas, los lee con una projection, un record `XxxProjection` de `internal.persistence.dto` que la consulta JPQL crea con `select new`. En los 2 casos `XxxEntityMapper` lo convierte en el modelo que devuelve el repository, porque un repository del dominio solo devuelve modelos (ADR-12).

## Claves y relaciones

- Una entity no tiene relación JPA con una entity de otro módulo. Guarda la clave, como `muebleId`.
- Dentro de un módulo, una entity enlaza a su padre con `@ManyToOne(fetch = FetchType.LAZY, optional = false)` y `@JoinColumn`, como `comunidad` en [ProvinciaEntity](/backend/src/main/java/com/hg/factory/territorios/internal/persistence/entity/ProvinciaEntity.java), y el modelo de dominio guarda el padre entero, como la `Comunidad` de `Provincia` (ADR-26). `XxxEntityMapper` usa el mapper del padre (`uses`) para convertir el padre en su modelo, e ignora el padre al pasar del modelo a la entity: el `save` del `XxxRepositoryImpl` le pone a la entity el padre con `getReference` del DAO del padre, para no copiar los datos del padre en una entity nueva. Las consultas de los listados leen el padre con `join fetch`, como `provincia` y su `comunidad` en `MunicipioDaoImpl`, para leerlo en la misma consulta y no en 1 consulta más por fila.
- `Fabricacion` guarda el `pedidoId`, y sus `LineaFabricada`, los muebles de cada línea y los ya montados. `PiezaFabricada` y `PiezaAcabada` también guardan el `pedidoId` (ADR-19).
- Un borrado que depende de otro módulo usa una foreign key `RESTRICT`. Excepción: `pedido_id` en las tablas de `fabricacion` no tiene foreign key, porque las tablas de `ventas` se crean después (ADR-19).
- Las foreign keys fijan el orden de las migraciones: 1 migración por módulo, en el orden de las dependencias entre módulos, de `V1__territorios.sql`, la primera, a `V8__compras.sql`.
- Cada tabla tiene como primary key `id BIGINT AUTO_INCREMENT`, que en la entity es un `Long` con `GenerationType.IDENTITY`, sin value object. Un código de negocio es una clave `UNIQUE` aparte, y las foreign keys, y las claves que guardan otros módulos, apuntan al id (ADR-24). Así, `comunidad`, `provincia` y `municipio` tienen `codigo` `UNIQUE`, y `provincia.comunidad_id` y `municipio.provincia_id` son foreign keys `RESTRICT`.
- Un código de negocio repetido se comprueba solo con su clave `UNIQUE`. El `save` del `XxxRepositoryImpl` captura la `DataIntegrityViolationException` del `save` del DAO, y si su causa es una `ConstraintViolationException` de Hibernate con `getKind()` `UNIQUE`, como en [MunicipioRepositoryImpl](/backend/src/main/java/com/hg/factory/territorios/internal/persistence/repository/impl/MunicipioRepositoryImpl.java), lanza la excepción de negocio del módulo, como `CodigoAlreadyExistsException`. Vale porque la única clave `UNIQUE` de la tabla es la del código, y la primary key es autoincremental (ADR-25).
- Un mínimo de `1..*` en una relación se comprueba en el dominio, no en la base de datos.
- Las unique keys detectan los mensajes repetidos: `idTransferencia` en `Pago`, y el CIF del vendedor más el número en `FacturaRecibida`.
- `pedido_id` es único en `Compra`, también para las compras canceladas (ADR-03 de [las decisiones del dominio](../domain/ADR.md)).

## Esquema

- Flyway crea el esquema, y Hibernate solo lo valida. `V1__territorios.sql` crea las tablas de territorios, con `utf8mb4` y `utf8mb4_unicode_ci`, y carga los datos del INE, con ids explícitos en comunidades y provincias (el número de su código, `16` para la comunidad `16`) que las filas hijas usan como `comunidad_id` y `provincia_id`; los municipios no escriben su id, y `AUTO_INCREMENT` sigue después del más alto, y `V3__usuarios.sql` inserta el usuario `admin` con su contraseña cifrada con BCrypt.
- La comprobación de stock antes de fabricar bloquea los materiales con `setLockMode(LockModeType.PESSIMISTIC_WRITE)` en la consulta del DAO.
- Cuidado con las consultas N+1 y la carga lazy (ADR-07).

## Números de documento

`ContadorService` del paquete `shared.contador` da los números, a partir de la tabla `contador` con 1 fila por serie y año (`PED-2026`). Lee la fila con bloqueo y la incrementa en la misma transacción que crea el documento, así que no hay repeticiones ni huecos (ADR-16).

| Documento | Formato | Serie | Se reinicia cada año |
|-----------|---------|-------|----------------------|
| Mueble | `HG-PROD-0012` | `PROD` | No |
| Pedido | `HG-PED-2026-0047` | `PED` | Sí |
| Factura | `HG-F-2026-0033` | `F` | Sí |
| Albarán | `HG-ALB-2026-0029` | `ALB` | Sí |
| Compra | `HG-COM-2026-0012` | `COM` | Sí |

## Lo que no tiene tabla

- La factura emitida y el albarán son campos de `Pedido` en `ventas`.
- `contabilidad` no tiene tablas ni paquete de persistencia.
- Las fotos de los muebles se suben por `multipart` y son ficheros en la carpeta `fabrica.fotos.directorio` de `application.yml`. El acceso al disco está en `catalogo.internal.storage`, detrás de la interfaz `FotoStorage` de `application.storage`, y se sirven por la ruta pública `GET /api/fotos/{fichero}` (ADR-18).
