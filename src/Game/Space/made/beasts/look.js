/*! Open Historia — made worlds: how animals that walk are drawn, many of a kind at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One net for each kind and fineness; where every part of every animal is stands in eight fours of numbers, and the graphics card bends necks and legs after them. Light, shadow, mist and water are those of the world (made/look.js).
import { InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking, Vector3 } from "three";
import { fitted } from "../look.js";
import { FRAMES } from "./bodies.js";

/** Numbers for each animal: `aAt` x, y, z of the middle of its trunk, where it heads; `aHow` size, nose up, lean, its luck; `aOwn` how strongly it shines, how far it bends, how far its breath and sway have run, how wide its jaw is; `aHead` where its head is, as the trunk heads, and how the nose points up or down; `aFoot0` to `aFoot3` where its feet stand, the same. */
export const EACH = 32;
const NAMES = ["aAt", "aHow", "aOwn", "aHead", "aFoot0", "aFoot1", "aFoot2", "aFoot3"];
const HEAD = `attribute vec4 on,dyed;${NAMES.map((name) => `attribute vec4 ${name};`).join("")}uniform vec3 hips[2],bends[2],neckAt,neckBy,hinge;uniform vec2 bones;
vec3 leans_(vec3 p){float s=sin(aHow.y),c=cos(aHow.y);p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);s=sin(aHow.z);c=cos(aHow.z);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);return p;}
float side_(float z){return aOwn.y*z*abs(z)*.35+(z>0.?sin(aOwn.z*1.7-z*1.6)*.05*z*z*(1.+abs(aOwn.y)*2.):0.);}
vec3 rounded_(vec3 a,vec3 k,vec3 b,float v){vec3 p=v<.5?mix(a,k,v*2.):mix(k,b,v*2.-1.),c=2.*k-(a+b)*.5,q=mix(mix(a,c,v),mix(c,b,v),v);return mix(p,q,.55);}
void along_(inout vec3 p,inout vec3 n,vec3 c,vec3 t,vec3 s){vec3 u=normalize(cross(s,t));s=normalize(cross(t,u));p=c+s*p.x+u*p.y;n=normalize(s*n.x+u*n.y-t*n.z);}
void posed_(inout vec3 p,inout vec3 n){float part=on.y,v=on.x;
if(part<.5){float breath=1.+.018*sin(aOwn.z*1.1);p.xy*=breath;if(on.z>.01){p.x+=sin(aOwn.z*1.3+v*1.5)*.10*on.z*v*v;p.y+=sin(aOwn.z*.9)*.03*on.z*v;}p.x+=side_(p.z);p=leans_(p);n=leans_(n);}
else if(part<4.5){vec3 a=leans_(neckAt+vec3(side_(neckAt.z),0.,0.)),h=aHead.xyz,c=a+leans_(neckBy)*min(1.,distance(a,h)/max(.1,length(neckBy)*1.4));if(part<1.5){vec3 at=mix(mix(a,c,v),mix(c,h,v),v),t=normalize(mix(c-a,h-c,v)+vec3(0.,0.,-1e-4));p.z=0.;along_(p,n,at,t,vec3(1.,0.,0.));}
else{if(part>2.5&&part<3.5){float j=-aOwn.w*.62,s=sin(j),o=cos(j);p-=hinge;p.yz=vec2(p.y*o-p.z*s,p.y*s+p.z*o);n.yz=vec2(n.y*o-n.z*s,n.y*s+n.z*o);p+=hinge;}else if(part<2.5&&aOwn.w>.0){p.y+=aOwn.w*.05*max(0.,-p.z);}
if(on.z>.01)p.x+=sin(aOwn.z*1.2+p.z*3.)*.06*on.z*v;if(part>3.5){p.x+=sin(aOwn.z*2.1+aHow.w*6.)*.045*v*v;p.z+=sin(aOwn.z*1.6)*.03*v*v;}
float s=sin(aHead.w),o=cos(aHead.w);p.yz=vec2(p.y*o-p.z*s,p.y*s+p.z*o);n.yz=vec2(n.y*o-n.z*s,n.y*s+n.z*o);vec3 w=h-a;float y=atan(w.x,max(.12,-w.z))*.9;s=sin(y);o=cos(y);p=vec3(o*p.x-s*p.z,p.y,s*p.x+o*p.z);n=vec3(o*n.x-s*n.z,n.y,s*n.x+o*n.z);p+=h;}}
else{int k=int(part-4.5);bool left=k==0||k==2,hind=k>1;vec3 hip=hind?hips[1]:hips[0],by=hind?bends[1]:bends[0];if(left){hip.x=-hip.x;by.x=-by.x;}hip.x+=side_(hip.z);hip=leans_(hip);by=leans_(by);vec3 f=k==0?aFoot0.xyz:k==1?aFoot1.xyz:k==2?aFoot2.xyz:aFoot3.xyz,d=f-hip;float l=length(d),most=(bones.x+bones.y)*.985;d/=max(l,1e-3);l=min(l,most);f=hip+d*l;
float a=(bones.x*bones.x-bones.y*bones.y+l*l)/(2.*max(l,1e-3)),o=sqrt(max(0.,bones.x*bones.x-a*a));by-=d*dot(by,d);vec3 knee=hip+d*a+normalize(by+vec3(0.,0.,1e-4))*o,c=rounded_(hip,knee,f,v),t=normalize(rounded_(hip,knee,f,min(1.,v+.02))-rounded_(hip,knee,f,max(0.,v-.02)));p.y=p.z;p.z=0.;n=vec3(n.x,n.z,n.y);if(v>.93)p.y*=1.25;along_(p,n,c,t,vec3(1.,0.,0.));}
p*=aHow.x;float s=sin(aAt.w),o=cos(aAt.w);p=vec3(o*p.x-s*p.z,p.y,s*p.x+o*p.z);n=vec3(o*n.x-s*n.z,n.y,s*n.x+o*n.z);}`;
const uniformsOf = ({ hips, bones, bend, neck, hinge }) => { const ahead = ([x, y, z]) => new Vector3(x, y, -z); return { hips: { value: hips.map(ahead) }, bends: { value: bend.map(([x, y, z]) => new Vector3(x, y, z)) }, neckAt: { value: ahead(neck[0]) }, neckBy: { value: ahead(neck[1]) }, hinge: { value: new Vector3(...hinge) }, bones: { value: bones } }; };
const puts = (s, own) => { Object.assign(s.uniforms, own); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${HEAD}`); };
const skinOf = (all, own) => {
  const m = new MeshLambertMaterial({ side: 2 });
  m.onBeforeCompile = (s) => {
    puts(s, { ...own, seaAt: all.waterAt, skyIs: all.top, rimIs: all.rim, glit: all.sunlit, sunTo: all.toSun, rough: all.grain });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec4 vDyed;varying vec3 vSpot,vBe,vFace;").replace("#include <beginnormal_vertex>", "vec3 at_=position,objectNormal=normal;vSpot=position+vec3(on.y*.7,aHow.w*3.,on.x);posed_(at_,objectNormal);vFace=objectNormal;").replace("#include <begin_vertex>", "vec3 transformed=at_+aAt.xyz;vDyed=dyed;vBe=transformed;vDyed.a*=mix(aOwn.x,max(aOwn.x,.85)*smoothstep(.03,.12,aOwn.x),on.w);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vDyed;varying vec3 vSpot,vBe,vFace;uniform float seaAt;uniform vec3 skyIs,rimIs,glit,sunTo;uniform sampler2D rough;")
      // (Wet skin: small bumps and folds, darker in them, and along its edge the sky.)
      .replace("#include <map_fragment>", "vec3 w_=abs(vFace);w_/=w_.x+w_.y+w_.z;vec4 a_=texture2D(rough,vSpot.zy*.55)*w_.x+texture2D(rough,vSpot.xz*.55)*w_.y+texture2D(rough,vSpot.xy*.55)*w_.z,b_=texture2D(rough,vSpot.zy*2.3)*w_.x+texture2D(rough,vSpot.xz*2.3)*w_.y+texture2D(rough,vSpot.xy*2.3)*w_.z;float h_=a_.r*.55+b_.g*.45;diffuseColor.rgb=vDyed.rgb*mix(.55,1.45,h_);float wet_=smoothstep(seaAt+.45,seaAt-.02,vBe.y);diffuseColor.rgb*=1.-.35*wet_;")
      .replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);if(dot(normal,normalize(vViewPosition))<-.22)normal=-normal;vec3 nonPerturbedNormal=normal;")
      .replace("#include <normal_fragment_maps>", "{vec3 c_=vec3(a_.b-.5+(b_.b-.5)*.8,a_.a-.5+(b_.a-.5)*.8,b_.r-.5)*.42;normal=normalize(normal+c_);}")
      .replace("#include <opaque_fragment>", "{vec3 v_=normalize(vBe-cameraPosition),n_=inverseTransformDirection(normal,viewMatrix),m_=reflect(v_,n_);float f_=.03+.55*pow(1.-max(dot(n_,-v_),0.),4.);outgoingLight+=mix(rimIs,skyIs,clamp(m_.y*1.4,0.,1.))*f_*smoothstep(-.25,.35,m_.y)*(.45+.55*h_);outgoingLight+=glit*(pow(max(dot(m_,sunTo),0.),38.)*.22+pow(max(dot(m_,sunTo),0.),190.)*.5)*step(0.,sunTo.y);float deep_=max(0.,seaAt-vBe.y);outgoingLight=mix(outgoingLight,diffuseColor.rgb*.05,1.-exp(-deep_*2.2))+pow(vDyed.rgb,vec3(1.3))*vDyed.a*vDyed.a*2.6*exp(-deep_*1.2);}\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "made-beast"; fitted(m, all); return m;
};
const shadeOf = (own) => { const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: 2 }); m.onBeforeCompile = (s) => { puts(s, own); s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 at_=position,nor_=normal;posed_(at_,nor_);vec3 transformed=at_+aAt.xyz;"); }; m.customProgramCacheKey = () => "made-beast-shade"; return m; };

/** All animals of one kind. `made`: made/scene.js's world; `most`: how many at once. */
export const createKindDrawn = ({ made, kind, most, into = made.scene }) => {
  const frame = FRAMES[kind], own = uniformsOf(frame), skin = skinOf(made.all, own), shade = shadeOf(own), nets = [1, 0.45].map((fine, n) => {
    const shape = frame.make(fine), g = new InstancedBufferGeometry(); for (const [key, one] of Object.entries(shape.attributes)) g.setAttribute(key, one); g.setIndex(shape.index); const list = new Float32Array(most * EACH), buffer = new InstancedInterleavedBuffer(list, EACH); buffer.setUsage(35048); NAMES.forEach((name, k) => g.setAttribute(name, new InterleavedBufferAttribute(buffer, 4, k * 4))); g.instanceCount = 0;
    const mesh = new Mesh(g, skin); Object.assign(mesh, { name: `${kind}/${n}`, customDepthMaterial: shade, frustumCulled: false, matrixAutoUpdate: false, castShadow: n === 0, receiveShadow: true, visible: false }); into.add(mesh); return { g, mesh, list, buffer, many: 0, to: frame.far[n] };
  });
  return {
    meshes: nets.map((net) => net.mesh), begin() { for (const net of nets) net.many = 0; },
    /** Lays one in: `row` its numbers, `far`: how far off it is. */ add(row, far) { const net = far < nets[0].to ? nets[0] : far < nets[1].to ? nets[1] : null; if (!net || net.many >= most) return; net.list.set(row, net.many * EACH); net.many += 1; },
    end() { for (const net of nets) { net.mesh.visible = net.many > 0; net.g.instanceCount = net.many; if (net.many) { net.buffer.clearUpdateRanges(); net.buffer.addUpdateRange(0, net.many * EACH); net.buffer.needsUpdate = true; } } },
    dispose() { for (const net of nets) { net.mesh.removeFromParent(); net.g.dispose(); } skin.dispose(); shade.dispose(); },
  };
};
