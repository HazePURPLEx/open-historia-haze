#!/bin/bash
# sheet.sh name cols "js" ... : one browser, many pictures, joined in rows. W, HH: size of each
n=$1; c=$2; shift 2; a=(--do "(async()=>{for(let i=0;i<400&&!window.all;i++)await new Promise(r=>setTimeout(r,200));return window.all?undefined:'NOT READY'})()"); i=0; for j in "$@"; do a+=(--do "(async()=>{$j})()" --shot /tmp/s_$i.png); i=$((i+1)); done
cd /home/claude/maker; timeout ${T:-500} node tools/shot.mjs "${PAGE:-work/a1/new/body.html}" /tmp/s_end.png --w ${W:-420} --h ${HH:-760} "${a[@]}" 2>&1 | grep -v -E "404|PCFSoft|^null|^[0-9]+$"
python3 -c "
import cv2,numpy as np
I=[cv2.imread(f'/tmp/s_{k}.png') for k in range($i)]
while len(I)%$c: I.append(I[-1]*0)
cv2.imwrite('/home/claude/maker/shots/$n.jpg',np.concatenate([np.concatenate(I[r:r+$c],1) for r in range(0,len(I),$c)]),[1,90])"
