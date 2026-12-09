#!/usr/bin/env bash
# Uso: publish.sh <D>
# /do-git-flow publish: lleva main a develop en GitHub (fast-forward) y deja main local igual.
# Publica lo que hay en GitHub: la rama y el estado local dan igual. Escribe el mensaje fijo.
# Precondiciones: en GitHub, main no tiene commits fuera de develop; develop tiene algo que publicar.
set -uo pipefail
source "$(dirname "$0")/comun.sh" "$1"

if ! g merge-base --is-ancestor origin/main origin/develop; then
  fin "main tiene commits que no están en develop: $(g log --oneline origin/develop..origin/main | lista). En main no se trabaja; no se publica hasta resolverlo"
fi
entran=$(g log --oneline --reverse origin/main..origin/develop)
[ -n "$entran" ] || fin "main ya está igual que develop: no hay nada que publicar"

if ! out=$(g push origin origin/develop:refs/heads/main 2>&1); then
  case "$out" in
    *rejected*) fin "GitHub no ha aceptado main: ha cambiado mientras tanto. Vuelve a lanzar /do-git-flow publish" ;;
    *) printf 'Ha fallado: git push origin origin/develop:refs/heads/main\n%s\n' "$out"; exit 1 ;;
  esac
fi
hash=$(g rev-parse --short origin/develop)
if ! out=$(g fetch origin main:main 2>&1); then
  fin "Publicado en GitHub, pero main local no se ha podido actualizar: $out"
fi

printf 'Publicado: main = develop (%s). Entran:\n%s\nDespliégalo en el servidor con ./devops-cloud.sh deploy main\n' "$hash" "$entran"
