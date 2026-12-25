---
description: Tareas del issue 33 — Spotless con google-java-format AOSP a 120 columnas comprobado en mvn package (no en Docker), .editorconfig en la raíz, controllers de territorios en pasos command/result/response, métodos privados de datos de prueba en cada test, y ADR-28 con 4 páginas de la wiki.
---

# Tareas · Formatea el backend para que se lea mejor (issue 33)

Que el código del backend se lea de arriba abajo y se pueda defender en directo: líneas de 120 caracteres como máximo con un formato que nadie mantiene a mano, controllers sin llamadas anidadas y tests sin datos repetidos.

## Intención

El código se defiende ante un tribunal en directo, así que tiene que leerse a la primera. Hoy el backend no tiene formateador ni límite de línea: hay 182 líneas de más de 120 caracteres en 23 ficheros (casi todas en los tests de territorios) e imports desordenados en varios ficheros. Los controllers anidan hasta 4 llamadas en una línea (`ApiResponse.of(mapper.toResponse(useCase.update(id, mapper.toCommand(request))), "…")`), que se leen de dentro a fuera. En los tests, los mismos objetos se escriben una y otra vez (`Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"))` sale 40 veces, en 14 ficheros).

Al acabar: `mvn package` falla si hay Java sin formatear, `mvn spotless:apply` lo arregla, los 3 controllers de territorios siguen todos el mismo patrón de pasos con nombre, y cada clase de test tiene sus datos repetidos en métodos privados con nombres que se leen como frases. El comportamiento no cambia: es un refactor.

## Contexto

- `backend/pom.xml`: Spring Boot 4.2.0, Java 25, plugins maven-compiler (MapStruct), openapi-generator 7.28.0 (genera en `target/generated-sources/openapi`, fuera de `src/`) y spring-boot. Ningún plugin de formato ni de estilo.
- `backend/Dockerfile:7-8`: `mvn -B -q -DskipTests package`. No hay CI (`.github/` no existe). La wiki usa `mvn package` como orden de build y tests (`agents_wiki/backend/technology.md:33`, `backend/testing.md`).
- Spotless (comprobado en su documentación): `spotless:check` se ata por defecto a `verify`; se puede atar a otra fase con `<phase>`. `<googleJavaFormat>` admite `<style>AOSP</style>`, `<reorderImports>` (con AOSP hace falta para el orden de imports de AOSP), `<formatJavadoc>` y `<maxLineLength>` (desde google-java-format 2.0.0). `-Dspotless.check.skip=true` salta solo el check. `<removeUnusedImports/>` quita imports sin usar.
- Raíz del repositorio: no hay `.editorconfig`. `frontend/.editorconfig` tiene `root = true` y 2 espacios: no le afecta uno nuevo en la raíz.
- Controllers: `backend/src/main/java/com/hg/factory/territorios/internal/controller/` — `ComunidadController`, `ProvinciaController`, `MunicipioController`. Usan `XxxUseCase` (devuelve `XxxResult`, `XxxPaginaResult` en municipios; recibe `XxxCreateCommand`/`XxxUpdateCommand`) y `XxxMapper` (`toCommand`, `toResponse`, `toResponses`, `toPagination`). `MunicipioController.pageResponse(...)` ya es un helper privado de los listados paginados.
- Tests: 23 clases, 22 en `backend/src/test/java/com/hg/factory/territorios/internal/` más `ArchitectureArchTest`. Ninguna usa `@BeforeEach` ni `@InjectMocks`; cada test crea la clase probada con `new` (la regla de `agents_wiki/backend/testing.md:111`, que se mantiene). Datos que más se repiten: `Comunidad.reconstitute(1L, …"Andalucía")` (40), `new ComunidadResult(1L, "01", "Andalucía")` (25), `new ProvinciaResult(4L, "04", "Almería", …)` (19), `Provincia.reconstitute(4L, …"Almería", …)` (21), `new MunicipioResult(…)` (15). Los que más líneas largas tienen: `MunicipioServiceImplTest` (32), `MunicipioUseCaseImplTest` (29), `ProvinciaServiceImplTest` (21), `MunicipioRepositoryImplTest` (18).
- La wiki dice hoy en `agents_wiki/backend/testing.md` («Datos de prueba»): «No hay builders, fixtures ni helpers compartidos para los datos de prueba». Los métodos privados de cada clase no son compartidos, pero la sección se reescribe para decirlo.
- Imports fuera de orden hoy: `shared/response/ApiResponse.java`, `ErrorMessage.java`, `Messages.java` (static después de los normales), los 3 `XxxRepositoryImpl` y varios tests. Los arregla el formateador.

## Tareas

- [✅] **1. Controllers en pasos con nombre.** En `ComunidadController`, `ProvinciaController` y `MunicipioController`, cada método que llama al caso de uso lo hace en pasos, una línea cada uno, con las variables `command`, `result` y `response` y su tipo explícito (sin `var`):
  ```java
  MunicipioUpdateCommand command = mapper.toCommand(request);
  MunicipioResult result = useCase.update(id, command);
  MunicipioResponse response = mapper.toResponse(result);
  return ResponseEntity.ok(ApiResponse.of(response, "Municipio actualizado"));
  ```
  - `get`: `result` = `useCase.get(id)`, `response` = `mapper.toResponse(result)`, `return ResponseEntity.ok(ApiResponse.of(response));`.
  - `list` sin paginar (comunidades, provincias): `List<XxxResult> results` y `List<XxxResponse> responses` con `mapper.toResponses(results)`.
  - `create`: como update, con `ResponseEntity.status(HttpStatus.CREATED).body(...)`.
  - Los listados paginados de municipios: `MunicipioPaginaResult result = useCase.list…(…); return pageResponse(result);`. `pageResponse` se queda.
  - `delete` no cambia.
  Hecho cuando ningún método de los 3 controllers anida una llamada a `mapper` o `useCase` dentro de otra, y `mvn package` pasa.

- [✅] **2. Métodos privados de datos de prueba.** En cada clase de test de `backend/src/test/java/com/hg/factory/territorios/internal/` que repite un mismo objeto 2 o más veces, se sustituye por un método `private static` al final de la clase (tras los `@Nested`), sin parámetros. Nombre: el lugar en camelCase sin tildes si devuelve el modelo de dominio (`andalucia()`, `almeria()`, `abla()`), y el lugar más el tipo si devuelve otro (`andaluciaResult()`, `almeriaResponse()`, `almeriaEntity()`, `almeriaSummary()`, `ablaCommand()`). Un método puede usar otro (`almeriaResult()` llama a `andaluciaResult()`). Reglas:
  - La clase probada se sigue creando con `new` en cada test, sin `@BeforeEach` ni `@InjectMocks`.
  - Los datos que solo usa un test se quedan en ese test.
  - Si un test necesita una variante (otro id, otro nombre), se escribe en el test, no se añaden parámetros al método.
  - No hay clases de datos compartidas entre clases de test.
  - Los valores no cambian: los asserts tienen que seguir comprobando lo mismo.
  Hecho cuando `Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"))` y los demás objetos repetidos aparecen como mucho una vez por clase, y `mvn package` pasa con los mismos tests.

- [✅] **3. `.editorconfig` en la raíz.** Crear `/.editorconfig`:
  ```ini
  root = true

  [*]
  charset = utf-8
  insert_final_newline = true
  trim_trailing_whitespace = true

  [*.{java,xml}]
  indent_style = space
  indent_size = 4

  [*.java]
  max_line_length = 120

  [*.md]
  trim_trailing_whitespace = false
  ```
  Sin `end_of_line` (la aplicación también se arranca en Windows). `frontend/.editorconfig` no se toca.

- [✅] **4. Spotless en el pom.** En `backend/pom.xml`, añadir `com.diffplug.spotless:spotless-maven-plugin` (última versión estable; comprobar que google-java-format corre con Java 25) con:
  - `<java>` sobre `src/main/java/**/*.java` y `src/test/java/**/*.java`.
  - `<googleJavaFormat>` con `<style>AOSP</style>`, `<reorderImports>true</reorderImports>`, `<formatJavadoc>true</formatJavadoc>`, `<maxLineLength>120</maxLineLength>` y `<reflowLongStrings>false</reflowLongStrings>`.
  - `<removeUnusedImports/>`.
  - Una `execution` con el goal `check` en la fase `validate`, para que lo pase `mvn package`.
  Nada de `pom.xml`, YAML ni de `target/`. Hecho cuando `mvn spotless:check` falla sobre el código actual y lista ficheros.

- [✅] **5. Dockerfile sin el check.** En `backend/Dockerfile`, la orden pasa a `mvn -B -q -DskipTests -Dspotless.check.skip=true package`. Hecho cuando `docker compose build backend` termina bien.

- [✅] **6. Aplicar el formato, en un commit aparte.** Con las tareas 1-5 hechas y su commit, ejecutar `mvn spotless:apply` desde `backend/` y hacer un commit solo con su resultado, sin otros cambios. Los strings largos (la JPQL de `MunicipioDaoImpl`, los `.because("…")` de `ArchitectureArchTest`) no se parten a mano.

- [✅] **7. Comprobar que todo funciona.** Desde `backend/`: `mvn package` pasa (check de Spotless, tests unitarios y de arquitectura); `mvn spotless:check` pasa; meter a propósito un espacio de más en un `.java` hace fallar `mvn package` con el nombre del fichero (y se deshace); `grep -rnE '.{121,}' --include=*.java src` solo da strings literales. Desde la raíz, `docker compose up -d --build` arranca el backend y `GET /api/comunidades` responde como antes.

- [✅] **8. Actualizar la wiki**, con el skill k-wiki y su index check, según la sección «Documentación».

## Decisiones

- **google-java-format en estilo AOSP, a 120 columnas, con Javadoc formateado e imports ordenados y sin los que sobran.** Es el más usado y documentado, y fácil de explicar; AOSP da los 4 espacios que ya usa el código. **Candidata a ADR** (`agents_wiki/backend/ADR.md`).
- **`spotless:check` en `mvn package` (fase `validate`), no en Docker.** El proyecto usa `mvn package`, no `verify`; el formato se vigila al programar, no al desplegar. Parte del mismo ADR.
- **Los controllers siguen todos el patrón de pasos `command` / `result` / `response`**, también get y list: los 3 se leen igual y se explican una vez. Los nombres dicen la capa del objeto, en inglés como los demás nombres técnicos. Se documenta en `architecture.md`; no es un ADR.
- **Los tests mantienen `new` en cada test** (regla de `testing.md`) y solo ganan métodos privados de datos, en cada clase. Nombres: lugar para el modelo de dominio, lugar + tipo para los demás.
- **`.editorconfig` raíz sin fin de línea**, por Windows.
- **Spotless solo sobre Java**; los strings largos no se parten.
- **El formateador va en un commit propio y al final**, para que los cambios a mano se vean en el diff.

## Documentación

- `agents_wiki/backend/ADR.md`: ADR-28 nuevo:
  > ## ADR-28 · El formato del backend lo fija google-java-format AOSP a 120 columnas y lo comprueba mvn package
  >
  > **Contexto**: El backend no tenía formateador: había 182 líneas de más de 120 caracteres e imports desordenados, y el código se defiende leyéndolo en directo.
  > **Decisión**: Spotless con google-java-format en estilo AOSP (4 espacios), 120 columnas, Javadoc formateado, imports ordenados y sin los que sobran, sobre `src/main` y `src/test`. `spotless:check` va en la fase `validate`, así que `mvn package` falla con Java sin formatear, y `mvn spotless:apply` lo arregla. El Dockerfile lo salta con `-Dspotless.check.skip=true`.
  > **Alternativas descartadas**: Palantir Java Format, porque es menos conocido. Eclipse JDT con un fichero de reglas, porque hay que mantener y justificar cada regla. Dejar el check en `verify`, su fase por defecto, porque el proyecto usa `mvn package` y nadie lo pasaría.
  > **Consecuencias**: Nadie formatea a mano ni discute el formato; un cambio sin formatear rompe el build hasta lanzar `mvn spotless:apply`. Los strings literales pueden pasar de 120.
- `agents_wiki/backend/technology.md`: Spotless con su papel en la lista de librerías y herramientas; en «Comandos», `mvn spotless:apply` y que `mvn package` comprueba el formato (ADR-28).
- `agents_wiki/backend/testing.md`: «Datos de prueba» se reescribe: los objetos que se repiten en una clase van en métodos `private static` sin parámetros al final de esa clase, con la regla de nombres; no hay clases de datos compartidas; la clase probada se sigue creando con `new` en cada test.
- `agents_wiki/backend/architecture.md`: en los controllers, el patrón de pasos `command` / `result` / `response`, sin llamadas anidadas.
- `agents_wiki/common/deployment.md`: el Dockerfile compila sin tests y sin el check de formato.
- `agents_wiki/common/technology.md`: en «Calidad del código», el formato del backend con Spotless (ADR-28).

## Dudas pendientes

Nada.

## Descartado

- `@InjectMocks` o la clase probada en un campo creado en `@BeforeEach`: la wiki pide ver en cada test qué recibe la clase.
- Clases de datos compartidas entre tests (fixtures, builders): la wiki no las quiere; los métodos privados bastan.
- Parámetros en los métodos de datos: las variantes se escriben en el test.
- Nombres de método siempre con lugar + tipo (`andaluciaComunidad()`): más largos sin necesidad.
- Variables con el nombre de la entidad (`municipio`) en los controllers: deja una llamada anidada en cada paso.
- Separar en pasos solo create y update: los 3 controllers se leerían de 2 formas.
- Palantir Java Format y Eclipse JDT (ver ADR-28).
- `spotless:check` en `verify` o comprobar también en Docker.
- Partir los Javadoc a mano: el formateador lo hace y vigila los futuros.

## Fuera de alcance

- Formatear `pom.xml` (sus `schemaMappings` están mal sangrados), el YAML de OpenAPI y cualquier fichero que no sea Java.
- Partir los strings largos (JPQL, `.because(...)` de ArchUnit).
- El frontend: tiene su propio `.editorconfig` y `.prettierrc`.
- CI: el proyecto no tiene.
