---
description: El resumen del producto, qué hace la fábrica de muebles y qué queda fuera de su alcance, sus capacidades, los 2 roles con sus casos de uso y el valor del proyecto educativo. Leer cuando necesitas la visión de conjunto de la aplicación o compruebas si una funcionalidad entra en el alcance.
---

# Producto

Aplicación de gestión de una **fábrica de muebles**. Es una de las cinco aplicaciones de la cadena del mueble: **Tienda**, **Fábrica**, **Proveedores**, **Banco** y **Transporte**.

- **Fabrica bajo pedido** y vende muebles a Tiendas.
  - No tiene almacén de muebles, solo almacén de **materiales**.
  - Cada mueble tiene un **despiece**: sus piezas, con el material y el acabado de cada una.
- **Fabrica en su planta** cuando la Tienda paga el pedido.
  - La planta fabrica el pedido entero.
  - Cada pieza gasta su material del stock **al fabricarse**.
  - Lo que falta se compra antes al **Proveedor**.
- **Contrata el Transporte** cuando el pedido está hecho, para llevarlo a la Tienda.
- **Lleva sus cuentas**: facturas emitidas y recibidas, IVA trimestral y dinero que debería haber en el **Banco**.

Alcance:

- **Simula el taller**: la pantalla de la planta fabrica línea a línea todos los muebles del pedido (piezas → acabados → montaje).
- **No gestiona el Transporte**: solo sabe cuándo sale y cuándo llega el pedido.

## Capacidades

- **Catálogo**
  - Muebles y categorías.
  - Por mueble: **despiece** (piezas con tipo, cantidad, material y acabado) y **bulto** (peso y medidas).
- **Planta de fabricación** (simulada)
  - Líneas configurables de tipo **Pieza**, **Acabado** o **Montaje**.
  - Un pedido con algo sin línea no se puede fabricar.
- **Pedidos de Tiendas**
  - Carrito y pedido, con pago **de una vez** o en **dos plazos del 50 %**.
  - Ciclo de vida: *Pendiente de pago* → (*Cancelado*) → *Recibido* → *En fabricación* → (*Pendiente del segundo pago*) → *Preparado* → *Enviado* → *Entregado*.
- **Stock y compras**
  - Stock de materiales con **mínimos**: sube al recibir compras y **baja al fabricar**.
  - Compras al **Proveedor** (materiales) y al **Transporte** (expediciones).
- **Facturación**
  - **Facturas emitidas** (IVA 21 % incluido en el precio) y **albaranes**, en PDF.
  - **Facturas recibidas**.
- **Cuentas**
  - IVA a pagar por trimestre.
  - Dinero esperado en el Banco.
- **Integración opcional** con Tienda, Proveedores, Transporte y Banco
  - Una Tienda con API key hace y cancela pedidos desde su propia aplicación.
  - La fábrica avisa a cada Tienda de los cambios de estado de sus pedidos y de cada factura emitida.
  - La parte técnica está en [Integraciones del backend](../backend/integrations.md).
  - **Sin integración**, el trabajador hace esas acciones a mano.
- **Direcciones**: comunidades autónomas, provincias y municipios del **INE**.

## Roles

- **Cliente**: una Tienda de muebles (empresa).
  - Ve el catálogo **sin registrarse**.
  - Para pedir, **registra la Tienda** y entra con su email.
  - Solo opera sobre su carrito, sus pedidos y sus datos.
- **Trabajador**: empleado de la fábrica.
  - Accede al **panel**: pedidos, muebles, categorías, materiales, planta, compras, facturas emitidas y recibidas, cuentas, clientes, trabajadores y comunidades/provincias/municipios.
  - Lo da de alta otro trabajador; el primero viene creado al instalar la aplicación.

## Casos de uso

### Cliente (Tienda)

- **Cuenta**
  - Registrar la Tienda (nombre, CIF, dirección, IBAN, email) y entrar con su email.
  - Ver y cambiar sus datos (dirección, IBAN, email) y su contraseña.
  - El nombre y el CIF no se cambian, y la Tienda no se da de baja.
- **Catálogo y carrito**
  - Buscar muebles por categoría, nombre y precio.
  - Llenar el carrito.
- **Hacer el pedido**
  - Elegir la dirección de entrega (por defecto, la de la Tienda).
  - Elegir el pago: de una vez o en dos plazos del 50 %.
  - Ver los gastos de envío y el total.
- **Pagar**
  - Por transferencia, con el número de pedido en el concepto.
  - Ver los pagos recibidos y lo que falta.
- **Seguir los pedidos**
  - Ver su estado.
  - Cancelar uno que siga *Pendiente de pago*.
  - Descargar en PDF la **factura** (al confirmarse) y el **albarán** (al enviarse).
- **Con API key** (desde su propia aplicación)
  - Hacer un pedido.
  - Cancelarlo mientras esté *Pendiente de pago*.
  - Recibir cada cambio de estado de sus pedidos y la factura emitida.

### Trabajador

- **Catálogo y fabricación**
  - Llevar muebles, categorías, materiales y despieces.
  - Llevar tipos de pieza, acabados y líneas de fabricación.
    - Solo se borran si no los usa ningún despiece ni ninguna línea.
- **Stock**
  - Vigilar el stock y los materiales bajo el mínimo.
- **Clientes**
  - Consultar las Tiendas registradas con su CIF, sus datos y sus pedidos.
  - <mark>Dar la API key a una Tienda</mark> (una nueva sustituye a la anterior).
- **Pedidos**
  - Consultarlos filtrados por estado, con sus muebles, pagos y los materiales que gastan.
  - Confirmar las transferencias recibidas.
  - Cancelar los pedidos sin pagar.
  - Poner el **precio fijo de gastos de envío** cuando no hay integración con el Transporte.
    - Con integración, los calcula el Transporte.
- **Fabricar un pedido**
  - Solo si está *Recibido* y hay stock de todos los materiales que gasta.
  - Pasa a *En fabricación* y abre la **planta**, que gasta el stock pieza a pieza.
  - Si falta stock, el listado avisa y el pedido espera en *Recibido* mientras se compra al Proveedor.
  - Al terminar la planta, el pedido pasa solo a:
    - *Preparado*, si está pagado entero.
    - *Pendiente del segundo pago*, si falta el segundo plazo. Pasa solo a *Preparado* al apuntar el pago.
- **Enviar un pedido**
  - Contratar el Transporte de un pedido *Preparado*: una o varias expediciones, con sus bultos por líneas (precargados desde el pedido) y su número de seguimiento.
  - Con integración, *Enviado* y *Entregado* llegan por mensaje del Transporte.
- **Compras**
  - Comprar materiales al Proveedor.
  - Pagar las compras.
  - Recibir la mercancía con su albarán.
  - Consultarlas (materiales o expediciones, pagos y factura).
  - Marcar a mano su estado si no hay integración.
  - Cancelar las que sigan *Pendiente de pago*.
- **Facturas**
  - **Emitidas**: consultarlas y descargar en PDF la factura y el albarán de cada pedido.
  - **Recibidas** (del Proveedor o del Transporte; las de otras empresas, como la luz del taller, quedan fuera del alcance):
    - Registrarlas y pagarlas.
    - Consultarlas con lo pagado y lo que falta.
    - Filtrar las pendientes de pago.
- **Cuentas**
  - Consultar el IVA trimestral.
  - Consultar el dinero esperado en el Banco.
- **Trabajadores**
  - Dar de alta y de baja trabajadores (no a sí mismo).
  - Cambiar su propio nombre, email y contraseña.
- **Direcciones**
  - Llevar comunidades autónomas, provincias y municipios.

## Valor del proyecto

Proyecto educativo de DAW: una aplicación completa, integrable con las de otros grupos, que enseña a construir software de negocio con:

- **Arquitectura limpia**.
- **API first**.
- **Pruebas automatizadas**.
- **Despliegue real**: lo que no está desplegado no existe.
