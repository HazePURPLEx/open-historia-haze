# serve.sh <old|new>  : server on 3100 with /tmp/play/data
[ -f /tmp/play/server.pid ] && kill $(cat /tmp/play/server.pid) 2>/dev/null; sleep 1; cd /tmp/r/$1
PORT=3100 OH_RATE_LIMIT=100000 OH_DATA_DIR=/tmp/play/data setsid nohup node server/server.js > /tmp/play/server.log 2>&1 & sleep 4; pgrep -f "server/server.js" | head -1 > /tmp/play/server.pid; tail -2 /tmp/play/server.log
