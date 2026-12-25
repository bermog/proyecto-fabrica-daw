---
description: Los tipos de test del backend con su herramienta, su carpeta y su comando, el formato de la clase ArchitectureArchTest con Spring Modulith y ArchUnit y el de los tests unitarios con JUnit 5, Mockito y AssertJ, qué cubren los tests unitarios de territorios, cómo se prueba un mapper de MapStruct, la agrupación con @Nested por método probado y en 3 grupos en ArchitectureArchTest, los nombres y el DisplayName, los paquetes permitidos del dominio, las reglas de arquitectura pospuestas y los datos de los tests unitarios. Leer cuando escribes, cambias, reparas o revisas un test del backend, o añades un paquete que cubre una regla de arquitectura.
---

# Tests del backend

## Tipos de test

| Tipo | Herramienta | Carpeta | Comando |
|------|-------------|---------|---------|
| Arquitectura | Spring Modulith y ArchUnit | backend/src/test/java/com/hg/factory, en `ArchitectureArchTest` | `mvn package` |
| Unitario | JUnit 5, Mockito y AssertJ | backend/src/test/java, en el paquete de la clase | `mvn package` |
| Mutación | Pitest, sobre el dominio y los use cases | — | `mvn org.pitest:pitest-maven:mutationCoverage` |
| API | Peticiones HTTP de Playwright | la carpeta de tests del proyecto backend | `npm run test:api` |
| Carga | Apache JMeter | la carpeta de tests del proyecto backend | JMeter |

Ejecuta cada comando desde `backend/`, con un JDK 25 como `JAVA_HOME`. `mvn package` ejecuta los tests unitarios y los de arquitectura, y falla si uno falla. Las carpetas, la URL, los datos y las reglas de los tests de API y de carga están en [Tests comunes](../common/testing.md). Las herramientas de toda la aplicación están en [Tecnología común](../common/technology.md).

Los tests unitarios y de arquitectura no arrancan Spring ni usan la base de datos: no llevan `@SpringBootTest`, H2 ni Testcontainers, porque la aplicación no arranca sin sus variables de entorno.

## Agrupación con @Nested

Cada clase de test agrupa sus métodos con clases internas `@Nested` de JUnit 5, para que el informe muestre los casos bajo el método que prueban:

- Un test unitario tiene 1 clase `@Nested` no estática por método probado, también si prueba 1 solo método. La clase se llama como el método en PascalCase y lleva `@DisplayName` con el nombre del método tal cual: `class ListByComunidad` con `@DisplayName("listByComunidad")`. Los value objects agrupan en `Constructor` (`@DisplayName("constructor")`), `First` y `Next`, y los modelos en `Create`, `Reconstitute` y `Update`.
- Si el nombre de la clase choca con un tipo que usa el test, como `List` con `java.util.List`, la clase cambia de nombre y el `@DisplayName` sigue siendo el del método: `class ListAll` con `@DisplayName("list")`.
- Un caso que comprueba una excepción que sale de un método va en el grupo de ese método.
- Los `@Mock`, los campos compartidos y `@ExtendWith(MockitoExtension.class)` están en la clase externa, y las clases `@Nested` los usan.
- `ArchitectureArchTest` tiene 3 grupos, según [Tests de arquitectura](#tests-de-arquitectura): `Modules`, `Layers` y `Conventions`.

```java
@ExtendWith(MockitoExtension.class)
class ComunidadServiceImplTest {

    @Mock
    private ComunidadRepository comunidadRepository;

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("Without codigo, takes the next after the last saved")
        void withoutCodigoTakesNextAfterLastSaved() {
            ...
        }
    }
}
```

## Nombres

- Los métodos de test se nombran en inglés con los sustantivos del dominio en español (ADR-03), como `controllerDoesNotUseDomainModels` o `comunidadWithProvinciasCannotBeDeleted`.
- Cada método de test lleva `@DisplayName`, en inglés con los sustantivos del dominio en español, para que el informe diga qué caso falla en el lenguaje del dominio. Por ejemplo, `"A comunidad with provincias cannot be deleted"` o `"Without codigo, takes the next after the last saved"`.
- El `@DisplayName` de un test o de una regla empieza por mayúscula, aunque la primera palabra sea un paquete: `"Controller does not use domain models"`. El de una clase `@Nested` es el nombre del método tal cual, en minúscula (`"create"`, `"listByComunidad"`), o el del grupo de reglas (`"modules"`, `"layers"`, `"conventions"`).
- Dentro de una clase `@Nested` de un método, el nombre y el `@DisplayName` del test no repiten el método, porque ya lo da el grupo: `withoutCodigoTakesNextAfterLastSaved`, no `createWithoutCodigoTakesNextAfterLastSaved`, y `"A comunidad that does not exist throws ComunidadNotFoundException"`, no `"get of a comunidad that does not exist throws ComunidadNotFoundException"`.
- Los tests no llevan comentarios que repitan el `@DisplayName` o el `.because(...)`.

## Tests de arquitectura

Todas las reglas están en 1 sola clase, [ArchitectureArchTest](/backend/src/test/java/com/hg/factory/ArchitectureArchTest.java), en `backend/src/test/java/com/hg/factory/`:

- Un campo `JavaClasses` estático importa las clases de `com.hg.factory` con `ImportOption.DoNotIncludeTests`.
- Cada regla es 1 método `@Test`, dentro de 1 de las 3 clases `@Nested` de la lista de reglas de más abajo: `Modules` (`@DisplayName("modules")`), `Layers` (`@DisplayName("layers")`) y `Conventions` (`@DisplayName("conventions")`). El campo `JavaClasses` y los métodos auxiliares de las condiciones están en la clase externa.
- El test de Spring Modulith, `ApplicationModules.of(FabricaApplication.class).verify()`, es un método más del grupo `Modules`. Comprueba las dependencias entre módulos y los ciclos.
- El `@DisplayName` dice qué comprueba la regla. El `.because(...)` dice por qué, con su ADR y sus excepciones, y sale en el mensaje cuando la regla falla. Si la regla no tiene ADR, el `.because(...)` da el motivo de [Arquitectura](architecture.md#dependencias) sin número.

```java
@Nested
@DisplayName("layers")
class Layers {

    @Test
    @DisplayName("Controller does not use domain models")
    void controllerDoesNotUseDomainModels() {
        noClasses().that().resideInAPackage("..internal.controller..")
                .should().dependOnClassesThat(resideInAPackage("..internal.domain.model..").and(not(ENUMS)))
                .because("controller works only with DTOs (ADR-12); enums are allowed")
                .check(clases);
    }
}
```

Reglas de un test de arquitectura:

- Una regla es estricta: falla si no encuentra ninguna clase que comprobar, para que un paquete mal escrito no la deje pasar (ADR-06). No usa `allowEmptyShould(true)`. Por eso la regla de un paquete (`security`, `storage`, `client`, `messaging`, los eventos, `persistence.dto`) se añade junto con la primera clase de ese paquete.
- Una regla que el código no cumple no se congela con `FreezingArchRule`: se corrige el código o la regla.
- Las reglas de capas nombran un paquete desde `internal`, como `..internal.client..`, no `..client..`, porque `application.client` y `application.storage` están permitidos.
- Los paquetes permitidos en `internal.domain` son `model`, `service`, `repository` y `exception`. Los errores de negocio de un módulo están en `internal.domain.exception`, según [Arquitectura](architecture.md#errores).

La clase comprueba las reglas de [Arquitectura](architecture.md#dependencias) que hoy tienen clases, en 3 grupos:

- `Modules`, entre módulos: el `verify()` de Spring Modulith, sin ciclos ni accesos al `internal` de otro módulo, y sin relaciones JPA entre módulos.
- `Layers`, entre capas: el controller no usa los modelos del dominio salvo sus enums, ni los repositories, services o `persistence`. `application` y el dominio no usan los adaptadores, el dominio no usa otras capas ni JPA, y solo los use cases y sus mappers usan los DTOs de otro módulo.
- `Conventions`, convenciones: los paquetes permitidos del dominio, las `@Entity` solo en `persistence.entity` o `shared`, los modelos del dominio sin setters públicos, los DTOs públicos como records, la raíz del módulo solo con su `XxxModule` y sus eventos, cada `@Mapper` con `MapStructConfig`, los `@RestControllerAdvice` en `handler` con `@Order`, y `@Transactional` solo en `usecase.impl`.

Cada regla es un método de su grupo, con su `@DisplayName` y su `.because(...)`.

### Reglas pospuestas

Estas reglas no están en `ArchitectureArchTest`, porque hoy no tienen clases que comprobar y una regla sin clases falla:

- Las clases `*Dto` están en un paquete `dto`: entra con la primera clase `*Dto`, en el sprint 2.
- `security` solo está en `usuarios`: entra con el primer paquete `security`, en el sprint 2.
- Cada endpoint lleva `@PreAuthorize`, también los métodos públicos sin anotación de ruta, porque la ruta puede estar en la interfaz generada desde OpenAPI: entra en el sprint 2, con Spring Security, que [backend/pom.xml](/backend/pom.xml) no tiene.

## Tests unitarios

- La clase de test se llama `<Clase>Test` y está en el mismo paquete que la clase que prueba.
- Las dependencias son mocks de Mockito: cada dependencia es un campo `@Mock`, y solo la clase de test que tiene algún `@Mock` lleva `@ExtendWith(MockitoExtension.class)`. Una clase de test que no simula nada, como la de un value object o un modelo, no la lleva.
- El test crea la clase probada con `new`, como `new ComunidadServiceImpl(comunidadRepository, provinciaRepository)`, para que se vea qué recibe. No usa `@InjectMocks`.
- Las comprobaciones son de AssertJ, con `assertThat`, y `assertThatThrownBy` para las excepciones.
- Los value objects se prueban con `@ParameterizedTest`, con un caso por valor válido o inválido.
- Un mapper de MapStruct se prueba con `new XxxMapperImpl()`, la implementación generada, desde un test del mismo paquete. Si la implementación recibe otro mapper en un campo `@Autowired`, el test no puede pasarle un `@Mock` por el constructor: prueba solo lo que no usa ese mapper, como `toPage` con el contenido vacío.

### Qué cubren

Los tests unitarios de `territorios` están en [backend/src/test/java/com/hg/factory/territorios/internal](/backend/src/test/java/com/hg/factory/territorios/internal), y cubren:

- Los value objects de `domain.model.vo`: los valores válidos e inválidos, y `first()` y `next()` de los códigos, también cuando se agotan.
- Los modelos del dominio: `create`, `reconstitute` y `update`.
- Los services de `domain.service.impl`, con los repositories como mocks: los not found, el código generado cuando no llega, y el borrado que se niega si el territorio tiene hijos.
- Los use cases de `application.usecase.impl`, con el service y su mapper como mocks: la validación de la entrada antes de llamar al service y la delegación.
- `TerritoriosModuleImpl`, la API del módulo para los demás módulos.
- Los 2 mappers con lógica escrita a mano: `MunicipioEntityMapper.toPage`, cuyos tests comprueban el total de páginas que calcula `Page.of`, y `MunicipioUseCaseMapper.toPageResult`.
- Los mappers que llevan el padre (ADR-27), con `new XxxMapperImpl()` y sin `uses`, así que prueban el árbol entero: `ProvinciaUseCaseMapper.toResult` lleva la comunidad entera y `toSummary` lleva el `ComunidadSummary`; `MunicipioUseCaseMapper.toResult` lleva la provincia con su comunidad y `toSummary` lleva el `ProvinciaSummary` con su comunidad; `ProvinciaMapper.toResponse` y `MunicipioMapper.toResponse`, los del controller, llevan el padre embebido, y el municipio también la comunidad de su provincia.
- El `save` de los repositories de `persistence.repository.impl`, con el DAO y el mapper como mocks: la traducción de la violación de `UNIQUE` a `CodigoAlreadyExistsException` (ADR-25), y el alta o la actualización según el id.

Los DAO, las entities, los controllers (salvo sus mappers) y los handlers no tienen tests unitarios, porque necesitan Spring o la base de datos.

## Datos de prueba

- Un test unitario construye sus objetos con sus constructores o sus métodos de creación, como `Xxx.create(...)` y `Xxx.reconstitute(...)`. La clase probada se crea con `new` en cada test.
- Un objeto que se repite 2 o más veces en una clase de test va en un método `private static` sin parámetros, al final de esa clase, tras los `@Nested`. Lo que usa un solo test se queda en ese test.
- El nombre es el lugar en camelCase y sin tildes si devuelve el modelo de dominio (`andalucia()`, `almeria()`, `abla()`), y el lugar más el tipo si devuelve otro (`andaluciaResult()`, `almeriaSummary()`). Un método puede usar otro: `almeria()` llama a `andalucia()`.
- Una variante, con otro id u otro nombre, se escribe en el test, no con parámetros. No hay clases de datos compartidas entre clases de test: no hay builders ni fixtures.
- Un mismo método da el mismo objeto en todas las clases. Los datos de referencia son la cadena Andalucía (`1L`, `"01"`), Almería (`4L`, `"04"`) y Abla (`40L`, `"04001"`); el otro municipio de Almería es Abrucena (`41L`, `"04002"`).
- «La otra» comunidad o provincia, el destino de un update o de un traslado, es Aragón (`2L`, `"02"`) y Huesca (`22L`, `"22"`); el municipio de destino al mover a Huesca es `"22001"` Abiego.
- Un test de repository que guarda una comunidad o una provincia nueva escribe en el propio test la versión sin id con `create`, porque `save` distingue un modelo nuevo (sin id) de uno existente.
- Los tests de arquitectura no necesitan datos: importan las clases compiladas.
