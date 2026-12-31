import fs from "node:fs";
const rd=f=>JSON.parse(fs.readFileSync(f)).filter(p=>p[0]&&p[1]).map(p=>{const v=p.find(s=>/gl_Position/.test(s))||p[0],f=p.find(s=>s!==v)||p[1];return [v,f];});
const o=rd("/tmp/play/progs-old.json"),n=rd("/tmp/play/progs-new.json"),key=p=>p.join("\u0001"),so=new Map(o.map(p=>[key(p),p])),sn=new Map(n.map(p=>[key(p),p]));
fs.rmSync("/tmp/play/sh",{recursive:true,force:true});fs.mkdirSync("/tmp/play/sh");let k=0;
for(const [t,a,b] of [["old",so,sn],["new",sn,so]]){let i=0;for(const [q,[v,f]] of a)if(!b.has(q)){i++;const name=(f.match(/SHADER_NAME (.*)/)||[])[1];console.log(t,i,name,f.length,v.length,(f.match(/#define (USE_\w+|MADE\w*)/g)||[]).length);fs.writeFileSync(`/tmp/play/sh/${t}-${i}.frag`,f);fs.writeFileSync(`/tmp/play/sh/${t}-${i}.vert`,v);}}
console.log(so.size,sn.size);
