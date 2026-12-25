#!/bin/bash
# Only how smooth everything is, all 15 scenes and four couples: jumps.sh <out folder> [game folder to measure]. About three minutes on two cores.
here=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; export LAB_DIR=${2:-$here/../..}
for p in usual tallshort shorttall broad; do echo $p; done | xargs -P 2 -I{} sh -c "node $here/measure.mjs $1/{}.json '' {} 99 > $1/{}.txt 2>&1"
node -e '
const fs=require("fs"),d=process.argv[1],R=["usual","tallshort","shorttall","broad"].flatMap((p)=>JSON.parse(fs.readFileSync(`${d}/${p}.json`)));
for (const k of ["hand","elbow","tip","knee","ankle","hips","head"]) { const l=R.map((r)=>({v:(r.jump[k]?.v||0)*1000,w:`${r.scene} ${r.pair} ${r.jump[k]?.t}${r.jump[k]?.b?"her":"him"}`})).sort((a,b)=>b.v-a.v); console.log(k.padEnd(6),"over 30:",String(l.filter((x)=>x.v>30).length).padStart(2)," over 20:",String(l.filter((x)=>x.v>20).length).padStart(2)," worst:",l.slice(0,5).map((x)=>`${x.v.toFixed(0)} (${x.w})`).join(", ")); }
for (const k of ["ballunder","slide"]) { const l=R.map((r)=>({v:(r.m[k]?.max||0)*1000,w:`${r.scene} ${r.pair} ${r.m[k]?.t}`})).sort((a,b)=>b.v-a.v); console.log(k.padEnd(9),"worst:",l.slice(0,6).map((x)=>`${x.v.toFixed(0)} (${x.w})`).join(", ")); }
console.log("a frame", (R.reduce((s,r)=>s+r.frame,0)/R.length).toFixed(3),"ms")' "$1"
