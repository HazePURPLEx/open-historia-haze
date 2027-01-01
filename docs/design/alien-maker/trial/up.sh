cd /tmp/fe && (PLAYWRIGHT=/opt/node22/lib/node_modules/playwright setsid nohup node /tmp/forge/daemon.mjs > /tmp/forge/d.log 2>&1 &); for i in $(seq 20); do sleep 1; grep -q ready /tmp/forge/d.log && break; done; cp /tmp/forge/stone.bin /tmp/forge/www/
for f in s1 adorn; do curl -s --noproxy localhost --data-binary @/tmp/forge/$f.js http://localhost:4800/; done
