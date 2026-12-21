#!/usr/bin/env bash
# Queue Actions, run one time skip with a mock AI that obeys them, and keep what the records say after.
#   repro/actions/run.sh <game checkout> <case.json> [days] [out folder]      SEGMENTS=1 splits a long skip
# Leaves <out>/<case>.prompt.txt (what the AI was sent) and <out>/<case>.after.json (the world after). No real AI calls.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; game="$(realpath "$1")"; case="$(realpath "$2")"; days="${3:-7}"; out="$(realpath -m "${4:-/tmp/actions-out}")"
name="$(basename "$case" .json)"; mkdir -p "$out"; copy="$game/scripts/demo/_skip-with-actions.mjs"
cp "$here/skip-with-actions.mjs" "$copy"; trap 'rm -f "$copy"' EXIT
export CASE="$case" NE_DAYS="$days" NE_VARIANT=business PROMPTS="$out/$name.prompt.txt" AFTER="$out/$name.after.json" OH_DATA_DIR="$(mktemp -d -t native-events-XXXXXX)"
rm -f "$PROMPTS" "$AFTER"; cd "$game"
run() { node --import ./docs/integration/phase-1b/env.mjs scripts/demo/_skip-with-actions.mjs "$@" >> "$out/$name.log" 2>&1; }
: > "$out/$name.log"; run seed; run jump "$out/$name.jsonl"
node "$here/show.mjs" "$AFTER" "Clemency Ashworth,Harriet Penrose,Ann Bell,Dee Eden,Eve Frost"
