#!/bin/bash
# see/mk.sh who.key ... : builds each garment, one at a time, into OUT (/tmp/r1-fit/new), where see.py finds it. Trousers first: tops are cut to lie over jeans and trousers (hang.worn)
cd "$(dirname "$0")/.."; export OUT="${OUT:-/tmp/r1-fit/new}"; mkdir -p "$OUT"
for g in "$@"; do f=clothes.py; case ${g#*.} in trainers|boots|smart|flats|heels|ankleboots|longboots|sandals) f=shoes.py;; esac; flock ${LOCK:-/tmp/cloth.lock} python3 $f $g > "$OUT/$g.log" 2>&1 || tail -4 "$OUT/$g.log" | cut -c1-600; grep KB "$OUT/$g.log"; done
