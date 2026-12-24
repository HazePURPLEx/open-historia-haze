#!/bin/bash
# sl.sh name who keys... : each slider at its two ends
n=$1; w=$2; shift 2; a=("only('$w');m.pose(null);ready('stand','$w');m.set('$w','head','head','look','ahead');$PRE;cam('$w',${D:-3.6},${Y:-25},${H:-.88},2)")
for k in "$@"; do for v in -1 1; do if [ $k = height ]; then q=$( [ $w = her ] && echo $((v<0?150:188)) || echo $((v<0?160:205)) ); elif [ $k = all ]; then q=""; else q=$v; fi
  sh="{$k:$q}"; [ $k = all ] && sh="Object.fromEntries(['weight','muscle','shoulders','bust','chest','arms','waist','hips','bum','thighs','calves','stomach','neck','legs'].map(x=>[x,$v]))"
  a+=("p.$w.setShape($sh);m.pose(null);ready('stand','$w');m.set('$w','head','head','look','ahead');cam('$w',${D:-3.6},${Y:-25},${H:-.88},2)"); done; done
cd "$(dirname "$0")"; T=580 ./sheet.sh $n ${C:-9} "${a[@]}"
