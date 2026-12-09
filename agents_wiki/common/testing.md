---
description: Los tests que cubren toda la aplicación, los de API y end-to-end con Playwright y los de carga con JMeter, con sus carpetas, comandos, URL, datos de prueba y las reglas de un test. Leer cuando escribes, cambias, reparas o revisas un test de API, end-to-end o de carga.
---

# Tests comunes

Los tests unitarios y de arquitectura del backend están en [Tests del backend](../backend/testing.md). La fuente es [tech.md](/tech.md) y [modular-monolith.md](/modular-monolith.md#pruebas).

## Tipos de test

| Tipo | Herramienta | Carpeta | Comando |
|------|-------------|---------|---------|
| API | Peticiones HTTP de Playwright | la carpeta de tests del proyecto backend, en [backend](/backend) | `npm run test:api`, desde `backend/` |
| End-to-end | Playwright en el navegador | la carpeta de tests del proyecto frontend, en `frontend/` | `npm run test:e2e`, desde `frontend/` |
| Carga | Apache JMeter, sobre los endpoints principales | la carpeta de tests del proyecto backend, en [backend](/backend) | JMeter |

- Cada test de Playwright vive en el proyecto que prueba: los de API en el backend y los end-to-end en el frontend. JMeter solo está en el backend.
- Los tests se ejecutan por defecto contra `http://localhost`. Una ejecución contra otro entorno, como el servidor del instituto, pone la URL base en su configuración.

## Datos de prueba

- Flyway solo carga las tablas del INE y el primer usuario `admin`/`admin`. No hay más datos iniciales.
- Cada test crea por la API los datos que necesita, con nombres únicos, así que no necesita reiniciar la base de datos ni depende de otro test.

## Reglas de un test

- Los nombres de los tests van en español y describen el comportamiento: `un trabajador cancela un pedido pendiente de pago`.
- Sin mocks: los tests se ejecutan contra el backend real.
- Un test end-to-end selecciona un elemento por su rol o su label (`getByRole`, `getByLabel`). `data-testid` es el último recurso, para un elemento sin rol ni label.
- Los tests end-to-end usan page objects.
