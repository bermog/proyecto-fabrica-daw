#!/usr/bin/env bash
# Uso: contexto.sh <D> [--sin-ramas]
# Escribe MAIN, REPO, GH, D y EN_MAIN (si/no) del repositorio de D.
# Sin --sin-ramas, hace además `fetch --prune` y exige origin/develop y origin/main.
set -euo pipefail

D=$(git -C "$1" rev-parse --show-toplevel)
MAIN=$(git -C "$D" worktree list --porcelain | sed -n '1s/^worktree //p')
REPO=$(basename "$MAIN")
GH=$(git -C "$MAIN" remote get-url origin | sed -E 's#^(https://github\.com/|git@github\.com:)##; s#\.git$##')

if [ "${2:-}" != "--sin-ramas" ]; then
  git -C "$MAIN" fetch --prune
  for rama in develop main; do
    if ! git -C "$MAIN" rev-parse -q --verify "origin/$rama" >/dev/null; then
      echo "En GitHub tienen que existir las ramas develop y main" >&2
      exit 2
    fi
  done
fi

# git escribe C:/..., Windows C:\...: se compara sin distinguir mayúsculas
if [ "$(printf '%s' "$D" | tr 'A-Z' 'a-z')" = "$(printf '%s' "$MAIN" | tr 'A-Z' 'a-z')" ]; then EN_MAIN=si; else EN_MAIN=no; fi

printf 'D=%s\nMAIN=%s\nREPO=%s\nGH=%s\nEN_MAIN=%s\n' "$D" "$MAIN" "$REPO" "$GH" "$EN_MAIN"
