#!/usr/bin/env bash
# repro/atlas-network/run.sh <game checkout> [out folder]: what the Atlas says and draws when the street server fails.
# Needs python3 with playwright and pillow, and Chrome. Nothing real is asked: every request is answered here.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; game="$(realpath "$1")"; out="$(realpath -m "${2:-/tmp/atlas-network}")"; mkdir -p "$out/site"
sed "s#/@fs__GAME__#/@fs$game#g" "$here/page.html" > "$out/site/page.html"
echo "export default {root:'$out/site',cacheDir:'$out/cache',publicDir:'$game/public',server:{port:5203,strictPort:true,host:'127.0.0.1',fs:{strict:false}},optimizeDeps:{noDiscovery:true}};" > "$out/vite.config.mjs"
node "$(realpath "$game/node_modules")/vite/bin/vite.js" --config "$out/vite.config.mjs" </dev/null >"$out/log" 2>&1 & server=$!; trap 'kill $server' EXIT; sleep 5
python3 "$here/run.py" "$out" | grep -a "states\|PAGEERR"
