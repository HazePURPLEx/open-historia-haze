#!/usr/bin/env bash
# repro/scene-play.sh <checkout> [out file]: whole scene beats through the real game code, with a stand-in AI.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; game="$(realpath "$1")"; export OUT="$(realpath -m "${2:-/tmp/scene-play.json}")"
actions="$here/actions/skip-with-actions.mjs"; 
a="$game/scripts/demo/_seed.mjs"; b="$game/scripts/demo/_scene-play.mjs"; cp "$actions" "$a"; cp "$here/scene-play.mjs" "$b"; trap 'rm -f "$a" "$b"' EXIT; cd "$game"
export OH_DATA_DIR="$(mktemp -d -t native-events-XXXXXX)" NE_VARIANT=business NE_DAYS=7 CASE="$(mktemp)" PROMPTS=/dev/null
echo "{\"actions\":[],\"events\":[]}" > "$CASE"
node --import ./docs/integration/phase-1b/env.mjs "$a" seed </dev/null > "$OUT.seed.log" 2>&1
node --import ./docs/integration/phase-1b/env.mjs "$b" </dev/null
