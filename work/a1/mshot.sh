#!/bin/bash
# mshot.sh name : face close, three-quarter, full length, side by side
PAGE="work/a1/mirror.html" W=560 HH=700 /home/claude/maker/work/a1/shot.sh mirror-$1 "(async()=>{await show('$1');see(1.05,0,2)})()" "see(1.05,38,3)" "see(5.4,0,4,.92)" "(async()=>{await show('$1',-150);see(5.4,0,4,.92)})()"
