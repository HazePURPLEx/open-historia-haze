const S="/home/user/open-historia-haze/src/";const N="/home/user/open-historia-haze/node_modules/";
const sharp=(await import("node:module")).createRequire(N)("sharp");const {groundOfWorld}=await import(S+"Game/Space/open/real.js"),{worldLook}=await import(S+"Game/Space/world/worldLook.js"),{withLand}=await import(S+"Game/Space/open/ordinary.js"),{JOINED}=await import(S+"Game/Space/made/join/which.js"),{landsOn}=await import(S+"runtime/space/age/lands.js"),T=await import(S+"Game/Space/open/tiles.js");
const P="/home/user/open-historia-haze/public/moon/",pic=async f=>{const {data,info}=await sharp(P+f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {w:info.width,h:info.height,data};};
const maps={heights:await pic("heights.webp"),rivers:await pic("rivers.webp"),base:{...await pic("moon.jpg"),merc:true}},bars={air:0,warmth:.4,water:0,life:0},R=1737000,look=withLand(worldLook("moon",bars),"moon"),its={maps,look,radius:R,airless:true};
const old=groundOfWorld(its),neu=groundOfWorld({...its,made:JOINED.moon});
const ROOM=11,rad=Math.PI/180;
const room=(H,o,e,n,u,x,z)=>{const rows=[];for(let i=-ROOM;i<=ROOM;i+=ROOM/3)for(let j=-ROOM;j<=ROOM;j+=ROOM/3){if(Math.hypot(i,j)>ROOM)continue;const q=[0,1,2].map(k=>u[k]*R+e[k]*(x+i)-n[k]*(z+j)),l=Math.hypot(...q);rows.push([i,j,H.at(q[0]/l,q[1]/l,q[2]/l,1.3).high]);}
 let y=0,a=0,b=0,w=0;for(const[i,j,h]of rows){y+=h/rows.length;a+=i*h;b+=j*h;w+=i*i;}a/=w;b/=w;if(Math.hypot(a,b)>.25)return false;return rows.every(([i,j,h])=>Math.abs(h-y-a*i-b*j)<=.9);};
const TR=[[0,0],...[24,52].flatMap(f=>Array.from({length:8},(_,n)=>[Math.cos(n*.785398)*f,Math.sin(n*.785398)*f]))];
const M=+process.argv[2]||800,off=+process.argv[3]||0;const c={old:[0,0],new:[0,0]};let diff=0,max=0,dn=0;
for(let k=0;k<M;k++){const y=1-2*(k+.5)/M,a=(k+off)*2.399963,s=Math.sqrt(1-y*y),u=[Math.sin(a)*s,y,Math.cos(a)*s],e=[u[2],0,-u[0]].map(v=>v/s),n=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]];
 const ho=old.at(...u,1.3).high,hn=neu.at(...u,1.3).high;diff+=Math.abs(ho-hn);max=Math.max(max,Math.abs(ho-hn));dn++;
 for(const[t,H]of[["old",old],["new",neu]]){if(room(H,0,e,n,u,0,0))c[t][0]++;if(TR.some(([x,z])=>room(H,0,e,n,u,x,z)))c[t][1]++;}}
console.log(JSON.stringify({M,rightBelow:{old:c.old[0]/M,new:c.new[0]/M},withinReach:{old:c.old[1]/M,new:c.new[1]/M},meanDiff:diff/dn,maxDiff:max}));
