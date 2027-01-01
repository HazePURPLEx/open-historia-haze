import fs from "node:fs"; import http from "node:http";
const M="/tmp/fe/scripts/space-age/made-worlds/"; const { serve, browse, watched } = await import(M+"shoot.mjs"); const { madeOf } = await import("/tmp/fe/src/Game/Space/made/ofPlace.js");
fs.mkdirSync("/tmp/forge/www",{recursive:true}); const {url}=await serve("/tmp/forge/www","alienPage.js"); const b=await browse(), p=await watched(b,url);
const Fn=Object.getPrototypeOf(async()=>{}).constructor;
http.createServer((q,r)=>{let t="";q.on("data",d=>t+=d);q.on("end",async()=>{let o;try{o=await new Fn("p","fs","madeOf","b",t)(p,fs,madeOf,b);}catch(e){o="FAIL "+(e.stack||e).slice(0,1500);}r.end((typeof o==="string"?o:JSON.stringify(o)??"ok")+"\n");});}).listen(4800,()=>console.log("ready"));
