// Plays a game in plain Node, with a pretend AI and no browser. Nothing leaves this computer.
//   node --import <repo>/docs/integration/phase-1b/env.mjs play.mjs seed [seed-war.mjs]
//   node --import <repo>/docs/integration/phase-1b/env.mjs play.mjs jump 7,30,60x2 [answer.json]
// OH_DATA_DIR: the folder of the game (needed: it is written to). OH_REPO: the checkout whose code plays it (this one, when left out).
// CAP=file: every request to the AI, a line each. ACTIONS=file.json (seed): the Actions waiting. V=1: calls nobody here answers.
// `answer.json`: what the pretend AI says to the first skip (events, characterUpdates, warUpdates …); every other skip is a quiet one.
import assert from "node:assert/strict"; import fs from "node:fs";
import url from "node:url"; import path from "node:path";
if(!process.env.OH_DATA_DIR)throw Error("Say where the game is: OH_DATA_DIR=<a folder of its own>.");
const R=(process.env.OH_REPO?path.resolve(process.env.OH_REPO):url.fileURLToPath(new URL("../../../..",import.meta.url))).replace(/\/?$/,"/");
const imp=(p)=>import(R+p);
const JSZip=(await import(R+"node_modules/jszip/lib/index.js")).default;
const db=await imp("server/libraryStore.js");
const {refreshLibraryCatalog}=await imp("src/runtime/library.js");
const {readGameStateBundle,normalizeWorldState,writeCanonicalTurnState}=await imp("src/runtime/gameState.js");
const {worldWithPlayerGroup}=await imp("src/runtime/newGameWorld.js");
const {normalizeStartForm,withPlayerName,startFormLines,startFormValues}=await imp("src/runtime/startForm.js");
const {prepareHouseholdFiling}=await imp("src/Game/AI/householdFiling.js");
const {simulateTimelineJump}=await imp("src/Game/AI/gameplay.js");
const {jumpTargetDate}=await imp("src/runtime/jumpDates.js");
const dl=await imp("src/runtime/debugLog.js");
const id="probe", player="Rowan Marsh"; const [mode,arg,ansf]=process.argv.slice(2);
let target="", calls=[]; const json=(d)=>Response.json(d??null);
globalThis.fetch=async(input,init={})=>{const url=new URL(input,"http://localhost"),p=url.pathname,m=init.method||"GET";
 if(p==="/api/library")return json(db.getLibraryCatalog());
 if(p.startsWith("/api/scenarios/")&&m==="GET"){const a=db.resolveScenarioUploadAsset(p.split("/")[3],p.split("/")[5]);return new Response(fs.readFileSync(a.sourcePath),{headers:{"Content-Type":a.mimeType||"application/octet-stream"}})}
 if(p.startsWith("/api/runtime/json/")){const key=p.split("/").at(-1);if(m==="GET")return json(db.readRuntimeJsonAsset(key).data);if(m==="PUT"){const min=init.headers?.Prefer==="return=minimal";const w=db.writeRuntimeJsonAsset(key,JSON.parse(init.body),{expectedGameId:url.searchParams.get("expectedGameId")??undefined,readBack:!min});return min?new Response(null,{status:204}):json(w.data)}}
 if(p==="/api/runtime/turn-commit"&&m==="PUT")return json(db.writeRuntimeTurnState(JSON.parse(init.body)));
 if(p.endsWith("/parked-turn")&&m==="DELETE"){db.removeGameParkedTurn(id);return json({ok:true})}
 if(process.env.V)console.log("FETCH?",m,p); return new Response("null",{status:404})};
const ans=ansf?JSON.parse(fs.readFileSync(ansf,"utf8")):{};
globalThis.provider=async(prompt,history,opts)=>{calls.push(opts.taskKey);if(process.env.CAP)fs.appendFileSync(process.env.CAP,JSON.stringify([opts.taskKey,prompt,history])+"\n");if(opts.taskKey!=="jumpForward"){console.log("OTHER CALL",opts.taskKey);return {toolInput:{}}}
 return {toolInput:{events:[],stopDate:target,summary:"A quiet time in London.",clearActions:true,characterUpdates:[],scienceUpdates:[],lawUpdates:[],...(calls.length===1?ans:{})}}};
if(mode==="seed"){
 const zip=await JSZip.loadAsync(fs.readFileSync(R+"scenarios/Fate-Rise-to-Power-1.2-Scenario.zip"));const pack=JSON.parse(await zip.file("scenario.json").async("string"));
 for(const a of Object.values(pack.assets))if(a.mode==="file"){const f=zip.file(a.file);a.mode="embedded";if(a.format==="base64"){a.data=await f.async("base64");a.encoding="base64"}else a.data=JSON.parse(await f.async("string"))}
 const sc=db.importScenarioBundle(pack);db.createGame({id,name:id,scenarioId:sc.scenario.id,setActive:true,gamePatch:{country:player},features:{personalScreens:{nativeEvents:false}}});
 await refreshLibraryCatalog({force:true});const b=await readGameStateBundle({force:true});let w=normalizeWorldState(worldWithPlayerGroup(b.world,{name:player,kind:"person"}).world);
 const form=withPlayerName(normalizeStartForm(w.startForm),player);w=(await prepareHouseholdFiling(startFormLines(form,startFormValues(form)).join("\n"),{advisor:true},b.game))(w).world;
 if(arg&&arg.endsWith(".mjs")){const s=await import(url.pathToFileURL(path.resolve(arg)).href);w=await s.default(w,{imp,player,date:b.game.gameDate,file:async(world,text)=>{const r=(await prepareHouseholdFiling(text,{advisor:true},b.game))(world);console.log((r.notes||[]).join("\n"));return r.world}})}
 b.world=w; if(process.env.ACTIONS)b.actions=JSON.parse(fs.readFileSync(process.env.ACTIONS,"utf8"));
 await writeCanonicalTurnState({...b,colors:db.readRuntimeJsonAsset("colors").data},{expectedGameId:id});console.log("SEEDED",b.game.gameDate);
}else if(mode==="jump"){db.setActiveGame(id);await refreshLibraryCatalog({force:true});
 for(const days of arg.split(",").flatMap(x=>{const[a,n]=x.split("x");return Array(+n||1).fill(+a)})){calls=[];const b=await readGameStateBundle({force:true});target=jumpTargetDate(b.game.gameDate,days);const t=Date.now();
  await simulateTimelineJump({days,cannedTurn:false});const a=await readGameStateBundle({force:true});console.log("JUMP",b.game.gameDate,"->",a.game.gameDate,Date.now()-t,"ms",calls.join())}
}else console.log("Say seed or jump: see the top of this file.");
process.exit(0);
