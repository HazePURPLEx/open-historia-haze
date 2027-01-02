// trial: a body from a spine and limbs -> one closed skin. usage: node forge.mjs body.mjs out.bin cell(mm)
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const [,,bodyFile,out,mm="12"]=process.argv; const H=+mm/1000; const B=(await import(pathToFileURL(path.resolve(bodyFile)))).default;
const T0=performance.now();
// --- noise
const fl=Math.floor, hash=(x,y,z,s=0)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-1274126177)^Math.imul(s+11,1103515245);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;h=Math.imul(h,2246822519);return ((h^(h>>>13))>>>0)/4294967296;};
const sm=(t)=>t*t*(3-2*t), mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, sst=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const noise=(x,y,z,s)=>{const i=fl(x),j=fl(y),k=fl(z),u=sm(x-i),v=sm(y-j),w=sm(z-k);return mix(mix(mix(hash(i,j,k,s),hash(i+1,j,k,s),u),mix(hash(i,j+1,k,s),hash(i+1,j+1,k,s),u),v),mix(mix(hash(i,j,k+1,s),hash(i+1,j,k+1,s),u),mix(hash(i,j+1,k+1,s),hash(i+1,j+1,k+1,s),u),v),w)*2-1;};
const fbm=(x,y,z,s,n)=>{let a=.5,t=0;for(let i=0;i<n;i++){t+=a*noise(x,y,z,s+i);x*=2.03;y*=2.03;z*=2.03;a*=.5;}return t;};
const V=new Float64Array(8);
const voro=(x,y,z,s,jit=.9)=>{const i=fl(x),j=fl(y),k=fl(z);let f1=9,f2=9,a=0,b=0,c=0,id=0;for(let I=-1;I<2;I++)for(let J=-1;J<2;J++)for(let K=-1;K<2;K++){const p=i+I,q=j+J,r=k+K,X=p+.5+(hash(p,q,r,s)-.5)*jit-x,Y=q+.5+(hash(p,q,r,s+1)-.5)*jit-y,Z=r+.5+(hash(p,q,r,s+2)-.5)*jit-z,d=X*X+Y*Y+Z*Z;if(d<f1){f2=f1;f1=d;a=X;b=Y;c=Z;id=hash(p,q,r,s+3);}else if(d<f2)f2=d;}V[0]=Math.sqrt(f1);V[1]=Math.sqrt(f2);V[2]=a;V[3]=b;V[4]=c;V[5]=id;return V;};
// --- the body: round cones, mirrored
const cones=[];const cone=(a,b,ra,rb,k,tag)=>cones.push({a,b,ra,rb,k,tag});
for(const ch of B.chains){const sides=ch.both?[1,-1]:[1];for(const s of sides)for(let i=0;i<ch.at.length-1;i++){const f=([x,y,z])=>[x*s,y,z];cone(f(ch.at[i]),f(ch.at[i+1]),ch.r[i],ch.r[i+1],ch.k??.08,ch.tag??0);}}
for(const c of cones){const d=c.b.map((v,i)=>v-c.a[i]);c.d=d;c.l2=d[0]**2+d[1]**2+d[2]**2;}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*h*k/6;};
let TAG=0,RAD=.3;
const base=(x,y,z)=>{let D=9,near=9;for(const c of cones){const X=x-c.a[0],Y=y-c.a[1],Z=z-c.a[2],t=clamp((X*c.d[0]+Y*c.d[1]+Z*c.d[2])/c.l2),q=sm(t)*.5+t*.5,d=Math.hypot(X-c.d[0]*t,Y-c.d[1]*t,Z-c.d[2]*t)-mix(c.ra,c.rb,q);if(d<near){near=d;TAG=c.tag;RAD=mix(c.ra,c.rb,q);}D=D>8?d:smin(D,d,c.k*2.2);}return D;};
const seam=new Float64Array(3);
const full=(x,y,z)=>B.skin({x,y,z,d:base(x,y,z),tag:TAG,rad:RAD,noise,fbm,voro,sst,clamp,mix,smin,seam});
// --- bounds, sparse blocks, surface nets
const lo=[9,9,9],hi=[-9,-9,-9];for(const c of cones)for(const [p,r] of [[c.a,c.ra],[c.b,c.rb]])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-r-.15);hi[i]=Math.max(hi[i],p[i]+r+.15);}
const N=lo.map((v,i)=>Math.ceil((hi[i]-v)/H)), S=8, pos=[],nor=[],att=[],ix=[], vid=new Map(), key=(i,j,k)=>(i*4096+j)*4096+k;
const bl=N.map(n=>Math.ceil(n/S)), R=S*H*.87+.13; const F=new Float32Array((S+1)**3), at=(i,j,k)=>(i*(S+1)+j)*(S+1)+k; const signs=new Map(); let blocks=0;
const vals=new Map();
for(let a=0;a<bl[0];a++)for(let b=0;b<bl[1];b++)for(let c=0;c<bl[2];c++){const cx=lo[0]+(a+.5)*S*H,cy=lo[1]+(b+.5)*S*H,cz=lo[2]+(c+.5)*S*H;if(Math.abs(base(cx,cy,cz))>R)continue;blocks++;
 for(let i=0;i<=S;i++)for(let j=0;j<=S;j++)for(let k=0;k<=S;k++){F[at(i,j,k)]=full(lo[0]+(a*S+i)*H,lo[1]+(b*S+j)*H,lo[2]+(c*S+k)*H);}
 for(let i=0;i<S;i++)for(let j=0;j<S;j++)for(let k=0;k<S;k++){const q=[0,1,2,3,4,5,6,7].map(e=>F[at(i+(e&1),j+(e>>1&1),k+(e>>2&1))]);let m=0;for(let e=0;e<8;e++)if(q[e]<0)m|=1<<e;if(!m||m===255)continue;let n=0,X=0,Y=0,Z=0;for(let e=0;e<8;e++)for(let ax=0;ax<3;ax++){const g=e|(1<<ax);if(g===e)continue;if((q[e]<0)===(q[g]<0))continue;const t=q[e]/(q[e]-q[g]);X+=(e&1)+(ax===0?t:0);Y+=(e>>1&1)+(ax===1?t:0);Z+=(e>>2&1)+(ax===2?t:0);n++;}
  const I=a*S+i,J=b*S+j,K=c*S+k;vid.set(key(I,J,K),[pos.length/3,m]);pos.push(lo[0]+(I+X/n)*H,lo[1]+(J+Y/n)*H,lo[2]+(K+Z/n)*H);}}
for(const [k0,[v,m]] of vid){const K=k0%4096,J=fl(k0/4096)%4096,I=fl(k0/16777216);const g=(i,j,k)=>vid.get(key(i,j,k))?.[0];const s0=m&1;
 // edges from corner 0 along each axis share 4 cells
 const quad=(a,b,c,d,f)=>{if(a===undefined||b===undefined||c===undefined||d===undefined)return;if(!f)ix.push(a,b,c,a,c,d);else ix.push(a,c,b,a,d,c);};
 if(s0!==(m>>1&1))quad(v,g(I,J-1,K),g(I,J-1,K-1),g(I,J,K-1),!s0);
 if(s0!==(m>>2&1))quad(v,g(I,J,K-1),g(I-1,J,K-1),g(I-1,J,K),!s0);
 if(s0!==(m>>4&1))quad(v,g(I-1,J,K),g(I-1,J-1,K),g(I,J-1,K),!s0);}
const n=pos.length/3,e=H*.6;for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];const gx=full(x+e,y,z)-full(x-e,y,z),gy=full(x,y+e,z)-full(x,y-e,z),gz=full(x,y,z+e)-full(x,y,z-e),l=Math.hypot(gx,gy,gz)||1,nx=gx/l,ny=gy/l,nz=gz/l;nor.push(nx,ny,nz);
 let ao=0,w=1;for(const h of [.015,.04,.09,.18]){ao+=w*Math.max(0,h-base(x+nx*h,y+ny*h,z+nz*h)-.0)/h*.25;w*=1;}
 full(x,y,z);att.push(clamp(1-ao*1.1),seam[0],seam[1],seam[2]);}
const head=Buffer.from(Uint32Array.of(n,ix.length).buffer);fs.writeFileSync(out,Buffer.concat([head,Buffer.from(Float32Array.from(pos).buffer),Buffer.from(Float32Array.from(nor).buffer),Buffer.from(Float32Array.from(att).buffer),Buffer.from(Uint32Array.from(ix).buffer)]));
console.log({cell:mm,verts:n,tris:ix.length/3,blocks,ms:Math.round(performance.now()-T0)});
