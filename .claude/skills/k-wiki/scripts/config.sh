#!/bin/sh
# Prints a folder of the agents wiki setup, from agents.config.json in the current directory.
# Run it from the project root.
# Usage:
#   sh config.sh wiki    The wiki folder: the key "wiki", or agents_wiki if the file or the key is missing.
#   sh config.sh plans   The plans folder: the key "plans", or agents_plans if the file or the key is missing.
# Reads a string value of a flat JSON object. Prints the path without a leading ./ and a trailing /.
# Does not check that the folder exists.
case $1 in
  wiki) k=wiki; d=agents_wiki ;;
  plans) k=plans; d=agents_plans ;;
  *) echo "usage: sh config.sh wiki | plans" >&2; exit 64 ;;
esac
v=
if [ -f agents.config.json ]; then
  v=$(tr -d '\r\n' < agents.config.json | sed -n "s/.*\"$k\"[[:space:]]*:[[:space:]]*\"\([^\"]*\)\".*/\1/p")
fi
v=${v#./}
while [ "${v%/}" != "$v" ]; do v=${v%/}; done
[ -n "$v" ] || v=$d
printf '%s\n' "$v"
