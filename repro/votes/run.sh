#!/bin/bash
# Skips of a fresh 6.6 game with a stand-in AI. No AI is called. Put the case files (case-swung.json shows one: queue, events, lines) in <out> as
# <name>.<n>.json first. /tmp/vt holds vote-skip.mjs: copy it there. compare.mjs a b: what two results differ in.
# run.sh <checkout> <out> <name> : seed, then each <out>/<name>.<n>.json for its days (in DAYS_<n>)
CO=$1 O=$2 N=$3; shift 3; cd "$CO"; C=scripts/demo/_vote-skip-$N.mjs; cp /tmp/vt/vote-skip.mjs $C; trap "rm -f $CO/$C" EXIT
export NE_VARIANT=business OH_DATA_DIR=$(mktemp -d -t native-events-XXXXXX)
R="node --import ./docs/integration/phase-1b/env.mjs $C"; [ -f $O/$N.seed.json ] && [ -n "$KEEPSEED" ] || echo '{"actions":[],"events":[]}' > $O/$N.seed.json
CASE=$O/$N.seed.json PROMPTS=$O/$N.x.txt $R seed </dev/null >$O/$N.seed.log 2>&1 || tail -5 $O/$N.seed.log
n=0; for D in "$@"; do n=$((n+1)); rm -f $O/$N.$n.txt; CASE=$O/$N.$n.json NE_DAYS=$D PROMPTS=$O/$N.$n.txt AFTER=$O/$N.$n.after.json $R jump $O/$N.jsonl </dev/null >$O/$N.$n.log 2>&1 || tail -8 $O/$N.$n.log | cut -c1-500; done; echo $OH_DATA_DIR > $O/$N.dir
