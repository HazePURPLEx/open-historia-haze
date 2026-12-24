#!/bin/bash
# shot.sh name "js1" "js2" ... : one picture per js, joined side by side as shots/a1-name.png
n=$1; shift; a=(--do "(async()=>{for(let i=0;i<150&&!window.ready;i++)await new Promise(r=>setTimeout(r,200))})()"); i=0; for j in "$@"; do a+=(--do "$j" --shot /tmp/a1_$i.png); i=$((i+1)); done
cd /home/claude/maker; bash tools/shot.sh "${PAGE:-work/a1/try.html}" /tmp/a1_end.png --w ${W:-560} --h ${HH:-760} --wait ${WAIT:-500} "${a[@]}" 2>&1 | grep -v -E "404|PCFSoft|^null|^[0-9]+$"
python3 -c "
import sys;from PIL import Image
I=[Image.open(f'/tmp/a1_{k}.png').convert('RGB') for k in range($i)];w=sum(i.width for i in I);o=Image.new('RGB',(w,I[0].height));x=0
for i in I:o.paste(i,(x,0));x+=i.width
o.save('/home/claude/maker/shots/a1-$n.png')"
