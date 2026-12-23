---
name: do-consultar-logongas
description: Resuelve una duda concreta de lo que se está haciendo mirando cómo lo hace Lorenzo en sus apuntes de logongas.es, con un índice propio para ir directo a la página. Usar cuando se pida mirar, consultar o revisar logongas, la web o los apuntes de Lorenzo o del profesor («mira en logongas cómo lo hace», «¿hay alguna regla de esto en los apuntes?»), sobre estilos, BEM, tokens, layouts, Angular, diálogos, estructura de carpetas, Git, Docker, despliegue, skills y agentes o el enunciado de la fábrica.
argument-hint: "<duda concreta>"
---

# do-consultar-logongas

Buscas en los apuntes de Lorenzo la respuesta a una duda del trabajo en curso, leyendo solo la página que hace falta.

## Índice

| Fichero | Qué contiene |
|---|---|
| `assets/` | `indice.md`: las páginas de los apuntes y las dudas que resuelve cada una. Se lee en el paso 2 y se corrige en el paso 5. |

## Formato de entrada

```text
$ARGUMENTS
```

La duda, en texto libre. Si dice «esto» o está vacía, sácala del fichero o del tema en curso.

## Outline

1. **Concreta** la duda en una frase, con lo que se está haciendo: «¿el radio de un botón va en un token de sistema o en uno de diseño?», no «tokens».
2. **Elige** la página en `assets/indice.md`. **LIMIT**: 2 páginas elegidas del índice por consulta.
3. **Lee** esa página con WebFetch (o con el agente `web-fetch`, si no tienes WebFetch). Pide la respuesta a la duda, el código literal, el título de la sección y, si la página no habla de eso, que lo diga y dé los enlaces a otras páginas de los apuntes que sí. Así recibes la respuesta y no la página entera.
4. **Localiza** la página nueva, solo si no estaba ahí: sigue el enlace que haya salido en el paso 3 o, si no hay, lee la portada del módulo, que lista todas sus páginas. Repite el paso 3 una vez con la que toque.
5. **Corrige** el índice, solo si has pasado por el paso 4, porque es señal de que la web ha cambiado o de que faltaba algo:
   - Compara la portada del módulo con su tabla y cambia las filas que no coincidan: páginas movidas, nuevas o quitadas. Pon la fecha de hoy en las que cambies. No abras las demás páginas para comprobarlas.
   - En el worktree de un issue, edita el fichero y dilo. En la carpeta principal **MUST NOT** editarlo, para no dejar cambios en `develop`: di qué filas hay que corregir y cómo.
6. **Responde** con el formato de «Resultado esperado» y para.

- **STOP**: no se sabe cuál es la duda. Pregunta.
- **STOP**: tras el paso 4 sigue sin aparecer. Di que no lo encuentras y dónde has mirado. **MUST NOT** completar la respuesta con lo que supones que diría.
- **ERROR**: la web no responde. Dilo y no respondas de memoria.

## Resultado esperado

Corto y en este orden:

- **Cómo lo hace Lorenzo**: la regla en una frase y su código, si lo hay, con el enlace a la sección.
- **Cómo lo hace el proyecto**: igual o distinto, con `fichero:línea`.
- **Qué haría aquí**: tu recomendación para este caso.

## Quick Guidelines

- Si la respuesta estaba donde decía el índice, **MUST NOT** revisarlo, aunque la fecha de «Comprobado» sea antigua. Sin revisiones periódicas ni en cada uso: gastan muchos tokens.
- **CRITICAL**: una dirección que no existe responde 200, con el texto «Este tema no existe todavía». No es una página vacía: se ha movido o la dirección está mal.
- **MUST NOT** usar direcciones con `do=` ni el buscador de la web, porque su `robots.txt` no lo permite, ni recorrer la web entera.
- No pongas código ni datos del proyecto en la petición: basta con la duda.
- Separa lo que dicen los apuntes de lo que deduces tú.
- Si el wiki del proyecto (skill `k-wiki`) dice otra cosa, enseña las dos y di que hay que elegir: puede ser una decisión tomada a propósito.
