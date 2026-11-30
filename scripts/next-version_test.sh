#!/usr/bin/env bash
set -euo pipefail

script="$(cd "$(dirname "$0")" && pwd)/next-version.sh"
repo=$(mktemp -d)
trap 'rm -rf "$repo"' EXIT
cd "$repo"
git init -q
git config user.name test
git config user.email test@example.com
git commit -q --allow-empty -m "chore: start"
git tag v0.4.0

fail=0
expect() {
  local name=$1 want=$2 got
  got=$("$script")
  if [ "$got" != "$want" ]; then
    echo "FAIL $name: want '$want', got '$got'" >&2
    fail=1
  fi
}

expect "no commits since the tag" ""
git commit -q --allow-empty -m "feat(ui): add a screen"
expect "a ui feature does not release" ""
git commit -q --allow-empty -m "fix(ui)!: change a ui contract"
expect "a ui breaking change does not release" ""
git commit -q --allow-empty -m "chore: tidy"
expect "a chore does not release" ""
git commit -q --allow-empty -m "fix: repair the parser"
expect "a fix is a patch" "v0.4.1"
git commit -q --allow-empty -m "feat(cli): add a flag"
expect "a feature is a minor" "v0.5.0"
git commit -q --allow-empty -m "feat!: break the format"
expect "a breaking change below 1.0 is a minor" "v0.5.0"

exit "$fail"
