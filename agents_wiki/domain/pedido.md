---
description: Los estados de un Pedido de una Tienda, el pago de una vez o en 2 plazos, los precios y el IVA, los gastos de envío, la cancelación, la factura y el albarán. Leer cuando creas, pagas, cancelas, envías o facturas un pedido, o cambias sus estados.
---

# Pedido

Un Pedido es el pedido de muebles que una Tienda hace a la fábrica. La fábrica fabrica bajo pedido: no tiene stock de muebles, así que cada Pedido se fabrica después de pagarse.

## Estados

| Estado | Cuándo entra el pedido |
|--------|------------------------|
| *Pendiente de pago* | La Tienda hace el pedido. |
| *Cancelado* | La Tienda o un Trabajador lo cancela. Solo desde *Pendiente de pago*. |
| *Recibido* | Llega el primer pago. |
| *En fabricación* | Un Trabajador pulsa Fabricar, según [Fabricación](fabricacion.md). |
| *Pendiente del segundo pago* | La planta termina y el segundo plazo sigue sin pagar. |
| *Preparado* | La planta termina y el pedido está pagado entero, o llega el segundo pago después de que la planta terminara. |
| *Enviado* | El Transporte recoge el pedido. |
| *Entregado* | El Transporte entrega el pedido. |

- El estado pasa solo de *En fabricación* a *Preparado* o *Pendiente del segundo pago*, y de *Pendiente del segundo pago* a *Preparado* al apuntar el segundo pago.
- Sin integración con el Transporte, un Trabajador apunta *Enviado* y *Entregado*. Con ella, llegan del Transporte.
- La Tienda recibe cada cambio de estado, con el subestado siempre vacío.

## Precios e IVA

- El precio de los muebles incluye el IVA del 21 %.
- El pedido guarda los precios y el IVA del momento en que se hace.
- Base = total / 1,21, redondeada a céntimos. IVA = total − base.
- El pedido tiene una dirección de entrega, por defecto la de la Tienda, y gastos de envío. La Tienda ve los gastos de envío y el total antes de pedir.

## Gastos de envío

- Sin integración con el Transporte, un Trabajador pone un precio fijo de envío para todos los pedidos.
- Con integración, los calcula el Transporte.

## Pago

- La Tienda elige pagar de una vez o en 2 plazos del 50 %, así que un pedido tiene como máximo 2 pagos.
- Paga por transferencia con el número de pedido en el concepto. Un Trabajador confirma las transferencias recibidas, o llegan del Banco. La misma transferencia nunca se cuenta dos veces.
- El primer pago pasa el pedido a *Recibido* y emite la factura por el importe entero. No cambia el stock de materiales.
- Un pedido no se envía hasta que está pagado entero.
- La Tienda ve los pagos recibidos y lo que falta.

## Factura y albarán

- La factura emitida es parte del pedido, creada con el primer pago. El albarán también es parte del pedido, creado cuando el pedido pasa a *Enviado*.
- La Tienda descarga solo la factura y el albarán de sus propios pedidos. Un Trabajador descarga los de cada pedido.
- Pedidos, facturas y albaranes tienen números que se reinician cada año, sin huecos ni repeticiones: `HG-PED-2026-0047`, `HG-F-2026-0033`, `HG-ALB-2026-0029`.

## Pedidos que no se pueden fabricar

- El listado de pedidos marca cada pedido *Recibido* al que le falta stock de un material. El pedido espera en *Recibido* mientras se compra el material al Proveedor.
- El detalle de un pedido muestra sus muebles, sus pagos y los materiales que gasta.

El flujo completo desde el pedido hasta la entrega está en [Ciclo del pedido](ciclo-del-pedido.md). Las decisiones detrás de estas reglas son ADR-01 y ADR-03 de [las decisiones del dominio](ADR.md), y ADR-10 de [las decisiones del backend](../backend/ADR.md).
