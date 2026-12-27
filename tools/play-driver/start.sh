#!/bin/bash
# start.sh <a built checkout> [a folder for the games]: the pretend AI, the game's server and a browser that stays open.
# Everything goes in /tmp/pl. Run it again to start afresh; it stops only what it started itself.
H=$(cd "$(dirname "$0")" && pwd); C=$(cd "$1" && pwd) || exit 1; D=${2:-/tmp/pl/data}
mkdir -p /tmp/pl/shots /tmp/pl/pg "$D"; [ -f /tmp/pl/pids ] && { kill $(cat /tmp/pl/pids); sleep 2; kill -9 $(cat /tmp/pl/pids); } 2>/dev/null
D=$(cd "$D" && pwd)
cp "$H"/{drive.mjs,pretend-ai.cjs,ed.js,skip.js,pages.js,pdiff.py,dif.py,mkjump.py,do,n,r} /tmp/pl/; chmod +x /tmp/pl/{do,n,r}; sed -i "s#^S.g=.*#S.g=\"$D/games/\";#" /tmp/pl/skip.js
cd /tmp/pl; setsid nohup node pretend-ai.cjs >ai.log 2>&1 & echo $! >/tmp/pl/pids
cd "$C"; OH_UPDATE_CHECKS=0 PORT=5210 OH_DATA_DIR="$D" setsid nohup node server/server.js >/tmp/pl/server.log 2>&1 & echo $! >>/tmp/pl/pids
cd /tmp/pl; setsid nohup node drive.mjs >drive.log 2>&1 & echo $! >>/tmp/pl/pids
sleep 6; tail -n 2 /tmp/pl/{ai,server,drive}.log
