---
description: Fase 2 del issue 11 — tests unitarios de territorios con JUnit 5, Mockito y AssertJ, escritos con do-test (value objects, modelos, services, use cases, TerritoriosModuleImpl, los 2 mappers con lógica escrita a mano y el save de los repositories), la tarea 7 marcada en el roadmap y mvn package en verde.
---

# Fase 2 · Tests unitarios

Deja los tests unitarios de `territorios`, sin Spring ni base de datos, con la forma de la decisión 4 de [tareas.md](tareas.md#decisiones). `mvn package` pasa todos los tests y la tarea 7 queda marcada en el roadmap.

En cada tarea, `/do-test unit create` recibe como argumento las clases de la tarea, y en el `intent`:
- el formato de la decisión 4 de [tareas.md](tareas.md#decisiones), con los ejemplos de `@DisplayName`;
- los casos de la tarea, palabra por palabra.

Si un test destapa un fallo del código de producción, la tarea queda en ❌ con el caso y el mensaje, sin tocar el código (decisión 9). Las rutas son de `backend/src/main/java/com/hg/factory/territorios/internal/`, y cada test va en el mismo paquete que su clase.

- [✅] **1. Tests de los value objects** (`domain/model/vo`), con `@ParameterizedTest` donde haya varios valores.
  - `ComunidadCodigo` y `ProvinciaCodigo`:
    - `"01"`, `"00"` y `"99"` son válidos;
    - null, `""`, `"1"`, `"123"` y `"a1"` lanzan `DomainValidationException`;
    - `first()` es `"01"`;
    - `next()` de `"01"` es `"02"`, de `"09"` es `"10"` y de `"00"` es `"01"`;
    - `next()` de `"99"` lanza `CodigoExhaustedException`.
  - `MunicipioCodigo`:
    - `"28001"` es válido;
    - null, `"2800"`, `"280011"` y `"28a01"` lanzan `DomainValidationException`;
    - `first(new ProvinciaCodigo("28"))` es `"28001"`;
    - `next()` de `"28001"` es `"28002"` y de `"28009"` es `"28010"`;
    - `next()` de `"28999"` lanza `CodigoExhaustedException`.
  - `TerritorioNombre`:
    - 1 y 100 caracteres son válidos;
    - null, `""`, `"   "` y 101 caracteres lanzan `DomainValidationException`.
  - Hecho cuando los 4 `XxxTest` pasan con `mvn test -Dtest='ComunidadCodigoTest,ProvinciaCodigoTest,MunicipioCodigoTest,TerritorioNombreTest'`.

- [✅] **2. Tests de los modelos** (`domain/model`): `Comunidad`, `Provincia` y `Municipio`.
  - `create(...)` deja el id a null y guarda el código, el nombre y el padre.
  - `reconstitute(id, ...)` guarda también el id.
  - `update(...)` cambia el código, el nombre y, en provincia y municipio, el padre, y conserva el id.
  - Hecho cuando `ComunidadTest`, `ProvinciaTest` y `MunicipioTest` pasan.

- [✅] **3. Tests de los services** (`domain/service/impl`), con los repositories como `@Mock` y `new XxxServiceImpl(...)`.
  - **`ComunidadServiceImpl`:**
    - `get` de un id que no existe lanza `ComunidadNotFoundException`.
    - `create` con código guarda ese código.
    - `create` sin código y sin comunidades guardadas usa `"01"`.
    - `create` sin código, con último código `"05"`, usa `"06"`.
    - `create` sin código, con último código `"99"`, lanza `CodigoExhaustedException` y no guarda.
    - `update` de un id que no existe lanza `ComunidadNotFoundException` y no guarda.
    - `update` cambia el código y el nombre y guarda.
    - `delete` de un id que no existe lanza `ComunidadNotFoundException`.
    - `delete` de una comunidad con provincias lanza `TerritorioHasChildrenException` («La comunidad tiene provincias»).
    - `delete` sin provincias llama a `repository.delete(id)`.
    - En las 2 ramas de error de `delete`, nunca se llama a `delete`.
  - **`ProvinciaServiceImpl`:**
    - `listByComunidad` de una comunidad que no existe lanza `ComunidadNotFoundException` y no lista.
    - `get` lanza `ProvinciaNotFoundException`.
    - `create` con una comunidad que no existe lanza `ComunidadNotFoundException` y no guarda.
    - `create` genera el código, con `first`, `next` y agotado, como en comunidad.
    - `update` de una provincia que no existe lanza `ProvinciaNotFoundException`.
    - `update` con una comunidad nueva que no existe lanza `ComunidadNotFoundException`.
    - `update` con otra comunidad cambia el padre y guarda.
    - `delete` lanza `ProvinciaNotFoundException`, o `TerritorioHasChildrenException` («La provincia tiene municipios») si tiene municipios, y si no, borra.
  - **`MunicipioServiceImpl`:**
    - `listByProvincia` de una provincia que no existe lanza `ProvinciaNotFoundException`.
    - `get` lanza `MunicipioNotFoundException`.
    - `create` con una provincia que no existe lanza `ProvinciaNotFoundException`.
    - `create` sin código, en una provincia `"28"` sin municipios, usa `"28001"`.
    - `create` sin código, con último código `"28009"`, usa `"28010"`.
    - `create` sin código, con último código `"28999"`, lanza `CodigoExhaustedException`.
    - `update` cambia la provincia y guarda, con los 2 404 (municipio y provincia nueva).
    - `delete` lanza `MunicipioNotFoundException` o borra.
  - Hecho cuando `ComunidadServiceImplTest`, `ProvinciaServiceImplTest` y `MunicipioServiceImplTest` pasan.

- [✅] **4. Tests de los use cases** (`application/usecase/impl`), con el service y el `XxxUseCaseMapper` como `@Mock` y `new XxxUseCaseImpl(...)`, en `ComunidadUseCaseImpl`, `ProvinciaUseCaseImpl` y `MunicipioUseCaseImpl`:
  - `create` sin código pasa un código null al service, y con código pasa el value object.
  - `create` con un código o un nombre inválidos lanza `DomainValidationException` y nunca llama al service.
  - `update` con el código null lanza `DomainValidationException` y nunca llama al service.
  - `update` pasa al service el id, los value objects y, en provincia y municipio, el id del padre.
  - `get`, `list`, `listByComunidad`, `listByProvincia` y las páginas de municipio devuelven lo que da el mapper con lo que da el service.
  - `delete` delega en el service.
  - Una excepción del service sale sin cambios.
  - Hecho cuando los 3 `XxxUseCaseImplTest` pasan.

- [✅] **5. Test de `TerritoriosModuleImpl`** (`application`), con los 3 use cases y los 3 mappers como `@Mock`:
  - `getComunidad`, `getProvincia` y `getMunicipio` devuelven el `XxxSummary` que da el mapper con el resultado del use case;
  - una `XxxNotFoundException` del use case sale sin cambios.
  - Hecho cuando `TerritoriosModuleImplTest` pasa.

- [✅] **6. Tests de los mappers con lógica escrita a mano.** La clase se crea con `new` de su implementación generada (`MunicipioEntityMapperImpl`, `MunicipioUseCaseMapperImpl`), desde un test del mismo paquete. Si la implementación generada necesita dependencias en el constructor, se le pasan como `@Mock`.
  - **`MunicipioEntityMapper.toPagina`** (`persistence/mapper`):
    - `totalPaginas` es 0 con `total` 0;
    - con `total` 20 y `size` 10 es 2;
    - con `total` 21 y `size` 10 es 3;
    - el número y el tamaño de la página se copian.
  - **`MunicipioUseCaseMapper.toPaginaResult`** (`application/mapper`): copia el número, el tamaño, el total de elementos y el total de páginas, y convierte el contenido en `MunicipioResult` con `provinciaId`.
  - Hecho cuando `MunicipioEntityMapperTest` y `MunicipioUseCaseMapperTest` pasan.

- [✅] **7. Tests del `save` de los repositories** (`persistence/repository/impl`): `ComunidadRepositoryImpl`, `ProvinciaRepositoryImpl` y `MunicipioRepositoryImpl`, con el DAO (y el del padre) y el mapper como `@Mock`. En el `intent` de `/do-test`, decir que el usuario ha decidido probar el `save` de estas implementaciones de repository con Mockito (decisión 3), aunque do-test las deja fuera por defecto.
  - Una `DataIntegrityViolationException` cuya causa es una `org.hibernate.exception.ConstraintViolationException` de tipo `UNIQUE` sale como `CodigoAlreadyExistsException`, con el mensaje «Ya existe la comunidad 01», «la provincia» o «el municipio» y el código (ADR-25).
  - Cualquier otra `DataIntegrityViolationException` sale sin cambios.
  - Un modelo con id null se convierte con `mapper.toEntity`, y uno con id existente se carga con `dao.findById` y se actualiza con `mapper.update`.
  - En provincia y municipio, el padre se enlaza con `getReference` del DAO del padre.
  - Hecho cuando `ComunidadRepositoryImplTest`, `ProvinciaRepositoryImplTest` y `MunicipioRepositoryImplTest` pasan.

- [✅] **8. Marcar la tarea 7 en el roadmap.** En `agents_plans/roadmap.md`:
  - cambiar el título a `### [x] Tarea 7: tests del backend (`territorios-tests`), Damian, #11`;
  - cambiar a `[x]` sus 2 líneas, la de los tests unitarios y la de los tests de arquitectura.

  Es como se hizo con la tarea 6. Respetar los demás cambios que tenga el fichero.

- [✅] **9. Comprobar que todo funciona.** Desde `backend/`, con un JDK 25 como `JAVA_HOME`, `mvn package` termina en verde. Su salida muestra los tests de `ArchitectureArchTest` y todos los `XxxTest` de las tareas 1 a 7 ejecutados sin fallos.

- [✅] **10. Actualizar la wiki.** Cargar el skill k-wiki del proyecto. En [testing.md](/agents_wiki/backend/testing.md), dejar escrito que existen los tests unitarios de territorios y qué cubren: value objects, modelos, services, use cases, `TerritoriosModuleImpl`, los 2 mappers y el `save` de los repositories. En [Tecnología del backend](/agents_wiki/backend/technology.md), decir que `mvn package` pasa también los tests unitarios. Si cambia una `description`, poner la misma en `agents_wiki/index.md`. Pasar el index check.
