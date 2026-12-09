---
description: Las compras al Proveedor y al Transporte, sus estados, pagos, facturas recibidas y recepción de la mercancía, y la regla de que el transporte de un pedido se contrata una sola vez. Leer cuando creas, pagas, cancelas o recibes una compra, registras una factura recibida o contratas el transporte.
---

# Compra

Una Compra es una compra de la fábrica. La fábrica solo compra a 2 vendedores: materiales al Proveedor y expediciones al Transporte.

## Identidad

- Una compra se identifica por el CIF del vendedor y el número de pedido del vendedor. Su número es `HG-COM-2026-0012`, que se reinicia cada año.
- Una compra no se modifica: solo cambia su estado.
- Una compra de materiales guarda cada material con su cantidad y su precio.

## Estados

*Pendiente de pago*, *Recibido*, *Pendiente del segundo pago*, *Preparado*, *Enviado*, *Entregado* y *Cancelado*. Una compra no tiene *En fabricación*.

- Sin integración, un Trabajador marca el estado a mano. El estado solo avanza en el orden de arriba.
- A *Cancelado* solo se llega desde *Pendiente de pago*. Cancelar una compra también la cancela en el vendedor, que solo lo acepta en *Pendiente de pago*.
- Con integración, los estados llegan del vendedor.

## Pagos

- Cada pago pertenece a una compra, y una compra tiene como máximo 2 pagos. Los pagos se apuntan siempre en la compra.
- La factura llega después del pago. Cuando llega la factura de una compra, se le asignan los pagos que ya tenía la compra.

## Facturas recibidas

- Una factura recibida viene del Proveedor o del Transporte, y pertenece exactamente a 1 compra. Las facturas de otras empresas, como la luz del taller, quedan fuera del alcance.
- Sin integración, un Trabajador la registra eligiendo la compra. Con integración, se liga a su compra por el CIF del vendedor y el número de pedido. Si ninguna compra coincide, se descarta.
- La misma factura nunca se registra dos veces, y no se borra ninguna factura recibida.
- Un Trabajador ve cada factura recibida con lo pagado y lo que falta, y filtra las pendientes.

## Recepción de la mercancía

Un Trabajador recibe la mercancía con el albarán del vendedor. La compra pasa a *Entregado* y sube el stock de cada material, según [Material](material.md).

## Transporte de un pedido

- El transporte de un Pedido solo se contrata con el pedido en *Preparado*, y una sola vez. Si se cancela esa compra, el transporte del pedido no se puede volver a contratar.
- La compra tiene 1 o más expediciones. Cada expedición tiene sus bultos, precargados desde el pedido, y un número de seguimiento.
- *Enviado* y *Entregado* de la compra al transporte también cambian el estado del Pedido.

Las decisiones detrás de estas reglas son ADR-02, ADR-03 y ADR-04 de [las decisiones del dominio](ADR.md).
