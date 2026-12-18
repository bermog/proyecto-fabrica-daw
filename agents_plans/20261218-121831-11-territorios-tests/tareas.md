---
description: Tareas del issue 11 (tarea 7 del sprint 1) en 2 fases — primero la convención de tests en la wiki y la clase ArchitectureArchTest con las reglas de 29c21c0 que tienen clases, después los tests unitarios de territorios con JUnit 5 y Mockito, sin Spring ni base de datos, escritos con do-test.
sources:
  - resource: /agents_plans/roadmap.md
  - resource: /agents_wiki/backend/testing.md
---

# Tareas de los tests del backend

El backend vuelve a tener tests: una clase de tests de arquitectura con ArchUnit y Spring Modulith, y tests unitarios de `territorios` con JUnit 5 y Mockito, que pasan en `mvn package`.

## Intención

El issue #11 es la tarea 7 del sprint 1 del [roadmap](../roadmap.md): tests unitarios de `territorios` y tests de arquitectura. En el sprint 1, «hecho» incluye que, al cerrar esta tarea, pasan los tests unitarios y de arquitectura del backend.

Situación de partida:
- El backend no tiene ningún test desde `d6abd69` (#2). Los 4 tests de arquitectura del esqueleto se borraron porque fallaban sin clases que comprobar, y el plan del backend base dejó su recuperación para más adelante.
- `mvn package` no comprueba nada. Una dependencia entre capas mal puesta o un fallo en una regla de territorios no se nota hasta probarlo a mano.
- Ahora `territorios` está completo, así que casi todas las reglas de arquitectura tienen clases que comprobar.

Qué se quiere al acabar:
- Las reglas de territorios están protegidas por tests unitarios antes de sumar más módulos y Pitest en el sprint 2: el código generado, el borrado con hijos, los 404 y el código repetido.
- La arquitectura de módulos y capas se comprueba en cada build.
- La forma de los tests queda escrita en la wiki, porque el código se defiende ante un tribunal y los tests tienen que leerse sin explicación.

## Contexto

Todo esto se ha comprobado leyendo el código en `develop` (commit `1441c29`).

**Herramientas** ([pom.xml](/backend/pom.xml)):
- Ya tiene `spring-boot-starter-test`, que trae JUnit 5, Mockito y AssertJ (l.75-79), `spring-modulith-starter-test` (l.80-84) y `archunit-junit5` 1.5.1 (l.24 y l.85-90). No hace falta ninguna dependencia nueva.
- No tiene Error Prone, Pitest ni Spring Security.
- No usa Lombok: los constructores están escritos a mano. Java 25 con records.
- `application.yml` exige variables de entorno sin valor por defecto, y no hay H2 ni Testcontainers. Un `@SpringBootTest` no arrancaría.
- ArchUnit, `ApplicationModules.verify()` y Mockito no necesitan el contexto de Spring ni la base de datos.

**Tests antiguos** (commit `29c21c0`, borrados en `d6abd69`):
- Están en `backend/src/test/java/com/woodam/factory/`, no en `com/hg/factory/` como dice [testing.md](/agents_wiki/backend/testing.md) (l.21).
- Hay que cambiar el paquete `com.woodam.factory` por `com.hg.factory`, y `MapStructConfig` está ahora en `com.hg.factory.shared.mapper.MapStructConfig`.
- **`ArchitectureTest`**: `ApplicationModules.of(FabricaApplication.class).verify()`.
- **`LayerArchitectureTest`**: tiene 5 reglas, todas con clases hoy:
  - `controllerNoUsaModelosDeDominio` (l.50);
  - `applicationYDomainNoUsanLosAdaptadores` (l.59);
  - `domainNoUsaOtrasCapas` (l.70);
  - `domainNoUsaJpa` (l.82);
  - `soloLosCasosDeUsoYSusMappersUsanDtosPublicosDeOtrosModulos` (l.92-115).
- **`ConventionArchitectureTest`**:
  - Tienen clases hoy:
    - `entidadesJpaSoloEnPersistence` (l.65);
    - `sinRelacionesJpaEntreModulos` (l.74), con los `@ManyToOne` de `ProvinciaEntity` y `MunicipioEntity`, del mismo módulo;
    - `modelosSinSettersPublicos` (l.83);
    - `losDtosPublicosSonRecords` (l.102);
    - `laRaizDeUnModuloSoloTieneSuApiYEventos` (l.112);
    - `todoMapperUsaLaConfiguracionComun` (l.127), sobre 9 `@Mapper`;
    - `controllerNoUsaRepositoriosServiciosNiPersistencia` (l.136);
    - `handlersEnSuCarpetaYConOrden` (l.146), sobre `TerritoriosExceptionHandler` y `GlobalExceptionHandler`;
    - `transaccionesSoloEnLosCasosDeUso` (l.165).
  - `domainSoloTieneSusCarpetas` (l.55) permite `model`, `service`, `repository`, `dto` y `mapper`, pero no `exception`. El código tiene `internal.domain.exception` y no tiene `dto` ni `mapper`, así que fallaría tal como está.
  - `lasClasesDtoEstanEnUnPaqueteDto` (l.93) no encuentra ninguna clase `*Dto`.
  - `securitySoloEnUsuarios` (l.156) pasa sin comprobar nada real, porque no hay paquete `security`.
- **`SecurityArchitectureTest`** importa `PreAuthorize` y no compila sin Spring Security.
- Los tests antiguos tienen métodos en español y algún `.because` sin ADR. [testing.md](/agents_wiki/backend/testing.md) pide métodos en inglés y que cada `.because` cite su ADR.

**Formato de los tests de arquitectura:**
- Es el del [tema 6 del proyecto](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:tema06) y el del skill do-test: una clase `*ArchTest` con un `JavaClasses` estático importado con `ImportOption.DoNotIncludeTests`, y un `@Test` por regla.
- Este plan lo adapta: `@DisplayName` y `.because(...)` en lugar de comentarios (decisión 5).

**Código de territorios** (`backend/src/main/java/com/hg/factory/territorios/internal/`):
- **Modelos** (`domain/model/Comunidad|Provincia|Municipio`): sin reglas propias. Constructor privado, `create(...)` con el id a null, `reconstitute(id, ...)`, `update(...)` que asigna los campos (también el padre) y getters (`Comunidad.java:12-26`, `Provincia.java:13-28`, `Municipio.java:13-28`).
- **Value objects** (`domain/model/vo`): records que validan en el constructor y lanzan `DomainValidationException`.
  - `ComunidadCodigo` y `ProvinciaCodigo`: `\d{2}`. `first()` es `"01"`. `next()` suma 1 y lanza `CodigoExhaustedException` después de `"99"` (`ComunidadCodigo.java:10-26`).
  - `MunicipioCodigo`: `\d{5}`. `first(ProvinciaCodigo)` es el código de la provincia seguido de `"001"`. `next()` incrementa los 3 últimos dígitos y lanza `CodigoExhaustedException` después de `xx999` (`MunicipioCodigo.java:10-28`).
  - `TerritorioNombre`: null, vacío, solo espacios o más de 100 caracteres dan `DomainValidationException` (`TerritorioNombre.java:9-13`).
- **Services** (`domain/service/impl`), donde están las reglas (ADR-23):
  - `ComunidadServiceImpl(ComunidadRepository, ProvinciaRepository)`:
    - `get` lanza `ComunidadNotFoundException`;
    - `create` usa el código dado o `findLastCodigo().map(next).orElse(first())`;
    - `update` hace `get`, `update` y `save`;
    - `delete` da 404 si no existe, `TerritorioHasChildrenException("La comunidad", "provincias")` si `existsInComunidad`, y si no, `delete` (l.31-63).
  - `ProvinciaServiceImpl(ProvinciaRepository, ComunidadRepository, MunicipioRepository)`:
    - `listByComunidad` comprueba primero que la comunidad existe;
    - `create` carga la comunidad (404 si no existe) y genera el código global;
    - `update` carga la provincia y después la comunidad nueva, que es el cambio de padre;
    - `delete` da 404 o `TerritorioHasChildrenException("La provincia", "municipios")` (l.39-78).
  - `MunicipioServiceImpl(MunicipioRepository, ProvinciaRepository)`:
    - `listByProvincia` da 404 si no existe la provincia;
    - `create` genera `findLastCodigoInProvincia(id).map(next).orElseGet(() -> first(provincia.getCodigo()))`;
    - `update` cambia el padre;
    - `delete` solo da 404, porque no tiene hijos (l.27-80).
  - Los services no comprueban el código repetido (ADR-25).
- **Use cases** (`application/usecase/impl`): `@Service @Transactional`, con constructor `(XxxService, XxxUseCaseMapper)`.
  - Convierten `String` en value objects con `new`: en `create`, un código null pasa como null y el service lo genera; en `update`, el código es obligatorio.
  - Delegan en el service y devuelven lo que da el mapper (`ComunidadUseCaseImpl.java:22-58`, `MunicipioUseCaseImpl.java:22-64`).
- **`TerritoriosModuleImpl`** (`application/TerritoriosModuleImpl.java:25-51`): `getComunidad`, `getProvincia` y `getMunicipio` devuelven `mapper.toSummary(useCase.get(id))`.
- **Repositories:** `ComunidadRepositoryImpl.save` (l.49-62), `ProvinciaRepositoryImpl.save` (l.65-79) y `MunicipioRepositoryImpl.save` (l.69-83).
  - Capturan `DataIntegrityViolationException`.
  - Si su causa es una `org.hibernate.exception.ConstraintViolationException` de tipo `UNIQUE`, lanzan `CodigoAlreadyExistsException("la comunidad" | "la provincia" | "el municipio", codigo)` (ADR-25). Si no, la relanzan.
  - Un id null crea con `mapper.toEntity`, y un id existente actualiza con `dao.findById(...).orElseThrow()` y `mapper.update`. Provincia y municipio enlazan el padre con `getReference` de su DAO.
- **Mappers con lógica escrita a mano:**
  - `MunicipioEntityMapper.toPagina(entities, page, size, total)` calcula `totalPaginas` con `Math.ceilDiv(total, size)` (l.30-32).
  - `MunicipioUseCaseMapper.toPaginaResult(pagina)` copia la página en `MunicipioPaginaResult` (l.23-30).
  - Las dos son métodos `default` de interfaces MapStruct con `componentModel = "spring"`. Su implementación generada (`MunicipioEntityMapperImpl`, `MunicipioUseCaseMapperImpl`) está en `target/generated-sources` y se puede crear con `new` desde un test del mismo paquete.

**Skill do-test** (`~/.claude/skills/do-test`):
- `unit create` y `arch create` lanzan un subagente que sigue la wiki cuando choca con el formato propio del skill. Por eso la wiki se reescribe antes de lanzarlo.
- `unit create` deja fuera, por defecto, las implementaciones de repository y para si se le nombran: el `intent` tiene que decir que el usuario ha decidido probar `XxxRepositoryImpl.save` con Mockito.
- Ante una regla de arquitectura que el código no cumple, `arch create` pregunta si se corrige el código o se congela con `FreezingArchRule`. Aquí no se congela nada (decisión 9).

## Fases

1. [Fase 1 · Tests de arquitectura](tareas-001.md): la convención de los tests en [testing.md](/agents_wiki/backend/testing.md) y `ArchitectureArchTest`, con el test de Spring Modulith y las reglas de ArchUnit que hoy tienen clases. `mvn package` pasa con ellas.
2. [Fase 2 · Tests unitarios](tareas-002.md): los tests unitarios de territorios (value objects, modelos, services, use cases, `TerritoriosModuleImpl`, los 2 mappers con lógica escrita a mano y el `save` de los 3 repositories) y la tarea 7 marcada en el roadmap. `mvn package` pasa con todos los tests.

## Decisiones

1. **Proyecto nuevo**, que parte del roadmap y de la página de tests de la wiki, sin continuar ningún plan anterior. La carpeta lleva el número del issue, `-11-`, puesto a mano: `planes.py nueva` daba `-0-` porque la sesión estaba en `develop`, y los demás planes llevan su issue.
2. **Solo `tareas.md`, sin `diseno.md`, repartido en 2 fases**: arquitectura primero y unitarios después. El diseño de los tests ya está en la wiki, y cada fase deja `mvn package` en verde.
3. **Alcance de los tests unitarios**: los 4 value objects, los 3 `XxxServiceImpl`, los 3 `XxxUseCaseImpl`, los 3 modelos, `TerritoriosModuleImpl`, `MunicipioEntityMapper.toPagina`, `MunicipioUseCaseMapper.toPaginaResult` y `XxxRepositoryImpl.save` (la traducción de `UNIQUE` a `CodigoAlreadyExistsException`, ADR-25). Todos sin Spring ni base de datos. Las reglas están en los value objects y los services, y el roadmap nombra los modelos y los use cases, así que entran todos.
4. **Forma de los tests unitarios:**
   - `@ExtendWith(MockitoExtension.class)` con `@Mock`, y la clase probada creada en el test con `new XxxServiceImpl(...)`, no con `@InjectMocks`, para que se vea qué recibe.
   - AssertJ, con `assertThatThrownBy` para las excepciones, y `@ParameterizedTest` para los value objects.
   - `<Clase>Test` en el mismo paquete que la clase.
   - Métodos en inglés con los sustantivos del dominio en español (ADR-03).
   - `@DisplayName` en inglés, con los sustantivos del dominio en español (ADR-03). Por ejemplo, `"A comunidad with provincias cannot be deleted"` o `"Without codigo, create takes the next after the last saved"`.
5. **Forma de los tests de arquitectura:**
   - Una sola clase, `ArchitectureArchTest`, en `backend/src/test/java/com/hg/factory/`, con un `JavaClasses` estático de `com.hg.factory` importado con `ImportOption.DoNotIncludeTests`, y un método `@Test` por regla, en inglés (ADR-03).
   - Las reglas son las de `29c21c0`: el `verify()` de Spring Modulith, las 5 de capas y las de convenciones que tienen clases, adaptando el paquete y `MapStructConfig`.
   - El `@DisplayName` de cada regla dice qué comprueba. Su `.because(...)` dice por qué, con su ADR y sus excepciones, y sale en el mensaje cuando falla. Los dos textos van en inglés, con los sustantivos del dominio en español.
   - Sin comentarios «Qué / Por qué»: repetirían el `@DisplayName` y el `.because`.
   - Ejemplo acordado:

     ```java
     @Test
     @DisplayName("controller does not use domain models")
     void controllerDoesNotUseDomainModels() {
         noClasses().that().resideInAPackage("..internal.controller..")
                 .should().dependOnClassesThat(resideInAPackage("..internal.domain.model..").and(not(ENUMS)))
                 .because("controller works only with DTOs (ADR-12); enums are allowed")
                 .check(clases);
     }
     ```
6. **`domainOnlyHasItsPackages`** permite exactamente los paquetes de hoy: `model`, `service`, `repository` y `exception`. Es más estricta que la antigua, y coincide con [Arquitectura](/agents_wiki/backend/architecture.md#errores), que pone las excepciones en `internal.domain.exception`.
7. **Reglas pospuestas:**
   - `lasClasesDtoEstanEnUnPaqueteDto` y `securitySoloEnUsuarios` se añaden cuando aparezca su primer paquete o clase (sprint 2), y queda escrito en `testing.md`. Una regla sin clases falla (ADR-06), y una que pasa sin comprobar nada no aporta.
   - `SecurityArchitectureTest` llega en el sprint 2, con Spring Security.
8. **Los tests se escriben con `/do-test arch create` y `/do-test unit create`**, pasándoles las reglas, las clases y los casos de cada tarea. do-test sigue la wiki cuando choca con su propio formato. Por eso la primera tarea de la fase 1 reescribe [testing.md](/agents_wiki/backend/testing.md) con el formato acordado. La wiki no nombra el tema 6 ni su web, solo el formato.
9. **Si un test destapa un fallo del código de producción**, la tarea queda en ❌ con el test, la regla o el caso y el mensaje. No se toca el código de producción ni se congela la regla: el arreglo se decide con el usuario.
10. **Comprobación:** `mvn package` en verde desde `backend/`, con un JDK 25 como `JAVA_HOME`.
11. **El plan marca la tarea 7 en el roadmap** al acabar la fase 2, como se hizo con la tarea 6.
12. **Sin ADR nuevo:** ADR-03, ADR-06 y la página de tests ya cubren estas decisiones.

## Documentación

Con el skill k-wiki del proyecto (`.claude/skills/k-wiki`) y su index check:

- **[Tests del backend](/agents_wiki/backend/testing.md)**, al empezar la fase 1 (tarea 1 de la fase 1):
  - Quitar «El backend no tiene ningún test…» y la referencia al commit `29c21c0` y a sus 4 clases. Con eso desaparece también la ruta errónea `com/hg/factory`, que en ese commit era `com/woodam/factory`.
  - **Tests de arquitectura:** una clase `ArchitectureArchTest` en `backend/src/test/java/com/hg/factory/`, con un `JavaClasses` estático de `com.hg.factory` importado con `ImportOption.DoNotIncludeTests`, y un `@Test` por regla.
    - El `@DisplayName` dice qué comprueba la regla, y el `.because(...)` por qué, con su ADR y sus excepciones. Los dos en inglés, con los sustantivos del dominio en español (ADR-03).
    - Sin comentarios que repitan el `@DisplayName` o el `.because`.
    - El test de Spring Modulith (`ApplicationModules.of(FabricaApplication.class).verify()`) es un método más de esa clase.
  - **Tests unitarios:** `<Clase>Test` en el paquete de la clase.
    - `@ExtendWith(MockitoExtension.class)` con `@Mock`, y la clase probada creada con `new`, sin `@InjectMocks`.
    - AssertJ, con `assertThatThrownBy`, y `@ParameterizedTest` para los value objects.
    - Métodos y `@DisplayName` en inglés, con los sustantivos del dominio en español.
    - Sin Spring ni base de datos.
  - **Tipos de test:** `mvn package` ejecuta los unitarios y los de arquitectura.
  - **Reglas pospuestas:** «las clases `*Dto` en un paquete `dto`» y «`security` solo en `usuarios`» entran con su primer paquete o clase (sprint 2). La regla de que cada endpoint lleva `@PreAuthorize` entra en el sprint 2 con Spring Security.
  - **Dominio:** los paquetes permitidos en `internal.domain` son `model`, `service`, `repository` y `exception`.
- **[Tests del backend](/agents_wiki/backend/testing.md)**, al acabar cada fase: las clases de test que existan (la fase 1, `ArchitectureArchTest` y sus reglas; la fase 2, los tests unitarios de territorios).
- **[Tecnología del backend](/agents_wiki/backend/technology.md)** (l.32): quitar «El backend no tiene tests», porque `mvn package` pasa los tests unitarios y de arquitectura.
- **[index.md](/agents_wiki/index.md):** si cambia la `description` de `testing.md` o la de `technology.md`, poner la misma en su línea.
- No hay ADR nuevo.

## Dudas pendientes

- **Subagentes anidados:** `/do-plan-aplicar` ejecuta cada tarea en un subagente, y `/do-test` lanza a su vez otro. Si desde la tarea no se puede lanzar `/do-test`, la tarea queda en ❌ y se pregunta al usuario. Que la tarea escriba los tests ella misma, siguiendo los ficheros de referencia de do-test y la wiki, no se ha decidido.

## Discrepancias con los planes anteriores

- **[Backend base](/agents_plans/20261210-120110-2-backend-base/tareas.md), [Territorios backend](/agents_plans/20261213-223901-6-territorios-backend/diseno.md) y [Clave natural](/agents_plans/20261215-200234-6-territorios-clave-natural/spec.md):**
  - Dejaban los tests para el «issue 5». Son el issue #11.
  - Dejaban Error Prone y Pitest para ese mismo issue. Según el [roadmap](../roadmap.md), pasan al sprint 2.
- **[Backend base](/agents_plans/20261210-120110-2-backend-base/tareas.md):** decía que se recuperaban los tests de arquitectura de `29c21c0`. Ahora sus reglas se pasan a una sola clase `ArchitectureArchTest` con otro formato.
- **Test antiguo `domainSoloTieneSusCarpetas`:** permitía `dto` y `mapper` en el dominio y no `exception`. Ahora la lista es `model`, `service`, `repository` y `exception`.
- **[Roadmap](../roadmap.md):** nombra `ArchitectureTest`, `LayerArchitectureTest` y `ConventionArchitectureTest`, y dice que la carpeta del plan es `AAAA-MM-DD-<issue>` con la cadena especificación → diseño → tareas. Este plan usa una sola clase `ArchitectureArchTest` y la carpeta `AAAAMMDD-HHMMSS-n-slug` con solo `tareas.md`. Del roadmap solo se marca la tarea 7.

Los planes anteriores no se tocan.

## Descartado

- **Continuar otra hoja de los planes:** es un issue nuevo que parte del roadmap.
- **Un `diseno.md`:** repetiría la página de tests de la wiki.
- **`@InjectMocks`:** esconde qué recibe la clase probada, y el código se defiende en directo.
- **Tests sin `@DisplayName`:** el informe de los tests no diría qué caso falla en lenguaje del dominio.
- **Las 3 clases antiguas (`ArchitectureTest`, `LayerArchitectureTest`, `ConventionArchitectureTest`):** se usa una sola clase `*ArchTest`, que es el formato del proyecto y de do-test.
- **Reescribir las reglas desde cero, o quedarse solo con las 6 del tema 6:** las reglas de `29c21c0` ya recogen la arquitectura del proyecto.
- **Comentarios «Qué / Por qué» sobre cada regla:** repiten el `@DisplayName` y el `.because`, y chocan con la regla de comentarios mínimos.
- **Solo `@DisplayName` sin `.because`:** el mensaje del fallo no diría el porqué.
- **`allowEmptyShould(true)`:** una regla que no encuentra clases tiene que fallar (ADR-06).
- **Corregir el código de producción, o congelar la regla, cuando un test falle:** se decide con el usuario.
- **`@SpringBootTest`, H2 o Testcontainers:** el alcance son tests sin Spring ni base de datos, y la aplicación no arranca sin sus variables de entorno.
- **Configurar Pitest ahora:** es del sprint 2.
- **Un ADR nuevo:** ADR-03, ADR-06 y la página de tests ya lo cubren.

## Fuera de alcance

- `SecurityArchitectureTest` y la regla «`security` solo en `usuarios`»: sprint 2.
- La regla «las clases `*Dto` en un paquete `dto`»: con su primera clase.
- Error Prone y Pitest: sprint 2.
- Tests de API y E2E: sprint 2.
- H2, Testcontainers y cualquier test con Spring o base de datos: los DAO, las entities, los controllers y los handlers.
- El frontend.
- Editar los planes anteriores.
