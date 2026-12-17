---
description: Tareas del backend de territorios en 2 fases — contrato, generador, errores 400 y migración del INE; después el módulo por recurso (comunidad, provincia, municipio) y la comprobación final. Tras la tarea 1 se para para publicar el contrato.
sources:
  - resource: diseno.md
---

# Tareas del backend de territorios

Construir el módulo `territorios` tal como lo cuenta [diseno.md](diseno.md), en 2 fases que dejan el backend compilando y arrancando contra MariaDB.

## Intención

La de [diseno.md](diseno.md): el CRUD de comunidades, provincias y municipios del INE de punta a punta, que fija cómo se harán los demás módulos. Este plan solo añade el orden de trabajo:

- **El contrato, antes que el código.** Fernando programa las pantallas contra `territorios.yaml`. Por eso la tarea 1 solo escribe y valida el contrato, y la ejecución **se para ahí**: el usuario lo publica con `/do-git commit` y vuelve a lanzar `/do-plan-aplicar`.
- **Fase 1: contrato, generador, errores y datos.** Deja la aplicación arrancando con el INE cargado.
- **Fase 2: el módulo, un recurso cada vez** (comunidad, provincia y municipio), cada uno comprobado con `curl` contra la aplicación arrancada. Comunidad fija el patrón que copian los otros dos.

## Contexto

Lo que dice [diseno.md](diseno.md) («Contexto» y «Diseño») no se repite aquí. Además:

- **Maven y JDK:** no hay `mvnw`. Todo se lanza con `mvn` desde `backend/`, con un JDK 25.
- **Arrancar en local:** `application-dev.yml` da la base `fabrica` (usuario y contraseña `fabrica`, `localhost:3306`) y valores para el resto de variables. Basta con `SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run`.
- **MariaDB** se levanta con el `docker run` del [plan del backend base](/agents_plans/20261210-120110-2-backend-base/tareas.md) (contenedor `fabrica-mariadb`, `mariadb:11.4`). Si el contenedor ya existe, `docker start fabrica-mariadb`.
- **[GlobalExceptionHandler](/backend/src/main/java/com/woodam/factory/shared/handler/GlobalExceptionHandler.java):**
  - `handleMethodArgumentNotValid` (l.33-45) construye `errores` con el record privado `ErrorDeCampo(campo, mensaje)`, un elemento por campo (`putIfAbsent`), y el helper `problema(status, titulo, detalle)` (l.78-82).
  - El 400 nuevo de la ruta y de la query reutiliza las dos piezas.
- **La wiki no tiene código de ejemplo** ([module-structure.md](/agents_wiki/backend/module-structure.md) es solo un árbol). Las reglas están en [architecture.md](/agents_wiki/backend/architecture.md):
  - l.99: `crear`/`reconstruir` con `@ObjectFactory`;
  - l.105: `@Transactional` solo en `usecase.impl`;
  - l.110: `XxxExceptionHandler`.
- **Lo que hace `/do-git commit`:** sube **todo** lo pendiente del worktree salvo secretos y `plan_*.md` (`.claude/skills/do-git/scripts/commit.sh`, l.17-34). Hoy hay pendientes:
  - el wiki reorganizado;
  - los scripts de `do-plan`;
  - esta carpeta de planes.

  De ahí la precondición de abajo.
- **`/do-plan-aplicar`** prohíbe los commits a los subagentes de las tareas. Ninguna tarea de este plan hace commits.

## Antes de aplicar

El usuario hace `/do-git commit` de todo lo pendiente (wiki, `.claude/skills/do-plan/`, `diseno.md` y `tareas*.md`) **antes** de lanzar `/do-plan-aplicar`. Así el commit del contrato sale limpio, solo con `territorios.yaml` y las marcas de los checks.

## Fases

1. [Fase 1 · Contrato, generador, errores y datos](tareas-001.md). Deja `territorios.yaml` validado y publicado (con la parada tras la tarea 1), las interfaces generadas compilando, el 400 de la ruta y de la query en `GlobalExceptionHandler` y `V1__territorios.sql`. La aplicación arranca con 19 comunidades, 52 provincias y 8.132 municipios.
2. [Fase 2 · Módulo territorios](tareas-002.md). Deja la raíz del módulo, `TerritoriosExceptionHandler` y el CRUD de comunidades, provincias y municipios (con paginación), comprobados con `curl`, y termina con la comprobación final del diseño.

## Decisiones

Todas las ha tomado el usuario. Ninguna es candidata a ADR: solo valen para aplicar este plan.

- **Corte de las tareas:** por recurso, de punta a punta (comunidad, provincia, municipio), cada uno comprobado con `curl`.
  - La comprobación de hijos de `ComunidadUseCaseImpl.borrar` llega con la tarea de provincia, y la de `ProvinciaUseCaseImpl.borrar`, con la de municipio.
  - Hasta entonces, la red es la foreign key con `TerritoriosExceptionHandler`.
- **Publicación del contrato:**
  - la tarea 1 no hace commit;
  - `/do-plan-aplicar` se para al acabarla;
  - el usuario hace `/do-git commit` (con push) y vuelve a lanzar `/do-plan-aplicar`, que sigue por la tarea 2.
  - Ninguna tarea hace commits.
- **Precondición:** commit de lo pendiente antes de aplicar (ver «Antes de aplicar»).
- **Validación del contrato:**
  - `openapi-generator-cli` 7.28.0 `validate`, descargado a `backend/target/` con `mvn dependency:copy`, sin tocar el pom;
  - además, el conteo de los 17 `operationId`.
- **Fases:** 2, con las tareas 1-4 y 5-9. La tarea 4 es también la comprobación de la fase 1.
- **Base de datos en las comprobaciones:**
  - la tarea 4 arranca contra MariaDB y cuenta las filas;
  - la comprobación final borra y vuelve a crear `fabrica-mariadb`, para que Flyway aplique `V1` desde cero.
- **Datos de prueba de los `curl`:** la comunidad 99, la provincia 99 y los municipios 99001 y 99002. No existen en el INE, y cada tarea los borra al acabar.
- **`MunicipioApiMapper`:** pasa `MunicipioPaginaView` a `MunicipioPaginaResponse` con anotaciones `@Mapping`:
  - `content` ← `contenido`;
  - `page.size` ← `tamano`;
  - `page.number` ← `numero`;
  - `page.totalElements` ← `totalElementos`;
  - `page.totalPages` ← `totalPaginas`.

## Documentación

Al aplicar, con el skill `k-wiki`, según la sección «Documentación» de [diseno.md](diseno.md), que tiene el texto de ADR-21 y ADR-22. Por fase:

- **Al acabar la fase 1:**
  - [Tecnología del backend](/agents_wiki/backend/technology.md): el pom ya tiene `openapi-generator-maven-plugin` 7.28.0; quitarlo de lo que falta.
  - [Monolito modular](/agents_wiki/backend/modular-monolith.md):
    - l.51-53: `apiPackage` en `internal.controller.api` y las opciones del generador para Boot 4;
    - l.164: `V1__territorios.sql`.
  - [Arquitectura del backend](/agents_wiki/backend/architecture.md):
    - «Carpetas»: `resources/openapi/territorios.yaml` y `db/migration/V1__territorios.sql`;
    - «Paquetes de un módulo»: lo generado va en `internal.controller.api` y `internal.controller.dto`;
    - «Errores»: las filas de `HandlerMethodValidationException` y `ConstraintViolationException`, y ya no es cierto que todos los 4xx de Spring lleven textos en inglés.
  - [Persistencia](/agents_wiki/backend/persistence.md):
    - ya hay migraciones (las entities aún no);
    - l.23 y l.31 (`V1__territorios.sql` es la primera);
    - las tablas usan `utf8mb4` con `utf8mb4_unicode_ci`.
- **Al acabar la fase 2:**
  - [Arquitectura del backend](/agents_wiki/backend/architecture.md): «Carpetas» con el paquete `territorios`, y «Modelos y use cases» con el convenio de los value objects (ADR-21).
  - [Monolito modular](/agents_wiki/backend/modular-monolith.md): l.98-160 (el árbol de `territorios`), l.869 y l.894.
  - [Persistencia](/agents_wiki/backend/persistence.md):
    - quitar que no hay entities;
    - el listado paginado (`PageRequest` en `RepositoryImpl` y una view de página en el dominio).
  - [Territorios](/agents_wiki/domain/territorios.md): la provincia puede cambiar de comunidad, el municipio no cambia de provincia, y su código empieza por el de su provincia.
  - [Decisiones del backend](/agents_wiki/backend/ADR.md): ADR-21 y ADR-22, con el texto propuesto en [diseno.md](diseno.md). Si cambia su description, también su línea en `index.md`.

## Dudas pendientes

Nada.

## Discrepancias con los planes anteriores

- **[diseno.md](diseno.md), «Entrega del contrato» y «Generador»** dicen que la primera tarea escribe `territorios.yaml` y hace push. Ahora la tarea 1 solo escribe y valida el contrato; el push lo hace el usuario con `/do-git commit` en la parada tras ella. `diseno.md` no se toca.
- **`/do-plan-aplicar`** no tiene una pausa propia: solo se para con ❌. La parada tras la tarea 1 va escrita en la propia tarea como instrucción para él.

## Descartado

- **Cortar las tareas por capa:** hasta el final solo se podría comprobar con `mvn compile`.
- **Que la tarea 1 haga commit y push,** como excepción a la regla de `/do-plan-aplicar`: el usuario prefiere hacerlo a mano en la parada.
- **Que el commit del contrato suba también lo pendiente:** mezcla en el mismo push trabajo que no es de este plan.
- **Validar el contrato solo parseando el YAML:** un error de esquema no se vería hasta que el contrato ya estuviera publicado.
- **Un solo `tareas.md` sin fases.**
- **Comprobar la migración solo en la comprobación final.**

## Fuera de alcance

- Lo que dice «Fuera de alcance» de [diseno.md](diseno.md).
- Hacer commits desde las tareas.
