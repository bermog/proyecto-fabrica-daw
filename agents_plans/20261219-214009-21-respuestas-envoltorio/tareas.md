---
description: Tareas del issue 21 en 2 fases — Swagger UI solo en desarrollo y el endpoint de municipios por comunidad; después, el envoltorio común data/messages/pagination en todas las respuestas del backend, que sustituye a ProblemDetail y a content/page, y el frontend que lo lee.
---

# Tareas · Respuestas con data, messages y pagination, y Swagger UI (issue 21)

Este plan hace 2 cosas:

- Todas las respuestas del backend pasan a una misma forma, `{ data, messages, pagination }`, y el frontend pasa a leerla.
- Swagger UI enseña en desarrollo los contratos OpenAPI tal cual.

Es el issue 21 («Respuestas del backend con data, messages y pagination, y Swagger UI en desarrollo») y la tarea 9 del sprint 1 de [roadmap.md](../roadmap.md). Se hace en la rama `respuestas-backend-data-21`. El responsable es Damian, en el backend y en el frontend.

## Intención

Hoy el backend responde con 3 formas distintas, y el frontend tiene que conocerlas todas:

- **Un dato o una lista sueltos.** Es lo que devuelven las lecturas, las altas y las ediciones.
- **`content` y `page`.** Es la forma de los listados paginados, la de `PagedModel` (ADR-22 del backend).
- **`ProblemDetail` (RFC 9457).** Es la forma de los errores, con `title`, `detail` y `errores: [{campo, mensaje}]`. El `detail` de los errores de Spring MVC sale en inglés.

Además:

- Los borrados responden 204 sin cuerpo, así que no pueden decir nada.
- Una alta o una edición no trae ningún mensaje del servidor. El frontend escribe el suyo inventando el verbo y el género de cada entidad.
- No hay forma de ver el contrato en el navegador mientras se desarrolla.

Al acabar:

- **Una sola forma para toda respuesta**, correcta o de error. Se inspira en JSON:API y en la guía JSON de Google:
  - `data` va siempre, también `null` en los errores y los borrados;
  - `messages` va solo cuando hay algo que decir. `info` es un texto en las altas, ediciones y borrados, y `error` es una lista de `{code, field, description}`;
  - `pagination` va solo en los listados paginados.
- **Los errores llevan un `code` estable** que el frontend puede leer sin depender del texto. La validación trae la ruta completa del campo en `field`. El 500 trae una referencia que también está en el log.
- **Los estados HTTP se mantienen**, salvo el DELETE, que pasa de 204 a 200 para llevar su mensaje.
- **El frontend lee esa forma en todas partes.** Todos los métodos de `api/` devuelven el envoltorio tal cual, y el panel de mensajes forma el texto de confirmación a partir de `messages.info`.
- **Swagger UI enseña `territorios.yaml` en desarrollo y está apagado en producción.**
- **El total de municipios de una comunidad sale de una sola petición** a un endpoint nuevo, no de sumar una petición por provincia.
- **La wiki recoge el envoltorio y las convenciones HTTP que se siguen y las que se descartan a propósito**, para los módulos de los sprints siguientes.

El código se defiende en directo ante el tribunal: legibilidad máxima y comentarios mínimos. Los sustantivos del dominio van en español, y los términos técnicos y los verbos, en inglés.

**Cambio de criterio respecto al issue y al roadmap:** los dos dicen que Fernando revisa el contrato antes de programarlo. En este plan no hay esa revisión, y las fases se aplican de corrido, sin parada. El usuario actualizará él mismo el issue y el roadmap; este plan no los toca.

## Contexto

Las líneas se comprobaron en el commit `dd86538`. `B` es `backend/src/main/java/com/hg/factory` y `F` es `frontend/src/app`.

### Backend

- **Excepciones base.** Están en `B/shared/exception/`: `BusinessException(String mensaje)` extiende `RuntimeException`, y `NotFoundException` y `DomainValidationException` la extienden. Su `package-info.java` lleva `@NamedInterface("exception")`.
- **Excepciones de territorios.** Están en `B/territorios/internal/domain/exception/`:
  - `ComunidadNotFoundException(Long id)`, `ProvinciaNotFoundException(Long id)` y `MunicipioNotFoundException(Long id)` extienden `NotFoundException`. Su mensaje es «No existe la … con id N».
  - `CodigoAlreadyExistsException(String territorio, String codigo)` da «Ya existe …».
  - `CodigoExhaustedException(String lastCodigo)` da «No hay un código después de …: indica un código libre».
  - `TerritorioHasChildrenException(String territorio, String hijos)` da «… tiene …».
- **`GlobalExceptionHandler`** está en `B/shared/handler/`. Lleva `@Order(LOWEST_PRECEDENCE)` y extiende `ResponseEntityExceptionHandler`:
  - l.38-46: `handleMethodArgumentNotValid` usa `FieldError.getField()`, que ya da la ruta completa del cuerpo;
  - l.48-55: `ConstraintViolationException` usa `lastNodeName` (l.89-95);
  - l.97-103: `invalidDataProblem` devuelve «Datos no válidos» con la propiedad `errores`, una lista del record privado `FieldMessage(campo, mensaje)` (l.115);
  - l.57-76: `DomainValidationException` da 400, `NotFoundException` 404, `BusinessException` 409 y `Exception` 500, este último con `LOG.error("Error inesperado", ex)` (l.74);
  - l.79-87: `handleExceptionInternal` cambia todo 5xx por el 500 genérico y lo registra en el log (l.83). Los 4xx de Spring conservan el `title` y el `detail` en inglés.
- **`TerritoriosExceptionHandler`** está en `B/territorios/internal/controller/handler/`, con `@Order(HIGHEST_PRECEDENCE)`. Tiene un método por cada excepción del módulo (l.25-52), cada uno con su `title`. También trata `DataIntegrityViolationException` con un 409 y `LOG.warn` (l.55-62).
- **Controllers** de `B/territorios/internal/controller/`. Implementan las interfaces generadas (`ComunidadesApi`, `ProvinciasApi` y `MunicipiosApi`) y devuelven `ResponseEntity<XxxResponse>`. Los POST dan 201 sin `Location`, y los DELETE, `noContent()` (Comunidad l.47-50, Provincia l.52-55 y Municipio l.52-55). Los listados paginados son `MunicipioController.listMunicipios` (l.26) y `listMunicipiosByProvincia` (l.31). Los dos devuelven `MunicipioPaginaResponse`, que `MunicipioMapper` (l.24-29) llena con `content` y `page`.
- **Paginación.** `B/shared/domain/Pagina.java` es `record Pagina<T>(List<T> contenido, int numero, int tamano, long totalElementos, int totalPaginas)`, la página que devuelve el repository (ADR-22).
- **Municipios de una provincia.** `MunicipioServiceImpl.listByProvincia` (l.32-35) llama a `checkProvinciaExists` y después a `repository.listByProvincia`. `MunicipioDaoImpl` tiene `findPageByProvincia` (l.38-50), con `join fetch` de la provincia y la comunidad, `order by m.codigo`, `setFirstResult` y `setMaxResults`, y `countByProvincia` (l.53-58). El use case es `MunicipioUseCase.listByProvincia(Long, int, int)`, que devuelve `MunicipioPaginaResult`.
- **Borrado de un territorio.** El service solo comprueba `exists` y los hijos, y el use case devuelve `void`. Por ejemplo, `ProvinciaServiceImpl.delete` (l.64-72).
- **Contrato `backend/src/main/resources/openapi/territorios.yaml`** (OpenAPI 3.0.3, 645 líneas):
  - respuestas comunes `400`, `404` y `409` en `application/problem+json`, con `ProblemResponse` y `FieldErrorResponse` (l.420-438 y l.621-645);
  - `MunicipioPaginaResponse` y `PaginaMetadataResponse` (l.589-620);
  - parámetros comunes `Page` y `Size` (l.373-419);
  - el DELETE del municipio no declara 409 (l.365-371).
- **Generador.** El `openapi-generator-maven-plugin` 7.28.0 está en `backend/pom.xml` (l.108-141), con `interfaceOnly`, `useResponseEntity`, `useSpringBoot4`, `useJackson3`, `documentationProvider none` y `annotationLibrary none`.
  - Se probó en una carpeta temporal, con el mismo plugin y la misma configuración, que `schemaMappings` admite genéricos. Con `ComunidadApiResponse=…ApiResponse<…ComunidadResponse>` y `ComunidadListApiResponse=…ApiResponse<java.util.List<…ComunidadResponse>>`, la interfaz generada queda `ResponseEntity<ApiResponse<ComunidadResponse>> getComunidad(...)` y no se genera clase para el envoltorio.
- **Configuración.** Solo hay un `application.yml`, que lee de variables de entorno, y no hay `@Profile`. `.env.example` tiene `SPRING_PROFILES_ACTIVE=dev`, y `compose.yaml` pasa las variables al backend. La regla de la wiki ([Despliegue](../../agents_wiki/common/deployment.md#ramas-y-entornos)) dice que un ajuste que cambia entre entornos lleva su variable en `application.yml`, `compose.yaml`, `.env.example` y el `.env` de producción. El `pom.xml` no tiene springdoc.
- **springdoc** (documentación consultada):
  - `springdoc.swagger-ui.enabled=false` apaga la interfaz.
  - `springdoc.api-docs.enabled=false` apaga el spec inferido y todos los beans de springdoc. Mostrar entonces un YAML propio exige 3 beans a mano (FAQ 13.58), y por eso no se hace.
  - `springdoc.swagger-ui.urls` lista los YAML que enseña la interfaz.
- **`ArchitectureArchTest`** es una sola clase con 3 grupos.
  - Todo `com.hg.factory.(*).dto` tiene que ser un record, y solo `application.usecase` y `application.mapper` pueden usar el `dto` de otro módulo. Un paquete `shared.dto` chocaría con esta regla, y por eso los records van en `shared.response`.
  - Los `@RestControllerAdvice` van en `..handler..` con `@Order`.
  - Ninguna regla limita el nombre ni la herencia de las excepciones.

### Frontend

- **`F/api/api.ts`.** Define `API_URL`, `PAGE_SIZE` (8, en los diálogos), `PAGE_SIZE_LISTADO` (10) e `interface Pagina<T> { content; page: {size, number, totalElements, totalPages} }`.
- **`F/api/base-crud.ts`.**
  - Lecturas: `list()` es un `httpResource<T[]>` y `get(id)`, un `httpResource<T>`.
  - Escrituras: `create` y `update` devuelven `Observable<T>`, y `delete`, `Observable<void>`.
  - `toRequest` es el gancho que cambia el cuerpo de la petición.
- **`F/api/territorios/`.**
  - `ProvinciaApi.listByComunidad(id)` es un `httpResource<Provincia[]>`.
  - `MunicipioApi.countByProvincia(id)` (l.19-23) pide `?page=0&size=1` y da `Observable<number>`.
  - `MunicipioApi.listPage(pagina)` (l.26-28) y `listByProvincia(id, pagina)` (l.30-38) son `httpResource<Pagina<Municipio>>`.
- **Copias en `shared/ui`.** `shared/ui` no puede importar de `api/`, y por eso tiene sus propias copias de las formas:
  - `F/shared/ui/componentes/tabla/tabla.ts:7` declara su `Pagina<T>`, y `leerFilas` (l.97-101) lee `content`;
  - `F/shared/ui/componentes/paginador/paginacion.ts:4-26` declara `RecursoPaginado` y `totalPaginado`, que lee `page.totalElements`;
  - `MensajeVista { campo, mensaje, tipo }` está en `F/shared/ui/componentes/mensajes/mensajes.ts:5-14`.
- **Pantallas que leen `.value()` de un recurso:**
  - `F/features/territorio/paginas/municipio-listado/municipio-listado.ts:39`, que lee `.content`;
  - `provincia-listado.ts:29` y `comunidad-listado.ts:23`;
  - `F/features/territorio/dialogos/municipio/municipio-dialogo.ts:57` y `provincia/provincia-dialogo.ts:65`;
  - `comunidad/comunidad-dialogo.ts:58-59` y `:94`.
- **El total de municipios de una comunidad.** Hoy lo calcula `comunidad-dialogo.ts:44-66`: un `effect` llama a `countByProvincia` una vez por provincia, suma las respuestas, cuenta `respuestasPendientes` y cancela con `onCleanup`. Si una petición falla, queda la suma de las demás sin avisar (l.64). Hasta que llegan todas, `numeroDeMunicipios` (l.100-106) da ''.
- **`mensajesDeError`.** Está en `F/shared/ui/dialogos/mensaje-de-error.ts`. Lee `error.error.errores` (uno por elemento, con `campo`, `mensaje` y `tipo`) o, si no, `detail`, con el texto genérico «No se ha podido completar la operación». Solo lo usa `hg-dialogo-edicion` (`dialogo-edicion.ts:186`).
- **`hg-dialogo-edicion`.** Está en `F/shared/ui/dialogos/edicion/dialogo-edicion.ts`:
  - sus inputs `crear` y `editar` (l.70-71) devuelven `Observable<T>`, y `borrar` (l.73), `Observable<unknown>`;
  - al guardar (l.133-140) escribe en el panel un info con `mensajeDeGuardado` (l.175-182): «Se ha guardado la comunidad autónoma «20 - Nueva».» o «La comunidad autónoma ha sido actualizada.»;
  - `borrarYCerrar` (l.163-168) cierra con `close(true)` sin mensaje.
- **Specs que leen respuestas o errores de la API:**
  - `comunidad-dialogo.spec.ts`, `provincia-dialogo.spec.ts` y `municipio-dialogo.spec.ts`;
  - `municipio-listado.spec.ts`, `provincia-listado.spec.ts` y `comunidad-listado.spec.ts`;
  - `tabla.spec.ts`, `paginacion.spec.ts`, `mensaje-de-error.spec.ts` y `dialogo-edicion.spec.ts`. Este último comprueba los textos de info en l.86-116.

### Tests

- **Tests unitarios del backend.** Hay 21, sin Spring. Comprueban mensajes exactos de las excepciones con `hasMessage` y construyen `new XxxNotFoundException(99L)`. No hay tests de handlers ni de controllers.
- **Tests de API con Playwright.** No hay ninguno en el repositorio: ni `tests/` ni `playwright.config`. La wiki los describe como diseño, y el roadmap los deja para el sprint 2.

### Contradicciones con la wiki

- `backend/integrations.md` describe la API para las Tiendas con `422` y `{ "motivo": "..." }`, que fija el enunciado. No se toca y queda fuera de alcance. La convención que descarta el 422 es para el panel y la tienda web, y la nueva página tiene que decirlo así.

## Fases

1. [Fase 1 · Swagger UI y municipios por comunidad](tareas-001.md): Swagger UI enseña `territorios.yaml` en desarrollo y está apagado en producción. Existe `GET /api/comunidades/{id}/municipios`, todavía con la forma de hoy, y el diálogo de la comunidad lee su total de municipios con 1 sola petición. La aplicación funciona como hoy.
2. [Fase 2 · El envoltorio en backend y frontend](tareas-002.md): todas las respuestas llevan `data`, `messages` y `pagination`. Los errores tienen `code`, el DELETE da 200 con su mensaje, el 500 da una referencia, y el frontend lee la forma nueva y forma el texto de confirmación con `messages.info`.

## Decisiones

Todas las tomó o confirmó el usuario.

### Forma de las respuestas

1. **Envoltorio.**
   - `data` va siempre, también `"data": null` en los errores y los borrados (`@JsonInclude(ALWAYS)`).
   - `messages` va solo cuando hay algo; si no hay info ni error, no aparece.
   - `pagination` va solo en los listados paginados.
   - Por qué: una sola forma que el cliente lee siempre igual, sin campos vacíos de relleno. *Candidata a ADR: ADR-03 de `common/ADR.md`.*
2. **`messages.info`** es un solo texto, fijo por operación, que el controller escribe a mano con su género. Las lecturas no llevan info. Los textos van sin punto final, para que el frontend añada el registro:

   | Entidad | Alta | Edición | Borrado |
   |---|---|---|---|
   | Comunidad | «Comunidad autónoma creada» | «Comunidad autónoma actualizada» | «Comunidad autónoma borrada» |
   | Provincia | «Provincia creada» | «Provincia actualizada» | «Provincia borrada» |
   | Municipio | «Municipio creado» | «Municipio actualizado» | «Municipio borrado» |

   El usuario eligió primero que el backend escribiera el texto con el registro, y después lo cambió por este. El backend dice qué ha pasado y el frontend da formato al dato.
3. **`messages.error`** es una lista de `{code, field, description}`. Es una lista porque la validación da 1 error por campo.
   - `code` es un texto estable.
   - `field` solo aparece en `VALIDATION`, con la ruta completa (`nombre`, `lineas[2].cantidad`).
   - `description` va en español.
   - Se llama `code` y no `type`: JSON:API y Microsoft lo llaman `code`, en RFC 9457 `type` es una URI, y en el frontend `MensajeVista` ya tiene un `tipo` (info/warning/error) que confundiría.
4. **`pagination`** lleva `number`, `size`, `totalElements` y `totalPages`. Sustituye a `content`/`page`. *Candidata a ADR: reescribir el ADR-22 del backend.*
5. **Estados HTTP.** Se mantienen los reales. El DELETE pasa de 204 a 200 con cuerpo (`data: null` y el info), y el 500 lleva una referencia.

### Errores en el backend

6. **Cada excepción declara su `code` en el constructor.** `BusinessException(String code, String mensaje)` tiene `getCode()`, y las demás pasan el suyo a `super(code, mensaje)`. Los handlers leen `ex.getCode()`. El `code` es un `String` en Java, no un enum, para que `shared` no conozca los `code` de los módulos (ADR-11). En el contrato es un `enum` que solo documenta. No hay clase de constantes: cada `code` es un literal en su excepción o en su handler.
7. **Los `code`:**

   | Origen | Estado | `code` | `description` |
   |---|---|---|---|
   | `MethodArgumentNotValidException` | 400 | `VALIDATION`, 1 por campo, con `field` | El mensaje de Bean Validation |
   | `ConstraintViolationException` (ruta o query) | 400 | `VALIDATION`, con `field` | El mensaje de Bean Validation |
   | `DomainValidationException` | 400 | `INVALID_DATA` | El mensaje de la excepción |
   | `NotFoundException` sin handler propio | 404 | `NOT_FOUND` | El mensaje de la excepción |
   | `BusinessException` sin handler propio | 409 | `BUSINESS_RULE` | El mensaje de la excepción |
   | `DataIntegrityViolationException` (territorios) | 409 | `DATA_CONFLICT` | «La operación entra en conflicto con otros datos guardados» |
   | `ComunidadNotFoundException`, `ProvinciaNotFoundException`, `MunicipioNotFoundException` | 404 | `COMUNIDAD_NOT_FOUND`, `PROVINCIA_NOT_FOUND`, `MUNICIPIO_NOT_FOUND` | El mensaje de la excepción |
   | `CodigoAlreadyExistsException`, `CodigoExhaustedException`, `TerritorioHasChildrenException` | 409 | `CODIGO_ALREADY_EXISTS`, `CODIGO_EXHAUSTED`, `TERRITORIO_HAS_CHILDREN` | El mensaje de la excepción |
   | Las 4xx de Spring MVC: ruta inexistente, método no admitido, JSON ilegible… | Su 4xx | `REQUEST_ERROR` | «La petición no es válida.» El `detail` de Spring va al log en `debug` |
   | Cualquier otra, y cualquier 5xx | 500 | `INTERNAL_ERROR` | «Se ha producido un error inesperado. Inténtalo de nuevo más tarde. (ref. 7f3a9c1e)» |

   `UNAUTHORIZED` y `FORBIDDEN` (401 y 403) quedan solo como convención para cuando exista Spring Security.
8. **`field` de `ConstraintViolationException`.** `parameterPath` sustituye a `lastNodeName`: une con «.» los nodos del `propertyPath` que no son de tipo `METHOD`. Así, `listMunicipios.size` da `size`. Un nodo con índice tiene que salir como `lineas[2]`, no como `lineas.2`, usando `node.toString()` o `getIndex()`. Hoy no hay ningún caso.
9. **Referencia del 500.** Son los 8 primeros caracteres de `UUID.randomUUID().toString()`. Los genera un solo método privado del handler, que usan `handleUnexpected` y los 5xx de `handleExceptionInternal`. El log es `LOG.error("Error inesperado (ref. {})", ref, ex)`.
10. **`TerritoriosExceptionHandler` conserva 3 métodos:** `NotFoundException` (404) y `BusinessException` (409), que leen `ex.getCode()` y `ex.getMessage()`, y `DataIntegrityViolationException` (409, `DATA_CONFLICT`). Los 6 métodos por excepción se reducen a esos 3.

### Clases y contrato

11. **Records en `shared.response`:** `ApiResponse<T>(T data, Messages messages, Pagination pagination)`, `Messages(String info, List<ErrorMessage> error)`, `ErrorMessage(String code, String field, String description)` y `Pagination(int number, int size, long totalElements, int totalPages)`. Llevan `@JsonInclude(NON_NULL)` en lo opcional y `ALWAYS` en `data`, y unos pocos métodos de fábrica estáticos con nombres en inglés (por ejemplo `of(data)`, `of(data, info)`, `page(data, pagination)` y `error(List<ErrorMessage>)`), que fija quien implemente. El paquete lleva `package-info.java` con `@NamedInterface("response")`. No va en `shared.dto`, porque chocaría con la regla de ArchUnit de los DTOs de otros módulos.
12. **`Pagina` se queda en `shared.domain`.** `Pagina` (`shared.domain`) es la página del dominio que devuelve el repository: el dominio no depende de HTTP (ADR-22). `Pagination` (`shared.response`) es solo el bloque de metadatos del JSON. El controller convierte una en `data` más `pagination`, igual que convierte un `XxxResult` en un `XxxResponse`.
13. **Contrato.**
    - Tiene esquemas comunes `Messages`, `ErrorMessage` (con `code` como `enum`) y `Pagination`, y un envoltorio por respuesta (`ComunidadApiResponse`, `ComunidadListApiResponse`, `MunicipioPaginaApiResponse`…), hecho con `allOf` o con propiedades.
    - Los errores pasan de `application/problem+json` a `application/json` con un envoltorio de error.
    - Se añade el 409 a los DELETE que no lo declaran.
    - `info.version` sube de versión menor.
14. **`schemaMappings`.** El `pom.xml` mapea cada envoltorio a `ApiResponse<T>` de `shared.response`, y `Messages`, `ErrorMessage` y `Pagination` a sus records. Así hay una sola clase de envoltorio, la misma en los controllers y en los handlers. El precio es mantener el mapeo a mano: si se olvida, se genera una clase suelta.
15. **El controller forma la respuesta.** Escribe el info fijo de la decisión 2, convierte la página en `data` más `pagination` y da 200 en el DELETE. Los POST siguen con `ResponseEntity.status(CREATED).body(...)`, sin `Location`.

### Endpoint nuevo

16. **`GET /api/comunidades/{id}/municipios`** es un espejo exacto de `GET /api/provincias/{id}/municipios`:
    - `operationId` `listMunicipiosByComunidad`, tag Municipios y parámetros `Page` y `Size`;
    - `MunicipioUseCase.listByComunidad`, `MunicipioService.listByComunidad`, que comprueba que la comunidad existe con `ComunidadRepository` y si no lanza `ComunidadNotFoundException` (404, `COMUNIDAD_NOT_FOUND`), `MunicipioRepository.listByComunidad`, `MunicipioDao.findPageByComunidad` y `countByComunidad`, con `where p.comunidad.id = :comunidadId` y `order by m.codigo`.
    - Por qué: pasa de 1+N peticiones (hasta 9 provincias, unas 18 consultas en Castilla y León) a 1+1. Además, el total es correcto o da error, en vez de una suma parcial que no avisa si falla una petición.

### Frontend

17. **Todos los métodos de `api/` devuelven el envoltorio tal cual**, también las lecturas, sin 2 estilos:
    - en `BaseCrud`: `list`, `get`, `create`, `update` y `delete` (`ApiResponse<null>`);
    - en los servicios: `listByComunidad`, `listPage` y `listByProvincia`.
    - Las pantallas leen `.value().data`. `tabla.ts` y `paginacion.ts` leen `data` y `pagination`. `hg-dialogo-edicion` declara en `shared/ui` su copia del tipo (`RespuestaGuardado<T>`) y lee `data` y `messages.info`.
    - Contras aceptados: `.data` en cada lectura, las pantallas dependen de la forma del envoltorio, los fixtures de los tests van envueltos y hay un tipo más duplicado en `shared/ui`.
    - Los errores siguen llegando por `HttpErrorResponse` a `mensajesDeError`.
    - *Candidata a ADR: ADR-19 de `frontend/ADR.md`.*
18. **Tipos del frontend.** `ApiResponse<T> { data: T; messages?: Messages; pagination?: Pagination }`, `Messages`, `ErrorMessage` y `Pagination` van en `api/api.ts`, en inglés (ADR-15), y sustituyen a `Pagina<T>`. Las copias de `shared/ui` solo declaran los campos que leen.
19. **Texto del panel tras guardar:** `${info}: «${clave}».`, igual al crear que al editar, con `clave` de `claveGuardado()` («código - nombre»). Por ejemplo, «Provincia actualizada: «46 - Valencia/València».». Desaparece `mensajeDeGuardado`. `entidad.femenina` sigue haciendo falta para el título y la confirmación del borrado.
20. **El borrado no enseña su info.** El backend lo manda para otros clientes, pero el frontend lo ignora, como hoy: el diálogo se cierra y la lista se recarga.
21. **`MunicipioApi.listByComunidad(id)`** es un `httpResource` hacia el endpoint nuevo con `size=1`. El diálogo de la comunidad lee `pagination.totalElements` con 1 sola lectura, y desaparecen el `effect`, la suma, `respuestasPendientes`, la cancelación y `countByProvincia`. No hay excepción a la regla de la wiki de que las lecturas son `httpResource`.
22. **`mensajesDeError`** lee `messages.error`. Da un mensaje por cada error: en su campo si trae `field` y del formulario entero (`campo: null`) si no, con `description` como texto y `tipo: 'error'`. Se deja de leer `e.tipo`. Un error sin envoltorio, como un 502 sin cuerpo, da el texto genérico de hoy.

### Swagger UI

23. **Swagger UI solo en desarrollo.** Se usa `springdoc-openapi-starter-webmvc-ui` 3.3.0, la última en Maven Central para Spring Boot 4.2.
    - La variable `SWAGGER_UI_ENABLED` (`true` en `.env.example`, `false` en producción) gobierna `springdoc.swagger-ui.enabled` y `springdoc.api-docs.enabled`.
    - `springdoc.swagger-ui.urls` lista `/openapi/territorios.yaml`, con 1 entrada por módulo.
    - El `/v3/api-docs` inferido existe en desarrollo, sin enlazarlo.
    - `shared.config.OpenApiConfig` (`WebMvcConfigurer`, con `@ConditionalOnProperty` sobre la misma propiedad) sirve `classpath:/openapi/` en `/openapi/**`.
    - Por qué: el contrato es la fuente, y el spec inferido sale pobre con `annotationLibrary none`.
    - Si la versión no arranca con Spring Boot 4.2, la tarea para y lo dice.

### Tests y wiki

24. **Tests.** Se adaptan los unitarios, los de ArchUnit y los specs del frontend que leen respuestas o errores. Los tests de API con Playwright quedan para el sprint 2, porque no existen. El envoltorio se comprueba a mano en el navegador y en Swagger UI.
25. **Convenciones HTTP en `backend/architecture.md`.**
    - Se siguen: sustantivos en plural, anidación, el método HTTP con su significado, PUT reemplaza entero, subrecursos para los cambios de estado (`POST /pedidos/{id}/fabricacion`), 401 frente a 403, `page`/`size`/`sort` y los filtros como parámetros, fechas ISO 8601 y dinero en `BigDecimal`.
    - Se descartan a propósito: PATCH, 422, ETag/If-Match, HATEOAS/links y la versión en la URL.
    - Valen para el panel y la tienda web. La API para las Tiendas sigue el formato del enunciado.
26. **El plan va en 2 fases.** La fase 1 se comprueba sola, y la fase 2 se verifica a mano con Swagger UI ya funcionando.

## Documentación

Al acabar cada fase, su última tarea actualiza la wiki con el skill k-wiki del proyecto (`.claude/skills/k-wiki`) y pasa su index check.

### Fase 1

- `backend/technology.md`: springdoc en la lista de librerías, con su papel: Swagger UI solo en desarrollo, que enseña los contratos tal cual.
- `common/deployment.md`: `SWAGGER_UI_ENABLED` en la lista de variables, `true` en desarrollo y `false` en producción. La URL de Swagger UI en local (`http://localhost:8080/swagger-ui.html`, o la que dé springdoc) en «Arrancar en local».
- `backend/architecture.md`: `shared` gana `config` con `OpenApiConfig`, en la tabla de «Carpetas» y en el párrafo que dice que `shared` no tiene `config`.
- `backend/modular-monolith.md`: el endpoint `GET /api/comunidades/{id}/municipios` en la tabla de territorios, y `OpenApiConfig` en el árbol de `shared`.
- `frontend/architecture.md`, «Diálogos de edición»: el diálogo de la comunidad lee el total de municipios con 1 lectura de `MunicipioApi.listByComunidad`. Se quita el párrafo del `effect` que suma. En «Convenciones de nombres», el ejemplo `countByProvincia` pasa a `listByComunidad`.

### Fase 2

- `common/ADR.md`: ADR-03 nuevo:

  > ## ADR-03 · Toda respuesta del backend al panel y a la tienda web es un envoltorio con data, messages y pagination
  >
  > **Contexto**: El backend respondía con 3 formas: el dato suelto, `content`/`page` en los listados y `ProblemDetail` (RFC 9457) en los errores, con el `detail` de Spring en inglés. Los borrados daban 204 sin cuerpo, y el frontend inventaba los mensajes de confirmación.
  > **Decisión**: Toda respuesta es `{ data, messages, pagination }`, inspirada en JSON:API y en la guía JSON de Google. `data` va siempre, también `null` en los errores y los borrados. `messages` va solo si hay algo: `info`, un texto en las altas, ediciones y borrados, y `error`, una lista de `{code, field, description}` con un `code` estable, `field` solo en la validación con la ruta completa, y `description` en español. `pagination` (`number`, `size`, `totalElements`, `totalPages`) va solo en los listados paginados. Los estados HTTP se mantienen, y el DELETE da 200 para llevar su mensaje. Las reglas están en [Arquitectura del backend](../backend/architecture.md#errores) y [Arquitectura del frontend](../frontend/architecture.md#carga-y-errores).
  > **Alternativas descartadas**: Seguir con `ProblemDetail`, porque da 2 formas (la de éxito y la de error) y no tiene sitio para un mensaje de info. `type` en lugar de `code`, porque en RFC 9457 `type` es una URI y en el frontend `tipo` ya es info/warning/error. `info` como lista, porque cada operación dice una sola cosa. Un 204 en el DELETE, porque no lleva el mensaje. Un esquema genérico único en el contrato, porque OpenAPI 3.0 no tiene genéricos y Swagger UI no diría qué lleva `data`.
  > **Consecuencias**: El cliente lee siempre la misma forma y decide por `code`, no por el texto. Cada respuesta del contrato declara su envoltorio, y el `pom.xml` lo mapea con `schemaMappings` a `ApiResponse<T>` de `shared.response`. La API para las Tiendas tiene su propio formato, el del enunciado.

- `backend/ADR.md`:
  - **Reescribir el ADR-22** como «Los listados paginados devuelven la página en data y sus metadatos en pagination». Sigue igual la `Pagina` de `shared.domain`, que devuelve el repository, porque el dominio no depende de HTTP. El controller la convierte en `data` más `pagination` (`shared.response`). Las alternativas descartadas son las de antes, más la forma de `PagedModel` (`content`/`page`), sustituida por el envoltorio común (ADR-03 de `common`).
  - **Retocar el ADR-11:** cada excepción declara su `code`, y el handler del módulo trata sus excepciones por su clase padre y lee `getCode()`.
- `frontend/ADR.md`:
  - **ADR-19 nuevo:**

    > ## ADR-19 · Los servicios de `api/` devuelven el envoltorio de la respuesta tal cual
    >
    > **Contexto**: El backend responde siempre `{ data, messages, pagination }` (ADR-03 de [las decisiones comunes](../common/ADR.md)). Las pantallas necesitan `data`, los listados `pagination` y el diálogo de edición `messages.info`.
    > **Decisión**: Todos los métodos de `BaseCrud` y de los servicios de `api/`, lecturas y escrituras, devuelven `ApiResponse<T>` tal cual. Las pantallas leen `.value().data`, y `shared/ui` declara su propia copia de la forma que lee.
    > **Alternativas descartadas**: Que las lecturas saquen `data` y las escrituras devuelvan el envoltorio, porque serían 2 estilos. Un tipo propio `{ valor, info }`, porque es una conversión más sin ventaja. Una señal `ultimoInfo` en el servicio, porque es estado compartido que pisan 2 diálogos apilados. Un `HttpInterceptor` que desenvuelva y publique los mensajes, porque es magia oculta y estado compartido.
    > **Consecuencias**: `.data` en cada lectura. Las pantallas y los fixtures de los tests dependen de la forma del envoltorio, y `shared/ui` tiene un tipo duplicado más.

  - **Retocar el ADR-16:** el `tipo` de los mensajes de la API ya no llega. Los errores de la API son siempre `error`, y el pendiente del `tipo` se cierra.
- `backend/architecture.md`, «Errores»:
  - la tabla nueva de la decisión 7;
  - el `code` en el constructor;
  - `parameterPath`;
  - la referencia del 500;
  - `REQUEST_ERROR` en español con el detalle al log;
  - la línea «El panel y la tienda web reciben `ProblemDetail`» pasa a «reciben el envoltorio (ADR-03 de `common`)».
- `backend/architecture.md`, sección nueva «Convenciones HTTP»: las que se siguen y las descartadas de la decisión 25. Una línea para la API de las Tiendas, que sigue el enunciado. En «Carpetas», `shared` gana `response`.
- `backend/modular-monolith.md`: `shared.response` en el árbol de `shared`. La línea 55 («Los errores del contrato son `application/problem+json`…») pasa a describir los esquemas `Messages`, `ErrorMessage` y `Pagination` y un envoltorio por respuesta. El DELETE da 200 en la tabla de territorios.
- `backend/technology.md`: `schemaMappings` del generador, en una línea.
- `backend/security.md`: el 500 de `AccessDeniedException` lleva `INTERNAL_ERROR`, y 401 y 403 quedan como `UNAUTHORIZED` y `FORBIDDEN` por convención.
- `common/architecture.md` (l.29): los errores llegan en el envoltorio, no como `ProblemDetail`.
- `frontend/architecture.md`:
  - «Diálogos»: el info del panel es `${info}: «${clave}».` con el `messages.info` del backend, y al borrar no se avisa.
  - «Carga y errores»: `mensajesDeError` lee `messages.error` (`code`, `field`, `description`).
  - «Listados por páginas»: el `httpResource` es de `ApiResponse<T[]>`, `totalPaginado` lee `pagination.totalElements` y `Pagina<T>` deja de existir.
  - «Convenciones de nombres»: los métodos de `api/` devuelven `ApiResponse<T>`.
- `frontend/componentes-genericos.md`: `hg-tabla` pinta `data` (l.59) y `hg-dialogo-edicion` forma el info con `messages.info` (l.104 y l.119).
- `frontend/glossary.md`: nada; «Mensajes» sigue valiendo.

## Dudas pendientes

Nada.

## Descartado

- **`type` en lugar de `code`:** en RFC 9457 `type` es una URI, JSON:API y Microsoft lo llaman `code`, y en el frontend `MensajeVista.tipo` ya significa info/warning/error.
- **Que el backend escriba el info con el registro** («Provincia «46 - Valencia/València» creada»): se eligió y luego se cambió. El backend dice qué ha pasado y el frontend da formato al dato.
- **Que el frontend siga inventando su texto e ignore `messages.info`:** el backend mandaría un texto que nadie lee.
- **Formar el info en el use case (`XxxResult`):** mete texto de pantalla en `application`.
- **Una clase `XxxMessages` por entidad para los textos:** son 3 clases y una convención nueva para 3 textos por entidad.
- **El registro en el texto del borrado:** obliga a cambiar el service, el use case y sus tests solo por un texto. Y devolver el registro borrado en `data` va contra `data: null` en los borrados.
- **Enseñar el info del borrado con `AvisoService`:** es un clic y una ventana de más en cada borrado.
- **Enseñar el info del borrado en el panel de quien abrió el diálogo:** cambia el tipo de `afterClosed()` en 3 servicios y añade paneles a las páginas de listado.
- **Que las lecturas de `api/` saquen `data` y las escrituras devuelvan el envoltorio:** son 2 estilos.
- **Un tipo propio del frontend `{ valor, info }`:** es una conversión más sin ventaja.
- **Una señal `ultimoInfo` en el servicio:** es estado compartido que pisan 2 diálogos apilados.
- **Un `HttpInterceptor` que desenvuelva y publique los mensajes:** es magia oculta y estado compartido.
- **Una función `request()` única en el frontend:** el frontend ya usa `httpResource` y `BaseCrud`.
- **Mantener `countByProvincia` como `Observable<number>`:** sería una excepción a la regla de que `api/` devuelve el envoltorio.
- **Mantener el nombre `countByProvincia` devolviendo el envoltorio:** el nombre mentiría.
- **`listPageByProvincia` o `pageByProvincia` con una excepción en la wiki (lecturas con `Observable`):** el endpoint por comunidad lo resuelve sin excepción. Además, `page` no es un verbo del backend.
- **Renombrar los métodos con el sufijo `Resource`:** nadie más en `api/` lo usa, y tocaría el diálogo de la provincia solo por un nombre.
- **Un `httpResource` por provincia en el diálogo de la comunidad:** complica la suma y la cancelación.
- **Que el endpoint nuevo dé 200 con una página vacía si la comunidad no existe:** no se comportaría como el de la provincia.
- **Generar una clase por envoltorio sin `schemaMappings`:** la misma forma estaría escrita en 2 sitios.
- **Un solo esquema genérico de envoltorio en el contrato:** OpenAPI 3.0 no tiene genéricos y Swagger UI no diría qué lleva `data`.
- **`shared.dto`:** choca con la regla de ArchUnit de los DTOs de otros módulos.
- **`shared.handler`:** los controllers importarían de un paquete de handlers.
- **`shared.web` o `shared.api`:** son nombres vagos, y `api` se confunde con `internal.controller.api`.
- **`springdoc.api-docs.enabled=false` siempre, con los 3 beans del FAQ:** es código copiado de springdoc que hay que defender y que depende de clases internas.
- **Un `application-dev.yml` o `@Profile("dev")` para Swagger UI:** va contra la wiki, porque el perfil solo nombra el entorno y los valores salen del `.env`.
- **`SwaggerUiConfig` como nombre:** la clase sirve los contratos, no la interfaz.
- **`OpenApiConfig` en la raíz del paquete base:** allí solo va `FabricaApplication`.
- **Una frase por cada error 4xx de Spring:** es más código para errores que el usuario no ve.
- **El `detail` de Spring en inglés:** va contra `description` en español.
- **La ruta de `ConstraintViolationException` con el nombre del método (`listMunicipios.size`):** el cliente no conoce el método Java.
- **Mantener `lastNodeName`:** recorta una ruta anidada.
- **Una referencia del 500 de 6 caracteres o el `UUID` entero:** 6 son menos valores sin ventaja real, y 36 nadie los dicta.
- **Quitar de `TerritoriosExceptionHandler` los métodos de `NotFoundException` y `BusinessException`:** el usuario prefiere que el handler del módulo trate sus excepciones (ADR-11).
- **Separar el envoltorio del backend y del frontend en 2 fases:** la aplicación quedaría rota entre medias.
- **Un plan sin fases:** no habría un punto intermedio que funcione.
- **La cadena `especificacion.md` → `diseno.md` → `tareas.md`:** las decisiones ya estaban tomadas, y repetiría el issue.
- **PATCH, 422, ETag/If-Match, HATEOAS/links y la versión en la URL:** descartados como convenciones HTTP (decisión 25).

## Fuera de alcance

- **La cabecera `Location` en los 201:** se deja para otro día, aunque es buena idea.
- **Los tests de API con Playwright** (infraestructura y casos del envoltorio): sprint 2.
- **Tests unitarios de los handlers y de los controllers.**
- **Actualizar el issue 21 y `agents_plans/roadmap.md`,** que incluye marcar la tarea 9 y quitar la revisión de Fernando. Lo hace el usuario.
- **El formato de la API para las Tiendas** (`422` con `{ "motivo" }`), que fija el enunciado.
- **Spring Security, y los 401 y 403 reales.**
- **Ordenar los municipios en el servidor** (pendiente de la API según el ADR-16 del frontend).
