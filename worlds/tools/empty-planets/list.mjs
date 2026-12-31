const R="/home/user/open-historia-haze/src/";
const { STARS, worldsRound } = await import(R+"runtime/space/age/stars.js"), { placeAt } = await import(R+"runtime/space/places.js"), { typeOf } = await import(R+"Game/Space/world/worldTypes.js"), { homeWorlds } = await import(R+"runtime/space/age/homes.js"), { themeOf } = await import(R+"runtime/space/age/worldThemes.js");
const homes=new Set(homeWorlds()), by={}; for (const s of STARS) for (const w of worldsRound(s.key)) { const p=placeAt(w.key); if(!p||p.kind==="giant"||homes.has(w.key)||themeOf(w.key)) continue; const t=typeOf(p); (by[t.name||w.key]||=[]).push(`${w.key}/${p.bars?.[0]??0}`); }
for (const [k,v] of Object.entries(by)) console.log(k,":",v.join(" "));
