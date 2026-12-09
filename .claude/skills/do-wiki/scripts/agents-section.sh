#!/bin/sh
# The section "## Wiki del proyecto" of the root AGENTS.md of a project.
# Usage: sh agents-section.sh <project path> <append|check>
# Needs the k-wiki skill in a folder k-wiki next to the physical folder of this skill. The wiki
# folder is the output of its config.sh, run from the project path.
# A file has the section if a heading that headings.sh --no-frontmatter prints is "## Wiki del proyecto",
# in any case. The section is current if its lines, up to the next ## heading, contain "k-wiki"
# and the wiki folder as `<wiki>/`.
# append: if the file has no section, appends it, and creates the file if it does not exist.
#   Before the section, it ends the last line if it has no line break, then adds 1 empty line,
#   unless the file is empty or its last line is empty. It writes CRLF line endings if the file
#   has a CR, LF otherwise. The first output line is "created", "appended" or "unchanged".
#   Problem lines follow.
# check: changes nothing, and prints only problem lines.
# A problem line is "AGENTS.md: <problem and fix>":
#   - check only: no file, or no section;
#   - both modes: the section is not current, or the file has the old heading "## LLM wiki", in any case.
# Exit 0 on success. Another exit is an error.
case $2 in append|check) ;; *) echo "usage: sh agents-section.sh <project path> <append|check>" >&2; exit 64 ;; esac
f="$1/AGENTS.md"
s=$(cd -P "$(dirname "$0")" && pwd) || exit 1
K="$(dirname "$(dirname "$s")")/k-wiki"
[ -f "$K/scripts/config.sh" ] || { echo "agents-section.sh: no k-wiki skill in $K" >&2; exit 1; }
w=$(cd "$1" && sh "$K/scripts/config.sh" wiki) || exit 1
has() { [ -f "$f" ] && sh "$K/scripts/headings.sh" --no-frontmatter "$f" | tr 'A-Z' 'a-z' | grep -qxF "## $1"; }
# The lines of the section, up to the next ## heading.
section() { awk '{ sub(/\r$/, "") } tolower($0) ~ /^ ? ? ?##[ \t]+wiki del proyecto([ \t]+#+)?[ \t]*$/ { on = 1; next } on && /^ ? ? ?##([ \t]|$)/ { on = 0 } on { print }' "$f"; }
st=unchanged
if ! has 'wiki del proyecto'; then
  if [ "$2" = check ]; then
    if [ -f "$f" ]; then echo "AGENTS.md: no section Wiki del proyecto, run sh $s/agents-section.sh $1 append to add it"
    else echo "AGENTS.md: no file, run sh $s/agents-section.sh $1 append to add it"; fi
  else
    e='\n'; st=created
    if [ -f "$f" ]; then
      st=appended
      grep -q "$(printf '\r')" "$f" && e='\r\n'
      if [ -s "$f" ]; then
        if [ -n "$(tail -c 1 "$f")" ]; then printf "$e$e" >> "$f" || exit 1
        elif [ -n "$(tail -n 1 "$f" | tr -d ' \t\r')" ]; then printf "$e" >> "$f" || exit 1; fi
      fi
    fi
    printf "%s$e" '## Wiki del proyecto' '' \
      "- El wiki del proyecto es la carpeta \`$w/\`. Recoge qué hace el producto, cómo está construido y por qué. La clave \`wiki\` de \`agents.config.json\` nombra la carpeta." \
      '- Carga el skill k-wiki cuando una tarea necesite conocimiento del proyecto, como qué hace la aplicación, su dominio, su arquitectura, sus convenciones o sus decisiones, antes de buscar en el código.' \
      "- Carga el skill k-wiki antes de crear, cambiar, mover o borrar un fichero de \`$w/\`, porque tiene las reglas y el index check del wiki." \
      "- Sin el skill k-wiki, lee \`$w/index.md\` y \`$w/wiki.md\`." >> "$f" || exit 1
  fi
elif ! section | grep -qF 'k-wiki' || ! section | grep -qF "\`$w/\`"; then
  st=stale
fi
if [ "$2" = append ]; then [ $st = stale ] && echo unchanged || echo $st; fi
[ $st = stale ] && echo "AGENTS.md: the section Wiki del proyecto does not tell agents to load the k-wiki skill for the wiki folder $w/; delete the section, then run sh $s/agents-section.sh $1 append"
has 'llm wiki' && echo 'AGENTS.md: remove the old section LLM wiki'
exit 0
