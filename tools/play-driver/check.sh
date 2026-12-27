#!/bin/bash
# check.sh <checkout> <out dir>: the build and the full suite together on 4 cores.
# Same files, one process a file, as npm test; only the order differs (long ones first).
cd "$1" || exit 1; O=$2; rm -rf "$O"; mkdir -p "$O/b"
export NODE_COMPILE_CACHE=/tmp/ncc O; S=$SECONDS
find server src -name '*.test.js' -not -path '*/node_modules/*' | sort >"$O/all"
grep -E 'SceneMaker/js/people/head-shape|fronts/mind/' "$O/all" >"$O/long"; grep -vxFf "$O/long" "$O/all" | shuf --random-source=<(yes) >"$O/rest"
one(){ n=$1; shift; if [ "$1" = BUILD ]; then NODE_OPTIONS=--max-old-space-size=4600 npm run build >"$O/build.log" 2>&1; echo "build exit $?" >>"$O/sum.log"
 else node --test --test-reporter=tap --test-concurrency=1 "$@" >"$O/b/$n.log" 2>&1; fi; }; export -f one
{ echo BUILD; cat "$O/long"; xargs -n 20 <"$O/rest"; } | nl -w1 -s' ' | xargs -P4 -L1 bash -c 'one "$@"' _
echo "all done at $((SECONDS-S))s; files $(wc -l <"$O/all"), batches $(ls "$O/b" | wc -l)" >>"$O/sum.log"
for k in tests pass fail cancelled skipped; do echo "$k $(grep -hE "^# $k " "$O"/b/*.log | awk '{s+=$3}END{print s}')"; done >>"$O/sum.log"
echo "batches without a result: $(grep -LE '^# fail ' "$O"/b/*.log | wc -l)" >>"$O/sum.log"
echo "unexpected failures:" >>"$O/sum.log"
grep -HE '^ *not ok' "$O"/b/*.log | grep -v 'interface pack covers\|every shipped language' >>"$O/sum.log"
cat "$O/sum.log"
