---
description: Los materiales del almacén de la fábrica, su stock y su mínimo, los 2 únicos hechos que cambian el stock y cuándo se puede borrar un material. Leer cuando cambias el stock, el mínimo, la pantalla de materiales o el borrado de un material.
---

# Material

La fábrica solo tiene almacén de materiales, no de muebles. Cada material tiene un stock y un mínimo.

## Stock

- El stock nunca se cambia a mano. Sube cuando un Trabajador recibe la mercancía de una compra, según [Compra](compra.md), y baja cuando la planta fabrica una pieza, según [Fabricación](fabricacion.md).
- Un aviso del Proveedor nunca cambia el stock. Solo lo cambia la recepción de la mercancía.
- El stock nunca baja de 0.

## Mínimo

- El listado de materiales marca cada material por debajo de su mínimo, y se puede filtrar por esa marca.
- Un Trabajador vigila el stock y los materiales bajo el mínimo.
- La pantalla de materiales muestra también la cantidad pedida al Proveedor y aún no recibida, y el detalle de un material muestra los muebles que lo usan.

## Borrado

Un material solo se borra si no lo usa ningún despiece ni ninguna compra, para que el historial de compras quede completo. Ver ADR-04 de [las decisiones del dominio](ADR.md).
