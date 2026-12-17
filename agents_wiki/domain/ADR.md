---
description: Las 5 decisiones de negocio en las que la fábrica se aparta del enunciado o lo completa, sobre cuándo baja el stock, qué compra y paga la fábrica, cuántas veces se contrata el transporte de un pedido, cuándo se puede borrar un material y cómo se cambia y se genera el código de un territorio, con sus alternativas descartadas. Leer cuando propones un cambio en una regla de negocio de la fábrica.
---

# Decisiones del dominio

Cada entrada está en vigor. Una decisión nueva se añade al final con el número siguiente, y nunca se reutiliza un número.

## ADR-01 · El stock baja al fabricar cada pieza

**Contexto**: El enunciado se contradice: el escenario 2 descuenta el stock con el primer pago, y las reglas de negocio lo descuentan al fabricar.
**Decisión**: El primer pago no toca el stock. Cada pieza fabricada gasta 1 unidad de su material en el momento en que se fabrica. Fabricar comprueba el stock de todo el pedido, menos lo que aún deben gastar los pedidos que ya están en la planta, y 2 pedidos no pueden reservar el mismo material a la vez.
**Alternativas descartadas**: Descontar con el primer pago, como dice el escenario 2, porque el stock no reflejaría el material que hay en el taller. Descontar todo el pedido al pulsar Fabricar, más simple, pero los materiales de la pantalla de la planta no bajarían pieza a pieza, como describe el enunciado.
**Consecuencias**: Un pedido pagado puede esperar en Recibido por falta de material, mientras la fábrica lo compra al Proveedor. La fábrica se aparta del texto del escenario 2.

## ADR-02 · La fábrica solo compra al Proveedor y al Transporte, y cada pago pertenece a una compra

**Contexto**: Una compra se paga antes de que llegue su factura. El enunciado admite también facturas de otras empresas, como la luz del taller, pagadas en la propia factura.
**Decisión**: Las empresas de fuera de la cadena del mueble quedan fuera del alcance. Cada pago hecho y cada factura recibida pertenece a 1 compra, y una compra tiene como máximo 1 factura recibida. Una factura recibida que llega por integración se liga a su compra por el CIF del vendedor y el número de pedido, y se descarta si ninguna compra coincide. Al ligar una factura, los pagos que ya tenía la compra cuentan como pagos de esa factura.
**Alternativas descartadas**: Un pago o una factura que puede pertenecer a una compra o ir suelto, que cubre la factura de la luz pero añade un caso que el proyecto no necesita. Una compra inventada para cada factura externa, porque registra compras que nunca existieron.
**Consecuencias**: No hay pagos ni facturas recibidas sin compra. El IVA y el dinero esperado en el banco dejan fuera las facturas de empresas externas, y en eso se apartan del enunciado.

## ADR-03 · El transporte de un pedido se contrata una sola vez

**Contexto**: El enunciado relaciona un pedido con como máximo 1 compra de transporte, y una compra sin pagar se puede cancelar.
**Decisión**: Un pedido tiene como máximo 1 compra de transporte, también cuando esa compra está cancelada. Después de una cancelación, no se puede contratar otro transporte para el pedido.
**Alternativas descartadas**: Varias compras de transporte por pedido con solo 1 activa, porque se aparta del enunciado y complica la regla.
**Consecuencias**: Con integración, cancelar la compra de transporte deja el pedido en Preparado sin salida, así que la pantalla de cancelación lo avisa.

## ADR-04 · Un material con compras no se borra

**Contexto**: El enunciado deja borrar un material si no lo usa ningún despiece, pero cada compra guarda los materiales que compró.
**Decisión**: Un material solo se borra si no lo usa ningún despiece ni ninguna compra.
**Alternativas descartadas**: Borrarlo aunque tenga compras, como dice el enunciado, porque las compras antiguas perderían el material, o cada línea de compra necesitaría una copia del código y el nombre del material.
**Consecuencias**: El historial de compras queda completo. Un material que se compró alguna vez no se puede borrar, y en eso se aparta del enunciado.

## ADR-05 · El código de un territorio se puede cambiar, y al crearlo se puede generar

**Contexto**: El enunciado identifica cada comunidad, provincia y municipio por su código INE, y no permite cambiarlo al editar. La fábrica quiere corregir un código sin perder la relación de un territorio con su padre y sus hijos, y dar de alta un territorio sin buscar un código libre.
**Decisión**: Un territorio se identifica por sí mismo, no por su código. El código es único y se puede cambiar al editar, tenga hijos o no. Al crear es opcional: sin código, recibe el siguiente al último, y un municipio, el siguiente al último código de los municipios de su provincia, o el primero con el código de la provincia si no tiene ninguno. Las reglas están en [Territorios](territorios.md).
**Alternativas descartadas**: Un código que no cambia, porque no se podría corregir. Cambiarlo solo sin hijos, porque casi todos los territorios tienen hijos. Exigir que el código de un municipio empiece por el de su provincia, porque un cambio de código de la provincia lo rompería. Generar el siguiente de toda la tabla para los municipios, porque se perdería el prefijo de la provincia. Buscar entre los municipios cuyo código empieza por el código actual de la provincia, porque es una regla más difícil de explicar y solo cambia el resultado cuando el código de la provincia ha cambiado o un municipio se ha movido. Buscar el primer hueco libre cuando se acaban los códigos, porque ya no sería el siguiente al último.
**Consecuencias**: El código de un municipio puede no empezar por el de su provincia. Si la provincia cambia de código, sus municipios nuevos siguen la numeración de los que ya tiene, con el prefijo anterior, hasta que se indique un código. Cuando no queda un código siguiente con el formato, el alta se rechaza y hay que indicar uno libre.
