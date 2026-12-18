---
description: Fase 1 del issue 11 — testing.md con el formato acordado de los tests y ArchitectureArchTest con el verify de Spring Modulith y las reglas de ArchUnit de 29c21c0 que hoy tienen clases, con mvn package en verde.
---

# Fase 1 · Tests de arquitectura

Deja la convención de los tests escrita en la wiki y la clase `ArchitectureArchTest` con el test de Spring Modulith y las reglas de capas y convenciones que hoy tienen clases. `mvn package` las pasa.

- [✅] **1. Reescribir la página de tests del backend con el formato acordado.** Cargar antes el skill k-wiki del proyecto (`.claude/skills/k-wiki`) y su `write.md`. Cambiar [testing.md](/agents_wiki/backend/testing.md) según el primer punto de «Documentación» de [tareas.md](tareas.md#documentación):
  - quitar la referencia a `29c21c0` y a sus 4 clases;
  - el formato de `ArchitectureArchTest` y de los tests unitarios;
  - que `mvn package` ejecuta los dos tipos;
  - las reglas pospuestas y su sprint;
  - los paquetes permitidos del dominio.

  La página no nombra el tema 6 ni su web. Si cambia la `description`, poner la misma en `agents_wiki/index.md`. Pasar el index check.
  - Hecho cuando `testing.md` describe el formato de las decisiones 4, 5, 6 y 7 de [tareas.md](tareas.md#decisiones), ya no cita `29c21c0`, y el index check pasa.

- [✅] **2. Escribir `ArchitectureArchTest` con `/do-test arch create`.** Argumento: la lista de reglas de abajo, palabra por palabra. En el `intent`:
  - el formato de la decisión 5 de [tareas.md](tareas.md#decisiones), con el ejemplo;
  - que la clase se llama `ArchitectureArchTest` y no `ArquitecturaArchTest`;
  - que no lleva comentarios «Qué / Por qué»;
  - que el código de cada regla se toma de `git show 29c21c0:backend/src/test/java/com/woodam/factory/<LayerArchitectureTest|ConventionArchitectureTest|ArchitectureTest>.java`, cambiando `com.woodam.factory` por `com.hg.factory` y `MapStructConfig` por `com.hg.factory.shared.mapper.MapStructConfig`;
  - que no se congela ninguna regla.

  Cada `.because` cita el ADR que da [Arquitectura del backend](/agents_wiki/backend/architecture.md#dependencias) o [las decisiones del backend](/agents_wiki/backend/ADR.md). Si una regla no tiene ADR, el `.because` da el motivo de la wiki sin número.

  Reglas, con el nombre de método propuesto:
  1. `modulesRespectTheirDependencies`: `ApplicationModules.of(FabricaApplication.class).verify()`. No hay ciclos ni accesos al `internal` de otro módulo (ADR-04, ADR-06).
  2. `controllerDoesNotUseDomainModels`: `..internal.controller..` no depende de `..internal.domain.model..`, salvo los enums (ADR-12).
  3. `applicationAndDomainDoNotUseAdapters`: `..internal.application..` e `..internal.domain..` no dependen de `..internal.controller..`, `..internal.persistence..`, `..internal.client..`, `..internal.messaging..` ni `..internal.storage..`.
  4. `domainDoesNotUseOtherLayers`: `..internal.domain..` no depende de `application`, `controller`, `persistence`, `messaging`, `client`, `storage` ni `security` de `internal` (ADR-13).
  5. `domainDoesNotUseJpa`: `..internal.domain..` no depende de `jakarta.persistence..`, `org.springframework.data..` ni `org.hibernate..` (ADR-07).
  6. `onlyUseCasesAndTheirMappersUseOtherModulesDtos`: una clase solo depende del paquete `dto` de otro módulo desde `internal.application.usecase` o `internal.application.mapper` (ADR-05). Es la condición propia de `LayerArchitectureTest` l.92-115.
  7. `domainOnlyHasItsPackages`: `..internal.domain..` solo está en `model`, `service`, `repository` o `exception` (decisión 6).
  8. `jpaEntitiesOnlyInPersistence`: `@Entity` solo en `..internal.persistence.entity..` o en `com.hg.factory.shared..` (ADR-07).
  9. `noJpaRelationsBetweenModules`: los campos `@ManyToOne`, `@OneToMany`, `@OneToOne` o `@ManyToMany` de una `@Entity` no apuntan a otro módulo (ADR-04).
  10. `domainModelsHaveNoPublicSetters`: ningún método público de `..internal.domain.model..` se llama `set[A-Z].*` (ADR-13).
  11. `publicDtosAreRecords`: las clases de `com.hg.factory.(*).dto`, salvo `package-info`, son records (ADR-12).
  12. `moduleRootOnlyHasItsApiAndEvents`: en la raíz de un módulo, salvo `shared` y `package-info`, solo hay una interfaz `*Module` o un record que no acaba en `Dto` (ADR-04).
  13. `everyMapperUsesTheCommonConfig`: cada `@Mapper` tiene `config = MapStructConfig.class` (ADR-14).
  14. `controllerDoesNotUseRepositoriesServicesOrPersistence`: `..internal.controller..` no depende de `..internal.domain.repository..`, `..internal.domain.service..` ni `..internal.persistence..` (ADR-23).
  15. `exceptionHandlersAreInHandlerPackageWithOrder`: cada `@RestControllerAdvice` está en `..handler..` y lleva `@Order` (ADR-11).
  16. `transactionsOnlyInUseCases`: fuera de `..internal.application.usecase.impl..` no hay `@Transactional` ni en la clase ni en sus métodos.

  - No se escriben `lasClasesDtoEstanEnUnPaqueteDto`, `securitySoloEnUsuarios` ni `SecurityArchitectureTest` (decisión 7).
  - Si una regla falla con el código de hoy, la tarea queda en ❌ con la regla y sus violaciones. No se cambia el código de producción ni se congela la regla (decisión 9).
  - Hecho cuando `backend/src/test/java/com/hg/factory/ArchitectureArchTest.java` tiene las 16 reglas y `mvn test -Dtest=ArchitectureArchTest` pasa desde `backend/`.

- [✅] **3. Comprobar que todo funciona.** Desde `backend/`, con un JDK 25 como `JAVA_HOME`, `mvn package` termina en verde y su salida muestra los 16 tests de `ArchitectureArchTest` ejecutados sin fallos.

- [✅] **4. Actualizar la wiki.** Cargar el skill k-wiki del proyecto. En [testing.md](/agents_wiki/backend/testing.md), dejar escrito que existe `ArchitectureArchTest` con sus reglas. En [Tecnología del backend](/agents_wiki/backend/technology.md) (l.32), quitar «El backend no tiene tests» y decir que `mvn package` pasa los tests de arquitectura. Si cambia una `description`, poner la misma en `agents_wiki/index.md`. Pasar el index check.
