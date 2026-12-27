// A pretend AI, for playing the game without paying for one: it answers every request at once, with nothing in it. An OpenAI-compatible server on 4555.
// Every request is kept in <folder>/req/NNN.json, which is also how to see what the AI is told. See docs/integration/space-age/next/playing.md.
//
//   OH_PLAY=/tmp/oh-play node scripts/space-age/play/pretend-ai.mjs
import http from "node:http"; import fs from "node:fs";
const DIR=process.env.OH_PLAY||"/tmp/oh-play"; fs.mkdirSync(`${DIR}/req`,{recursive:true});
let n=0;
const fill=(s,k,ctx)=>{ if(!s) return null; if(s.const!==undefined) return s.const; if(s.enum) return s.enum[0]; if(k==="stopDate") return ctx.target;
 const u=s.anyOf||s.oneOf; if(u) return fill(u[0],k,ctx); const t=Array.isArray(s.type)?s.type[0]:s.type;
 if(t==="object"){const o={};for(const r of s.required||[])o[r]=fill(s.properties?.[r],r,ctx);return o} if(t==="array")return [];
 if(t==="boolean")return k==="clearActions"; if(t==="number"||t==="integer")return s.minimum??0; if(t==="null")return null; return /summary|text|message|reply|narr|story|scene/i.test(k)?"A quiet time in London. She smiles and asks how your day was.":"Quiet"; };
http.createServer((q,r)=>{let b="";q.on("data",d=>b+=d);q.on("end",()=>{r.setHeader("access-control-allow-origin","*");r.setHeader("access-control-allow-headers","*");if(q.method==="OPTIONS")return r.end();
 r.setHeader("content-type","application/json"); if(q.url.endsWith("/models"))return r.end(JSON.stringify({data:[{id:"pretend"}]}));
 let j={};try{j=JSON.parse(b)}catch{} n++; fs.writeFileSync(`${DIR}/req/${String(n).padStart(3,"0")}.json`,b);
 const all=JSON.stringify(j.messages||""); const m=[...all.matchAll(/(?:stopDate[^0-9]{0,60}|to |until |target[^0-9]{0,30})(\d{4,5}-\d\d-\d\d)/g)].map(x=>x[1]).sort(); const ctx={target:m.at(-1)};
 const tool=j.tools?.[0]?.function, sch=tool?.parameters||j.response_format?.json_schema?.schema; const out=sch?fill(sch,"",ctx):null;
 fs.appendFileSync(`${DIR}/ai.log`,`${n} ${tool?.name||j.response_format?.type||"plain"} ${b.length} target ${ctx.target} stream ${j.stream}\n`);
 const text=out?JSON.stringify(out):"She smiles and says hello. It is a quiet evening.";
 const wantTool=tool&&j.tool_choice!=="none"; const msg=wantTool?{role:"assistant",content:null,tool_calls:[{id:"c"+n,type:"function",index:0,function:{name:tool.name,arguments:text}}]}:{role:"assistant",content:text};
 if(j.stream){r.setHeader("content-type","text/event-stream");r.write("data: "+JSON.stringify({id:"x",model:"pretend",choices:[{index:0,delta:msg}]})+"\n\n");r.write("data: "+JSON.stringify({choices:[{index:0,delta:{},finish_reason:wantTool?"tool_calls":"stop"}]})+"\n\n");return r.end("data: [DONE]\n\n")}
 r.end(JSON.stringify({id:"x",model:"pretend",choices:[{index:0,message:msg,finish_reason:wantTool?"tool_calls":"stop"}],usage:{prompt_tokens:10,completion_tokens:10}}))})}).listen(4555);
