#!/bin/bash
# everything, in the right order, into build/; then checked; only then copied into the app
cd /home/claude/maker/work/a1; set -e
timeout 280 python3 wardrobe.py cut 2>&1 | grep left; python3 export_body.py | grep corners
for who in ${WHO:-him her}; do
  if [ $who = him ]; then U="trunks boxers"; G="tee jumper shirt vest jeans trousers"; S="trainers boots"; else U="bra croptop"; G="tee jumper vest shirt jeans trousers skirt dress evening"; S="flats trainers boots"; fi
  for g in $U $G; do timeout 150 python3 wardrobe.py $who.$g 2>&1 | grep -E "KB|rror" ; done
  timeout 150 python3 shoes.py $(for x in $S; do echo $who.$x; done) 2>&1 | grep -E "KB|rror"
done
