// One real Advisor message from a mock game, caught before it reaches any AI: what the provider would be sent. Run it with run.sh.
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url"; import { registerHooks } from "node:module";
const root=process.cwd(), srcUrl=pathToFileURL(path.join(root,"src")+path.sep).href; globalThis.__E={MODE:"production",DEV:false,PROD:true};
registerHooks({resolve(s,c,n){const r=n(s,c); if(r.url.startsWith(srcUrl)&&r.url.endsWith(".json")) r.importAttributes={...r.importAttributes,type:"json"}; return r;},
 load(u,c,n){ if(!u.startsWith(srcUrl)||u.endsWith(".json")) return n(u,c); const r=n(u,{...c,format:"module"}); return {...r,format:"module",source:String(r.source).replaceAll("import.meta.env","globalThis.__E")}; }});
const db=await import(pathToFileURL(path.join(root,"server/libraryStore.js")).href);
const O="http://127.0.0.1:9"; const m=new Map(Object.entries({api_provider:"anthropic",anthropic_api_key:"dummy",anthropic_model:"claude-sonnet-4-5",ai_reasoning_enabled:"0"}));
const storage={getItem:k=>m.get(String(k))??null,setItem:(k,v)=>void m.set(String(k),String(v)),removeItem:k=>void m.delete(String(k)),key:i=>[...m.keys()][i]??null,get length(){return m.size}};
const J=(d,s=200)=>new Response(JSON.stringify(d??null),{status:s,headers:{"Content-Type":"application/json"}}); const id="native-events-baseline";
const f=async(i,init={})=>{ const u=new URL(typeof i==="string"?i:i.url??i.href??i,O), M=(init.method||"GET").toUpperCase(), p=u.pathname;
 if(u.hostname==="api.anthropic.com"){ globalThis.__n=(globalThis.__n||0)+1; const body=JSON.parse(init.body); const last=body.messages.at(-1).content; console.error("CALL",globalThis.__n,"stream",!!body.stream,"asks",(typeof last==="string"?last:last.at(-1).text).slice(-260).replace(/\n/g," / "));
   const text=globalThis.__n===1?process.env.REPLY.replaceAll("\\n","\n"):"NONE"; const msg={id:"m",type:"message",role:"assistant",model:"x",content:[{type:"text",text}],stop_reason:"end_turn",usage:{input_tokens:1,output_tokens:1}};
   if(!body.stream) return J(msg); const ev=(t,d)=>`event: ${t}\ndata: ${JSON.stringify({type:t,...d})}\n\n`; return new Response(ev("message_start",{message:{...msg,content:[]}})+ev("content_block_start",{index:0,content_block:{type:"text",text:""}})+ev("content_block_delta",{index:0,delta:{type:"text_delta",text}})+ev("content_block_stop",{index:0})+ev("message_delta",{delta:{stop_reason:"end_turn"},usage:{output_tokens:1}})+ev("message_stop",{}),{status:200,headers:{"Content-Type":"text/event-stream"}}); }
 if(u.origin!==O) throw new Error("no network "+u.host);
 if(p==="/api/library") return J(db.getLibraryCatalog());
 if(p.startsWith("/api/scenarios/")&&M==="GET"){const a=db.resolveScenarioUploadAsset(p.split("/")[3],p.split("/")[5]); return new Response(fs.readFileSync(a.sourcePath));}
 if(p.startsWith("/api/runtime/json/")){const k=p.split("/").at(-1); if(M==="GET"){ try{return J(db.readRuntimeJsonAsset(k).data)}catch{return new Response("",{status:404})} } const w=db.writeRuntimeJsonAsset(k,JSON.parse(init.body),{expectedGameId:u.searchParams.get("expectedGameId")??undefined}); return init.headers?.Prefer==="return=minimal"?new Response(null,{status:204}):J(w.data); }
 return M==="GET"?new Response("",{status:404}):J({ok:true}); };
const w=Object.assign(new EventTarget(),{location:{origin:O,href:O+"/",protocol:"http:",host:"127.0.0.1:9",hostname:"127.0.0.1",port:"9",pathname:"/",search:"",hash:""},localStorage:storage,fetch:f}); w.URL=URL; w.Blob=Blob;
URL.createObjectURL??=()=>"blob:x"; globalThis.window=w; globalThis.self=w; globalThis.localStorage=storage; globalThis.fetch=f;
const L=console.log; if(!process.env.V) for(const k of ["log","info","warn","debug"]) console[k]=()=>{};
db.setActiveGame(id); const I=x=>import(pathToFileURL(path.join(root,x)).href);
const {refreshLibraryCatalog}=await I("src/runtime/library.js"); await refreshLibraryCatalog({force:true});
const {sendMessage}=await I("src/Game/AI/main.jsx");
try{ const r=await sendMessage(process.env.ASK,{recordChangeId:"m1"}); await new Promise(z=>setTimeout(z,2500)); const wd=db.readRuntimeJsonAsset("world").data; L("CALLS",globalThis.__n,"\nREPLY",JSON.stringify(String(r?.text??r)).slice(0,500),"\nVOTES",JSON.stringify(wd.votes),"\nUK",wd.politicalActors.byPolity["United Kingdom"].government.approval,"\nCHANGES",JSON.stringify((wd.recordChanges||[]).slice(-1).map(x=>({source:x.source,notes:x.notes,lines:x.lines,sections:Object.keys(x.before||x.sections||{})}))).slice(0,400)); }catch(e){ L("ERR",e.stack.slice(0,900)); }
process.exit(1);
