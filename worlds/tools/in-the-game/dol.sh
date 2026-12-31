D=$(dirname "$0")/dolly.mjs
for v in ${2:-old new}; do WIDE=960 node $D /tmp/b/lt-$v /tmp/m/d-$v ${1:-/tmp/m/dolly.json} > /tmp/m/d-$v.log 2>&1 & done; wait
for v in ${2:-old new}; do echo "== $v"; grep -v "^    at\|didn't come\|maps undef" /tmp/m/d-$v.log; done
