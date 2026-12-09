#!/bin/sh
# The ATX headings of a markdown file, 1 line each, as "<#s> <text>". Runs from any directory.
# Usage: sh headings.sh [--no-frontmatter] <file>
# Skips the frontmatter (by frontmatter.sh --body) and fenced code blocks. --no-frontmatter reads
# each line, for a file whose --- lines are thematic breaks, such as AGENTS.md. As in CommonMark,
# a fence is 3 or more ` or ~ after an indent of 0 to 3 spaces, and it closes only with the same
# character, at least as long. A heading is 1 to 6 # after an indent of 0 to 3 spaces, then a
# space, a tab or the end of the line. The output removes the indent, the closing #s and the spaces at both ends.
if [ "$1" = --no-frontmatter ]; then cat "$2"; else sh "$(dirname "$0")/frontmatter.sh" --body "$1"; fi | awk '
  { sub(/\r$/, ""); s = $0; sub(/^ ? ? ?/, "", s); ch = substr(s, 1, 1); k = 0
    if (ch == "`" || ch == "~") while (substr(s, k + 1, 1) == ch) k++ }
  fc == "" && k >= 3 { fc = ch; fn = k; next }
  fc != "" { if (ch == fc && k >= fn && substr(s, k + 1) ~ /^[ \t]*$/) fc = ""; next }
  s ~ /^#+([ \t]|$)/ {
    h = s; sub(/[ \t].*$/, "", h)
    if (length(h) > 6) next
    t = substr(s, length(h) + 1); sub(/^[ \t]+/, "", t); sub(/[ \t]+$/, "", t)
    if (t ~ /^#+$/) t = ""; else sub(/[ \t]+#+$/, "", t)
    print h (t == "" ? "" : " " t) }'
