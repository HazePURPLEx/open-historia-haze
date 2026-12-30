/*! Open Historia — brine so still that the sky stands in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `brine` (runtime/space/age/worldThemes.js). The brine itself is a clear skin over a bed whose colour the ground has already (open/brine.js): it mirrors, and the rims of salt between the pans stand out of it. What it mirrors is a small picture
// of everything that stands above it, drawn beforehand from where his eyes would be under the brine; from higher up only the colour of the sky.
import { HalfFloatType, LinearFilter, Matrix4, MeshStandardMaterial, PerspectiveCamera, Vector2, Vector3, Vector4, WebGLRenderTarget } from "three";
import { step } from "../ground/land.js";
import { RIMS } from "../open/brine.js";
import { FAR, GLINT, SKY } from "./air.js";
import { OVER } from "./stuff.js";

/** From how high up the mirror fades, and is gone, in metres; and how fine its picture is against his. */
const FROM = 900, GONE = 2200, FINE = 0.5;
/** `globe`: { value: half across the world in metres }; `mirror`: createMirror().uniforms. Each point has `over`: how deep the brine is there, and `spot`: where it lies (open/tiles.js). `level`: it lies on level land whose metres go along x and z (roseLand.js). */
export const brineStuff = (all, globe, mirror, { level = false } = {}) => {
  const m = new MeshStandardMaterial({ roughness: 0.8, metalness: 0, transparent: true, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, mirror, { globe }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float over;attribute vec2 spot;uniform float globe;varying vec3 vAt,vAlong,vAcross;varying vec2 vSpot;varying float vOver;")
      .replace("#include <project_vertex>", `#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOver=over;vSpot=spot;${level ? "vAlong=vec3(1.,0.,0.);vAcross=vec3(0.,0.,1.);" : `{vec3 p=normalize(vAt+vec3(0.,globe,0.))*mat3(modelMatrix),b=abs(p),r,u;if(b.z>=b.x&&b.z>=b.y){r=vec3(sign(p.z),0.,0.);u=vec3(0.,1.,0.);}else if(b.x>=b.y){r=vec3(0.,0.,-sign(p.x));u=vec3(0.,1.,0.);}else{r=vec3(1.,0.,0.);u=vec3(0.,0.,-sign(p.y));}vAlong=mat3(modelMatrix)*normalize(r-p*dot(p,r));vAcross=mat3(modelMatrix)*normalize(u-p*dot(p,u));}`}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vAlong,vAcross;varying vec2 vSpot;varying float vOver;uniform sampler2D grain,brMirror;uniform mat4 brMirrorAt;uniform float brMuch;${SKY}${FAR}${GLINT}${RIMS}`)
      .replace("#include <color_fragment>", `vec2 g=vSpot;float off=length(vAt-cameraPosition),px=max(length(dFdx(g)),length(dFdy(g))),away_=min(length(dFdx(g)),length(dFdy(g)));vec4 fine=texture2D(grain,g*.17),tiny=texture2D(grain,g*.9);
        // The rims: a crust as wide as a hand or two, white, in little cubes, broken off here and there. From far off they are only a paler share of the brine.
        Rim rim=Rim(9.,0.,vec2(0.),.5);if(off<700.)rim=rimAt(g);float pans_=smoothstep(.75,.42,vOver)*smoothstep(700.,250.,off),rough_=.035*(tiny.r-.5)+.05*(fine.g-.5),e_=rim.e+rough_,w_=rim.wide,cut_=max(px*.6,.004),crust_=pans_*smoothstep(w_+cut_,w_-cut_,e_)*step(.012,w_)*min(1.,(w_*2.4)/max(px,.001));
        float edge_1=smoothstep(.012,-.012,vOver-.03*(fine.r-.5)-.02*(tiny.g-.5));
        float near_=smoothstep(30.,8.,off)*smoothstep(.07,.03,px);vec4 k1=near_>0.?cube_(g,.08,.85,41):vec4(0.);float t_=clamp(e_/max(w_,.01),0.,1.);vec2 lean_=-rim.way*6.*t_*(1.-t_)*.42*smoothstep(.25,.03,px)+((tiny.ba-.5)*1.4+(fine.ba-.5)*.5)*smoothstep(.5,.1,px)+k1.yz*.9*near_;
        diffuseColor.rgb=mix(vec3(.78,.74,.71),vec3(.97,.955,.935),smoothstep(.36,.62,tiny.r*.5+fine.b*.5))*mix(1.,.82+.22*k1.x,near_)*mix(1.,.86,smoothstep(.75,1.,t_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.50,.47),.45*smoothstep(.70,1.,t_));
        // The skin: level. Only far out a breath of wind goes over it.
        float wind_=smoothstep(.52,.66,texture2D(grain,g*vec2(.0008,.0021)+seconds*.0004).r)*smoothstep(80.,500.,off);vec2 ripples=(texture2D(grain,g*.31+vec2(seconds*.011,seconds*.007)).ba+texture2D(grain,g*.83-vec2(seconds*.013,-seconds*.009)).ba-1.)*(.0045+.035*wind_)*smoothstep(1.6,.2,px*.5);
        vec3 leans=(viewMatrix*vec4(-(vAlong*lean_.x+vAcross*lean_.y),0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);")
      .replace("#include <opaque_fragment>", `{vec3 v=normalize(vAt-cameraPosition),n=normalize(vec3(0.,1.,0.)-vAlong*ripples.x-vAcross*ripples.y),r=reflect(v,n);r.y=abs(r.y)+.002;float F=.025+.975*pow(1.-max(-dot(v,n),0.),5.);F=min(1.,F*1.25+.02);
        vec3 back=skyBare(normalize(r));back+=sunTint*glint(-v,g)*.10*step(.0,toSun.y)*(1.-brMuch);
        if(brMuch>0.){vec4 p=brMirrorAt*vec4(vAt+(vAlong*ripples.x+vAcross*ripples.y)*-min(off,400.)*.9,1.);vec2 u=p.xy/max(p.w,1e-4)*.5+.5;if(p.w>0.&&all(greaterThan(u,vec2(.002)))&&all(lessThan(u,vec2(.998)))){vec4 m_=texture2D(brMirror,u);back=mix(back,m_.rgb,brMuch*min(1.,m_.a*2.));}}
        // (A thin tint: brine isn't quite clear even at its skin.)
        outgoingLight+=diffuseColor.rgb*sunTint*.62*exp(-max(toSun.y,0.)*3.)*smoothstep(-.06,.10,toSun.y);back*=vec3(.98,.93,.92);float skin_=F*(1.-edge_1),a_=crust_+(1.-crust_)*skin_;a_*=1.-edge_1;outgoingLight=(outgoingLight*crust_+back*(1.-crust_)*F)*(1.-edge_1);diffuseColor.a=vOver<-.25?0.:a_;outgoingLight/=max(diffuseColor.a,.02);outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);}\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `still-brine${level ? "-level" : ""}`; return m;
};
/** The picture in the brine. `before()` draws it, before his own: `level`: how high the brine stands where he is, `over`: how high he is above it, `hidden`: what isn't to be seen in it (the ground, the brine itself); `instead()`: puts simpler shapes in the place of others for it, and gives what sets them back; `much`: how much of it there is at most, 0 to 1. */
export const createMirror = () => {
  const to = new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, generateMipmaps: false }), below = new PerspectiveCamera(), size = new Vector2(), ahead = new Vector3(), at = new Vector3(), plane = new Vector4(), q = new Vector4(), uniforms = { brMirror: { value: null }, brMirrorAt: { value: new Matrix4() }, brMuch: { value: 0 } };
  return {
    uniforms,
    before(renderer, scene, camera, { level, over, hidden = [], instead = null, much: most = 1 }) {
      const much = most * (1 - step(FROM, GONE, over)); uniforms.brMuch.value = 0; if (much <= 0 || camera.position.y <= level + 0.02) return;
      renderer.getDrawingBufferSize(size); const w = Math.max(2, Math.round(size.x * FINE)), h = Math.max(2, Math.round(size.y * FINE)); if (to.width !== w || to.height !== h) to.setSize(w, h);
      camera.getWorldDirection(ahead); below.position.set(camera.position.x, 2 * level - camera.position.y, camera.position.z); below.up.set(0, 1, 0).applyQuaternion(camera.quaternion); below.up.y *= -1; ahead.y *= -1; below.up.negate(); below.lookAt(at.copy(below.position).add(ahead));
      Object.assign(below, { fov: camera.fov * 1.06, aspect: camera.aspect, near: camera.near, far: camera.far }); below.updateProjectionMatrix(); below.updateMatrixWorld(true); uniforms.brMirrorAt.value.multiplyMatrices(below.projectionMatrix, below.matrixWorldInverse);
      // (What lies under the brine is cut off at its skin: the nearest thing the camera sees is that skin.)
      plane.set(0, 1, 0, -(level + 0.01)); q.copy(plane).applyMatrix4(at_.copy(below.matrixWorld).transpose()); const p = below.projectionMatrix.elements, k = clip_.set((Math.sign(q.x) + p[8]) / p[0], (Math.sign(q.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); q.multiplyScalar(2 / q.dot(k)); p[2] = q.x; p[6] = q.y; p[10] = q.z + 1; p[14] = q.w; below.projectionMatrixInverse.copy(below.projectionMatrix).invert();
      const was = renderer.getRenderTarget(), clears = renderer.autoClear, fresh = renderer.shadowMap.needsUpdate, back = instead?.(), seen = hidden.map((one) => one.visible); for (const one of hidden) one.visible = false; renderer.shadowMap.needsUpdate = false; renderer.autoClear = true;
      renderer.setRenderTarget(to); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, below); renderer.setClearColor(0, 1); renderer.setRenderTarget(was); renderer.autoClear = clears; renderer.shadowMap.needsUpdate = fresh; hidden.forEach((one, n) => { one.visible = seen[n]; }); back?.(); uniforms.brMirror.value = to.texture; uniforms.brMuch.value = much;
    },
    dispose() { to.dispose(); },
  };
};
const at_ = new Matrix4(), clip_ = new Vector4();
