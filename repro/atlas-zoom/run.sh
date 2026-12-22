#!/usr/bin/env bash
# repro/atlas-zoom/run.sh <game checkout> <name>: replays the owner's zooming with slow stand-in map servers and measures how much of the picture is wrong.
# Copy this folder out of the board first (it installs its map shapes beside itself). Writes <name>-sheet.png: each moment above, the settled map below.
set -euo pipefail; here="$(cd "$(dirname "$0")"&&pwd)"; game="$(realpath "$1")"; name="$2"; cd "$here"
mkdir -p site; [ -d node_modules/world-atlas ] || npm i --no-save world-atlas topojson-client geojson-vt@3 vt-pbf pngjs >/dev/null
sed "s#/@fs__GAME__#/@fs$game#g" page.html > site/page.html
echo "export default {root:'$here/site',cacheDir:'$here/cache-$name',publicDir:'$game/public',server:{port:5204,strictPort:true,host:'127.0.0.1',hmr:false,fs:{strict:false}},optimizeDeps:{noDiscovery:true}};" > vite.config.mjs
node tiles.cjs </dev/null >tiles.log 2>&1 & a=$!; node "$(realpath "$game/node_modules")/vite/bin/vite.js" --config vite.config.mjs </dev/null >vite.log 2>&1 & b=$!; trap 'kill $a $b' EXIT; sleep 6
python3 run.py "$here" "$name" "${3:-}"
