// A kept game as the folder size.mjs reads: node --import ./docs/integration/phase-1b/env.mjs save-folder.mjs <repo> <a copy of a data folder with a game "measure"> <out folder>
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const [root,data,out]=process.argv.slice(2); process.env.OH_DATA_DIR=data;
const db=await import(pathToFileURL(path.join(root,"server/libraryStore.js")).href); db.setActiveGame("measure");
fs.mkdirSync(out,{recursive:true});
for(const k of ["game","world","events","actions","chat","advisor","snapshots","colors","stats","tags","flags","prompts"]){ try{ fs.writeFileSync(path.join(out,k+".json"),JSON.stringify(db.readRuntimeJsonAsset(k).data)); }catch(e){} }
// The scenario beside it: without it size.mjs measures one person's life as a country's game.
const scenarios=path.join(data,"scenarios"), at=JSON.parse(fs.readFileSync(path.join(data,"games/measure/game-instance.json"))).scenarioId;
for(const f of ["scenario.json","regions.geojson","cities.geojson"]){ const from=path.join(scenarios,at||"",f); if(!fs.existsSync(from)) continue;
 if(f==="scenario.json") fs.writeFileSync(path.join(out,f),JSON.stringify({scenario:JSON.parse(fs.readFileSync(from))})); else fs.copyFileSync(from,path.join(out,f)); }
if(!fs.existsSync(path.join(out,"scenario.json"))) console.log("No scenario.json beside this game: copy it in by hand.");
process.exit(0);
