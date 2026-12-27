import fs from "node:fs";const R=new URL("../../../src/runtime/",import.meta.url).href;
const {settleSpaceOnly}=await import(R+"space/age/stopped.js"),{fortuneOf}=await import(R+"character.js"),{addGameDays:add,diffGameDays:diff}=await import(R+"gameDates.js");
const {w,on}=JSON.parse(fs.readFileSync(new URL("trade-days-9484.json",import.meta.url))),H="Zed Smith",run=(x,a,b)=>settleSpaceOnly(x,H,a,b,{round:1}).world,f=x=>fortuneOf(x,H),J=JSON.stringify;
const D=(a,b,p="")=>J(a)===J(b)?[]:a&&b&&typeof a=="object"&&typeof b=="object"?[...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>D(a[k],b[k],p+"."+k)):[`${p}: ${J(a)?.slice(0,110)} | ${J(b)?.slice(0,110)}`];
let x=w;for(let d=on;d<"2025-09-28";){const n=add(d,1);x=run(x,d,n);d=n}
for(const [d,n] of [["2025-09-28","2025-09-29"],["2025-09-29","2025-09-30"],["2025-09-30","2025-10-01"],["2025-10-01","2025-10-02"]]){const y=run(x,d,n);console.log("\n"+n,"daily +",(f(y)-f(x)).toFixed(0),"whole",(f(run(w,on,n))-f(run(w,on,d))).toFixed(0));console.log(D(x.hisSpace,y.hisSpace).filter(s=>!/\.on:|pence/.test(s)).slice(0,25).join("\n"));x=y}
for(const s of ["2025-03-01","2025-09-01","2025-09-24","2025-09-26","2025-09-29"])console.log("cut once",s,(f(run(run(w,on,s),s,"2025-10-05"))-f(run(w,on,"2025-10-05"))).toFixed(0));
console.log(J(w.hisSpace.age.ports||w.hisSpace.ports||"").slice(0,400));
