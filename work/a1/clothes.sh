#!/bin/bash
# every garment on the new bodies, two at a time. clothes.sh [her him]   (after mb/all.sh)
cd "$(dirname "$0")"; export NEW=1
for who in ${@:-him her}; do
  if [ $who = him ]; then U="trunks boxers"; G="jeans trousers tee jumper shirt vest"; S="trainers boots"; else U="bra croptop"; G="jeans trousers tee jumper vest shirt skirt dress evening"; S="flats trainers boots"; fi
  python3 wardrobe.py $(for g in $U; do echo $who.$g; done) 2>&1 | grep -E "KB|rror"
  for g in $G; do echo wardrobe.py $who.$g; done | cat - <(for g in $S; do echo shoes.py $who.$g; done) <(echo necklace.py $who) | xargs -P 1 -L 1 python3 2>&1 | grep -E "KB|rror"
done
