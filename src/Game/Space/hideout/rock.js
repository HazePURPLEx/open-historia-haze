/*! Open Historia — what the hollow's rock looks like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its skin is cave.js's; here are its layers, cracks and grain, down to what one sees standing before it. Dark stone with veins of rust, and wet where it runs down.
import { BufferAttribute, BufferGeometry, Mesh, MeshStandardMaterial } from "three";
import { LIT } from "./light.js";

export const createRock = (all, { position, normal, shade, index }) => {
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(position, 3)); g.setAttribute("normal", new BufferAttribute(normal, 3)); g.setAttribute("shade", new BufferAttribute(shade, 1)); g.setIndex(new BufferAttribute(index, 1));
  const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float shade;varying vec3 vAt,vOut;varying float vOpen;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=position;vOut=normal;vOpen=shade;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vAt,vOut;varying float vOpen;uniform sampler2D grain;${LIT}
vec4 three_(vec3 p,vec3 w,float k){return texture2D(grain,p.zy*k)*w.x+texture2D(grain,p.xz*k+.31)*w.y+texture2D(grain,p.xy*k+.67)*w.z;}
float high_(vec3 p,vec3 w){vec3 q=p+(three_(p,w,.03).rgr-.5)*1.6;float big=1.-abs(2.*three_(q,w,.017).r-1.),mid=1.-abs(2.*three_(q,w,.055).r-1.),more=three_(q,w,.15).r,small=three_(p,w,.42).g;float lay=q.y+q.x*.05-q.z*.035+more*.5,l=fract(lay*.38),edge=smoothstep(0.,.75,l)*smoothstep(1.,.93,l);return big*1.35+mid*.75+more*.62+small*.16+edge*.26*(w.x+w.z);}`)
      .replace("#include <color_fragment>", `
vec3 N=normalize(vOut),w3=pow(abs(N),vec3(5.));w3/=w3.x+w3.y+w3.z;float off=distance(vAt,cameraPosition),e=clamp(off*.0032,.045,.7);float h=high_(vAt,w3);vec3 slope=vec3(high_(vAt+vec3(e,0.,0.),w3)-h,high_(vAt+vec3(0.,e,0.),w3)-h,high_(vAt+vec3(0.,0.,e),w3)-h)/e;slope-=N*dot(slope,N);vec3 Nn=normalize(N-slope*mix(.95,.6,smoothstep(20.,160.,off))*mix(1.,.2,smoothstep(.6,.95,N.y)));
vec4 far4=three_(vAt,w3,.0085),mid4=three_(vAt,w3,.05),fine4=three_(vAt,w3,.7);float hollow=smoothstep(1.2,2.3,h);vec3 c=mix(vec3(.082,.076,.074),vec3(.215,.192,.172),smoothstep(.35,.68,far4.r*.55+mid4.r*.45));c=mix(c,vec3(.27,.225,.18),smoothstep(.62,.8,mid4.g)*.6);c=mix(c,vec3(.20,.092,.045),smoothstep(.60,.74,far4.g*.6+mid4.r*.4)*.75);c*=(.55+.6*hollow)*(.78+.44*fine4.r);
float wet=smoothstep(.60,.72,three_(vec3(vAt.x,vAt.y*.09,vAt.z),w3,.045).r)*step(abs(N.y),.75);c*=1.-.45*wet;c*=mix(1.,.62,smoothstep(.55,.95,N.y)*step(-30.,vAt.y));float open_=smoothstep(.12,.85,vOpen)*(.55+.45*hollow);float trod=smoothstep(.75,.95,N.y);c=mix(c,vec3(.10,.082,.066)*(.55+.9*fine4.r)*(.6+.8*mid4.g),trod*.75);diffuseColor.rgb=c;float rough_=mix(.95,.32,wet);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough_;").replace("#include <normal_fragment_maps>", "normal=normalize((viewMatrix*vec4(Nn,0.)).xyz);")
      .replace("#include <emissivemap_fragment>", "vec3 soft_,shine_;lampsAt(vAt,Nn,normalize(cameraPosition-vAt),rough_,soft_,shine_);totalEmissiveRadiance+=(c*soft_+shine_*(.012+.10*wet))*(.25+.75*open_);")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*.4;")
      .replace("#include <opaque_fragment>", "outgoingLight=hazed(outgoingLight,vAt);\n#include <opaque_fragment>").replace("#include <common>", `#include <common>\n${HAZE}`);
  };
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; return mesh;
};
// The air in there: smoke and dust, lit by the lamps it hangs before.
export const HAZE = "uniform vec4 haze;vec3 hazed(vec3 c,vec3 at){float d=distance(at,cameraPosition),k=1.-exp(-d*haze.w*(1.-.35*smoothstep(-34.,40.,at.y)));return mix(c,haze.rgb,k);}";
