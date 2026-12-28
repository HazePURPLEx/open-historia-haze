// A browser that stays open and does what it is sent: a piece of JavaScript in, what it returns out (play.sh). Pictures go to <folder>/shots.
// It fills in the pretend AI (pretend-ai.mjs) by itself. Playwright comes from the machine, not from this project: PLAYWRIGHT names a file or folder to find it from.
//
//   OH_PLAY=/tmp/oh-play node scripts/space-age/play/browser.mjs
import http from "node:http"; import {createRequire} from "node:module"; import fs from "node:fs"; import {FIND_MAP} from "../find-map.js";
const {chromium}=createRequire(process.env.PLAYWRIGHT||import.meta.url)("playwright");
const DIR=process.env.OH_PLAY||"/tmp/oh-play", port=+process.argv[2]||4600, dir=`${DIR}/browser`; fs.mkdirSync(`${DIR}/shots`,{recursive:true});
const ctx=await chromium.launchPersistentContext(dir,{viewport:{width:1600,height:900},args:["--use-gl=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
await ctx.addInitScript({content:FIND_MAP});
await ctx.addInitScript(()=>{ if(!localStorage.getItem("ai_fallback_list")&&location.port){ localStorage.setItem("api_provider","openai-compatible"); localStorage.setItem("openai_compatible_endpoint","http://localhost:4555/v1"); localStorage.setItem("openai_compatible_model","pretend"); localStorage.setItem("openai_compatible_api_key","x"); } });
const S={log:[],page:ctx.pages()[0]||await ctx.newPage(),ctx,vars:{}};
const hook=p=>{p.on("console",m=>{if(m.type()==="error"||m.type()==="warning")S.log.push(m.type()+": "+m.text().slice(0,400))});p.on("pageerror",e=>S.log.push("PAGEERROR "+String(e.stack||e).slice(0,700)));p.on("dialog",d=>{S.log.push("DIALOG "+d.message());d.accept()});p.on("response",r=>{if(r.status()>=400)S.log.push(r.status()+" "+r.url())})};hook(S.page);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(n,o={})=>{await S.page.screenshot({path:`${DIR}/shots/${n}.png`,timeout:90000,...o});return n};
const A=Object.getPrototypeOf(async()=>{}).constructor;
http.createServer((q,r)=>{let b="";q.on("data",d=>b+=d);q.on("end",async()=>{const l0=S.log.length;let out;try{out=await new A("page","S","sleep","shot","fs",b)(S.page,S,sleep,shot,fs)}catch(e){out="ERR "+(e.stack||e).slice(0,900)}
 r.end((typeof out==="string"?out:JSON.stringify(out,null,1)??"ok")+(S.log.length>l0?"\n--log--\n"+[...new Set(S.log.slice(l0))].filter(x=>!/arcgis|pmtiles|TUNNEL|404 \(Not|ReadPixels|outlines could not|tiles could not/.test(x)).slice(0,25).join("\n"):"")+"\n")})}).listen(port);
console.log("ready");
