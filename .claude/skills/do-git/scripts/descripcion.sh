#!/usr/bin/env bash
# Uso: descripcion.sh <descripción actual> <resumen>
# Escribe la descripción nueva del issue: el resumen y, plegada debajo, la original.
# Si la actual ya trae la original plegada, conserva esa y solo cambia el resumen.
set -euo pipefail
marca='<summary>Descripción original</summary>'
actual=$(tr -d '\r' < "$1")
if printf '%s\n' "$actual" | grep -qxF "$marca"; then
  original=$(printf '%s\n' "$actual" | awk -v m="$marca" 'f{l[++n]=$0} $0==m{f=1}
    END{while(n && l[n]!="</details>")n--; for(i=1;i<n;i++)print l[i]}')
  original=${original#$'\n'}
else
  original=$actual
fi
tr -d '\r' < "$2"
[ -z "$original" ] || printf '\n<details>\n%s\n\n%s\n\n</details>\n' "$marca" "$original"
