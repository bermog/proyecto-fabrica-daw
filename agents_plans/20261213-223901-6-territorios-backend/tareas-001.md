---
description: Fase 1 — contrato territorios.yaml validado (con parada para publicarlo), generador en el pom, 400 de ruta y query en GlobalExceptionHandler y V1__territorios.sql con los datos del INE.
---

# Fase 1 · Contrato, generador, errores y datos

Deja el contrato publicado, las interfaces generadas compilando, el 400 de la ruta y de la query y la aplicación arrancando contra MariaDB con 19 comunidades, 52 provincias y 8.132 municipios. Todavía no hay código del módulo.

- [✅] **Contrato `territorios.yaml`:** escribir `backend/src/main/resources/openapi/territorios.yaml` con OpenAPI 3.0.3, exactamente como dice [diseno.md](diseno.md), «Contrato `territorios.yaml`».
  - Contenido:
    - las 17 operaciones de la tabla, con su tag (`Comunidades`, `Provincias`, `Municipios`), su `operationId`, su ruta con `/api` y sus respuestas;
    - los schemas de la tabla;
    - «Campos y parámetros»: `required`, `nombre` con `minLength`/`maxLength`/`pattern`, el `pattern` de cada `{codigo}`, y `page` y `size` con su `default`, `minimum` y `maximum`;
    - las respuestas de error en `application/problem+json` con `ProblemaResponse`.
  - No se toca nada más: ni el pom ni el código.
  - **Hecho**, desde `backend/`:
    1. `mvn -q dependency:copy -Dartifact=org.openapitools:openapi-generator-cli:7.28.0 -DoutputDirectory=target/openapi-cli`
    2. `java -jar target/openapi-cli/openapi-generator-cli-7.28.0.jar validate -i src/main/resources/openapi/territorios.yaml` sin errores.
    3. `grep -c 'operationId:' src/main/resources/openapi/territorios.yaml` da 17.
  - **Parada:** al acabar esta tarea y marcarla ✅, `/do-plan-aplicar` **se para sin seguir con la tarea 2** y le dice al usuario que publique el contrato con `/do-git commit` (con push, para que Fernando lo lea) y vuelva a lanzar `/do-plan-aplicar`, que seguirá por la tarea 2. Esta tarea no hace commits.
- [✅] **Generador en el pom:** añadir a [pom.xml](/backend/pom.xml) `openapi-generator-maven-plugin` **7.28.0**, con una `execution` del goal `generate` configurada como dice [diseno.md](diseno.md), «Generador»:
  - `inputSpec`, `generatorName=spring`, `apiPackage` y `modelPackage`;
  - los `configOptions` de la lista.
  - Sin dependencias nuevas.
  - **Hecho:**
    - `mvn -q compile` pasa desde `backend/`;
    - bajo `target/generated-sources` están `ComunidadesApi`, `ProvinciasApi` y `MunicipiosApi`, en `com.woodam.factory.territorios.internal.controller.api`, y los DTOs (`NewComunidadRequest`, `MunicipioPaginaResponse`…), en `…internal.controller.dto`.
  - Si no compila por una dependencia que falta, la tarea falla y se dice cuál falta: añadirla es una decisión del usuario.
- [✅] **400 de la ruta y de la query:** en [GlobalExceptionHandler](/backend/src/main/java/com/woodam/factory/shared/handler/GlobalExceptionHandler.java), según [diseno.md](diseno.md), «Errores»:
  - sobrescribir `handleHandlerMethodValidation(HandlerMethodValidationException, HttpHeaders, HttpStatusCode, WebRequest)`. Por cada resultado de validación de un parámetro, un `ErrorDeCampo` con el nombre del parámetro como `campo` y el mensaje por defecto de Bean Validation;
  - añadir `@ExceptionHandler(jakarta.validation.ConstraintViolationException.class)` con el mismo 400, con el último nodo de la ruta de cada violación como `campo`;
  - en los dos casos: 400, `title` «Datos no válidos», el mismo `detail` que el 400 del cuerpo y la propiedad `errores`, reutilizando `problema(...)` y `ErrorDeCampo`.
  - **Hecho:** `mvn -q compile` pasa. El comportamiento se comprueba con `curl` en la fase 2.
- [✅] **Migración `V1__territorios.sql` y comprobación de la fase 1:** escribir `backend/src/main/resources/db/migration/V1__territorios.sql` como dice [diseno.md](diseno.md), «Migración `V1__territorios.sql`»: cabecera, 3 tablas y los datos.
  - **Cómo se genera:**
    - con un script Python de un solo uso, escrito **fuera del repositorio** (en un directorio temporal), junto con los CSV;
    - lee los CSV con el módulo `csv`; los apóstrofos se escriben como `''`;
    - ni el script ni los CSV se guardan en el repositorio.
  - **Descargas:**
    - `https://logongas.es/doku.php?do=export_code&id=clase:daw:daw-proyecto:aplicaciones:provincias-municipios&codeblock=0` (`comunidades.csv`);
    - lo mismo con `codeblock=1` (`provincias.csv`);
    - `https://logongas.es/lib/exe/fetch.php?media=clase:daw:daw-proyecto:aplicaciones:municipios.zip` (`municipios.csv`).
  - **Hecho**, desde `backend/`:
    1. El fichero tiene 1 `INSERT INTO comunidad`, 1 `INSERT INTO provincia` y 52 `INSERT INTO municipio`.
    2. `mvn package` en verde.
    3. MariaDB arrancada: el `docker run` del [plan del backend base](/agents_plans/20261210-120110-2-backend-base/tareas.md) o, si ya existe, `docker start fabrica-mariadb`.
    4. `SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run` en segundo plano arranca: Flyway aplica `V1` sin errores y Hibernate valida.
    5. Con `docker exec fabrica-mariadb mariadb -ufabrica -pfabrica fabrica -e "…"`:
       - `SELECT COUNT(*)` da 19 en `comunidad`, 52 en `provincia` y 8.132 en `municipio`;
       - el municipio `46250` se llama `València`;
       - hay 91 municipios con apóstrofo.
    6. Se para la aplicación. El contenedor se queda.
