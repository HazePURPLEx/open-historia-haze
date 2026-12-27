// What a game stands at: his bank, his army and its wars, what changed in the last skip, and its last events. No AI.
//   OH_DATA_DIR=<folder> node --import <repo>/docs/integration/phase-1b/env.mjs show.mjs
import fs from "node:fs"; import url from "node:url";
const R=url.fileURLToPath(new URL("../../../../",import.meta.url)), imp=(p)=>import(R+p), D=process.env.OH_DATA_DIR+"/games/probe/", read=(f)=>JSON.parse(fs.readFileSync(D+f));
globalThis.fetch=async()=>new Response("null",{status:404});
const {normalizeWorldState}=await imp("src/runtime/gameState.js"), told=await imp("src/runtime/warsTold.js"), his=await imp("src/runtime/hisPart.js");
const game=read("game.json"), world=normalizeWorldState(read("world.json"));
console.log(game.gameDate,"round",game.round,"bank",world.person.values.fortune);
console.log("ARMY  [name, how many, free, condition]",JSON.stringify(his.forcesOf(world,{date:game.gameDate}).map((one)=>[one.name,one.count,one.free,one.condition])),"ORDERS",JSON.stringify(world.warOrders||[]).slice(0,600));
for(const card of told.warCards(world)) if(!card.told||card.yours.length) console.log("WAR ",card.title,"|",card.how,"|",card.yours.map((one)=>one.text).join(", "));
console.log("CHANGED",JSON.stringify(world.whatChanged||null).slice(0,1500));
const events=(part)=>(Array.isArray(part)?part.flatMap(events):part&&typeof part==="object"?(part.title&&part.date?[part]:Object.values(part).flatMap(events)):[]);
for(const one of events(read("storage/events.json")).slice(-6)) console.log("EVENT",one.date,one.title);
