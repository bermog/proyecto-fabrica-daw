---
description: Los tipos de test del backend, los tests de arquitectura con Spring Modulith y ArchUnit, los tests unitarios, de mutación, de API y de carga, con su carpeta y su comando, los datos de los tests unitarios y las reglas que siguen los tests de arquitectura. Leer cuando escribes, cambias, reparas o revisas un test del backend, o añades un paquete que cubre una regla de arquitectura.
---

# Tests del backend

## Tipos de test

| Tipo | Herramienta | Carpeta | Comando |
|------|-------------|---------|---------|
| Arquitectura | Spring Modulith y ArchUnit | [backend/src/test/java/com/woodam/factory](/backend/src/test/java/com/woodam/factory) | `mvn package` |
| Unitario | JUnit 5 y Mockito | backend/src/test/java, en el paquete de la clase | `mvn package` |
| Mutación | Pitest, sobre el dominio y los use cases | — | `mvn org.pitest:pitest-maven:mutationCoverage` |
| API | Peticiones HTTP de Playwright | la carpeta de tests del proyecto backend | `npm run test:api` |
| Carga | Apache JMeter | la carpeta de tests del proyecto backend | JMeter |

Ejecuta cada comando desde `backend/`. Las carpetas, la URL, los datos y las reglas de los tests de API y de carga están en [Tests comunes](../common/testing.md). Las fuentes son [tech.md](/tech.md) y [modular-monolith.md](/modular-monolith.md#pruebas).

Los 4 tests de arquitectura:

- [ArchitectureTest](/backend/src/test/java/com/woodam/factory/ArchitectureTest.java): ejecuta `ApplicationModules.of(FabricaApplication.class).verify()`, así que comprueba las dependencias entre módulos y los ciclos.
- [LayerArchitectureTest](/backend/src/test/java/com/woodam/factory/LayerArchitectureTest.java): las capas de cada módulo, y que solo los use cases y sus mappers usen los DTOs públicos de otros módulos.
- [ConventionArchitectureTest](/backend/src/test/java/com/woodam/factory/ConventionArchitectureTest.java): los paquetes, las anotaciones y los nombres, como los paquetes del dominio, las entities, los records, los mappers, los handlers, la seguridad y `@Transactional`.
- [SecurityArchitectureTest](/backend/src/test/java/com/woodam/factory/SecurityArchitectureTest.java): cada endpoint tiene `@PreAuthorize`, también los métodos públicos sin anotación de ruta, porque la ruta puede estar en la interfaz generada desde OpenAPI.

Las reglas que hacen cumplir están en [Arquitectura](architecture.md#dependencias).

## Datos de prueba

- Un test unitario construye sus objetos en el propio test con sus constructores o sus métodos de creación, como `Xxx.crear(...)` y `Xxx.reconstruir(...)`. No hay builders, fixtures ni helpers compartidos para los datos de prueba.
- Los tests de arquitectura no necesitan datos: importan las clases compiladas.

## Reglas de un test

- Una regla de arquitectura es estricta: falla si no encuentra ninguna clase que comprobar, para que un paquete mal escrito no la deje pasar. Por eso la regla de un paquete (`security`, `storage`, `client`, `messaging`, los eventos, `persistence.dto`) se añade junto con la primera clase de ese paquete. Mientras el backend no tenga un módulo completo, las reglas de ArchUnit que filtran clases no encuentran ninguna y `mvn package` falla en ellas.
- Cada regla acaba con `.because(...)`, que da el motivo y cita su ADR, y el Javadoc de la clase nombra los ADR que comprueba.
- Las reglas de capas nombran un paquete desde `internal`, como `..internal.client..`, no `..client..`, porque `application.client` y `application.storage` están permitidos.
- Los tests importan las clases de `com.woodam.factory` con `ImportOption.DoNotIncludeTests`.
- Las clases de test se nombran en inglés según lo que comprueban (`LayerArchitectureTest`), y los métodos de test en español según la regla (`controllerNoUsaModelosDeDominio`).
