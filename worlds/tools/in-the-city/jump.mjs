const S="/home/user/open-historia-haze/src/";const N="/home/user/open-historia-haze/node_modules/";
const sharp=(await import("node:module")).createRequire(N)("sharp");const {groundOfWorld}=await import(S+"Game/Space/open/real.js"),{worldLook}=await import(S+"Game/Space/world/worldLook.js"),{withLand}=await import(S+"Game/Space/open/ordinary.js"),{JOINED}=await import(S+"Game/Space/made/join/which.js"),{landsOn}=await import(S+"runtime/space/age/lands.js"),T=await import(S+"Game/Space/open/tiles.js");
const P="/home/user/open-historia-haze/public/moon/",pic=async f=>{const {data,info}=await sharp(P+f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {w:info.width,h:info.height,data};};
const maps={heights:await pic("heights.webp"),rivers:await pic("rivers.webp"),base:{...await pic("moon.jpg"),merc:true}},bars={air:0,warmth:.4,water:0,life:0},R=1737000,look=withLand(worldLook("moon",bars),"moon"),its={maps,look,radius:R,airless:true};
const old=groundOfWorld(its),neu=groundOfWorld({...its,made:JOINED.moon});

const rad=Math.PI/180,top=T.cutsOf(R),row=T.SIDE+1,q=[0,0,0];
for(const [t,H] of [["old",old],["new",neu]]){let ms=0,many=0,out="";const spots=landsOn("moon").slice(0,8);
 for(const back of [1,2,3,4,5,7,9]){let worst=0,mean=0,mn=0,lean=0;for(const l of spots){const a=l.lng*rad,c=l.lat*rad;T.faceAt(Math.sin(a)*Math.cos(c),Math.sin(c),Math.cos(a)*Math.cos(c),R,q,true);
  const cut=top-back,k=2**cut,L=T.longOf(cut,R),i=Math.floor((q[1]/R/(Math.PI/2)+.5)*k),j=Math.floor((q[2]/R/(Math.PI/2)+.5)*k),co=T.makePiece(H,T.nameOf(q[0],cut,i,j)),h=(P,n)=>Math.hypot(P.position[n*3]+P.middle[0],P.position[n*3+1]+P.middle[1],P.position[n*3+2]+P.middle[2]);
  for(const [u,v] of [[0,0],[1,1]]){const t0=performance.now(),f=T.makePiece(H,T.nameOf(q[0],cut+1,i*2+u,j*2+v));ms+=performance.now()-t0;many++;for(let y=0;y<=T.SIDE;y+=2)for(let x=0;x<=T.SIDE;x+=2){const o=y*row+x,m=(y/2+v*T.SIDE/2)*row+x/2+u*T.SIDE/2,d=Math.abs(h(f,o)-f.low[o*2]-h(co,m));worst=Math.max(worst,d);const w=f.was?[0,1,2].map(z=>f.was[o*4+z]/32767):[...f.normal.slice(o*3,o*3+3)];lean=Math.max(lean,Math.acos(Math.min(1,w[0]*co.normal[m*3]+w[1]*co.normal[m*3+1]+w[2]*co.normal[m*3+2]))/rad);}}
  }const L=T.longOf(top-back,R);out+=`  cut-${back} ${worst.toFixed(3)}m ${(worst/(L*1.75)*910).toFixed(1)}px ${lean.toFixed(1)}deg`;}
 console.log(t,out,"piece",(ms/many).toFixed(1),"ms");}
