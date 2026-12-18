#!/usr/bin/env bash
# /do-git issue-finish N, en dos pasos alrededor de las viñetas que escribe el subagente.
# Uso: issue_finish.sh <D> <N> cambios
#   Solo lee. Si el issue-finish viene cortado, escribe «reanudar». Si una precondición
#   falla, escribe su mensaje y sale con 3. Si no, escribe «RAMA<TAB><rama>»,
#   «ASUNTO<TAB><primera línea del commit>», los commits de la rama y el --stat de su
#   diff con origin/develop.
# Uso: issue_finish.sh <D> <N> [<viñeta>...]
#   Lleva la rama <slug>-N a develop en un solo commit <feat|fix>(#N): <título>, con
#   1 a 5 viñetas en el cuerpo, sube develop, cierra el issue (tarjeta a Done) y borra
#   la rama en GitHub, el worktree y la rama local, en ese orden. Escribe el mensaje fijo.
#   Reconoce un issue-finish cortado antes o después de subir develop y sigue; entonces
#   las viñetas sobran.
#   Con CERRAR_PROCESOS=si en el entorno, antes de borrar el worktree cierra los procesos
#   que lo tienen abierto (solo los que nombran su ruta; las terminales no se tocan).
set -uo pipefail
source "$(dirname "$0")/comun.sh" "$1"
N="${2:-}"
modo=commit
[ "${3:-}" = cambios ] && modo=cambios
vinetas=()
[ "$modo" = commit ] && vinetas=("${@:3}")
if [ "$modo" = cambios ]; then
  fin() { printf '%s\n' "$*"; exit 3; }
fi

[[ "$N" =~ ^[0-9]+$ ]] || fin "Uso: /do-git issue-finish N"

rama=$(rama_local "$N"); remota=$(rama_remota "$N"); WT=""
[ -n "$rama" ] && WT=$(wt_de_rama "$rama")
nombre=${rama:-$remota}

# Borra la carpeta del worktree si git la ha dejado vacía (estaba abierta en otro programa).
# Solo carpetas <REPO>-wt-* de este proyecto y nunca ficheros. Falla si sigue existiendo.
borrar_carpeta() {
  case "$1" in "$MAIN"-wt-*) ;; *) return 1 ;; esac
  if [ -d "$1" ] && [ -z "$(find "$1" ! -type d -print -quit)" ]; then
    find "$1" -depth -type d -empty -delete 2>/dev/null || true
  fi
  [ ! -e "$1" ]
}

# Procesos que tienen abierto el worktree (listar) o su cierre (cerrar). Ver procesos_wt.ps1
procesos_wt() {
  command -v powershell.exe >/dev/null 2>&1 || return 0
  powershell.exe -NoProfile -File "$(cygpath -w "$S/procesos_wt.ps1" 2>/dev/null || echo "$S/procesos_wt.ps1")" "$(cygpath -w "$1" 2>/dev/null || echo "$1")" "$2" 2>/dev/null | tr -d '\r'
}

# Carpeta del worktree aunque git ya la haya olvidado (borrado fallido)
carpeta() {
  if [ -n "$WT" ]; then echo "$WT"
  elif [ -n "$nombre" ]; then echo "$PADRE/$REPO-wt-$nombre"
  else compgen -G "$PADRE/$REPO-wt-*-$N" | head -1
  fi
}

pre_develop() {   # precondiciones 2 y 3
  local actual sucio
  actual=$(git -C "$D" branch --show-current)
  [ "$EN_MAIN" = si ] && [ "$actual" = develop ] || { [ "$EN_MAIN" = si ] || fin "issue-finish se lanza en la carpeta principal, y estás en un worktree. Vuelve con: /cd $MAIN y relanza /do-git issue-finish $N"; fin "issue-finish se lanza en develop, y aquí la rama es ${actual:-un commit suelto}"; }
  sucio=$(g status --porcelain | cut -c4- | lista)
  [ -z "$sucio" ] || fin "La carpeta principal tiene cambios sin commit: $sucio. En develop no se trabaja: llévalos a un issue o descártalos"
}

pre_worktree() {  # precondición 6
  local sucio
  [ -n "$WT" ] || return 0
  sucio=$(git -C "$WT" -c core.quotepath=false status --porcelain | cut -c4- | lista)
  if [ -n "$sucio" ] || git -C "$WT" rev-parse -q --verify MERGE_HEAD >/dev/null; then
    fin "El worktree tiene cambios sin commit o un update a medias: ${sucio:-merge a medias}. Termínalo allí con /do-git commit o /do-git update"
  fi
}

# Acciones 5 y 6: cerrar el issue y borrar rama en GitHub, worktree y rama local
limpiar() {
  local asunto="$1" c local_
  hacer bash "$S/tablero.sh" "$MAIN" cerrar "$N"
  [ -z "$remota" ] || hacer g push origin --delete "$remota"
  c=$(carpeta)
  no_borrada() {
    fin "develop subido e issue cerrado, pero no se ha podido borrar ../$(basename "$c"): está abierto en otro programa o tiene ficheros nuevos. Ciérralo y vuelve a lanzar /do-git issue-finish $N"
  }
  # Con CERRAR_PROCESOS=si (el usuario lo ha confirmado) se cierran antes los procesos del worktree
  if [ "${CERRAR_PROCESOS:-}" = si ] && [ -n "$c" ] && [ -e "$c" ]; then procesos_wt "$c" cerrar >/dev/null; sleep 2; fi
  if [ -n "$WT" ]; then g worktree remove "$WT" >/dev/null 2>&1 || no_borrada; fi
  if [ -n "$c" ]; then borrar_carpeta "$c" || { sleep 3; borrar_carpeta "$c"; } || no_borrada; fi
  local_=$(rama_local "$N")
  [ -z "$local_" ] || hacer g branch --delete --force "$local_"   # tras un squash git no la ve fusionada
  fin "Issue #$N en develop: $asunto. Issue cerrado y en Done. Rama y worktree borrados"
}

# Acción 4: subir develop; si GitHub lo rechaza, deshacer el commit del issue
subir() {
  local asunto="$1" out
  if ! out=$(g push 2>&1); then
    case "$out" in
      *rejected*)
        if [ "$(g log -1 --format=%s)" = "$asunto" ]; then hacer g reset --keep HEAD~1; fi
        fin "GitHub no ha aceptado develop: ha cambiado mientras tanto. Se ha deshecho el commit; la rama y el worktree siguen ahí. Lanza /do-git update en el worktree y otra vez issue-finish $N" ;;
      *) printf 'Ha fallado: git push\n%s\n' "$out"; exit 1 ;;
    esac
  fi
  limpiar "$asunto"
}

# 1. ¿Viene de un issue-finish cortado?
subido=$(g log --format=%s -E --grep="^(feat|fix)\(#$N\):" origin/develop | head -1)
propios=$(g log --format=%s origin/develop..develop)
cortado=no
if [ -n "$propios" ] && [ "$(printf '%s\n' "$propios" | wc -l)" -eq 1 ] && printf '%s' "$propios" | grep -qE "^(feat|fix)\(#$N\):"; then
  cortado=si
fi
if [ "$modo" = cambios ] && { [ -n "$subido" ] || [ "$cortado" = si ]; }; then
  echo reanudar; exit 0
fi
if [ -n "$subido" ]; then
  pendiente=no
  [ -n "$rama$remota$WT" ] && pendiente=si
  c=$(carpeta); [ -n "$c" ] && [ -e "$c" ] && pendiente=si
  if [ "$pendiente" = no ]; then
    estado=$(issue_datos "$N" 2>/dev/null | cut -f1)
    tarj=$(tarjeta "$N" | cut -d' ' -f3-)
    { [ "$estado" = OPEN ] || [ "$tarj" != Done ]; } && pendiente=si
  fi
  [ "$pendiente" = si ] || fin "El issue #$N no tiene rama ni worktree: no se ha empezado o ya está terminado"
  pre_develop
  hacer g merge --ff-only origin/develop
  limpiar "$subido"
fi
if [ "$cortado" = si ]; then
  pre_develop
  pre_worktree
  subir "$propios"
fi

# 2. Precondiciones
pre_develop
[ -z "$propios" ] || fin "develop tiene commits que no están en GitHub: $(g log --oneline origin/develop..develop | lista). En develop solo hace commits issue-finish"
[ -n "$rama" ] && [ -n "$WT" ] || fin "El issue #$N no tiene rama ni worktree: no se ha empezado o ya está terminado"
pre_worktree
g merge-base --is-ancestor origin/develop "$rama" || fin "La rama $rama no tiene los últimos cambios de develop. Lanza /do-git update en ../$(basename "$WT"), prueba y vuelve a lanzar issue-finish $N"
[ -n "$(g log --oneline origin/develop.."$rama")" ] || fin "La rama $rama no tiene commits: no hay nada que cerrar"

# 3. El commit del issue
datos=$(issue_datos "$N" 2>&1) || { printf 'Ha fallado: gh issue view %s\n%s\n' "$N" "$datos"; exit 1; }
IFS=$'\t' read -r _ _ etiquetas titulo <<< "$datos"
case ",$etiquetas," in *,bug,*) tipo=fix ;; *,refactor,*) tipo=refactor ;; *) tipo=feat ;; esac
asunto="$tipo(#$N): $titulo"
if [ "$modo" = cambios ]; then
  printf 'RAMA\t%s\nASUNTO\t%s\n\nCommits:\n' "$rama" "$asunto"
  g log --no-merges --reverse --format='- %s' origin/develop.."$rama"
  printf '\nFicheros:\n'
  g diff --stat=200 origin/develop..."$rama"
  proc=$(procesos_wt "$WT" listar)
  [ -z "$proc" ] || printf '\nProcesos:\n%s\n' "$proc"
  exit 0
fi
[ "${#vinetas[@]}" -ge 1 ] && [ "${#vinetas[@]}" -le 5 ] || fin "issue-finish necesita de 1 a 5 viñetas para el cuerpo del commit, y tiene ${#vinetas[@]}"
cuerpo=$(for v in "${vinetas[@]}"; do v=$(printf '%s' "$v" | tr '\n' ' ' | sed -E 's/^[[:space:]]*[-*][[:space:]]*//; s/[[:space:]]+$//'); printf -- '- %s\n' "$v"; done)
printf '%s\n' "$cuerpo" | grep -qxE -- '-[[:space:]]*' && fin "issue-finish tiene una viñeta vacía para el cuerpo del commit"

# 4. Acciones
hacer g merge --ff-only origin/develop
hacer g merge --squash "$rama"
if g diff --cached --quiet >/dev/null 2>&1; then
  fin "La rama $rama no tiene commits: no hay nada que cerrar"
fi
hacer g commit -m "$asunto" -m "$cuerpo"
subir "$asunto"
