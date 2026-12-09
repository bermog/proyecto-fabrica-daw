#!/bin/sh
# The key "wiki" of agents.config.json at the project root, which names the wiki folder.
# Usage: sh check-config.sh <project path> <check|add>
# check: changes nothing. Prints nothing if the file has the key wiki with a string value,
#   otherwise 1 problem line.
# add: if the file does not exist, creates it as {"wiki": "agents_wiki"}. If the file has no key
#   wiki, inserts the line "wiki": "agents_wiki" after the first { and keeps each other key. The
#   first output line is "created", "changed" or "unchanged". A problem line can follow. It writes
#   CRLF line endings if the file has a CR, LF otherwise.
# If the file has no key wiki, both modes print the problem line "not a JSON object" when the file
#   without line breaks and blanks does not start with { and end with }, because add cannot insert the key then.
# A problem line is "agents.config.json: <problem and fix>".
# The file is read as text, as config.sh of the k-wiki skill reads it: "wiki" followed by : is the
# key, also inside a nested object.
# Exit 0 on success, also with a problem line. Another exit is an error.
case $2 in check|add) ;; *) echo "usage: sh check-config.sh <project path> <check|add>" >&2; exit 64 ;; esac
f="$1/agents.config.json"
me="$(cd "$(dirname "$0")" && pwd)/check-config.sh"
fix="run sh $me $1 add"
flat() { tr -d '\r\n' < "$f"; }
if [ ! -f "$f" ]; then
  if [ "$2" = check ]; then echo "agents.config.json: no file; $fix to create it with the key wiki"; exit 0; fi
  printf '%s\n' '{' '  "wiki": "agents_wiki"' '}' > "$f" || exit 1
  echo created; exit 0
fi
if flat | grep -q '"wiki"[[:space:]]*:'; then
  [ "$2" = add ] && echo unchanged
  flat | grep -q '"wiki"[[:space:]]*:[[:space:]]*"[^"]' ||
    echo 'agents.config.json: the key wiki has no folder name as a string; set it to the wiki folder, for example "agents_wiki"'
  exit 0
fi
b=$(flat | tr -d ' \t')
case $b in
  '{'*'}') ;;
  *) [ "$2" = add ] && echo unchanged; echo 'agents.config.json: not a JSON object; add the key "wiki": "agents_wiki" by hand'; exit 0 ;;
esac
if [ "$2" = check ]; then echo "agents.config.json: no key wiki; $fix to add it"; exit 0; fi
# e is the line ending of the lines that add writes: CRLF if the file has a CR, LF otherwise.
e=''; grep -q "$(printf '\r')" "$f" && e="$(printf '\r')"
if [ "$b" = '{}' ]; then
  printf "%s$e\n" '{' '  "wiki": "agents_wiki"' '}' > "$f" || exit 1
else
  t="$f.tmp.$$"
  awk -v e="$e" '!d && (i = index($0, "{")) { print substr($0, 1, i) e; print "  \"wiki\": \"agents_wiki\"," e; r = substr($0, i + 1); if (r !~ /^[ \t\r]*$/) print r; d = 1; next } { print }' "$f" > "$t" &&
    mv "$t" "$f" || { rm -f "$t"; exit 1; }
fi
echo changed
exit 0
