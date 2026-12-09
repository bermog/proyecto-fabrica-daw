---
description: El flujo completo de un Pedido desde el carrito hasta la entrega, a través de la venta, el pago, la fabricación, las compras y el transporte, con el paso manual que sustituye a cada integración. Leer cuando cambias un paso del flujo del pedido o una integración con la Tienda, el Banco o el Transporte.
---

# Ciclo del pedido

1. La Tienda llena su carrito, elige la dirección de entrega y la forma de pago, y hace el pedido. El pedido queda *Pendiente de pago*.
2. El primer pago llega del Banco, o lo apunta un Trabajador. El pedido pasa a *Recibido* y se emite la factura.
3. Un Trabajador pulsa Fabricar. Si hay stock, el pedido pasa a *En fabricación*. Si no, espera en *Recibido* mientras se compra el material, según [Compra](compra.md).
4. La planta fabrica las piezas, aplica los acabados y monta los muebles. Cada pieza gasta su material, según [Fabricación](fabricacion.md).
5. Cuando se monta el último mueble, el pedido pasa a *Preparado*, o a *Pendiente del segundo pago* si falta el segundo plazo. Entonces el segundo pago lo pasa a *Preparado*.
6. Un Trabajador contrata el Transporte para el pedido. El albarán se crea cuando el pedido pasa a *Enviado*, y el pedido termina en *Entregado*.

## Integración

La integración con las otras aplicaciones de la cadena del mueble (Tienda, Proveedor, Transporte y Banco) es opcional. Sin ella, un Trabajador hace cada paso a mano.

| Paso | Con integración | Sin integración |
|------|-----------------|-----------------|
| Pedido de la Tienda | La aplicación de la Tienda lo hace con su API key. | La Tienda pide en la tienda web. |
| Pago de la Tienda | El Banco avisa de la transferencia. | Un Trabajador confirma la transferencia. |
| Gastos de envío | Los calcula el Transporte. | Un precio fijo que pone un Trabajador. |
| *Enviado* y *Entregado* | Los avisa el Transporte. | Los apunta un Trabajador. |
| Cambios de estado y facturas para la Tienda | Los recibe la aplicación de la Tienda. | La Tienda los ve en la tienda web. |

La parte técnica de las integraciones está en la [página de integraciones del backend](../backend/integrations.md).
