#!/bin/bash
# run.sh <name> <start world> <last date>   (LIFE_BUSY, LIFE_STEP months)
name=$1; D=/tmp/native-events-$name; O=/tmp/lf/$name; rm -rf $D $O; mkdir -p $O; cp -r /tmp/mb/data $D; cp $2 $D/games/native-events-baseline/world.json
cd ${LIFE_ROOT:-/home/claude/ohh-life}
at=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1])).gameDate)' $D/games/native-events-baseline/game.json); goal=$at; k=0
while [[ "$at" < "$3" ]]; do
  goal=$(node -e 'const d=new Date(process.argv[1]+"T00:00Z");d.setUTCMonth(d.getUTCMonth()+1);console.log(d.toISOString().slice(0,10))' $goal)
  tries=0
  while [[ "$at" < "$goal" && $tries -lt 9 ]]; do
    OH_DATA_DIR=$D timeout 300 node --import ./docs/integration/phase-1b/env.mjs /tmp/lf/life.mjs $goal $O/log.jsonl > $O/last.txt 2>&1 || { echo "FAILED at $at -> $goal"; tail -15 $O/last.txt | cut -c1-600; exit 1; }
    now=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1])).gameDate)' $D/games/native-events-baseline/game.json)
    [[ "$now" == "$at" ]] && { echo "STOOD STILL at $at"; tail -5 $O/last.txt | cut -c1-400; exit 1; }
    tail -1 $O/last.txt | cut -c1-260; at=$now; tries=$((tries+1)); k=$((k+1))
    cp $D/games/native-events-baseline/world.json $O/w-$at.json; cp $D/games/native-events-baseline/storage/events.json $O/e-$at.json
  done
done
echo DONE $k skips
