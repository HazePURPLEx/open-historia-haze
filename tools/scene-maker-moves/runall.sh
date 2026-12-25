#!/bin/bash
# runall.sh <folder of the game> <where and how to call the results, e.g. /tmp/moves/after> [seconds between looks at the meshes] [couples]
here="$(cd "$(dirname "$0")" && pwd)"
for p in ${4:-usual tallshort shorttall broad}; do LAB_DIR="$1" node --max-old-space-size=900 "$here/measure.mjs" "$2-$p.json" "" "$p" "${3:-.5}" > "$2-$p.log" 2>&1; done
