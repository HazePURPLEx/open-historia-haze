// the stone walker
const leg=(z,zk,zf,x0,y0,r)=>({both:true,tag:1,k:.10,at:[[x0,y0,z],[x0+.27,.82,zk],[x0+.25,.34,zf],[x0+.27,.10,zf+.05]],r:[r,r*.74,r*.60,r*.84]});
const toes=(z,x0)=>[-1,0,1].map(t=>({both:true,tag:1,k:.03,at:[[x0+.27+t*.05,.12,z+.10],[x0+.27+t*.13,.055,z+.27-Math.abs(t)*.05]],r:[.095,.06]}));
export default {
 chains:[
  {tag:0,k:.14,at:[[0,1.00,-1.10],[0,1.16,-.72],[0,1.36,-.22],[0,1.70,.20],[0,1.98,.46]],r:[.13,.29,.36,.46,.38]},
  {tag:0,k:.10,at:[[0,1.98,.46],[0,2.22,.72]],r:[.34,.22]},
  {tag:2,k:.06,at:[[0,2.34,.74],[0,2.33,.98],[0,2.20,1.20]],r:[.225,.215,.13]},
  {tag:2,k:.05,at:[[0,2.12,.86],[0,2.00,1.12]],r:[.15,.10]},
  {both:true,tag:2,k:.045,at:[[.05,2.47,.98],[.22,2.42,.94]],r:[.085,.065]},
  {both:true,tag:2,k:.05,at:[[.16,2.36,.70],[.36,2.56,.46]],r:[.11,.045]},
  leg(.16,.34,.20,.30,1.36,.26),leg(-.74,-.92,-1.02,.24,1.08,.24),...toes(.25,.30),...toes(-.97,.24),
  {both:true,tag:3,k:.10,at:[[.34,1.98,.40],[.76,1.96,.46]],r:[.28,.25]},
  {both:true,tag:3,k:.06,at:[[.78,1.94,.46],[1.06,1.48,.56],[.98,1.06,.98]],r:[.215,.155,.215]},
  ...[-1,0,1].map(t=>({both:true,tag:3,k:.03,at:[[.98+t*.11,1.00,1.06],[.97+t*.15,.80,1.20],[.94+t*.11,.62,1.14]],r:[.095,.074,.05]})),
  {both:true,tag:3,k:.03,at:[[.84,1.06,1.0],[.70,.92,1.14],[.72,.76,1.18]],r:[.09,.07,.048]},
 ],
 skin({x,y,z,d,tag,rad,noise,fbm,voro,sst,clamp,mix,seam}){
  if(d>.16||d<-.2){seam[0]=seam[1]=seam[2]=0;return d;}
  const w=.05,wx=x+fbm(x*4,y*4,z*4,1,2)*w,wy=y+fbm(x*4,y*4,z*4,7,2)*w,wz=z+fbm(x*4,y*4,z*4,13,2)*w;
  const big=tag===0?4.4:tag===2?9.5:6.6;let v=voro(wx*big,wy*big*.92,wz*big,3);
  const e1=(v[1]-v[0]),id1=v[5],tilt1=(v[2]*(id1-.5)+v[3]*((id1*7.3)%1-.5)+v[4]*((id1*13.7)%1-.5))/big;
  v=voro(wx*19,wy*19,wz*19,31);const e2=v[1]-v[0],id2=v[5],tilt2=(v[2]*(id2-.5)+v[3]*((id2*5.1)%1-.5)+v[4]*((id2*9.3)%1-.5))/19;
  const f=fbm(x*9,y*9,z*9,21,4),g=1-Math.abs(fbm(x*16,y*16,z*16,41,3))*2;
  const plate=sst(.02,.16,e1),crack=1-sst(.0,.042,e1+f*.02);
  const chips=sst(.02,.22,e2);
  const size=clamp(rad/.36,.16,1)*(tag===2?.8:1);
  let h=(-.050+.062*plate+(id1-.5)*.040)*size+tilt1*.75*size+chips*.009*(id2>.35?1:.4)*size+tilt2*.5+f*.016*size+g*.004;
  // the mouth: a deep level cut round the front of the head
  let out=d-h; if(tag===2){const my=2.125-(z-1.0)*.40+Math.abs(x)*.16,c=sst(.92,1.0,z);const cut=Math.max(Math.abs(y-my)-.013*c,-(z-.90));if(c>0)out=Math.max(out,-Math.max(cut,-d-.10));}
  seam[0]=crack*(1-sst(.02,.05,-h+.0)*0);seam[1]=sst(.10,.02,e2)*.5+(1-plate)*.5;seam[2]=id1;
  return out*.82;
 }
};
