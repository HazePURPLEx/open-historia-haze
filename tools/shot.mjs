// node tools/shot.mjs "<url path>" out.png [--w 1366 --h 850 --mobile] [--wait 3000] [--do "js; js"]...  Takes turns with the others (one browser at a time).
import puppeteer from "/home/claude/maker/app/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";import {execSync} from "node:child_process";
const a=process.argv.slice(2),flag=(n,d)=>{const i=a.indexOf("--"+n);return i<0?d:a[i+1]},steps=[];a.forEach((x,i)=>{if(x==="--do"||x==="--shot"||x==="--wait")steps.push([x.slice(2),a[i+1]])});
const b=await puppeteer.launch({executablePath:execSync("which google-chrome").toString().trim(),headless:true,args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-background-networking"]});
const p=await b.newPage();await p.setViewport({width:+flag("w",1366),height:+flag("h",850),isMobile:a.includes("--mobile"),hasTouch:a.includes("--mobile")});
p.on("pageerror",e=>console.log("PAGEERROR",e.message.slice(0,500)));p.on("console",m=>{if(["error","warn","log"].includes(m.type())&&!/GPU stall|swiftshader|GL Driver/i.test(m.text()))console.log(m.type(),m.text().slice(0,400))});
await p.goto(a[0].startsWith("http")?a[0]:"http://127.0.0.1:3300/"+a[0],{waitUntil:"load",timeout:120000});
const sleep=n=>new Promise(r=>setTimeout(r,n));
for(const [k,v] of steps){try{if(k==="wait")await sleep(+v);else if(k==="do"){const r=await p.evaluate(v);if(r!==undefined)console.log(JSON.stringify(r))}else await p.screenshot({path:v})}catch(e){console.log("STEP FAILED",k,String(v).slice(0,80),e.message.slice(0,300))}}
await p.screenshot({path:a[1]});await b.close();
