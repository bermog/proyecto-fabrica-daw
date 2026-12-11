---
description: Cómo guarda los datos el backend con Spring Data JPA, MariaDB y Flyway, las clases de entity y repository, las claves entre módulos, el guardado de un modelo existente, los bloqueos, las projections y los contadores de los números de documento. Leer cuando añades una tabla, una columna, una entity, un repository, una migración o un número de documento.
---

# Persistencia del backend

La fuente de esta página es [modular-monolith.md](/modular-monolith.md#persistencia-con-jpa), con las decisiones ADR-07, ADR-16 y ADR-19 de [las decisiones del backend](ADR.md).

Esta página es el diseño. El código no tiene ninguna entity, repository ni contador, y [db/migration](/backend/src/main/resources/db/migration) no tiene ninguna migración, así que Flyway no crea ninguna tabla y Hibernate valida un esquema vacío.

## Clases

- Las entities JPA `XxxEntity` están en `internal.persistence.entity`, separadas de los modelos de dominio, o en `shared`. El dominio no usa ninguna anotación JPA.
- `XxxDaoJpa` es una interfaz de Spring Data JPA. `XxxRepositoryImpl` implementa con ella la interfaz de dominio `XxxRepository`, y convierte entre `XxxEntity` y el modelo con `XxxEntityMapper`.
- Para guardar un modelo que ya existe, `XxxRepositoryImpl` carga la entity, la actualiza con un método `@MappingTarget` del mapper y la guarda. Una colección con `orphanRemoval` se vacía y se vuelve a llenar, nunca se sustituye, porque sustituirla falla en Hibernate.
- Un listado se lee con una projection de Spring Data `XxxProjection` de `internal.persistence.dto`, y `XxxEntityMapper` la convierte en la view que devuelve el repository.

## Claves y relaciones

- Una entity no tiene relación JPA con una entity de otro módulo. Guarda la clave, como `muebleId`. Dentro de un módulo, las relaciones se permiten.
- `Fabricacion` guarda el `pedidoId`, y sus `LineaFabricada`, los muebles de cada línea y los ya montados. `PiezaFabricada` y `PiezaAcabada` también guardan el `pedidoId` (ADR-19).
- Un borrado que depende de otro módulo usa una foreign key `RESTRICT`. Excepción: `pedido_id` en las tablas de `fabricacion` no tiene foreign key, porque las tablas de `ventas` se crean después (ADR-19).
- Las foreign keys fijan el orden de las migraciones: 1 migración por módulo, en el orden de las dependencias entre módulos, de `V1__shared.sql` a `V8__compras.sql`.
- Las comunidades, provincias y municipios tienen como primary key su código INE, un texto.
- Un mínimo de `1..*` en una relación se comprueba en el dominio, no en la base de datos.
- Las unique keys detectan los mensajes repetidos: `idTransferencia` en `Pago`, y el CIF del vendedor más el número en `FacturaRecibida`.
- `pedido_id` es único en `Compra`, también para las compras canceladas (ADR-03 de [las decisiones del dominio](../domain/ADR.md)).

## Esquema

- Flyway crea el esquema, y Hibernate solo lo valida. `V2__territorios.sql` carga los datos del INE, y `V3__usuarios.sql` inserta el usuario `admin` con su contraseña cifrada con BCrypt.
- La comprobación de stock antes de fabricar bloquea los materiales con `@Lock(PESSIMISTIC_WRITE)`.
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
