#!/usr/bin/env bash
# /do-git-flow commit, en dos pasos alrededor de los commits que hace el subagente.
# Uso: commit.sh <D> inicio
#   Comprueba las precondiciones; si una falla, escribe su mensaje y sale con 3.
#   Si no, escribe una línea por fichero cambiado:
#     subir<TAB><fichero>   se agrupa en los commits
#     fuera<TAB><fichero>   no se sube nunca y no se abre (secretos, planes, revisiones)
# Uso: commit.sh <D> fin
#   Sube la rama sin forzar y escribe la respuesta: los commits de la rama que no están
#   en origin/develop (uno por línea) y el aviso de los ficheros que se han dejado fuera.
set -uo pipefail
paso="${2:-}"
source "$(dirname "$0")/comun.sh" "$1"
WT="$D"
w() { git -C "$WT" -c core.quotepath=false "$@"; }

# Ficheros cambiados, uno por línea: «<excluido si|no><TAB><fichero>»
cambiados() {
  w status --porcelain -z -uall |
  while IFS= read -r -d '' e; do
    st=${e:0:2}; f=${e:3}
    case "$st" in R*|C*) IFS= read -r -d '' _ ;; esac      # el nombre anterior de un renombrado
    if excluido "$f"; then printf 'si\t%s\n' "$f"; else printf 'no\t%s\n' "$f"; fi
  done
}

rama=$(w branch --show-current)
case "$paso" in
  inicio)
    parar() { printf '%s\n' "$*"; exit 3; }
    [[ "$rama" =~ -[0-9]+$ ]] || parar "commit se lanza en el worktree del issue. En develop no se hace commit: lo hace issue-finish"
    w rev-parse -q --verify MERGE_HEAD >/dev/null && parar "Hay un update a medias. Termina el conflicto y vuelve a lanzar /do-git-flow update"
    [ -n "$(w status --porcelain)" ] || parar "No hay cambios que commitear"
    cambiados | sed 's/^si\t/fuera\t/; s/^no\t/subir\t/' ;;
  fin)
    if w rev-parse -q --verify '@{upstream}' >/dev/null 2>&1; then hacer w push
    else hacer w push --set-upstream origin "$rama"; fi
    w log --oneline --no-merges --reverse origin/develop..HEAD
    cambiados | sed -n 's/^si\t\(.*\)/\1 no se ha subido: añádelo al .gitignore/p' ;;
  *) echo "Uso: commit.sh <D> inicio|fin"; exit 1 ;;
esac
exit 0
