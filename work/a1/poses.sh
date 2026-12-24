#!/bin/bash
# poses.sh name her-outfit him-outfit : every whole-body ready pose, her above, him below
P="stand standhip step kneel kneelone crouch floor sit sitback sitlegs sitknee lieback lieside"; a=()
for w in her him; do o=$2; [ $w = him ] && o=$3
  for p in $P; do case $p in sit*) z="m.place('$w','sofa-left')"; esac; f=1; a+=("window.d_$w??=(await dress('$w',$o),1);m.pose(null);only('$w');$( [[ $p == sit* || $p == lie* ]] && echo "for(const pl of s.places)if(pl.id==='living'){const q=pl.spots.find(x=>x.kind===('${p:0:3}'==='lie'?'lie':'seat'))||pl.spots.find(x=>x.kind==='seat');m.place('$w',q.id)};" )ready('$p','$w');cam('$w',${D:-3.0},${Y:-35},null,${TI:-12})"); done; done
PAGE="work/a1/new/body.html?place=living" W=${W:-330} HH=${HH:-430} T=580 "$(dirname "$0")"/sheet.sh $1 13 "${a[@]}"
