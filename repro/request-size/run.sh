#!/usr/bin/env bash
# repro/request-size/run.sh <game checkout> [out folder]: how much a time skip and an Advisor message send the AI, part by
# part, in a fresh 6.6 game after one week. No AI is called: every request is caught here.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; game="$(realpath "$1")"; out="$(realpath -m "${2:-/tmp/request-size}")"; mkdir -p "$out"
echo '{"actions":[]}' > "$out/none.json"
echo '{"actions":[{"id":"m-1","title":"Uncle and car","text":"My uncle gives me 20000 and I buy a Mini for 20000"}]}' > "$out/one.json"
copy="$game/scripts/demo/_skip-with-actions.mjs"; cp "$here/../actions/skip-with-actions.mjs" "$copy"; trap 'rm -f "$copy"' EXIT; cd "$game"
for case in none one; do
  export CASE="$out/$case.json" NE_DAYS=7 NE_VARIANT=business PROMPTS="$out/skip-$case.txt" AFTER="$out/$case.after.json" OH_DATA_DIR="$(mktemp -d -t native-events-XXXXXX)"; rm -f "$PROMPTS"
  for step in "seed" "jump $out/$case.jsonl"; do node --import ./docs/integration/phase-1b/env.mjs scripts/demo/_skip-with-actions.mjs $step </dev/null > "$out/$case.log" 2>&1; done
done
n=0; for said in "Morning JAX, how am I doing for money?" "What's happening in the world?"; do n=$((n+1)); ASK="$said" OUTF="$out/advisor-$n.json" node "$here/advisor.mjs" </dev/null 2>/dev/null || true; done
python3 "$here/parts.py" "$out/skip-none.txt" "$out/skip-one.txt" "$out/advisor-1.json" "$out/advisor-2.json"
