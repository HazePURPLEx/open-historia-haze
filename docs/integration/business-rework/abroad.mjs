// node docs/integration/business-rework/abroad.mjs, from the repository root: the proposed climb. A business spreads country by country, on the game's own sums (settleVentures), and its jobs move the country's stats (country.mjs, plan/stats). No AI is called.
import {pathToFileURL} from "node:url";
const R=process.cwd()+"/src/runtime/";const V=await import(R+"ventures.js"),{addGameMonths}=await import(R+"gameDates.js");
const C=await import(process.argv[2]?pathToFileURL(process.argv[2]).href:"./country.mjs");
const fmt=n=>n>=1e9?(n/1e9).toFixed(1)+"bn":n>=1e6?(n/1e6).toFixed(1)+"m":n>=1e3?Math.round(n/1e3)+"k":Math.round(n);
// size: how much bigger or smaller a market than Britain; work: people in work, millions (about, 2016)
export const PLACES={"United Kingdom":[1,31.7],France:[1,26.6],Germany:[1.2,41],"United States":[5,151],China:[4,770],Russia:[.8,72],"Saudi Arabia":[.4,12]};
// what his jobs do to a country's \`jobs\`, for good: by the share of all who work there
export const jobsLift=(staff,work)=>{const p=staff/(work*1e6)*100;return p<=.003?0:Math.min(20,+(20*Math.pow(p/1,.55)).toFixed(1))};
export const climb=(kind,order,years=15,full=.5,extra={})=>{const rows=[{place:order[0],n:1}];let rec={settings:{manager:"JAX"},ventures:[]};const add=(place,when,know)=>{const n=Math.max(1,Math.round(PLACES[place][0]));for(let i=0;i<n;i++)rec.ventures.push({id:place+i,name:place+" "+i,kind,stage:"launched",audience:know,quality:80,auto:true,marketing:"heavy",started:when,...V.usualOf(kind),...extra})};
 add(order[0],"2016-01-01",0);let next=1,d="2016-01-01";const log=[];
 for(let m=1;m<=years*12;m++){const to=addGameMonths("2016-01-01",m);rec=V.settleVentures(rec,d,to,{funds:()=>1e12}).ventures;d=to;const vs=V.normalizeVentures(rec).ventures;const last=vs.filter(v=>v.id.startsWith(order[next-1]));const cap=V.VENTURE_KINDS[kind].holds*V.VENTURE_KINDS[kind].most||V.VENTURE_KINDS[kind].reach;
  if(next<order.length&&last.every(v=>v.audience>=cap*full)){rec=structuredClone(V.normalizeVentures(rec));add(order[next],to,V.VENTURE_KINDS[kind].holds||2000);log.push(`${(m/12).toFixed(1)}y opens in ${order[next]}`);next++}
  if([12,36,60,84,120,180].includes(m)){const by={};let inc=0;for(const v of vs){const p=v.id.replace(/\d+$/,"");by[p]=(by[p]||0)+(v.staff||0);inc+=V.monthlyIncome(v)}log.push(`${m/12}y: ${fmt(Object.values(by).reduce((a,b)=>a+b,0))} staff in ${Object.keys(by).length} countries, £${fmt(inc)}/mo; Britain ${fmt(by["United Kingdom"]||0)} (jobs +${jobsLift(by["United Kingdom"]||0,31.7)})`)}}
 return log};
if(import.meta.url===`file://${process.argv[1]}`){
 for(const k of ["cafe","store","hotel"])console.log(k+"\n   "+climb(k,["United Kingdom","France","Germany","United States","China"]).join("\n   "));
 console.log("jobs lift in Britain:",[100,1000,5000,12000,31700,100000,317000].map(n=>n.toLocaleString("en-GB")+" -> +"+jobsLift(n,31.7)).join(", "));
 console.log("12,000 jobs in Saudi Arabia: +"+jobsLift(12000,12),"| in China: +"+jobsLift(12000,770));
 const UK={growth:58,jobs:68,prices:93,money:52,pay:55,services:62,safety:70,leader:40,trust:47,order:85,unity:66,loyalty:88,trade:75,friends:78,name:74};
 const show=(n,f)=>{const c=C.country(UK);f(c);const o=[];for(let d=1;d<=1095;d++){C.day(c);if([365,1095].includes(d))o.push(Object.keys(C.HEADS).map(h=>h.slice(0,5)+" "+C.headline(c,h).toFixed(0)).join(" "))}console.log(n.padEnd(46),o.join(" | "))};
 show("nothing",()=>{});show("12,000 jobs of his",c=>C.event(c,"jobs",jobsLift(12000,31.7),"lasts"));show("100,000 jobs, and he pays well",c=>{C.event(c,"jobs",jobsLift(1e5,31.7),"lasts");C.event(c,"pay","small","lasts")});
 show("he runs the hospitals (large, services)",c=>C.event(c,"services","large","lasts"));show("and then stops",c=>{C.event(c,"services","-huge","heals");C.event(c,"leader","-medium","heals")});
 show("he lends enough to matter (large, money)",c=>C.event(c,"money","large","lasts"));
}
