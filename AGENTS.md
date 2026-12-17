## Wiki del proyecto

- El wiki del proyecto es la carpeta `agents_wiki/`. Recoge qué hace el producto, cómo está construido y por qué. La clave `wiki` de `agents.config.json` nombra la carpeta.
- Carga el skill k-wiki cuando una tarea necesite conocimiento del proyecto, como qué hace la aplicación, su dominio, su arquitectura, sus convenciones o sus decisiones, antes de buscar en el código.
- Carga el skill k-wiki antes de crear, cambiar, mover o borrar un fichero de `agents_wiki/`, porque tiene las reglas y el index check del wiki.
- Antes de crear o cambiar algo de la interfaz (estilos, medidas, componentes, diálogos), relee las reglas de `agents_wiki/frontend/` que le afectan, aunque ya las hayas leído en la sesión. Al acabar, comprueba el diff contra ellas. Si el código de alrededor ya incumple una regla, corrígelo o avisa; no lo copies.
- Sin el skill k-wiki, lee `agents_wiki/index.md` y `agents_wiki/wiki.md`.
- El skill k-wiki y el skill do-wiki de este proyecto son las copias de `.claude/skills/`, adaptadas a un wiki en español. Úsalas en lugar de las del usuario.
