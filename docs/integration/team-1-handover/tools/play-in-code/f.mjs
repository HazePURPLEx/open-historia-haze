// f.mjs <scriptfile.mjs>: default export async (T)
import fs from "node:fs"; const R="/home/user/open-historia-haze/"; const imp=(p)=>import(R+p);
globalThis.provider=()=>{throw Error("ai")}; globalThis.fetch=async()=>new Response("null",{status:404});
const {prepareHouseholdFiling}=await imp("src/Game/AI/householdFiling.js"); const {normalizeWorldState}=await imp("src/runtime/gameState.js"); const c=await imp("src/runtime/character.js");
const D=process.env.D||"/tmp/h/r0"; const base=normalizeWorldState(JSON.parse(fs.readFileSync(D+"/games/probe/world.json"))), game=JSON.parse(fs.readFileSync(D+"/games/probe/game.json"));
const player="Rowan Marsh"; const date=game.gameDate;
const file=async(w,text)=>{const r=(await prepareHouseholdFiling(text,{advisor:true},game))(w);return r};
const f2=(w)=>c.fortuneOf(w,player);
const T={imp,base,game,player,date,file,c,f2,norm:normalizeWorldState,
 run:async(text,w=base)=>{for(const line of text.trim().split("\n")){const b=f2(w),cash=w.character.cash;const r=await file(w,line);console.log("»",line,"\n   ",(r.notes||[]).join("; ")||"(NO NOTE)", f2(r.world)!==b?`£${(f2(r.world)-b).toFixed(2)}`:"", r.world.character.cash!==cash?`cash ${(r.world.character.cash-cash).toFixed(2)}`:"", r.reply?.trim()?`REPLY: ${r.reply.trim().slice(0,200)}`:"");w=r.world}return w}};
await (await import(process.argv[2])).default(T);
