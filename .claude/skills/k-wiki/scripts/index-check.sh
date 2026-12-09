#!/bin/sh
# The index check of the agents wiki. What each output line means and how to fix it: write.md#index-check
# of the k-wiki skill. Run it from the project root. It reads files only.
# Output: 1 line "<file>: <problem>" for each problem, nothing if the wiki passes.
# Exit code: 0 after the check, also with problems. 2 if the wiki folder does not exist.
LC_ALL=C; export LC_ALL
s=$(cd "$(dirname "$0")" && pwd) || exit 2
w=$(sh "$s/config.sh" wiki) || exit 2
[ -d "$w" ] || { printf '%s\n' "$w: no wiki folder"; exit 2; }
out() { printf '%s\n' "$1: $2"; }
title() { sh "$s/headings.sh" "$1" | sed -n 's/^# //p' | head -1; }
# The outermost folder above the file that has a TOPIC.md, or nothing. A top-level folder is never
# a topic, so the walk stops below it.
topic() {
  t=; u=$(dirname "$1"); [ "${1##*/}" = TOPIC.md ] && u=$(dirname "$u")
  while [ "$u" != "$w" ] && [ "$(dirname "$u")" != "$w" ] && [ "$u" != . ] && [ "$u" != / ]; do
    [ -f "$u/TOPIC.md" ] && t=$u; u=$(dirname "$u")
  done
  printf '%s' "$t"
}
dirs() { find "$w" -mindepth 1 -name '.*' -prune -o "$@" -print | sort; }

# Files of the wiki root, and the root-only names in subfolders.
ni=; ix=
if [ -f "$w/index.md" ]; then ix=$(tr -d '\r' < "$w/index.md"); else ni=1; out "$w/index.md" "no file"; fi
[ -f "$w/wiki.md" ] || out "$w/wiki.md" "no file"
find "$w" -mindepth 1 -maxdepth 1 ! -name '.*' ! -type d -print | sort | while IFS= read -r f; do
  case ${f##*/} in index.md|wiki.md) ;; *) out "$f" "file at the wiki root" ;; esac
done
dirs -type f \( -name index.md -o -name wiki.md \) | while IFS= read -r f; do
  [ "$f" = "$w/${f##*/}" ] || out "$f" "${f##*/} in a subfolder"
done

# Each folder below a top-level folder is a topic or is inside a topic.
dirs -type d | while IFS= read -r d; do
  case ${d#"$w"/} in */*) ;; *) continue ;; esac
  u=$d; ok=
  while [ "$(dirname "$u")" != "$w" ]; do [ -f "$u/TOPIC.md" ] && ok=1; u=$(dirname "$u"); done
  [ -n "$ok" ] || out "$d" "folder outside a topic"
done

# Pages: name, frontmatter, title, and the index line.
sh "$s/frontmatter.sh" --pages | while IFS= read -r f; do
  n=${f##*/}
  case $n in
    wiki.md|glossary.md|ADR.md|TOPIC.md) ;;
    *) printf '%s\n' "$n" | grep -Eqx '[a-z0-9]+(-[a-z0-9]+)*\.md' || out "$f" "name not lowercase words with hyphens" ;;
  esac
  fm=$(sh "$s/frontmatter.sh" --raw "$f") || { out "$f" "frontmatter not closed"; continue; }
  if [ -z "$fm" ]; then out "$f" "no frontmatter"; continue; fi
  k=$(printf '%s\n' "$fm" | awk '
    /^[[:space:]]*$/ || /^#/ { next }
    /^[^[:space:]-][^:]*:/ { k = $0; sub(/[[:space:]]*:.*/, "", k)
      if (k != "description") print "key other than description: " k
      else if ($0 ~ /^description:[[:space:]]*[>|]/ && !m) { print "description not on 1 line"; m = 1 }
      next }
    k == "description" && !m { print "description not on 1 line"; m = 1 }')
  [ -z "$k" ] || printf '%s\n' "$k" | while IFS= read -r l; do out "$f" "$l"; done
  case $k in *'description not on 1 line'*) continue ;; esac
  d=$(printf '%s\n' "$fm" | sed -n 's/^description:[[:space:]]*//p' | head -1 | sed 's/[[:space:]]*$//')
  if [ -z "$d" ]; then out "$f" "no description"; continue; fi
  case $d in
    \[*|\{*|\'*|\"*|\**|\&*|\!*|%*|@*|\`*|*': '*|*' #'*) out "$f" "description not plain YAML"; continue ;;
  esac
  case $d in *?'. Leer cuando '?*.) ;; *) out "$f" "description does not end with Leer cuando <tarea>." ;; esac
  tp=$(topic "$f")
  if [ "$n" = TOPIC.md ]; then
    if [ -n "$tp" ]; then out "$f" "TOPIC.md in a subfolder of a topic"; continue; fi
    case ${f#"$w"/} in
      */*/*) ;;
      */*) out "$f" "TOPIC.md in a top-level folder"; continue ;;
      *) continue ;;
    esac
  fi
  r=$(printf '%s' "${f#"$w"/}" | sed 's/ /%20/g')
  if [ -n "$tp" ]; then
    if [ -z "$ni" ] && printf '%s\n' "$ix" | grep -e '^- \[' -e '^\* \[' | grep -qF -e "]($r)" -e "](/$r)"; then
      out "$f" "topic file in index"
    fi
    continue
  fi
  t=$(title "$f")
  if [ -z "$t" ]; then out "$f" "no title"; continue; fi
  case $t in *'['*|*']'*) out "$f" "title with [ or ]"; continue ;; esac
  [ -n "$ni" ] || printf '%s\n' "$ix" | grep -qxF -e "- [$t]($r) — $d" || out "$f" "index out of date"
done

[ -n "$ni" ] && exit 0

# index.md: no frontmatter, a title, a project summary before the first list line (a fill-in
# comment is not a summary), and 1 valid line for each page.
printf '%s\n' "$ix" | awk '
  NR == 1 && /^---[[:space:]]*$/ { print "frontmatter in index.md" }
  /^#+[[:space:]]/ && !h { h = 1; if ($0 !~ /^# /) print "first heading is not a # title"; next }
  c || /<!--/ { s = $0; o = ""
    if (c) { i = index(s, "-->"); if (!i) next; s = substr(s, i + 3); c = 0 }
    while ((i = index(s, "<!--")) > 0) {
      o = o substr(s, 1, i - 1); s = substr(s, i + 4); j = index(s, "-->")
      if (!j) { c = 1; s = ""; break }
      s = substr(s, j + 3) }
    $0 = o s; sub(/^[[:space:]]+/, "") }
  /^## / { done = 1 }
  /^[-*] \[/ { lst = 1 }
  h && !done && !lst && !/^[[:space:]]*$/ && !/^[-*] \[/ && !/^#/ { sum = 1 }
  END { if (!h) print "no title"; else if (!sum) print "no project summary" }' | while IFS= read -r l; do
  out "$w/index.md" "$l"
done
h=
printf '%s\n' "$ix" | while IFS= read -r l; do
  case $l in
    '# '*) h=; continue ;;
    '## '*) h=$(printf '%s\n' "$l" | sed 's/^## *//; s/[[:space:]]*$//' | tr 'A-Z ' 'a-z-')
      # Encabezados en español de las carpetas de nivel superior con nombre en inglés.
      case $h in dominio) h=domain ;; común|comun) h=common ;; esac
      continue ;;
    '- ['*|'* ['*) ;;
    *) continue ;;
  esac
  p=$(printf '%s\n' "$l" | sed -n 's/^- \[[^]]*\](\([^)]*\)) — ..*/\1/p'); ok=$p
  [ -n "$p" ] || p=$(printf '%s\n' "$l" | sed -n 's/.*](\([^)]*\)).*/\1/p')
  q=$(printf '%s' "${p%%#*}" | sed 's/%20/ /g'); q=${q#/}
  if [ -z "$ok" ]; then
    if [ -n "$q" ] && [ ! -f "$w/$q" ]; then out "$w/index.md" "index line without file: $p"; continue; fi
    # A target page with [ or ] in its title has its own line "title with [ or ]", which is fixed first.
    case $(if [ -n "$q" ]; then title "$w/$q"; fi) in
      *'['*|*']'*) ;;
      *) out "$w/index.md" "index line not in the form - [Title](path) — description: $l" ;;
    esac
    [ -n "$p" ] || continue
  fi
  case $p in /*) out "$w/index.md" "index path with leading /: $p" ;; esac
  [ -f "$w/$q" ] || { out "$w/index.md" "index line without file: $p"; continue; }
  case $q in */*) e=$(printf '%s\n' "${q%%/*}" | tr 'A-Z ' 'a-z-') ;; *) e= ;; esac
  [ "$e" = "$h" ] || out "$w/index.md" "index line under the wrong heading: $p"
done
exit 0
