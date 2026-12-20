---
description: Los 3 contenedores de la aplicación, nginx con el build de Angular, el servidor Spring Boot y MariaDB, las carpetas del repositorio, cómo llega el frontend al backend bajo /api, y qué parte habla con la base de datos, con las otras aplicaciones y con RabbitMQ. Leer cuando cambias cómo se comunican las partes o qué parte puede llegar a un sistema externo.
---

# Arquitectura común

La fuente de esta página es [Tecnología común](technology.md).

## Carpetas

- [backend](/backend): el servidor Spring Boot, un proyecto Maven, según [Arquitectura del backend](../backend/architecture.md). Sus tests de API y de carga también están en él, según [Tests comunes](testing.md).
- `frontend/`: la aplicación Angular, un proyecto npm, según [Arquitectura del frontend](../frontend/architecture.md). Sus tests end-to-end también están en él.
- Los documentos de diseño del proyecto están en este wiki: [Producto](../domain/product.md), [Tecnología común](technology.md), [Plantilla de un módulo](../backend/module-structure.md) y [Monolito modular](../backend/modular-monolith.md). Las decisiones están en el `ADR.md` de cada carpeta del wiki: [dominio](../domain/ADR.md), [común](ADR.md) y [backend](../backend/ADR.md).
- [compose.yaml](/compose.yaml), en la raíz, levanta los contenedores en producción y en desarrollo, y `.env.example` tiene las variables de cada máquina, según [Despliegue](deployment.md).

## Convenciones de nombres

- Los sustantivos del dominio van en español sin tildes, y los verbos y los términos técnicos en inglés (ADR-03 de [las decisiones del backend](../backend/ADR.md)). Las palabras del dominio están en el [glosario](../domain/glossary.md).

## Dependencias

La aplicación corre en 3 contenedores:

- nginx: sirve el frontend construido con `ng build`, y pasa la ruta /api al servidor Java. Es la única pieza accesible desde fuera, también para las otras aplicaciones de la cadena del mueble.
- El servidor Java (Spring Boot): toda la lógica de negocio. Es la única pieza que habla con la base de datos, con la API de las otras aplicaciones y con RabbitMQ.
- MariaDB: la base de datos, con el esquema creado por Flyway.

- El frontend solo usa la API REST del backend bajo /api. El contrato de cada módulo del backend es un fichero OpenAPI, y el backend genera desde él las interfaces de sus controllers.
- Toda respuesta del panel y de la tienda web, también un error, llega en el envoltorio `{ data, messages, pagination }` (ADR-03 de [las decisiones comunes](ADR.md)), según [Arquitectura del backend](../backend/architecture.md#errores).
- Las otras aplicaciones llegan a la fábrica por el mismo nginx, según [Integraciones del backend](../backend/integrations.md).
