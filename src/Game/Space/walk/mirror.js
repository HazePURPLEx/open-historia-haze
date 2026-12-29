/*! Open Historia — a still lake that shows all that stands round it once more © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `mere` (runtime/space/age/worldThemes.js). Before each picture everything is drawn a second time, at half the size, as it looks from under the water; the water shows that, stirred a little by the
// wind, and the more of it the flatter one looks across it. Where the water lies at another height than the lake (a sea, a pool in the hills) it shows the sky alone.
import { Color, HalfFloatType, Matrix4, PerspectiveCamera, Plane, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget } from "three";
import { FAR, SKY } from "./air.js";
import { OVER } from "./stuff.js";

const held = new WeakMap();
/** What the lake's water and the second drawing share. x: how high the lake stands, y: how much of the second drawing there is, 0 to 1. */
const shared = (all) => { if (!held.has(all)) held.set(all, { mirrored: { value: null }, mirrorAt: { value: new Matrix4() }, mirror: { value: new Vector2(-1e9, 0) } }); return held.get(all); };

/** The water. Each point of its shape has `over`: how deep it is there, in metres. */
export const mereStuff = (all, { water }) => {
  const rgb = (hex) => ({ value: new Color(hex) });
  return new ShaderMaterial({ transparent: true, ...OVER, uniforms: { ...all, ...shared(all), shallow: rgb(water.shallow), deep: rgb(water.deep) },
    vertexShader: "attribute float over;varying vec3 vAt;varying float vOver;\n#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main(){vAt=(modelMatrix*vec4(position,1.)).xyz;vOver=over;gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);\n#include <logdepthbuf_vertex>\n}",
    fragmentShader: `varying vec3 vAt;varying float vOver;uniform sampler2D grain,mirrored;uniform mat4 mirrorAt;uniform vec2 mirror;uniform vec3 shallow,deep;\n#include <common>\n#include <logdepthbuf_pars_fragment>\n${SKY}${FAR}
void main(){
#include <logdepthbuf_fragment>
vec3 v=vAt-cameraPosition;float off=length(v);v/=off;vec2 g=vAt.xz,gx=dFdx(g),gy=dFdy(g);float px=max(length(gx),length(gy));
// (Two trains of small waves where a breath of wind lies on it, none where it doesn't; each only while it is wider than a point.)
float breath=smoothstep(.42,.66,texture2D(grain,g*.0047+seconds*.0006).r*.62+texture2D(grain,g*.019-seconds*.001).g*.38);
vec2 lean=(textureGrad(grain,g*.055+vec2(seconds*.011,seconds*.006),gx*.055,gy*.055).ba+textureGrad(grain,g*.041-vec2(seconds*.008,-seconds*.009),gx*.041,gy*.041).ba-1.)*(.012+.030*breath);
lean+=(textureGrad(grain,g*.33+vec2(seconds*.031,-seconds*.022),gx*.33,gy*.33).ba-.5)*(.012+.055*breath)*smoothstep(1.6,.2,px);
vec3 n=normalize(vec3(-lean.x,1.,-lean.y));float to=max(.004,-dot(v,n)),f=.03+.97*pow(1.-min(1.,to),4.2);vec3 r=reflect(v,n);r.y=abs(r.y);
vec3 seen=skyBare(normalize(r));float same_=step(abs(vAt.y-mirror.x),2.)*mirror.y;
if(same_>0.){vec4 q=mirrorAt*vec4(vAt,1.);vec2 u=q.xy/q.w*.5+.5;// (Where a ray that leaves a little askew comes out on the picture.)
vec4 t=mirrorAt*vec4(vAt+r*(off*2.+40.),1.);vec2 w=t.xy/t.w*.5+.5;w.x=mix(u.x,w.x,.45);float draw_=.0012+.0065*breath*smoothstep(20.,400.,off);vec3 sum=vec3(0.);for(int k=-2;k<=2;k++)sum+=texture2D(mirrored,clamp(w+vec2(0.,float(k)*draw_),.002,.998)).rgb*(k==0?.32:abs(k)==1?.22:.12);float in_=smoothstep(-.02,.03,min(min(w.x,1.-w.x),min(w.y,1.-w.y)));seen=mix(seen,sum,same_*in_);}
float clear_=exp(-max(vOver,0.)*1.1/max(.18,to));vec3 up_=skyBare(vec3(0.,1.,0.))+skyBare(normalize(vec3(.3,.25,.2)))*.5,c=mix(deep,shallow,.25)*up_*1.3;c=mix(c,seen,f);
float a=mix(1.,f+.10,clear_)*smoothstep(-.02,.05,vOver);gl_FragColor=vec4(seenFar(c,vAt,cameraPosition)*a,a);}` });
};
/** The second drawing. `skip`: what isn't drawn in it. */
export const createMirror = (all) => {
  const its = shared(all), target = new WebGLRenderTarget(2, 2, { type: HalfFloatType }), below = new PerspectiveCamera(), size = new Vector2(), look = new Vector3(), at = new Vector3(), up = new Vector3(), plane = new Plane(), cut = new Vector4(), far = new Vector4(), level = new Vector3();
  return {
    /** `high`: how high the lake stands; `over`: how high he is over the ground; `open`: whether any of the lake is near enough to be seen; `hidden`: what isn't to be drawn in it. */
    before(renderer, scene, camera, { high, over, open, hidden }) {
      const much = open ? 1 - Math.min(1, Math.max(0, (over - 700) / 900)) : 0; its.mirror.value.set(high, much); camera.updateMatrixWorld(); at.setFromMatrixPosition(camera.matrixWorld); if (much <= 0 || at.y <= high + 0.05) { its.mirror.value.y = 0; return; }
      renderer.getDrawingBufferSize(size); const w = Math.max(2, size.x >> 1), h = Math.max(2, size.y >> 1); if (target.width !== w || target.height !== h) target.setSize(w, h);
      // (The camera, turned over at the water.)
      const turned = (v) => { v.y = 2 * high - v.y; return v; }; camera.getWorldDirection(look); level.copy(at).add(look); up.set(0, 1, 0).applyQuaternion(camera.quaternion); below.position.copy(turned(at)); below.up.set(up.x, -up.y, up.z); below.lookAt(turned(level)); below.near = camera.near; below.far = camera.far; below.updateMatrixWorld(true); below.projectionMatrix.copy(camera.projectionMatrix);
      its.mirrorAt.value.multiplyMatrices(below.projectionMatrix, below.matrixWorldInverse);
      // (What lies under the water would stand in the way: the nearest it sees is the water itself.)
      plane.setFromNormalAndCoplanarPoint(up.set(0, 1, 0), level.set(0, high - 0.05, 0)).applyMatrix4(below.matrixWorldInverse); cut.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const p = below.projectionMatrix.elements; far.set((Math.sign(cut.x) + p[8]) / p[0], (Math.sign(cut.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); cut.multiplyScalar(2 / cut.dot(far)); p[2] = cut.x; p[6] = cut.y; p[10] = cut.z + 1; p[14] = cut.w; below.projectionMatrixInverse.copy(below.projectionMatrix).invert();
      const was = renderer.getRenderTarget(), { shadowMap } = renderer, fresh = shadowMap.needsUpdate, clears = renderer.autoClear, seen = hidden.filter((one) => one?.visible); shadowMap.needsUpdate = false; renderer.autoClear = true; for (const one of seen) one.visible = false; its.mirrored.value = null; renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, below);
      its.mirrored.value = target.texture; for (const one of seen) one.visible = true; shadowMap.needsUpdate = fresh; renderer.autoClear = clears; renderer.setRenderTarget(was);
    },
    dispose() { target.dispose(); },
  };
};
