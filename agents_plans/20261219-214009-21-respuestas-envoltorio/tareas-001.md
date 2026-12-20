---
description: Fase 1 — Swagger UI solo en desarrollo con los contratos tal cual, el endpoint GET /api/comunidades/{id}/municipios con la forma de hoy y el diálogo de la comunidad con 1 sola lectura del total.
---

# Fase 1 · Swagger UI y municipios por comunidad

Al acabar esta fase:

- Swagger UI enseña `territorios.yaml` en desarrollo y está apagado con `SWAGGER_UI_ENABLED=false`.
- Existe `GET /api/comunidades/{id}/municipios`, todavía con `content` y `page`.
- El diálogo de la comunidad lee su total de municipios con 1 sola petición.
- La aplicación funciona como hoy.

Las decisiones están en [tareas.md](tareas.md), y los ficheros y líneas, en su Contexto. `B` es `backend/src/main/java/com/hg/factory` y `F` es `frontend/src/app`.

- [✅] **Contrato del endpoint nuevo:** en `backend/src/main/resources/openapi/territorios.yaml`, añadir `GET /api/comunidades/{id}/municipios`, copiando `GET /api/provincias/{id}/municipios`:
  - `operationId: listMunicipiosByComunidad`, tag `Municipios`;
  - parámetros `ComunidadId`, `Page` y `Size`;
  - respuesta 200 con `MunicipioPaginaResponse`, y `400` y `404` con las respuestas comunes de hoy;
  - nada más del contrato cambia en esta fase.
  - **Hecho:** `mvn -q compile` pasa desde `backend/`, y `MunicipiosApi` generada (en `target/generated-sources`) tiene `listMunicipiosByComunidad(Long id, Integer page, Integer size)`. `MunicipioController` todavía no compila sin el método. Si es así, esta tarea y la siguiente se comprueban juntas al acabar la siguiente.
- [✅] **Municipios por comunidad en el backend:** como espejo exacto de `listByProvincia` en cada capa (decisión 16):
  - `MunicipioDao` y `MunicipioDaoImpl`:
    - `findPageByComunidad(Long comunidadId, int page, int size)` es la misma consulta que `findPageByProvincia` con `where p.comunidad.id = :comunidadId`;
    - `countByComunidad(Long comunidadId)` es `select count(m) from MunicipioEntity m where m.provincia.comunidad.id = :comunidadId`.
  - `MunicipioRepository` y `MunicipioRepositoryImpl.listByComunidad(Long comunidadId, int page, int size)`, que devuelve `Pagina<Municipio>`, como `listByProvincia`.
  - `MunicipioService` y `MunicipioServiceImpl.listByComunidad`. Primero comprueba que la comunidad existe con `ComunidadRepository` y, si no existe, lanza `ComunidadNotFoundException`. Para eso añade la dependencia `ComunidadRepository` al constructor, si no la tiene, y un `checkComunidadExists` igual que `checkProvinciaExists`. Después llama a `repository.listByComunidad`.
  - `MunicipioUseCase` y `MunicipioUseCaseImpl.listByComunidad(Long comunidadId, int page, int size)`, que devuelve `MunicipioPaginaResult`, con `mapper.toPaginaResult`, como `listByProvincia`.
  - `MunicipioController.listMunicipiosByComunidad`, como `listMunicipiosByProvincia`.
  - Tests unitarios, en las clases que ya existen y con sus mismas reglas (`agents_wiki/backend/testing.md`, `@Nested` por método):
    - `MunicipioServiceImplTest`: un grupo `ListByComunidad` con «Returns the page of the comunidad» y «A comunidad that does not exist throws ComunidadNotFoundException»;
    - `MunicipioUseCaseImplTest`: un grupo `ListByComunidad` que convierte la página en `MunicipioPaginaResult`;
    - `MunicipioRepositoryImplTest`: un grupo `ListByComunidad`, si el de `ListByProvincia` existe.
  - **Hecho:** `mvn package` pasa desde `backend/` con los tests nuevos. Con la app levantada, `curl -s 'http://localhost:8080/api/comunidades/<id de Castilla y León>/municipios?page=0&size=1'` da `page.totalElements` 2248, y con un id que no existe da 404.
- [✅] **Swagger UI solo en desarrollo** (decisión 23):
  - En `backend/pom.xml`, añadir la dependencia `org.springdoc:springdoc-openapi-starter-webmvc-ui` 3.3.0, con la versión en una propiedad como las demás.
  - En `application.yml`:
    - `springdoc.swagger-ui.enabled: ${SWAGGER_UI_ENABLED}` y `springdoc.api-docs.enabled: ${SWAGGER_UI_ENABLED}`, sin valor por defecto, como las demás variables;
    - `springdoc.swagger-ui.urls`, con 1 entrada `{ name: territorios, url: /openapi/territorios.yaml }`.
  - Crear `B/shared/config/OpenApiConfig.java`:
    - `@Configuration` con `@ConditionalOnProperty(name = "springdoc.swagger-ui.enabled", havingValue = "true")`, que implementa `WebMvcConfigurer`;
    - `addResourceHandlers` sirve `/openapi/**` desde `classpath:/openapi/`;
    - lleva `package-info.java` en `shared.config`, sin `@NamedInterface`, porque ningún módulo usa la clase.
  - En `compose.yaml`, añadir `SWAGGER_UI_ENABLED: ${SWAGGER_UI_ENABLED:?}` al `environment` del backend, con el mismo estilo que `SPRING_PROFILES_ACTIVE`.
  - En `.env.example`, añadir `SWAGGER_UI_ENABLED=true`, con su comentario de una línea en el estilo del fichero: «false en producción». Los detalles de las variables van en `.env.example`, no en el código.
  - Comentarios mínimos: ninguno en `OpenApiConfig` salvo que algo no se entienda por los nombres.
  - **Hecho:**
    - `mvn package` pasa, incluido `ArchitectureArchTest`;
    - con `.env` en `SWAGGER_UI_ENABLED=true` y `docker compose up -d --build`, `http://localhost:8080/swagger-ui.html` (o la URL a la que redirija) enseña «territorios» con sus 3 tags y el endpoint nuevo, y `http://localhost:8080/openapi/territorios.yaml` da el YAML;
    - con `SWAGGER_UI_ENABLED=false`, las 2 URLs dan 404 y la aplicación arranca y responde igual.
  - Si springdoc 3.3.0 no arranca con Spring Boot 4.2, la tarea falla y dice el error, sin cambiar de librería ni de versión.
- [✅] **Diálogo de la comunidad con 1 lectura** (decisión 21, todavía con `Pagina<T>`):
  - En `F/api/territorios/municipio/municipio-api.ts`, borrar `countByProvincia` y añadir `listByComunidad(id: () => number | undefined)`.
    - Es un `httpResource<Pagina<Municipio>>` hacia `${API_URL}/comunidades/${id}/municipios?page=0&size=1`, que no pide nada mientras el id es `undefined`, como `listByProvincia`.
    - Se quitan los imports que queden sin uso (`map`, `Observable`).
  - En `F/features/territorio/dialogos/comunidad/comunidad-dialogo.ts`:
    - se quitan el `effect` que suma (l.44-66), `totalMunicipios`, `respuestasPendientes` y la cancelación;
    - el total sale de `municipioApi.listByComunidad(() => this.id())` y es `value()?.page.totalElements`;
    - `numeroDeMunicipios` da '' mientras no hay valor, como hoy;
    - al cerrarse un diálogo de encima se recarga también este recurso, donde hoy se recarga el total.
  - En `comunidad-dialogo.spec.ts`, los tests de la suma (l.65-92 y l.125-137) pasan a 1 petición a `/api/comunidades/{id}/municipios?page=0&size=1`:
    - el total se ve al llegar;
    - no se ve antes;
    - se vuelve a pedir al cerrar el diálogo de encima.
    - Desaparece la comprobación de la suma por provincia.
  - **Hecho:** `ng test --watch=false` pasa desde `frontend/`, y `grep -rn countByProvincia frontend/src` no da nada. Con el backend levantado y `npm start`, el diálogo de Castilla y León enseña 2248 municipios con 1 sola petición en la pestaña Red.
- [✅] **Comprobar la fase:**
  - desde `backend/`, `mvn package` pasa;
  - desde `frontend/`, `ng test --watch=false` y `ng build` pasan, y `ng build` no avisa de más presupuesto que hoy;
  - con `docker compose up -d --build` y `npm start`, el CRUD de comunidades, provincias y municipios funciona como antes, y el total de municipios del diálogo de la comunidad coincide con la suma de sus provincias en 2 comunidades;
  - Swagger UI se ve con `SWAGGER_UI_ENABLED=true` y no con `false`.
  - Si algo falla, la tarea falla y dice qué.
- [✅] **Actualizar la wiki** con el skill k-wiki del proyecto (`.claude/skills/k-wiki`): las páginas de «Fase 1» de la sección Documentación de [tareas.md](tareas.md). Después hay que pasar el index check de k-wiki sin errores.
