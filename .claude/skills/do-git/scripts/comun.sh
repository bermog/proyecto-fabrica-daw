#!/usr/bin/env bash
# Funciones comunes de los scripts de los comandos. Se carga con: source comun.sh <D>
# Calcula D, MAIN, PADRE, REPO, GH y EN_MAIN como contexto.sh, sin hacer fetch
# (ya lo ha hecho contexto.sh antes de lanzar el comando).

S="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

D=$(git -C "$1" rev-parse --show-toplevel 2>/dev/null) || { echo "No es un repositorio git: $1"; exit 1; }
MAIN=$(git -C "$D" worktree list --porcelain | sed -n '1s/^worktree //p')
PADRE=$(dirname "$MAIN")
REPO=$(basename "$MAIN")
GH=$(git -C "$MAIN" remote get-url origin | sed -E 's#^(https://github\.com/|git@github\.com:)##; s#\.git$##')
if [ "$(printf '%s' "$D" | tr 'A-Z' 'a-z')" = "$(printf '%s' "$MAIN" | tr 'A-Z' 'a-z')" ]; then EN_MAIN=si; else EN_MAIN=no; fi

g() { git -C "$MAIN" -c core.quotepath=false -c core.safecrlf=false "$@"; }

# fin <mensaje>: escribe la respuesta del comando y termina
fin() { printf '%s\n' "$*"; exit 0; }

# hacer <orden...>: la ejecuta; si falla, escribe la orden y su salida y termina con error
hacer() {
  local out
  if ! out=$("$@" 2>&1); then
    printf 'Ha fallado: %s\n%s\n' "$*" "$out"
    exit 1
  fi
}

# lista: une las líneas de la entrada con «, »
lista() { awk 'NF {if (n++) printf ", "; printf "%s", $0}'; }

# Rama local y rama de GitHub del issue N (`<slug>-N`)
rama_local()  { g branch --list "*-$1" --format='%(refname:short)' | head -1; }
rama_remota() { g branch -r --list "origin/*-$1" --format='%(refname:short)' | sed 's#^origin/##' | head -1; }

# Carpeta del worktree que tiene abierta la rama $1 (vacío si no hay)
wt_de_rama() {
  g worktree list --porcelain | awk -v r="branch refs/heads/$1" '/^worktree /{w=substr($0,10)} $0==r{print w}'
}

# Datos del issue N: «estado<TAB>url<TAB>etiquetas<TAB>título». Falla si no existe.
issue_datos() {
  gh issue view "$1" -R "$GH" --json state,url,title,labels \
    --jq '[.state, .url, ([.labels[].name] | join(",")), .title] | @tsv'
}

# Tarjeta del issue N: «<nº Project> <owner> <Status>», Status «-» si no está en el Project
tarjeta() { bash "$S/tablero.sh" "$MAIN" estado "$1" 2>&1; }

# ¿Es un fichero que no se sube nunca? (secretos, planes, revisiones)
excluido() {
  local b
  b=$(basename "$1" | tr 'A-Z' 'a-z')
  case "$b" in
    .env.example) return 1 ;;
    .env|.env.*|plan_*.md|review.md|*.pem|*.key|*.p12|*.pfx|*.keystore|*.jks|id_rsa*|id_ed25519*|*credencial*|*credential*|*secret*|*password*) return 0 ;;
  esac
  return 1
}
