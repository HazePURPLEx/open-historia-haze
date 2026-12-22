import {execSync} from "child_process"; import fs from "fs"; import path from "path";
import * as B from "/home/claude/ohh-atlas/src/runtime/bundleFiles.js";
const d="/tmp/u66"; execSync(`rm -rf ${d}; mkdir ${d}; unzip -q /home/claude/ohh-atlas/scenarios/Fate-London-Roboticist-6.6-Scenario.zip -d ${d}`);
let b=JSON.parse(fs.readFileSync(d+"/scenario.json"));

const files=new Map(); for(const f of fs.readdirSync(d+"/assets")) files.set("assets/"+f,new Uint8Array(fs.readFileSync(d+"/assets/"+f)));
const r=await B.restoreBundleFiles(b,{has:n=>files.has(n),bytes:async n=>files.get(n),text:async n=>new TextDecoder().decode(files.get(n))}).catch(e=>{console.log("ERR",e.message);return null});
if(r){const post=async(u,x,m="POST")=>{const q=await fetch("http://localhost:3131"+u,{method:m,headers:{"content-type":"application/json"},body:JSON.stringify(x)});const t=await q.text();return [q.status,t]};
 const [s,t]=await post("/api/scenarios/import",r); console.log(s,t.slice(0,200)); const id=(JSON.parse(t).scenario??JSON.parse(t)).id; const [s2,t2]=await post("/api/games",{scenarioId:id,name:"red",country:"United Kingdom"}); console.log(s2,t2.slice(0,300)); const gid=(JSON.parse(t2).game??JSON.parse(t2)).id; console.log("game",gid,(await post("/api/games/active",{gameId:gid},"PUT"))[0]);fs.writeFileSync("/tmp/gid",gid||"")}
