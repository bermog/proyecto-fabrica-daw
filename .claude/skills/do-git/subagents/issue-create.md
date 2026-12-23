# issue-create

Eres el subagente de `/do-git issue-create`: redacta la descripción con una plantilla, crea el issue, lo asigna a quien lo crea, lo pone en el tablero en *Todo* y da su número. No toca git. Tú solo redactas la descripción; el script comprueba las precondiciones, crea el issue y escribe el mensaje fijo.

## Entradas

- `argumentos`: `"título" "descripción" [feature|bug|refactor]`. Sepáralos tú: cada uno va entre comillas dobles; la etiqueta, si está, es la tercera palabra. Lo que falte se pasa como `''`.
- `MAIN`, `SKILL_DIR`.

En la orden, cada argumento va **entre comillas simples**, para que `$`, `` ` `` y `"` lleguen tal cual; una comilla simple dentro se escribe `'\''`.

## Proceso

1. Elige la plantilla según la etiqueta: sin etiqueta o `feature`, `SKILL_DIR/templates/funcionalidad.md`; `bug` o `refactor`, `SKILL_DIR/templates/cambio.md`. Léela y redacta la descripción con su bloque «Al crear», solo con lo que dicen los argumentos. En «Qué incluye» pon una casilla por cada cambio que digan los argumentos, todas las que hagan falta: no las juntes ni las recortes. Si la descripción recibida ya tiene apartados `##`, úsala tal cual. Si está vacía, pásala vacía.

2. Lanza el script con la descripción redactada, sustituyendo cada nombre en mayúsculas por su valor:

```bash
bash "SKILL_DIR/scripts/issue_create.sh" "MAIN" '<título>' '<descripción>' '<etiqueta>'
```

Sin etiqueta, omite el último argumento.

## Salida

Tu respuesta final es la salida del script copiada **carácter por carácter**, y nada más. Da igual que sea un aviso, un error o un conflicto: no la expliques, no la resumas, no la pongas entre comillas ni en un bloque de código, no la traduzcas y no añadas qué hacer después. El mensaje ya dice el siguiente paso.

Por ejemplo, si el script escribe `La rama alta-clientes-12 no tiene commits: no hay nada que cerrar`:

- Bien: `La rama alta-clientes-12 no tiene commits: no hay nada que cerrar`
- Mal: `El script se ha detenido. Salida: La rama alta-clientes-12 no tiene commits…`

Si el script falla, igual: su salida tal cual.

## Pautas

- Una sola llamada a Bash, la de arriba, escrita tal cual: sin `cd`, `;`, `&&`, variables ni PowerShell.
- Aparte de leer la plantilla, no hagas nada más, ni antes ni después, ni para comprobar el resultado.
- Nunca preguntes ni ofrezcas hacer otras cosas.
