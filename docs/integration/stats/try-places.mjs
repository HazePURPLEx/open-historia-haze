// node docs/integration/stats/try-places.mjs
import {REAL,startOf,TRENDS,SHOWN,lightStart} from "./places.mjs";import {country,day,event,headline,HEADS,KEYS,inCrisis,PARTS} from "./country.mjs";
const H=Object.keys(HEADS);console.log("".padEnd(15),KEYS.map(k=>k.slice(0,6).padEnd(7)).join(""));
for(const p in REAL){const s=startOf(p);console.log(p.padEnd(15),KEYS.map(k=>String(s[k]).padEnd(7)).join(""),"|",H.map(h=>h.slice(0,4)+" "+headline(country(s),h).toFixed(0)).join(" "),"| scenario",REAL[p].support,REAL[p].stability,"|",SHOWN.jobs(s.jobs))}
let light=0;for(let a=5;a<=95;a+=5)for(let b=5;b<=95;b+=5){const c=country(lightStart({support:a,stability:b}));if(Math.abs(headline(c,"support")-a)>1||Math.abs(headline(c,"stability")-b)>1)light++}console.log("light way off by more than 1:",light,"of 361");
console.log("\nleft alone with its trends: day 0, 1 year, 2 years, 3 years; first crisis");
for(const p in REAL){const c=country(startOf(p),TRENDS[p]||[]);const o=[H.map(h=>headline(c,h).toFixed(0)).join("/")];let cr="";for(let d=1;d<=1095;d++){day(c);if(!cr)for(const k of KEYS)if(inCrisis(c,k)){cr=k+" on day "+d;break}if(d%365===0)o.push(H.map(h=>headline(c,h).toFixed(0)).join("/"))}console.log(p.padEnd(15),o.join("  "),"|",cr||"none")}
console.log("\na losing war, a medium knock to the leader each month: crisis on day");
for(const p in REAL){const c=country(startOf(p),TRENDS[p]||[]);let at=0;for(let d=0;d<1500&&!at;d++){if(d%30===0)event(c,"leader","-medium","heals");day(c);if(inCrisis(c,"leader"))at=d+1}console.log("  "+p.padEnd(15),at||"never")}
