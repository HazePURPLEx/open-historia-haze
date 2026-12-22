// node repro/stats-drift.mjs <folder holding model.mjs from plan/stats, docs/integration/stats>: how long a law or a push lasts in the country sums. No AI is called.
import {pathToFileURL} from "node:url"; const {month,K}=await import(pathToFileURL(process.argv[2]+"/model.mjs")); const rest={economy:60,living:62,support:42,stability:80,military:60,influence:70};
const run=(s,n,push={},r=rest)=>{for(let i=0;i<n;i++)s=month(s,r,push);return s}; const f=x=>x.toFixed(1);
let s=run({...rest},24); console.log("Britain left alone, 24 months:",K.map(k=>k+" "+f(s[k])).join(", "));
for(const [t,v] of [["large law, Support +6",6],["huge, Support +12",12]]){const o=[];let x={...rest,support:rest.support+v};o.push(f(x.support-42));for(let m=1;m<=12;m++){x=month(x,rest);if([1,3,6,12].includes(m))o.push(`${m}mo ${f(x.support-42)}`)}console.log(t,"->",o.join("  "))}
{const r={...rest,support:48};const x=run({...rest},12,{},r);console.log("same law moving its home by 6 instead, after 12 months: Support",f(x.support),"Stability",f(x.stability))}
let n=0,x={...rest};while(x.support>25&&n<60){x.support-=6;x=month(x,rest);n++}console.log("one 'large' against the government every month: Support settles at",f(run2(6)),"| huge every month:",f(run2(12)));
function run2(v){let y={...rest};for(let i=0;i<60;i++){y.support-=v;y=month(y,rest)}return y.support}
{let y={...rest,support:15};const o=[];for(let m=0;m<=8;m++){o.push(f(y.stability));y=month(y,rest)}console.log("Support falls to 15 once: Stability by month",o.join(" "))}
