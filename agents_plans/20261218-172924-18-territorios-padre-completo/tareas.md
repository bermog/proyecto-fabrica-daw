---
description: Tareas del issue 18 (tarea 8 del sprint 1) — las respuestas de provincias y municipios llevan su padre entero con los Result y Response que ya existen, las peticiones siguen con el id, el frontend usa el padre y el diálogo de municipio deja de pedir la comunidad, con sus tests y el ADR-27.
sources:
  - resource: /agents_plans/roadmap.md
---

# Tareas del padre completo en las respuestas de territorios

`ProvinciaResponse` lleva su `comunidad` (un `ComunidadResponse`) y `MunicipioResponse` su `provincia` (un `ProvinciaResponse`, con su comunidad), en lugar de `comunidadId` y `provinciaId`. Las peticiones, los Command y los resúmenes públicos no cambian.

## Intención

El issue #18 es la tarea 8 del sprint 1 del [roadmap](../roadmap.md).

Situación de partida:
- Una provincia o un municipio responde con el id de su padre. Para enseñar el nombre de la comunidad de un municipio, `municipio-dialogo.ts` pide la comunidad aparte con `ComunidadApi.get`, a partir del `comunidadId` de la provincia elegida.
- El backend ya tiene el padre entero: el modelo guarda su `Comunidad` o su `Provincia` (ADR-26), y los DAOs lo cargan con `join fetch` (`ProvinciaDaoImpl`, `MunicipioDaoImpl`). Lo tira al mapear al Result.

Qué se quiere al acabar:
- Una respuesta de provincia o municipio se lee sola: trae a su padre como cuando se pide ese padre, sin consultas nuevas en el backend.
- El diálogo de municipio enseña la comunidad desde la lista de provincias que ya tiene, sin otro request.
- La decisión queda en un ADR, con su límite, para que no se vuelva a proponer recibir el padre en la petición ni crear tipos `Ref`.

## Contexto

Comprobado leyendo el código de la rama `territorios-padre-completo-18` (commit `2af77de`).

**Contrato** ([territorios.yaml](/backend/src/main/resources/openapi/territorios.yaml), openapi-generator 7.28.0 en [pom.xml](/backend/pom.xml) l.108-140, generado en `target/generated-sources`):
- `ProvinciaResponse` (l.555-572): `comunidadId` en l.570-572 y en `required` (l.561).
- `MunicipioResponse` (l.573-590): `provinciaId` en l.588-590 y en `required` (l.579). `MunicipioPaginaResponse` (l.591-602) usa `MunicipioResponse`, así que la página también lleva el padre.
- No hay `example`. Las peticiones (l.467-540) no cambian.

**Backend** (`backend/src/main/java/com/hg/factory/territorios`):
- `internal/application/usecase/dto`: `ComunidadResult(id, codigo, nombre)`, `ProvinciaResult(id, codigo, nombre, Long comunidadId)`, `MunicipioResult(id, codigo, nombre, Long provinciaId)`. Los Command no cambian.
- `internal/application/mapper/ProvinciaUseCaseMapper` l.14 y `MunicipioUseCaseMapper` l.16: `@Mapping(target = "comunidadId"/"provinciaId", source = "comunidad.id"/"provincia.id")` en `toResult`. `toSummary` hoy mapea solo por nombre.
- `internal/controller/mapper/ProvinciaMapper` y `MunicipioMapper`: `toResponse` sin `@Mapping`; `MunicipioMapper.toPaginaResponse` reutiliza `toResponse`. Ningún mapper de `application` ni de `controller` tiene `uses`.
- `MapStructConfig` fija `unmappedTargetPolicy = ERROR`: un campo sin mapear no compila.
- Los use cases, services, controllers, DAOs y `TerritoriosModuleImpl` no cambian. Nadie fuera de `territorios` usa `ProvinciaSummary` ni `MunicipioSummary`.

**Tests del backend** (`backend/src/test/java/com/hg/factory/territorios`), que rompen al cambiar los records:
- `internal/application/mapper/MunicipioUseCaseMapperTest`: l.42-44 y el `@DisplayName` «with provinciaId» de l.27.
- `internal/application/TerritoriosModuleImplTest`: l.93 y l.125.
- `internal/application/usecase/impl/ProvinciaUseCaseImplTest`: l.48, 64, 129, 150, 171-173 y 193-195.
- `internal/application/usecase/impl/MunicipioUseCaseImplTest`: l.53, 70, 125, 147, 168 y 189.
- No existen `ProvinciaUseCaseMapperTest` ni tests de los mappers del controller.
- Un mapper se prueba con `new XxxMapperImpl()` ([testing.md](/agents_wiki/backend/testing.md) l.114). No hay Playwright en el repo: los tests de API llegan en el sprint 2 (roadmap l.138).
- Se prueban con `mvn package` desde `backend/`, con JDK 25.

**Frontend** (`frontend/src/app`):
- `api/base-crud.ts`: `BaseCrud<T>` usa `T` en `list`, `get`, `create(data: T)` y `update(id, changes: Partial<T>)`.
- `api/territorios/provincia/provincia.model.ts:6` (`comunidadId`) y `municipio/municipio.model.ts:6` (`provinciaId`), escritos a mano; una sola interfaz para petición y respuesta.
- `features/territorio/dialogos/municipio/municipio-dialogo.ts`: l.27 `comunidad = inject(ComunidadApi).get(() => this.idDeComunidad())`, l.41 valor inicial `String(this.municipio.provinciaId)`, l.58-64 `idDeComunidad`, l.67-72 `nombreDeComunidad`, l.75-76 `guardar`.
- `dialogos/provincia/provincia-dialogo.ts`: l.39 `String(this.provincia.comunidadId)`, l.87-88 `guardar`.
- `dialogos/provincia/provincia-formulario-service.ts:18` y `dialogos/municipio/municipio-formulario-service.ts:18`: `create({..., comunidadId/provinciaId})`.
- `dialogos/campos-formulario-territorio.ts` l.43 y l.55: los campos se llaman `comunidadId` y `provinciaId`, los de la petición, y no cambian.
- Specs con respuestas de prueba: `municipio-dialogo.spec.ts` (l.40, 54-55, `flush` de 97-98 y 125-126), `provincia-dialogo.spec.ts` (l.17, 53, 103-104, 160, 213), `comunidad-dialogo.spec.ts` (l.13-14). Los specs de los `*-formulario-service` comprueban la petición, que no cambia.
- Se prueban con `npm test` desde `frontend/` (vitest, sin backend).

**Wiki que contradice el cambio**: ADR-24 (consecuencias: «Las respuestas llevan `id` y el id del padre»), ADR-26 (decisión: «Las respuestas y los `XxxSummary` llevan solo el id del padre») y [modular-monolith.md](/agents_wiki/backend/modular-monolith.md) l.228 («los bodies y las respuestas, `comunidadId` o `provinciaId`»).

## Tareas

- [✅] **Contrato y DTOs del use case.** En `territorios.yaml`, `ProvinciaResponse` cambia `comunidadId` por `comunidad: $ref '#/components/schemas/ComunidadResponse'`, y `MunicipioResponse` cambia `provinciaId` por `provincia: $ref '#/components/schemas/ProvinciaResponse'`, también en su `required`. En `usecase.dto`, `ProvinciaResult` lleva `ComunidadResult comunidad` y `MunicipioResult` lleva `ProvinciaResult provincia`. Las peticiones, los Command, `ProvinciaSummary` y `MunicipioSummary` no cambian.
- [✅] **Mappers.** En `ProvinciaUseCaseMapper` y `MunicipioUseCaseMapper` se quita el `@Mapping` de `toResult`, y `toSummary` gana `@Mapping(target = "comunidadId", source = "comunidad.id")` y `@Mapping(target = "provinciaId", source = "provincia.id")`. Sin `uses`: MapStruct genera solo el método anidado del padre, en los use case mappers y en `ProvinciaMapper` y `MunicipioMapper` del controller. Hecho cuando `mvn compile` pasa desde `backend/`.
- [✅] **Tests del backend.** Con `/do-test` y el formato de [testing.md](/agents_wiki/backend/testing.md):
  - Arreglar los 4 tests que rompen (ver Contexto), construyendo los Result con su padre: `new MunicipioResult(40L, "04001", "Abla", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")))`, y el `@DisplayName` de `MunicipioUseCaseMapperTest`.
  - Crear `ProvinciaUseCaseMapperTest`: `toResult` lleva la comunidad entera y `toSummary` da su `comunidadId`. Añadir a `MunicipioUseCaseMapperTest` que `toResult` lleva la provincia con su comunidad y `toSummary` da su `provinciaId`.
  - Crear los tests de `ProvinciaMapper.toResponse` y `MunicipioMapper.toResponse` del controller con `new XxxMapperImpl()`: la respuesta lleva el padre embebido (y el municipio, la comunidad de su provincia).
  - Hecho cuando `mvn package` pasa desde `backend/`.
- [✅] **Modelos y API del frontend.** `BaseCrud<T, TRequest = T>`, con `create(data: TRequest)` y `update(id, changes: Partial<TRequest>)`; `list` y `get` siguen con `T`. En `provincia.model.ts`, `Provincia` lleva `comunidad: Comunidad` y se añade `ProvinciaRequest` (`codigo?`, `nombre`, `comunidadId`); en `municipio.model.ts`, `Municipio` lleva `provincia: Provincia` y se añade `MunicipioRequest` (`codigo?`, `nombre`, `provinciaId`). `ProvinciaApi extends BaseCrud<Provincia, ProvinciaRequest>` y `MunicipioApi extends BaseCrud<Municipio, MunicipioRequest>`; `ComunidadApi` no cambia.
- [✅] **Diálogos del frontend.** `provincia-dialogo.ts` toma el valor inicial de `provincia.comunidad.id`. `municipio-dialogo.ts` toma el de `municipio.provincia.id`, y el campo de solo lectura «Comunidad» sale de la provincia elegida en la lista de provincias (`...find(...)?.comunidad.nombre`): se quitan `inject(ComunidadApi)`, `comunidad`, `idDeComunidad` y la espera de `nombreDeComunidad`. Antes, releer las reglas de [frontend/](/agents_wiki/frontend/) que afectan a los diálogos y, al acabar, comprobar el diff contra ellas.
- [✅] **Specs del frontend.** Actualizar las respuestas de prueba de `municipio-dialogo.spec.ts`, `provincia-dialogo.spec.ts` y `comunidad-dialogo.spec.ts` al padre embebido; el spec de municipio comprueba que la comunidad sale de la provincia elegida y que no se pide `GET /comunidades/{id}`. Los PUT y POST siguen enviando `comunidadId` y `provinciaId`. Hecho cuando `npm test` pasa desde `frontend/`.
- [✅] **Comprobar que todo funciona.** `mvn package` desde `backend/` y `npm test` y `npm run build` desde `frontend/` pasan. Con el backend arrancado en local, `GET /api/provincias/{id}` trae `comunidad` y `GET /api/provincias/{id}/municipios` trae cada `provincia` con su `comunidad`; en la SPA, el diálogo de un municipio enseña su comunidad y la cambia al elegir otra provincia, sin pedir la comunidad.
- [✅] **Marcar hecha la tarea 8 del roadmap.** En [roadmap.md](../roadmap.md), el título pasa a `### [x] Tarea 8: ...` y todos sus checks a `- [x]`, y la fila del sprint 1 de la tabla de la l.7 pasa de «En curso: tareas 1–7 hechas, falta la 8» a «Hecho».
- [✅] **Actualizar la wiki** con el skill k-wiki, según la sección Documentación, y pasar su index check.

## Decisiones

1. **Las respuestas llevan el padre embebido con los tipos que ya existen**: `ProvinciaResponse.comunidad` es un `ComunidadResponse` y `MunicipioResponse.provincia` un `ProvinciaResponse` con su comunidad; igual `ProvinciaResult.comunidad` (`ComunidadResult`) y `MunicipioResult.provincia` (`ProvinciaResult`). Sin tipos nuevos. **Candidata a ADR** (ADR-27 de `agents_wiki/backend/ADR.md`).
2. **Las peticiones siguen con solo el id** (`comunidadId`, `provinciaId`) y los Command no cambian. El padre se carga de todas formas: `MunicipioServiceImpl.getProvincia` comprueba que existe (404), el modelo guarda el `Provincia` entero, el código generado usa `provincia.getCodigo()` y la respuesta lo devuelve. Parte del ADR-27.
3. **Sin tipo reducido** `ComunidadRef`/`ProvinciaRef`. Límite: si `ProvinciaResponse` gana campos que solo necesita su propia pantalla, el padre embebido pasa a un tipo reducido con su sufijo en la convención. Parte del ADR-27.
4. **Los resúmenes públicos no cambian**: `ProvinciaSummary` y `MunicipioSummary` siguen con el id plano, y `toSummary` lo saca con `@Mapping(source = "x.id")`.
5. **El frontend lo hace Damian**: los modelos usan el padre y el diálogo de municipio lee la comunidad de la provincia elegida. Es el único request que se ahorra.
6. **No hay consultas nuevas**: los DAOs ya cargan el padre y la comunidad con `join fetch`.
7. **Tests**: mappers (de use case y de controller), use cases y `TerritoriosModuleImpl`. Los «tests de API de las respuestas» son los tests unitarios de `ProvinciaMapper.toResponse` y `MunicipioMapper.toResponse` con `new XxxMapperImpl()`; se crea también `ProvinciaUseCaseMapperTest`.
8. **Mappers sin `uses`**: MapStruct genera el método anidado del padre, así que los tests siguen con `new XxxMapperImpl()` y prueban el árbol entero (testing.md l.114).
9. **Frontend: `BaseCrud<T, TRequest = T>`** con `ProvinciaRequest` y `MunicipioRequest` en el mismo `.model.ts`, con el sufijo del backend. La wiki del frontend gana la regla de nombre de los tipos de petición.
10. **ADR-27 nuevo**, y ADR-24 y ADR-26 dejan de hablar de las respuestas, para que no haya 2 ADR contradictorios.
11. **Plan nuevo**, de tareas en una sola fase, en la carpeta con el número del issue (18).
12. **El plan marca hecha la tarea 8 del roadmap** y deja el sprint 1 como «Hecho» en su tabla, antes de actualizar la wiki.

## Documentación

- `agents_wiki/backend/ADR.md`:
  - ADR-24, consecuencias: «Las respuestas llevan `id` y el id del padre.» pasa a «Las respuestas llevan `id`.»
  - ADR-26, decisión: «Las respuestas y los `XxxSummary` llevan solo el id del padre.» pasa a «Los `XxxSummary` llevan solo el id del padre.»
  - ADR-27 nuevo, al final:

    ```markdown
    ## ADR-27 · Las respuestas de un territorio llevan su padre entero con los tipos que ya existen, y las peticiones solo su id

    **Contexto**: El modelo de una provincia o un municipio ya guarda su padre entero (ADR-26), y los listados lo leen con `join fetch`, pero la respuesta solo daba su id. Para enseñar la comunidad de un municipio, el frontend la pedía aparte.
    **Decisión**: `ProvinciaResponse.comunidad` es un `ComunidadResponse` y `MunicipioResponse.provincia` un `ProvinciaResponse`, con su comunidad, y lo mismo `ProvinciaResult` y `MunicipioResult` con `ComunidadResult` y `ProvinciaResult`. Las peticiones y los Command reciben solo el id del padre (`comunidadId`, `provinciaId`), y los `XxxSummary` siguen con el id, según [Arquitectura](architecture.md#entre-capas).
    **Alternativas descartadas**: Recibir el padre entero en la petición, porque el servidor tendría que ignorar en silencio su código y su nombre, que Jackson no rechaza, o validarlos, y el service lo carga igualmente para dar el 404 y generar el código. `{ "provincia": { "id": 28 } }` en la petición, porque solo cambia la forma. Un tipo reducido `ComunidadRef` o `ProvinciaRef`, porque el sufijo no está en la convención de nombres y hoy coincide con el Result y el Response. Los `XxxSummary` dentro de los Result, porque son la API pública para otros módulos (ADR-05), invertirían el mapeo modelo → Result → Summary, no sirven en el contrato OpenAPI y `ProvinciaSummary` es plano.
    **Consecuencias**: Una respuesta se lee sin pedir su padre, sin consultas nuevas. Un cambio en `ComunidadResponse` o `ProvinciaResponse` cambia también las respuestas de sus hijos: si `ProvinciaResponse` gana campos que solo necesita su propia pantalla, el padre embebido pasa a un tipo reducido con su sufijo en la convención. El frontend tiene un tipo para la respuesta y otro para la petición.
    ```

- `agents_wiki/backend/architecture.md`, junto a la regla de l.94: una línea «Dentro de un módulo, una respuesta lleva a su padre con el `XxxResult` y el `XxxResponse` del padre, y la petición solo su id (ADR-27).»
- `agents_wiki/backend/modular-monolith.md` l.228: los bodies llevan `comunidadId` o `provinciaId`, y las respuestas, la `comunidad` o la `provincia` enteras.
- `agents_wiki/backend/testing.md` l.125 y alrededores: qué cubren ahora los tests de los mappers (`ProvinciaUseCaseMapper`, `MunicipioUseCaseMapper`, `ProvinciaMapper`, `MunicipioMapper`).
- `agents_wiki/frontend/architecture.md`: en l.43, la regla de nombre de los tipos de petición (`XxxRequest` en el mismo `.model.ts`, segundo parámetro de `BaseCrud`); en l.114, que el municipio enseña la comunidad de la provincia elegida leyéndola de la lista de provincias.

## Dudas pendientes

Nada.

## Descartado

- Recibir el padre completo en la petición: el servidor tendría que ignorar en silencio o validar código y nombre (Jackson de Spring Boot ignora campos desconocidos), y el padre se carga de todas formas.
- `{ "provincia": { "id": 28 } }` en la petición: cosmético.
- Tipos reducidos `ComunidadRef`/`ProvinciaRef`: el sufijo `Ref` no está en la convención y hoy coincide con el Result/Response.
- `ProvinciaSummary`/`ComunidadSummary` dentro de los Result: son la API pública (ADR-05), invertiría el mapeo, no sirven en OpenAPI y `ProvinciaSummary` es plano.
- `uses` entre mappers: los tests ya no podrían construir el mapper con `new XxxMapperImpl()`.
- Un solo tipo en el frontend con `comunidad?` y `comunidadId?` opcionales, o `unknown` en la petición: el tipo deja de decir qué se envía.
- Montar ahora Playwright o un `@WebMvcTest` para los tests de API.
- Reescribir ADR-26 en lugar de un ADR-27.
- Continuar el plan `20261215-200234-6-territorios-clave-natural/spec.md`.

## Fuera de alcance

- Los tests de API con Playwright de las respuestas: llegan en el sprint 2, con los del CRUD de territorios.
- Cambiar las peticiones, los Command, `ProvinciaSummary` o `MunicipioSummary`.
