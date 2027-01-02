# shot.sh name camAngle(deg from sun) faceAngle(deg from cam) dist height tx ty fov
cat <<J | curl -s --noproxy localhost --data-binary @- http://localhost:4800/
const u=await p.evaluate(async([ca,fa,d,h,sx,ty,fov])=>{const s=it.all.toSun.value,a=Math.atan2(s.x,s.z)+ca*Math.PI/180;C.rotation.y=a+fa*Math.PI/180;const P=C.position,cx=Math.sin(a),cz=Math.cos(a),rx=cz,rz=-cx;const g=(X,Z)=>it.land.height(X,Z);const X=P.x+cx*d,Z=P.z+cz*d;P.y=g(P.x,P.z)-.02;const ey=Math.max(g(X,Z)+.3,P.y+h);return window.look([X+rx*sx,ey,Z+rz*sx],[P.x+rx*sx,P.y+ty,P.z+rz*sx],fov);},[$2,$3,$4,$5,$6,$7,$8]);
fs.writeFileSync("/tmp/forge/$1.jpg",Buffer.from(u.split(",")[1],"base64"));return "$1";
J
