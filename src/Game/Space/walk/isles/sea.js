/*! Open Historia — a clear shallow sea: its surface, and the sand under it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The surface only shows what it mirrors, the foam and the Sun's glints; everything seen through it has been coloured by the water already (look.js seenWet).
import { BufferAttribute, BufferGeometry, Color, CustomBlending, DataTexture, FloatType, HalfFloatType, LinearFilter, Matrix4, Mesh, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, Plane, PlaneGeometry, RedFormat, ShaderMaterial, Vector3, Vector4, WebGLRenderTarget } from "three";
import { FAR, SKY } from "../air.js";
import { WET } from "./look.js";
import { bed, SEA } from "./plan.js";

const FINE = 150, MANY = 240, OUT = 58, FARTHEST = 5200;
/** Island, beaches and the sea's floor in one net, close together where he can walk. */
export const createBed = () => {
  const line = [], inner = Array.from({ length: MANY + 1 }, (_, n) => -FINE + (2 * FINE * n) / MANY), grow = (FARTHEST / FINE) ** (1 / OUT); for (let n = OUT; n > 0; n -= 1) line.push(-FINE * grow ** n); line.push(...inner); for (let n = 1; n <= OUT; n += 1) line.push(FINE * grow ** n);
  const side = line.length, pos = new Float32Array(side * side * 3), index = new Uint32Array((side - 1) ** 2 * 6); let o = 0; for (const z of line) for (const x of line) { pos[o] = x; pos[o + 1] = bed(x, z); pos[o + 2] = z; o += 3; } o = 0;
  for (let j = 0; j < side - 1; j += 1) for (let i = 0; i < side - 1; i += 1) { const a = j * side + i, b = a + 1, c = a + side; index[o++] = a; index[o++] = c; index[o++] = b; index[o++] = b; index[o++] = c; index[o++] = c + 1; }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(pos, 3)); g.setIndex(new BufferAttribute(index, 1)); g.computeVertexNormals(); return g;
};
/** Sand, with ripples under water, and earth and moss where things grow. */
export const bedStuff = (all) => {
  const m = new MeshStandardMaterial({ roughness: 1 }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt,vOut;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOut=normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vOut;uniform sampler2D grain;${SKY}${FAR}${WET}`)
      .replace("#include <color_fragment>", `vec2 g=vAt.xz;float off=length(vAt-cameraPosition),close=smoothstep(70.,5.,off);vec4 tiny=texture2D(grain,g*.9),fine=texture2D(grain,g*.17+.3),mid=texture2D(grain,g*.031+.1),wide=texture2D(grain,g*.0057+.6);vec3 N=normalize(vOut);float up=vAt.y-(${SEA.toFixed(2)}),steep=1.-N.y;
      vec3 sand=mix(vec3(.80,.70,.54),vec3(.88,.80,.68),mid.r);sand*=.80+.22*fine.r+.16*(tiny.g-.5)*close;sand=mix(sand,vec3(.60,.42,.34),smoothstep(.62,.78,fine.g*.5+mid.g*.5)*.25);float wetted=smoothstep(.75,.12,up+.35*(mid.r-.5))*step(0.,up);sand*=1.-.38*wetted;
      vec3 weed=mix(vec3(.055,.10,.055),vec3(.16,.15,.06),fine.g);float beds=smoothstep(.52,.62,wide.r*.55+mid.r*.45)*smoothstep(-1.1,-2.2,up)*.88;sand=mix(sand,weed,beds);
      vec3 earth=mix(vec3(.20,.135,.08),vec3(.29,.21,.13),mid.r)*(.75+.5*fine.r);vec3 moss=mix(vec3(.065,.15,.085),vec3(.19,.21,.08),fine.g*.6+mid.g*.4)*(.7+.6*tiny.g);float grow=smoothstep(1.3,2.2,up+1.1*(mid.r-.5)+.5*(fine.r-.5));vec3 c=mix(sand,mix(earth,moss,smoothstep(.34,.52,mid.g*.5+fine.r*.5)),grow);c=mix(c,vec3(.36,.31,.26)*(.6+.7*fine.r),smoothstep(.22,.42,steep+.12*(fine.r-.5))*step(0.,up));
      diffuseColor.rgb=c;float waves=sin(g.x*3.1+g.y*1.3+mid.r*16.)*smoothstep(-.9,-2.,up)*(1.-beds)*smoothstep(60.,8.,off);vec2 lean=(tiny.ba-.5)*(.35+.6*grow)*close+(fine.ba-.5)*(.3+.9*grow)*smoothstep(300.,30.,off)+vec2(.95,.4)*waves*.16;vec3 leans=(viewMatrix*vec4(-lean.x,0.,-lean.y,0.)).xyz;float wetted_=wetted;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(1.,.32,wetted_);").replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <opaque_fragment>", "outgoingLight=seenWet(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "walk-isles-bed"; return m;
};
// How deep the water is, as a picture, for the foam along the shore: `WIDE` metres to each side.
const WIDE = 260, DOTS = 384;
const deepOf = () => { const data = new Float32Array(DOTS * DOTS); for (let j = 0; j < DOTS; j += 1) for (let i = 0; i < DOTS; i += 1) data[j * DOTS + i] = SEA - bed(((i + 0.5) / DOTS - 0.5) * 2 * WIDE, ((j + 0.5) / DOTS - 0.5) * 2 * WIDE); const t = new DataTexture(data, DOTS, DOTS, RedFormat, FloatType); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t; };

/** The surface. `mirror(renderer, scene, camera)` draws what it shows upside down, before the picture itself; without it (`set(false)`) it shows the bare sky. */
export const createSea = (all) => {
  const kept = new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter }), eye = new PerspectiveCamera(), deep = deepOf(), own = { mirrored: { value: 1 }, seen: { value: kept.texture }, flip: { value: new Matrix4() }, deep: { value: deep } };
  const m = new ShaderMaterial({ uniforms: { ...all, ...own }, transparent: true, premultipliedAlpha: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, vertexShader: "uniform mat4 flip;varying vec3 vAt;varying vec4 vFlip;void main(){vec4 q=modelMatrix*vec4(position,1.);vAt=q.xyz;vFlip=flip*q;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader: `precision highp float;varying vec3 vAt;varying vec4 vFlip;uniform sampler2D grain,seen,deep;uniform float mirrored;${SKY}${FAR}
    vec2 ripple(vec2 g,float off){vec2 w=vec2(seconds*.013,seconds*.009);vec2 a=(texture2D(grain,g*.021+w*.5).ba-.5)*.34+(texture2D(grain,g*.071-w*1.1).ba-.5)*.42*smoothstep(420.,40.,off)+(texture2D(grain,g*.27+w*2.3).ba-.5)*.30*smoothstep(90.,6.,off)+(texture2D(grain,g*.83-w*3.1).ba-.5)*.14*smoothstep(26.,2.,off);return a;}
    void main(){vec3 v=vAt-cameraPosition;float off=length(v);v/=off;vec2 g=vAt.xz,s=ripple(g,off)*mix(.30,.15,smoothstep(60.,900.,off));vec3 n=normalize(vec3(-s.x,1.,-s.y));if(dot(n,v)>-.02)n=normalize(n-v*(dot(n,v)+.02));float f=.02+.98*pow(1.-clamp(dot(n,-v),0.,1.),5.);f=min(f,.92);vec3 r=reflect(v,n);r.y=abs(r.y);
    vec3 c=skyBare(r);if(mirrored>.5){vec2 p=vFlip.xy/vFlip.w*.5+.5;p+=vec2(n.x,n.z)*vec2(.55,-.75)*mix(1.,.4,smoothstep(20.,400.,off));vec4 m=texture2D(seen,clamp(p,.002,.998));c=m.rgb;}
    c+=sunTint*(smoothstep(.9975,.9996,dot(r,toSun))*22.+pow(max(dot(r,toSun),0.),260.)*1.2);
    vec2 u=g/${(2 * WIDE).toFixed(1)}+.5;float d=u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.?texture2D(deep,u).r:9.;float lace=texture2D(grain,g*.21+vec2(seconds*.004,0.)).r*.6+texture2D(grain,g*.57-vec2(0.,seconds*.006)).g*.4,swell=.5+.5*sin(seconds*.55+d*7.+texture2D(grain,g*.02).r*9.);f*=smoothstep(.0,.42,d);float foam=smoothstep(.50,.04,d-.16*swell)*smoothstep(.40,.60,lace+.16*smoothstep(.25,.02,d))*smoothstep(-.06,.05,d)*.8+smoothstep(.07,.0,abs(d-.42-.30*swell))*smoothstep(.44,.6,lace)*.5;
    vec3 white_=(skyBare(vec3(0.,1.,0.))*1.6+sunTint*toSun.y*1.5)*.62;c=c*f*(1.-foam)+white_*foam;float a=clamp(f*(1.-foam)+foam,0.,1.);gl_FragColor=vec4(seenFar(c/max(a,.001),vAt,cameraPosition)*a,a);}` });
  const mesh = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m); mesh.scale.set(18000, 1, 18000); mesh.position.y = SEA; mesh.frustumCulled = false; mesh.renderOrder = 4;
  const cut = new Plane(), four = new Vector4(), q = new Vector4(), up = new Vector3(0, 1, 0), at = new Vector3(), to = new Vector3(), way = new Vector3();
  return {
    mesh, size(w, h) { kept.setSize(Math.max(4, Math.round(w / 2)), Math.max(4, Math.round(h / 2))); }, set(on) { own.mirrored.value = on ? 1 : 0; }, get on() { return own.mirrored.value > 0.5; },
    // (As three.js's Reflector does it: seen from as far under the surface, and cut off at it.)
    mirror(renderer, scene, camera) {
      camera.updateMatrixWorld(); at.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(way); to.copy(at).add(way); eye.position.set(at.x, 2 * SEA - at.y, at.z); eye.up.copy(up).applyQuaternion(camera.quaternion).reflect(up).negate(); eye.up.set(0, 1, 0); eye.lookAt(to.x, 2 * SEA - to.y, to.z); eye.updateMatrixWorld(); eye.projectionMatrix.copy(camera.projectionMatrix); own.flip.value.copy(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
      cut.setFromNormalAndCoplanarPoint(up, at.set(0, SEA - 0.04, 0)).applyMatrix4(eye.matrixWorldInverse); four.set(cut.normal.x, cut.normal.y, cut.normal.z, cut.constant); const e = eye.projectionMatrix.elements; q.set((Math.sign(four.x) + e[8]) / e[0], (Math.sign(four.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); four.multiplyScalar(2 / four.dot(q)); e[2] = four.x; e[6] = four.y; e[10] = four.z + 1; e[14] = four.w; eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
      const shade = renderer.shadowMap.needsUpdate, was = renderer.getRenderTarget(); renderer.shadowMap.needsUpdate = false; mesh.visible = false; renderer.setRenderTarget(kept); renderer.clear(); renderer.render(scene, eye); renderer.setRenderTarget(was); mesh.visible = true; renderer.shadowMap.needsUpdate = shade;
    },
    dispose() { kept.dispose(); deep.dispose(); mesh.geometry.dispose(); m.dispose(); },
  };
};
/** What the water does to light: how fast it swallows red, green and blue, and its own glow. */
export const waterOf = () => ({ drink: { value: new Color().setRGB(0.3, 0.036, 0.03) }, milk: { value: new Color().setRGB(0.016, 0.205, 0.235) } });
