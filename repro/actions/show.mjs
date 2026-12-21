// node show.mjs <after.json> "<card name>,<card name>": what a skip left in the records.
import fs from "node:fs"; const a=JSON.parse(fs.readFileSync(`${process.argv[2]}`,"utf8")); const w=a.world;
console.log("date",a.game.gameDate,"| actions left:",(a.actions||[]).map(x=>[x.id,x.status,x.overdue||false].join(":")).join(" "));
console.log("events:",a.events.filter(e=>e.date>="2016-01-01").map(e=>`${e.date} ${e.title} [${(e.impacts?.actionIds||[]).join(",")}]`).join("\n        "));
const names=(process.argv[3]||"").split(",").filter(Boolean); for (const n of names){const p=(w.circle?.people||[]).find(p=>p.name===n); console.log("  card",n,p?`${p.group}/${p.stage}/${p.status}/${p.role||""}`:"NONE");}
console.log("girlfriends",(w.household?.girlfriends||[]).map(g=>g.name),"brides",(w.household?.brides||[]).map(g=>g.name));
console.log("deals",(w.deals?.deals||[]).map(d=>[d.with,d.status,d.ready]),"press",(w.deals?.press||[]).map(d=>[d.outlet||d.build,d.status]),"floats",(w.deals?.floats||[]).length,"offers",(w.deals?.offers||[]).map(o=>o.status));
console.log("values",JSON.stringify(w.person?.values),"home",w.person?.home,w.person?.at); console.log("businesses",(w.character?.businesses||[]).map(b=>[b.name,b.status,b.stake,b.value,b.bank,(b.directors||[]).map(d=>d.name+"/"+d.role)])); console.log("items",(w.character?.possessions||[]).map(b=>b.name).join("; ").slice(0,300)); console.log("ledger",JSON.stringify((w.character?.ledger||[]).slice(-6)));
const sum=(x)=>JSON.stringify(x??null).slice(0,400); console.log("laws",sum(w.laws));
