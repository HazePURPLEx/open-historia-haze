import fs from "node:fs";const R=new URL("../../../src/runtime/",import.meta.url).href;const {spaceDays}=await import(R+"space/program.js");const {settleSpaceOnly}=await import(R+"space/age/stopped.js");const {monthOfAge}=await import(R+"space/age/money.js");const {fortuneOf}=await import(R+"character.js");const {addGameDays:add}=await import(R+"gameDates.js");const {ageOf}=await import(R+"space/age/record.js");
const {w,on}=JSON.parse(fs.readFileSync(process.argv[2]||new URL("port-day-5124.json",import.meta.url))),H="Zed Smith";
const run=(x,a,b)=>settleSpaceOnly(x,H,a,b,{round:1}).world,f=x=>fortuneOf(x,H);
const a29=run(w,on,"2028-11-29"),a30=run(w,on,"2028-11-30"),b30=run(a29,"2028-11-29","2028-11-30");
console.log("whole to 29",f(a29),"whole to 30",f(a30),"29 then 30",f(b30),"unpaid",ageOf(a29).unpaid,ageOf(a30).unpaid);
let x=w,at=on,prev=f(w);for(let k=0;k<4;k++){}
for(const s of ["2028-11-01","2028-11-15","2028-11-20","2028-11-24","2028-11-25","2028-11-26","2028-11-27","2028-11-28"]){const y=run(run(w,on,s),s,"2028-11-30");console.log("cut once at",s,f(y))}
let last=null;for(let d="2028-11-20";d<="2028-12-03";d=add(d,1)){const v=f(run(w,on,d));if(last!==null)console.log(d,(v-last).toFixed(2));last=v}
