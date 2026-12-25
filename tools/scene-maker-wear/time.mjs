//   node tools/scene-maker-wear/time.mjs spec.json
// The people without a picture: how long each thing takes to make, and whether any number in it is broken
import fs from "fs"; import { fileURLToPath } from "url"; const G=fileURLToPath(new URL("../..",import.meta.url)).replace(/\/$/,"");
globalThis.fetch=async(u)=>{const f=String(u).replace("file://","");const b=fs.readFileSync(f);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length),blob:async()=>({size:1})}};
globalThis.createImageBitmap=async()=>({width:4,close(){}});globalThis.OffscreenCanvas=class{getContext(){return{drawImage(){},getImageData(){return{data:new Uint8ClampedArray(64)}}}}};
const {loadPeople}=await import(G+"/src/SceneMaker/js/people/people.js"); const lib=await loadPeople({base:G+"/public/scene-maker/assets/"});
const spec=JSON.parse(fs.readFileSync(process.argv[2]));
for(const o of spec){const p=lib.create(o.who);await p.settled;const s=o.look;await p.setLook({...s,wear:{...s.wear,hat:"none",scarf:"none",gloves:"none",belt:"none",watch:"none",necklace:"none"}});let t=performance.now();p.setShape(o.shape);const base=performance.now()-t;t=performance.now();await p.setLook(s);const look=performance.now()-t;t=performance.now();p.setShape(o.shape);const sh=performance.now()-t;
 let v=0,bad=0;for(const [k,x] of Object.entries(p.small))for(const q of x.parts){v+=q.pos.length/3;for(const a of [q.pos,q.nor,q.sw])for(const n of a)if(!Number.isFinite(n))bad++;}
 console.log(o.say,"| points",v,"bad",bad,"| setShape",base.toFixed(0),"->",sh.toFixed(0),"ms, look",look.toFixed(0),Object.keys(p.small).join());p.dispose();}
process.exit(0);
