/*! Open Historia — what wheels and boots throw up, and the marks wheels leave © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two picture calls for all of it. Marks: a strip for each wheel, laid on the land as it is drawn; the oldest make room for new ones. Dust: grains and puffs in the ground's own colour. What a puff does comes from when and how it was
// thrown and from the time alone, so nothing is worked out for it later: without air all of it falls back at once in bows, as high as the world's pull lets it; with air it stays behind and drifts.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3 } from "three";

const PIECES = 700, EVERY = 0.42, LIFT = 0.022, PUFFS = 420;
const last = (attribute) => { attribute.setUsage(DynamicDrawUsage); return attribute; };

/** `kind`: which vehicle (kinds/); `floor`: floor.js; `paint(x, z, out)`: the colour of the ground there, in light; `gravity`, `airy`: whether there is air.
 *  `air`: { uniforms, code }: how the place lights dust and what one sees through its air: `sunlit`, `rim`, `toSun`, `grain`, hazed(colour, at) and shown(colour), as made/look.js AIR has them. */
export const createTrail = ({ kind, floor, paint, air, gravity, airy }) => {
  const HALF = kind.wheels.mark, eye = new Vector3(), time = { value: 0 }, all = { ...air.uniforms, eye: { value: eye }, time }, meshes = [], held = [], put = (g, m, order) => { const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = order; mesh.visible = false; mesh.onBeforeRender = (_, __, camera) => { if (eye.equals(camera.position)) return; eye.copy(camera.position); m.uniformsNeedUpdate = true; }; meshes.push(mesh); held.push(g, m); return mesh; };
  // Marks: four strips, each a ring of pieces; `made`: when, so that the newest pictures and the oldest pieces fade.
  const MANY = PIECES * 4, at = last(new BufferAttribute(new Float32Array(MANY * 4 * 3), 3)), on = last(new BufferAttribute(new Float32Array(MANY * 4 * 3), 3)), order = new Uint32Array(MANY * 6), marks = new BufferGeometry(); for (let n = 0; n < MANY; n += 1) { const k = n * 4; order.set([k, k + 1, k + 2, k + 2, k + 1, k + 3], n * 6); } marks.setAttribute("position", at); marks.setAttribute("on", on); marks.setIndex(new BufferAttribute(order, 1));
  const strips = put(marks, new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -3, toneMapped: false, uniforms: { ...all },
    vertexShader: "attribute vec3 on;varying vec3 vOn;varying float vOff;uniform vec3 eye;void main(){vOn=on;vOff=distance(position,eye);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
    // (A bed pressed flat, bars across it where the cleats stood, and an edge that was pushed up beside it.)
    fragmentShader: `precision highp float;varying vec3 vOn;varying float vOff;void main(){float x=abs(vOn.x),bed=smoothstep(1.,.80,x),k=fract(vOn.y*${kind.wheels.bars.toFixed(2)}+.55*x*(vOn.x<0.?1.:-1.)),bar=smoothstep(.10,.22,k)*smoothstep(.62,.50,k),near=smoothstep(26.,9.,vOff);float a=bed*mix(.24,.12+.34*bar,near)*vOn.z*smoothstep(170.,90.,vOff);if(a<.004)discard;gl_FragColor=vec4(0.,0.,0.,a);}`,
  }), 1);
  const ends = Array.from({ length: 4 }, () => ({ n: 0, from: null, way: 0 }));
  const lay = (w, x, z, much) => {
    const it = ends[w]; if (!it.from) { it.from = { x, z, left: null }; return; } const dx = x - it.from.x, dz = z - it.from.z, l = Math.hypot(dx, dz); if (l < EVERY) return; if (l > 4) { it.from = { x, z, left: null }; return; } const sx = (-dz / l) * HALF, sz = (dx / l) * HALF, point = (a, b) => [a, floor.ground(a, b) + LIFT, b], left = point(x + sx, z + sz), right = point(x - sx, z - sz), was = it.from.left ? [it.from.left, it.from.right] : [point(it.from.x + sx, it.from.z + sz), point(it.from.x - sx, it.from.z - sz)], piece = (w * PIECES + (it.n % PIECES)) * 4;
    [was[0], was[1], left, right].forEach((p, k) => { at.setXYZ(piece + k, ...p); on.setXYZ(piece + k, k % 2 ? -1 : 1, k < 2 ? it.way : it.way + l, k < 2 ? it.from.much ?? much : much); }); for (const [one, wide] of [[at, 3], [on, 3]]) { one.addUpdateRange(piece * wide, 4 * wide); one.needsUpdate = true; } it.n += 1; it.way += l; it.from = { x, z, left, right, much }; strips.visible = true;
  };
  // Dust.
  const g = new InstancedBufferGeometry(), begins = last(new InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4)), flies = last(new InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4)), looks = last(new InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4)); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("begins", begins); g.setAttribute("flies", flies); g.setAttribute("looks", looks); g.instanceCount = PUFFS; for (let n = 0; n < PUFFS; n += 1) begins.setW(n, -1e4);
  const dust = put(g, new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2, toneMapped: false, uniforms: { ...all, falls: { value: gravity }, airy_: { value: airy ? 1 : 0 } },
    vertexShader: "attribute vec4 begins,flies,looks;uniform float time,falls,airy_;uniform vec3 eye;varying vec2 vOn;varying vec4 vHue;varying float vOwn;varying vec3 vAt;varying float vLow;void main(){float t=time-begins.w,life=flies.w,k=t/life;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float slow=airy_>.5?(1.-exp(-t*2.6))/2.6:t;vec3 p=begins.xyz+flies.xyz*slow;p.y+=airy_>.5?.16*t:-.5*falls*t*t;float r=looks.w*(airy_>.5?.5+2.2*sqrt(k):.7+.9*k);p.y=max(p.y,begins.y+r*.12);vec3 v=normalize(p-eye),side=normalize(vec3(-v.z,0.,v.x)),up=cross(side,v);float a=fract(begins.x*7.31+begins.z*3.17)*6.28;vec2 q=vec2(cos(a)*position.x-sin(a)*position.y,sin(a)*position.x+cos(a)*position.y);p+=(side*q.x+up*q.y)*r;vOn=position.xy;vOwn=a;vHue=vec4(looks.rgb,airy_>.5?pow(1.-k,1.4)*smoothstep(0.,.06,k)*.42:(1.-k*k)*.55);vAt=p;vLow=(p.y-begins.y+.06)/(r*.55);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
    fragmentShader: `precision highp float;varying vec2 vOn;varying vec4 vHue;varying float vOwn;varying vec3 vAt;varying float vLow;uniform float airy_;${air.code}void main(){float d=length(vOn);if(d>1.)discard;vec4 n=texture2D(grain,vOn*(airy_>.5?.12:.34)+vOwn*3.7);float a=smoothstep(1.,.2,d+1.1*(n.r-.5))*vHue.a*smoothstep(1.,.55,d)*(airy_>.5?smoothstep(0.,1.,vLow):smoothstep(-.2,.3,vLow));if(airy_<.5)a*=smoothstep(.38,.62,n.g+.30*(1.-d));if(a<.006)discard;vec3 v=normalize(vAt-eye);float lit=.62+.38*clamp((n.b-.5)*toSun.x+(n.a-.5)*toSun.z+toSun.y+.3,0.,1.);vec3 c=vHue.rgb*(sunlit*lit*1.25+rim*.5)*(1.+.7*pow(max(dot(v,toSun),0.),5.));gl_FragColor=vec4(shown(hazed(c,vAt)),a);\n#include <colorspace_fragment>\n}`,
  }), 8);
  let next = 0; const hue = [0, 0, 0], luck = () => Math.random() - 0.5;
  const throwUp = (x, y, z, way, wide) => { paint(x, z, hue); const o = next % PUFFS, high = Math.max(0.2, way[1]), life = airy ? 1.1 + Math.random() * 1.5 : Math.min(9, (2 * high) / gravity + 0.15); begins.setXYZW(o, x, y, z, time.value); flies.setXYZW(o, way[0], high, way[2], life); looks.setXYZW(o, hue[0], hue[1], hue[2], wide); for (const one of [begins, flies, looks]) { one.addUpdateRange(o * 4, 4); one.needsUpdate = true; } next += 1; dust.visible = true; };
  let owed = [0, 0, 0, 0];
  return {
    meshes,
    /** Time goes on. */ tick(dt) { time.value += dt; },
    /** After the car has moved: `speed` is how fast it goes; each wheel throws up more the faster it goes and the more it slides. */
    drive(dt, { wheels, speed, v }) {
      wheels.forEach((one, w) => {
        if (!one.down || floor.wet(one.x, one.z) || one.y > floor.ground(one.x, one.z) + 0.10) { ends[w].from = null; return; } lay(w, one.x, one.z, Math.min(1, 0.75 + one.slip * 0.4)); const fast = Math.abs(speed); owed[w] += dt * (Math.max(0, fast - 1.5) * (w > 1 ? 1.5 : 0.6) + one.slip * 22); if (owed[w] > 6) owed[w] = 6;
        for (; owed[w] >= 1; owed[w] -= 1) { const k = 0.10 + 0.22 * Math.random(), up = (airy ? 0.5 : 0.35) + Math.random() * Math.min(airy ? 1.6 : 2.6, 0.15 * fast + one.slip * 1.4); throwUp(one.x + luck() * 0.25, one.y + 0.08, one.z + luck() * 0.25, [v[0] * k * (airy ? 1.6 : 1) + luck() * 1.3, up, v[2] * k * (airy ? 1.6 : 1) + luck() * 1.3], (airy ? 0.34 : 0.20) + Math.random() * 0.22); }
      });
    },
    /** A ring of dust where something came down or blew at the ground: so many puffs, so fast. */
    burst(x, z, many, fast) { const y = floor.ground(x, z) + 0.05; for (let n = 0; n < many; n += 1) { const a = Math.random() * 6.283, s = fast * (0.5 + 0.7 * Math.random()); throwUp(x + Math.cos(a) * 0.3, y, z + Math.sin(a) * 0.3, [Math.cos(a) * s, 0.25 + Math.random() * fast * 0.35, Math.sin(a) * s], 0.18 + Math.random() * 0.2); } },
    /** All is counted from another place now (land/way.js `between`). */
    moved({ at: to, way }) {
      const p = new Vector3(), over = (attribute, wide, turn) => { const a = attribute.array; for (let n = 0; n < a.length; n += wide) { p.set(a[n], a[n + 1], a[n + 2]); (turn ? way(p) : to(p)).toArray(a, n); } attribute.clearUpdateRanges(); attribute.needsUpdate = true; }; over(at, 3); over(begins, 4); over(flies, 4, true); for (const one of ends) if (one.from) one.from = { ...to({ x: one.from.x, y: 0, z: one.from.z }), left: null };
    },
    /** No mark and no dust of it is left. */
    clear() { on.array.fill(0); on.clearUpdateRanges(); on.needsUpdate = true; for (let n = 0; n < PUFFS; n += 1) begins.setW(n, -1e4); begins.clearUpdateRanges(); begins.needsUpdate = true; for (const one of ends) one.from = null; strips.visible = dust.visible = false; },
    lifted() { for (const one of ends) one.from = null; },
    dispose() { for (const one of [...meshes]) one.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
