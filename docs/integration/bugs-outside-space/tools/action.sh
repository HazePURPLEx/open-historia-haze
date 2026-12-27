#!/bin/bash
# One Action carried out in one skip, on a copy of a game.
#   ./action.sh <game folder> <new folder> "I send 3,000 Ironclads into Namibia" '["army | do: march | country: Namibia | name: Ironclads | count: 3000 | as: The Vanguard | action: a1"]' 2016-01-04 7
# The lines are what the AI would write in characterUpdates; the date is the day the Action happens; then how many days to skip.
set -e
here=$(cd "$(dirname "$0")" && pwd); from=$1 to=$2; [ -e "$to" ] && { echo "$to is there already"; exit 1; }
cp -r "$from" "$to"
python3 - "$to" "$3" "$4" "$5" <<'P'
import json,sys
folder,said,lines,day=sys.argv[1:5]
game=json.load(open(folder+'/games/probe/game.json'))
json.dump([{"id":"a1","kind":"action","title":said,"text":said,"status":"planned","date":game['gameDate']}],open(folder+'/games/probe/storage/actions.json','w'))
json.dump({"events":[{"title":said,"description":said+". It is done.","date":day,"importance":"major","impacts":{"actionIds":["a1"]}}],"characterUpdates":json.loads(lines)},open(folder+'/answer.json','w'))
P
OH_DATA_DIR=$to node --import "$here/../../phase-1b/env.mjs" "$here/play.mjs" jump "$6" "$to/answer.json" 2>&1 | grep -vE '^\[OH|^    at '
