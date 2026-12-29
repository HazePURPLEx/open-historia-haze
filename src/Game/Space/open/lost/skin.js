/*! Open Historia — the skin of the lost world's machines: paint over paint over rust © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nobody ever told the painters to stop. Each part has its paint, another colour under it, red primer under that, and steel and rust at the bottom; where it is knocked and along its edges it has come off,
// so that the layers show one inside the other. Rust runs down from there, oil gathers low down, dust lies on whatever looks up.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, RGBAFormat } from "three";
import { lots } from "./kit.js";

const SIDE = 512;
// Four sorts of clouds that meet at their edges: soft, ragged, fine, and in thin scratches.
const clouds = () => {
  const out = new Uint8Array(SIDE * SIDE * 4), sum = (from, turns, seed, sharp = false) => { const all = new Float32Array(SIDE * SIDE); let size = 1, whole = 0; for (let t = 0, n = from; t < turns; t += 1, n *= 2) { const luck = lots(seed + t), grid = Float32Array.from({ length: n * n }, luck); for (let y = 0; y < SIDE; y += 1) { const v = (y / SIDE) * n, j = Math.floor(v), b = v - j, tb = b * b * (3 - 2 * b); for (let x = 0; x < SIDE; x += 1) { const u = (x / SIDE) * n, i = Math.floor(u), a = u - i, ta = a * a * (3 - 2 * a), g = (p, q) => grid[(q % n) * n + (p % n)], w = (g(i, j) * (1 - ta) + g(i + 1, j) * ta) * (1 - tb) + (g(i, j + 1) * (1 - ta) + g(i + 1, j + 1) * ta) * tb; all[y * SIDE + x] += size * (sharp ? 1 - Math.abs(2 * w - 1) : w); } } whole += size; size *= 0.55; } let low = 1e9, high = -1e9; for (let n = 0; n < all.length; n += 1) { all[n] /= whole; low = Math.min(low, all[n]); high = Math.max(high, all[n]); } return all.map((v) => (v - low) / (high - low)); };
  [sum(4, 6, 11), sum(8, 6, 37), sum(32, 4, 71), sum(6, 6, 97, true)].forEach((one, k) => { for (let n = 0; n < one.length; n += 1) out[n * 4 + k] = Math.round(one[n] * 255); });
  const map = new DataTexture(out, SIDE, SIDE, RGBAFormat); map.wrapS = map.wrapT = RepeatWrapping; map.magFilter = LinearFilter; map.minFilter = LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 8; map.needsUpdate = true; return map;
};
/** `air`: { head, end, uniforms }: what the picture it stands in adds, so that it goes over into the haze; `dust`: the colour of the ground there, three numbers. */
export const createSkin = ({ air = null, dust = [0.3, 0.24, 0.17], key = "" } = {}) => {
  const map = clouds(), m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { clouds: { value: map }, dusty: { value: dust } }, air?.uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 rim,sort;varying vec4 vRim,vSort;varying vec3 vP,vO,vAt;varying float vTop;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 o=normal;float big_=1.;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;o=mat3(instanceMatrix)*o;big_=length(instanceMatrix[1].xyz);\n#endif\nvAt=(modelMatrix*q).xyz;vTop=normalize(mat3(modelMatrix)*o).y;vP=position*big_;vO=normal;vRim=rim*big_;vSort=sort;\n#ifdef USE_INSTANCING\nvSort.x=fract(sort.x+instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);\n#endif\n}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec4 vRim,vSort;varying vec3 vP,vO,vAt;varying float vTop;uniform sampler2D clouds;uniform vec3 dusty;${air?.head || ""}
      float bare_m=0.,rough_m=.6,high_m=0.;vec3 bumped(vec3 p,vec3 n,float h){vec3 x=dFdx(p),y=dFdy(p),a=cross(y,n),b=cross(n,x);float d=dot(x,a);return normalize(abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b));}`)
      .replace("#include <color_fragment>", `{float luck=vSort.x,kind=vSort.y;vec3 q=vP+luck*vec3(13.1,7.7,29.3),a=abs(vO);bool flat_=a.y>max(a.x,a.z);vec2 p=flat_?q.xz:a.x>a.z?q.zy:q.xy;float far=length(vAt-cameraPosition),wide=max(length(fwidth(p)),1e-4);
      vec4 big=texture2D(clouds,p*.021),mid=texture2D(clouds,p*.13),fin=texture2D(clouds,p*.93);float run=texture2D(clouds,vec2(p.x*.31,p.y*.012)+luck).g,run2=texture2D(clouds,vec2(p.x*1.7,p.y*.04)+luck).r;
      vec2 in_=vRim.zw-abs(vRim.xy);float e=max(0.,min(in_.x,in_.y)),size=min(vRim.z,vRim.w);
      float seam=0.,rivet=0.;if(kind<.5&&size>.7&&vRim.z<900.){vec2 g=vec2(2.4,1.7)*(size>9.?2.5:1.),c=abs(fract((vRim.xy+vRim.zw)/g)-.5)*g,to=g*.5-c;float s=min(to.x,to.y),w=.012+wide*.6;seam=(1.-smoothstep(w*.6,w,s))*min(1.,.02/wide);e=min(e,s+.03);vec2 r=to.x<to.y?vec2(to.x-.07,mod(vRim.y,.21)-.105):vec2(to.y-.07,mod(vRim.x,.21)-.105);rivet=(1.-smoothstep(.014,.022,length(r)))*smoothstep(.02,.006,wide);}
      float worn_=.30*mid.g+.26*big.r+.24*fin.g+.20*fin.b+.30*exp(-e/.035)*(.35+.9*mid.r)+.10*exp(-e/.35),old=mix(.71,.50,luck*luck*.6+.4*big.g);
      vec3 paint=mix(vec3(dot(vColor.rgb,vec3(.3,.55,.15))),vColor.rgb,.62+.25*luck)*(.72+.36*big.r)*(.92+.16*fin.r),under=luck<.2?vec3(.42,.27,.05):luck<.4?vec3(.09,.17,.16):luck<.6?vec3(.33,.31,.26):luck<.8?vec3(.28,.08,.03):vec3(.10,.13,.19);under*=.8+.4*mid.r;
      vec3 rusty=mix(vec3(.030,.016,.011),vec3(.24,.078,.022),smoothstep(.25,.8,mid.r*.55+fin.g*.45));rusty=mix(rusty,vec3(.36,.15,.045),smoothstep(.62,.9,fin.r)*.7);vec3 steel=vec3(.40,.39,.37)*(.7+.4*fin.a);
      float shiny=smoothstep(.5,.9,exp(-e/.018)*.8+fin.a*.45)*.8;
      float soft=.006+wide*.25,l1=smoothstep(old,old+soft,worn_),l2=smoothstep(old+.035,old+.035+soft,worn_),l3=smoothstep(old+.06,old+.06+soft,worn_);vec3 c=paint;float metal=0.,rough=.46+.22*fin.r;
      if(kind<.5){c=mix(c,under,l1);c=mix(c,vec3(.21,.058,.030),l2);c=mix(c,mix(rusty,steel,shiny),l3);metal=l3*mix(.12,.95,shiny);rough=mix(rough,mix(.88,.34,shiny),l3);high_m=-.0016*(l1+l2+l3)+.004*fin.g*l3*(1.-shiny);}
      else if(kind<1.5){float r=smoothstep(old-.10,old+.06,worn_);c=mix(steel*vColor.rgb*1.9,rusty,r);metal=mix(.92,.1,r);rough=mix(.32+.25*fin.r,.9,r);high_m=.003*r*fin.g;}
      else if(kind<2.5){c=vColor.rgb*(.7+.6*fin.r);rough=.82;high_m=.002*fin.g;}
      else if(kind<3.5){c=rusty*(.8+.6*big.r);rough=.93;metal=.08;high_m=.006*fin.g+.003*mid.g;}
      if(kind<3.5){float down=flat_?0.:1.;float streak=down*smoothstep(.52,.80,run*.6+run2*.4)*(.35+.65*big.g);c=mix(c,vec3(.10,.036,.013)*(.6+.8*fin.r),streak*.62);rough=mix(rough,.85,streak*.6);metal*=1.-streak*.7;
      float soot=down*smoothstep(.50,.78,texture2D(clouds,vec2(p.x*.11+.4,p.y*.018)).r);c*=1.-.45*soot;c*=mix(.45,1.,vSort.w);
      c*=1.-.85*seam;high_m-=.004*seam;high_m+=.006*rivet;c=mix(c,rusty,rivet*.35);
      float lies=smoothstep(.74,.97,vTop)*smoothstep(.18,.62,big.g*.5+mid.g*.5+.14);c=mix(c,dusty*(.75+.5*fin.r),lies*.86);rough=mix(rough,.96,lies);metal*=1.-lies;high_m*=1.-.7*lies;}
      float off_=smoothstep(80.,500.,far);diffuseColor.rgb=c;bare_m=metal*(1.-.8*off_);rough_m=clamp(mix(rough,.85,off_),.2,1.);high_m*=smoothstep(40.,6.,far);}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough_m;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=bare_m;")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal=bumped(-vViewPosition,normal,high_m);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=vColor.rgb*vSort.z;")
      .replace("#include <opaque_fragment>", `${air?.end || ""}\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `lost-skin${key}`; const own = m.dispose.bind(m); m.dispose = () => { map.dispose(); own(); }; return m;
};
