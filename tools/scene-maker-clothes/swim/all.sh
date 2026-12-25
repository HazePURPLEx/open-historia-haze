#!/bin/bash
# garments one after another, into the game's own folder (or OUT): swim/all.sh her.bikini him.robe ...   One that is killed for want of memory is tried again.
cd "$(dirname "$0")/.."; for g in "$@"; do for i in 1 2 3; do r=$(python3 swim.py $g 2>&1); echo "$r" | grep -E "KB|Error|error|covers|line|cups"; echo "$r" | grep -q "KB" && break; done; done; echo ALLDONE
