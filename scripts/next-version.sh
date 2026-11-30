#!/usr/bin/env bash
set -euo pipefail

last=$(git describe --tags --abbrev=0 --match 'v[0-9]*' 2>/dev/null || true)
if [ -z "$last" ]; then
  echo "v0.1.0"
  exit 0
fi

range="$last..HEAD"
tab=$'\t'
commits=$(git log --format="%H${tab}%s" "$range" | grep -vE "${tab}[a-z]+\(ui\)!?:" || true)
if [ -z "$commits" ]; then
  exit 0
fi
subjects=$(cut -f2- <<<"$commits")

breaking=0
while IFS=$'\t' read -r hash _; do
  if git log -1 --format=%B "$hash" | grep -qE '^BREAKING[ -]CHANGE'; then
    breaking=1
  fi
done <<<"$commits"
if [ "$breaking" -eq 1 ] || grep -qE '^[a-z]+(\([^)]*\))?!:' <<<"$subjects"; then
  bump=major
elif grep -qE '^feat(\([^)]*\))?:' <<<"$subjects"; then
  bump=minor
elif grep -qE '^fix(\([^)]*\))?:' <<<"$subjects"; then
  bump=patch
else
  exit 0
fi

IFS=. read -r major minor patch <<<"${last#v}"
case "$bump" in
  major)
    if [ "$major" -eq 0 ]; then
      minor=$((minor + 1))
      patch=0
    else
      major=$((major + 1))
      minor=0
      patch=0
    fi
    ;;
  minor) minor=$((minor + 1)); patch=0 ;;
  patch) patch=$((patch + 1)) ;;
esac
echo "v$major.$minor.$patch"
