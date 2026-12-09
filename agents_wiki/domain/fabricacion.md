---
description: Cómo fabrica la planta simulada un pedido pagado, el despiece de cada mueble, las líneas de planta de tipo Pieza, Acabado y Montaje, la comprobación de stock antes de Fabricar y el stock que gasta cada pieza. Leer cuando cambias el despiece, las líneas de la planta, la acción Fabricar o la pantalla de la planta.
---

# Fabricación

La fabricación es el proceso que convierte un Pedido pagado en muebles terminados. Abarca el [Pedido](pedido.md), el [Mueble](mueble.md) con su despiece y el [Material](material.md) con su stock. La planta es simulada: la pantalla de la planta fabrica línea a línea todos los muebles del pedido.

## Despiece

- Cada mueble tiene un despiece con 1 o más piezas. Cada pieza tiene un tipo de pieza, una cantidad, un material y un acabado, todos obligatorios.
- Un tipo de pieza, un acabado o un mueble solo se quita si no lo usa ningún despiece ni ninguna línea de la planta.

## Líneas de la planta

- Un Trabajador configura las líneas de la planta. Cada línea tiene un tipo: Pieza, Acabado o Montaje.
- Una línea de Pieza fabrica 1 tipo de pieza, una de Acabado aplica 1 acabado y una de Montaje monta 1 mueble. Una línea tiene exactamente 1 de ellos, según su tipo.
- Un pedido con una pieza, un acabado o un mueble sin línea no se puede fabricar.

## Inicio, la acción Fabricar

- Un Trabajador pulsa Fabricar en un pedido en *Recibido*. El pedido pasa a *En fabricación* y se abre la planta.
- Solo empieza si cada pieza, acabado y mueble del pedido tiene una línea, y si hay stock disponible de cada material que gasta el pedido.
- Stock disponible = stock − lo que aún deben gastar las fabricaciones en curso. La comprobación retiene los materiales para que 2 pedidos no tomen el mismo stock.
- Si falta stock, el listado de pedidos avisa, y el pedido espera en *Recibido* mientras se compra el material al Proveedor.

## Pasos

1. Piezas: cada pieza fabricada gasta 1 unidad de su material en ese momento.
2. Acabados: cada pieza fabricada recibe su acabado.
3. Montaje: las piezas acabadas se montan en muebles. El montaje solo usa piezas acabadas.

- La planta fabrica el pedido entero, no una parte.
- Las piezas fabricadas y las acabadas son cantidades en un depósito intermedio de la planta, no piezas sueltas. Una cantidad desaparece al llegar a 0.
- Cada cantidad pertenece a 1 pedido, así que un pedido nunca usa las piezas de otro, y la planta sabe qué le queda por montar a cada pedido.

## Fin

Cuando se monta el último mueble del pedido, el pedido pasa solo a *Preparado* si está pagado entero, o a *Pendiente del segundo pago* si falta el segundo plazo.

Las decisiones detrás de estas reglas son ADR-01 de [las decisiones del dominio](ADR.md), y ADR-09 y ADR-19 de [las decisiones del backend](../backend/ADR.md).
