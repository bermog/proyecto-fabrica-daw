---
description: Las decisiones que abarcan el frontend y el backend, como que el frontend combine en 1 pantalla los datos de 2 módulos del backend, con sus alternativas descartadas. Leer cuando propones un cambio que abarca el frontend y el backend.
---

# Decisiones comunes

Cada entrada está en vigor. Una decisión nueva se añade al final con el número siguiente, y nunca se reutiliza un número.

## ADR-01 · El frontend compone las pantallas con datos de varios módulos del backend

**Contexto**: Algunas pantallas mezclan datos de módulos del backend que no pueden depender entre sí. La pantalla de materiales muestra lo pedido al Proveedor (`compras`) y los muebles que usan cada material (`fabricacion`), e `inventario` no puede depender de ninguno de los dos. El listado de clientes muestra cuántos pedidos tiene cada Tienda (`ventas`), y `usuarios` no puede depender de `ventas`.
**Decisión**: Cada módulo del backend ofrece un endpoint con sus propios datos, y el frontend los combina en la pantalla.
**Alternativas descartadas**: El endpoint en el módulo que ya depende del otro (`compras` para los materiales, `ventas` para los clientes), 1 sola llamada, pero la pantalla queda repartida en módulos a los que no pertenece. Que `inventario` y `usuarios` reciban esos datos por eventos y guarden una copia, sin llamadas extra, pero con datos duplicados que mantener al día.
**Consecuencias**: Sin dependencias nuevas entre módulos del backend. Esas pantallas hacen 2 llamadas desde el navegador. Las pantallas que lo hacen están en [Arquitectura del frontend](../frontend/architecture.md#dependencias).
