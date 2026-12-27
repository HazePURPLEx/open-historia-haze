cd /tmp/pl
pkill -f "mock.mjs$"; pkill -f "drive.mjs 4600"
curl -s --noproxy '*' localhost:3901 >/dev/null || (cd /home/user/open-historia-haze && OH_DATA_DIR=/tmp/pl/data PORT=3901 OH_UPDATE_CHECKS=0 setsid node server/server.js > /tmp/pl/server.log 2>&1 &)
setsid node mock.mjs > mock.out 2>&1 &
setsid node drive.mjs 4600 /tmp/pl/prof > drive.out 2>&1 &
sleep 5; cat drive.out; tail -3 server.log
