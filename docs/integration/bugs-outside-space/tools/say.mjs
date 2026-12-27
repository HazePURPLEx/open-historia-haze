// Files Advisor record lines on a game that play.mjs made, and saves it. No AI.
//   OH_DATA_DIR=<folder> node --import <repo>/docs/integration/phase-1b/env.mjs say.mjs "[ARMY] do: march | country: Namibia | name: all"
import fs from "node:fs"; import url from "node:url";
const R=url.fileURLToPath(new URL("../../../../",import.meta.url)), imp=(p)=>import(R+p), D=process.env.OH_DATA_DIR+"/games/probe/";
globalThis.provider=()=>{throw Error("ai")}; globalThis.fetch=async()=>new Response("null",{status:404});
const {prepareHouseholdFiling}=await imp("src/Game/AI/householdFiling.js"), {normalizeWorldState}=await imp("src/runtime/gameState.js");
const game=JSON.parse(fs.readFileSync(D+"game.json")); let world=normalizeWorldState(JSON.parse(fs.readFileSync(D+"world.json")));
for(const line of process.argv.slice(2)){const done=(await prepareHouseholdFiling(line,{advisor:true},game))(world);console.log("»",line,"\n  ",(done.notes||[]).join("; ")||"(nothing saved)",done.reply?.trim()?"SAID: "+done.reply.trim().slice(0,400):"");world=done.world}
fs.writeFileSync(D+"world.json",JSON.stringify(world));
