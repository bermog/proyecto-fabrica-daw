---
description: Fase 2 — raíz del módulo y TerritoriosExceptionHandler, CRUD de comunidades, provincias y municipios (con paginación) comprobados con curl, y la comprobación final del diseño.
---

# Fase 2 · Módulo territorios

Deja el módulo `territorios` completo según [diseno.md](diseno.md): las 17 operaciones del contrato responden como dice el diseño.

**Cómo se comprueba cada recurso con `curl`:**
- con MariaDB arrancada (`docker start fabrica-mariadb`);
- con la aplicación en segundo plano (`SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run` desde `backend/`), contra `http://localhost:8080`;
- los errores tienen el `title` y el `detail` de [diseno.md](diseno.md), «Errores», y los 400 llevan `errores` en español;
- al acabar se borran los datos de prueba y se para la aplicación.

**En todas las tareas de esta fase:**
- los paquetes y nombres son los de [diseno.md](diseno.md), «Paquetes y clases» y «Reglas de cada operación»;
- los `@Mapper` usan `config = MapStructConfig.class`;
- `@Transactional` va solo en las `UseCaseImpl`;
- los modelos no tienen setters;
- los DTOs de `domain.dto` y de `dto` son records;
- cada recurso copia el patrón del anterior.

- [✅] **Raíz del módulo y `TerritoriosExceptionHandler`:** crear en `com.woodam.factory.territorios`:
  - `package-info.java` con `@ApplicationModule(allowedDependencies = "shared")`;
  - `TerritoriosModule`, una interfaz vacía;
  - `dto/package-info.java` con `@NamedInterface("dto")`;
  - `dto/MunicipioDto`, un record `(String codigo, String nombre, String provinciaCodigo)`;
  - `internal/controller/handler/TerritoriosExceptionHandler`, con `@RestControllerAdvice(basePackages = "com.woodam.factory.territorios")` y `@Order(Ordered.HIGHEST_PRECEDENCE)`. Solo trata `DataIntegrityViolationException`: 409 con `ProblemDetail`, `title` «Operación no permitida» y `detail` «No se puede completar la operación porque hay datos relacionados».
  - No se crean `TerritoriosModuleImpl` ni `MunicipioDtoMapper`.
  - **Hecho:** `mvn -q compile` pasa.
- [✅] **Comunidad de punta a punta:**
  - **Dominio:**
    - `ComunidadCodigo` y `TerritorioNombre` (records de `domain.model` que comprueban en el constructor y lanzan `BusinessException` con los textos de «Errores»);
    - el modelo `Comunidad` (`crear`, `reconstruir`, `renombrar`);
    - `NuevaComunidadDto`, `ActualizarComunidadDto` y `ComunidadView`;
    - `ComunidadRepository`, con `listar`, `buscar`, `existe`, `guardar` y `borrar`;
    - `ComunidadDomainMapper`.
  - **Persistencia:**
    - `ComunidadEntity` (tabla `comunidad`, `@Id String codigo`);
    - `ComunidadDaoJpa`;
    - `ComunidadEntityMapper`, con `reconstruir` en un `@ObjectFactory` y `@MappingTarget` para actualizar;
    - `ComunidadRepositoryImpl`, que lista ordenado por código.
  - **Aplicación:** `ComunidadUseCase` y `ComunidadUseCaseImpl`, con `listar`, `ver`, `crear`, `actualizar` y `borrar`.
    - Crear: si existe, 409 «Ya existe la comunidad …».
    - Ver, actualizar y borrar: si no existe, 404.
    - Borrar todavía no comprueba las provincias: lo añade la tarea siguiente.
  - **Controller:** `ComunidadApiMapper` y `ComunidadController implements ComunidadesApi` (201, 200 y 204).
  - **Hecho:** `mvn -q compile` pasa y, con `curl`:
    - `GET /api/comunidades` da 19, ordenadas por código;
    - `GET /api/comunidades/10` da 200, `/99` da 404 y `/abc` da 400 con `errores`;
    - `POST` de `{"codigo":"99","nombre":"Prueba"}` da 201, y repetirlo da 409;
    - `POST` con `"nombre":"   "` da 400;
    - `PUT /api/comunidades/99` con `{"codigo":"88","nombre":"Prueba 2"}` da 200 con el código 99: el `codigo` del cuerpo se ignora;
    - `DELETE /api/comunidades/99` da 204;
    - `DELETE /api/comunidades/10` da 409 por la foreign key, con «No se puede completar la operación porque hay datos relacionados».
- [✅] **Provincia de punta a punta,** copiando Comunidad:
  - `ProvinciaCodigo`;
  - el modelo `Provincia` (`actualizar(TerritorioNombre, ComunidadCodigo)`);
  - `NuevaProvinciaDto`, `ActualizarProvinciaDto` y `ProvinciaView`;
  - `ProvinciaRepository`, con `listarDeComunidad` y `existeEnComunidad`;
  - mappers, `ProvinciaEntity` (`comunidadCodigo` como `String`), `ProvinciaDaoJpa` (`findByComunidadCodigoOrderByCodigo`, `existsByComunidadCodigo`) y `ProvinciaRepositoryImpl`;
  - `ProvinciaUseCase` con `listarDeComunidad`;
  - `ProvinciaController implements ProvinciasApi`, que incluye `GET /api/comunidades/{codigo}/provincias`.

  Reglas:
  - crear: 409 si existe y 404 si no existe la comunidad;
  - actualizar: 404 si no existe la provincia o la comunidad nueva;
  - listar las de una comunidad que no existe: 404;
  - además, `ComunidadUseCaseImpl.borrar` da 409 «La comunidad tiene provincias» con `existeEnComunidad`.

  **Hecho:** `mvn -q compile` pasa y, con `curl`:
  - `GET /api/provincias` da 52;
  - `GET /api/comunidades/10/provincias` da 3 (03, 12 y 46);
  - `/api/comunidades/99/provincias` da 404;
  - `POST` de la provincia 99 con comunidad 99 (sin crear) da 404;
  - se crea la comunidad 99 y la provincia 99 en la comunidad 10 (201);
  - `PUT` de la provincia 99 a la comunidad 99 da 200;
  - `DELETE` de la comunidad 99 da 409 «La comunidad tiene provincias»;
  - `DELETE` de la comunidad 10 da 409 «La comunidad tiene provincias»;
  - se borran la provincia 99 y la comunidad 99 (204).
- [✅] **Municipio de punta a punta, con paginación,** copiando Provincia:
  - `MunicipioCodigo` con `provincia()`;
  - el modelo `Municipio`: `crear` comprueba el prefijo y da 409 «El código del municipio tiene que empezar por el de su provincia»; `renombrar`;
  - `NuevoMunicipioDto`, `ActualizarMunicipioDto`, `MunicipioView` y `MunicipioPaginaView(contenido, numero, tamano, totalElementos, totalPaginas)`;
  - `MunicipioRepository`:
    - `listar(int, int)` y `listarDeProvincia(ProvinciaCodigo, int, int)`, que devuelven `MunicipioPaginaView`;
    - `existeEnProvincia`;
  - `MunicipioEntity` (`provinciaCodigo` como `String`);
  - `MunicipioDaoJpa` con `findByProvinciaCodigo(String, Pageable)` y `existsByProvinciaCodigo`;
  - `MunicipioRepositoryImpl` con `PageRequest.of(page, size, Sort.by("codigo"))`, convirtiendo el `Page` en la view;
  - `MunicipioUseCase` (`listar(page, size)`, `listarDeProvincia`…);
  - `MunicipioApiMapper`, que pasa `MunicipioPaginaView` a `MunicipioPaginaResponse` con anotaciones `@Mapping`:
    - `content` ← `contenido`;
    - `page.size` ← `tamano`;
    - `page.number` ← `numero`;
    - `page.totalElements` ← `totalElementos`;
    - `page.totalPages` ← `totalPaginas`;
  - `MunicipioController implements MunicipiosApi`, que incluye `GET /api/provincias/{codigo}/municipios`.
  - Además, `ProvinciaUseCaseImpl.borrar` da 409 «La provincia tiene municipios» con `existeEnProvincia`.

  **Hecho:** `mvn -q compile` pasa y, con `curl`:
  - `GET /api/municipios` da `page.totalElements` 8132, `page.size` 20 y `page.totalPages` 407;
  - `GET /api/provincias/46/municipios?size=5` da 5 municipios con la forma `{content, page:{size, number, totalElements, totalPages}}`;
  - `GET /api/municipios/46250` da València;
  - `size=101` y `page=-1` dan 400 con `errores`;
  - `/api/provincias/99/municipios` da 404;
  - `POST` de `{"codigo":"99002","nombre":"Prueba","provinciaCodigo":"46"}` da 409 por el prefijo;
  - con la provincia 99 creada en la comunidad 10:
    - `POST` del municipio 99001 da 201, y repetirlo da 409;
    - `POST` de 98001 con provincia 98 da 404;
    - `PUT /api/municipios/99001` da 200;
    - `DELETE` de la provincia 99 da 409 «La provincia tiene municipios»;
  - `DELETE` de la provincia 46 da 409;
  - se borran el municipio 99001 y la provincia 99 (204).
- [✅] **Comprobación final,** desde `backend/` con un JDK 25, como dice [diseno.md](diseno.md), «Comprobación final»:
  1. `mvn package` en verde.
  2. Borrar y volver a crear MariaDB: `docker rm -f fabrica-mariadb` y el `docker run` del [plan del backend base](/agents_plans/20261210-120110-2-backend-base/tareas.md).
  3. `SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run` arranca: Flyway aplica `V1` desde cero y Hibernate valida las 3 tablas.
  4. Con `curl`, todo lo de la lista del punto 4 de la comprobación final del diseño:
     - 19 comunidades;
     - 3 provincias de la comunidad 10;
     - la forma de `PagedModel` con `size=5`;
     - València;
     - el alta, la edición y el borrado de una comunidad, una provincia y un municipio de prueba;
     - código repetido 409, prefijo 409, borrar la comunidad 10 409, padre inexistente 404, `size=101` 400 y `/api/comunidades/abc` 400, con `errores` en español;
     - un `PUT` con `codigo` en el cuerpo lo ignora. Si no lo ignora, se configura `FAIL_ON_UNKNOWN_PROPERTIES=false` y se repite la comprobación.
  5. Se borran los datos de prueba y se para la aplicación.
