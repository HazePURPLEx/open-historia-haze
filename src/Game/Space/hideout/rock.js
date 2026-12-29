/*! Open Historia — what the hollow's rock looks like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its skin is cave.js's; here are its layers, cracks and grain, down to what one sees standing before it (parts/stone.js; wait for its stoneReady() first). Dark stone with veins of rust, and wet where it runs down.
import { BufferAttribute, BufferGeometry, Mesh, MeshStandardMaterial } from "three";
import { STONE, stoneOf } from "../parts/stone.js";
import { LIT } from "./light.js";

export const createRock = (all, { position, normal, shade, index }) => {
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(position, 3)); g.setAttribute("normal", new BufferAttribute(normal, 3)); g.setAttribute("shade", new BufferAttribute(shade, 1)); g.setIndex(new BufferAttribute(index, 1));
  const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, stoneOf()); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float shade;varying vec3 vAt,vOut;varying float vOpen;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=position;vOut=normal;vOpen=shade;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vAt,vOut;varying float vOpen;uniform sampler2D grain;${LIT}
${STONE}
vec4 three_(vec3 p,vec3 w,float k){return texture2D(grain,p.zy*k)*w.x+texture2D(grain,p.xz*k+.31)*w.y+texture2D(grain,p.xy*k+.67)*w.z;}`)
      .replace("#include <color_fragment>", `
vec3 N=normalize(vOut),w3=pow(abs(N),vec3(5.));w3/=w3.x+w3.y+w3.z;float off=distance(vAt,cameraPosition),trod=smoothstep(.75,.95,N.y);vec3 tone_,Nn;stoneAt(vAt,N,off,tone_,Nn);{vec3 more=vec3(1.),lean=vec3(0.),w4=pow(abs(N),vec3(4.));w4/=w4.x+w4.y+w4.z;stoneLay(vAt.yzx+3.,w4.yzx,6.3,.8*(1.-smoothstep(150.,330.,off)),more,lean);lean=lean.zxy;stoneLay(vAt+11.,w4,29.,.85,more,lean);tone_*=pow(more,vec3(.9));Nn=normalize(Nn+(lean-N*dot(lean,N))*1.5);}Nn=normalize(mix(Nn,N,trod*.45));
vec4 far4=three_(vAt,w3,.0085),mid4=three_(vAt,w3,.05);vec3 c=mix(vec3(.150,.132,.118),vec3(.205,.178,.153),smoothstep(.35,.68,far4.r*.55+mid4.r*.45));c=mix(c,vec3(.24,.115,.055),smoothstep(.60,.76,far4.g*.6+mid4.r*.4)*.45);c*=tone_;
float wet=smoothstep(.60,.72,three_(vec3(vAt.x,vAt.y*.09,vAt.z),w3,.045).r)*step(abs(N.y),.75);c*=1.-.42*wet;c=mix(c,vec3(.115,.092,.072)*tone_*(.7+.6*mid4.g),trod*.7);float open_=smoothstep(.12,.85,vOpen)*clamp(.55+.45*dot(tone_,vec3(.33)),.5,1.15);diffuseColor.rgb=c;float rough_=mix(.92,.34,wet);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough_;").replace("#include <normal_fragment_maps>", "normal=normalize((viewMatrix*vec4(Nn,0.)).xyz);")
      .replace("#include <emissivemap_fragment>", "vec3 soft_,shine_;lampsAt(vAt,Nn,normalize(cameraPosition-vAt),rough_,soft_,shine_);{vec3 back_=(c*soft_+shine_*(.012+.10*wet))*(.25+.75*open_);totalEmissiveRadiance+=back_/(1.+.75*dot(back_,vec3(.3,.55,.15)));}")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*.4;")
      .replace("#include <opaque_fragment>", "outgoingLight=hazed(outgoingLight,vAt);\n#include <opaque_fragment>").replace("#include <common>", `#include <common>\n${HAZE}`);
  };
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; return mesh;
};
// The air in there: smoke and dust, lit by the lamps it hangs before.
export const HAZE = "uniform vec4 haze;vec3 hazed(vec3 c,vec3 at){float d=distance(at,cameraPosition),k=1.-exp(-d*haze.w*(1.-.35*smoothstep(-34.,40.,at.y)));return mix(c,haze.rgb,k);}";
