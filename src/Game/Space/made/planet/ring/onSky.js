/*! Open Historia — the ring of docks as it stands in the sky over an island of the Liss' world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Draws ring.js once, from the place where the island lies on the planet, into one picture for skyCode.js: piece by piece along the arch, one in each breath, so that the page never stands still for it. After that it costs nothing.
import { BufferAttribute, BufferGeometry, Color, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, PerspectiveCamera, RawShaderMaterial, Vector3, WebGLRenderTarget } from "three";
import { joinsReady } from "../../../zoom/madeReady.js";
import { AXIS, pointOf, wayOf } from "./plan.js";
import { createRing, shapesReady } from "./ring.js";
import { COLUMNS, MOST } from "./skyCode.js";

const RAD = Math.PI / 180, STEP = 13 * RAD, TALL = 112, ROUND = 720, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
/** How one stands at [degrees east, degrees north]: `up`, and which way the made worlds' x (east) and z (south) go there. */
export const standAt = ([lng, lat]) => { const up = wayOf(lng, lat), l = lng * RAD; return { up, x: [Math.cos(l), 0, -Math.sin(l)], z: unit([Math.sin(l) * Math.sin(lat * RAD), -Math.cos(lat * RAD), Math.cos(l) * Math.sin(lat * RAD)]) }; };
/** Which way one looks there to see the ring: { from: where its pieces begin, count, e1, e2, looks: [{ f, wide, high }] }, or null where it never comes over the horizon. Everything as the plan has it. Pure. */
export const archOver = (at) => {
  const { up } = standAt(at), eye = up.map((v) => v * 1000.2), e1 = unit(cross(AXIS, Math.abs(AXIS[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1])), e2 = cross(AXIS, e1), seen = [];
  for (let n = 0; n < ROUND; n += 1) { const all = [-TALL, 0, TALL].map((h) => unit(pointOf((n / ROUND) * Math.PI * 2, 1450, h).map((v, k) => v - eye[k]))); if (all.some((d) => dot(d, up) > -0.01)) seen.push({ all, on: Math.atan2(dot(all[1], e2), dot(all[1], e1)) }); }
  if (!seen.length) return null;
  // (Round the ring's own axis: the widest gap is where it lies under the sea.)
  const on = seen.map((one) => one.on).sort((a, b) => a - b); let from = on[0], gap = on[0] + Math.PI * 2 - on.at(-1); for (let k = 1; k < on.length; k += 1) if (on[k] - on[k - 1] > gap) { gap = on[k] - on[k - 1]; from = on[k]; }
  const long = Math.PI * 2 - gap, count = Math.min(MOST, Math.max(1, Math.ceil(long / STEP))), step = (long / count) * 1.0001, looks = Array.from({ length: count }, (_, i) => {
    const mid = from + (i + 0.5) * step, its = seen.filter((one) => Math.abs(((one.on - mid + Math.PI * 5) % (Math.PI * 2)) - Math.PI) < step * 0.62), flat = [0, 1, 2].map((k) => e1[k] * Math.cos(mid) + e2[k] * Math.sin(mid)), rise = its.flatMap(({ all }) => all.map((d) => Math.asin(dot(d, AXIS)))), low = Math.min(...rise), top = Math.max(...rise), m = (low + top) / 2, f = [0, 1, 2].map((k) => flat[k] * Math.cos(m) + AXIS[k] * Math.sin(m)), r = unit(cross(f, AXIS)), u = cross(r, f); let wide = 0, high = 0;
    for (const e of [low, m, top]) for (const s of [-0.5, 0, 0.5]) { const a = mid + s * step, d = [0, 1, 2].map((k) => (e1[k] * Math.cos(a) + e2[k] * Math.sin(a)) * Math.cos(e) + AXIS[k] * Math.sin(e)), z = dot(d, f); wide = Math.max(wide, Math.abs(dot(d, r)) / z); high = Math.max(high, Math.abs(dot(d, u)) / z); } return { f, wide: wide * 1.04, high: high * 1.04 };
  });
  return { from, step, count, e1, e2, looks };
};

/** `into`: skyCode.js's docksIn(); `at`: where the island lies; `sun`: which way the light comes there (x east, y up, z south); `fill`: what the bright air lends its shaded side; `sunny`: how much of its suns is seen on it; `thin`: how slender it is drawn (as it is, it looks like a bridge near by); `side`: how many points a piece is wide; `gone`: whether nobody wants it any more. Settles with what has to be disposed of, or null. */
export const drawDocks = async ({ renderer, into, at, sun, fill = [0, 0, 0], sunny = 1, thin = 0.24, side = 768, gone = () => false }) => {
  const arch = archOver(at); if (!arch) return null; const shapes = await shapesReady(); if (gone()) return null;
  const { up, x, z } = standAt(at), ring = createRing(shapes), rows = Math.ceil(arch.count / COLUMNS), one = new WebGLRenderTarget(side, side, { samples: 4, resolveStencilBuffer: false }), picture = new WebGLRenderTarget(side * COLUMNS, side * rows, { depthBuffer: false, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: false }), camera = new PerspectiveCamera(20, 1, 120, 4200), lit = new Vector3(...[0, 1, 2].map((k) => x[k] * sun.x + up[k] * sun.y + z[k] * sun.z)), here = (v) => new Vector3(dot(v, x), dot(v, up), dot(v, z)); ring.paint.coarse = 0.7; ring.paint.all.fill.value.set(...fill); ring.paint.all.sunny.value = sunny; ring.paint.all.thin.value = thin; camera.up.set(...AXIS); camera.position.set(...up).multiplyScalar(1000.2);
  // (Each piece is drawn by itself, smoothed, and then laid into the whole: one large picture drawn smooth would ask for ten times the memory.)
  const sheet = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), lay = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: { from: { value: one.texture } }, blending: NoBlending, depthTest: false, depthWrite: false, vertexShader: "in vec3 position;out vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position,1.);}", fragmentShader: "precision highp float;in vec2 q;out vec4 done;uniform sampler2D from;void main(){done=texture(from,q);}" }), laid = new Mesh(sheet, lay); laid.frustumCulled = false;
  try {
    for (const [i, { f, wide, high }] of arch.looks.entries()) {
      camera.fov = (Math.atan(high) * 2) / RAD; camera.aspect = wide / high; camera.updateProjectionMatrix(); camera.lookAt(camera.position.x + f[0], camera.position.y + f[1], camera.position.z + f[2]); camera.updateMatrixWorld();
      ring.set({ renderer, camera, sun: lit, seconds: 20, tall: side }); if (!i) { await joinsReady(renderer, ring.group, camera, ring.group, { gone, turn: false }); if (gone()) { picture.dispose(); return null; } } const had = renderer.getRenderTarget(), auto = renderer.autoClear, alpha = renderer.getClearAlpha(), colour = renderer.getClearColor(new Color());
      const px = (i % COLUMNS) * side, py = Math.floor(i / COLUMNS) * side; picture.viewport.set(px, py, side, side); picture.scissor.set(px, py, side, side); picture.scissorTest = true; picture.texture.generateMipmaps = i === arch.count - 1; renderer.setClearColor(0, 0); renderer.autoClear = false; renderer.setRenderTarget(one); renderer.clear(); renderer.render(ring.group, camera); renderer.setRenderTarget(picture); renderer.render(laid, camera); renderer.setRenderTarget(had); renderer.autoClear = auto; renderer.setClearColor(colour, alpha);
      into.dkWay.value[i].set(...here(f).toArray(), wide); into.dkHigh.value[i] = high; await new Promise((done) => { setTimeout(done); }); if (gone()) { picture.dispose(); return null; }
    }
  } finally { ring.dispose(); one.dispose(); sheet.dispose(); lay.dispose(); }
  into.dkPole.value.copy(here(AXIS)); into.dkE1.value.copy(here(arch.e1)); into.dkE2.value.copy(here(arch.e2)); into.dkFrom.value.set(arch.from, arch.step, arch.count, (2 * Math.max(...arch.looks.map((one) => Math.min(one.wide, one.high)))) / side); into.dkFull.value = COLUMNS / rows; into.dkOn.value = picture.texture; return picture;
};
