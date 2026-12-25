import fs from "node:fs";
const G=new URL("../../",import.meta.url).pathname;
globalThis.fetch=async(u)=>{const b=fs.readFileSync(String(u));return new Response(b,{headers:{"content-length":String(b.length)}})};
const {openPack}=await import(G+"src/SceneMaker/js/people/data.js");const {Figure}=await import(G+"src/SceneMaker/js/people/figure.js");
for(const w of ["her","him"]){const d=await openPack(G+`public/scene-maker/assets/people/${w}.bin`,()=>{});const f=new Figure(d);f.set({});const m=d.meta,i=m.bones.indexOf("head"),h=[...d.joints.slice(i*6,i*6+3)];
 const out={h,bones:m.bones,joints:[...d.joints],eyes:m.eyes,land:m.land,n:f.n};
 const put=(k,a,T)=>fs.writeFileSync(`${w}.${k}`,Buffer.from(T.from(a).buffer));
 put("pos",d.pos,Float32Array);put("tri",f.tri,Uint32Array);put("headV",d.headV,Uint32Array);put("headI",d.headI,Uint32Array);put("headUv",d.headUv,Uint32Array);put("headScalp",d.headScalp,Uint8Array);put("headBeard",d.headBeard,Uint8Array);
 put("rest",f.restNor??f.nor,Float32Array);
 fs.writeFileSync(`${w}.json`,JSON.stringify(out));console.log(w,Object.keys(d).join(","),h,f.n,d.headV.length,d.headI.length/3,m.eyes.left.at,JSON.stringify(Object.fromEntries(Object.entries(m.land).map(([k,v])=>[k,v.at]))))}
for(const f of fs.readdirSync(G+"public/scene-maker/assets/people").filter(f=>/hair-/.test(f))){const d=await openPack(G+"public/scene-maker/assets/people/"+f);console.log(f,Object.keys(d).join(","),"pts",d.pos.length/3,"tris",d.I.length/3,"edge",d.edge?.length,JSON.stringify(d.meta))}
