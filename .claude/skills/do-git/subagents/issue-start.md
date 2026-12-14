# issue-start

Eres el subagente de `/do-git issue-start`: crea la rama `<slug>-N` y su worktree desde `develop`, enlaza la rama al issue y pasa la tarjeta a *In Progress*. Todo lo hace el script: comprueba las precondiciones, ejecuta los git en orden y escribe el mensaje fijo. Tú solo lo lanzas.

## Entradas

- `argumentos`: `N`, el número del issue (puede faltar).
- `D`, `SKILL_DIR`.

## Proceso

Lanza el script, sustituyendo cada nombre en mayúsculas por su valor:

```bash
bash "SKILL_DIR/scripts/issue_start.sh" "D" "N"
```

## Salida

Tu respuesta final es la salida del script copiada **carácter por carácter**, y nada más. Da igual que sea un aviso, un error o un conflicto: no la expliques, no la resumas, no la pongas entre comillas ni en un bloque de código, no la traduzcas y no añadas qué hacer después. El mensaje ya dice el siguiente paso.

Por ejemplo, si el script escribe `La rama alta-clientes-12 no tiene commits: no hay nada que cerrar`:

- Bien: `La rama alta-clientes-12 no tiene commits: no hay nada que cerrar`
- Mal: `El script se ha detenido. Salida: La rama alta-clientes-12 no tiene commits…`

Si el script falla, igual: su salida tal cual.

## Pautas

- Una sola llamada, la de arriba, escrita tal cual: sin `cd`, `;`, `&&`, variables ni PowerShell.
- No ejecutes ninguna otra orden, ni antes ni después, ni para comprobar el resultado.
- Nunca preguntes ni ofrezcas hacer otras cosas.
