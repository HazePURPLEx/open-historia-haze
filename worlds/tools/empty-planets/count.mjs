const R="/home/user/open-historia-haze/src/";
const { STARS, worldsRound } = await import(R+"runtime/space/age/stars.js");
const { placeAt } = await import(R+"runtime/space/places.js");
const { typeOf } = await import(R+"Game/Space/world/worldTypes.js");
const { ordinaryOf } = await import(R+"Game/Space/open/ordinary.js");
const { homeWorlds } = await import(R+"runtime/space/age/homes.js");
const { themeOf } = await import(R+"runtime/space/age/worldThemes.js");
const homes=new Set(homeWorlds()), n={}, ex={};
let all=0;
for (const s of STARS) for (const w of worldsRound(s.key)) { const p=placeAt(w.key); if(!p) continue; all++; const t=typeOf(p); const o=ordinaryOf(w.key); const cat=p.kind==="giant"?"giant":homes.has(w.key)?"home":themeOf(w.key)?"theme":"ordinary"; const k=cat+" / "+p.kind+" / "+(cat==="ordinary"||cat==="giant"?t.name||t.globe:""); n[k]=(n[k]||0)+1; (ex[k]||=[]).push(w.key); }
console.log(STARS.length,"stars",all,"worlds"); for (const [k,v] of Object.entries(n).sort()) console.log(v,k,ex[k].slice(0,3).join(" "));
console.log(JSON.stringify(placeAt(ex["ordinary / rock / red desert"][0])).slice(0,1500));
