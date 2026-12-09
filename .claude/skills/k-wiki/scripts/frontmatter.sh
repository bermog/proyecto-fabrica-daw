#!/bin/sh
# The pages of the agents wiki and their frontmatter. The modes <key>... and --pages run from the
# project root and take the wiki folder from config.sh. --raw and --body take any file path.
# Usage:
#   sh frontmatter.sh <key>...       For each page with closed frontmatter, 1 line "<file>: <value>",
#                                    with ": <value>" for each key. A missing key gives an empty value.
#   sh frontmatter.sh --pages        Each page: a .md file of the wiki not named index.md.
#   sh frontmatter.sh --raw <file>   The frontmatter lines, without the --- lines. No output if the
#                                    file has no frontmatter. Exit 1 if the frontmatter is not closed.
#   sh frontmatter.sh --body <file>  The lines after the frontmatter, or each line if the file has
#                                    no closed frontmatter.
# Each mode removes the CR at the end of a line. Paths start with the wiki folder and are sorted.
# Exit 2 if the wiki folder does not exist.
split() {
  awk -v m="$1" '{ sub(/\r$/, ""); l[NR] = $0 }
    END { e = 0
      if (l[1] == "---") for (i = 2; i <= NR; i++) if (l[i] == "---") { e = i; break }
      if (m == "raw") { for (i = 2; i < e; i++) print l[i]; exit (l[1] == "---" && !e) }
      for (i = e + 1; i <= NR; i++) print l[i] }' "$2"
}
case $1 in
  --raw|--body) split "${1#--}" "$2"; exit ;;
  ''|-*) [ "$1" = --pages ] || { echo "usage: sh frontmatter.sh <key>... | --pages | --raw <file> | --body <file>" >&2; exit 64; } ;;
esac
w=$(sh "$(dirname "$0")/config.sh" wiki) || exit 2
[ -d "$w" ] || { echo "$w: no wiki folder" >&2; exit 2; }
pages() { find "$w" -mindepth 1 -name '.*' -prune -o -type f -name '*.md' ! -name index.md -print | LC_ALL=C sort; }
if [ "$1" = --pages ]; then pages; exit 0; fi
pages | while IFS= read -r f; do
  fm=$(split raw "$f") && [ -n "$fm" ] || continue
  o=$f
  for k in "$@"; do
    o="$o: $(printf '%s\n' "$fm" | sed -n "s/^$k:[[:space:]]*//p" | head -1 | sed 's/[[:space:]]*$//')"
  done
  printf '%s\n' "$o"
done
exit 0
