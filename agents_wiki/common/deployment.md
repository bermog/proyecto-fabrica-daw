---
description: Dónde se despliega la aplicación, el compose.yaml y el Dockerfile del backend, la rama de cada máquina, el .env con las variables y los perfiles de cada entorno, cómo arrancar y parar en local con dev.py, el skill do-arrancar en Windows, Docker Compose o IntelliJ, dónde está Swagger UI y cuándo se desactiva, y lo que el despliegue debe dar para las fotos, RabbitMQ y las claves. Leer cuando despliegas, arrancas la aplicación en local, abres Swagger UI, cambias un contenedor o añades un ajuste que cambia entre entornos.
---

# Despliegue

La pila y el servidor de despliegue están en [Tecnología común](technology.md).

- La aplicación corre en el servidor del instituto, en `http://<alumno>.daw.cip.fpmislata.com`, todo por HTTP, en la red interna.
- Lo que no está desplegado no existe para el proyecto.
- Las fotos de los muebles están en la carpeta `fabrica.fotos.directorio`, montada como volumen de Docker. El volumen debe entrar en las copias de seguridad (ADR-18 de [las decisiones del backend](../backend/ADR.md)).
- El servidor Java debe llegar a RabbitMQ.
- `application.yml` tiene el nombre, el CIF y el IBAN de la fábrica y las claves que le dan las otras aplicaciones. Cambiarlos exige reiniciar.

## Contenedores

[compose.yaml](/compose.yaml), en la raíz de este repositorio, es la única definición de cómo se levanta la aplicación, en producción y en desarrollo (ADR-02 de [las decisiones comunes](ADR.md)). Comando, desde la raíz: `docker compose up -d --build`.

- `mariadb`: la imagen `mariadb:11.4`, con los datos en el volumen `fabrica_mariadb-data`. La base y el usuario se crean al arrancar por primera vez con un volumen vacío. Publica su puerto solo en `127.0.0.1`, para un cliente de base de datos de la misma máquina.
- `backend`: la imagen de [backend/Dockerfile](/backend/Dockerfile). Compila el jar con Maven sin pasar los tests ni el check de formato de Spotless (`-DskipTests -Dspotless.check.skip=true`, ADR-28 de [las decisiones del backend](../backend/ADR.md)) y lo ejecuta con un JRE 25 como usuario sin privilegios. Arranca cuando `mariadb` pasa su healthcheck, y Flyway aplica las migraciones al arrancar.
- `compose.yaml` todavía no tiene nginx con el frontend ni RabbitMQ.

## Ramas y entornos

- La máquina de producción tiene la rama `main`, a la que `develop` pasa al publicar. Una máquina de desarrollo tiene `develop` o la rama de un issue.
- Lo que cambia entre máquinas está en el fichero `.env` de la raíz, que no se sube a git. Se crea copiando [.env.example](/.env.example), que tiene los valores de desarrollo. Si falta una variable, `docker compose` no arranca y dice cuál.
- En desarrollo, `SPRING_PROFILES_ACTIVE=dev`. En producción, `SPRING_PROFILES_ACTIVE=prod`, y el `.env` tiene contraseñas propias una `JWT_SECRET` aleatoria y `LOG_LEVEL_WEB=INFO`. La clave del JWT y las contraseñas de producción solo están en ese `.env`.
- [application.yml](/backend/src/main/resources/application.yml) lee de una variable de entorno, sin valor por defecto, cada valor que cambia entre entornos: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `RABBITMQ_HOST`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD`, `FABRICA_NOMBRE`, `FABRICA_CIF`, `FABRICA_IBAN`, `JWT_SECRET`, `LOG_LEVEL_WEB` y `SWAGGER_UI_ENABLED`. La excepción es `RABBITMQ_PORT`, con 5672 por defecto en `application.yml`.
- `compose.yaml` pasa al backend esas variables menos las de RabbitMQ, y forma `DB_URL` con el nombre del servicio `mariadb` y `DB_NAME`. No hay un `application-<perfil>.yml` por entorno: todo valor que cambia entre entornos sale del `.env`, y el perfil solo nombra el entorno.
- `LOG_LEVEL_WEB` es el nivel de log de `org.springframework.web`. Con `DEBUG`, el valor de desarrollo, el log del backend muestra cada petición, el controlador que la atiende y su respuesta. En producción es `INFO`, y las peticiones las registra nginx, así que el backend no tiene access log de Tomcat.
- `SWAGGER_UI_ENABLED` activa Swagger UI y el endpoint de contratos: `true` en desarrollo y `false` en producción, donde `/swagger-ui.html` y `/openapi/**` dan 404. Gobierna `springdoc.swagger-ui.enabled`, `springdoc.api-docs.enabled` y la condición de `OpenApiConfig`, según [Swagger UI](#swagger-ui).
- Para arrancar, el código solo necesita MariaDB. Sin Spring AMQP ni Spring Security en el `pom.xml`, nada lee las variables de RabbitMQ ni `JWT_SECRET`, y ninguna clase lee `FABRICA_NOMBRE`, `FABRICA_CIF` ni `FABRICA_IBAN`.
- Un ajuste nuevo que cambia entre entornos lleva una variable de entorno en `application.yml`, una línea en el `environment` del servicio `backend` de `compose.yaml`, una línea en `.env.example` y otra en el `.env` de producción.

## Arrancar en local

[dev.py](/dev.py), en la raíz, arranca y para el backend y el frontend juntos. Es un script de Python 3.9 o posterior sin dependencias, para macOS, Linux y Windows. En Windows, el comando es `python` en lugar de `python3`:

- `python3 dev.py start`: crea el `.env` desde `.env.example` si no existe, levanta `compose.yaml` con `--build`, instala las dependencias del frontend si falta `node_modules` y arranca `ng serve -o` en segundo plano. Abre en el navegador [Swagger UI](#swagger-ui) y el frontend, en `http://localhost:4200`, y termina cuando los 2 responden. Un `.env` que ya existe no se toca, y la parte que ya está arrancada tampoco: para aplicar un cambio del backend, ejecuta `docker compose up -d --build`.
- `python3 dev.py stop`: para el frontend que arrancó el script y los contenedores, sin borrar el volumen de MariaDB.
- El log del frontend está en `frontend/.angular/dev-server.log`.

En Windows, el skill `do-arrancar` hace lo mismo con [dev_win.py](/.claude/skills/do-arrancar/scripts/dev_win.py), y permite tener varias carpetas del repositorio en marcha a la vez:

- `/do-arrancar` arranca la carpeta actual, la principal o el worktree de un issue, en el puerto 4200 o en el siguiente libre. `/do-arrancar 4300` empieza por ese puerto.
- El backend es uno solo para todas las carpetas, porque `compose.yaml` fija el nombre `fabrica`. Si ya está en marcha no se reconstruye, y el script avisa si la rama cambia `backend/`.
- `/do-arrancar parar` para los frontends de todas las carpetas y los contenedores, sin borrar el volumen de MariaDB. `/do-arrancar parar este` para solo el frontend de la carpeta actual.

Para arrancar solo el backend, sin el script:

1. Copia `.env.example` a `.env` en la raíz del repositorio.
2. Desde la raíz, ejecuta `docker compose up -d --build`. El backend queda en `http://localhost:8080` y MariaDB en `127.0.0.1:3306`, o en los puertos `BACKEND_PORT` y `DB_PORT` del `.env`.
3. `docker compose logs -f backend` muestra el log, y `docker compose down` para los contenedores sin borrar el volumen.

En IntelliJ, la configuración de ejecución `Fabrica` de [.run/Fabrica.run.xml](/.run/Fabrica.run.xml) hace el paso 2: es de tipo Docker Compose, apunta a `compose.yaml` y lo levanta con `--build`. Necesita el plugin Docker de IntelliJ con una conexión a Docker llamada `Docker`.

## Swagger UI

Con `SWAGGER_UI_ENABLED=true`, el backend enseña sus contratos OpenAPI en Swagger UI. En local está en `http://localhost:8080/swagger-ui.html`, que redirige a `/swagger-ui/index.html`, o en el puerto `BACKEND_PORT` del `.env`.

- Swagger UI lista 1 contrato por módulo, tal cual está en `resources/openapi`, en `springdoc.swagger-ui.urls` de [application.yml](/backend/src/main/resources/application.yml). Cada contrato se sirve en `/openapi/<modulo>.yaml`, por ejemplo `/openapi/territorios.yaml`, desde [OpenApiConfig](/backend/src/main/java/com/hg/factory/shared/config/OpenApiConfig.java).
- Con `SWAGGER_UI_ENABLED=false`, `OpenApiConfig` no se crea y springdoc no publica nada: Swagger UI, `/v3/api-docs` y `/openapi/**` dan 404.
