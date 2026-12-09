#!/usr/bin/env bash
# Tarjeta del issue en el Project del repositorio (campo Status: Todo, In Progress, Done).
# Uso: tablero.sh <MAIN> estado N    escribe «<nº Project> <OWNER> <Status>» («-» si no está)
#      tablero.sh <MAIN> en-curso N  pasa la tarjeta a In Progress
#      tablero.sh <MAIN> cerrar N    cierra el issue (si sigue abierto) y pasa la tarjeta a Done
# También se carga con «source tablero.sh <MAIN>» para usar poner_status (issue_create.sh).
set -euo pipefail

MAIN="$1"

# owner/repo de GitHub, sacado de origin (https://github.com/o/r.git o git@github.com:o/r.git)
GH_REPO=$(git -C "$MAIN" remote get-url origin | sed -E 's#^(https://github\.com/|git@github\.com:)##; s#\.git$##')
OWNER=${GH_REPO%%/*}

# Número del único Project abierto vinculado al repositorio
P=$(gh repo view "$GH_REPO" --json projectsV2 --jq '.projectsV2.Nodes[] | select(.closed==false) | .number')
if [ -z "$P" ]; then
  echo "El repositorio no tiene un Project vinculado: créalo como en Crear el tablero" >&2
  exit 2
fi
if [ "$(printf '%s\n' "$P" | wc -l)" -ne 1 ]; then
  echo "El repositorio tiene varios Projects vinculados: tiene que tener uno" >&2
  exit 2
fi

# poner_status <url-issue> <Todo|In Progress|Done>: añade la tarjeta si no está y le pone el Status
poner_status() {
  local url="$1" opcion="$2" item proyecto campo valor
  item=$(gh project item-add "$P" --owner "$OWNER" --url "$url" --format json --jq .id)
  proyecto=$(gh project view "$P" --owner "$OWNER" --format json --jq .id)
  campo=$(gh project field-list "$P" --owner "$OWNER" --format json --jq '.fields[] | select(.name=="Status") | .id')
  valor=$(gh project field-list "$P" --owner "$OWNER" --format json --jq ".fields[] | select(.name==\"Status\") | .options[] | select(.name==\"$opcion\") | .id")
  if [ -z "$campo" ] || [ -z "$valor" ]; then
    echo "El Project no tiene el campo Status con la opción $opcion" >&2
    exit 2
  fi
  gh project item-edit --id "$item" --project-id "$proyecto" --field-id "$campo" --single-select-option-id "$valor" > /dev/null
}

[ "${BASH_SOURCE[0]}" = "$0" ] || return 0

N="$3"
case "$2" in
  estado)
    url=$(gh issue view "$N" -R "$GH_REPO" --json url --jq .url)
    status=$(gh project item-list "$P" --owner "$OWNER" --limit 1000 --format json \
      --jq ".items[] | select(.content.url==\"$url\") | .status")
    echo "$P $OWNER ${status:--}" ;;
  en-curso)
    url=$(gh issue view "$N" -R "$GH_REPO" --json url --jq .url)
    poner_status "$url" "In Progress" ;;
  cerrar)
    datos=$(gh issue view "$N" -R "$GH_REPO" --json url,state --jq '.url + " " + .state')
    url=${datos% *}
    [ "${datos##* }" != OPEN ] || gh issue close "$N" -R "$GH_REPO" > /dev/null
    poner_status "$url" "Done" ;;
  *) echo "Uso: tablero.sh <MAIN> estado|en-curso|cerrar N" >&2; exit 2 ;;
esac
