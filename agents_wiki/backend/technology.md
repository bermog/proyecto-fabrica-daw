---
description: Los frameworks y librerías del backend Spring Boot con el papel de cada uno, los comandos de Maven para hacer el build, probar, arrancar y pasar los tests de mutación, y las reglas sobre dinero, validación y esquema. Leer cuando añades una dependencia, ejecutas un comando o eliges una herramienta en el backend.
---

# Tecnología del backend

## Frameworks y librerías

Las versiones están en [backend/pom.xml](/backend/pom.xml), y el papel de cada herramienta, en [Tecnología común](../common/technology.md).

- Java 25 sobre JDK 25.
- Spring Boot 4.2 con Spring Framework 7.1: la aplicación y toda la lógica de negocio.
- Spring Modulith 2.2: los límites entre los módulos y su test de arquitectura.
- JPA 3.2 con Hibernate 7.4 y `EntityManager`, con el starter de Spring Data JPA: la persistencia, según [Persistencia](persistence.md).
- MariaDB: la base de datos. Flyway: las migraciones, que crean el esquema y cargan las tablas del INE y el primer usuario.
- Spring Security: login con JWT y acceso por rol, más un filtro para la API key de la cabecera `X-API-Key`, según [Seguridad](security.md).
- Spring AMQP con RabbitMQ: lee y publica mensajes, según [Integraciones](integrations.md).
- `RestClient` de Spring: las llamadas HTTP a otros sistemas. `RestTemplate` está deprecated en Spring Boot 4.2.
- `openapi-generator-maven-plugin` 7.28.0: las interfaces y los DTOs de los controllers, desde 1 contrato OpenAPI por módulo. Hoy solo está el de `territorios`. Su `schemaMappings` mapea cada envoltorio del contrato a `ApiResponse<T>` de `shared.response`, para que no genere una clase por envoltorio.
- `springdoc-openapi-starter-webmvc-ui` 3.3.0: Swagger UI, solo en desarrollo, que enseña los contratos OpenAPI de `resources/openapi` tal cual, uno por módulo. Lo activa `SWAGGER_UI_ENABLED`, según [Despliegue](../common/deployment.md#swagger-ui).
- Bean Validation: la validación de la entrada.
- MapStruct: las conversiones entre las capas, según [Arquitectura](architecture.md).
- OpenPDF: la factura y el albarán en PDF.
- Google Error Prone: comprobaciones de compilación que hacen fallar el build.
- JUnit 5, Mockito, ArchUnit y Pitest: los tests, según [Tests](testing.md).
- Spotless con google-java-format (estilo AOSP, 120 columnas): el formato de todo el Java de `src/main` y `src/test`, que comprueba `mvn package` (ADR-28 de [las decisiones del backend](ADR.md)). El orden de imports de AOSP deja los `java.*` en un bloque aparte al final. El formateador parte y junta las líneas por sí solo para caber en 120, así que no se parten a mano, y los strings literales largos pueden pasar de 120.

La lista es el diseño del backend. [backend/pom.xml](/backend/pom.xml) tiene springdoc y no tiene Spring Security, Spring AMQP, OpenPDF, Error Prone ni Pitest, así que el código no los usa.

## Comandos

Ejecuta cada comando desde `backend/`, con un JDK 25 como `JAVA_HOME`.

- `mvn package`: comprueba el formato con Spotless, compila, pasa los tests unitarios y los de arquitectura de `ArchitectureArchTest`, y empaqueta. Falla si hay Java sin formatear (ADR-28) o si un test falla, según [Tests](testing.md#tipos-de-test).
- `mvn spotless:apply`: formatea el Java de `src/main` y `src/test`. Se lanza cuando `mvn package` falla por el formato.
- `docker compose up -d --build`, desde la raíz del repositorio: arranca el backend con MariaDB, según [Despliegue](../common/deployment.md#arrancar-en-local).
- `mvn org.pitest:pitest-maven:mutationCoverage`: los tests de mutación sobre el dominio y los use cases. El `pom.xml` no configura Pitest.

Los comandos de toda la aplicación están en [Tecnología común](../common/technology.md).

## Restricciones técnicas

Según [Tecnología común](../common/technology.md):

- Flyway crea el esquema en cada entorno. Hibernate solo lo valida (`spring.jpa.hibernate.ddl-auto=validate`), y nunca se usa `ddl-auto: update`.
- `spring.jpa.open-in-view=false`.
- El dinero es `BigDecimal`. El IVA del 21 % queda guardado en cada factura.
- Cada campo que valida un formulario se valida también en el backend.
- Lo que no hace falta guardar no se guarda: el CVV nunca.
- El nombre, el CIF y el IBAN de la fábrica están en `application.yml` (`fabrica.nombre`, `fabrica.cif`, `fabrica.iban`), y los lee `FabricaProperties` de `shared`, una clase que el código no tiene, así que nada los lee. Cambiarlos exige reiniciar (ADR-17 de [las decisiones del backend](ADR.md)).
- Las claves que los otros sistemas dan a la fábrica están en `application.yml`.
