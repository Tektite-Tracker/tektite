#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$(dirname "${1:?usage: openapi.sh <out> [version]}")"
out="$(cd "$(dirname "${1:?usage: openapi.sh <out> [version]}")" && pwd)/$(basename "$1")"
version="${2:-dev}"
work="$(mktemp -d)"
pid=""
cleanup() {
  [ -n "$pid" ] && kill "$pid" 2>/dev/null || true
  rm -rf "$work"
}
trap cleanup EXIT
(cd "$root" && go build -ldflags "-X main.version=$version" -o "$work/tektite" ./cmd/tektite)
mkdir "$work/project"
cd "$work/project"
"$work/tektite" init </dev/null >/dev/null 2>&1
"$work/tektite" serve --addr 127.0.0.1:0 --actor human:openapi >"$work/serve.log" 2>&1 &
pid=$!
base=""
for _ in $(seq 100); do
  base="$(sed -n 's/^listening on \(http:\/\/[^ ]*\) as .*/\1/p' "$work/serve.log")"
  [ -n "$base" ] && break
  sleep 0.1
done
[ -n "$base" ] || { cat "$work/serve.log" >&2; echo "server did not start" >&2; exit 1; }
curl -sf "$base/openapi.json" -o "$out"
