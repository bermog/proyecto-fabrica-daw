---
description: Segunda vuelta de legibilidad del backend del issue 33 — 8 mejoras pequeñas, 1 commit cada una - exists de los DAO, text blocks sin la barra final, isUniqueViolation, ApiResponse.info, logUnexpected, null y orElseGet coherentes, Pagina pasa a Page en inglés (con MunicipioPageResult y el contrato) y Page.of calcula totalPages.
sources:
  - resource: tareas.md
---

# Legibilidad del backend, segunda vuelta (issue 33)

Que el código del backend que dejó el formateador se lea a la primera: quitar las formas raras que deja Spotless, las comprobaciones repetidas, los argumentos `null` sueltos, un nombre que esconde un efecto y las pequeñas incoherencias, y pasar `Pagina` al inglés.

## Intención

Parte de [tareas.md](tareas.md): el mismo objetivo (el código se defiende leyéndolo en directo) en la misma rama. Tras aplicar Spotless, un repaso de `src/main` encontró cosas que no son de formato pero que obligan a pararse:

- El formateador deja el `> 0` de los `exists*` de los DAO solo en una línea, debajo de una cadena de 5 llamadas: no se ve que el método devuelve una comparación.
- Los text blocks de JPQL acaban en `\`, un escape que casi nadie conoce y que no hace falta (a JPQL le da igual el salto de línea final).
- La misma condición de 2 líneas (¿es una violación de `UNIQUE`?) se repite en el `save` de los 3 repositories.
- `ApiResponse.of(null, "Provincia borrada")`: el `null` suelto obliga a mirar la firma.
- `internalErrorDescription(ex)` parece que solo arma un texto, pero también genera una referencia y escribe en el log.
- La comprobación de `null` del código se escribe en un sentido en el use case y al revés en el service; 2 services usan `orElse` y el tercero `orElseGet`; el total de páginas se calcula en un mapper y no en el record que lo tiene.
- `Pagina` (`contenido`, `numero`, `tamano`…) es un concepto técnico, y la convención del proyecto pone en español solo los conceptos del dominio. Además obliga a `MunicipioMapper` a tener 4 `@Mapping` para pasar a `Pagination`, que ya está en inglés.

Al acabar, cada una de esas cosas se lee sin explicación, el comportamiento no cambia (es un refactor) y el JSON que recibe el frontend es el mismo, byte a byte.

## Contexto

Rutas abreviadas: `M/` = `backend/src/main/java/com/hg/factory/`, `T/` = `backend/src/test/java/com/hg/factory/`, `R/` = `M/territorios/internal/persistence/repository/`.

- **`exists*` de los DAO**: `R/dao/impl/ComunidadDaoImpl.java` `existsById`; `R/dao/impl/ProvinciaDaoImpl.java` `existsById` y `existsByComunidad`; `R/dao/impl/MunicipioDaoImpl.java` `existsById`. `MunicipioDaoImpl.existsByProvincia` ya es `return countByProvincia(provinciaId) > 0;` y no cambia. Ningún test llega a los DAO (los services mockean los repositories).
- **Text blocks con `\` final**: `MunicipioDaoImpl` (`findPage`, `findPageByProvincia`, `findPageByComunidad`, `findLastCodigoByProvincia`) y `ProvinciaDaoImpl` (`findAll`, `findByComunidad`).
- **Violación de `UNIQUE`**: el `catch (DataIntegrityViolationException ex)` del `save` de `R/impl/ComunidadRepositoryImpl.java`, `ProvinciaRepositoryImpl.java` y `MunicipioRepositoryImpl.java`. Lo prueban `T/territorios/internal/persistence/repository/impl/*RepositoryImplTest.java` (la violación de `UNIQUE` da `CodigoAlreadyExistsException`; otra violación se relanza con `isSameAs`).
- **`ApiResponse`**: `M/shared/response/ApiResponse.java`, con `of(T)`, `of(T, String)`, `page(List<T>, Pagination)` y `error(List<ErrorMessage>)`. `data` lleva `@JsonInclude(ALWAYS)`, así que `data: null` sigue saliendo en el JSON. Los 3 `delete` de `M/territorios/internal/controller/{Comunidad,Provincia,Municipio}Controller.java` devuelven `ResponseEntity<ApiResponse<Void>>` con `ApiResponse.of(null, "…")`. Ningún test los usa.
- **`GlobalExceptionHandler`**: `M/shared/handler/GlobalExceptionHandler.java`; `internalErrorDescription` se declara una vez y se usa en `handleUnexpected` y `handleExceptionInternal`. Ningún test ni página de la wiki lo nombra.
- **Null y `orElse`**: los use cases (`M/territorios/internal/application/usecase/impl/*UseCaseImpl.java`) hacen `command.codigo() == null ? null : new XxxCodigo(command.codigo())`; los services (`M/territorios/internal/domain/service/impl/*ServiceImpl.java`) hacen `codigo != null ? codigo : nextCodigo(…)`. `nextCodigo` usa `.orElse(XxxCodigo.first())` en Comunidad y Provincia y `.orElseGet(() -> MunicipioCodigo.first(provincia.getCodigo()))` en Municipio. Los tests de los services (`findLastCodigo` vacío, `"05"`, `"99"` y `never()` cuando llega código) siguen valiendo.
- **`Pagina`**: `M/shared/domain/Pagina.java`, `record Pagina<T>(List<T> contenido, int numero, int tamano, long totalElementos, int totalPaginas)`. La usan `MunicipioRepository`, `MunicipioService(Impl)`, `MunicipioRepositoryImpl`, `MunicipioEntityMapper.toPagina` (que calcula `(int) Math.ceilDiv(total, size)`) y `MunicipioUseCaseMapper.toPaginaResult`, que da `MunicipioPaginaResult` (`M/territorios/internal/application/usecase/dto/`, mismos 5 campos en español). `MunicipioUseCase(Impl)` y `MunicipioController` usan `MunicipioPaginaResult`. `MunicipioMapper.toPagination` lleva 4 `@Mapping` (`number`←`numero`, `size`←`tamano`, `totalElements`←`totalElementos`, `totalPages`←`totalPaginas`).
- **Tests que nombran `Pagina`**: `T/territorios/internal/persistence/mapper/MunicipioEntityMapperTest.java` (`@Nested class ToPagina`, 4 casos que comprueban `totalPaginas`: (0,10,0), (0,10,20), (0,10,21), (2,25,100)), `T/territorios/internal/application/mapper/MunicipioUseCaseMapperTest.java`, `T/territorios/internal/application/usecase/impl/MunicipioUseCaseImplTest.java`, `T/territorios/internal/domain/service/impl/MunicipioServiceImplTest.java` y `T/territorios/internal/controller/mapper/MunicipioMapperTest.java`.
- **El JSON no cambia con el renombrado**: las claves de la página salen de `M/shared/response/Pagination.java` (`number`, `size`, `totalElements`, `totalPages`), que no se toca. `Pagina` y `MunicipioPaginaResult` no salen del backend.
- **Contrato**: `backend/src/main/resources/openapi/territorios.yaml` declara el esquema `MunicipioPaginaApiResponse` (propiedades `data`, `messages`, `pagination`) y lo usan los 3 listados de municipios. `backend/pom.xml` tiene `<schemaMapping>MunicipioPaginaApiResponse=…ApiResponse<List<MunicipioResponse>></schemaMapping>`: si se renombra el esquema y no el mapping, el generador crea una clase nueva y el controller no compila. El frontend no usa ese nombre (`frontend/src/app/api/api.ts` solo tiene `Pagination`).
- **ArchUnit**: ninguna regla de `T/ArchitectureArchTest.java` impide un método estático en un record de `shared.domain` o `shared.response`, ni que `persistence` use `shared.domain`.
- **Órdenes** (desde `backend/`, con JDK 25): `mvn spotless:apply` formatea; `mvn package` comprueba el formato, compila, genera desde OpenAPI y pasa los tests unitarios y de arquitectura (ADR-28).
- No hay tests de API con Playwright en el repositorio, aunque `agents_wiki/backend/testing.md:14` nombra `npm run test:api`.

## Tareas

Cada tarea es **1 commit**. Antes de cada commit: `mvn spotless:apply` y `mvn package` desde `backend/`, que tiene que pasar. Los tests no se cambian salvo en la tarea 7 (solo nombres). La wiki de cada tarea va en su commit.

- [✅] **1. `exists*` de los DAO con una variable `count`.** En `ComunidadDaoImpl.existsById`, `ProvinciaDaoImpl.existsById`, `ProvinciaDaoImpl.existsByComunidad` y `MunicipioDaoImpl.existsById`, la consulta se guarda en `long count` y se devuelve `count > 0`:
  ```java
  @Override
  public boolean existsById(Long id) {
      long count = entityManager
              .createQuery("select count(c) from ComunidadEntity c where c.id = :id", Long.class)
              .setParameter("id", id)
              .getSingleResult();
      return count > 0;
  }
  ```
  `MunicipioDaoImpl.existsByProvincia` no cambia. Hecho cuando ningún `> 0` queda solo en una línea en `R/dao/impl/` y `mvn package` pasa.

- [✅] **2. Text blocks de JPQL sin la `\` final.** En los 6 text blocks de `MunicipioDaoImpl` y `ProvinciaDaoImpl`, la última línea de la consulta pierde la `\` (`order by m.codigo\` → `order by m.codigo`). Nada más cambia. Hecho cuando `grep -rn '\\$' R/dao/impl` no da nada y `mvn package` pasa.

- [✅] **3. `isUniqueViolation(ex)` en cada repository.** En `ComunidadRepositoryImpl`, `ProvinciaRepositoryImpl` y `MunicipioRepositoryImpl`, la condición del `catch` pasa a un método `private static boolean isUniqueViolation(DataIntegrityViolationException ex)` al final de la clase, uno en cada clase (no compartido):
  ```java
  } catch (DataIntegrityViolationException ex) {
      if (isUniqueViolation(ex)) {
          throw new CodigoAlreadyExistsException("la provincia", provincia.getCodigo().valor());
      }
      throw ex;
  }

  private static boolean isUniqueViolation(DataIntegrityViolationException ex) {
      return ex.getCause() instanceof ConstraintViolationException cause
              && cause.getKind() == ConstraintKind.UNIQUE;
  }
  ```
  Hecho cuando los 3 `save` llaman a `isUniqueViolation` y los `*RepositoryImplTest` pasan sin cambios.

- [✅] **4. `ApiResponse.info(String)` en los borrados.** En `ApiResponse`, tras los `of`:
  ```java
  public static ApiResponse<Void> info(String info) {
      return new ApiResponse<>(null, new Messages(info, null), null);
  }
  ```
  Los 3 `delete` de los controllers pasan a `return ResponseEntity.ok(ApiResponse.info("Provincia borrada"));` (con su texto de siempre). Wiki: `agents_wiki/backend/architecture.md:143` añade «y `ApiResponse.info(info)` en un borrado, sin `data`». Hecho cuando no queda ningún `ApiResponse.of(null` en `src/main`, `mvn package` pasa y un `DELETE` sigue respondiendo `{"data":null,"messages":{"info":"…"}}`.

- [✅] **5. `internalErrorDescription` pasa a `logUnexpected`.** En `GlobalExceptionHandler`, renombrar el método y sus 2 llamadas; el cuerpo no cambia y no se parte en dos. Hecho cuando `internalErrorDescription` no aparece en el repositorio y `mvn package` pasa.

- [✅] **6. Null y `orElseGet` coherentes.** En los 3 `*ServiceImpl.create`: `XxxCodigo assignedCodigo = codigo == null ? nextCodigo(…) : codigo;` (el mismo sentido que el use case, que no cambia). En `ComunidadServiceImpl.nextCodigo` y `ProvinciaServiceImpl.nextCodigo`: `.orElseGet(XxxCodigo::first)`. `MunicipioServiceImpl.nextCodigo` ya usa `orElseGet` y no cambia. Hecho cuando no queda `codigo != null ?` ni `.orElse(` en `M/territorios/internal/domain/service/impl/` y los tests de los services pasan sin cambios.

- [✅] **7. `Pagina` pasa a `Page`, en inglés.** Renombrado sin cambios de comportamiento:
  - `M/shared/domain/Pagina.java` → `Page.java`: `public record Page<T>(List<T> content, int number, int size, long totalElements, int totalPages) {}`.
  - `MunicipioPaginaResult` → `MunicipioPageResult(List<MunicipioResult> content, int number, int size, long totalElements, int totalPages)`.
  - `MunicipioUseCaseMapper.toPaginaResult` → `toPageResult`; `MunicipioEntityMapper.toPagina` → `toPage`. Las variables y parámetros `pagina` pasan a `page`; si choca con el parámetro `int page`, `result` o el nombre que se lea mejor en ese método.
  - `MunicipioMapper.toPagination` pierde sus 4 `@Mapping` (los nombres ya coinciden) y su import de `Mapping` si sobra.
  - Todos los usos: `MunicipioRepository`, `MunicipioRepositoryImpl`, `MunicipioService(Impl)`, `MunicipioUseCase(Impl)`, `MunicipioController`.
  - Contrato: en `territorios.yaml`, el esquema `MunicipioPaginaApiResponse` → `MunicipioPageApiResponse` y sus 3 `$ref`; en `backend/pom.xml`, su `<schemaMapping>` con el nombre nuevo (sin tocar el resto del pom).
  - Tests: solo nombres, mismos valores y asserts. `@Nested class ToPagina` → `ToPage`, los `@DisplayName` y nombres de método con «totalPaginas»/«Paginas» → «totalPages»/«Pages», las variables `pagina` → `page`, y `new Pagina<>(…)`/`new MunicipioPaginaResult(…)` con los tipos nuevos, en los 5 tests del Contexto.
  - Wiki: «Pagina» → «Page» y `XxxPaginaResult` → `XxxPageResult` en `agents_wiki/backend/architecture.md` (líneas 15, 52 y 143), `persistence.md` (16), `ADR.md` (ADR-22, líneas 159-161: solo los nombres, la decisión es la misma), `modular-monolith.md` (55 con `MunicipioPageApiResponse`, 99, 164 y 243) y `testing.md` (114 y 125).
  Hecho cuando `grep -rn -i 'pagina' backend/src agents_wiki/backend` no da nada (salvo texto en español de la wiki que no es un nombre del código), `mvn package` pasa, Swagger UI muestra `MunicipioPageApiResponse` y `GET /api/municipios?page=0&size=10` responde con el mismo JSON que antes.

- [✅] **8. `Page.of` calcula `totalPages`.** En `Page`:
  ```java
  public static <T> Page<T> of(List<T> content, int number, int size, long totalElements) {
      return new Page<>(content, number, size, totalElements, (int) Math.ceilDiv(totalElements, size));
  }
  ```
  `MunicipioEntityMapper.toPage` pasa a `return Page.of(toModels(entities), page, size, total);` y mantiene su firma. No se añaden tests: los 4 casos de `ToPage` de `MunicipioEntityMapperTest` cubren el cálculo a través de `Page.of`. Wiki: `persistence.md:16` dice que `toPage` monta la página con `Page.of`, que calcula `totalPages`; `testing.md:125` dice que `toPage` comprueba el cálculo de `Page.of`. Hecho cuando `Math.ceilDiv` solo aparece en `Page.java` y `mvn package` pasa.

- [✅] **9. Comprobar que todo funciona.** Desde `backend/`: `mvn spotless:check` y `mvn package` pasan. Desde la raíz, con la aplicación arrancada (`dev.py` o `docker compose up -d --build`): `GET /api/comunidades`, `GET /api/municipios?page=0&size=10` y el `DELETE` de un territorio de prueba creado antes responden como antes de la tarea 1 (mismas claves, `data: null` en el borrado); el frontend lista municipios y pagina igual.

- [✅] **10. Revisar la wiki** con el skill k-wiki y su index check: que los cambios de las tareas 4, 7 y 8 están y que ninguna página nombra `Pagina`, `MunicipioPaginaResult`, `toPagina`, `toPaginaResult` ni `MunicipioPaginaApiResponse`.

## Decisiones

- **Se continúa el plan del issue 33**, en su carpeta y su rama: es el mismo objetivo.
- **1 commit por mejora**, con `mvn spotless:apply` y `mvn package` antes de cada uno y su cambio de la wiki dentro: diffs pequeños, fáciles de explicar y de revertir por separado.
- **`ApiResponse.info(…)`**, por el campo que rellena (`messages.info`), pareja de `ApiResponse.error(…)`.
- **`logUnexpected(ex)`**, un solo método que dice su efecto principal y hace pareja con `handleUnexpected`.
- **`isUniqueViolation` privado en cada repository**, 3 copias: cada clase se lee sola y el proyecto ya repite así por recurso; un helper común añadiría una clase, y en `shared` haría depender a `shared` de Hibernate.
- **`Page<T>(content, number, size, totalElements, totalPages)`**: concepto técnico, en inglés según la convención de nombres, con los mismos nombres que `Pagination`. El proyecto no usa el `Page` de Spring Data.
- **El renombrado llega a toda la cadena**: `MunicipioPageResult`, `toPageResult`, `toPage` y el esquema `MunicipioPageApiResponse` del contrato. El JSON no cambia.
- **`Page.of` calcula `totalPages`** y lo usan los mappers; los listados paginados futuros no repiten el `ceilDiv`.
- **Sin tests nuevos**: los que hay cubren el comportamiento, y que pasen sin cambios (salvo nombres en la tarea 7) prueba que es un refactor.

Ninguna es candidata a ADR: son nombres y formas de escribir, no reglas que condicionen cambios futuros. ADR-22 solo cambia de nombres.

## Documentación

- `agents_wiki/backend/architecture.md`: línea 15, `Pagina` → `Page` en `shared.domain`; línea 52, `XxxPaginaResult` → `XxxPageResult`; línea 143, `Pagina` → `Page` y se añade `ApiResponse.info(info)` para un borrado (tareas 4 y 7).
- `agents_wiki/backend/persistence.md`: línea 16, `Pagina<Modelo>` → `Page<Modelo>`, `toPagina` → `toPage`, que monta la página con `Page.of`, que calcula `totalPages` (tareas 7 y 8).
- `agents_wiki/backend/ADR.md`: ADR-22 (líneas 159-161), `Pagina` → `Page` y `XxxPaginaResult` → `XxxPageResult`; la decisión no cambia (tarea 7).
- `agents_wiki/backend/modular-monolith.md`: línea 55, `MunicipioPaginaApiResponse` → `MunicipioPageApiResponse`; árbol de clases (99 `Pagina.java` → `Page.java`, 164 `MunicipioPaginaResult.java` → `MunicipioPageResult.java`); línea 243, `Pagina<Municipio>` → `Page<Municipio>` y `MunicipioPaginaResult` → `MunicipioPageResult` (tarea 7).
- `agents_wiki/backend/testing.md`: línea 114, `toPagina` → `toPage`; línea 125, `MunicipioEntityMapper.toPage`, que comprueba el total de páginas que calcula `Page.of`, y `MunicipioUseCaseMapper.toPageResult` (tareas 7 y 8).

## Dudas pendientes

Nada.

## Descartado

- Un `isUniqueViolation` común (clase en `persistence` o en `shared`): añade una clase que explicar, y en `shared`, una dependencia de Hibernate.
- Partir `internalErrorDescription` en `logUnexpected` + `unexpectedMessage`: un método y una variable más en los 2 sitios que lo usan.
- `logAndDescribe(ex)`: más largo y no dice qué clase de error.
- `ApiResponse.message(…)` (no dice qué lista de mensajes rellena) y `ApiResponse.empty(…)` (esconde que lleva mensaje).
- Dejar el cálculo del total de páginas en el mapper: cada listado paginado futuro lo repetiría.
- Un `PaginaTest`/`PageTest` nuevo, moviendo o duplicando los casos de `toPagina`: los casos actuales ya lo cubren, y `shared` no tiene tests unitarios.
- `PageOf<T>` y `ResultPage<T>` como nombre: raros o confundibles con `XxxResult`.
- Renombrar solo `Pagina` y dejar `MunicipioPaginaResult`, `toPaginaResult` y el contrato: mezcla `Page` y `Pagina` y mantiene los 4 `@Mapping`.
- Un solo commit para todo: mezcla 8 cambios sin relación en un diff.

## Fuera de alcance

- Los handlers repetidos de `TerritoriosExceptionHandler` (`DomainValidationException`, `NotFoundException`, `BusinessException`): los decide ADR-11.
- Los nombres en español del frontend (`pagina`, `tamano` en `hg-paginador` y `paginacion.ts`): no dependen del backend y siguen sus convenciones.
- Los pasos `command` / `result` / `response` de los controllers: ya decididos en [tareas.md](tareas.md).
- Los use cases (`command.codigo() == null ? null : …`) no cambian; solo los services se alinean con ellos.
- Los tests, salvo los nombres de la tarea 7.
