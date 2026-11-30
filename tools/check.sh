#!/usr/bin/env bash
# Syntax-check every JS file and strictly validate the GSettings schema.
set -uo pipefail
cd "$(dirname "$0")/.."

status=0
mapfile -d '' files < <(find extension.js prefs.js lib tests tools \( -name '*.js' -o -name '*.mjs' \) -print0 2>/dev/null)
for f in "${files[@]}"; do
    node --check "$f" || status=1
done
echo "jasgc: checked ${#files[@]} JS files"

glib-compile-schemas --strict --dry-run schemas/ || status=1
exit "$status"
