---
description: Fase 2 — el envoltorio data/messages/pagination en el contrato, shared.response, las excepciones con code, los 2 handlers y los controllers, y el frontend que lo lee en api/, tabla, paginación, pantallas, mensajesDeError y hg-dialogo-edicion.
---

# Fase 2 · El envoltorio en backend y frontend

Al acabar esta fase:

- Toda respuesta del backend es `{ data, messages, pagination }`, según las decisiones 1 a 15 de [tareas.md](tareas.md).
- Los errores llevan `code`, el DELETE da 200 con su info y el 500 lleva una referencia.
- El frontend lee la forma nueva en todas partes y forma el texto de confirmación con `messages.info`.
- La aplicación funciona igual que al acabar la fase 1.

Las tareas del backend pueden dejarlo sin compilar entre medias: el contrato, el `pom.xml` y los controllers cambian juntos. La compilación se comprueba donde dice cada **Hecho**. Las del frontend, igual con `ng test`. `B` es `backend/src/main/java/com/hg/factory` y `F` es `frontend/src/app`. Nombres: los sustantivos del dominio en español, y los términos técnicos y los verbos en inglés. Comentarios mínimos.

## Backend

- [✅] **Contrato con el envoltorio:** en `backend/src/main/resources/openapi/territorios.yaml` (decisiones 1-5, 7 y 13):
  - **Esquemas comunes:**
    - `Messages`: `info` es un string, y `error`, un array de `ErrorMessage`.
    - `ErrorMessage`: `code` es obligatorio y es un `enum` con los `code` de la tabla de la decisión 7 (`VALIDATION`, `INVALID_DATA`, `NOT_FOUND`, `BUSINESS_RULE`, `DATA_CONFLICT`, `REQUEST_ERROR`, `INTERNAL_ERROR`, `COMUNIDAD_NOT_FOUND`, `PROVINCIA_NOT_FOUND`, `MUNICIPIO_NOT_FOUND`, `CODIGO_ALREADY_EXISTS`, `CODIGO_EXHAUSTED`, `TERRITORIO_HAS_CHILDREN`). `field` es opcional, y `description`, obligatorio.
    - `Pagination`: `number`, `size`, `totalElements` (int64) y `totalPages`, todos obligatorios.
  - **Un envoltorio por respuesta.** `data` es obligatorio y `nullable`, y `messages` y `pagination` son opcionales. Los nombres terminan en `ApiResponse`:
    - `ComunidadApiResponse` y `ComunidadListApiResponse`;
    - `ProvinciaApiResponse` y `ProvinciaListApiResponse`;
    - `MunicipioApiResponse` y `MunicipioPaginaApiResponse` (`data` es un array de `MunicipioResponse` y `pagination` es obligatorio);
    - `EmptyApiResponse` para los DELETE (`data` es `null` siempre);
    - `ErrorApiResponse` para los errores (`data` `null` y `messages.error`).
  - **Cada operación usa su envoltorio:**
    - los 3 DELETE pasan de `204` a `200` con `EmptyApiResponse`;
    - las respuestas comunes `400`, `404` y `409` pasan de `application/problem+json` a `application/json` con `ErrorApiResponse`;
    - se añade una respuesta común `500` con `ErrorApiResponse`, referenciada en cada operación;
    - el DELETE del municipio declara también `409`.
  - **Se borran** `ProblemResponse`, `FieldErrorResponse`, `MunicipioPaginaResponse` y `PaginaMetadataResponse`. `info.version` sube de versión menor.
  - **Hecho:** desde `backend/`, `java -jar` de `openapi-generator-cli` 7.28.0 `validate -i src/main/resources/openapi/territorios.yaml` no da errores. El CLI se baja con `mvn -q dependency:copy -Dartifact=org.openapitools:openapi-generator-cli:7.28.0 -DoutputDirectory=target/openapi-cli`.
- [✅] **`shared.response` y `schemaMappings`** (decisiones 11 y 14):
  - Crear `B/shared/response/` con:
    - `package-info.java` con `@NamedInterface("response")`, como el de `shared.exception`;
    - los records `ApiResponse<T>(T data, Messages messages, Pagination pagination)`, `Messages(String info, List<ErrorMessage> error)`, `ErrorMessage(String code, String field, String description)` y `Pagination(int number, int size, long totalElements, int totalPages)`.
  - Las anotaciones de Jackson, de la versión que usa Spring Boot 4.2 (Jackson 3; las anotaciones siguen en `com.fasterxml.jackson.annotation`):
    - `@JsonInclude(ALWAYS)` en `data`;
    - `@JsonInclude(NON_NULL)` en `messages`, `pagination`, `info`, `error` y `field`.
  - `ApiResponse` tiene pocos métodos de fábrica estáticos con nombres en inglés: uno para el dato solo, otro para el dato con info, otro para una página (`data` y `pagination`) y otro para una lista de errores.
  - En `backend/pom.xml`, en la `execution` `territorios` del generador, añadir `schemaMappings`:
    - cada `*ApiResponse` del contrato a `com.hg.factory.shared.response.ApiResponse<…>`, con su tipo (`ComunidadResponse`, `java.util.List<…ProvinciaResponse>`, `Void` en `EmptyApiResponse` y `ErrorApiResponse`…);
    - `Messages`, `ErrorMessage` y `Pagination` a sus records.
    - En la prueba, `ApiResponse<java.util.List<p.dto.ComunidadResponse>>` funcionó con nombres completos.
  - **Hecho:** tras `mvn -q generate-sources`, en `target/generated-sources` no hay ninguna clase `*ApiResponse`, `Messages`, `ErrorMessage` ni `Pagination`, y las interfaces `*Api` devuelven `ResponseEntity<ApiResponse<…>>`. El backend todavía no compila hasta la tarea de los controllers.
- [✅] **Excepciones con `code`** (decisión 6):
  - `BusinessException(String code, String mensaje)` con `getCode()`.
  - `NotFoundException(String code, String mensaje)` y `DomainValidationException(String mensaje)`, que pasa `"INVALID_DATA"` a `super`.
  - Cada excepción de `territorios/internal/domain/exception` pasa su `code` a `super` con un literal: `"COMUNIDAD_NOT_FOUND"`, `"PROVINCIA_NOT_FOUND"`, `"MUNICIPIO_NOT_FOUND"`, `"CODIGO_ALREADY_EXISTS"`, `"CODIGO_EXHAUSTED"` y `"TERRITORIO_HAS_CHILDREN"`.
  - Los constructores públicos de las 6 de territorios no cambian de firma (siguen con `new ProvinciaNotFoundException(id)`), y los mensajes no cambian.
  - Si algún sitio hace `new NotFoundException(...)` o `new BusinessException(...)` directamente, pasa `"NOT_FOUND"` o `"BUSINESS_RULE"`.
  - Tests unitarios: los de las 6 excepciones que ya comprueban el mensaje comprueban también `getCode()`, en los mismos tests (por ejemplo, `.extracting(BusinessException::getCode).isEqualTo("PROVINCIA_NOT_FOUND")` o `hasFieldOrPropertyWithValue`), sin crear clases de test nuevas.
  - **Hecho:** compila el dominio; `mvn package` se comprueba al acabar los controllers.
- [✅] **`GlobalExceptionHandler`** (decisiones 7-9): sigue extendiendo `ResponseEntityExceptionHandler` y devuelve `ResponseEntity<ApiResponse<Void>>` con `ApiResponse` de error:
  - `handleMethodArgumentNotValid` da 1 `ErrorMessage("VALIDATION", fieldError.getField(), mensaje)` por campo, el primero de cada uno, como hoy con `putIfAbsent`.
  - `ConstraintViolationException` da `VALIDATION` con `field` de `parameterPath(path)`, que sustituye a `lastNodeName`: une con «.» los nodos que no son de tipo `ElementKind.METHOD`, y un nodo con índice sale con `[n]`.
  - `DomainValidationException`, `NotFoundException` y `BusinessException` dan 400, 404 y 409, con `ex.getCode()` y `ex.getMessage()`. Pueden ser 1 método por clase padre.
  - `handleExceptionInternal`:
    - los 5xx dan `INTERNAL_ERROR` con referencia;
    - el resto da `REQUEST_ERROR` con «La petición no es válida.», su estado y el `detail` de Spring en `LOG.debug`.
  - `Exception` da 500 `INTERNAL_ERROR`, con un único método privado que genera la referencia (los 8 primeros caracteres de un `UUID` aleatorio). Ese método hace `LOG.error("Error inesperado (ref. {})", ref, ex)` y devuelve la `description` «Se ha producido un error inesperado. Inténtalo de nuevo más tarde. (ref. <ref>)».
  - Desaparecen `ProblemDetail`, `problem()`, `invalidDataProblem`, `internalErrorProblem` y `FieldMessage`.
- [✅] **`TerritoriosExceptionHandler`** (decisión 10): conserva `@RestControllerAdvice(basePackages = "com.hg.factory.territorios")` y `@Order(HIGHEST_PRECEDENCE)`, con 3 métodos:
  - `NotFoundException` da 404;
  - `BusinessException` da 409;
  - los 2 leen `ex.getCode()` y `ex.getMessage()`;
  - `DataIntegrityViolationException` da 409 `DATA_CONFLICT` con «La operación entra en conflicto con otros datos guardados» y su `LOG.warn`, como hoy.
  - Los 6 métodos por excepción desaparecen, y también sus imports de `internal.domain.exception`.
  - Devuelve `ApiResponse` de error. Si se repite la construcción del error con el handler global, se puede usar un método estático de `ApiResponse`, pero no un handler que llame al otro.
- [✅] **Controllers con el envoltorio** (decisiones 2, 5 y 15):
  - **Respuestas:** los 3 controllers devuelven `ResponseEntity<ApiResponse<…>>`, lo que pidan las interfaces generadas:
    - las lecturas, el dato sin info;
    - el POST, `status(CREATED)` con el dato y el info de alta;
    - el PUT, `ok` con el dato y el info de edición;
    - el DELETE, `ok` con `data` `null` y el info de borrado.
  - **Textos:** son los de la tabla de la decisión 2, escritos a mano en cada método, sin punto final. No se añade `Location`.
  - **Listados paginados** (`listMunicipios`, `listMunicipiosByProvincia` y `listMunicipiosByComunidad`): `MunicipioMapper` deja de crear `MunicipioPaginaResponse`. Convierte el `MunicipioPaginaResult` en la lista de `MunicipioResponse` (para `data`) y en `Pagination` (para `pagination`), con métodos de MapStruct y `config = MapStructConfig.class`. El controller arma el `ApiResponse` con el método de fábrica de página.
  - **Test del mapper:** `MunicipioMapperTest` se adapta a los métodos nuevos, con los mismos casos.
  - **Hecho:**
    - `mvn package` pasa desde `backend/`, con los tests unitarios y `ArchitectureArchTest`;
    - ninguna clase de `B` importa `ProblemDetail`;
    - `grep -rn "lastNodeName\|noContent()" backend/src/main` no da nada.
- [✅] **ArchUnit:** confirmar que `ArchitectureArchTest` pasa sin cambiar reglas. Si una regla choca con `shared.response` o `shared.config`, la tarea falla y dice cuál, sin cambiar la regla: cambiarla es una decisión del usuario.

## Frontend

- [✅] **Tipos y servicios de `api/`** (decisiones 17 y 18):
  - En `F/api/api.ts`, sustituir `Pagina<T>` por `ApiResponse<T> { data: T; messages?: Messages; pagination?: Pagination }`, `Messages { info?: string; error?: ErrorMessage[] }`, `ErrorMessage { code: string; field?: string; description: string }` y `Pagination { number; size; totalElements; totalPages }`.
  - En `F/api/base-crud.ts`:
    - `list()` es un `httpResource<ApiResponse<T[]>>` y `get(id)`, un `httpResource<ApiResponse<T>>`;
    - `create` y `update` devuelven `Observable<ApiResponse<T>>`, y `delete`, `Observable<ApiResponse<null>>`.
  - En `F/api/territorios/`:
    - `ProvinciaApi.listByComunidad` es un `httpResource<ApiResponse<Provincia[]>>`;
    - `MunicipioApi.listPage`, `listByProvincia` y `listByComunidad` son `httpResource<ApiResponse<Municipio[]>>`.
  - **Hecho:** `grep -rn "Pagina<" frontend/src/app/api` no da nada. `ng test` se comprueba al acabar el frontend.
- [✅] **`hg-tabla` y la paginación:**
  - `F/shared/ui/componentes/tabla/tabla.ts`:
    - su tipo local pasa a la forma del envoltorio (`{ data: T[] | ...; pagination?: ... }`), solo con lo que lee;
    - `leerFilas` lee `data`;
    - una respuesta sin paginar es `data` como array, y una paginada, `data` más `pagination`.
  - `F/shared/ui/componentes/paginador/paginacion.ts`: `RecursoPaginado` pasa a `{ data: unknown[]; pagination?: { totalElements: number } }`, y `totalPaginado` lee `pagination.totalElements` y `data.length`.
  - `tabla.spec.ts` y `paginacion.spec.ts`: los fixtures van envueltos (`{ data: [...], pagination: {...} }`).
- [✅] **Pantallas que leen `.value()`:** cambiar cada lectura a `.value()?.data` (o `.value().data` donde ya se comprueba que hay valor):
  - `municipio-listado.ts:39` (`.content` pasa a `.data`), `provincia-listado.ts:29` y `comunidad-listado.ts:23`;
  - `municipio-dialogo.ts:57`, `provincia-dialogo.ts:65` y `comunidad-dialogo.ts:58-59` y `:94`;
  - el total de la comunidad (fase 1) pasa a `value()?.pagination?.totalElements`.
  - Buscar con `grep -rn "\.value()" frontend/src/app/features` que no quede ninguna lectura sin `.data`.
  - Los diálogos que leen lo que devuelve `create` o `update` (por ejemplo, el `guardado`) leen `.data`.
- [✅] **`mensajesDeError`** (decisión 22): en `F/shared/ui/dialogos/mensaje-de-error.ts`:
  - si `error.error?.messages?.error` es un array no vacío, da 1 `MensajeVista` por elemento: `campo` es `field ?? null`, `mensaje` es `description` y `tipo` es `'error'`;
  - si no, da el texto genérico de hoy con `campo: null`;
  - desaparecen `TIPOS`, la lectura de `tipo`, `errores` y `detail`.
  - `mensaje-de-error.spec.ts` cubre: un 400 con 2 errores de validación con `field`, un 409 sin `field` (del formulario entero), un 500 con `description` con referencia, y un error sin cuerpo con el texto genérico.
- [✅] **`hg-dialogo-edicion`** (decisiones 19 y 20): en `F/shared/ui/dialogos/edicion/dialogo-edicion.ts`:
  - Declarar en el mismo fichero `RespuestaGuardado<T> { data: T; messages?: { info?: string } }`. `shared/ui` no importa de `api/`.
  - Los inputs `crear` y `editar` devuelven `Observable<RespuestaGuardado<T>>`, y `borrar` sigue en `Observable<unknown>`.
  - Al guardar bien, el registro es `respuesta.data`, y el panel enseña `{ campo: null, mensaje: `${info}: «${claveGuardado(data)}».`, tipo: 'info' }`, con `info` de `respuesta.messages?.info`. Si el info no llega, no se escribe mensaje.
  - Desaparece `mensajeDeGuardado`. `entidad.femenina` se conserva para el título y la confirmación del borrado.
  - Al borrar no se enseña nada, como hoy.
  - En `dialogo-edicion.spec.ts`:
    - los mocks de `crear` y `editar` devuelven `of({ data, messages: { info: 'Comunidad autónoma creada' } })`;
    - los textos esperados son «Comunidad autónoma creada: «05 - Nueva».», «Comunidad autónoma actualizada: «…».» y «Municipio actualizado: «…».»;
    - los errores usan `new HttpErrorResponse({ error: { data: null, messages: { error: [{ code: 'CODIGO_ALREADY_EXISTS', description: 'Ya existe' }] } }, status: 409 })`.
- [✅] **Specs de las pantallas:** envolver los `flush` y los fixtures de `comunidad-dialogo.spec.ts`, `provincia-dialogo.spec.ts`, `municipio-dialogo.spec.ts`, `municipio-listado.spec.ts`, `provincia-listado.spec.ts` y `comunidad-listado.spec.ts`:
  - las listas pasan a `{ data: [...] }`;
  - las páginas, a `{ data: [...], pagination: {...} }`;
  - los POST y PUT, a `{ data, messages: { info } }`;
  - los DELETE, a `flush({ data: null, messages: { info: '… borrada' } })` en lugar de `flush(null)`.
  - Los casos no cambian.
  - **Hecho:** `ng test --watch=false` pasa desde `frontend/`, y `grep -rn "content\b\|totalElements\|errores\|detail" frontend/src/app --include=*.ts` solo da usos del envoltorio nuevo (`pagination.totalElements`).

## Cierre

- [✅] **Comprobar la fase:**
  - **Builds y tests:** desde `backend/`, `mvn package`; desde `frontend/`, `ng test --watch=false` y `ng build`.
  - **Respuestas en Swagger UI**, con `docker compose up -d --build` y `SWAGGER_UI_ENABLED=true`, desde `http://localhost:8080/swagger-ui.html`:
    - `GET /api/municipios?page=0&size=2` da `data` con 2 municipios y `pagination` sin `messages`;
    - `GET /api/comunidades/{id}` da `data` sin `messages` ni `pagination`;
    - `POST /api/provincias` da 201 con `messages.info` «Provincia creada»;
    - `PUT` da «Provincia actualizada»;
    - `DELETE` da 200 con `"data": null` y «Provincia borrada»;
    - un POST con el nombre vacío da 400 con `"data": null` y `messages.error[0]` con `code` `VALIDATION` y `field` `nombre`;
    - `GET /api/municipios?size=0` da `VALIDATION` con `field` `size`;
    - `GET /api/comunidades/999999` da 404 `COMUNIDAD_NOT_FOUND`;
    - borrar una comunidad con provincias da 409 `TERRITORIO_HAS_CHILDREN`;
    - un JSON mal formado da 400 `REQUEST_ERROR` con «La petición no es válida.».
  - **Pantallas**, con `npm start`:
    - guardar una comunidad nueva enseña «Comunidad autónoma creada: «NN - Nombre».»;
    - editar enseña «… actualizada: «…».»;
    - un código repetido enseña el error en el panel;
    - borrar cierra el diálogo sin mensaje;
    - los listados paginan;
    - el total de municipios de la comunidad sale bien.
  - Si algo falla, la tarea falla y dice qué.
- [✅] **Actualizar la wiki** con el skill k-wiki del proyecto (`.claude/skills/k-wiki`): las páginas y los ADR de «Fase 2» de la sección Documentación de [tareas.md](tareas.md), con los textos de ADR que da. Después hay que pasar el index check de k-wiki sin errores.
