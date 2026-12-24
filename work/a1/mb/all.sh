#!/bin/bash
# the two bodies from the start: shape, fitting, rest, pictures, hair laid on, files. all.sh her him
cd "$(dirname "$0")"; set -e
for w in ${@:-her him}; do python3 register.py $w | tail -4 | cut -c1-200; python3 newbase.py $w | tail -1; [ -n "$NOPAINT" ] || python3 paint.py $w | tail -3; python3 export2.py $w | tail -1; python3 hairmove.py $w | tail -1; done
