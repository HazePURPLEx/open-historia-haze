#!/bin/bash
# every garment, into the game's own folder (or OUT): build.sh [who.key ...]. The underwear is not made here: it is the lowest layer, and stands in for the skin under it.
cd "$(dirname "$0")"; ALL="${@:-$(for g in tee jumper shirt vest shirttie dressshirt polo turtleneck hoodie jeans trousers chinos joggers shorts jacket waistcoat leather bomber coat; do echo him.$g; done) $(for g in tee jumper vest shirt blouse turtleneck camisole offshoulder hoodie jeans trousers skirt pencilskirt miniskirt leggings shorts dress evening cocktail slip jumpsuit blazer leather coat; do echo her.$g; done) him.trainers him.boots him.smart her.flats her.trainers her.boots her.heels her.ankleboots her.longboots her.sandals}"
for g in $ALL; do case ${g#*.} in trainers|boots|smart|flats|heels|ankleboots|longboots|sandals) python3 shoes.py $g;; *) python3 clothes.py $g;; esac 2>&1 | grep -E "KB|Error|error" | cut -c1-200; done
python3 necklace.py him her | grep KB
