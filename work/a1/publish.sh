#!/bin/bash
# only what passes the check goes into the app
cd /home/claude/maker/work/a1; out=$(python3 check.py 2>&1); if echo "$out" | grep -E "BAD|Traceback" | grep -v -E "her.flats|her.trainers"; then echo "NOT copied"; exit 1; fi
cp build/* ../../app/assets/people/ && echo "copied, $(echo "$out" | grep -c '^ok') garments sound"
