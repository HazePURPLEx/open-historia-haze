/*! Open Historia — the ship's computer, as light over the bridge © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A head and shoulders of blue light over a white foot. She turns to whoever stands before her, and the lines on her shine while she speaks. What she says is
// runtime/space/age/vesper.js; her model is the player's own (things.js).
import { AdditiveBlending, BoxGeometry, Color, CustomBlending, CylinderGeometry, DoubleSide, Group, LatheGeometry, LessEqualDepth, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoBlending, OneFactor, OneMinusSrcAlphaFactor, PointLight, ShaderMaterial, Vector2 } from "three";
import { loadPicture, loadThing } from "./things.js";

const VERTEX = "varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}";
const HER = `uniform sampler2D map;uniform float seconds,talks,low,high,calm;varying vec2 vU;varying vec3 vN,vP;void main(){vec3 c=texture2D(map,vU).rgb,n=normalize(vN),e=normalize(cameraPosition-vP);float l=dot(c,vec3(.3,.5,.2)),face=max(0.,dot(n,e)),rim=pow(1.-face,2.4),line=smoothstep(.16,.42,c.g-c.r*1.15)*smoothstep(.2,.5,c.b),lit=.35+.65*max(0.,dot(n,normalize(e+vec3(.2,.7,.1))));
 float up=(vP.y-low)/(high-low),scan=.88+.12*smoothstep(-.4,.6,sin(vP.y*1150.-seconds*3.*calm)),fade=smoothstep(-.02,.10,up),speaks=talks*(.55+.45*sin(seconds*11.)*sin(seconds*7.3+up*5.)*calm);vec3 col=(c*vec3(.62,1.15,1.7)*lit*2.1+vec3(.02,.07,.13)*lit)+vec3(.12,.5,.95)*rim*.9+vec3(.35,.95,1.25)*line*(.9+3.*speaks);float a=(.95+.05*l)*fade;gl_FragColor=vec4(col*scan*fade,a);}`;
const BEAM = "varying vec2 vU;varying vec3 vN,vP;void main(){float f=abs(dot(normalize(vN),normalize(cameraPosition-vP)));gl_FragColor=vec4(vec3(.10,.42,.85)*pow(1.-vU.y,1.8)*f*.55,1.);}";
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), MOST = 0.7;

/** `at`: her row of plan.js `things`. { group, talks (0 to 1), looks(me), step(seconds), dispose() }; `me`: { x, z } of whoever is before her, or null. */
export const createVesper = async (at, { calm = false } = {}) => {
  const [{ geometry }, map] = await Promise.all([loadThing("vesper"), loadPicture("vesper-base", true)]), group = new Group(), low = at.y - 0.95 * at.size, foot = low - 0.05, held = [geometry, map];
  const uniforms = { map: { value: map }, seconds: { value: 0 }, talks: { value: 0 }, low: { value: low }, high: { value: at.y + 0.95 * at.size }, calm: { value: calm ? 0 : 1 } }, keep = (one) => { held.push(one); return one; };
  // (First only how far away she is, so that nothing behind her face is seen through it.)
  const light = keep(new ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: LessEqualDepth, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms, vertexShader: VERTEX, fragmentShader: HER })), solid = keep(new ShaderMaterial({ transparent: true, colorWrite: false, depthWrite: true, blending: NoBlending, uniforms, vertexShader: VERTEX, fragmentShader: HER }));
  const her = new Group(); for (const [n, stuff] of [solid, light].entries()) { const one = new Mesh(geometry, stuff); one.renderOrder = 3 + n; her.add(one); } her.scale.setScalar(at.size); her.position.set(at.x, at.y, at.z); her.rotation.y = at.turn; group.add(her);
  // What she stands over: a white foot with two rings of light, and the light going up from it.
  const white = keep(new MeshStandardMaterial({ color: "#e6eaee", roughness: 0.35, metalness: 0.05 })), dark = keep(new MeshStandardMaterial({ color: "#1b2026", roughness: 0.4, metalness: 0.5 })), blue = keep(new MeshBasicMaterial({ color: new Color("#4fc0ff").multiplyScalar(3.2) }));
  const turned = (rows, stuff) => { const one = new Mesh(keep(new LatheGeometry(rows.map(([r, y]) => new Vector2(r, y)), 64)), stuff); one.position.set(at.x, 0, at.z); one.castShadow = one.receiveShadow = stuff !== blue; group.add(one); };
  turned([[0.0001, 0], [0.2, 0], [0.205, 0.02], [0.2, 0.05], [0.15, 0.06], [0.15, foot - 0.14], [0.235, foot - 0.045], [0.24, foot - 0.02], [0.232, foot]], white); turned([[0.232, foot], [0.205, foot - 0.012], [0.0001, foot - 0.014]], dark); turned([[0.196, foot - 0.011], [0.202, foot - 0.007], [0.208, foot - 0.011]], blue); for (const y of [0.09, foot - 0.2]) turned([[0.151, y], [0.154, y + 0.007], [0.151, y + 0.014]], blue);
  const slot = keep(new BoxGeometry(0.012, foot - 0.42, 0.012)); for (let n = 0; n < 6; n += 1) { const a = (n / 6) * Math.PI * 2 + 0.3, one = new Mesh(slot, dark); one.position.set(at.x + Math.cos(a) * 0.148, foot / 2 - 0.05, at.z + Math.sin(a) * 0.148); group.add(one); }
  const beam = new Mesh(keep(new CylinderGeometry(0.27, 0.19, 0.42, 48, 1, true)), keep(new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, vertexShader: VERTEX, fragmentShader: BEAM }))); beam.position.set(at.x, foot + 0.2, at.z); beam.renderOrder = 6; group.add(beam);
  const glows = [[at.x + 0.25, at.y, at.z + 0.35, 1.6, 3.2], [at.x, foot + 0.1, at.z, 0.8, 1.8]].map(([x, y, z, power, reach]) => { const one = new PointLight("#59b8ff", power, reach, 1.8); one.position.set(x, y, z); one.userData.power = power; group.add(one); return one; });
  let me = null, talks = 0;
  return {
    group, talks: 0, looks(who) { me = who; },
    step(dt) {
      uniforms.seconds.value += dt; talks += (this.talks - talks) * (1 - Math.exp(-dt * 7)); uniforms.talks.value = talks; for (const one of glows) one.intensity = one.userData.power * (1 + 0.5 * talks);
      const to = me ? Math.max(-MOST, Math.min(MOST, wrap(Math.atan2(me.x - at.x, me.z - at.z) - at.turn))) : 0; her.rotation.y += (at.turn + to - her.rotation.y) * (calm ? 1 : 1 - Math.exp(-dt * 3));
    },
    dispose() { group.removeFromParent(); for (const one of held) one.dispose(); for (const one of glows) one.dispose(); },
  };
};
