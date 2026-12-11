#!/usr/bin/env bash
# Uso: update.sh <D>
# /do-git update, según dónde se lance:
#   carpeta principal en develop: pone develop al día con origin/develop (solo fast-forward).
#   worktree de un issue: fusiona el develop local, ya al día, en la rama del issue.
# Si hay un merge a medias de un conflicto anterior, lo termina si no quedan marcas.
# Escribe el mensaje fijo.
set -uo pipefail
source "$(dirname "$0")/comun.sh" "$1"
WT="$D"
w() { git -C "$WT" -c core.quotepath=false -c core.safecrlf=false "$@"; }

# Termina el merge a medias. Manda cómo están los ficheros en la carpeta: el que
# existe se queda como está y el que se ha borrado se borra. Si a alguno le quedan
# marcas, no toca nada y para.
terminar_merge() {
  local ficheros f n n1 n2 con_marcas=""
  # Ficheros del merge, añadidos o no, más los que siguen sin fusionar
  # (un binario que se ha quedado igual que en la rama no sale en el primero)
  ficheros=$( { w diff --name-only HEAD; w diff --name-only --diff-filter=U; } | sort -u )

  # Líneas «=======» de más respecto a las dos versiones: separador que no se ha quitado.
  # Un título subrayado en Markdown ya está en alguna de las dos y no cuenta.
  separadores() { grep -c -E '^=======[[:space:]]*$' || true; }
  version() { w cat-file blob "$1:$2" 2>/dev/null || true; }

  while IFS= read -r f; do
    [ -n "$f" ] && [ -f "$WT/$f" ] || continue
    grep -q -I '' "$WT/$f" || continue                    # binario: no tiene marcas
    if grep -q -E '^(<<<<<<<|>>>>>>>)([[:space:]]|$)' "$WT/$f"; then
      con_marcas+="$f"$'\n'; continue
    fi
    n=$(separadores < "$WT/$f")
    n1=$(version HEAD "$f" | separadores)
    n2=$(version MERGE_HEAD "$f" | separadores)
    if [ "$n" -gt "$n1" ] && [ "$n" -gt "$n2" ]; then con_marcas+="$f"$'\n'; fi
  done <<< "$ficheros"

  [ -z "$con_marcas" ] || fin "Siguen las marcas de conflicto en: $(printf '%s' "$con_marcas" | lista). Quítalas y vuelve a lanzar /do-git update"

  while IFS= read -r f; do
    [ -n "$f" ] || continue
    if [ -e "$WT/$f" ]; then hacer w add -- ":(literal)$f"
    else hacer w rm -q --cached --ignore-unmatch -- ":(literal)$f"; fi
  done <<< "$ficheros"
  hacer w commit --no-edit
  hacer w push
  fin "Rama $rama al día con develop:"$'\n'"$(w log --oneline --no-merges HEAD^1..HEAD^2)"
}

rama=$(w branch --show-current)

if [ "$EN_MAIN" = si ] && [ "$rama" = develop ]; then
  hacer w fetch --prune
  entran=$(w log --oneline --no-merges HEAD..origin/develop)
  [ -n "$entran" ] || fin "develop ya tiene todo origin/develop"
  hacer w merge --ff-only origin/develop
  fin "develop al día con origin/develop:"$'\n'"$entran"
fi

[ "$EN_MAIN" = no ] && [[ "$rama" =~ -[0-9]+$ ]] || { wts=$(g worktree list --porcelain | awk -v m="$MAIN" '/^worktree /{w=substr($0,10)} /^branch refs\/heads\/.*-[0-9]+$/{if (w!=m) print "/cd " w}' | lista); fin "update se lanza en develop (carpeta principal) o en el worktree del issue.${wts:+ Worktrees: $wts}"; }

w rev-parse -q --verify MERGE_HEAD >/dev/null && terminar_merge

sucio=$(w status --porcelain | cut -c4- | lista)
[ -z "$sucio" ] || fin "Hay cambios sin commit: $sucio. Haz /do-git commit y vuelve a lanzar update"

hacer w fetch --prune
[ -z "$(w log --oneline develop..origin/develop)" ] || fin "develop local no está al día. Lanza /do-git update en la carpeta principal ($MAIN) y vuelve aquí"

entran=$(w log --oneline --no-merges HEAD..develop)
[ -n "$entran" ] || fin "La rama $rama ya tenía todo develop"

if ! out=$(w merge --no-edit develop 2>&1); then
  conflicto=$(w diff --name-only --diff-filter=U)
  [ -n "$conflicto" ] || { printf 'Ha fallado: git merge --no-edit develop\n%s\n' "$out"; exit 1; }
  printf 'Conflicto al traer develop a la rama %s.\nFicheros en conflicto:\n' "$rama"
  printf '%s\n' "$conflicto" | sed 's/^/  /'
  printf 'Resuélvelos en el worktree: deja cada fichero como tiene que quedar y quita las marcas <<<<<<< ======= >>>>>>>.\n'
  printf 'Después vuelve a lanzar /do-git update: él termina el merge.\n'
  exit 0
fi
hacer w push

fin "Rama $rama al día con develop:"$'\n'"$entran"
