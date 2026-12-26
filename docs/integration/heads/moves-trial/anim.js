import * as THREE from "three"; import { createStage } from "/src/SceneMaker/js/stage/stage.js"; import { loadPeople } from "/src/SceneMaker/js/people/people.js"; import { fitHead } from "/lab/fit.js";
const c=document.getElementById("c"),stage=await createStage(c,{base:"/public/scene-maker/assets/",quality:"high"}),cast=await loadPeople({base:"/public/scene-maker/assets/"}); stage.setPlace("living");
const get=async(u)=>(await fetch(u)).json(),so=await get("/lab/sophie.json"),opt=await get("/lab/opt.json"),src=await get("/lab/clips.json");
const p=cast.create("her");stage.setPerson("her",p);p.setShape({...so.shape,...opt.shape});await Promise.resolve(p.setLook({...so.look,...opt.look,wear:{...so.look.wear,...opt.wear},colours:{...so.look.colours,...opt.colours}}));await p.settled;p.root.visible=true;for(let i=0;i<3;i++)p.update(1/30);
const H=await fitHead(p,opt);H.show(true);
// Meshy's skeleton
const nodes=src.nodes.map(n=>{const o=new THREE.Object3D();o.name=n.name;if(n.m)new THREE.Matrix4().fromArray(n.m).decompose(o.position,o.quaternion,o.scale);else{o.position.fromArray(n.t);o.quaternion.fromArray(n.r);o.scale.fromArray(n.s)}return o}),top=new THREE.Group();src.nodes.forEach((n,i)=>(n.p<0?top:nodes[n.p]).add(nodes[i]));const S=Object.fromEntries(nodes.map(o=>[o.name,o])); nodes.forEach((o,i)=>o.name="n"+i);
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),rest={}; for(const [k,m] of Object.entries(src.bind)){const M=new THREE.Matrix4().fromArray(m).invert(),e={p:V(),q:Q(),s:V()};M.decompose(e.p,e.q,e.s);rest[k]=e}
const mix=new THREE.AnimationMixer(top),acts={};for(const [k,l] of Object.entries(src.clips))acts[k]=mix.clipAction(new THREE.AnimationClip(k,-1,l.map(x=>x.path==="rotation"?new THREE.QuaternionKeyframeTrack(`n${x.n}.quaternion`,x.t,x.v):new THREE.VectorKeyframeTrack(`n${x.n}.position`,x.t,x.v))));
// ours at rest: every bone unturned, where p.rest says
const R=(b)=>V().fromArray(p.rest[b].head),dirS=(a,b)=>rest[b].p.clone().sub(rest[a].p).normalize(),dirO=(a,b)=>R(b).sub(R(a)).normalize();
const frame=(d,u)=>{const x=d.clone(),z=u.clone().addScaledVector(d,-u.dot(d)).normalize(),y=V().crossVectors(z,x);return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
const A={},seg=(ob,oc,sb,sc)=>{A[ob]=Q().setFromUnitVectors(dirO(ob,oc),dirS(sb,sc))},map={root:"Hips",spine04:"Spine",spine03:"Spine1",spine01:"Spine2",neck03:"Neck",head:"Head"};
for(const [l,s] of [["L","Left"],["R","Right"]]){const o=(k)=>k+"."+l,m=(k)=>s+k;
 map[o("clavicle")]=m("Shoulder"); map[o("shoulder01")]=m("Shoulder");
 map[o("upperarm02")]=m("Arm");seg(o("upperarm01"),o("lowerarm01"),m("Arm"),m("ForeArm"));A[o("upperarm02")]=A[o("upperarm01")];
 map[o("lowerarm01")]=m("ForeArm");seg(o("lowerarm01"),o("wrist"),m("ForeArm"),m("Hand"));
 // the hand by its whole frame: along the middle finger, across the knuckles
 const across=(f,a,b)=>f(b).sub(f(a)),ro=(k)=>R(o(k)),rs=(k)=>rest[m(k)].p.clone(); const fo=frame(ro("finger3-1").sub(ro("wrist")).normalize(),across(ro,"finger5-1","finger2-1")),fs=frame(rs("HandMiddle1").sub(rs("Hand")).normalize(),across(rs,"HandPinky1","HandIndex1"));
 map[o("wrist")]=m("Hand");A[o("wrist")]=fs.clone().multiply(fo.clone().invert()); A[o("lowerarm01+")]=null;
 ["Thumb","Index","Middle","Ring","Pinky"].forEach((f,i)=>{for(let k=1;k<4;k++){const b=o(`finger${i+1}-${k}`);map[b]=m(`Hand${f}${k}`);const base=A[o("wrist")];if(k<3){const d=dirO(b,o(`finger${i+1}-${k+1}`)).applyQuaternion(base);A[b]=Q().setFromUnitVectors(d,dirS(m(`Hand${f}${k}`),m(`Hand${f}${k+1}`))).multiply(base)}else A[b]=A[o(`finger${i+1}-2`)]}});
 map[o("upperleg01")]=map[o("upperleg02")]=m("UpLeg");seg(o("upperleg01"),o("lowerleg01"),m("UpLeg"),m("Leg"));A[o("upperleg02")]=A[o("upperleg01")]; map[o("lowerleg01")]=map[o("lowerleg02")]=m("Leg");seg(o("lowerleg01"),o("foot"),m("Leg"),m("Foot"));A[o("lowerleg02")]=A[o("lowerleg01")];
 map[o("foot")]=m("Foot");map[o("toe")]=m("ToeBase");
 { const fo2=dirO(o("foot"),o("toe")).setY(0).normalize(),fs2=dirS(m("Foot"),m("ToeBase")).setY(0).normalize();A[o("foot")]=A[o("toe")]=Q().setFromUnitVectors(fo2,fs2); }
}
const order=p.figure.meta.bones,parent=p.figure.meta.parents.map(i=>i<0?null:order[i]),legS=rest.LeftUpLeg.p.y-rest.LeftFoot.p.y,legO=R("upperleg01.L").y-R("foot.L").y,k=legO/legS; console.log("# leg ours/hers",legO.toFixed(3),legS.toFixed(3));
const twist=(q,ax)=>{const d=V().set(q.x,q.y,q.z).dot(ax),t=Q().set(ax.x*d,ax.y*d,ax.z*d,q.w);return t.lengthSq()<1e-8?Q():t.normalize()};
const hip0=rest.Hips.p.clone(); let first=null; const feet={};
const pose=(name,t)=>{for(const a of Object.values(acts))a.stop();acts[name].play();mix.setTime(t);top.updateMatrixWorld(true); const W={},want=(b)=>{const s=map[b],q=S[s].getWorldQuaternion(Q()).multiply(rest[s].q.clone().invert());return A[b]?q.multiply(A[b]):q};
 for(const b of Object.keys(map))W[b]=want(b); const between=(a,b,t)=>W[a].clone().slerp(W[b],t); W.spine05=between("root","spine04",.5);W.spine02=between("spine03","spine01",.5);W.neck03=between('neck03','head',.35);W.neck01=between("spine01","neck03",.3);W.neck02=between("spine01","neck03",.65);
 for(const l of ["L","R"]){const o=(k)=>k+"."+l; const L=l==="L"?"Left":"Right",out=l==="L"?1:-1,chest=W.spine01,au=dirO(o("upperarm01"),o("lowerarm01")),arm=W[o("upperarm02")].clone();
  // the collar bone: which way her shoulder has gone against her chest, and down a little as the arm hangs
  const sd=S[L+"Arm"].getWorldPosition(V()).sub(S[L+"Shoulder"].getWorldPosition(V())).normalize().applyQuaternion(chest.clone().invert()),go=Q().slerp(Q().setFromUnitVectors(dirS(L+"Shoulder",L+"Arm"),sd),.6),dir=au.clone().applyQuaternion(arm),high=Math.acos(Math.max(-1,Math.min(1,-dir.clone().applyQuaternion(chest.clone().invert()).y)))*57.3,so_=(x)=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  W[o("clavicle")]=chest.clone().multiply(go).multiply(Q().setFromAxisAngle(V().set(0,0,1),-7/57.3*out*(1-so_((high-6)/36))));
  const swing=Q().setFromUnitVectors(au.clone().applyQuaternion(W[o("clavicle")]),dir).multiply(W[o("clavicle")]); W[o("shoulder01")]=W[o("clavicle")].clone().slerp(swing,.44);W[o("upperarm01")]=swing.clone().slerp(arm,.5);W[o("upperarm02")]=swing.clone().slerp(arm,.9);
  const af=dirO(o("lowerarm01"),o("wrist")),rel=W[o("lowerarm01")].clone().invert().multiply(W[o("wrist")]),tw=twist(rel,af);W[o("lowerarm02")]=W[o("lowerarm01")].clone().multiply(Q().slerp(tw,.6));W[o("lowerarm01")]=W[o("lowerarm01")].clone().multiply(Q().slerp(tw,.15));}
 for(let i=0;i<order.length;i++){const b=order[i],q=parent[i]?W[parent[i]]:Q();p.bones[b].quaternion.copy(q.clone().invert().multiply(W[b]))}
 const h=S.Hips.getWorldPosition(V()).sub(hip0).multiplyScalar(k),r=R("root"); p.bones.root.position.set(r.x+h.x,r.y+h.y,r.z+h.z);p.root.updateMatrixWorld(true);
 // the feet stand on the floor
 let low=9;for(const l of ["L","R"]){for(const n of ["foot.","toe."])low=Math.min(low,p.bones[n+l].getWorldPosition(V()).y-p.root.position.y-R(n+l).y)}p.bones.root.position.y-=low;p.root.updateMatrixWorld(true);
 const f=["L","R"].map(l=>{const a=p.bones["foot."+l].getWorldPosition(V());return a.toArray().map(x=>+x.toFixed(3))}); return f};
window.check=()=>{for(const n of Object.keys(acts)){const L=acts[n].getClip().duration,F=[];for(let t=0;t<L;t+=.2)F.push(pose(n,t));for(const i of [0,1]){const a=[0,1,2].map(c=>[Math.min(...F.map(f=>f[i][c])),Math.max(...F.map(f=>f[i][c]))]);console.log("# "+n,i?"right":"left","foot goes",a.map(([x,y])=>((y-x)*100).toFixed(1)+"cm").join(" "))}}};
const rest0=()=>{for(const b of order)p.bones[b].quaternion.identity();const r=R('root');p.bones.root.position.copy(r);p.root.updateMatrixWorld(true)};
window.shoot=async(o)=>{if(o.check){for(const [n,t] of [["Talking",.3],["Talking",3],["Stand_Talking_Angry",6]]){pose(n,t);const d=(a,b)=>{const f=(k)=>S[k].getWorldQuaternion(Q()).multiply(rest[k].q.clone().invert()),q=f(b).invert().multiply(f(a)),w=2*Math.acos(Math.min(1,Math.abs(q.w)))*57.3,e=V().set(q.x,q.y,q.z).normalize().multiplyScalar(w*Math.sign(q.w));return a+" "+e.toArray().map(x=>x.toFixed(0)).join()};console.log("#",n,t,[["Spine","Hips"],["Spine2","Spine"],["LeftShoulder","Spine2"],["RightShoulder","Spine2"],["LeftArm","LeftShoulder"],["Neck","Spine2"],["Head","Neck"]].map(x=>d(...x)).join(" | "))}window.check();return "checked"} if(o.still)rest0();else pose(o.clip,o.t);if(!o.run)for(let i=0;i<8;i++)p.update(1/30);else p.update(1/24);H.show(true);const ph=(o.t+1.1)%3.4,bl=ph<.17?Math.sin(ph/.17*Math.PI):0;H.u.blink.value=bl;H.u.smile.value=o.smile||0;
 stage.lookAt(o.on||[0,.95,0],o.far||3.1,o.yaw??12,o.pitch??3);if(!o.run||!window.once){window.once=1;stage.snap();stage.render(0);await new Promise(r=>setTimeout(r,30));stage.snap()}stage.render(.016);return c.toDataURL("image/jpeg",.93)}; window.ready=true;
