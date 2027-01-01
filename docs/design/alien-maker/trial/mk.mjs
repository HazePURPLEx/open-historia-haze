import fs from "node:fs";
const S=`import s from "./stone.mjs";const C=s.chains;`;
fs.writeFileSync("p_hand.mjs",S+`const a=C.filter(c=>c.tag===3).slice(1);a[0]={...a[0],both:false,at:a[0].at.slice(1),r:a[0].r.slice(1)};export default {chains:a.map(c=>({...c,both:false})),skin:s.skin};`);
fs.writeFileSync("p_foot.mjs",S+`const a=C.filter(c=>c.tag===1);const l=a[0];export default {chains:[{...l,both:false,at:l.at.slice(1),r:l.r.slice(1)},...a.slice(2,5).map(c=>({...c,both:false}))],skin:s.skin};`);
fs.writeFileSync("p_head.mjs",S+`export default {chains:C.filter(c=>c.tag===2),skin:s.skin};`);
fs.writeFileSync("p_tent.mjs",`const at=[],r=[];for(let i=0;i<=22;i++){const t=i/22,a=t*5.6-.6;const R=.34*(1-t*.62);at.push([Math.cos(a)*R+.0,Math.sin(a)*R+.3,t*.16]);r.push(.10*(1-t)**.8+.012);}export default {chains:[{at,r,k:.02,tag:3}],skin:({x,y,z,d,seam,fbm,voro,sst})=>{if(Math.abs(d)>.12)return d;const v=voro(x*26,y*26,z*26,5),e=v[1]-v[0];seam[0]=0;seam[1]=.3;seam[2]=v[5];return (d-.008*sst(.02,.35,e)-fbm(x*30,y*30,z*30,3,3)*.004)*.8;}};`);
