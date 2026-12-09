---
description: Las palabras de la fábrica de muebles con un significado propio del proyecto, como despiece, acabado, planta, albarán, bulto y expedición, 1 línea cada una. Leer cuando nombras un concepto del dominio en el código, una pantalla o una página.
---

# Glosario

- **Acabado**: El acabado que recibe en la planta una pieza de un despiece. Cada pieza de un despiece tiene 1 acabado.
- **Albarán**: La nota de entrega de un Pedido, creada cuando el pedido pasa a *Enviado*. Un vendedor también envía uno con la mercancía de una Compra.
- **API key**: La clave que un Trabajador da a una Tienda para que la aplicación de la Tienda haga y cancele pedidos. Una clave nueva sustituye a la anterior.
- **Banco**: La aplicación de la cadena del mueble que mueve el dinero de las transferencias entre las Tiendas, la fábrica y sus vendedores.
- **Bulto**: Un paquete con su peso y sus medidas. Cada mueble tiene el bulto de su embalaje, y cada expedición lleva bultos.
- **Carrito**: La lista de muebles que reúne una Tienda antes de hacer un Pedido. Una Tienda tiene como máximo 1.
- **Cliente**: El rol de una Tienda en la aplicación.
- **Compra**: Una compra de la fábrica, de materiales al Proveedor o de expediciones al Transporte.
- **Despiece**: La lista de piezas de un mueble, cada una con su tipo de pieza, cantidad, material y acabado.
- **Disponible**: El stock de un material menos lo que aún deben gastar las fabricaciones en curso.
- **Expedición**: Un envío contratado al Transporte para un Pedido, con sus bultos y un número de seguimiento.
- **Fabricar**: La acción de un Trabajador que inicia la fabricación de un Pedido en *Recibido*.
- **Factura emitida**: La factura que la fábrica emite a una Tienda con el primer pago de un Pedido, por el importe entero, con el IVA del 21 % incluido.
- **Factura recibida**: La factura del Proveedor o del Transporte por una Compra.
- **Gastos de envío**: Lo que cuesta enviar un Pedido, un precio fijo o calculado por el Transporte.
- **Línea de fabricación**: Una línea de la planta, de tipo Pieza, Acabado o Montaje.
- **Material**: Una materia prima del almacén de la fábrica, con su stock y su mínimo.
- **Montaje**: El último paso de la planta, que monta un mueble con sus piezas acabadas.
- **Mueble**: Un mueble del catálogo.
- **Mínimo**: El stock de un material por debajo del cual el material queda marcado.
- **Panel**: La parte de la aplicación que solo abre un Trabajador.
- **Pedido**: Un pedido de muebles que una Tienda hace a la fábrica.
- **Pieza acabada**: Una cantidad de piezas de 1 tipo de pieza, material y acabado de 1 Pedido, a la espera del montaje.
- **Pieza fabricada**: Una cantidad de piezas de 1 tipo de pieza y material de 1 Pedido, a la espera de su acabado.
- **Planta**: El taller simulado que fabrica un Pedido línea a línea, con piezas, acabados y montaje.
- **Plazo**: Un pago del 50 % de un Pedido, cuando la Tienda paga en 2 plazos.
- **Proveedor**: La aplicación y la empresa de la cadena del mueble que vende materiales a la fábrica.
- **Tienda**: Una tienda de muebles, la empresa que compra muebles a la fábrica.
- **Tipo de pieza**: La clase de una pieza de un despiece.
- **Trabajador**: Un empleado de la fábrica, el rol que usa el panel.
- **Transporte**: La aplicación y la empresa de la cadena del mueble que lleva los Pedidos a las Tiendas.
