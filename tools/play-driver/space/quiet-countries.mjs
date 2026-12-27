import {gunzipSync} from "node:zlib";import fs from "fs";const R=new URL("../../../src/runtime/",import.meta.url).href;const {settleSpace}=await import(R+"space/program.js"),{asksOf}=await import(R+"space/age/programmes.js"),{addGameDays:add}=await import(R+"gameDates.js"),{withChoice,choicesOf}=await import(R+"space/age/choices.js"),{waitingFor}=await import(R+"waiting.js");
const HIM="Rowan Marsh",mode=process.argv[2],T=Date.now();let w=JSON.parse(gunzipSync(fs.readFileSync(new URL("quiet-countries.json.gz",import.meta.url)))),on="2016-05-05",tally={},saved=0,m=0;
for(;m<48&&Date.now()-T<50000;m++){
 const open=choicesOf(w).open;for(const c of (mode==="answer"?open:m===0?open:[])){tally[c.kind]=(tally[c.kind]||0)+1;const r=withChoice(w,HIM,c.id,c.kind==="runner"?"robots":c.kind==="wish"?"no":c.kind==="sea"?"Blue":c.finds?.[0],{date:on,round:2});if(r.problem)console.log(c.id,r.problem);w=r.world}
 const n=add(on,30);w=settleSpace(w,HIM,on,n,{round:2}).world;on=n;
 if(asksOf(w).length){if(!saved){saved=1;console.log("first ask",on,JSON.stringify(asksOf(w)));}}
}
console.log(mode,"months",m,"to",on,"choices answered",tally,"asks open",asksOf(w).length,"waiting",waitingFor(w,{date:on}).map(x=>x.id).join(", "));
