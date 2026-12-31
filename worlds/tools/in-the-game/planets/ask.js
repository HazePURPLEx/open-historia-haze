(async()=>{const {land}=window,{THREE,landing}=land;await window.settle();for(let i=0;i<8;i++){land.picture(.01);await new Promise(g=>setTimeout(g,150));}
const root=landing.open.group.parent,me=landing.walker.me,grounds=[],out=[];landing.open.group.traverse(o=>{if(o.isMesh&&o.visible)grounds.push(o)});root.updateMatrixWorld(true);
const ray=new THREE.Raycaster();ray.firstHitOnly=true;const count={};
root.traverse(o=>{const s=o.geometry?.attributes?.dyeAt;if(!s||!o.count)return;const a=s.data.array,n=o.geometry.instanceCount;const key=o.id+":"+o.geometry.index.count;count[key]=n;for(let k=0;k<n;k++){const x=a[k*10],y=a[k*10+1],z=a[k*10+2],d=Math.hypot(x-me.x,z-me.z);if(d<45&&a[k*10+4]>.3)out.push([d,x,y,z,a[k*10+4],a[k*10+5],key]);}});
out.sort((p,q)=>p[0]-q[0]);const gs=[...new Set(grounds)];
return JSON.stringify({me:[me.x,me.y,me.z],count,near:out.slice(0,14).map(r=>{ray.set(new THREE.Vector3(r[1],r[2]+60,r[3]),new THREE.Vector3(0,-1,0));const h=ray.intersectObjects(gs,false)[0];return r.slice(0,6).map(v=>+v.toFixed(2)).concat(r[6],h?+(r[2]-h.point.y).toFixed(2):null)})});})()
