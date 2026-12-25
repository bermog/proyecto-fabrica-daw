---
description: La pila tecnológica de toda la aplicación, los 3 contenedores, los lenguajes, frameworks y versiones del backend y del frontend, las librerías clave, las normas de tipado, calidad y tests, las herramientas y comandos y el servidor de despliegue. Leer cuando eliges una tecnología o una versión, o necesitas la visión de conjunto de cómo está construida la aplicación.
---

# Tecnología común

## Arquitectura

Aplicación de tres contenedores (los levanta el [compose.yaml](/compose.yaml) de la raíz de este repositorio, según [Despliegue](deployment.md)):

- **nginx**: sirve el frontend Angular (`ng build`) y pasa `/api` al servidor Java. Es la única pieza accesible desde fuera, también para las otras aplicaciones.
- **Servidor Java** (Spring Boot): toda la lógica de negocio. Es el único que habla con la base de datos, la API de otras aplicaciones y RabbitMQ.
- **MariaDB**: esquema creado con Flyway.

Backend con monolito modular y arquitectura limpia.

## Tecnologías principales

- **Language**: Java 25, TypeScript 6.x, HTML 5 y CSS 3 con **Sass**
- **Framework**: Spring Boot 4.2.0 (Spring Framework 7.1), JPA 3.2 con Hibernate 7.4, Angular 22 con **Angular Material**
- **Runtime**: JDK 25
- **Contenedores**: Docker y Docker Compose (nginx, servidor Java y MariaDB)
- **Base de datos**: MariaDB
- **Mensajería**: RabbitMQ

Nota sobre TypeScript: se fija la rama 6.x y no 7.0. El compilador nativo de TS 7 no da aún soporte estable al chequeo de templates de Angular (`strictTemplates`). Revisar cuando cambie.

## Librerías clave

- Spring Boot, JPA
- Spring Security: login con **JWT** y control de acceso por rol (cliente / trabajador)
- Filtro de **API key** (cabecera `X-API-Key`) para la API que la fábrica expone a las tiendas; sin ella o inválida: `401` sin cuerpo
- Spring AMQP (RabbitMQ): escucha y publica mensajes (`pedido.estado`, `factura.emitida`, `transferencia.recibida`…)
- Flyway (migraciones; nada de `ddl-auto: update` en ningún entorno). Carga también las tablas del INE (comunidades, provincias, municipios) y el usuario inicial `admin`/`admin`
- OpenAPI y validación con Bean Validation
- springdoc (`springdoc-openapi-starter-webmvc-ui`): Swagger UI solo en desarrollo, que enseña los contratos OpenAPI del backend tal cual
- Sass (SCSS) para los estilos del frontend
- Spring Modulith 2.2.0 (la línea de Spring Boot 4.2): límites entre módulos y su test de arquitectura
- MapStruct: conversiones entre las capas
- `openapi-generator-maven-plugin`: interfaces y DTOs de los controllers, desde un contrato OpenAPI por módulo
- OpenPDF: factura y albarán en PDF

## Normas de desarrollo

### Tipado

TypeScript en modo `strict` (sin `any` implícito). En Java, tipado fuerte reforzado con ArchUnit (reglas de dependencias entre capas) y Google Error Prone.

### Calidad del código

- Todo lo que se valida en el formulario se valida también en el backend
- Lo que no hace falta guardar no se guarda (p. ej. el CVV nunca)
- El panel solo es accesible para trabajadores
- Dinero con `BigDecimal`; el IVA (21 %) queda guardado en cada factura
- El formato del Java del backend lo fija Spotless con google-java-format AOSP a 120 columnas, y `mvn package` falla si no se cumple; `mvn spotless:apply` lo arregla (ADR-28 de [las decisiones del backend](../backend/ADR.md))

### Tests

- Java (`mvn package`): JUnit 5, Mockito, tests unitarios y de arquitectura (ArchUnit); Pitest (mutation testing), Google Error Prone
- API: `npm run test:api` (peticiones HTTP de Playwright). Carga: Apache JMeter
- E2E: `npm run test:e2e` . Playwright.

## Entorno de desarrollo

### Herramientas necesarias

- Maven (el proyecto usa `mvn package`)
- Node.js y npm (Angular CLI)
- Docker y Docker Compose
- MariaDB (en contenedor)
- Python 3.9 o posterior, para `dev.py`

### Comandos habituales

```bash
# Backend: comprobar el formato, compilar y pasar tests unitarios y de arquitectura
mvn package

# Backend: formatear el Java
mvn spotless:apply

# Frontend
npm run test:api
npm run test:e2e

# Arrancar y parar el backend y el frontend en local
python3 dev.py start
python3 dev.py stop

# Levantar los contenedores, en local o en producción (compose.yaml de la raíz, con su .env)
docker compose up -d --build
```

## Despliegue

Servidor del instituto, en `http://<alumno>.daw.cip.fpmislata.com`, todo por `http` (red interna). La máquina tiene la rama `main` de este repositorio. Lo que no está desplegado no existe.
