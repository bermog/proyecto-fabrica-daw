---
description: Tareas del issue 20, reconstruidas después del trabajo — la regla de comentarios del frontend en la wiki, la limpieza de los comentarios que repiten el código en TypeScript y SCSS, el mock confirmacionFalsa() y lo que queda por revisar.
---

# Plan del issue 20: reducir los comentarios del frontend

**Reconstruido el 20 de diciembre de 2026**, después del trabajo, a partir del issue, los 9 commits y el diff. No hubo plan previo.

## Intención
El código debe entenderse a la primera. Los comentarios que lo repiten se desactualizan, y la IA los lee como instrucciones. Solo se comenta un «por qué» que el código no puede decir, en una línea.

## Tareas hechas
- [✅] 1. Quitar del roadmap la tarea de TypeScript strict y ordenar su formato (`46105a0`).
- [✅] 2. Fijar en la wiki la regla de comentarios y la de nombres de métodos (`989778f`).
- [✅] 3. Reducir los comentarios de los componentes genéricos y pasar a la wiki los 2 huecos de `hg-formulario` (`d279cc0`, `c836601`).
- [✅] 4. Limpiar diálogos de territorio, pantallas y layout (`5b5a2c8`, `25f7821`).
- [✅] 5. Limpiar los estilos: cabeceras y valores repetidos como `// 0px` (`f6df085`).
- [✅] 6. Limpiar la API y la configuración (`a59f9b3`).
- [✅] 7. Unificar en `confirmacionFalsa()` el mock repetido en 4 specs (`224a439`).
- [✅] 8. Comprobar: pasan los 148 tests y `ng build`.

**Resultado aproximado, en líneas con comentario:** TypeScript sin specs, de 232 a 69; specs, de 44 a 24; SCSS, de 107 a 59; HTML, de 11 a 6.

## Tareas pendientes
- [✅] 9. Revisar los 19 bloques de comentario de 2 a 5 líneas que quedan, porque la regla pide una. Por ejemplo `paginacion.ts:8`, `_c-tarjeta.scss:1`, `diseno.ts:6` y `_app.scss:4`, que repite el ADR-11. Los 3 comentarios de `municipio-listado` ya están cambiados, sin la referencia `T21`, y no se vuelven a tocar.
- [✅] 10. Repetir los tests y `ng build`.
- [✅] 11. Un solo commit con los cambios de la 9, los 3 comentarios de `municipio-listado` y este plan.
- [✅] 12. Revisión de Fernando: que no se haya perdido ningún «por qué» útil.

## Decisiones
- La regla vive en `agents_wiki/frontend/architecture.md`, y el backend la sigue con 2 excepciones de Javadoc.
- El uso de un componente se documenta en `componentes-genericos.md`, no en el código.
- `*.testing.ts` queda fuera del build de producción.

## Documentación
- Hecho: `agents_wiki/frontend/architecture.md` (comentarios y nombres de métodos), `agents_wiki/frontend/componentes-genericos.md` (huecos de `hg-formulario`), `agents_wiki/backend/architecture.md` (la misma regla) y `agents_wiki/index.md`.
- Pendiente: nada.

## Dudas pendientes
- ¿Chequeo automático que cuente comentarios? Recomendado: no en este issue.
- ¿Terminar de limpiar specs y HTML? Ya están limpios en parte. Recomendado: dejarlos así.

## Descartado
No quedó registrada ninguna alternativa durante el trabajo.

## Fuera de alcance
- El código del backend, `.claude/skills` y cualquier cambio de funcionamiento.
