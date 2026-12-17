---
description: Las integraciones opcionales del backend, la API que la fábrica ofrece a las Tiendas, las llamadas HTTP al Transporte, al Proveedor y al Banco, las colas de RabbitMQ que lee y publica, y cómo se tratan los mensajes repetidos. Leer cuando añades o cambias una integración, una cola, un mensaje o una llamada a otro sistema.
---

# Integraciones del backend

Cada integración es opcional: sin ella, un Trabajador hace el paso a mano, según [Ciclo del pedido](../domain/ciclo-del-pedido.md). Lo que hace la Tienda con la integración está en [Producto](../domain/product.md), y 2 detalles más de las llamadas, en [Monolito modular](modular-monolith.md#integraciones).

## API para las Tiendas

| Ruta | Módulo | Responde |
|------|--------|----------|
| `POST /api/pedidos` | `ventas` | `201`, o `422` con el motivo |
| `POST /api/pedidos/{numero}/cancelacion` | `ventas` | `204`, `404`, o `422` con `PEDIDO_CONFIRMADO` |

- Las 2 necesitan la cabecera `X-API-Key`, según [Seguridad](security.md).
- `PedidoApiExceptionHandler`, limitado a `PedidoApiController` y con más prioridad que `VentasExceptionHandler`, responde `422` con `{ "motivo": "..." }` y `404` sin cuerpo, como fija el enunciado.

## Llamadas a otros sistemas

| Sistema | Ruta | Módulo |
|---------|------|--------|
| Transporte | `POST /api/calculos` | `ventas` |
| Transporte | `POST /api/pedidos`, `POST /api/pedidos/{numero}/cancelacion` | `compras` |
| Proveedor | `GET /api/materiales`, `POST /api/pedidos`, `POST /api/pedidos/{numero}/cancelacion` | `compras` |
| Banco | `POST /api/transferencias` | `compras` |

- `POST /api/calculos` del Transporte es pública. Las demás rutas usan la cabecera `X-API-Key` con la clave que cada empresa da a la fábrica, guardada en `application.yml`.
- Cada llamada es una interfaz de `internal.application.client`, como `CalculoEnvioClient` o `ProveedorClient`, implementada con `RestClient` en `internal.client.impl`.
- `compras` envía al Transporte los nombres del municipio y la provincia de origen y de destino, sacados de `territorios`.

## Colas de RabbitMQ

[backend/pom.xml](/backend/pom.xml) no tiene Spring AMQP, así que el código no lee ni publica mensajes y el backend arranca sin RabbitMQ. Lo que sigue es el diseño.

| Cola | Sentido | Módulo |
|------|---------|--------|
| `comercio.transferencia.recibida.{CIF}` | Lee | `ventas` |
| `comercio.pedido.estado.{CIF}` | Lee | `compras` |
| `comercio.factura.emitida.{CIF}` | Lee | `compras` |
| `comercio.pedido.estado.{CIFtienda}` | Publica | `ventas` |
| `comercio.factura.emitida.{CIFtienda}` | Publica | `ventas` |

- `{CIF}` es el CIF de la fábrica, de `fabrica.cif`, siempre en mayúsculas. Quien lee declara la cola, y quien publica no.
- `RabbitConfig` de `shared` solo tiene la parte técnica, como el converter JSON y el template. Cada módulo declara las colas que lee en su `<Modulo>RabbitConfig` de `internal.messaging`.
- Los listeners de `internal.messaging` convierten el mensaje en un DTO de `application.usecase.dto` y llaman al use case.
- `PedidoEstadoMessage` se publica siempre con `subestado: null`.
- Los mensajes se publican después del commit, con `@TransactionalEventListener(phase = AFTER_COMMIT)`, y sin outbox. Si RabbitMQ falla justo después del commit, la Tienda pierde ese aviso (ADR-10 de [las decisiones del backend](ADR.md)).
- `spring.rabbitmq.listener.simple.default-requeue-rejected=false`: un mensaje que falla se descarta.
- Un mensaje repetido no se procesa dos veces, por las unique keys de [Persistencia](persistence.md#claves-y-relaciones). Una factura recibida sin compra que coincida se descarta.
- El stock nunca sube por un mensaje: solo cuando un Trabajador recibe la mercancía.
