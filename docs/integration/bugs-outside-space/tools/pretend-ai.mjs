// A pretend AI for the built game: an "OpenAI Compatible" provider on http://localhost:4556/v1 that answers every task with the emptiest
// answer its schema allows, so a skip is a quiet one.   node pretend-ai.mjs [folder]
// In the folder (./pretend, when left out) it keeps every request (req/001.json …) and a log, and reads what it should say:
//   skip.json    laid over the answer to a skip (events, characterUpdates …)
//   rostra.json  laid over the answer that settles posts on Rostra (posts, reactions, follows, trends)
//   reply.txt    said once, as the Advisor's next words, record lines and all; then it is renamed used.txt
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const dir=path.resolve(process.argv[2]||"pretend"); fs.mkdirSync(dir+"/req",{recursive:true});
let n=0;
const fill=(s,k,ctx)=>{ if(!s) return null; if(s.const!==undefined) return s.const; if(s.enum) return s.enum[0]; if(k==="stopDate") return ctx.target;
 const u=s.anyOf||s.oneOf; if(u) return fill(u[0],k,ctx); const t=Array.isArray(s.type)?s.type[0]:s.type;
 if(t==="object"){const o={};for(const r of s.required||[])o[r]=fill(s.properties?.[r],r,ctx);return o} if(t==="array")return [];
 if(t==="boolean")return k==="clearActions"; if(t==="number"||t==="integer")return s.minimum??0; if(t==="null")return null; return /summary|text|message|reply|narr|story|scene/i.test(k)?"A quiet time in London. She smiles and asks how your day was.":"Quiet"; };
http.createServer((q,r)=>{let b="";q.on("data",d=>b+=d);q.on("end",()=>{r.setHeader("access-control-allow-origin","*");r.setHeader("access-control-allow-headers","*");if(q.method==="OPTIONS")return r.end();
 r.setHeader("content-type","application/json"); if(q.url.endsWith("/models"))return r.end(JSON.stringify({data:[{id:"pretend"}]}));
 let j={};try{j=JSON.parse(b)}catch{} n++; fs.writeFileSync(`${dir}/req/${String(n).padStart(3,"0")}.json`,b);
 const all=JSON.stringify(j.messages||""); const m=[...all.matchAll(/(?:stopDate[^0-9]{0,60}|to |until |target[^0-9]{0,30})(\d{4,5}-\d\d-\d\d)/g)].map(x=>x[1]).sort(); const ctx={target:m.at(-1)};
 const tool=j.tools?.[0]?.function, sch=tool?.parameters||j.response_format?.json_schema?.schema; let out=sch?fill(sch,"",ctx):null; for(const [when,file] of [[sch?.properties?.reactions,"rostra.json"],[tool?.name==="submit_jump_result","skip.json"]]) if(when&&fs.existsSync(`${dir}/${file}`)) out={...out,...JSON.parse(fs.readFileSync(`${dir}/${file}`,"utf8"))};
 fs.appendFileSync(dir+"/log.txt",`${n} ${tool?.name||j.response_format?.type||"plain"} ${b.length} target ${ctx.target} stream ${j.stream}\n`);
 const say=fs.existsSync(dir+"/reply.txt")&&!(sch&&/events/.test(JSON.stringify(sch.required||"")))?fs.readFileSync(dir+"/reply.txt","utf8"):""; if(say)fs.renameSync(dir+"/reply.txt",dir+"/used.txt"); const text=say?say:out?JSON.stringify(out):"She smiles and says hello. It is a quiet evening.";
 const wantTool=!(say&&!sch?.properties?.reply)&&tool&&j.tool_choice!=="none"; const msg=wantTool?{role:"assistant",content:null,tool_calls:[{id:"c"+n,type:"function",index:0,function:{name:tool.name,arguments:text}}]}:{role:"assistant",content:text};
 if(j.stream){r.setHeader("content-type","text/event-stream");r.write("data: "+JSON.stringify({id:"x",model:"pretend",choices:[{index:0,delta:msg}]})+"\n\n");r.write("data: "+JSON.stringify({choices:[{index:0,delta:{},finish_reason:wantTool?"tool_calls":"stop"}]})+"\n\n");return r.end("data: [DONE]\n\n")}
 r.end(JSON.stringify({id:"x",model:"pretend",choices:[{index:0,message:msg,finish_reason:wantTool?"tool_calls":"stop"}],usage:{prompt_tokens:10,completion_tokens:10}}))})}).listen(4556,"127.0.0.1",()=>console.log("ready on 4556"));
