#!/bin/bash
# the two bodies from the start: shape, fitting, rest, what the clothes need, the lowest layer, what is cut away under it, pictures, files, hair. all.sh her him
cd "$(dirname "$0")"; set -e
for w in ${@:-her him}; do python3 register.py $w | grep "rest off" ; python3 newbase.py $w | tail -1; rm -f ../cache_new/*_$w.np*; python3 tobody.py $w; done
(cd ..; NEW=1 python3 fields.py ${@:-her him}; NEW=1 python3 wardrobe.py cut 2>&1 | grep left)
for w in ${@:-her him}; do python3 tobody.py $w; [ -n "$NOPAINT" ] || python3 paint.py $w | tail -3; python3 export2.py $w | tail -1; python3 hairmove.py $w | tail -1; done
