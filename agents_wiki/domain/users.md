---
description: Los 2 roles de usuario de la aplicación de la fábrica, Cliente para una Tienda de muebles y Trabajador para un empleado de la fábrica, qué hace cada rol con la aplicación y qué puede hacer cada uno. Leer cuando añades una funcionalidad o una pantalla, o cambias quién puede usarla.
---

# Usuarios

## Roles

- Cliente: una Tienda de muebles, una empresa que compra a la fábrica. Ve el catálogo sin registrarse. Para pedir, registra la Tienda con nombre, CIF, dirección, IBAN y email, y entra con su email. Solo opera sobre su carrito, sus pedidos y sus datos. Puede cambiar su dirección, IBAN, email y contraseña, pero nunca su nombre ni su CIF, y no puede darse de baja. Paga por transferencia con el número de pedido en el concepto, sigue sus pedidos, cancela un pedido que siga *Pendiente de pago* y descarga la factura y el albarán de sus pedidos.
- Cliente con API key: la misma Tienda, desde su propia aplicación. Un Trabajador le da la clave, y una clave nueva sustituye a la anterior. Con la clave, la aplicación hace un pedido, lo cancela mientras esté *Pendiente de pago* y recibe cada cambio de estado de sus pedidos y cada factura emitida.
- Trabajador: un empleado de la fábrica, y el único rol que abre el panel. El panel cubre pedidos, muebles, categorías, materiales, la planta, compras, facturas emitidas y recibidas, cuentas, clientes, trabajadores y los territorios. Un Trabajador da de alta a otro Trabajador, y el primero es `admin` con contraseña `admin`. Un Trabajador puede dar de baja a otros trabajadores, pero no a sí mismo, y solo cambia su propio nombre, email y contraseña.

La parte técnica de los roles, el login y la API key está en la [página de seguridad del backend](../backend/security.md).
