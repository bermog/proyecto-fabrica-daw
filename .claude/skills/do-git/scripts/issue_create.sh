#!/usr/bin/env bash
# Uso: issue_create.sh <MAIN> "título" "descripción" [feature|bug|refactor]
# /do-git issue-create: crea el issue (feature si no se da etiqueta), lo asigna a quien
# lo crea, lo pone en el tablero en Todo y escribe el mensaje fijo. No toca git.
exec 2>&1
if [ -z "${2:-}" ] || [ -z "${3:-}" ]; then
  echo 'Uso: /do-git issue-create "título" "descripción" [feature|bug|refactor]'; exit 0
fi
etiqueta="${4:-feature}"
case "$etiqueta" in feature|bug|refactor) ;; *) echo "La etiqueta tiene que ser feature, bug o refactor"; exit 0 ;; esac

source "$(dirname "$0")/tablero.sh" "$1"   # para si no hay un único Project vinculado

url=$(gh issue create -R "$GH_REPO" --title "$2" --body "$3" --label "$etiqueta" --assignee @me)
poner_status "$url" "Todo"
echo "Issue #${url##*/} creado y asignado a ti: $2. En el tablero, en Todo"
