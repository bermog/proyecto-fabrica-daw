---
name: do-git
description: Flujo git por issues de GitHub con ramas `develop` y `main` y un Project como tablero. Usar cuando se pida crear un issue, empezar o terminar un issue, actualizar la rama con develop, hacer commit o publicar a main, y para todo git que cambie el repositorio. Las consultas (`git worktree list`, `git branch -a`) se pueden hacer a mano.
argument-hint: [issue-create|issue-start|update|commit|issue-finish|publish] [argumentos]
allowed-tools: Agent, Read, Edit, AskUserQuestion, EnterWorktree, ExitWorktree, Bash(git -C:*), Bash(gh issue view:*), Bash(gh issue list:*), Bash(bash *do-git/scripts/*)
---

# do-git

Eres el enrutador del flujo git por issues: lees el comando, lanzas el subagente que lo ejecuta y devuelves su respuesta tal cual. No ejecutas git tú. Solo preguntas en el **modo asistente** (sin comando), donde recomiendas qué toca según el estado del proyecto y lanzas lo que se elija, al confirmar el mensaje de `issue-finish` y al resolver los conflictos de `update`.

## Índice

| Fichero | Qué contiene |
|---|---|
| `subagents/issue-create.md` | Crea el issue y lo pone en *Todo*. Se lanza en la fase 2 con `issue-create`. |
| `subagents/issue-start.md` | Crea rama y worktree del issue. Se lanza en la fase 2 con `issue-start`. |
| `subagents/update.md` | Pone al día `develop` o lo trae a la rama del issue. Se lanza en la fase 2 con `update`. |
| `subagents/commit.md` | Commits por intención y push de la rama. Se lanza en la fase 2 con `commit`. |
| `subagents/issue-finish.md` | Propone el mensaje del squash en `develop`, con un cuerpo de 1 a 5 viñetas sacadas del diff. El commit, el cierre del issue y la limpieza se lanzan tras la confirmación de la fase 2. Se lanza en la fase 2 con `issue-finish`. |
| `subagents/publish.md` | Pasa `develop` a `main`. Se lanza en la fase 2 con `publish`. |
| `scripts/issue_create.sh`, `issue_start.sh`, `update.sh`, `commit.sh`, `issue_finish.sh`, `publish.sh` | Uno por comando: comprueban, hacen los git y escriben el mensaje fijo. Los lanzan los subagentes. |
| `scripts/sugerir.sh` | Solo lectura: mira la carpeta y el estado (cambios, ramas, issues, develop/main) y recomienda comando. Se usa en la fase 0. |
| `scripts/contexto.sh` | Calcula `D`, `MAIN`, `REPO`, `GH`, `EN_MAIN` y hace la comprobación previa. Se usa en la fase 1. |
| `scripts/comun.sh`, `tablero.sh` | Funciones comunes y tarjeta del Project. Los usan los scripts de los comandos. |

## Formato de entrada

```text
$ARGUMENTS
```

- **Comando** (primera palabra): `issue-create`, `issue-start`, `update`, `commit`, `issue-finish` o `publish`. Si falta (o es `ayuda`), **modo asistente** (fase 0). Si no está en la lista, **STOP**.
- **Argumentos** (el resto, texto literal): los interpreta el subagente.

| Comando | Argumentos | Se lanza en | Qué hace | Modelo |
|---|---|---|---|---|
| `issue-create` | `"título" "descripción" [feature\|bug\|refactor]` | Principal o worktree | Crea el issue (`feature` por defecto), lo asigna a quien lo crea, lo pone en *Todo* y da su número | principal |
| `issue-start` | `N` | Principal | Crea rama y worktree del issue `N` desde `develop`, enlaza la rama al issue y pasa la tarjeta a *In Progress* | principal |
| `update` | — | Principal (en `develop`) o worktree del issue | En la principal, avanza `develop` hasta `origin/develop` (solo fast-forward). En el worktree, pone al día `develop` si hace falta y lo fusiona en la rama; los conflictos se resuelven uno a uno con el usuario | principal |
| `commit` | — | Worktree del issue | Un commit por cada cosa hecha, agrupando por intención, y push | principal |
| `issue-finish` | `N` | Principal | Squash en `develop` con 1 a 5 viñetas de los cambios más significativos, tras confirmar el mensaje, push, cierra el issue y borra rama y worktree | principal |
| `publish` | — | Principal | Pasa `develop` a `main` | principal |

Ejemplos: `issue-create "Alta de clientes" "Formulario de alta con nombre, NIF y email."`, `issue-start 12`, `update`, `commit`, `issue-finish 12`, `publish`.

## Outline

0. Sin comando: modo asistente con `scripts/sugerir.sh`; se elige comando y argumentos.
1. Calcular el contexto con `scripts/contexto.sh`.
2. Lanzar el subagente del comando (con `issue-finish`, confirmar el mensaje y lanzar el commit; con un `CONFLICTO` de `update`, resolverlo con el usuario).
3. Devolver su respuesta y parar.

- **STOP**: el comando no está en la tabla. Responde `Comandos: issue-create, issue-start, update, commit, issue-finish, publish (o /do-git sin nada para que te recomiende)` y para.
- **ERROR**: `contexto.sh` o `sugerir.sh` falla. Muestra su mensaje tal cual y para; no se ha tocado nada.

## 0. Modo asistente (sin comando)

1. Lanza `bash "<SKILL_DIR>/scripts/sugerir.sh" "<directorio actual>"`. Solo lee. Escribe `CARPETA` (`principal`/`worktree`), `RECOMENDADA` (comando y args), `MOTIVO` y seis líneas `OPCION=<comando>|<si/no aplica aquí>|<args sugeridos>|<porqué>`.
   Si `RECOMENDADA=ninguna`, no hay ningún comando que lanzar todavía: muestra solo el `MOTIVO`, sin lista ni menú, y **STOP**.
2. Muestra al usuario, en este formato:

   ```text
   Estás en la carpeta <principal|worktree>. Te recomiendo: /do-git <RECOMENDADA>
   <MOTIVO>

   ✅ issue-create  — <porqué>
   ✅ issue-start   — <porqué>
   —  update        — <porqué>
   ...                (las 6, ✅ si aplica aquí, — si no)
   ```

3. **MUST** llamar a la herramienta `AskUserQuestion` para que las opciones sean seleccionables; escribirlas en texto no basta y **MUST NOT** terminar el turno sin esa llamada (si la herramienta está diferida, cárgala antes con `ToolSearch` `select:AskUserQuestion`). Una pregunta, máx. 4 opciones: primero la recomendada con «(Recomendada)» en la etiqueta, luego las demás que aplican aquí; si sobran, las de menos sentido quedan para «Other». En cada opción, la descripción es su porqué.
4. Completa los argumentos que falten:
   - `issue-create`, en dos pasos (en un menú no se puede a la vez elegir y escribir):
     1. **Texto libre, sin menú**: si aún no los ha dicho, escribe solo `Escribe el título del issue y, en la línea siguiente, su descripción.` y termina el turno. Cuando responda, la primera línea es el título y el resto la descripción; sigue en este paso.
     2. **Menú del tipo**: `AskUserQuestion` con tres opciones, `feature`, `bug` y `refactor`; pon primero, con «(Recomendada)», la que encaje con el texto (un fallo o error → `bug`; un cambio interno sin alterar el comportamiento, como renombrar o reorganizar → `refactor`; si no, `feature`).
     Luego lanza `issue-create "<título>" "<descripción>" <tipo>`. **MUST NOT** pedir el título ni la descripción por «Other» ni mezclarlos con el tipo en una misma pregunta.
   - `issue-start` / `issue-finish`: con un solo número sugerido, úsalo; con varios, pregunta cuál.
5. Si lo elegido es `issue-finish`, `issue-start` o `publish` y estás en un worktree, primero vuelve a la carpeta principal como dice «Cambio de carpeta» (`ExitWorktree` y, si no basta, `EnterWorktree` a `MAIN`) y sigue. Con `commit` desde la carpeta principal, igual: di en qué worktree lanzarlo y **STOP**. `update` sí se lanza desde la carpeta principal.
6. Si aplica, sigue con las fases 1-3 con ese comando y argumentos, como si se hubiera escrito.

## 1. Calcular el contexto

```bash
bash "<SKILL_DIR>/scripts/contexto.sh" "<directorio actual>"                 # todos los comandos menos issue-create
bash "<SKILL_DIR>/scripts/contexto.sh" "<directorio actual>" --sin-ramas     # issue-create
```

Escribe `D` (raíz del worktree desde el que se lanzó), `MAIN` (carpeta principal, siempre en `develop`), `REPO`, `GH` (`owner/repo`) y `EN_MAIN` (`si`/`no`). Sin `--sin-ramas` hace `fetch --prune` y exige `origin/develop` y `origin/main`.

## 2. Lanzar el subagente

Lanza un `Agent` con `subagent_type: general-purpose` y el `model` de la tabla (sin `model` si pone «principal»). **MUST NOT** lanzarlo como `fork`. Prompt:

```text
Lee <SKILL_DIR>/subagents/<comando>.md y ejecútalo.
Entradas:
- argumentos: <resto de $ARGUMENTS, literal>
- D: <D>
- MAIN: <MAIN>
- REPO: <REPO>
- GH: <GH>
- EN_MAIN: <EN_MAIN>
- SKILL_DIR: <carpeta de esta skill>
```

Tu respuesta al usuario es **exactamente** el texto del subagente: nada antes ni después, sin resumirlo, comentarlo ni traducirlo. **STOP**: no lances otro comando ni compruebes nada. Únicas excepciones: el cambio de carpeta tras `issue-start`, la confirmación del mensaje de `issue-finish` y los conflictos de `update`.

### Confirmación de issue-finish

Si la respuesta del subagente de `issue-finish` empieza por la línea `PROPUESTA`, aún no se ha tocado nada: el resto es el mensaje del commit propuesto (la primera línea y, tras una línea en blanco, de 1 a 5 viñetas).

1. Enseña solo `Mensaje del commit en develop:` y, debajo, el mensaje en un bloque `text`, sin la línea `PROPUESTA` ni lo que venga tras la línea `PROCESOS`.
2. Si la propuesta trae una sección `PROCESOS`, enseña también `Programas que tienen abierto el worktree:` con una línea por proceso (nombre y pid). Los `CERRABLE` se cerrarán al borrar el worktree si el usuario confirma; los `TERMINAL` no se tocan: avisa de que debe cerrarlos él, porque impiden borrar la carpeta.
3. **MUST** llamar a `AskUserQuestion` (si está diferida, cárgala antes con `ToolSearch` `select:AskUserQuestion`) con las opciones `Confirmar (Recomendada)`, que hace el commit con este mensaje, y `Cancelar`, que no toca nada. Si hay procesos `CERRABLE`, la primera pasa a `Confirmar y cerrar los programas (Recomendada)` y se añade `Confirmar sin cerrarlos`. Por «Other» el usuario puede pedir cambios.
4. Según la respuesta:
   - **Confirmar**: lanza el script con cada viñeta, sin el guion, como un argumento entre comillas dobles, en una sola llamada. Con `Confirmar y cerrar los programas`, antepón `CERRAR_PROCESOS=si`; solo se cierran los que nombran la ruta del worktree, nunca los de otras carpetas ni la terminal de la sesión:

     ```bash
     bash "<SKILL_DIR>/scripts/issue_finish.sh" "<D>" "<N>" "<viñeta 1>" "<viñeta 2>" ...
     CERRAR_PROCESOS=si bash "<SKILL_DIR>/scripts/issue_finish.sh" "<D>" "<N>" "<viñeta 1>" ...
     ```

     Tu respuesta al usuario es **exactamente** su salida, como la de un subagente, y **STOP**.
   - **Cambios por «Other»**: aplícalos a las viñetas, nunca más de 5, sin tocar la primera línea, que sale del issue. Vuelve al paso 1 con el mensaje nuevo.
   - **Cancelar**: responde solo `issue-finish cancelado: no se ha tocado nada` y **STOP**.

### Conflictos de update

Si la respuesta del subagente de `update` empieza por la línea `CONFLICTO`, el merge está a medias en `D` y las líneas siguientes son los ficheros en conflicto. Se resuelven uno a uno con el usuario y no se escribe nada hasta decidirlos todos.

1. Para cada fichero, en orden: léelo en `D` y, por cada bloque entre `<<<<<<<` y `>>>>>>>`, enseña `**Conflicto i de n · <fichero>**`, qué trae la rama, qué trae develop y por qué chocan. Puedes consultar con `git -C <D> log` o `git -C <D> grep`.
2. Propón una resolución con estos criterios:
   - Se conserva lo que añade cada lado.
   - Si los 2 añaden un elemento con el mismo número (un ADR, una migración), develop conserva el suyo, porque ya está publicado, y el de la rama pasa al siguiente. Las referencias se cambian en la rama, pero no en los planes de `agents_plans/`, que son históricos.
   - Lo que la rama ha quitado (una dependencia, un fichero) desaparece también de lo que trae develop.
   - Si un valor medido (un tamaño, un recuento) es distinto en cada lado, no vale ninguno de los 2: propón medirlo después del merge.
3. **MUST** llamar a `AskUserQuestion` con la propuesta como `(Recomendada)` y 1 a 3 alternativas. La pregunta nombra el fichero y el conflicto, porque el usuario puede ver solo el diálogo. Si por «Other» pide ver los cambios, enseña el texto que quedaría y un `diff` por cada lado (`-` uno, `+` otro, diciendo cuál es cuál), y vuelve a preguntar.
4. Con todo decidido, aplica las resoluciones con `Edit` sin dejar marcas, y luego las mediciones acordadas (por ejemplo `ng build`), poniendo el valor real.
5. **MUST** llamar a `AskUserQuestion` con un resumen de lo aplicado y 2 opciones: `Terminar el merge (Recomendada)`, que vuelve a lanzar la fase 2 con `update` (el script hace el commit y el push), y `Abortar el merge`, que lanza `git -C <D> merge --abort` y responde solo `update cancelado: la rama está como antes del merge`. Por «Other» el usuario puede pedir cambios: vuelve al paso 3 con ese conflicto.
6. Tu respuesta final es la del subagente que termina el merge, tal cual, y **STOP**.

### Cambio de carpeta

La sesión de Claude Code se mueve al worktree del issue para trabajar en él. `EnterWorktree` y `ExitWorktree` pueden estar diferidas: cárgalas antes con `ToolSearch` `select:EnterWorktree,ExitWorktree`.

- **Tras `issue-start`**: si el mensaje del subagente acaba en `Worktree en ../<carpeta>` o dice `ya tiene la rama … en ../<carpeta>: trabaja allí`, llama a `EnterWorktree` con `path: <carpeta padre de MAIN>/<carpeta>` (ruta absoluta). Después del mensaje del subagente, añade solo la línea `Sesión movida a ../<carpeta>: ya puedes trabajar aquí.` Si `EnterWorktree` falla, añade en su lugar `Para trabajar en el issue: /cd <ruta absoluta del worktree>`.
- **Antes de `issue-finish`, `issue-start` o `publish` lanzados desde un worktree** (`EN_MAIN=no`): llama a `ExitWorktree` con `action: "keep"` (nunca `remove`: el worktree lo borra `issue-finish`). Si responde que no hay sesión de worktree (se entró con `/cd` o la sesión se abrió en el worktree), llama a `EnterWorktree` con `path: <MAIN>` (la carpeta principal también es un worktree de `git worktree list`). Si cualquiera de las dos funciona, recalcula el contexto en la carpeta principal y sigue con el comando. Si las dos fallan, responde solo `Vuelve a la carpeta principal con: /cd <MAIN> y relanza /do-git <comando> <args>` y **STOP**.

## 3. Requisitos y permisos

Para usar la skill en un proyecto, copia esta carpeta a `<repo>/.claude/skills/do-git/`. El repositorio necesita:

- `origin` en GitHub y `gh` autenticado con el scope `project` (`gh auth refresh -s project`).
- Ramas `develop` y `main` en `origin`.
- Etiquetas `feature`, `bug` y `refactor`.
- Un único Project vinculado al repositorio, con el campo `Status` (*Todo*, *In Progress*, *Done*).
- `.gitignore` con lo que no se sube nunca: `.env*`, `plan_*.md`, `review.md` y cualquier secreto.

Los scripts se lanzan sin pedir permiso gracias a `allowed-tools`. Si un subagente pide permiso igualmente, añade las mismas reglas a `<repo>/.claude/settings.json`:

```json
{
  "permissions": {
    "allow": [
      "Bash(git -C:*)", "Bash(gh issue view:*)", "Bash(gh issue list:*)", "Bash(bash *do-git/scripts/*)"
    ]
  }
}
```

OpenCode no lee `allowed-tools`: la equivalente es la clave `permission` de `opencode.json`.

## Quick Guidelines

- Una operación por invocación; nunca encadenes comandos. Solo se pregunta en el modo asistente, para confirmar el mensaje de `issue-finish` y para resolver los conflictos de `update`; en lo demás, con comando, nunca.
- Fuera de `/do-git`, ningún git que cambie el repositorio; las consultas se pueden escribir a mano.
- Se continúa relanzando el mismo comando: reconoce el estado a medias y sigue.
- La respuesta final es solo el mensaje del subagente, tal cual.
- Todo comando, en una sola llamada: sin `cd`, `;`, `&&`, variables ni PowerShell.
