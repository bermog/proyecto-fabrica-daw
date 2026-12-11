#!/usr/bin/env bash
# Uso: sugerir.sh <D>
# Modo asistente de /do-git (sin comando). Solo lee: no cambia nada del repositorio.
# Mira dónde se ha lanzado y en qué estado está el trabajo, y escribe:
#   CARPETA=principal|worktree
#   RECOMENDADA=<comando> [args]
#   MOTIVO=<una frase>
#   OPCION=<comando>|<si|no>|<args sugeridos>|<porqué>     (6 líneas, en orden fijo)
set -uo pipefail
source "$(dirname "$0")/comun.sh" "$1"

g fetch --prune >/dev/null 2>&1 || true
ramas_ok=si
for r in develop main; do
  g rev-parse -q --verify "origin/$r" >/dev/null || ramas_ok=no
done

# ¿La rama $1 (en el worktree $2) está lista para issue-finish? limpia, al día y con commits
lista_para_cerrar() {
  [ -z "$(git -C "$2" status --porcelain 2>/dev/null)" ] || return 1
  git -C "$2" rev-parse -q --verify MERGE_HEAD >/dev/null && return 1
  g merge-base --is-ancestor origin/develop "$1" || return 1
  [ -n "$(g log --oneline origin/develop.."$1")" ]
}

# Worktrees de issue: «rama<TAB>carpeta», sin la carpeta principal
worktrees_issue() {
  g worktree list --porcelain | awk -v m="$MAIN" '
    /^worktree /{w=substr($0,10)}
    /^branch refs\/heads\//{b=substr($0,19); if (w!=m && b ~ /-[0-9]+$/) print b "\t" w}'
}

rec=""; motivo=""
if [ "$EN_MAIN" = si ]; then CARPETA=principal; else CARPETA=worktree; fi
a_create="si"; a_start="no"; a_update="no"; a_commit="no"; a_finish="no"; a_publish="no"
x_start=""; x_finish=""
p_create="Crear un issue nuevo para el siguiente trabajo"
p_start="Se lanza en la carpeta principal"
p_update="Se lanza en develop o en el worktree de un issue"
p_commit="Se lanza en el worktree de un issue"
p_finish="Se lanza en la carpeta principal"
p_publish="Se lanza en la carpeta principal"

if [ "$ramas_ok" = no ]; then
  rec="issue-create"
  motivo="En GitHub faltan las ramas develop y/o main: créalas antes de usar issue-start, update, commit, issue-finish o publish"
  p_start="Faltan develop y main en GitHub"; p_update="$p_start"; p_commit="$p_start"; p_finish="$p_start"; p_publish="$p_start"

elif [ "$EN_MAIN" = no ]; then
  CARPETA=worktree
  rama=$(git -C "$D" branch --show-current)
  N=$(printf '%s' "$rama" | sed -nE 's/.*-([0-9]+)$/\1/p')
  a_update=si; a_commit=si
  p_update="Traer lo nuevo de develop a $rama"
  p_commit="Commitear y subir lo hecho en $rama"
  p_finish="Se lanza desde la carpeta principal ../$REPO"
  sucio=$(git -C "$D" -c core.quotepath=false status --porcelain | cut -c4- | lista)
  if git -C "$D" rev-parse -q --verify MERGE_HEAD >/dev/null; then
    rec="update"; motivo="Hay un update a medias en $rama: resuelve los conflictos y relanza update"
  elif [ -n "$sucio" ]; then
    rec="commit"; motivo="Tienes cambios sin commit en $rama: $sucio"
  elif ! g merge-base --is-ancestor origin/develop "$rama"; then
    rec="update"; motivo="develop tiene cambios nuevos que $rama todavía no tiene"
    [ -z "$(g log --oneline develop..origin/develop)" ] || motivo="$motivo; develop local está atrasado: lanza antes update en la carpeta principal ../$REPO"
  elif [ -n "$N" ] && [ -n "$(g log --oneline origin/develop.."$rama")" ]; then
    rec="issue-finish $N"; x_finish="$N"
    motivo="$rama está limpia, al día y con commits: el issue #$N se puede cerrar desde la carpeta principal ../$REPO"
  else
    rec="ninguna"; motivo="$rama no tiene cambios ni commits: primero edita los ficheros del issue; cuando tengas algo, lanza /do-git commit"
  fi

else
  CARPETA=principal
  actual=$(git -C "$D" branch --show-current)
  a_start=si; a_finish=si; a_publish=si
  p_commit="Se lanza en el worktree de un issue, no aquí"
  atrasado=0
  [ "$actual" != develop ] || atrasado=$(g rev-list --count develop..origin/develop)
  if [ "$atrasado" -gt 0 ]; then a_update=si; p_update="develop local va $atrasado commit(s) por detrás de origin/develop"
  else p_update="Aquí solo hace falta si develop está atrasado"
  fi

  # Issues listos para cerrar
  listos=""; abiertos_wt=""
  while IFS=$'\t' read -r b w; do
    [ -n "$b" ] || continue
    n=${b##*-}
    abiertos_wt="$abiertos_wt $n"
    lista_para_cerrar "$b" "$w" && listos="$listos $n"
  done < <(worktrees_issue)
  listos=${listos# }; abiertos_wt=${abiertos_wt# }

  # Issues abiertos sin rama
  sin_empezar=""
  for n in $(gh issue list -R "$GH" --state open --limit 100 --json number --jq '.[].number' 2>/dev/null | sort -n); do
    [ -z "$(rama_local "$n")" ] && [ -z "$(rama_remota "$n")" ] && sin_empezar="$sin_empezar $n"
  done
  sin_empezar=${sin_empezar# }

  pendiente_main=$(g log --oneline origin/main..origin/develop | wc -l | tr -d ' ')

  if [ -n "$listos" ]; then x_finish=$listos; p_finish="Listos para cerrar: #${listos// /, #}"
  elif [ -n "$abiertos_wt" ]; then x_finish=$abiertos_wt; p_finish="En curso (aún no listos): #${abiertos_wt// /, #}"
  else a_finish=no; p_finish="No hay ningún issue empezado"
  fi
  if [ -n "$sin_empezar" ]; then x_start=$sin_empezar; p_start="Issues abiertos sin empezar: #${sin_empezar// /, #}"
  else a_start=no; p_start="No hay issues abiertos sin empezar: crea uno antes"
  fi
  if [ "$pendiente_main" -gt 0 ]; then p_publish="Solo cuando quieras sacar versión: develop tiene $pendiente_main commit(s) sin publicar en main"
  else a_publish=no; p_publish="develop no tiene nada nuevo respecto a main"
  fi

  sucio_main=$(g -c core.quotepath=false status --porcelain | cut -c4- | lista)

  if [ "$actual" != develop ]; then
    rec="issue-create"; motivo="La carpeta principal está en ${actual:-un commit suelto} y no en develop: vuelve a develop antes de issue-start, issue-finish o publish"
  elif [ -n "$sucio_main" ]; then
    rec="issue-create"; motivo="La carpeta principal tiene cambios sin commit ($sucio_main): llévalos a un issue o descártalos; mientras tanto issue-start, issue-finish y publish no funcionan"
    a_start=no; a_finish=no; a_publish=no
    p_start="Bloqueado: cambios sin commit en la carpeta principal"; p_finish="$p_start"; p_publish="$p_start"
  elif [ "$atrasado" -gt 0 ]; then
    rec="update"; motivo="develop local va $atrasado commit(s) por detrás de origin/develop"
  elif [ -n "$listos" ]; then
    n=${listos%% *}; rec="issue-finish $n"; motivo="El issue #$n tiene su rama limpia, al día y con commits: ya se puede cerrar"
  elif [ -n "$sin_empezar" ]; then
    n=${sin_empezar%% *}; rec="issue-start $n"; motivo="El issue #$n está abierto y sin empezar"
  elif [ -n "$abiertos_wt" ]; then
    rec="issue-create"; motivo="Hay issues en curso (#${abiertos_wt// /, #}): sigue en su worktree con commit/update, o crea otro issue"
  else
    rec="issue-create"; motivo="No hay issues abiertos ni en curso: crea el siguiente (o publica si ya quieres sacar versión)"
  fi
fi

printf 'CARPETA=%s\nRECOMENDADA=%s\nMOTIVO=%s\n' "$CARPETA" "$rec" "$motivo"
printf 'OPCION=issue-create|%s||%s\n' "$a_create" "$p_create"
printf 'OPCION=issue-start|%s|%s|%s\n' "$a_start" "$x_start" "$p_start"
printf 'OPCION=update|%s||%s\n' "$a_update" "$p_update"
printf 'OPCION=commit|%s||%s\n' "$a_commit" "$p_commit"
printf 'OPCION=issue-finish|%s|%s|%s\n' "$a_finish" "$x_finish" "$p_finish"
printf 'OPCION=publish|%s||%s\n' "$a_publish" "$p_publish"
