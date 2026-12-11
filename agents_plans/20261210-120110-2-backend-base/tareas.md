---
description: Tareas del issue 1 del sprint 1, el backend base mínimo — pom sin Security ni AMQP, ddl-auto validate, shared con los errores comunes y MapStructConfig, tests de arquitectura borrados por ahora y arranque en local contra MariaDB.
sources:
  - resource: /agents_plans/roadmap.md
---

# Tareas del backend base

Dejar el backend listo para que el issue 2 añada `territorios`: compila, `mvn package` pasa y arranca en local contra MariaDB.

## Intención

El sprint 1 se ha reducido al mínimo: en este sprint, «hecho» es que la aplicación arranca en local y el CRUD de `territorios` funciona desde la SPA. El esqueleto actual (commit 29c21c0) no lo permite:
- el starter de Security pide HTTP Basic en cada petición;
- el de AMQP hace depender el arranque de RabbitMQ;
- falta el `shared` que usa `territorios`;
- los tests de arquitectura fallan al no encontrar clases que comprobar.

Este issue arregla solo eso. El resto de la definición de hecho (tests, Error Prone y Pitest) llega con el issue 5.

## Contexto

- **[pom.xml](/backend/pom.xml):** ya tiene Spring Boot 4.2.0, Spring Modulith 2.2.0, MapStruct 1.6.3 con su procesador, Flyway con `flyway-mysql` y el driver de MariaDB. Tiene además los starters de Security y AMQP, que aún no se usan.
- **[application.yml](/backend/src/main/resources/application.yml):** tiene `ddl-auto: none` y `open-in-view: false`. **[application-dev.yml](/backend/src/main/resources/application-dev.yml):** da la base `fabrica` en `localhost:3306`, con usuario y contraseña `fabrica`.
- **Lo que falta:** no hay `shared`, ni `package-info.java`, ni ninguna migración (solo `.gitkeep`).
- **Tests:** los 4 tests de arquitectura de [backend/src/test/java/com/woodam/factory](/backend/src/test/java/com/woodam/factory) no están desactivados. Sus reglas fallan si no encuentran clases (ADR-06).

## Tareas

- [✅] **Pom:** quitar `spring-boot-starter-security` (vuelve en el sprint 2) y `spring-boot-starter-amqp` (vuelve en el sprint 4) de [pom.xml](/backend/pom.xml). No se toca nada más del pom.
  - Hecho: `mvn -q compile` pasa desde `backend/`.
- [✅] **`application.yml`:** cambiar `spring.jpa.hibernate.ddl-auto` a `validate`.
  - `open-in-view: false` ya está.
  - Las propiedades `spring.rabbitmq.*`, `fabrica.*` y `fabrica.jwt.*` no se tocan.
- [✅] **`shared`:** crear en `com.woodam.factory.shared` las 4 piezas de abajo.
  - `package-info.java`, con `@org.springframework.modulith.ApplicationModule(allowedDependencies = {})`.
  - `BusinessException`, una `RuntimeException` con un mensaje en español para el usuario.
  - `NotFoundException`, que extiende `BusinessException`.
  - `MapStructConfig`, una interfaz `@MapperConfig(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)`.
- [✅] **`GlobalExceptionHandler`:** crear `shared/handler/GlobalExceptionHandler`, un `@RestControllerAdvice` con `@Order(Ordered.LOWEST_PRECEDENCE)`. Responde con `ProblemDetail`, con `title` y `detail` en español:
  - 400 con `MethodArgumentNotValidException`, con la propiedad `errores`: una lista de `{campo, mensaje}`, 1 elemento por cada campo que falla;
  - 404 con `NotFoundException`, con su mensaje;
  - 409 con una `BusinessException` que su módulo no trató, con su mensaje;
  - 500 con cualquier otra `Exception`, con un mensaje genérico y sin traza en el cuerpo. La traza se escribe en el log.
- [✅] **Tests de arquitectura:** borrar por ahora `ArchitectureTest`, `LayerArchitectureTest`, `ConventionArchitectureTest` y `SecurityArchitectureTest`. El código sigue en el commit 29c21c0.
  - Las dependencias de test del pom no se tocan.
- [✅] **Comprobación final**, desde `backend/` con un JDK 25:
  1. `mvn package` en verde.
  2. Levantar MariaDB:

     ```bash
     docker run -d --name fabrica-mariadb -p 3306:3306 \
       -e MARIADB_DATABASE=fabrica -e MARIADB_USER=fabrica -e MARIADB_PASSWORD=fabrica \
       -e MARIADB_RANDOM_ROOT_PASSWORD=1 mariadb:11.4
     ```

  3. `SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run` arranca sin errores: Flyway, sin migraciones, y Hibernate, con `validate`, no fallan. Se para con Ctrl+C.

## Decisiones

Ninguna es candidata a ADR: son provisionales hasta su sprint o ya están en la documentación.

- **Security y AMQP:** se quitan sus starters del pom hasta el sprint 2 y el 4, en vez de excluir su autoconfiguración o escribir una configuración provisional. Así la API funciona sin login y el arranque no depende de RabbitMQ.
- **Tests de arquitectura:** se borran por ahora, por decisión del usuario al aplicar el plan. `SecurityArchitectureTest` no compila sin Security, y `@Disabled` no lo evita. Se recuperan de git (commit 29c21c0): los de arquitectura en el issue 5, y el de seguridad en el sprint 2.
- **`GlobalExceptionHandler`:** responde 400 con `errores`, 404, 409 y 500 genérico, para que la SPA del issue 4 muestre el error del backend.
- **Comprobación del arranque:** se hace con un `docker run` escrito en el plan, sin `compose.yaml`.

## Documentación

Al aplicar el plan:

- **[Tecnología del backend](/agents_wiki/backend/technology.md):**
  - `ddl-auto: validate`, en vez de `none`;
  - los starters de Security y AMQP ya no están: vuelven en los sprints 2 y 4.
- **[Arquitectura del backend](/agents_wiki/backend/architecture.md):** `shared` existe, con `BusinessException`, `NotFoundException`, `MapStructConfig` y `handler/GlobalExceptionHandler`, y las respuestas 400, 404, 409 y 500.
- **[Tests del backend](/agents_wiki/backend/testing.md):** no hay tests por ahora: los 4 de arquitectura se han borrado y se recuperan del commit 29c21c0 (3 en el issue 5, y el de seguridad en el sprint 2).

## Discrepancias con los planes anteriores

- **[roadmap.md](/agents_plans/roadmap.md), issue 1:** lista `openapi-generator-maven-plugin`, pero el usuario lo ha pasado al issue 2. El roadmap no se edita.
- **[roadmap.md](/agents_plans/roadmap.md), issue 5 y sprint 2:** dan por hechos los tests de arquitectura. Ahora hay que recuperarlos de git antes.
- **El wiki** dice `ddl-auto: none`. Se corrige al aplicar el plan, según «Documentación».
- **[2026-12-10-backend-base](/agents_plans/2026-12-10-backend-base/tareas.md)** queda sustituido por este plan, y no se toca.

## Descartado

- **Para Security:** excluir su autoconfiguración en `application.yml`, o un `SecurityConfig` provisional con `permitAll`. El usuario prefirió quitar el starter.
- **Dejar el starter de AMQP:** el health check saldría en rojo sin RabbitMQ.
- **Compilar con `-DskipTests`:** el build normal quedaría en rojo.
- **Desactivar los tests con `@Disabled`, o excluir `SecurityArchitectureTest` de la compilación:** se probó, y el usuario prefirió borrar los tests por ahora.
- **Un `compose.yaml` local:** se solapa con el repositorio de despliegue del sprint 2.
- **Responder 422 a una `BusinessException`, o un handler mínimo solo con 404 y 409:** el usuario eligió 409 y el handler completo.

## Fuera de alcance

- `openapi-generator-maven-plugin`: issue 2.
- Error Prone, Pitest, los tests unitarios y recuperar los tests de arquitectura: issue 5 (`SecurityArchitectureTest`, sprint 2).
- `FabricaProperties` y la seguridad: sprint 2.
- `Dinero` y el contador con `V3__shared.sql`: sprint 3.
- `RabbitConfig`: sprint 4.
- Editar el roadmap o el plan antiguo.
