---
description: Diseño del backend de territorios — contrato territorios.yaml con 17 operaciones, paginación con la forma de PagedModel, value objects del dominio, tablas y carga del INE en V1__territorios.sql, errores 400/404/409 y openapi-generator 7.28.0 para Spring Boot 4.
sources:
  - resource: /agents_plans/roadmap.md
---

# Diseño del backend de territorios

Cómo se construye el módulo `territorios` del backend: el CRUD de comunidades, provincias y municipios del INE, con su contrato OpenAPI, su migración con los datos y su código por capas. Es el issue 2 del sprint 1 del roadmap (issue #6 de GitHub, rama `territorios-backend-6`).

## Intención

El sprint 1 tiene que acabar con un módulo de punta a punta: el CRUD de territorios funcionando desde la SPA, en local ([roadmap](/agents_plans/roadmap.md), sprint 1). El backend base (issue 1) ya arranca contra MariaDB. Sin embargo, no tiene ningún módulo de negocio, ninguna tabla, ningún contrato ni el generador de OpenAPI.

Este módulo es el primero, así que fija cómo se harán los demás:
- el primer contrato `<modulo>.yaml` y la configuración del generador para Spring Boot 4;
- la primera migración;
- la primera entity, el primer repository y el primer use case;
- el primer listado paginado;
- los primeros value objects.

Fernando (issue 4) programa las pantallas contra este contrato, así que el contrato va primero y se publica en la rama antes que el código. `usuarios` (sprint 2) usará los municipios en las direcciones.

Al acabar, en local:
- `mvn package` pasa;
- la aplicación arranca contra MariaDB con las 19 comunidades, las 52 provincias y los 8.132 municipios cargados;
- las 17 operaciones del contrato responden como dice este diseño.

## Contexto

- **Código actual** ([backend](/backend)):
  - [pom.xml](/backend/pom.xml) tiene Spring Boot 4.2.0, Modulith 2.2.0, MapStruct 1.6.3, validation, data-jpa, Flyway con `flyway-mysql` y MariaDB. No tiene `openapi-generator-maven-plugin`, `jackson-databind-nullable`, springdoc ni `swagger-annotations`.
  - [application.yml](/backend/src/main/resources/application.yml) tiene `ddl-auto: validate`, `open-in-view: false` y ningún `server.*`.
  - `db/migration` solo tiene `.gitkeep`, y no existe `resources/openapi`.
- **`shared`:**
  - `BusinessException`, `NotFoundException` y `MapStructConfig`.
  - [GlobalExceptionHandler](/backend/src/main/java/com/woodam/factory/shared/handler/GlobalExceptionHandler.java) responde 400 con `errores` (solo para `MethodArgumentNotValidException`), 404, 409 con `BusinessException` y 500 genérico. Extiende `ResponseEntityExceptionHandler`.
  - Nada traduce `DataIntegrityViolationException`, así que hoy acabaría en un 500.
- **No hay tests** en `backend/src/test`. Los de arquitectura están en el commit `29c21c0` y vuelven en el issue 5. Reglas que este módulo tiene que cumplir:
  - `LayerArchitectureTest`, l.50-56: el controller no usa `internal.domain.model` salvo los enums.
  - `LayerArchitectureTest`, l.82-89: el dominio no usa `org.springframework.data`.
  - `ConventionArchitectureTest`: entities en `persistence.entity`; sin setters en los modelos; los `*Dto` en paquetes `dto` y los públicos como records; en la raíz, solo `XxxModule`; `@Mapper` con `MapStructConfig`; el advice en `handler` y con `@Order`; `@Transactional` solo en `usecase.impl`.
- **Wiki:**
  - [Arquitectura](/agents_wiki/backend/architecture.md), [Persistencia](/agents_wiki/backend/persistence.md), [Monolito modular](/agents_wiki/backend/modular-monolith.md) (árbol de `territorios` en l.98-160, contratos en l.49-53) y [Plantilla de un módulo](/agents_wiki/backend/module-structure.md).
  - [Territorios](/agents_wiki/domain/territorios.md) y [Decisiones del backend](/agents_wiki/backend/ADR.md): ADR-11 (handler por módulo), ADR-12 (DTOs por capa), ADR-13 (modelos ricos; `territorios` tiene modelos finos).
- **Datos del INE:** página [Provincias y municipios](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:provincias-municipios), con datos a 1 de enero de 2026.
  - `comunidades.csv`: `codigo,nombre`, 19 filas. Se descarga del bloque de código 0 de la página (`doku.php?do=export_code&id=…&codeblock=0`).
  - `provincias.csv`: `codigo,nombre,codigo_comunidad`, 52 filas. Bloque de código 1 (`codeblock=1`).
  - `municipios.csv`, dentro de `municipios.zip` (`lib/exe/fetch.php?media=clase:daw:daw-proyecto:aplicaciones:municipios.zip`): `codigo,nombre,codigo_provincia`, 8.132 filas.
  - Los 3 ficheros están en UTF-8, sin BOM y con LF. Los nombres con coma van entre comillas (`"Balears, Illes"`), y 91 municipios llevan apóstrofo (`Atzúbia, l'`).
  - El nombre más largo tiene 47 caracteres. Ceuta (51001) y Melilla (52001) tienen 1 municipio cada una.
  - Reglas del profesor:
    - las tablas no se rellenan a mano;
    - el municipio se identifica siempre por su código;
    - al editar, el código no cambia, y la provincia de un municipio tampoco;
    - al editar una provincia se puede cambiar su comunidad.
- **Frontend:** los planes de Fernando, en `agents_plans/20261210-182405-4-territorios-frontend/` de la rama `origin/pantallas-territorios-5`, usan un contrato provisional:
  - las rutas de comunidades y provincias de este diseño;
  - los campos `codigo`, `nombre` y `codigoComunidad`;
  - errores como `ProblemDetail`, mostrando su `detail`;
  - un 409 para un código repetido.

  Al editar, su formulario usa `getRawValue()`, así que el cuerpo del `PUT` también lleva `codigo`.
- **openapi-generator:**
  - 7.28.0 es la última versión, del 26-11-2026, y su `SpringCodegen` ya tiene `useSpringBoot4` y `useJackson3`.
  - `useJackson3` no se activa sola con `useSpringBoot4`: hay que ponerla.
  - Por defecto activa `openApiNullable=true` (necesita `jackson-databind-nullable`), `documentationProvider=springdoc` y `annotationLibrary=swagger2`. Por eso se apagan.

## Diseño

### Nombres

- La entidad se llama **`Comunidad`** en el código y en la base de datos: tabla `comunidad`, `ComunidadEntity`, `ComunidadUseCase`… En las pantallas y en el glosario sigue siendo «comunidad autónoma».
- El código del padre se llama `comunidadCodigo` y `provinciaCodigo` en **todas** las capas, también en el JSON. Así no hace falta ningún `@Mapping`.
- Value objects: `ComunidadCodigo`, `ProvinciaCodigo`, `MunicipioCodigo` y `TerritorioNombre`. Primero va la entidad, como en `municipioCodigo`.

### Contrato `territorios.yaml`

Está en `backend/src/main/resources/openapi/territorios.yaml`, con OpenAPI 3.0.3. Cada ruta empieza por `/api`, y no hay `context-path`. Los listados se ordenan por código. Cada listado anidado va en la interfaz de lo que devuelve.

| Tag (interfaz) | Operación (`operationId`) | Ruta | Respuestas |
|---|---|---|---|
| Comunidades | `listarComunidades` | `GET /api/comunidades` | 200 `ComunidadResponse[]` |
| Comunidades | `verComunidad` | `GET /api/comunidades/{codigo}` | 200, 400, 404 |
| Comunidades | `crearComunidad` | `POST /api/comunidades` con `NewComunidadRequest` | 201 `ComunidadResponse`, 400, 409 |
| Comunidades | `actualizarComunidad` | `PUT /api/comunidades/{codigo}` con `UpdateComunidadRequest` | 200 `ComunidadResponse`, 400, 404 |
| Comunidades | `borrarComunidad` | `DELETE /api/comunidades/{codigo}` | 204, 400, 404, 409 |
| Provincias | `listarProvincias` | `GET /api/provincias` | 200 `ProvinciaResponse[]` |
| Provincias | `listarProvinciasDeComunidad` | `GET /api/comunidades/{codigo}/provincias` | 200 `ProvinciaResponse[]`, 400, 404 |
| Provincias | `verProvincia` | `GET /api/provincias/{codigo}` | 200, 400, 404 |
| Provincias | `crearProvincia` | `POST /api/provincias` con `NewProvinciaRequest` | 201, 400, 404 (comunidad), 409 |
| Provincias | `actualizarProvincia` | `PUT /api/provincias/{codigo}` con `UpdateProvinciaRequest` | 200, 400, 404 (provincia o comunidad) |
| Provincias | `borrarProvincia` | `DELETE /api/provincias/{codigo}` | 204, 400, 404, 409 |
| Municipios | `listarMunicipios` | `GET /api/municipios?page&size` | 200 `MunicipioPaginaResponse`, 400 |
| Municipios | `listarMunicipiosDeProvincia` | `GET /api/provincias/{codigo}/municipios?page&size` | 200 `MunicipioPaginaResponse`, 400, 404 |
| Municipios | `verMunicipio` | `GET /api/municipios/{codigo}` | 200, 400, 404 |
| Municipios | `crearMunicipio` | `POST /api/municipios` con `NewMunicipioRequest` | 201, 400, 404 (provincia), 409 |
| Municipios | `actualizarMunicipio` | `PUT /api/municipios/{codigo}` con `UpdateMunicipioRequest` | 200, 400, 404 |
| Municipios | `borrarMunicipio` | `DELETE /api/municipios/{codigo}` | 204, 400, 404 |

**Schemas:**

| Schema | Campos (todos texto salvo los de página) |
|---|---|
| `NewComunidadRequest` | `codigo` (`^\d{2}$`), `nombre` |
| `UpdateComunidadRequest` | `nombre` |
| `NewProvinciaRequest` | `codigo` (`^\d{2}$`), `nombre`, `comunidadCodigo` (`^\d{2}$`) |
| `UpdateProvinciaRequest` | `nombre`, `comunidadCodigo` (`^\d{2}$`) |
| `NewMunicipioRequest` | `codigo` (`^\d{5}$`), `nombre`, `provinciaCodigo` (`^\d{2}$`) |
| `UpdateMunicipioRequest` | `nombre` |
| `ComunidadResponse` | `codigo`, `nombre` |
| `ProvinciaResponse` | `codigo`, `nombre`, `comunidadCodigo` |
| `MunicipioResponse` | `codigo`, `nombre`, `provinciaCodigo` |
| `MunicipioPaginaResponse` | `content` (`MunicipioResponse[]`), `page` (`PaginaMetadataResponse`) |
| `PaginaMetadataResponse` | `size`, `number`, `totalElements` (int64), `totalPages` |
| `ProblemaResponse` | `type`, `title`, `status`, `detail`, `instance`, `errores` (`[{campo, mensaje}]`) |

- **Campos y parámetros:**
  - Todos los campos de los requests son obligatorios (`required`).
  - `nombre`: `minLength: 1`, `maxLength: 100` y `pattern: '^.*\S.*$'` (no puede ser solo espacios).
  - Cada `{codigo}` de la ruta tiene su `pattern`: `^\d{2}$` en comunidad y provincia, y `^\d{5}$` en municipio.
  - `page`: `integer`, `default: 0`, `minimum: 0`. `size`: `integer`, `default: 20`, `minimum: 1`, `maximum: 100`.
- **Respuestas:**
  - Las de error usan `application/problem+json` con `ProblemaResponse`. Esa clase generada no la usa el código: el backend responde con `ProblemDetail`, que da el mismo JSON.
  - `MunicipioPaginaResponse` tiene la misma forma JSON que el `PagedModel` de Spring Data: `{content, page: {size, number, totalElements, totalPages}}` (ADR-22).
- **Campos de más:** se ignoran. Se confía en el valor por defecto de Jackson 3, que no falla con propiedades desconocidas, así que el `codigo` que mande Fernando en un `PUT` no se usa. Se verifica con `curl` en la comprobación final; solo si falla se configura `FAIL_ON_UNKNOWN_PROPERTIES=false`.

### Generador

Una `execution` de `openapi-generator-maven-plugin` **7.28.0** en el `pom.xml`, sin dependencias nuevas:

- `inputSpec`: `${project.basedir}/src/main/resources/openapi/territorios.yaml`.
- `generatorName`: `spring`. La salida va a `target/generated-sources`, que el plugin añade a la compilación.
- `apiPackage`: `com.woodam.factory.territorios.internal.controller.api`.
- `modelPackage`: `com.woodam.factory.territorios.internal.controller.dto`.
- `configOptions`:
  - `interfaceOnly=true`, `skipDefaultInterface=true`, `useTags=true` (salen `ComunidadesApi`, `ProvinciasApi` y `MunicipiosApi`);
  - `useBeanValidation=true`, `useResponseEntity=true`;
  - `useSpringBoot4=true`, `useJackson3=true`;
  - `openApiNullable=false`, `documentationProvider=none`, `annotationLibrary=none`.

La primera tarea de código comprueba con `mvn compile` que lo generado compila.

### Paquetes y clases

Siguen la [plantilla](/agents_wiki/backend/module-structure.md), dentro de `com.woodam.factory.territorios`:

- **Raíz:**
  - `package-info.java`, con `@ApplicationModule(allowedDependencies = "shared")`;
  - `TerritoriosModule`, una interfaz **vacía**, sin métodos. Su primer método se añade en el sprint 2;
  - `dto/package-info.java` con `@NamedInterface("dto")`, y `dto/MunicipioDto`, un record `(String codigo, String nombre, String provinciaCodigo)`.
  - No se crean `TerritoriosModuleImpl` ni `MunicipioDtoMapper`.
- **`internal.controller`:**
  - `ComunidadController implements ComunidadesApi`, `ProvinciaController implements ProvinciasApi` (incluye `GET /api/comunidades/{codigo}/provincias`) y `MunicipioController implements MunicipiosApi` (incluye `GET /api/provincias/{codigo}/municipios`). Solo llaman a su use case.
  - `POST` responde 201 con el recurso; `PUT`, 200 con el recurso; `DELETE`, 204.
  - `mapper/`: `ComunidadApiMapper`, `ProvinciaApiMapper` y `MunicipioApiMapper`. Convierten los requests generados a `NuevoXxxDto` y `ActualizarXxxDto`, y las views a responses. Solo usan `String`.
  - `handler/TerritoriosExceptionHandler`.
- **`internal.application.usecase`** (con `@Transactional` en las `Impl`):
  - `ComunidadUseCase`: `listar()`, `ver(codigo)`, `crear(NuevaComunidadDto)`, `actualizar(codigo, ActualizarComunidadDto)` y `borrar(codigo)`.
  - `ProvinciaUseCase`: los mismos, más `listarDeComunidad(comunidadCodigo)`.
  - `MunicipioUseCase`: `listar(int page, int size)` y `listarDeProvincia(provinciaCodigo, int page, int size)`, que devuelven `MunicipioPaginaView`, más `ver`, `crear`, `actualizar` y `borrar`.
  - Reciben el `{codigo}` como `String`, lo envuelven en su value object y devuelven views.
- **`internal.domain.model`:**
  - Los modelos `Comunidad`, `Provincia` y `Municipio`, con `crear(...)` y `reconstruir(...)` y sin setters. `Comunidad` y `Municipio` tienen `renombrar(TerritorioNombre)`; `Provincia` tiene `actualizar(TerritorioNombre, ComunidadCodigo)`.
  - `Municipio.crear(MunicipioCodigo, TerritorioNombre, ProvinciaCodigo)` comprueba que `codigo.provincia()` sea esa provincia y, si no, lanza `BusinessException`.
  - Los records de value object:
    - `ComunidadCodigo` y `ProvinciaCodigo`: 2 dígitos;
    - `MunicipioCodigo`: 5 dígitos, con `provincia()`, que devuelve el `ProvinciaCodigo` de sus 2 primeras cifras;
    - `TerritorioNombre`: no vacío, sin ser solo espacios, de 1 a 100 caracteres.

    Comprueban en su constructor y lanzan `BusinessException`.
- **`internal.domain.dto`** (todo con `String`):
  - `NuevaComunidadDto`, `NuevaProvinciaDto` y `NuevoMunicipioDto`;
  - `ActualizarComunidadDto` (`nombre`), `ActualizarProvinciaDto` (`nombre`, `comunidadCodigo`) y `ActualizarMunicipioDto` (`nombre`);
  - las views `ComunidadView`, `ProvinciaView` y `MunicipioView`;
  - `MunicipioPaginaView(List<MunicipioView> contenido, int numero, int tamano, long totalElementos, int totalPaginas)`.
- **`internal.domain.mapper`:** `ComunidadDomainMapper`, `ProvinciaDomainMapper` y `MunicipioDomainMapper`.
  - Van del `NuevoXxxDto` al modelo con `@ObjectFactory` y `crear(...)`, y del modelo a la view.
  - Convierten `String` ↔ value object con métodos `default`.
- **`internal.domain.repository`**, con value objects en las firmas:
  - `ComunidadRepository`: `listar()`, `buscar(ComunidadCodigo)`, `existe(ComunidadCodigo)`, `guardar(Comunidad)` y `borrar(ComunidadCodigo)`.
  - `ProvinciaRepository`: lo mismo, más `listarDeComunidad(ComunidadCodigo)` y `existeEnComunidad(ComunidadCodigo)`.
  - `MunicipioRepository`: lo mismo, con `listar(int page, int size)` y `listarDeProvincia(ProvinciaCodigo, int page, int size)`, que devuelven `MunicipioPaginaView`, y `existeEnProvincia(ProvinciaCodigo)`.
- **`internal.persistence`:**
  - `entity/`: `ComunidadEntity`, `ProvinciaEntity` y `MunicipioEntity`, con `@Id String codigo`. El código del padre es un `String` (`comunidadCodigo`, `provinciaCodigo`), sin `@ManyToOne`.
  - `repository/dao/`: `ComunidadDaoJpa`, `ProvinciaDaoJpa` y `MunicipioDaoJpa`, interfaces de Spring Data con los métodos derivados que hagan falta, como `findByComunidadCodigoOrderByCodigo`, `existsByComunidadCodigo` y `findByProvinciaCodigo(String, Pageable)`.
  - `repository/impl/`: `ComunidadRepositoryImpl`, `ProvinciaRepositoryImpl` y `MunicipioRepositoryImpl`. Para guardar lo que ya existe, cargan la entity y la actualizan con `@MappingTarget`.
  - `MunicipioRepositoryImpl` crea el `PageRequest.of(page, size, Sort.by("codigo"))` y convierte el `Page` en `MunicipioPaginaView`.
  - `mapper/`: `ComunidadEntityMapper`, `ProvinciaEntityMapper` y `MunicipioEntityMapper`. Van de entity a modelo con `reconstruir(...)` en un `@ObjectFactory`, y convierten value object ↔ `String`.

### Reglas de cada operación

- **Crear:**
  - si el código ya existe (`existe`), `BusinessException` → 409;
  - si el padre no existe, `NotFoundException` → 404;
  - el municipio, además, comprueba el prefijo de su provincia → 409.
- **Actualizar:**
  - si no existe, 404;
  - la provincia puede cambiar de comunidad; si la comunidad nueva no existe, 404;
  - el municipio solo cambia el nombre;
  - el código nunca cambia.
- **Borrar:**
  - si no existe, 404;
  - una comunidad con provincias o una provincia con municipios, `BusinessException` → 409;
  - el municipio no comprueba nada más, porque aún no hay direcciones.
- **Listados anidados** de un padre que no existe: 404.

### Errores

| Caso | Estado | `title` | `detail` |
|---|---|---|---|
| Cuerpo inválido (`MethodArgumentNotValidException`) | 400 | «Datos no válidos» | Ya existe; `errores` con el mensaje por defecto de Bean Validation |
| Ruta o query inválida (`HandlerMethodValidationException`) | 400 | «Datos no válidos» | **Nuevo** en `GlobalExceptionHandler`: `errores` `{campo: nombre del parámetro, mensaje}`, mismo formato |
| Ruta o query inválida validada por proxy (`ConstraintViolationException`) | 400 | «Datos no válidos» | **Nuevo** en `GlobalExceptionHandler`, desde el principio: `errores` `{campo: nombre del parámetro, mensaje}`, mismo formato. Cubre el caso de que el `@Validated` de las interfaces generadas valide con un proxy |
| No existe | 404 | «No encontrado» | «No existe la comunidad 99», «No existe la provincia 99», «No existe el municipio 99999» |
| Código repetido | 409 | «Operación no permitida» | «Ya existe la comunidad 10», «Ya existe la provincia 46», «Ya existe el municipio 46250» |
| Tiene hijos | 409 | «Operación no permitida» | «La comunidad tiene provincias», «La provincia tiene municipios» |
| Prefijo del municipio | 409 | «Operación no permitida» | «El código del municipio tiene que empezar por el de su provincia» |
| Value object inválido (si algo pasa la validación del contrato) | 409 | «Operación no permitida» | «El código de la comunidad tiene que tener 2 dígitos», «El código de la provincia tiene que tener 2 dígitos», «El código del municipio tiene que tener 5 dígitos», «El nombre es obligatorio y tiene como máximo 100 caracteres» |
| `DataIntegrityViolationException` (red de seguridad) | 409 | «Operación no permitida» | «No se puede completar la operación porque hay datos relacionados» |

- `TerritoriosExceptionHandler`: `@RestControllerAdvice(basePackages = "com.woodam.factory.territorios")` con `@Order(Ordered.HIGHEST_PRECEDENCE)`. Solo trata `DataIntegrityViolationException`. El resto lo trata el global.
- `GlobalExceptionHandler`:
  - sobrescribe `handleHandlerMethodValidation` de `ResponseEntityExceptionHandler` y construye los `errores` a partir de los resultados de validación de cada parámetro;
  - añade un `@ExceptionHandler(ConstraintViolationException.class)` con el mismo 400, en el que el `campo` es el último nodo de la ruta de la violación (el nombre del parámetro).

### Migración `V1__territorios.sql`

- **Cabecera:** un comentario con la URL de la página del INE del profesor y la fecha de los datos (1 de enero de 2026).
- **Tablas**, cada una con `DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`:
  - `comunidad`: `codigo VARCHAR(2) NOT NULL PRIMARY KEY` y `nombre VARCHAR(100) NOT NULL`.
  - `provincia`: `codigo VARCHAR(2) PK`, `nombre VARCHAR(100) NOT NULL` y `comunidad_codigo VARCHAR(2) NOT NULL`, con `FOREIGN KEY (comunidad_codigo) REFERENCES comunidad(codigo) ON DELETE RESTRICT`.
  - `municipio`: `codigo VARCHAR(5) PK`, `nombre VARCHAR(100) NOT NULL` y `provincia_codigo VARCHAR(2) NOT NULL`, con `FOREIGN KEY (provincia_codigo) REFERENCES provincia(codigo) ON DELETE RESTRICT`.
  - Sin `CHECK`.
- **Datos:**
  - un `INSERT` de varias filas para las 19 comunidades;
  - otro para las 52 provincias;
  - uno **por provincia** para sus municipios: 52 `INSERT`, en orden de código.
  - Los apóstrofos se escriben como `''`.
- **Cómo se genera:** un script Python de un solo uso, que no se guarda en el repositorio. Lee los 3 CSV con el módulo `csv` y escribe el fichero entero. Los CSV tampoco se guardan.

### Comprobación final

Sin tests: son del issue 5.

1. `mvn package` en verde.
2. MariaDB con el `docker run` del plan del backend base.
3. `SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run` arranca. Flyway aplica `V1`, y Hibernate valida las 3 tablas.
4. Con `curl`:
   - `GET /api/comunidades` devuelve 19 comunidades;
   - `GET /api/comunidades/10/provincias` devuelve 3 provincias;
   - `GET /api/provincias/46/municipios?size=5` devuelve la forma de `PagedModel`;
   - `GET /api/municipios/46250` devuelve València;
   - el alta, la edición y el borrado de una comunidad, una provincia y un municipio de prueba funcionan;
   - código repetido → 409, prefijo incorrecto → 409, borrar la comunidad 10 → 409, padre inexistente → 404, `size=101` → 400 y `/api/comunidades/abc` → 400, con `errores` en español;
   - un `PUT` con `codigo` en el cuerpo lo ignora. Si no lo ignora, se configura `FAIL_ON_UNKNOWN_PROPERTIES=false`.

## Decisiones

Todas las ha tomado el usuario.

- **Documentos:** `diseno.md` y después `tareas.md`, sin especificación. El plan parte del roadmap.
- **Endpoints:**
  - los de Fernando, más `GET /api/provincias/{codigo}`, `GET /api/provincias/{codigo}/municipios`, `GET /api/provincias` y el CRUD de `/api/municipios`;
  - `/api` va escrito en cada ruta, sin `context-path`;
  - cada listado anidado va en la interfaz y el controller de lo que devuelve.
- **Paginación:**
  - solo en los 2 listados de municipios, con la forma JSON de `PagedModel` en schemas propios;
  - `page` 0 por defecto; `size` 20 por defecto y máximo 100;
  - `page` y `size` llegan como `int` al use case, y el `PageRequest` solo existe en persistencia, porque el dominio no puede usar Spring Data;
  - sin filtros;
  - orden por código.

  **Candidata a ADR**, confirmada como regla para todos los listados paginados (ADR-22 de [las decisiones del backend](/agents_wiki/backend/ADR.md)).
- **Edición:**
  - un request sin `codigo`, porque el código va en la ruta;
  - la provincia cambia el nombre y la comunidad;
  - el municipio solo cambia el nombre;
  - los campos desconocidos se ignoran con el valor por defecto de Jackson 3.
- **Validación:**
  - Bean Validation en el contrato (cuerpo, ruta y query) → 400;
  - en el dominio, value objects → 409;
  - código repetido o padre con hijos → 409, comprobado en el use case;
  - padre inexistente → 404;
  - la foreign key `RESTRICT` queda como red, con `TerritoriosExceptionHandler` → 409.
- **400 de la ruta y de la query:** `GlobalExceptionHandler` trata `HandlerMethodValidationException` y `ConstraintViolationException` con el mismo formato que el del cuerpo.
- **Textos:** los de la tabla de errores. En `errores` se usan los mensajes por defecto de Bean Validation.
- **Value objects:**
  - `ComunidadCodigo`, `ProvinciaCodigo`, `MunicipioCodigo` (con `provincia()`) y `TerritorioNombre`, records en `domain.model`;
  - **solo** en los modelos, los repositories del dominio y los use cases;
  - `domain.dto`, el controller, la persistencia y `MunicipioDto` siguen con `String`;
  - los `DomainMapper` y `EntityMapper` hacen la conversión;
  - `LayerArchitectureTest` no se toca.

  **Candidata a ADR** (ADR-21 de [las decisiones del backend](/agents_wiki/backend/ADR.md)).
- **Nombres:**
  - la entidad es `Comunidad`;
  - el código del padre es `comunidadCodigo` o `provinciaCodigo` en todas las capas;
  - los schemas son `New…Request`, `Update…Request` y `…Response`;
  - en el dominio, `NuevoXxxDto`, `ActualizarXxxDto` y `XxxView`;
  - los `operationId` y los métodos de los use cases, repositories y modelos, como aparecen en este diseño.
- **Controllers:** 3 controllers y 3 `ApiMapper`, uno por recurso.
- **Generador:** 7.28.0 con las opciones de «Generador», `apiPackage` en `internal.controller.api` y sin dependencias nuevas.
- **Base de datos:**
  - `V1__territorios.sql`;
  - `VARCHAR(2)`, `VARCHAR(5)` y `VARCHAR(100)`, sin `CHECK`;
  - tablas `comunidad`, `provincia` y `municipio`, con foreign keys `RESTRICT`;
  - `DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci` en cada tabla;
  - entities sin `@ManyToOne`.
- **Datos del INE:** `INSERT` de varias filas (1 para las comunidades, 1 para las provincias y 1 por provincia para los municipios), generados con un script Python de un solo uso. Ni el script ni los CSV se guardan.
- **`TerritoriosModule`:** una interfaz vacía y `MunicipioDto`. El método y la implementación se añaden en el sprint 2.
- **Tests:** ninguno en este issue; todos en el issue 5.
- **Entrega del contrato:** sin PR propio. La primera tarea escribe `territorios.yaml` y hace push de la rama para que lo lea Fernando.

## Documentación

Al aplicar el plan, con el skill `k-wiki`:

- **[Arquitectura del backend](/agents_wiki/backend/architecture.md):**
  - «Carpetas»: el código ya tiene `territorios`, `resources/openapi/territorios.yaml` y `db/migration/V1__territorios.sql`.
  - «Paquetes de un módulo»: las interfaces generadas van en `internal.controller.api`, y los DTOs generados, en `internal.controller.dto`.
  - «Modelos y use cases»: el convenio de los value objects (ADR-21).
  - «Errores»: las filas nuevas de `HandlerMethodValidationException` y `ConstraintViolationException` (400 «Datos no válidos» con `errores` por parámetro). Ya no es cierto que las excepciones 4xx de Spring lleven siempre los textos en inglés de Spring.
- **[Monolito modular](/agents_wiki/backend/modular-monolith.md):**
  - l.51-53: `apiPackage` en `internal.controller.api`, más las opciones del generador para Boot 4 (`useSpringBoot4`, `useJackson3`, `openApiNullable=false`, `documentationProvider=none` y `annotationLibrary=none`).
  - l.98-160: el árbol de `territorios` con `Comunidad`, los 3 controllers, los 3 `ApiMapper`, la carpeta `api`, los value objects, los `ActualizarXxxDto` y `MunicipioPaginaView`.
  - l.164: `V1__territorios.sql`.
  - l.869: `Comunidad` y `comunidad_codigo`.
  - l.894: `Comunidad`.
- **[Persistencia](/agents_wiki/backend/persistence.md):**
  - quitar la frase de que el código no tiene entities ni migraciones;
  - l.23 (`V1__shared.sql` como primera migración) y l.31 (`V2__territorios.sql` → `V1__territorios.sql`);
  - las tablas usan `utf8mb4` con `utf8mb4_unicode_ci`;
  - el listado paginado: `PageRequest` en `RepositoryImpl` y una view de página en el dominio.
- **[Tecnología del backend](/agents_wiki/backend/technology.md):** el pom ya tiene `openapi-generator-maven-plugin` 7.28.0. Hay que quitarlo de la lista de lo que falta.
- **[Territorios](/agents_wiki/domain/territorios.md):**
  - al editar, una provincia puede cambiar de comunidad;
  - un municipio no cambia de provincia;
  - el código de un municipio empieza por el de su provincia.
- **[Decisiones del backend](/agents_wiki/backend/ADR.md):** ADR-21 y ADR-22 (texto abajo). Si cambia su description, también su línea en `index.md`.
- **Roadmap** (no es del wiki, pero queda dicho): l.62 nombra `ComunidadAutonoma`, y el issue 2 dice «un `INSERT` por fila». Se deja como discrepancia; no hace falta editarlo.

**ADR propuestos:**

> ## ADR-21 · Los códigos y nombres del dominio son value objects solo dentro del dominio
>
> **Contexto**: Los códigos del INE tienen un formato fijo (2 o 5 dígitos), y el de un municipio empieza por el de su provincia. Bean Validation los comprueba en el contrato, pero el dominio también se usa sin pasar por el controller (`TerritoriosModule`), y el controller no puede usar `internal.domain.model` (ADR-12).
> **Decisión**: Los códigos y nombres con reglas son records de `domain.model` con el nombre de la entidad primero (`ComunidadCodigo`, `ProvinciaCodigo`, `MunicipioCodigo`, `TerritorioNombre`). Comprueban su formato en el constructor y lanzan `BusinessException`. Solo los usan los modelos, los repositories del dominio y los use cases. `domain.dto`, el controller, la persistencia y los DTOs públicos usan `String`, y los `DomainMapper` y `EntityMapper` hacen la conversión.
> **Alternativas descartadas**: Solo Bean Validation en el contrato, porque el dominio aceptaría códigos inválidos que no vinieran del controller. Value objects también en los DTOs de `domain.dto` y en las views, porque el controller dependería de `domain.model` y habría que abrir una excepción en la regla de capas.
> **Consecuencias**: Un modelo no puede tener un código o un nombre inválido. Los mappers del dominio y de persistencia tienen métodos de conversión. Un formato inválido que llegue al dominio da 409, no 400.

> ## ADR-22 · Los listados paginados tienen la forma JSON de PagedModel con schemas propios
>
> **Contexto**: Los municipios son 8.132 y hay que paginarlos. El controller devuelve los tipos generados desde OpenAPI, y el dominio no puede usar Spring Data.
> **Decisión**: Cada listado paginado declara en su contrato un `XxxPaginaResponse` con `content` y `page` (`PaginaMetadataResponse`: `size`, `number`, `totalElements`, `totalPages`), la forma JSON de `PagedModel`. El use case recibe `page` y `size` como `int`, el `RepositoryImpl` crea el `PageRequest` y devuelve una `XxxPaginaView` del dominio.
> **Alternativas descartadas**: Devolver `PagedModel` de Spring con `schemaMappings` y `x-spring-paginated`, porque el generador maneja mal los genéricos y `Pageable` llegaría a capas que no deben conocer Spring Data. Un formato de página con otra forma, porque la de `PagedModel` es la que conoce quien usa Spring.
> **Consecuencias**: El JSON coincide con el de Spring Data, y el dominio no depende de Spring Data. Cada listado paginado tiene su propia view y su propio response de página.

## Dudas pendientes

Nada.

## Discrepancias con los planes anteriores

- **[roadmap.md](/agents_plans/roadmap.md), issue 2:**
  - dice «un `INSERT` por fila», y aquí son `INSERT` de varias filas;
  - nombra `ComunidadAutonoma` (l.62), y aquí es `Comunidad`.

  El roadmap no se edita.
- **Planes de Fernando** (`agents_plans/20261210-182405-4-territorios-frontend/`, rama `origin/pantallas-territorios-5`):
  - `codigoComunidad` pasa a `comunidadCodigo`;
  - el `PUT` no debería mandar `codigo` (se ignora);
  - la lista de provincias de una comunidad que no existe da 404.

  Hay que avisarle. Sus planes no se tocan.
- **[Plan del backend base](/agents_plans/20261210-120110-2-backend-base/tareas.md):** `GlobalExceptionHandler` gana el 400 de `HandlerMethodValidationException` y de `ConstraintViolationException`, y `openapi-generator-maven-plugin` entra ahora, como ya decía su «Fuera de alcance».
- **Wiki:**
  - [modular-monolith.md](/agents_wiki/backend/modular-monolith.md): l.51 (`apiPackage` en `dto`), l.98-160 (`ComunidadAutonoma`, un solo controller y un solo mapper), l.164 (`V2__territorios.sql`), l.869 (`comunidad_autonoma_codigo`) y l.894;
  - [persistence.md](/agents_wiki/backend/persistence.md): l.23 y l.31.

  Se corrigen al aplicar, según «Documentación».
- **`planes.py nueva`** da `-0-` porque solo reconoce ramas `issue_<n>_...`. La carpeta lleva `-6-` por decisión del usuario.

## Descartado

- **Códigos numéricos o generados por la aplicación:** se pierden los ceros, y el roadmap y el profesor lo prohíben.
- **Rellenar las tablas a mano:** el profesor exige cargarlas en la migración.
- **Un contrato OpenAPI común:** va contra ADR-12.
- **Especificación antes del diseño:** el roadmap, el wiki y el profesor ya la dan.
- **PR propio para el contrato:** basta con hacer push de la rama.
- **`context-path: /api`:** el usuario prefiere `/api` en cada ruta.
- **Rutas anidadas para crear** (`POST /api/comunidades/{c}/provincias`): obligaría a cambiar el plan de Fernando.
- **Paginar las comunidades o las provincias:** son 19 y 52.
- **Filtros en `GET /api/municipios`:** no los pide nadie.
- **Devolver `PagedModel` directamente o `Pageable` hasta el use case:** los genéricos y las reglas de capas no lo permiten (ADR-22).
- **Comprobar los hijos solo con la foreign key, o solo en el use case:** se hacen las dos cosas.
- **Excepciones propias en `TerritoriosExceptionHandler`:** solo trata `DataIntegrityViolationException`.
- **Una excepción de validación nueva para el prefijo del municipio (400):** 409 con `BusinessException` es más simple.
- **Value objects en `domain.dto`, o una excepción en `LayerArchitectureTest`:** ADR-21.
- **Solo Bean Validation, sin validar en el dominio:** ADR-21.
- **Mensajes propios de Bean Validation en el contrato.**
- **Un solo controller y un solo `TerritorioApiMapper`,** como decía el wiki: se prefiere uno por recurso.
- **`ComunidadAutonoma` y `comunidad_autonoma_codigo`:** nombres más largos que no aportan nada.
- **`codigoComunidad` en el JSON con `@Mapping`:** un solo nombre en todas las capas.
- **`CHAR` y `CHECK` en las columnas.**
- **`@ManyToOne` entre las entities.**
- **Un `INSERT` por fila,** y guardar el script o los CSV en el repositorio.
- **Implementar `TerritoriosModule` ahora, o declarar ya su método:** se añade en el sprint 2.
- **Nombres del padre en las respuestas.**
- **`useSpringBoot3` con Jackson 2, `jackson-databind-nullable` y `swagger-annotations`:** choca con el Jackson 3 de Boot 4.
- **Configurar `FAIL_ON_UNKNOWN_PROPERTIES` de entrada:** se confía en el valor por defecto de Jackson 3.

## Fuera de alcance

- Todos los tests (unitarios, de arquitectura y de API), Error Prone y Pitest: issue 5.
- Seguridad y `@PreAuthorize`: sprint 2.
- Implementar `TerritoriosModule` y `MunicipioDtoMapper`: sprint 2.
- La regla de no borrar un municipio que usa una dirección: llega con `usuarios` y `ventas`.
- Las pantallas: issue 4, de Fernando.
- El despliegue: sprint 2.
- Editar el roadmap o los planes de Fernando.
- Adaptar `planes.py` a las ramas de `do-git`.
