#!/usr/bin/env bash
# Uso: issue_start.sh <D> <N>
# /do-git issue-start N: crea la rama <slug>-N y su worktree ../<repo>-wt-<slug>-N
# desde develop, sube la rama enlazada al issue y pasa la tarjeta a In Progress.
# Escribe el mensaje fijo.
# Precondiciones (en orden): número dado; carpeta principal en develop; sin cambios sin
# commit; develop sin commits propios; no hay rama ni worktree del issue (o viene de un
# issue-start cortado); issue abierto; etiqueta feature, bug o refactor; issue en el Project.
set -uo pipefail
source "$(dirname "$0")/comun.sh" "$1"
N="${2:-}"

# Slug: minúsculas, sin tildes, sin artículos ni preposiciones, con guiones, máx. 30 por palabra
slug() {
  local t="$1" par w s=""
  for par in Á:a À:a Ä:a Â:a á:a à:a ä:a â:a É:e È:e Ë:e Ê:e é:e è:e ë:e ê:e \
             Í:i Ì:i Ï:i Î:i í:i ì:i ï:i î:i Ó:o Ò:o Ö:o Ô:o ó:o ò:o ö:o ô:o \
             Ú:u Ù:u Ü:u Û:u ú:u ù:u ü:u û:u Ñ:n ñ:n Ç:c ç:c; do
    t=${t//"${par%%:*}"/"${par#*:}"}
  done
  t=$(printf '%s' "$t" | LC_ALL=C tr 'A-Z' 'a-z' | LC_ALL=C sed 's/[^a-z0-9]/ /g')
  for w in $t; do
    case " el la los las un una a al de del en con por para y o " in *" $w "*) continue ;; esac
    if [ -z "$s" ]; then s=${w:0:30}
    elif [ $(( ${#s} + 1 + ${#w} )) -le 30 ]; then s="$s-$w"
    else break
    fi
  done
  printf '%s' "$s"
}

# 1-4
[[ "$N" =~ ^[0-9]+$ ]] || fin "Uso: /do-git issue-start N"
actual=$(git -C "$D" branch --show-current)
[ "$EN_MAIN" = si ] && [ "$actual" = develop ] || { [ "$EN_MAIN" = si ] || fin "issue-start se lanza en la carpeta principal, y estás en un worktree. Vuelve con: /cd $MAIN y relanza /do-git issue-start $N"; fin "issue-start se lanza en develop, y aquí la rama es ${actual:-un commit suelto}"; }
sucio=$(g status --porcelain | cut -c4- | lista)
[ -z "$sucio" ] || fin "La carpeta principal tiene cambios sin commit: $sucio. En develop no se trabaja: llévalos a un issue o descártalos"
propios=$(g log --oneline origin/develop..develop | lista)
[ -z "$propios" ] || fin "develop tiene commits que no están en GitHub: $propios. En develop solo hace commits issue-finish"

# 5. Rama y worktree del issue
rama=$(rama_local "$N"); remota=$(rama_remota "$N"); WT=""; estado=""
[ -n "$rama" ] && WT=$(wt_de_rama "$rama")
cortado=no
if [ -n "$rama" ] && [ -n "$WT" ]; then
  estado=$(tarjeta "$N" | cut -d' ' -f3-)
  if [ -n "$remota" ] && [ "$estado" = "In Progress" ]; then
    fin "El issue #$N ya tiene la rama $rama en ../$(basename "$WT"): trabaja allí"
  fi
  cortado=si
elif [ -n "$rama" ]; then
  fin "El issue #$N ya tiene la rama $rama, pero no su worktree aquí"
elif [ -n "$remota" ]; then
  fin "El issue #$N ya tiene la rama $remota en GitHub, pero no su worktree aquí"
fi

# 6-8
datos=$(issue_datos "$N" 2>/dev/null) || fin "El issue #$N no existe o está cerrado"
IFS=$'\t' read -r e_issue url etiquetas titulo <<< "$datos"
[ "$e_issue" = OPEN ] || fin "El issue #$N no existe o está cerrado"
case ",$etiquetas," in *,feature,*|*,bug,*|*,refactor,*) ;; *)
  fin "El issue #$N no tiene etiqueta feature, bug ni refactor: gh issue edit $N --add-label feature y vuelve a lanzar issue-start" ;;
esac
t=$(tarjeta "$N") || fin "$t"
[ -n "$estado" ] || estado=$(printf '%s' "$t" | cut -d' ' -f3-)
if [ "$estado" = "-" ]; then
  fin "El issue #$N no está en el Project: gh project item-add $(printf '%s' "$t" | cut -d' ' -f1) --owner $(printf '%s' "$t" | cut -d' ' -f2) --url $url y vuelve a lanzar issue-start"
fi

# Acciones
if [ "$cortado" = no ]; then
  s=$(slug "$titulo")
  [ -n "$s" ] || fin "El título del issue #$N no deja nombre para la rama: cámbialo y vuelve a lanzar issue-start"
  rama="$s-$N"
  WT="$PADRE/$REPO-wt-$rama"
fi
hacer g merge --ff-only origin/develop
[ "$cortado" = si ] || hacer g worktree add -b "$rama" "$WT" develop
if [ -z "$remota" ]; then
  # gh crea la rama en GitHub enlazada al issue (apartado Development). Va antes del
  # push porque GitHub no enlaza una rama que ya existe.
  hacer gh issue develop "$N" -R "$GH" --name "$rama" --base develop
  hacer git -C "$WT" push --set-upstream origin "$rama"
fi
[ "$estado" = "In Progress" ] || hacer bash "$S/tablero.sh" "$MAIN" en-curso "$N"

fin "Issue #$N: $titulo. Rama $rama creada desde develop. Worktree en ../$(basename "$WT")"
