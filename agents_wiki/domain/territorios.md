---
description: Las comunidades autónomas, provincias y municipios del INE que usan las direcciones, el código único de cada uno, cómo se genera al crear, cuándo se puede cambiar el código o el padre y cuándo se puede borrar. Leer cuando cambias una dirección o el mantenimiento de comunidades, provincias o municipios.
---

# Territorios

Las direcciones de las Tiendas, de los pedidos y de la fábrica usan las comunidades autónomas, provincias y municipios del INE.

- Los datos del INE se cargan al instalar la aplicación. Cada territorio tiene un código INE único, pero no es lo que lo relaciona con su padre: cambiar el código no cambia su padre ni sus hijos.
- Un Trabajador los mantiene en el panel.
- Una provincia pertenece a una comunidad autónoma y un municipio a una provincia. Al editarlos, una provincia puede cambiar de comunidad y un municipio de provincia.
- Al editarlo, cada uno puede cambiar de código si el nuevo no es el de otro, tenga hijos o no.
- El código de una comunidad y el de una provincia tienen 2 dígitos, y el de un municipio, 5. No se puede crear uno con un código que ya existe ni con un padre que no existe.
- Al crear, el código es opcional. Sin código, se le da el siguiente al último: en un municipio, el siguiente al último código de los municipios de su provincia, o el primero con el código de la provincia (`<provincia>001`) si aún no tiene ninguno. Si no queda ninguno con el formato, hay que indicar un código libre.
- Una comunidad solo se borra si no tiene provincias, una provincia solo si no tiene municipios, y un municipio solo si no lo usa ninguna dirección.
