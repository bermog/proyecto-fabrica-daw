---
description: Las carpetas, los nombres de fichero reservados y el formato de cada fichero de este wiki. Leer cuando lees o escribes el wiki sin el skill k-wiki.
---

# Cómo funciona este wiki

Este wiki recoge cómo es Fábrica Hermanos García ahora, y por qué. Su fuente es el código: si una página contradice el código, el código tiene razón y se corrige la página.

## Carpetas

- `domain/`: qué hace la aplicación y para quién, sin código. 1 página por cada concepto del dominio, 1 página por cada proceso que cruza conceptos, `users.md` para los roles y `glossary.md` para las palabras del dominio.
- `backend/`: el contenido técnico del backend Spring Boot: cómo está construido y cómo se trabaja en él.
- `frontend/`: el contenido técnico del frontend Angular: cómo está construido y cómo se trabaja en él.
- `common/`: el contenido técnico que comparten todas las partes.

## Ficheros

- `index.md`: la entrada, solo en la raíz. Un resumen del proyecto y después cada página, 1 línea cada una: `- [Título](ruta) — description`. De un topic, solo su `TOPIC.md`. Los encabezados son `## Dominio`, `## Común` y el nombre de cada parte.
- `wiki.md`: esta página, solo en la raíz.
- `glossary.md`: las palabras con un significado propio del proyecto en su carpeta, 1 término por línea, en orden alfabético. El código usa estos términos, no sinónimos.
- `ADR.md`: las decisiones de su carpeta, numeradas `ADR-01`, `ADR-02` y siguientes, sin reutilizar ningún número. Cada entrada tiene Contexto, Decisión, Alternativas descartadas y Consecuencias.
- `TOPIC.md`: la entrada de un topic, un tema repartido en varios ficheros en su propia carpeta. Lista cada fichero del topic. Desde fuera del topic, los enlaces van solo a `TOPIC.md`.
- Cualquier otro fichero: una página sobre 1 tema, con un nombre en minúsculas y palabras unidas por guiones, por ejemplo `invoice-numbering.md`.

## Formato

- Las páginas se escriben en español. Los términos técnicos quedan en inglés, y los nombres del código, como los escribe el código.
- Cada página salvo `index.md` empieza con un frontmatter que solo tiene `description`: lo que contiene la página, y después `Leer cuando <tarea>.` Es la misma frase que la línea de la página en `index.md`.
- Después del frontmatter va el título, un encabezado `# `.
- Una ruta de enlace con `/` al principio empieza en la raíz del repositorio, una ruta sin ella empieza en la carpeta del fichero, y una ruta con esquema es una URL.
- Cuando se crea, mueve, renombra o borra una página, o cambia su título o su description, `index.md` cambia en la misma edición.
- Las páginas recogen solo el estado actual: sin historial de cambios y sin trabajo futuro. El trabajo futuro va en un plan en `agents_plans/`.
