---
description: Dónde se despliega la aplicación, el repositorio de despliegue con su compose.yaml, el comando que la levanta, las variables de entorno y los perfiles de cada entorno, lo que el despliegue debe dar para las fotos, RabbitMQ y las claves, y cómo arrancar el backend en local con MariaDB en Docker. Leer cuando despliegas, arrancas el backend en local, cambias un contenedor o añades un ajuste que debe dar el despliegue.
---

# Despliegue

La fuente de esta página es [tech.md](/tech.md), con [modular-monolith.md](/modular-monolith.md).

- La aplicación corre en el servidor del instituto, en `http://<alumno>.daw.cip.fpmislata.com`, todo por HTTP, en la red interna.
- Los contenedores nginx, servidor Java y MariaDB se definen en el `compose.yaml` del repositorio de despliegue `<proyecto>-devops`.
- Comando, en el repositorio de despliegue: `docker compose up -d --build`.
- Lo que no está desplegado no existe para el proyecto.
- Las fotos de los muebles están en la carpeta `fabrica.fotos.directorio`, montada como volumen de Docker. El volumen debe entrar en las copias de seguridad (ADR-18 de [las decisiones del backend](../backend/ADR.md)).
- El servidor Java debe llegar a RabbitMQ.
- `application.yml` tiene el nombre, el CIF y el IBAN de la fábrica y las claves que le dan las otras aplicaciones. Cambiarlos exige reiniciar.

## Entornos

- [application.yml](/backend/src/main/resources/application.yml) lee de una variable de entorno, sin valor por defecto, cada valor que cambia entre entornos: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `RABBITMQ_HOST`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD`, `FABRICA_NOMBRE`, `FABRICA_CIF`, `FABRICA_IBAN` y `JWT_SECRET`. La excepción es `RABBITMQ_PORT`, con 5672 por defecto en `application.yml`.
- En el servidor del instituto, el perfil es `prod`, y las variables salen de un fichero `.env` del repositorio de despliegue, que no se sube a git. La clave del JWT y las contraseñas solo se ponen allí.
- En una máquina local, el perfil es `dev`: [application-dev.yml](/backend/src/main/resources/application-dev.yml) da un valor local por defecto a cada variable, para MariaDB y RabbitMQ en contenedores en localhost. Arranca el backend con `SPRING_PROFILES_ACTIVE=dev`.
- Para arrancar, el código solo necesita MariaDB. Sin Spring AMQP ni Spring Security en el `pom.xml`, nada lee las variables de RabbitMQ ni `JWT_SECRET`, y ninguna clase lee `FABRICA_NOMBRE`, `FABRICA_CIF` ni `FABRICA_IBAN`.
- Un ajuste nuevo que cambia entre entornos lleva una variable de entorno en `application.yml`, un valor por defecto en `application-dev.yml` y una línea en el `.env` del repositorio de despliegue.

## Arrancar en local

1. Levanta MariaDB con la base y el usuario del perfil `dev`:

   ```bash
   docker run -d --name fabrica-mariadb -p 3306:3306 \
     -e MARIADB_DATABASE=fabrica -e MARIADB_USER=fabrica -e MARIADB_PASSWORD=fabrica \
     -e MARIADB_RANDOM_ROOT_PASSWORD=1 mariadb:11.4
   ```

2. Desde `backend/`, con un JDK 25, ejecuta `SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run`.

En IntelliJ, la configuración de ejecución `FabricaApplication` de [backend/.run/FabricaApplication.run.xml](/backend/.run/FabricaApplication.run.xml) hace el paso 2: arranca la clase `FabricaApplication` con `SPRING_PROFILES_ACTIVE=dev`, contra el MariaDB del paso 1 en el puerto 3306.
