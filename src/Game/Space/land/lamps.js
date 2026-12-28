/*! Open Historia — a city's lights as they are seen from far above © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From up there a street lamp is smaller than one point of the picture. Each keeps at least a small one here, fainter the further off it is, and gives way to the
// lamp that really stands there once he is near enough to see it. Metres, as walk/plan.js.
import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from "three";
import { hash } from "../ground/land.js";
import { ADDED } from "../works/real/kit.js";

/** `lamps`: [{ x, z }] in the streets; `lights`: [[x, y, z]] of the port; `homes`: the houses of plan.js, for their windows. */
export const createLamps = ({ lamps, lights, homes }) => {
  const at = [], tint = [], put = (x, y, z, r, g, b) => { at.push(x, y, z); tint.push(r, g, b); };
  for (const one of lamps) put(one.x, 6, one.z, 1, 0.72, 0.4); for (const [x, y, z] of lights) put(x, y + 1, z, 1, 0.8, 0.55);
  homes.forEach((one, n) => { const many = Math.min(9, 1 + Math.round(one.floors / 3)); for (let k = 0; k < many; k += 1) { const s = hash(n, k, 3) > 0.5 ? 1 : -1, side = hash(n, k, 4) > 0.5; put(one.x + (side ? s * one.w : (hash(n, k, 5) - 0.5) * 2 * one.w), 3 + hash(n, k, 6) * (one.high - 3), one.z + (side ? (hash(n, k, 5) - 0.5) * 2 * one.d : s * one.d), 1, 0.82, 0.58); } });
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(Float32Array.from(at), 3)); shape.setAttribute("tint", new BufferAttribute(Float32Array.from(tint), 3));
  const uniforms = { much: { value: 0 }, dots: { value: 1000 }, ratio: { value: 1 } }, material = new ShaderMaterial({ ...ADDED, depthTest: false, uniforms, vertexShader: "attribute vec3 tint;uniform float much,dots,ratio;varying vec3 c;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float l=length(p.xyz),wide=9.*dots/l,s=max(wide,2.4*ratio);c=tint*tint*much*(.10+.90*min(1.,wide*wide/(s*s)))*(1.+2.2*smoothstep(3000.,40000.,l));gl_PointSize=min(s,40.*ratio);gl_Position=projectionMatrix*p;}", fragmentShader: "varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(exp(-d*d*5.)*.55+smoothstep(.35,.1,d)*.6),0.);}" });
  const points = new Points(shape, material); points.frustumCulled = false; points.renderOrder = 10;
  return { points, /** `much`: how bright, 0 to 1; `tall`: how many points the picture is high, `ratio` of them to one of the screen. */ set(much, camera, tall, ratio) { points.visible = much > 0.004; uniforms.much.value = much * 1.5; uniforms.dots.value = tall / (2 * Math.tan((camera.fov * Math.PI) / 360)); uniforms.ratio.value = ratio; }, dispose() { shape.dispose(); material.dispose(); } };
};
