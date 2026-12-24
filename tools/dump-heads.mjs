import fs from "node:fs";
globalThis.fetch=async(u)=>{const b=fs.readFileSync(String(u));return new Response(b,{headers:{"content-length":String(b.length)}})};
const {openPack}=await import("/home/claude/maker-p/js/people/data.js");const {Figure}=await import("/home/claude/maker-p/js/people/figure.js");
for(const w of ["her","him"]){const d=await openPack(`/home/claude/maker-p/assets/people/${w}.bin`,()=>{});const f=new Figure(d);f.set?.({});const m=d.meta??f.meta,i=m.bones.indexOf("head");
 const h=[...(d.joints??f.joints).slice(i*6,i*6+3)];console.log(w,Object.keys(d).join(","),h,f.n);
 fs.writeFileSync(`/tmp/new-${w}.pos`,Buffer.from(Float32Array.from(d.pos).buffer));fs.writeFileSync(`/tmp/new-${w}.tri`,Buffer.from(Uint32Array.from(f.tri).buffer));fs.writeFileSync(`/tmp/new-${w}.json`,JSON.stringify({h,k:m.headR??null}));}
