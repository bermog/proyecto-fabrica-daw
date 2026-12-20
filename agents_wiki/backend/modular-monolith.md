---
description: El detalle del monolito modular que no está en las otras páginas del backend, las dependencias declaradas de cada módulo, los contratos OpenAPI, las projections de las pantallas que combinan módulos, el árbol de clases y las reglas de cada uno de los 8 módulos más shared, las cardinalidades y los flujos principales. Leer cuando necesitas el árbol de clases o las reglas de un módulo concreto.
---

# Monolito modular: Fábrica Hermanos García

El backend en Spring Boot, módulo a módulo. Cada módulo sigue la [plantilla de un módulo](module-structure.md). Las reglas comunes a todos los módulos están en sus páginas: capas, nombres, dependencias, transacciones y errores en [Arquitectura](architecture.md), entities, claves y números de documento en [Persistencia](persistence.md), rutas y colas en [Integraciones](integrations.md), JWT y API key en [Seguridad](security.md), y los tests en [Tests](testing.md).

- [Enunciado](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:fabrica)
- [Requisitos no funcionales](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:requisitos-no-funcionales)
- [RabbitMQ](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:rabbitmq)

## Dependencias declaradas

Cada módulo tiene dos (Spring Modulith 2.2.0):

```java
// catalogo/package-info.java: dependencias permitidas
@org.springframework.modulith.ApplicationModule(allowedDependencies = "shared :: **")
package com.hg.factory.catalogo;

// catalogo/dto/package-info.java: expone los DTOs públicos
@org.springframework.modulith.NamedInterface("dto")
package com.hg.factory.catalogo.dto;
```

| Módulo | `allowedDependencies` |
|---|---|
| `shared` | `{}` |
| `territorios` | `{"shared :: **"}` |
| `usuarios` | `{"shared :: **", "territorios :: **"}` |
| `catalogo` | `{"shared :: **"}` |
| `inventario` | `{"shared :: **"}` |
| `fabricacion` | `{"shared :: **", "catalogo :: **", "inventario :: **"}` |
| `ventas` | `{"shared :: **", "territorios :: **", "usuarios :: **", "catalogo :: **", "fabricacion :: **"}` |
| `compras` | `{"shared :: **", "territorios :: **", "inventario :: **", "ventas :: **"}` |
| `contabilidad` | `{"shared :: **", "ventas :: **", "compras :: **"}` |

- `modulo :: **` permite la raíz y todas las named interfaces del módulo. Con solo `"modulo"`, Modulith rechaza el uso de sus DTOs.
- `allowedDependencies = {}` no permite ninguna dependencia: `shared` no puede usar ningún módulo.
- Un subpaquete de la raíz, como `dto/`, no está expuesto por defecto: necesita `@NamedInterface`. Comprobado con Spring Modulith 2.2.0 para un paquete con `@NamedInterface`; un modelo de `internal/domain/model/` sigue sin estar expuesto.

## Detalles de las capas

- `FabricacionTerminada` se escucha con `@EventListener` síncrono, en la misma transacción. `@ApplicationModuleListener` no sirve aquí, porque es asíncrono y abre una transacción nueva.
- MapStruct escribe en una colección sin setter a través de su getter (`getLineas().addAll(...)`), lo que falla o duplica las líneas. Por eso los métodos con `@ObjectFactory` ignoran esas colecciones y las carga el método de creación o de reconstrucción.
- El caso de uso de la factura y el albarán (`getFactura`, `getAlbaran`) comprueba que el documento existe y que una tienda solo ve los suyos, y devuelve `FacturaResult` o `AlbaranResult` con todos los datos del documento. En el contrato OpenAPI, el endpoint se declara con respuesta `application/pdf` binaria.

## Contratos OpenAPI

- Hay un contrato por módulo en `resources/openapi/<modulo>.yaml`, y una ejecución de `openapi-generator-maven-plugin` por contrato, con `apiPackage` en `com.hg.factory.<modulo>.internal.controller.api` y `modelPackage` en `com.hg.factory.<modulo>.internal.controller.dto`. Con un solo contrato, el generador dejaría todos los DTOs en un paquete común, que Modulith trataría como un módulo más. La ejecución de `territorios` está en [backend/pom.xml](/backend/pom.xml).
- El código generado va en `target/generated-sources/openapi`, no en `src`: 1 interfaz por tag, en `api`, y los DTOs, en `dto`. No se generan ficheros de soporte ni tests.
- Las opciones del generador `spring` para Spring Boot 4: `interfaceOnly`, `skipDefaultInterface`, `useTags`, `useBeanValidation`, `useResponseEntity`, `useSpringBoot4` y `useJackson3` en `true`, `openApiNullable=false`, y `documentationProvider` y `annotationLibrary` en `none`.
- Con `interfaceOnly` y `skipDefaultInterface`, cada controller implementa todos los métodos de su interfaz, así que `SecurityArchitectureTest` los ve todos.
- Cada contrato declara los esquemas comunes `Messages`, `ErrorMessage` (con `code` como `enum` que solo documenta) y `Pagination`, y un envoltorio por respuesta (`ComunidadApiResponse`, `ComunidadListApiResponse`, `MunicipioPaginaApiResponse`, `EmptyApiResponse`, `ErrorApiResponse`…), porque OpenAPI 3.0 no tiene genéricos. Las respuestas, también las de error, son `application/json`. En `schemaMappings` de [backend/pom.xml](/backend/pom.xml), cada envoltorio se mapea a `ApiResponse<T>` de `shared.response`, y `Messages`, `ErrorMessage` y `Pagination` a sus records, así que el generador no crea una clase para ellos. Un envoltorio nuevo sin su `schemaMapping` genera una clase suelta.

## Pantallas con datos de varios módulos

El frontend las compone llamando a un endpoint de cada módulo, sin dependencias nuevas entre módulos (ADR-01 de [las decisiones comunes](../common/ADR.md)):

| Pantalla | Datos | Endpoint de |
|---|---|---|
| Materiales | Stock y mínimo | `inventario` |
| Materiales | Cantidad pedida al proveedor y aún sin recibir | `compras` (`MaterialPendienteProjection`) |
| Detalle del material | Muebles que lo usan | `fabricacion` (`MueblePorMaterialProjection`) |
| Clientes | Datos de la tienda | `usuarios` |
| Clientes | Número de pedidos de cada tienda | `ventas` (`PedidosPorClienteProjection`) |

## Módulos

### 0. `shared`

Código técnico común, sin lógica de negocio.

- `OpenApiConfig`: sirve los contratos de `resources/openapi` en `/openapi/**` para Swagger UI, solo cuando `springdoc.swagger-ui.enabled` es `true`, según [Despliegue](../common/deployment.md#swagger-ui).
- `response/`: los records del envoltorio de toda respuesta, `ApiResponse<T>`, `Messages`, `ErrorMessage` y `Pagination`, según [Errores](architecture.md#errores) y ADR-03 de [las decisiones comunes](../common/ADR.md).
- `FabricaProperties`: nombre, CIF e IBAN de la fábrica, leídos de `application.yml` (`fabrica.nombre`, `fabrica.cif`, `fabrica.iban`). Los usan la factura, el detalle del pedido y los nombres de las colas (ADR-17 de [las decisiones del backend](ADR.md)).
- `contador/`: tabla `contador` con una fila por serie y año (`PED-2026`), leída con bloqueo e incrementada en la misma transacción que crea el documento (ADR-16 de [las decisiones del backend](ADR.md)). `shared` aún no tiene migración y la tabla `contador` no existe todavía.
- `RabbitConfig`: solo lo técnico, como el conversor JSON y la plantilla. Cada módulo declara las colas que lee en su `messaging/<Modulo>RabbitConfig`.

Los subpaquetes se agrupan por quién puede usarlos. La raíz solo tiene `package-info.java`. Cada subpaquete que usan otros módulos es una named interface con el nombre del subpaquete, y los módulos lo permiten con `"shared :: **"`:

| Subpaquete | Named interface | Lo usan |
|---|---|---|
| `domain/` | `domain` | Todas las capas, también `internal.domain`. |
| `exception/` | `exception` | Todas las capas, también `internal.domain`. |
| `mapper/` | `mapper` | Los mappers de `application`, `controller`, `persistence`, `client` y `messaging`. Nunca `internal.domain`. |
| `config/` | `config` | `OpenApiConfig` no lo usa ningún módulo. `FabricaProperties` lo usan los módulos que necesitan los datos de la fábrica. `RabbitConfig` tampoco. |
| `contador/` | `contador` | Los use cases que crean un documento numerado, a través de `ContadorService`. |
| `response/` | `response` | Los controllers y los handlers de todos los módulos. |
| `handler/` | Ninguna | Ningún otro módulo. |

- shared/
	- package-info.java
	- domain/
		- package-info.java
		- ValueObject.java
		- Dinero.java
		- Pagina.java
	- exception/
		- package-info.java
		- BusinessException.java
		- NotFoundException.java
		- DomainValidationException.java
	- mapper/
		- package-info.java
		- MapStructConfig.java
		- ValueObjectMapper.java
	- config/
		- package-info.java
		- OpenApiConfig.java
		- FabricaProperties.java
		- RabbitConfig.java
	- contador/
		- package-info.java
		- ContadorService.java
		- ContadorEntity.java
		- ContadorDao.java
		- ContadorDaoImpl.java
	- handler/
		- GlobalExceptionHandler.java
	- response/
		- package-info.java
		- ApiResponse.java
		- Messages.java
		- ErrorMessage.java
		- Pagination.java

### 1. `territorios`

Comunidades, provincias y municipios del INE.

**Depende de:** ninguno

- territorios/
	- TerritoriosModule.java
	- package-info.java
	- dto/
		- package-info.java
		- ComunidadSummary.java
		- ProvinciaSummary.java
		- MunicipioSummary.java
	- internal/
		- application/
			- TerritoriosModuleImpl.java
			- usecase/
				- ComunidadUseCase.java
				- ProvinciaUseCase.java
				- MunicipioUseCase.java
				- impl/
					- ComunidadUseCaseImpl.java
					- ProvinciaUseCaseImpl.java
					- MunicipioUseCaseImpl.java
				- dto/
					- ComunidadCreateCommand.java
					- ComunidadUpdateCommand.java
					- ComunidadResult.java
					- ProvinciaCreateCommand.java
					- ProvinciaUpdateCommand.java
					- ProvinciaResult.java
					- MunicipioCreateCommand.java
					- MunicipioUpdateCommand.java
					- MunicipioResult.java
					- MunicipioPaginaResult.java
			- mapper/
				- ComunidadUseCaseMapper.java
				- ProvinciaUseCaseMapper.java
				- MunicipioUseCaseMapper.java
		- controller/
			- ComunidadController.java
			- ProvinciaController.java
			- MunicipioController.java
			- api/ (ComunidadesApi, ProvinciasApi y MunicipiosApi, generadas desde OpenAPI en target/generated-sources)
			- dto/ (generado desde OpenAPI en target/generated-sources)
			- handler/
				- TerritoriosExceptionHandler.java
			- mapper/
				- ComunidadMapper.java
				- ProvinciaMapper.java
				- MunicipioMapper.java
		- domain/
			- exception/
				- ComunidadNotFoundException.java
				- ProvinciaNotFoundException.java
				- MunicipioNotFoundException.java
				- CodigoAlreadyExistsException.java
				- CodigoExhaustedException.java
				- TerritorioHasChildrenException.java
			- model/
				- Comunidad.java
				- Provincia.java
				- Municipio.java
				- vo/
					- ComunidadCodigo.java
					- ProvinciaCodigo.java
					- MunicipioCodigo.java
					- TerritorioNombre.java
			- service/
				- ComunidadService.java
				- ProvinciaService.java
				- MunicipioService.java
				- impl/
					- ComunidadServiceImpl.java
					- ProvinciaServiceImpl.java
					- MunicipioServiceImpl.java
			- repository/
				- ComunidadRepository.java
				- ProvinciaRepository.java
				- MunicipioRepository.java
		- persistence/
			- entity/
				- ComunidadEntity.java
				- ProvinciaEntity.java
				- MunicipioEntity.java
			- repository/
				- impl/
					- ComunidadRepositoryImpl.java
					- ProvinciaRepositoryImpl.java
					- MunicipioRepositoryImpl.java
				- dao/
					- ComunidadDao.java
					- ProvinciaDao.java
					- MunicipioDao.java
					- impl/
						- ComunidadDaoImpl.java
						- ProvinciaDaoImpl.java
						- MunicipioDaoImpl.java
			- mapper/
				- ComunidadEntityMapper.java
				- ProvinciaEntityMapper.java
				- MunicipioEntityMapper.java

**Reglas:**

- Los datos del INE los carga `V1__territorios.sql` al instalar, y cada padre se enlaza por su id.
- Una comunidad se borra solo si no tiene provincias; una provincia, si no tiene municipios; un municipio, si no lo usa ninguna dirección. `ComunidadService` y `ProvinciaService` comprueban las provincias y los municipios hijos por id (409), y `ProvinciaService` y `MunicipioService`, que exista el padre al crear o al mover un hijo (404), cada excepción de `domain.exception` lleva su `code` (`COMUNIDAD_NOT_FOUND`, `PROVINCIA_NOT_FOUND`, `MUNICIPIO_NOT_FOUND`, `CODIGO_ALREADY_EXISTS`, `CODIGO_EXHAUSTED` y `TERRITORIO_HAS_CHILDREN`) y `TerritoriosExceptionHandler` la trata por su clase padre. La foreign key `RESTRICT` queda como red: `TerritoriosExceptionHandler` convierte cada `DataIntegrityViolationException` del módulo en 409 con `DATA_CONFLICT` y un mensaje genérico, y la deja en el log como aviso, porque también le llegan las carreras entre la comprobación y la escritura, como un padre borrado mientras se crea su hijo. Un código repetido no llega a ese 409 genérico: el `save` de cada `XxxRepositoryImpl` convierte la violación de la clave `UNIQUE` de `codigo` en `CodigoAlreadyExistsException` (ADR-25). Está en el módulo y no en `GlobalExceptionHandler` porque en territorios las foreign keys son una red prevista, y en otro módulo una violación de NOT NULL o de longitud es un fallo que debe dar 500 y quedar en el log.
- Cada territorio se identifica por su `id`, y su `codigo` INE es una clave única que se puede cambiar. Crear con un código repetido da 409, y con un padre que no existe, 404. El código de un municipio no tiene que empezar por el de su provincia.
- Las respuestas llevan su `info` fijo («Comunidad autónoma creada», «Provincia actualizada», «Municipio borrado»…). El DELETE da 200 con `data: null` y su `info`, no 204, según [Respuestas correctas](architecture.md#respuestas-correctas).
- Las rutas llevan el `id` del recurso, los bodies llevan `comunidadId` o `provinciaId`, y las respuestas, la `comunidad` o la `provincia` enteras (ADR-27). Un `PUT` lleva en el cuerpo el código nuevo, el nombre y el id del padre, todos obligatorios. El `update` de cada service carga por id (404), comprueba que exista el padre (404), y la clave `UNIQUE` frena un código que ya tiene otro territorio (409), y actualiza la fila en su sitio, tenga hijos o no, que siguen apuntando al mismo id.
- El código es opcional al crear. Si no llega, el service busca el último código (en un municipio, el último de los municipios de su provincia, por `provinciaId`) y le pide el siguiente a su value object, que conserva los 2 primeros dígitos del último: `first()` da el primero cuando no hay ninguno (`01`, o `<provincia>001` con `MunicipioCodigo.first(ProvinciaCodigo)`, con el código de la provincia que `MunicipioServiceImpl` ya ha cargado). Así `01059` da `01060`. Si el siguiente se sale del formato (después de `99` o de `<provincia>999`), `next()` lanza `CodigoExhaustedException`, un 409 con «No hay un código después de 99: indica un código libre». Si 2 altas a la vez calculan el mismo código, la segunda recibe el 409 de código repetido.
- `Provincia` guarda su `Comunidad` y `Municipio` su `Provincia`, así que `ProvinciaService` y `MunicipioService` cargan el padre al crear o al mover un hijo; las respuestas llevan ese padre entero (ADR-26, ADR-27).
- Los municipios se listan por páginas por provincia (`GET /api/provincias/{id}/municipios`), por comunidad (`GET /api/comunidades/{id}/municipios`, con `page` y `size`, ordenados por código; 404 si la comunidad no existe) y todos (`GET /api/municipios`). El de la comunidad existe para que el panel lea el total de los municipios de una comunidad con 1 petición.
- Los códigos y nombres son value objects de `domain.model.vo` (ADR-21). Solo `MunicipioRepository` pagina: devuelve `Pagina<Municipio>`, `MunicipioUseCaseMapper` la convierte en `MunicipioPaginaResult` y `MunicipioMapper` del controller en `data` más `Pagination` (ADR-22).
- `TerritoriosModule` ofrece `getComunidad`, `getProvincia` y `getMunicipio` por id, que devuelven `ComunidadSummary`, `ProvinciaSummary` y `MunicipioSummary`, con `id`, `codigo`, `nombre` y el resumen de su padre: la provincia de un municipio lleva también su comunidad (ADR-27). `TerritoriosModuleImpl` llama a `get` de cada use case y convierte el `XxxResult` con `toSummary` de su `XxxUseCaseMapper`, así que un id que no existe lanza `NotFoundException`. Los módulos que usen un municipio guardan su `municipio_id`, no su código.

### 2. `usuarios`

Tiendas (clientes), trabajadores, login JWT y API keys.

**Depende de:** `territorios`

- usuarios/
	- UsuariosModule.java
	- package-info.java
	- dto/
		- package-info.java
		- ClienteSummary.java
		- UsuarioAutenticadoSummary.java
	- internal/
		- application/
			- UsuariosModuleImpl.java
			- usecase/
				- AuthUseCase.java
				- ClienteUseCase.java
				- TrabajadorUseCase.java
				- impl/
					- AuthUseCaseImpl.java
					- ClienteUseCaseImpl.java
					- TrabajadorUseCaseImpl.java
				- dto/
					- ClienteCreateCommand.java
					- ClienteUpdateCommand.java
					- ClienteResult.java
					- ApiKeyResult.java
					- TrabajadorCreateCommand.java
					- TrabajadorResult.java
					- TrabajadorUpdateCommand.java
					- PasswordChangeCommand.java
			- mapper/
				- ClienteUseCaseMapper.java
				- TrabajadorUseCaseMapper.java
				- UsuarioAutenticadoSummaryMapper.java
		- controller/
			- AuthController.java
			- ClienteController.java
			- TrabajadorController.java
			- handler/
				- UsuariosExceptionHandler.java
			- mapper/
				- AuthMapper.java
				- ClienteMapper.java
				- TrabajadorMapper.java
		- domain/
			- model/
				- Cliente.java
				- Trabajador.java
			- service/
				- ClienteService.java
				- TrabajadorService.java
				- impl/
					- ClienteServiceImpl.java
					- TrabajadorServiceImpl.java
			- repository/
				- ClienteRepository.java
				- TrabajadorRepository.java
		- persistence/
			- entity/
				- ClienteEntity.java
				- TrabajadorEntity.java
			- repository/
				- impl/
					- ClienteRepositoryImpl.java
					- TrabajadorRepositoryImpl.java
				- dao/
					- ClienteDao.java
					- TrabajadorDao.java
					- impl/
						- ClienteDaoImpl.java
						- TrabajadorDaoImpl.java
			- mapper/
				- ClienteEntityMapper.java
				- TrabajadorEntityMapper.java
		- security/
			- SecurityConfig.java
			- JwtFilter.java
			- JwtService.java
			- ApiKeyFilter.java

**Reglas:**

- Una tienda se registra sola y no se da de baja. Su nombre y su CIF no se cambian.
- Los trabajadores los da de alta otro trabajador. Nadie se da de baja a sí mismo. El primero es `admin`, con contraseña `admin` cifrada con BCrypt, que inserta `V3__usuarios.sql`.
- Cada usuario cambia solo sus propios datos y su contraseña: la tienda con `ClienteUpdateCommand` y el trabajador con `TrabajadorUpdateCommand` (nombre y email). `AuthUseCase.changePassword` recibe `PasswordChangeCommand`, que exige la contraseña actual.
- Un trabajador da la API key a una tienda con `ClienteUseCase.generateApiKey(clienteId)`. Una clave nueva invalida la anterior. `ClienteEntity` guarda solo su hash, y `ApiKeyResult` la muestra una sola vez.
- Cada endpoint declara su permiso con `@PreAuthorize` (`permitAll()` si es público), y `SecurityArchitectureTest` lo comprueba. `SecurityConfig` activa `@EnableMethodSecurity`. `SecurityConfig` solo lista las URLs públicas, entre ellas el catálogo y `/api/fotos/**`; el resto exige estar autenticado.
- `SecurityConfig` está aquí y no en `shared`, porque necesita los usuarios y `shared` no puede depender de ningún módulo.

### 3. `catalogo`

Muebles, fotos y categorías.

**Depende de:** ninguno

- catalogo/
	- CatalogoModule.java
	- package-info.java
	- dto/
		- package-info.java
		- MuebleSummary.java
	- internal/
		- application/
			- CatalogoModuleImpl.java
			- usecase/
				- MuebleUseCase.java
				- CategoriaUseCase.java
				- impl/
					- MuebleUseCaseImpl.java
					- CategoriaUseCaseImpl.java
				- dto/
					- MuebleCreateCommand.java
					- MuebleSearchQuery.java
					- MuebleResult.java
					- CategoriaCreateCommand.java
					- CategoriaResult.java
			- mapper/
				- MuebleUseCaseMapper.java
				- CategoriaUseCaseMapper.java
			- storage/
				- FotoStorage.java
		- controller/
			- MuebleController.java
			- CategoriaController.java
			- FotoController.java
			- handler/
				- CatalogoExceptionHandler.java
			- mapper/
				- MuebleMapper.java
				- CategoriaMapper.java
		- domain/
			- model/
				- Mueble.java
				- Foto.java
				- Categoria.java
			- service/
				- MuebleService.java
				- CategoriaService.java
				- impl/
					- MuebleServiceImpl.java
					- CategoriaServiceImpl.java
			- repository/
				- MuebleRepository.java
				- CategoriaRepository.java
		- persistence/
			- entity/
				- MuebleEntity.java
				- FotoEntity.java
				- CategoriaEntity.java
			- repository/
				- impl/
					- MuebleRepositoryImpl.java
					- CategoriaRepositoryImpl.java
				- dao/
					- MuebleDao.java
					- CategoriaDao.java
					- impl/
						- MuebleDaoImpl.java
						- CategoriaDaoImpl.java
			- mapper/
				- MuebleEntityMapper.java
				- CategoriaEntityMapper.java
		- storage/
			- impl/
				- FotoStorageImpl.java

**Reglas:**

- El precio del mueble lleva el IVA incluido.
- El catálogo público se filtra con `MuebleSearchQuery`: categoría, texto del nombre y precio mínimo y máximo, todos opcionales. No muestra los muebles dados de baja.
- Dar de baja un mueble (`dadoDeBaja`) lo quita del catálogo sin cambiar los pedidos hechos.
- Borrar una categoría no borra sus muebles.
- Las fotos se suben por `multipart` y se guardan en la carpeta de `application.yml` (`fabrica.fotos.directorio`), montada como volumen en Docker. `Foto.fichero` guarda el nombre del fichero. Se sirven por `GET /api/fotos/{fichero}`, que es pública (ADR-18 de [las decisiones del backend](ADR.md)).
- Cada mueble guarda el peso y las medidas de su bulto.

### 4. `inventario`

Materiales, stock y mínimos.

**Depende de:** ninguno

- inventario/
	- InventarioModule.java
	- package-info.java
	- dto/
		- package-info.java
		- MaterialSummary.java
	- internal/
		- application/
			- InventarioModuleImpl.java
			- usecase/
				- MaterialUseCase.java
				- impl/
					- MaterialUseCaseImpl.java
				- dto/
					- MaterialCreateCommand.java
					- MaterialResult.java
			- mapper/
				- MaterialUseCaseMapper.java
		- controller/
			- MaterialController.java
			- handler/
				- InventarioExceptionHandler.java
			- mapper/
				- MaterialMapper.java
		- domain/
			- model/
				- Material.java
			- service/
				- MaterialService.java
				- impl/
					- MaterialServiceImpl.java
			- repository/
				- MaterialRepository.java
		- persistence/
			- entity/
				- MaterialEntity.java
			- repository/
				- impl/
					- MaterialRepositoryImpl.java
				- dao/
					- MaterialDao.java
					- impl/
						- MaterialDaoImpl.java
			- mapper/
				- MaterialEntityMapper.java

**Reglas:**

- El stock no se cambia a mano: `restock` al recibir una compra y `consume` al fabricar una pieza.
- El stock nunca queda negativo.
- Avisa cuando un material baja de su mínimo: `MaterialResult.bajoMinimo` lo marca en el listado, que se puede filtrar por ese campo.
- Un material se borra solo si ningún despiece ni ninguna compra lo usan, para no romper el historial de compras (ADR-04 de [las decisiones del dominio](../domain/ADR.md)).

### 5. `fabricacion`

Despieces, líneas de planta y fabricación de pedidos.

**Depende de:** `catalogo`, `inventario`

- fabricacion/
	- FabricacionModule.java
	- package-info.java
	- FabricacionTerminada.java
	- dto/
		- package-info.java
		- LineaAFabricarDto.java
		- MaterialNecesarioSummary.java
	- internal/
		- application/
			- FabricacionModuleImpl.java
			- usecase/
				- TipoPiezaUseCase.java
				- AcabadoUseCase.java
				- DespieceUseCase.java
				- LineaFabricacionUseCase.java
				- FabricacionUseCase.java
				- PiezaFabricadaUseCase.java
				- PiezaAcabadaUseCase.java
				- impl/
					- TipoPiezaUseCaseImpl.java
					- AcabadoUseCaseImpl.java
					- DespieceUseCaseImpl.java
					- LineaFabricacionUseCaseImpl.java
					- FabricacionUseCaseImpl.java
					- PiezaFabricadaUseCaseImpl.java
					- PiezaAcabadaUseCaseImpl.java
				- dto/
					- TipoPiezaCreateCommand.java
					- TipoPiezaResult.java
					- AcabadoCreateCommand.java
					- AcabadoResult.java
					- DespieceCreateCommand.java
					- DespieceResult.java
					- LineaFabricacionCreateCommand.java
					- LineaFabricacionResult.java
					- PlantaResult.java
			- mapper/
				- TipoPiezaUseCaseMapper.java
				- AcabadoUseCaseMapper.java
				- DespieceUseCaseMapper.java
				- LineaFabricacionUseCaseMapper.java
				- FabricacionUseCaseMapper.java
				- PiezaFabricadaUseCaseMapper.java
				- PiezaAcabadaUseCaseMapper.java
				- LineaAFabricarDtoMapper.java
				- MaterialNecesarioSummaryMapper.java
		- controller/
			- TipoPiezaController.java
			- AcabadoController.java
			- DespieceController.java
			- LineaFabricacionController.java
			- PlantaController.java
			- handler/
				- FabricacionExceptionHandler.java
			- mapper/
				- TipoPiezaMapper.java
				- AcabadoMapper.java
				- DespieceMapper.java
				- LineaFabricacionMapper.java
				- PlantaMapper.java
		- domain/
			- model/
				- TipoPieza.java
				- Acabado.java
				- Despiece.java
				- LineaFabricacion.java
				- TipoLinea.java
				- Fabricacion.java
				- LineaFabricada.java
				- PiezaFabricada.java
				- PiezaAcabada.java
			- service/
				- FabricacionService.java
				- TipoPiezaService.java
				- AcabadoService.java
				- DespieceService.java
				- LineaFabricacionService.java
				- PiezaFabricadaService.java
				- PiezaAcabadaService.java
				- impl/
					- FabricacionServiceImpl.java
					- TipoPiezaServiceImpl.java
					- AcabadoServiceImpl.java
					- DespieceServiceImpl.java
					- LineaFabricacionServiceImpl.java
					- PiezaFabricadaServiceImpl.java
					- PiezaAcabadaServiceImpl.java
			- repository/
				- TipoPiezaRepository.java
				- AcabadoRepository.java
				- DespieceRepository.java
				- LineaFabricacionRepository.java
				- FabricacionRepository.java
				- PiezaFabricadaRepository.java
				- PiezaAcabadaRepository.java
		- persistence/
			- entity/
				- TipoPiezaEntity.java
				- AcabadoEntity.java
				- DespieceEntity.java
				- LineaFabricacionEntity.java
				- FabricacionEntity.java
				- LineaFabricadaEntity.java
				- PiezaFabricadaEntity.java
				- PiezaAcabadaEntity.java
			- dto/
				- MueblePorMaterialProjection.java
			- repository/
				- impl/
					- TipoPiezaRepositoryImpl.java
					- AcabadoRepositoryImpl.java
					- DespieceRepositoryImpl.java
					- LineaFabricacionRepositoryImpl.java
					- FabricacionRepositoryImpl.java
					- PiezaFabricadaRepositoryImpl.java
					- PiezaAcabadaRepositoryImpl.java
				- dao/
					- TipoPiezaDao.java
					- AcabadoDao.java
					- DespieceDao.java
					- LineaFabricacionDao.java
					- FabricacionDao.java
					- PiezaFabricadaDao.java
					- PiezaAcabadaDao.java
					- impl/
						- TipoPiezaDaoImpl.java
						- AcabadoDaoImpl.java
						- DespieceDaoImpl.java
						- LineaFabricacionDaoImpl.java
						- FabricacionDaoImpl.java
						- PiezaFabricadaDaoImpl.java
						- PiezaAcabadaDaoImpl.java
			- mapper/
				- TipoPiezaEntityMapper.java
				- AcabadoEntityMapper.java
				- DespieceEntityMapper.java
				- LineaFabricacionEntityMapper.java
				- FabricacionEntityMapper.java
				- PiezaFabricadaEntityMapper.java
				- PiezaAcabadaEntityMapper.java

**Reglas:**

- Un pedido se fabrica entero: primero piezas, después acabados y por último montaje.
- Solo empieza si hay línea de planta para todo y stock disponible de todos los materiales.
- `disponible = stock − lo que aún deben gastar las fabricaciones en curso`, con las filas de los materiales bloqueadas durante la comprobación.
- Cada pieza fabricada gasta una unidad de su material, en la misma transacción.
- `PiezaFabricada` y `PiezaAcabada` son cantidades, no piezas individuales. Se borran al llegar a 0.
- `Fabricacion` y `LineaFabricada` guardan el `pedidoId` y los muebles ya montados. Así el módulo sabe qué falta sin depender de `ventas` (ADR-19 de [las decisiones del backend](ADR.md)).
- `PiezaFabricada` y `PiezaAcabada` guardan el `pedidoId`, para que un pedido no gaste las piezas de otro (ADR-19 de [las decisiones del backend](ADR.md)).
- `FabricacionModule` ofrece, además de `start(pedidoId, lineas)`:
  - `materialesNecesarios(lineas)`: los materiales y cantidades que gasta un pedido, como `MaterialNecesarioSummary`.
  - `hasStockFor(lineas)`: si hay stock disponible para fabricarlo, sin bloquear filas.
- Un tipo de pieza, un acabado o un mueble solo se quita de la planta si ningún despiece ni ninguna línea lo usan. Las claves foráneas de `Despiece` y `LineaFabricacion` son `RESTRICT`.

### 6. `ventas`

Carrito, pedidos, pagos de tiendas, facturas emitidas, albaranes y configuración.

**Depende de:** `territorios`, `usuarios`, `catalogo`, `fabricacion`

- ventas/
	- VentasModule.java
	- package-info.java
	- dto/
		- package-info.java
		- PedidoSummary.java
		- BultoPedidoSummary.java
		- FacturaEmitidaSummary.java
		- DireccionFabricaSummary.java
		- PagoSummary.java
	- internal/
		- application/
			- VentasModuleImpl.java
			- usecase/
				- CarritoUseCase.java
				- PedidoUseCase.java
				- PagoUseCase.java
				- ConfiguracionUseCase.java
				- impl/
					- CarritoUseCaseImpl.java
					- PedidoUseCaseImpl.java
					- PagoUseCaseImpl.java
					- ConfiguracionUseCaseImpl.java
				- dto/
					- CarritoAddCommand.java
					- CarritoResult.java
					- PedidoCreateCommand.java
					- PedidoResult.java
					- PagoRegisterCommand.java
					- FacturaResult.java
					- AlbaranResult.java
					- ConfiguracionUpdateCommand.java
					- ConfiguracionResult.java
			- listener/
				- FabricacionTerminadaListener.java
			- mapper/
				- CarritoUseCaseMapper.java
				- PedidoUseCaseMapper.java
				- PagoUseCaseMapper.java
				- ConfiguracionUseCaseMapper.java
				- BultoPedidoSummaryMapper.java
				- FacturaEmitidaSummaryMapper.java
				- DireccionFabricaSummaryMapper.java
			- event/
				- PedidoEstadoCambiado.java
				- FacturaEmitida.java
			- client/
				- CalculoEnvioClient.java
		- controller/
			- CarritoController.java
			- PedidoController.java
			- PedidoApiController.java
			- FacturaEmitidaController.java
			- ConfiguracionController.java
			- handler/
				- PedidoApiExceptionHandler.java
				- VentasExceptionHandler.java
			- pdf/
				- FacturaPdfRenderer.java
				- AlbaranPdfRenderer.java
			- mapper/
				- CarritoMapper.java
				- PedidoMapper.java
				- PedidoTiendaMapper.java
				- FacturaEmitidaMapper.java
				- ConfiguracionMapper.java
		- domain/
			- model/
				- Carrito.java
				- LineaCarrito.java
				- Pedido.java
				- LineaPedido.java
				- EstadoPedido.java
				- Pago.java
				- Configuracion.java
			- service/
				- PedidoService.java
				- CarritoService.java
				- PagoService.java
				- ConfiguracionService.java
				- impl/
					- PedidoServiceImpl.java
					- CarritoServiceImpl.java
					- PagoServiceImpl.java
					- ConfiguracionServiceImpl.java
			- repository/
				- CarritoRepository.java
				- PedidoRepository.java
				- PagoRepository.java
				- ConfiguracionRepository.java
		- persistence/
			- entity/
				- CarritoEntity.java
				- LineaCarritoEntity.java
				- PedidoEntity.java
				- LineaPedidoEntity.java
				- PagoEntity.java
				- ConfiguracionEntity.java
			- dto/
				- PedidoListadoProjection.java
				- PedidosPorClienteProjection.java
			- repository/
				- impl/
					- CarritoRepositoryImpl.java
					- PedidoRepositoryImpl.java
					- PagoRepositoryImpl.java
					- ConfiguracionRepositoryImpl.java
				- dao/
					- CarritoDao.java
					- PedidoDao.java
					- PagoDao.java
					- ConfiguracionDao.java
					- impl/
						- CarritoDaoImpl.java
						- PedidoDaoImpl.java
						- PagoDaoImpl.java
						- ConfiguracionDaoImpl.java
			- mapper/
				- CarritoEntityMapper.java
				- PedidoEntityMapper.java
				- PagoEntityMapper.java
				- ConfiguracionEntityMapper.java
		- client/
			- dto/
				- CalculoEnvioRequest.java
				- CalculoEnvioResponse.java
				- MotivoResponse.java
			- impl/
				- CalculoEnvioClientImpl.java
			- mapper/
				- CalculoEnvioClientMapper.java
		- messaging/
			- dto/
				- TransferenciaRecibidaMessage.java
				- PedidoEstadoMessage.java
				- FacturaEmitidaMessage.java
			- VentasRabbitConfig.java
			- TransferenciaRecibidaListener.java
			- PedidoEstadoPublisher.java
			- FacturaEmitidaPublisher.java
			- mapper/
				- TransferenciaRecibidaMessageMapper.java
				- PedidoEstadoMessageMapper.java
				- FacturaEmitidaMessageMapper.java

**Reglas:**

- El pedido guarda los precios y el IVA del momento. Base = total / 1,21, redondeada a céntimos; IVA = total − base.
- El pago es único o en dos plazos del 50 %. Con el primero, el pedido pasa a `RECIBIDO` y se emite la factura por todo el importe.
- El primer pago no toca el stock.
- No se envía hasta que está pagado entero.
- Solo se cancela en `PENDIENTE_DE_PAGO`.
- La factura emitida y el albarán no tienen tabla: son campos de `Pedido`. El albarán se genera al pasar el pedido a `ENVIADO`.
- El listado de pedidos marca los `RECIBIDO` que no se pueden fabricar por falta de stock, con `FabricacionModule.hasStockFor`. El detalle muestra los materiales que gasta, con `FabricacionModule.materialesNecesarios`.
- `VentasModule` expone los pagos de las tiendas como `PagoSummary`, para `contabilidad`.
- Sin integración con el transporte, se usan los gastos de envío fijos de `Configuracion`.

### 7. `compras`

Compras al proveedor y al transporte, facturas recibidas y pagos realizados.

**Depende de:** `territorios`, `inventario`, `ventas`

- compras/
	- ComprasModule.java
	- package-info.java
	- dto/
		- package-info.java
		- FacturaRecibidaSummary.java
		- PagoRealizadoSummary.java
	- internal/
		- application/
			- ComprasModuleImpl.java
			- usecase/
				- CompraUseCase.java
				- FacturaRecibidaUseCase.java
				- PagoRealizadoUseCase.java
				- impl/
					- CompraUseCaseImpl.java
					- FacturaRecibidaUseCaseImpl.java
					- PagoRealizadoUseCaseImpl.java
				- dto/
					- CompraProveedorCreateCommand.java
					- CompraTransporteCreateCommand.java
					- CompraResult.java
					- MercanciaReceiveCommand.java
					- EstadoCompraChangeCommand.java
					- PagoRealizadoRegisterCommand.java
					- FacturaRecibidaCreateCommand.java
					- FacturaRecibidaResult.java
			- mapper/
				- CompraUseCaseMapper.java
				- FacturaRecibidaUseCaseMapper.java
				- PagoRealizadoUseCaseMapper.java
			- client/
				- ProveedorClient.java
				- TransporteClient.java
				- BancoClient.java
		- controller/
			- CompraController.java
			- FacturaRecibidaController.java
			- handler/
				- ComprasExceptionHandler.java
			- mapper/
				- CompraMapper.java
				- FacturaRecibidaMapper.java
		- domain/
			- model/
				- Compra.java
				- TipoCompra.java
				- EstadoCompra.java
				- MaterialCompra.java
				- Expedicion.java
				- Bulto.java
				- FacturaRecibida.java
				- PagoRealizado.java
			- service/
				- CompraService.java
				- FacturaRecibidaService.java
				- PagoRealizadoService.java
				- impl/
					- CompraServiceImpl.java
					- FacturaRecibidaServiceImpl.java
					- PagoRealizadoServiceImpl.java
			- repository/
				- CompraRepository.java
				- FacturaRecibidaRepository.java
				- PagoRealizadoRepository.java
		- persistence/
			- entity/
				- CompraEntity.java
				- MaterialCompraEntity.java
				- ExpedicionEntity.java
				- BultoEntity.java
				- FacturaRecibidaEntity.java
				- PagoRealizadoEntity.java
			- dto/
				- FacturaRecibidaPendienteProjection.java
				- MaterialPendienteProjection.java
			- repository/
				- impl/
					- CompraRepositoryImpl.java
					- FacturaRecibidaRepositoryImpl.java
					- PagoRealizadoRepositoryImpl.java
				- dao/
					- CompraDao.java
					- FacturaRecibidaDao.java
					- PagoRealizadoDao.java
					- impl/
						- CompraDaoImpl.java
						- FacturaRecibidaDaoImpl.java
						- PagoRealizadoDaoImpl.java
			- mapper/
				- CompraEntityMapper.java
				- FacturaRecibidaEntityMapper.java
				- PagoRealizadoEntityMapper.java
		- client/
			- dto/
				- MaterialProveedorResponse.java
				- PedidoProveedorRequest.java
				- PedidoProveedorResponse.java
				- PedidoTransporteRequest.java
				- PedidoTransporteResponse.java
				- TransferenciaRequest.java
				- TransferenciaResponse.java
				- MotivoResponse.java
			- impl/
				- ProveedorClientImpl.java
				- TransporteClientImpl.java
				- BancoClientImpl.java
			- mapper/
				- ProveedorClientMapper.java
				- TransporteClientMapper.java
				- BancoClientMapper.java
		- messaging/
			- dto/
				- PedidoEstadoMessage.java
				- FacturaEmitidaMessage.java
			- ComprasRabbitConfig.java
			- CompraEstadoListener.java
			- FacturaRecibidaListener.java
			- mapper/
				- CompraEstadoMessageMapper.java
				- FacturaRecibidaMessageMapper.java

**Reglas:**

- Una compra se identifica por el CIF del vendedor y su número de pedido. No se modifica: solo cambia su estado.
- El transporte de un pedido se contrata una sola vez y solo con el pedido en `PREPARADO`. Si su compra se cancela, no se puede volver a contratar. `pedido_id` es único, también para las compras canceladas.
- Sin integración, el trabajador marca a mano el estado de una compra con `EstadoCompraChangeCommand`. Solo avanza en el orden de `EstadoCompra`, y `CANCELADO` solo desde `PENDIENTE_DE_PAGO`.
- Depende de `territorios` para enviar al transporte el nombre del municipio y de la provincia de origen y de destino, no solo su código.
- El stock sube cuando un trabajador recibe la mercancía, nunca por mensaje.
- La factura llega después del pago. En `PagoRealizado`, `compra_id` es obligatorio y `factura_recibida_id`, opcional.
- Al llegar la factura de una compra, se le asignan sus pagos previos.
- Los pagos se apuntan siempre en la compra.
- `EstadoCompra` no tiene `EN_FABRICACION`: `PENDIENTE_DE_PAGO`, `RECIBIDO`, `PENDIENTE_DEL_SEGUNDO_PAGO`, `PREPARADO`, `ENVIADO`, `ENTREGADO`, `CANCELADO`.
- Las facturas recibidas son del proveedor o del transporte, con `compra_id` obligatorio. Las de otras empresas, como la de la luz, quedan fuera del alcance (ADR-02 de [las decisiones del dominio](../domain/ADR.md)). Sin integración se dan de alta a mano, eligiendo la compra. Una factura que llega por cola se liga a su compra por el CIF del vendedor y el número de pedido; si no hay compra, el mensaje se descarta. Ninguna se borra.
- `ENVIADO` y `ENTREGADO` del transporte cambian también el pedido de la tienda, mediante `VentasModule`.

### 8. `contabilidad`

IVA trimestral y dinero que debería haber en el banco. Solo consulta, sin tablas.

**Depende de:** `ventas`, `compras`

- contabilidad/
	- ContabilidadModule.java
	- package-info.java
	- internal/
		- application/
			- ContabilidadModuleImpl.java
			- usecase/
				- CuentasUseCase.java
				- impl/
					- CuentasUseCaseImpl.java
				- dto/
					- IvaTrimestralResult.java
					- DineroBancoResult.java
			- mapper/
				- IvaTrimestralUseCaseMapper.java
				- DineroBancoUseCaseMapper.java
		- controller/
			- ContabilidadController.java
			- handler/
				- ContabilidadExceptionHandler.java
			- mapper/
				- ContabilidadMapper.java
		- domain/
			- model/
				- IvaTrimestral.java
				- DineroBanco.java
			- service/
				- CuentasService.java
				- impl/
					- CuentasServiceImpl.java

**Reglas:**

- IVA a pagar = IVA de facturas emitidas − IVA de facturas recibidas del trimestre.
- Dinero en el banco = pagos de tiendas − pagos realizados, tengan factura o no.
- No tiene `repository/` ni `persistence/` porque no guarda nada.

## Cardinalidades

Tomadas de los diagramas del enunciado, salvo donde se indica. Se leen «un A tiene N B» y «un B tiene N A».

| Módulo | A | B por cada A | B | A por cada B | Clave y restricción |
|---|---|---|---|---|---|
| `territorios` | Comunidad | `*` | Provincia | `1` | `comunidad_id` |
| `territorios` | Provincia | `*` | Municipio | `1` | `provincia_id` |
| `usuarios` | Municipio | `*` | Cliente | `1` | `municipio_id` |
| `catalogo` | Mueble | `*` | Foto | `1` | `mueble_id` |
| `catalogo` | Categoria | `*` | Mueble | `*` | Tabla `CategoriaMueble` |
| `fabricacion` | Mueble | `1..*` | Despiece | `1` | `mueble_id` |
| `fabricacion` | TipoPieza, Material, Acabado | `*` | Despiece | `1` | Las tres claves son obligatorias |
| `fabricacion` | TipoPieza, Acabado, Mueble | `*` | LineaFabricacion | `0..1` | Solo una clave con valor, según `TipoLinea` (`CHECK`) |
| `fabricacion` | TipoPieza, Material | `*` | PiezaFabricada | `1` | Claves obligatorias |
| `fabricacion` | TipoPieza, Material, Acabado | `*` | PiezaAcabada | `1` | Claves obligatorias |
| `ventas` | Cliente | `0..1` | Carrito | `1` | `cliente_id` único |
| `ventas` | Carrito | `*` | LineaCarrito | `1` | `carrito_id` |
| `ventas` | Mueble | `*` | LineaCarrito, LineaPedido | `1` | `mueble_id` |
| `ventas` | Cliente | `*` | Pedido | `1` | `cliente_id` |
| `ventas` | Pedido | `1..*` | LineaPedido | `1` | `pedido_id` |
| `ventas` | Pedido | `0..2` | Pago | `1` | `pedido_id`; el máximo se valida en el dominio |
| `ventas` | Municipio | `*` | Pedido, Configuracion | `1` | `municipio_id` |
| `compras` | Pedido | `0..1` | Compra | `0..1` | `pedido_id` opcional y único |
| `compras` | Material | `*` | Compra | `*` | Tabla `MaterialCompra`, con cantidad y precio |
| `compras` | Compra | `*` | Expedicion | `1` | `compra_id` |
| `compras` | Expedicion | `1..*` | Bulto | `1` | `expedicion_id` |
| `compras` | Compra | `0..1` | FacturaRecibida | `1` (diagrama: `0..1`) | `compra_id` obligatorio y único, en la factura |
| `compras` | Compra | `0..2` | PagoRealizado | `1` (diagrama: `0..1`) | `compra_id` obligatorio; el máximo se valida en el dominio |
| `compras` | FacturaRecibida | `*` | PagoRealizado | `0..1` | `factura_recibida_id` opcional |

- Comunidad, Provincia y Municipio tienen `id` como clave primaria y su `codigo` del INE como clave única (ADR-24 de [las decisiones del backend](ADR.md)).
- Los mínimos `1..*` se validan en el dominio: la base de datos no los garantiza con una clave foránea.
- `compra_id` es obligatorio en `PagoRealizado` y en `FacturaRecibida` por decisión propia (ADR-02 de [las decisiones del dominio](../domain/ADR.md)); el diagrama lo deja opcional.
- En el diagrama, `PiezaFabricada` y `PiezaAcabada` no se relacionan con Pedido. El `pedidoId`, `Fabricacion` y `LineaFabricada` son añadidos propios (ADR-19 de [las decisiones del backend](ADR.md)).

## Flujos principales

### Pedido de una tienda

1. `ventas` busca los muebles en `catalogo`, calcula el envío y guarda el pedido en `PENDIENTE_DE_PAGO`.
2. Llega el primer pago, por mensaje del banco o apuntado por un trabajador. El pedido pasa a `RECIBIDO` y se emite la factura.
3. El trabajador pulsa «Fabricar»: `ventas` llama a `FabricacionModule.start(pedidoId, lineas)` y el pedido pasa a `EN_FABRICACION`.
4. La planta fabrica, acaba y monta. Con cada pieza fabricada, `fabricacion` llama a `InventarioModule.consume(materialId, 1)`.
5. Al montar el último mueble, `fabricacion` publica `FabricacionTerminada`. `ventas` la procesa en la misma transacción y pasa el pedido a `PREPARADO` o a `PENDIENTE_DEL_SEGUNDO_PAGO`.
6. Con el segundo pago, si faltaba, el pedido pasa a `PREPARADO`.
7. `compras` contrata el transporte. Sus avisos pasan el pedido a `ENVIADO` y `ENTREGADO`.

### Compra de materiales

1. `compras` crea la compra con los materiales de `inventario`.
2. Se paga el primer plazo o el total. El pago queda ligado a la compra.
3. Llega la factura y se le asignan los pagos previos.
4. El trabajador recibe la mercancía con su albarán: la compra pasa a `ENTREGADO` y `compras` llama a `InventarioModule.restock(...)`.

## Integraciones

Las rutas, las colas y sus reglas están en [Integraciones](integrations.md). Además:

- Cancelar una compra llama a la ruta de cancelación de quien vende, que solo la acepta en `PENDIENTE_DE_PAGO`.
- El banco también ofrece `GET /api/cuentas/{iban}/movimientos`. Podría servir para comparar el dinero calculado con el saldo real; no se usa.
