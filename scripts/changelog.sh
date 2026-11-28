#!/usr/bin/env bash
set -euo pipefail

tag=${1:?usage: changelog.sh <tag> <release-notes-file> [changelog-file]}
notes=${2:?usage: changelog.sh <tag> <release-notes-file> [changelog-file]}
file=${3:-CHANGELOG.md}
marker='<!-- releases -->'

grep -qF "$marker" "$file" || { echo "$file has no $marker line" >&2; exit 1; }
if grep -qE "^## ${tag//./\\.}( |$)" "$file"; then
  exit 0
fi

body=$(grep -v '^## Changelog$' "$notes" | sed '/./,$!d')
[ -n "$body" ] || exit 0

section=$(mktemp)
printf '## %s (%s)\n\n%s\n' "$tag" "$(date -u +%F)" "$body" > "$section"
tmp=$(mktemp)
awk -v marker="$marker" -v section="$section" '
  { print }
  index($0, marker) == 1 {
    print ""
    while ((getline line < section) > 0) print line
  }
' "$file" > "$tmp"
mv "$tmp" "$file"
rm -f "$section"
