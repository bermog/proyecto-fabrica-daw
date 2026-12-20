---
description: Cómo autentica el backend con JWT y con la API key de una Tienda, dónde viven las clases de seguridad, cómo declara cada endpoint su permiso con PreAuthorize, y las URLs públicas. Leer cuando añades un endpoint, cambias quién puede llamarlo o cambias el login o la API key.
---

# Seguridad del backend

Las clases del módulo `usuarios` están en [Monolito modular](modular-monolith.md#2-usuarios), y las decisiones de esta página son ADR-08 y ADR-20 de [las decisiones del backend](ADR.md). Los roles están en [Usuarios](../domain/users.md).

Esta página es el diseño. [backend/pom.xml](/backend/pom.xml) no tiene Spring Security y el código no tiene clases de seguridad, así que el backend no autentica ninguna petición.

## Dónde vive

- `SecurityConfig`, `JwtFilter`, `JwtService` y `ApiKeyFilter` están en `usuarios.internal.security`. Ningún otro módulo tiene un paquete `security`, porque `SecurityConfig` necesita los usuarios y `shared` no puede depender de un módulo.
- `SecurityConfig` activa `@EnableMethodSecurity` y lista solo las URLs públicas, entre ellas el catálogo y las fotos. Cualquier otra URL necesita un usuario autenticado.

## Permisos

- Cada endpoint tiene `@PreAuthorize`, en el método o en su clase. Un endpoint público usa `permitAll()`, así que se declara en `SecurityConfig` y también en el método.
- `SecurityArchitectureTest` exige `@PreAuthorize` en cada endpoint. No comprueba que el rol sea el adecuado. El backend no tiene ese test, según [Tests](testing.md#tipos-de-test).
- `GlobalExceptionHandler` responde 500 a cualquier `Exception` que no reconoce, según [Arquitectura](architecture.md#errores). Una `AccessDeniedException` de `@PreAuthorize` acaba así en 500 con `INTERNAL_ERROR` si ningún handler la trata antes. Los `code` `UNAUTHORIZED` (401) y `FORBIDDEN` (403) quedan como convención para cuando el handler de seguridad las trate.
- El panel es solo para el rol Trabajador. Una Tienda solo opera sobre su carrito, sus pedidos y sus datos: lo comprueba el use case, por ejemplo cuando devuelve una factura.

## JWT

- Una Tienda y un Trabajador entran con email y contraseña y reciben un JWT.
- El primer Trabajador es `admin` con contraseña `admin`, cifrada con BCrypt.
- Cambiar la contraseña exige la contraseña actual.

## API key

- Un Trabajador genera la clave de una Tienda. Una clave nueva invalida la anterior. Solo se guarda su hash, y la clave se muestra una vez.
- `ApiKeyFilter` solo actúa en `POST /api/pedidos` y `POST /api/pedidos/{numero}/cancelacion`, y solo estas rutas aceptan la clave, en la cabecera `X-API-Key`. Sin una clave válida, responde `401` sin cuerpo.
- La tienda web y el panel crean y cancelan pedidos en sus propias rutas con JWT, bajo /api/tienda/pedidos y /api/panel/pedidos. Así ninguna ruta pasa por los 2 filtros.
