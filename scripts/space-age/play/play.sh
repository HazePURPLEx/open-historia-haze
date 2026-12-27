#!/bin/bash
# Sends what it is given to browser.mjs, after the helpers, and prints what came back:  echo 'return await S.open({level:1,star:"sun",place:"mars"})' | play.sh
cat "$(dirname "$0")/helpers.js" - | curl -s --noproxy '*' -m "${T:-110}" --data-binary @- "http://localhost:${P:-4600}/"
