// Advisor lines filed on a kept game, with what the reply says was saved: OH_DATA_DIR=<dir> node --import ./docs/integration/phase-1b/env.mjs
// docs/integration/ai-text/tools/file-lines.mjs <dir, a copy with a game "measure"> <countries he is made to lead, or -> "<line>" ...
import fs from "node:fs";
const R=`${process.env.LIFE_ROOT || process.cwd()}/`, imp=(p)=>import(R+p), [dir,lead,...lines]=process.argv.slice(2);
globalThis.provider=()=>{throw Error("ai")}; globalThis.fetch=async()=>new Response("null",{status:404});
const {prepareHouseholdFiling}=await imp("src/Game/AI/householdFiling.js"); const {normalizeWorldState}=await imp("src/runtime/gameState.js");
const {countriesHeLeads}=await imp("src/runtime/leadersChanged.js");
const G=`${dir}/games/measure`, raw=JSON.parse(fs.readFileSync(G+"/world.json")), game=JSON.parse(fs.readFileSync(G+"/game.json"));
if(lead) for(const c of lead.split(",").filter(x=>x!=="-")) raw.politicalActors.byPolity[c].government.headOfGovernment={...(typeof raw.politicalActors.byPolity[c].government.headOfGovernment==="object"?raw.politicalActors.byPolity[c].government.headOfGovernment:{}),name:"Rowan Marsh"};
let w=normalizeWorldState(raw); console.log("leads",countriesHeLeads(w,"Rowan Marsh"));
for(const l of lines){const r=await (await prepareHouseholdFiling(l,{advisor:true},game))(w); console.log("»",l,"\n  notes:",r.notes,"\n  reply:",JSON.stringify(r.reply)); w=r.world;}
console.log("kept:",JSON.stringify((w.government?.institutions||[]).map(e=>[e.name,e.status,e.country,e.quiet,e.deeds])));
fs.writeFileSync(G+"/world.json",JSON.stringify(w));
