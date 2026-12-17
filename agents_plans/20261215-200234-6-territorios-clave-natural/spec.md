---
description: "Comunidades, provincias y municipios pasan a tener un id BIGINT autoincremental como primary key y el código INE como clave natural única que se puede cambiar o generar, con foreign keys comunidad_id y provincia_id, rutas de la API por id y TerritoriosModule por id."
sources:
  - resource: ../20261213-223901-6-territorios-backend/diseno.md
  - resource: /agents_wiki/domain/territorios.md
  - resource: /agents_wiki/backend/persistence.md
---

# Spec: id autoincremental y código como clave natural en territorios

Cada comunidad, provincia y municipio tiene un `id` autoincremental como primary key y su `codigo` como clave natural única. Los hijos apuntan al `id` del padre, así que cambiar el código de un territorio no afecta a su relación con el padre ni con los hijos.

## Intención

Hoy el código INE es la primary key de las 3 tablas, y las foreign keys `provincia.comunidad_codigo` y `municipio.provincia_codigo` apuntan a él. Por eso, para cambiar un código, el service borra la fila y la vuelve a insertar, y solo se permite si el territorio no tiene hijos. Además, el código de un municipio tiene que empezar por el de su provincia.

El usuario quiere poder cambiar el código de cualquier territorio sin tocar la relación con su padre: una provincia con su comunidad y un municipio con su provincia. Para eso:

- Cada tabla tiene `id` (`BIGINT AUTO_INCREMENT`) como primary key y `codigo` como clave natural `UNIQUE`, con los valores actuales del INE cargados por Flyway.
- `provincia.comunidad_id` apunta al `id` de su comunidad, y `municipio.provincia_id`, al `id` de su provincia.
- Después de la carga de Flyway, un territorio nuevo recibe un `id` autoincremental y, si no se manda código, el siguiente al último código.
- El alta de una provincia recibe `comunidadId`, y la de un municipio, `provinciaId`.

Al acabar, en local, con la base de datos recreada:

- `mvn package` pasa.
- La aplicación arranca, y Flyway carga las 19 comunidades, las 52 provincias y los 8.132 municipios con sus ids.
- La API responde como dice esta spec: se cambia el código de una provincia con municipios y sus municipios siguen colgando de ella.

## Contexto

- **Implementación:** lee primero [diseno.md](../20261213-223901-6-territorios-backend/diseno.md) del issue 6, porque explica el módulo tal como está. Su trabajo ya está implementado, y el código ha avanzado después: los use cases usan `XxxCreateCommand`, `XxxUpdateCommand` y `XxxResult`, los modelos tienen `create`, `reconstitute` y `update`, y hay 1 service por modelo (ADR-23). Implementa solo los cambios de esta spec sobre el código actual. Donde esta spec y `diseno.md` difieran, manda esta spec.
- **Código actual** (rama `territorios-backend-6`, commit `bd8ccc4`):
  - [V1__territorios.sql](/backend/src/main/resources/db/migration/V1__territorios.sql) es la única migración: 3 tablas con `codigo` como primary key, foreign keys `RESTRICT` sobre el código, 1 `INSERT` para las comunidades, 1 para las provincias y 1 por provincia para los municipios (8.333 líneas).
  - Las entities ([persistence/entity](/backend/src/main/java/com/woodam/factory/territorios/internal/persistence/entity)) tienen `@Id String codigo` y el código del padre como `String` (`comunidadCodigo` y `provinciaCodigo`), sin `@ManyToOne`. Los DAOs son `JpaRepository<XxxEntity, String>`.
  - Los services ([domain/service/impl](/backend/src/main/java/com/woodam/factory/territorios/internal/domain/service/impl)) cambian un código con `repository.delete(codigo)` y `save`, y exigen que el territorio no tenga hijos (409).
  - [Municipio](/backend/src/main/java/com/woodam/factory/territorios/internal/domain/model/Municipio.java) comprueba en `create` y `update` que `codigo.provincia()` sea su provincia, y lanza `DomainValidationException`.
  - [territorios.yaml](/backend/src/main/resources/openapi/territorios.yaml) identifica cada recurso con `{codigo}` en la ruta, y los bodies y las respuestas llevan `comunidadCodigo` y `provinciaCodigo`.
  - [TerritoriosModule](/backend/src/main/java/com/woodam/factory/territorios/TerritoriosModule.java) ofrece `getComunidad`, `getProvincia` y `getMunicipio` por código. Ningún otro módulo existe todavía, así que nadie lo llama.
  - No hay tests del backend, y el frontend de territorios es solo un stub (`ComunidadListado` vacío).
- **Wiki:** [Territorios](/agents_wiki/domain/territorios.md), [Persistencia](/agents_wiki/backend/persistence.md) (l.13 y l.25), [Monolito modular](/agents_wiki/backend/modular-monolith.md) (l.213-218 y las cardinalidades de l.946-973), [Arquitectura del backend](/agents_wiki/backend/architecture.md) (l.86, l.94 y l.101) y [Decisiones del backend](/agents_wiki/backend/ADR.md) (ADR-21 y ADR-23). El wiki todavía no tiene ninguna convención de ids.
- **Roadmap** ([roadmap.md](/agents_plans/roadmap.md), l.65): dice que los códigos del INE son la clave, que la aplicación no los genera y que no cambian al editar. Esta spec se aparta de eso, según «Discrepancias con los planes anteriores».
- **Carpeta del plan:** va en `2026-12-15-territorios-clave-natural/`, con el formato de la versión global de `/do-plan`, porque su hook no permite el formato `AAAAMMDD-HHMMSS-n-slug` de la copia local. El usuario lo aceptó.

## Esquema de base de datos

Se reescribe `V1__territorios.sql`. No se añade una migración `V2`, porque la base de datos se borra y se regenera.

**Tablas**, cada una con `DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`, como ahora:

```sql
CREATE TABLE comunidad (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(2) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    CONSTRAINT uk_comunidad_codigo UNIQUE (codigo)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE provincia (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(2) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    comunidad_id BIGINT NOT NULL,
    CONSTRAINT uk_provincia_codigo UNIQUE (codigo),
    FOREIGN KEY (comunidad_id) REFERENCES comunidad(id) ON DELETE RESTRICT
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE municipio (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(5) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    provincia_id BIGINT NOT NULL,
    CONSTRAINT uk_municipio_codigo UNIQUE (codigo),
    FOREIGN KEY (provincia_id) REFERENCES provincia(id) ON DELETE RESTRICT
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Datos**: los mismos valores del INE y el mismo número de `INSERT`. El id no se escribe, lo genera `AUTO_INCREMENT`.

- Comunidades: `INSERT INTO comunidad (codigo, nombre) VALUES ...`, igual que ahora.
- Provincias: el id de la comunidad sale de su código con una subconsulta en cada fila: `('01', 'Araba/Álava', (SELECT id FROM comunidad WHERE codigo = '16'))`.
- Municipios: antes de cada `INSERT` de una provincia, `SET @provincia_id = (SELECT id FROM provincia WHERE codigo = '01');`, y cada fila usa `@provincia_id` como tercer valor.
- La cabecera del fichero (fuente y fecha de los datos) se mantiene.
- El fichero nuevo se genera con un script de un solo uso que lee el `V1__territorios.sql` actual y lo reescribe. El script no se guarda en el repositorio, como en `diseno.md`.

**Recrear la base de datos**: Flyway rechaza un `V1` con otro checksum, así que en cada entorno donde ya se aplicó hay que borrar el esquema de MariaDB, o el volumen del contenedor, antes de arrancar, según [Despliegue](/agents_wiki/common/deployment.md). Todavía no hay ningún despliegue (sprint 2).

## API REST

Mismas 17 operaciones y mismos `operationId` en [territorios.yaml](/backend/src/main/resources/openapi/territorios.yaml). Cambian el parámetro de ruta, los bodies y las respuestas.

**Rutas**: cada `{codigo}` pasa a ser `{id}`. Los parámetros `CodigoComunidad`, `CodigoProvincia` y `CodigoMunicipio` se sustituyen por `IdComunidad`, `IdProvincia` e `IdMunicipio`, con `type: integer`, `format: int64` y `minimum: 1`.

| Ruta |
|---|
| `GET`, `PUT` y `DELETE /api/comunidades/{id}` |
| `GET /api/comunidades/{id}/provincias` |
| `GET`, `PUT` y `DELETE /api/provincias/{id}` |
| `GET /api/provincias/{id}/municipios?page&size` |
| `GET`, `PUT` y `DELETE /api/municipios/{id}` |

**Schemas**:

| Schema | Campos | Obligatorios |
|---|---|---|
| `ComunidadCreateRequest` | `codigo` (`^\d{2}$`), `nombre` | `nombre` |
| `ComunidadUpdateRequest` | `codigo` (`^\d{2}$`), `nombre` | los 2 |
| `ProvinciaCreateRequest` | `codigo` (`^\d{2}$`), `nombre`, `comunidadId` (int64, `minimum: 1`) | `nombre`, `comunidadId` |
| `ProvinciaUpdateRequest` | `codigo` (`^\d{2}$`), `nombre`, `comunidadId` (int64, `minimum: 1`) | los 3 |
| `MunicipioCreateRequest` | `codigo` (`^\d{5}$`), `nombre`, `provinciaId` (int64, `minimum: 1`) | `nombre`, `provinciaId` |
| `MunicipioUpdateRequest` | `codigo` (`^\d{5}$`), `nombre`, `provinciaId` (int64, `minimum: 1`) | los 3 |
| `ComunidadResponse` | `id` (int64), `codigo`, `nombre` | todos |
| `ProvinciaResponse` | `id` (int64), `codigo`, `nombre`, `comunidadId` (int64) | todos |
| `MunicipioResponse` | `id` (int64), `codigo`, `nombre`, `provinciaId` (int64) | todos |

`nombre` mantiene sus restricciones actuales. Los listados se siguen ordenando por código, y `MunicipioPaginaResponse` no cambia de forma.

## Reglas de negocio

- **Crear:**
  - Si llega `codigo`, se usa: si ya existe → 409 «Ya existe la comunidad 10».
  - Si no llega, el backend genera el siguiente:
    - Comunidad y provincia: el código más alto de su tabla + 1, con 2 dígitos (`19` → `20`). Con la tabla vacía, `01`.
    - Municipio: el código más alto entre los que empiezan por el código **actual** de la provincia indicada, + 1 (`01059` → `01060`). Sin ninguno, `<provincia>001`. Se calcula por el prefijo del código y no por `provincia_id`, así que nunca coincide con un código existente, aunque haya municipios que cambiaron de provincia o de código.
    - Si el siguiente se sale del formato (después de `99`, o de `<provincia>999`), 409 con un mensaje que pide mandar un código libre, como «No hay un código después de 99: indica un código libre».
  - Si el padre (`comunidadId` o `provinciaId`) no existe → 404.
  - Dos altas a la vez pueden calcular el mismo código. Las frena el `UNIQUE` de `codigo`, y `TerritoriosExceptionHandler` ya convierte la `DataIntegrityViolationException` en 409.
- **Editar** (`PUT` con `codigo`, `nombre` y el id del padre):
  - Si el id no existe → 404.
  - El código puede cambiar siempre que no lo tenga otro territorio de la misma tabla (409). Ya no se exige que no tenga hijos, y la fila se actualiza en su sitio, sin borrarla ni volver a insertarla.
  - Una provincia puede cambiar de comunidad, y un municipio, de provincia. Si el padre nuevo no existe → 404.
  - Los hijos no cambian: siguen apuntando al mismo id.
- **Código del municipio:** desaparece la regla de que empiece por el de su provincia, al crear y al editar. Solo se genera con ese prefijo cuando no se manda.
- **Formato:** `ComunidadCodigo`, `ProvinciaCodigo`, `MunicipioCodigo` y `TerritorioNombre` siguen validando su formato (ADR-21). Un formato inválido da 400.
- **Borrar** (por id): igual que ahora. 404 si no existe, y 409 si una comunidad tiene provincias o una provincia tiene municipios. La foreign key `RESTRICT` sigue de red.
- **Listados anidados** de un padre que no existe: 404, como ahora.
- **Mensajes:** los 404 nombran el id («No existe la comunidad con id 7»), y los 409 de código repetido, el código («Ya existe la provincia 46»).

## Cambios por capa

Todo dentro de `com.woodam.factory.territorios`. Los nombres de métodos siguen ADR-03 (verbos y preposiciones en inglés).

- **Contrato:** `territorios.yaml`, según «API REST». Las interfaces y DTOs generados cambian solos al compilar.
- **`internal.controller`:**
  - Los 3 controllers reciben `Long id` en lugar de `String codigo` y lo pasan a su use case.
  - Los mappers convierten los requests en los commands nuevos con `toCommand`, y los `XxxResult` en los responses.
- **`internal.application`:**
  - Commands:
    - `ComunidadCreateCommand(String codigo, String nombre)`, con `codigo` `null` si no llega.
    - `ComunidadUpdateCommand(String codigo, String nombre)`.
    - `ProvinciaCreateCommand(String codigo, String nombre, Long comunidadId)` y `ProvinciaUpdateCommand(String codigo, String nombre, Long comunidadId)`.
    - `MunicipioCreateCommand(String codigo, String nombre, Long provinciaId)` y `MunicipioUpdateCommand(String codigo, String nombre, Long provinciaId)`.
  - Results: `ComunidadResult(Long id, String codigo, String nombre)`, `ProvinciaResult(Long id, String codigo, String nombre, Long comunidadId)` y `MunicipioResult(Long id, String codigo, String nombre, Long provinciaId)`.
  - Los use cases reciben `Long id` en `get`, `update`, `delete`, `listByComunidad` y `listByProvincia`.
  - Un `codigo` `null` en el alta pasa al service como value object `null`. Comprueba que el `ValueObjectMapper` y los `@ObjectFactory` no fallan con `null`.
- **`internal.domain.model`:**
  - `Comunidad`, `Provincia` y `Municipio` ganan un `Long id`, `null` hasta que se guardan.
  - `create(codigo, nombre[, padreId])` no lleva id, y `reconstitute(id, codigo, nombre[, padreId])` sí.
  - El padre pasa a ser `Long comunidadId` o `Long provinciaId`, y `update(nuevoCodigo, nombre[, padreId])` lo cambia.
  - Se quita `checkCodigoInProvincia` de `Municipio`, y `MunicipioCodigo.provincia()` si nadie más lo usa.
  - Los value objects de código se mantienen.
- **`internal.domain.service`:**
  - `create` recibe el código (o `null`), el nombre y el id del padre:
    - si el código es `null`, calcula el siguiente según «Reglas de negocio», con 409 si se desborda;
    - si no, comprueba que el código no exista (409);
    - comprueba que el padre exista (404);
    - después crea el modelo y lo guarda.
  - `update(Long id, nuevoCodigo, nombre[, padreId])`: carga por id (404), comprueba el código repetido solo si cambia (409) y el padre (404), y guarda. Ya no llama a `delete` ni comprueba los hijos.
  - `get`, `delete`, `listByComunidad` y `listByProvincia` reciben ids. `delete` sigue comprobando los hijos por id.
- **`internal.domain.repository`**: las firmas pasan a ids, más los métodos del código.
  - `find(Long id)`, `exists(Long id)` y `delete(Long id)`.
  - `existsByCodigo(XxxCodigo)` y `findLastCodigo()`, que devuelve `Optional<XxxCodigo>`.
  - `existsInComunidad(Long comunidadId)`, `existsInProvincia(Long provinciaId)` y `listByComunidad(Long comunidadId)`.
  - `listByProvincia(Long provinciaId, int page, int size)`.
  - En `MunicipioRepository`, `findLastCodigoWithPrefix(ProvinciaCodigo)`, en lugar de `findLastCodigo()`.
- **`internal.persistence`:**
  - Entities:
    - `@Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id`, más `String codigo`, `String nombre` y `Long comunidadId` o `Long provinciaId`.
    - Sin `@ManyToOne`, como ahora.
  - DAOs:
    - `JpaRepository<XxxEntity, Long>`, con `existsByCodigo`.
    - `findTopByOrderByCodigoDesc`, que vale porque los códigos tienen ancho fijo y ceros a la izquierda.
    - `findTopByCodigoStartingWithOrderByCodigoDesc(String prefijo)` en municipios.
    - `findByComunidadIdOrderByCodigo` y `existsByComunidadId`.
    - `findByProvinciaId(Long, Pageable)` y `existsByProvinciaId`.
  - `RepositoryImpl`:
    - Un modelo sin id se inserta y se devuelve con el id generado.
    - Uno con id se carga por id y se actualiza con `@MappingTarget`, como ahora.
  - Los entity mappers pasan `id` y el id del padre a `reconstitute`.
- **API pública:**
  - `TerritoriosModule`: `getComunidad(Long id)`, `getProvincia(Long id)` y `getMunicipio(Long id)`. El javadoc dice que lanzan `NotFoundException` si el id no existe.
  - `dto`: `ComunidadSummary(Long id, String codigo, String nombre)`, `ProvinciaSummary(Long id, String codigo, String nombre, Long comunidadId)` y `MunicipioSummary(Long id, String codigo, String nombre, Long provinciaId)`.
  - `TerritoriosModuleImpl` y `toSummary` se adaptan.
- **`TerritoriosExceptionHandler`**: no cambia.

## Verificación

Sin tests nuevos: los tests son del issue 5.

1. `mvn package` en verde.
2. Borrar el esquema de MariaDB, o su volumen, y arrancar con `SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run`. Flyway aplica el `V1` nuevo y Hibernate valida las 3 tablas.
3. Con `curl`:
   - `GET /api/comunidades` devuelve 19 comunidades, cada una con `id`, `codigo` y `nombre`.
   - `GET /api/comunidades/{id de 10}/provincias` devuelve 3 provincias con `comunidadId`.
   - `POST /api/comunidades` con solo `nombre` crea la comunidad `20`. `POST /api/provincias` sin `codigo` crea la `53`. `POST /api/municipios` sin `codigo` y con el `provinciaId` de Álava crea el siguiente de `01xxx`.
   - `PUT /api/provincias/{id de 46}` con `codigo: "60"` responde 200, y `GET /api/provincias/{mismo id}/municipios` devuelve los mismos municipios que antes.
   - `PUT` con un código que ya tiene otro → 409. Crear la comunidad `99` y después otra sin código → 409 de desbordamiento.
   - `POST /api/provincias` con un `comunidadId` que no existe → 404. `DELETE` de una comunidad con provincias → 409.
   - `GET /api/comunidades/abc` y `GET /api/comunidades/0` → 400.

## Decisiones

Todas las ha tomado el usuario en esta sesión.

- **Claves:** cada tabla tiene `id` autoincremental como primary key y `codigo` como clave natural `UNIQUE`. `provincia.comunidad_id` y `municipio.provincia_id` son foreign keys al `id` del padre. Así, cambiar un código no toca las relaciones. ADR candidate for `agents_wiki/backend/ADR.md`.
- **Migración:** se reescribe `V1__territorios.sql` y se recrea la base de datos, en lugar de añadir una migración `V2`.
- **Tipo del id:** `BIGINT AUTO_INCREMENT` en MariaDB y `Long` con `GenerationType.IDENTITY` en Java, sin value object en el dominio. Es la primera convención de ids del proyecto. Forma parte del ADR candidate de las claves.
- **Código al crear:** es opcional en el `POST`. Si no llega, se genera el siguiente al último. Si se sale del formato, 409 y el cliente manda un código libre. ADR candidate for `agents_wiki/domain/ADR.md`, junto con el cambio de código.
- **Código generado de un municipio:** el máximo de los códigos con el prefijo del código actual de su provincia, + 1, para no colisionar y mantener el prefijo del INE.
- **Prefijo del municipio:** desaparece la regla de que el código de un municipio empiece por el de su provincia.
- **Cambio de código:** se permite siempre que el código nuevo no exista, aunque el territorio tenga hijos, porque es el objetivo del cambio.
- **Rutas por id:** `/api/comunidades/{id}` y equivalentes, también en los listados anidados.
- **Respuestas:** `id`, `codigo`, `nombre` y el id del padre (`comunidadId` o `provinciaId`), sin el código del padre.
- **API pública por id:** `TerritoriosModule` busca por id, los `XxxSummary` llevan `id` y el id del padre, y los módulos que usen un municipio guardarán `municipio_id`, no su código, para que un cambio de código no rompa sus direcciones. Forma parte del ADR candidate de las claves.
- **Documento:** esta spec es el plan que se implementa, sin un plan de tareas aparte. Parte de `diseno.md` del issue 6 y va en una carpeta nueva.

## Documentación

Al aplicar la spec, con el skill `k-wiki`:

- **[Territorios](/agents_wiki/domain/territorios.md):**
  - El código del INE es una clave única, pero no lo que relaciona un territorio con su padre: cambiar el código no cambia su padre ni sus hijos.
  - Al editar, cada uno puede cambiar de código si no es el de otro, tenga hijos o no. Una provincia puede cambiar de comunidad, y un municipio, de provincia.
  - Al crear, el código es opcional. Sin código, se le da el siguiente al último: en un municipio, el siguiente entre los que empiezan por el código de su provincia. Si no queda ninguno con el formato, hay que indicar uno libre.
  - Se quitan «con un código que empiece por el de la nueva provincia», «si … no tiene hijos …» y «Así el código de un municipio siempre empieza por el de su provincia». Se mantienen los formatos de 2 y 5 dígitos, sin decir que los 2 primeros sean los de la provincia.
  - Las reglas de borrado no cambian.
  - Si cambia la description, se cambia también su línea en `index.md`.
- **[Persistencia](/agents_wiki/backend/persistence.md):**
  - l.13: la entity guarda el id de su padre como un campo `Long`, como `comunidadId`.
  - l.25: las 3 tablas tienen como primary key `id BIGINT AUTO_INCREMENT` y `codigo` `UNIQUE`, y `provincia.comunidad_id` y `municipio.provincia_id` son foreign keys `RESTRICT`.
  - Convención nueva en «Claves y relaciones»: cada tabla tiene `id BIGINT AUTO_INCREMENT` (`Long` con `GenerationType.IDENTITY` en la entity), y un código de negocio es una clave `UNIQUE` aparte.
  - l.32: `V1__territorios.sql` carga los ids de los padres con subconsultas por código.
- **[Monolito modular](/agents_wiki/backend/modular-monolith.md):**
  - l.213-218:
    - las reglas de cambio de código y de borrado;
    - la generación del código;
    - `TerritoriosModule` busca por id, y los `XxxSummary` llevan `id` y el id del padre;
    - se quita lo de «formato inválido → `DomainValidationException`» en `TerritoriosModule`.
  - Cardinalidades:
    - l.948-950 pasan a `comunidad_id`, `provincia_id` y `municipio_id`;
    - l.964, a `municipio_id`;
    - l.973 dice que Comunidad, Provincia y Municipio tienen `id` como primary key y su `codigo` INE como clave única.
- **[Arquitectura del backend](/agents_wiki/backend/architecture.md):** l.86 (`municipioCodigo` → `municipioId`) y l.94 (`PedidoSummary` guarda `municipioId`).
- **[Decisiones del backend](/agents_wiki/backend/ADR.md):**
  - En el contexto de ADR-21, quitar «y el de un municipio empieza por el de su provincia».
  - Añadir ADR-24 (texto abajo).
  - Añadir «las claves» a la description y a su línea en `index.md`.
- **[Decisiones del dominio](/agents_wiki/domain/ADR.md):** añadir ADR-05 (texto abajo), y actualizar la description («Las 4 decisiones» → «Las 5 decisiones», más el código de los territorios) y su línea en `index.md`.

**ADR propuestos:**

> ## ADR-24 · Las tablas tienen un id autoincremental como primary key y el código como clave única
>
> **Contexto**: Los territorios usaban su código INE como primary key, y los hijos apuntaban a ese código. Cambiar un código obligaba a borrar la fila y volver a insertarla, y solo era posible sin hijos. Las direcciones de otros módulos también guardarían ese código.
> **Decisión**: Cada tabla tiene `id BIGINT AUTO_INCREMENT` como primary key, `Long` con `GenerationType.IDENTITY` en la entity, y su código de negocio es una clave `UNIQUE` aparte. Las foreign keys, y las claves que guardan otros módulos, apuntan al id. Las rutas de la API y la API pública de un módulo identifican un recurso por su id, según [Persistencia](persistence.md#claves-y-relaciones).
> **Alternativas descartadas**: El código como primary key, porque un cambio de código rompe las relaciones. Mantener el código en las rutas, porque la URL de un recurso cambiaría al editarlo. `INT`, porque cada módulo podría acabar con un tipo distinto. Un value object para el id, porque no tiene reglas.
> **Consecuencias**: El código se edita como cualquier otro campo, con la comprobación de que no se repite. Las respuestas llevan `id` y el id del padre. Cambiar `V1__territorios.sql` obligó a recrear la base de datos.

> ## ADR-05 · El código de un territorio se puede cambiar, y al crearlo se puede generar
>
> **Contexto**: El enunciado identifica cada comunidad, provincia y municipio por su código INE, y no permite cambiarlo al editar. La fábrica quiere corregir un código sin perder la relación de un territorio con su padre y sus hijos, y dar de alta un territorio sin buscar un código libre.
> **Decisión**: Un territorio se identifica por sí mismo, no por su código. El código es único y se puede cambiar al editar, tenga hijos o no. Al crear es opcional: sin código, recibe el siguiente al último, y un municipio, el siguiente entre los que empiezan por el código de su provincia. Las reglas están en [Territorios](territorios.md).
> **Alternativas descartadas**: Un código que no cambia, porque no se podría corregir. Cambiarlo solo sin hijos, porque casi todos los territorios tienen hijos. Exigir que el código de un municipio empiece por el de su provincia, porque un cambio de código de la provincia lo rompería. Generar el siguiente de toda la tabla para los municipios, porque se perdería el prefijo de la provincia. Buscar el primer hueco libre cuando se acaban los códigos, porque ya no sería el siguiente al último.
> **Consecuencias**: El código de un municipio puede no empezar por el de su provincia. Cuando no queda un código siguiente con el formato, el alta se rechaza y hay que indicar uno libre.

## Discrepancias con los planes anteriores

- **[roadmap.md](/agents_plans/roadmap.md), l.65:** dice que los códigos del INE son la clave, que la aplicación no los genera y que no se cambian al editar. Aquí la clave es el id, y el código se genera y se cambia. El roadmap no se edita.
- **[diseno.md](../20261213-223901-6-territorios-backend/diseno.md) del issue 6:**
  - recoge la regla del profesor «el municipio se identifica siempre por su código», y descarta los «códigos generados por la aplicación»: esta spec lo cambia por decisión del usuario, y conviene confirmarlo con el profesor;
  - las rutas `{codigo}`, los campos `comunidadCodigo` y `provinciaCodigo`, la primary key por código, la regla del prefijo del municipio y la de no cambiar un código con hijos ya no valen.
  - El código ya se había apartado de ese diseño al permitir cambiar el código y la provincia de un municipio.
- **Planes de Fernando** (`agents_plans/20261210-182405-4-territorios-frontend/`): las rutas pasan a `{id}`, y los campos, a `comunidadId` y `provinciaId`, y `codigo` es opcional en el alta. Según el roadmap, un cambio de contrato a mitad de sprint se avisa y pasa por un PR que revisa el otro. Sus planes no se tocan.

## Descartado

- **Una migración `V2` que transforme las tablas:** el usuario prefiere reescribir `V1` y recrear la base de datos, porque no hay datos que conservar.
- **El código siempre generado, sin poder mandarlo en el alta:** el usuario prefiere que sea opcional.
- **Generar el código del municipio como máximo de toda la tabla + 1:** se perdería el prefijo de la provincia.
- **Calcular el máximo del municipio por `provincia_id` en lugar de por prefijo:** podría colisionar con un municipio de otra provincia que tenga ese prefijo.
- **Mantener la regla del prefijo al crear o editar un municipio:** un cambio de código de la provincia la rompería.
- **Buscar el primer hueco libre cuando se acaba el formato:** ya no sería el siguiente al último, y la consulta es más compleja.
- **El código en las rutas:** la URL cambiaría al editar el código, y mezclaría códigos en las rutas con ids en los bodies.
- **El código del padre en las respuestas:** exige leer el padre en cada respuesta.
- **`TerritoriosModule` por id y por código, o solo por código:** más API que mantener, o direcciones que se rompen al cambiar un código.
- **`INT` o un value object para el id.**
- **`@ManyToOne` entre las entities:** se mantiene la regla actual de guardar el id del padre como un campo.

## Fuera de alcance

- Los tests unitarios, de arquitectura y de API: issue 5.
- Las pantallas del frontend y avisar a Fernando del cambio de contrato.
- Los módulos que guardarán `municipio_id` (`usuarios` y `ventas`): sus sprints.
- La regla de no borrar un municipio que usa una dirección: llega con esos módulos.
- Editar el roadmap, `diseno.md` o los planes de Fernando.
- El despliegue: sprint 2.
