---
description: Las decisiones que abarcan el frontend y el backend, como que el frontend combine en 1 pantalla los datos de 2 módulos del backend o que toda respuesta del backend sea un envoltorio con data, messages y pagination, con sus alternativas descartadas. Leer cuando propones un cambio que abarca el frontend y el backend.
---

# Decisiones comunes

Cada entrada está en vigor. Una decisión nueva se añade al final con el número siguiente, y nunca se reutiliza un número.

## ADR-01 · El frontend compone las pantallas con datos de varios módulos del backend

**Contexto**: Algunas pantallas mezclan datos de módulos del backend que no pueden depender entre sí. La pantalla de materiales muestra lo pedido al Proveedor (`compras`) y los muebles que usan cada material (`fabricacion`), e `inventario` no puede depender de ninguno de los dos. El listado de clientes muestra cuántos pedidos tiene cada Tienda (`ventas`), y `usuarios` no puede depender de `ventas`.
**Decisión**: Cada módulo del backend ofrece un endpoint con sus propios datos, y el frontend los combina en la pantalla.
**Alternativas descartadas**: El endpoint en el módulo que ya depende del otro (`compras` para los materiales, `ventas` para los clientes), 1 sola llamada, pero la pantalla queda repartida en módulos a los que no pertenece. Que `inventario` y `usuarios` reciban esos datos por eventos y guarden una copia, sin llamadas extra, pero con datos duplicados que mantener al día.
**Consecuencias**: Sin dependencias nuevas entre módulos del backend. Esas pantallas hacen 2 llamadas desde el navegador. Las pantallas que lo hacen están en [Arquitectura del frontend](../frontend/architecture.md#dependencias).

## ADR-02 · La aplicación se levanta con el compose.yaml de este repositorio en todas las máquinas

**Contexto**: Producción y desarrollo necesitan levantar los mismos contenedores, y la máquina de producción despliega la rama `main` de este repositorio.
**Decisión**: El [compose.yaml](/compose.yaml) de la raíz y el Dockerfile del backend son la única definición de cómo arranca la aplicación, en producción y en desarrollo. Lo que cambia entre máquinas está en un `.env` que no se sube a git, y IntelliJ arranca ese mismo `compose.yaml`. Las reglas están en [Despliegue](deployment.md).
**Alternativas descartadas**: Un repositorio de despliegue aparte, porque los contenedores cambiarían en otro repositorio que el código que arrancan. Un `compose.override.yaml` para desarrollo, porque Docker lo carga solo y producción tendría que usar siempre `docker compose -f compose.yaml`. Arrancar el backend en local con `mvn spring-boot:run` o la clase `FabricaApplication` de IntelliJ, porque habría una segunda forma de arrancar fuera de los ficheros de Docker.
**Consecuencias**: Cada máquina necesita un `.env`, creado desde `.env.example`. Un ajuste nuevo entre entornos se añade a `compose.yaml` y a `.env.example`. Depurar el backend desde IntelliJ exige conectar el depurador al contenedor.

## ADR-03 · Toda respuesta del backend al panel y a la tienda web es un envoltorio con data, messages y pagination

**Contexto**: El backend respondía con 3 formas: el dato suelto, `content`/`page` en los listados y `ProblemDetail` (RFC 9457) en los errores, con el `detail` de Spring en inglés. Los borrados daban 204 sin cuerpo, y el frontend inventaba los mensajes de confirmación.
**Decisión**: Toda respuesta es `{ data, messages, pagination }`, inspirada en JSON:API y en la guía JSON de Google. `data` va siempre, también `null` en los errores y los borrados. `messages` va solo si hay algo: `info`, un texto en las altas, ediciones y borrados, y `error`, una lista de `{code, field, description}` con un `code` estable, `field` solo en la validación con la ruta completa, y `description` en español. `pagination` (`number`, `size`, `totalElements`, `totalPages`) va solo en los listados paginados. Los estados HTTP se mantienen, y el DELETE da 200 para llevar su mensaje. Las reglas están en [Arquitectura del backend](../backend/architecture.md#errores) y [Arquitectura del frontend](../frontend/architecture.md#carga-y-errores).
**Alternativas descartadas**: Seguir con `ProblemDetail`, porque da 2 formas (la de éxito y la de error) y no tiene sitio para un mensaje de info. `type` en lugar de `code`, porque en RFC 9457 `type` es una URI y en el frontend `tipo` ya es info/warning/error. `info` como lista, porque cada operación dice una sola cosa. Un 204 en el DELETE, porque no lleva el mensaje. Un esquema genérico único en el contrato, porque OpenAPI 3.0 no tiene genéricos y Swagger UI no diría qué lleva `data`.
**Consecuencias**: El cliente lee siempre la misma forma y decide por `code`, no por el texto. Cada respuesta del contrato declara su envoltorio, y el `pom.xml` lo mapea con `schemaMappings` a `ApiResponse<T>` de `shared.response`. La API para las Tiendas tiene su propio formato, el del enunciado.
