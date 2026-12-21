#!/usr/bin/env bash
# Native events integration baseline: a fresh 6.5 game, two 7-day skips, every provider request recorded.
# Usage: scripts/demo/nativeEvents.sh <output.jsonl>   (run from the repository root; mock AI only)
set -euo pipefail
out="$(realpath -m "${1:?output file}")"
: > "$out"
data="$(mktemp -d -t native-events-XXXXXX)"
run() { OH_DATA_DIR="$data" node --import ./docs/integration/phase-1b/env.mjs scripts/demo/nativeEvents.mjs "$@"; }
run seed
run jump "$out"
run jump "$out"
echo "requests recorded in $out (data in $data)"
