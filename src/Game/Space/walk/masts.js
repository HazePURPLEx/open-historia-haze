/*! Open Historia — the ribs of a shell that nobody finished, as high as mountains © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `masts` (runtime/space/age/worldThemes.js). On every second row of hubs of open/shell.js stands a rib at each, as a quarter of a circle, and leans over to the row across from it: where both were finished they meet at the top as an arch, and most break off on the way. They stand only where
// the shell itself was left open. Everything about them follows from where on the globe a hub lies, so they are the same each time. A rib is a square girder of four beams with struts between; far off only its outline is drawn.
import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Vector3 } from "three";
import { hubAt, hubOn, shellDice } from "../open/shell.js";
import { spotOn } from "../open/tiles.js";
import { FAR, SKY } from "./air.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), QUARTER = Math.PI / 2;
/** How far from him the ribs are drawn with all their struts, with the greater ones, and at all, in metres; how much of the quarter circle each kind has; and how wide the foot is that nobody can walk or land in, and how high. */
export const FULL = 1700, SOME = 5200, SEEN = 15000, KINDS = [1, 0.8, 0.62, 0.42], FOOT = 24, FOOT_HIGH = 60;
const PARTS = 32, wideAt = (t) => 38 - 20 * t;
/** The middle of a rib so far up it (0 to 1), `r` the size of its circle: [how far it leans over, how high]. */
export const curve = (t, r) => [r - r * Math.cos(t * QUARTER), r * Math.sin(t * QUARTER)];

export const rib = (end, r, level) => {
  const at = [], normal = [], hue = [], seam = [], index = [], IRON = new Color("#5b626c"), DARK = new Color("#2b2f36"), PLATE = new Color("#3a4049"); let n = 0; const dice = () => shellDice(n += 1, Math.round(end * 100), 91);
  const put = (p, d, tint, u, v) => { at.push(p.x, p.y, p.z); normal.push(d.x, d.y, d.z); hue.push(tint.r, tint.g, tint.b); seam.push(u, v); return at.length / 3 - 1; };
  const face = (a, b, c, d, out, tint, u, v) => { const i = put(a, out, tint, 0, 0); put(b, out, tint, u, 0); put(c, out, tint, u, v); put(d, out, tint, 0, v); const turned = V().crossVectors(b.clone().sub(a), d.clone().sub(a)).dot(out) > 0; index.push(...(turned ? [i, i + 1, i + 2, i, i + 2, i + 3] : [i, i + 2, i + 1, i, i + 3, i + 2])); };
  /** A square beam from a to b, `thick` across. */
  const beam = (a, b, thick, tint) => { const way = b.clone().sub(a), long = way.length(); way.divideScalar(long); const x = V(0, 0, 1).cross(way); if (x.lengthSq() < 0.01) x.set(1, 0, 0).cross(way); x.normalize(); const z = V().crossVectors(way, x), k = thick / 2; for (const [o, s] of [[x, z], [z, x], [x.clone().negate(), z], [z.clone().negate(), x]]) { const p = o.clone().multiplyScalar(k), q = s.clone().multiplyScalar(k); face(a.clone().add(p).sub(q), a.clone().add(p).add(q), b.clone().add(p).add(q), b.clone().add(p).sub(q), o, tint, thick, long); } };
  /** The corner `k` of the girder, so far up it: 0 and 1 on its back, 2 and 3 within the arch. */
  const corner = (t, k) => { const [x, y] = curve(t, r), a = t * QUARTER, w = wideAt(t) / 2, out = k < 2 ? -w : w; return V(x + out * Math.cos(a), y - out * Math.sin(a), k === 0 || k === 3 ? -w : w); };
  const last = Math.round(PARTS * end), by = level === 2 ? 4 : 1, there = [true, true, true, true]; // (Of the four beams, those that go on: a rib breaks off one beam after another, and nothing hangs in the air.)
  for (let m = 0; m < last; m += by) {
    const s = m / PARTS, t = Math.min(last, m + by) / PARTS, a = [0, 1, 2, 3].map((k) => corner(s, k)), b = [0, 1, 2, 3].map((k) => corner(t, k)), tint = IRON.clone().multiplyScalar(0.8 + 0.4 * dice()), near = end < 1 && m >= last - 3 && !level;
    if (near) for (let k = 0; k < 4; k += 1) if (there.filter(Boolean).length > 1 && dice() < 0.3 * (m - last + 4)) there[k] = false;
    for (let k = 0; k < 4; k += 1) {
      const l = (k + 1) % 4; if (there[k]) beam(a[k], b[k], (level === 2 ? 6.5 : 4.2) - 2 * s, tint); if (level === 2 || !there[k] || !there[l]) continue;
      if (m % 2 ? k % 2 : true) { beam(m % 2 ? a[k] : a[l], m % 2 ? b[l] : b[k], 1.7 - 0.7 * s, DARK); if (!level) beam(m % 2 ? a[l] : a[k], m % 2 ? b[k] : b[l], 1.3 - 0.6 * s, DARK); } if (!level) beam(b[k], b[l], 1.5 - 0.6 * s, DARK);
    }
    // (Its back was to be plated. That was begun at the foot, and never got far.)
    if (s < 0.24 + 0.2 * (1 - end) || (s < 0.62 * end && shellDice(m >> (level === 2 ? 2 : 1), 5, 92) < 0.3)) { const [x, y] = curve((s + t) / 2, r), out = V(x - r, y, 0).normalize(), lift = out.clone().multiplyScalar(2.6); face(a[0].clone().add(lift), a[1].clone().add(lift), b[1].clone().add(lift), b[0].clone().add(lift), out, PLATE, wideAt(s), 35 * by); const back = out.clone().negate(), low = out.clone().multiplyScalar(2.2); face(a[0].clone().add(low), a[1].clone().add(low), b[1].clone().add(low), b[0].clone().add(low), back, DARK, wideAt(s), 35 * by); }
  }
  // (Its foot, sunk into the hub, and deeper than the hub is high: from far off the ground is drawn without its girders, and the foot must still stand on it.)
  const ring = (w, y) => [V(-w, y, -w), V(-w, y, w), V(w, y, w), V(w, y, -w)], low = ring(25, -13), top = ring(20.5, 13), cap = ring(17, 13); for (let k = 0; k < 4; k += 1) { const l = (k + 1) % 4, out = low[k].clone().add(low[l]).setY(6).normalize(); face(low[k], low[l], top[l], top[k], out, PLATE, 46, 15); if (level < 2) face(top[k], top[l], cap[l], cap[k], V(0, 1, 0), IRON, 40, 4); } face(...cap, V(0, 1, 0), DARK, 34, 34);
  const shape = new BufferGeometry(); for (const [name, rows, size] of [["position", at, 3], ["normal", normal, 3], ["color", hue, 3], ["seam", seam, 2]]) shape.setAttribute(name, new BufferAttribute(new Float32Array(rows), size)); shape.setIndex(index); return shape;
};
export const ribStuff = (all) => {
  const m = new MeshStandardMaterial({ roughness: 0.55, metalness: 0.25, vertexColors: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 seam;varying vec3 vAt;varying vec2 vSeam;varying float vUp;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vSeam=seam;vUp=transformed.y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying vec2 vSeam;varying float vUp;uniform sampler2D grain;${SKY}${FAR}`)
      // (Sheets riveted side by side, stained and worn.)
      .replace("#include <color_fragment>", "#include <color_fragment>\n{float px=max(length(fwidth(vSeam))*.7,.002);vec2 a=abs(fract(vSeam/vec2(4.,6.)+.5)-.5)*vec2(4.,6.);float e=min(a.x,a.y),w=texture2D(grain,vSeam*.043).r*.5+texture2D(grain,vSeam*.31).r*.5,fade=smoothstep(2.5,.3,px);diffuseColor.rgb*=(1.-.5*smoothstep(.07+px,.02,e)*fade)*(.55+.9*w);}")
      .replace("#include <opaque_fragment>", "{vec3 n_=inverseTransformDirection(normal,viewMatrix);outgoingLight+=diffuseColor.rgb*vec3(1.5,.50,.12)*(.55-.45*n_.y)*(.16+1.5*exp(-max(vUp,0.)/70.));}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "shell-ribs"; return m;
};
/** The ribs round a point of the globe. `at`: three numbers, one long; `radius`: half across the world, in metres; `built(x, y, z)`: open/shell.js builtAt there. Gives [{ at: [x, y, z] on the globe, over: the way it leans, as such a place too, kind }]. */
export const ribsRound = (at, radius, built, far = SEEN) => {
  const [face, mi, mj] = hubAt(...at, radius), rows = Math.ceil(far / hubOn(0, 1)[1]) + 1, out = [], p = [0, 0, 0], q = [0, 0, 0], edge = radius * Math.PI / 4 - 400;
  for (let j = mj - rows; j <= mj + rows; j += 1) {
    if (j & 1) continue; const lean = (j >> 1) & 1 ? -1 : 1, wide = Math.ceil(far / hubOn(1, 0)[0]) + 1, middle = mi + Math.round((mj - j) / 2);
    for (let i = middle - wide; i <= middle + wide; i += 1) {
      const [a, b] = hubOn(i, j); if (Math.abs(a) > edge || Math.abs(b) > edge) continue; spotOn(face, a, b, radius, p); if (Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]) * radius > far) continue;
      const done = built(...p), luck = shellDice(i, j, 95 + face); if (done > 0.1 || luck < 0.12) continue; spotOn(face, a, b + lean * 100, radius, q); const kind = Math.min(KINDS.length - 1, Math.floor(shellDice(i, j, 105 + face) * 2.6 + Math.max(0, 0.06 + done) * 14)); out.push({ at: [...p], over: [...q], kind });
    }
  } return out;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js of a world with a shell. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). */
export const createMasts = (all, heights) => {
  const group = new Group(), stuff = ribStuff(all), r = hubOn(0, 1)[1], shapes = KINDS.map((end) => [0, 1, 2].map((level) => rib(end, r, level))), ROOMS = [24, 90, 420], made = shapes.map((row) => row.map((shape, level) => { const mesh = new InstancedMesh(shape, stuff, ROOMS[level]); mesh.castShadow = level === 0; mesh.receiveShadow = level === 0; mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); return mesh; })), put = new Matrix4(), x = V(), y = V(), z = V(), down = V();
  let rows = [], last = null;
  const near = (px, pz) => rows.filter((one) => Math.abs(one.x - px) < 60 && Math.abs(one.z - pz) < 60);
  return {
    group,
    from({ site }) {
      const back = site.turn.clone().invert(), here = (p, high) => V(...p).multiplyScalar(heights.radius + high).applyQuaternion(back).sub(down.set(0, site.radius, 0)); last = null;
      rows = ribsRound([site.up.x, site.up.y, site.up.z], heights.radius, heights.built).map((one) => { const high = heights.at(...one.at, 1, false).high, p = here(one.at, high), over = here(one.over, high); y.copy(p); y.y += site.radius; y.normalize(); x.copy(over).sub(p); x.addScaledVector(y, -x.dot(y)).normalize(); z.crossVectors(x, y); return { x: p.x, y: p.y, z: p.z, kind: one.kind, put: new Matrix4().makeBasis(x, y, z).setPosition(p.x, p.y, p.z) }; });
    },
    /** He is at x, z: which of them are drawn with all their struts. */
    near(px, pz) {
      if (last && Math.hypot(px - last.x, pz - last.z) < 60) return false; last = { x: px, z: pz }; for (const row of made) for (const mesh of row) mesh.count = 0;
      for (const one of rows) { const off = Math.hypot(one.x - px, one.z - pz), level = off < FULL ? 0 : off < SOME ? 1 : 2, mesh = made[one.kind].slice(level).find((it) => it.count < it.instanceMatrix.count); if (mesh) { mesh.setMatrixAt(mesh.count, put.copy(one.put)); mesh.count += 1; } }
      for (const row of made) for (const mesh of row) mesh.instanceMatrix.needsUpdate = true; return true;
    },
    /** How high over the ground a foot stands at x, z; and where somebody `size` across can be who wants to be at x, z. */
    stands: (px, pz) => (near(px, pz).some((one) => Math.hypot(px - one.x, pz - one.z) < FOOT + 8) ? FOOT_HIGH : 0),
    clear(px, pz, size) { for (const one of near(px, pz)) { const dx = px - one.x, dz = pz - one.z, off = Math.hypot(dx, dz), least = FOOT + 6 + size; if (off < least) { const k = least / Math.max(off, 1e-6); return { x: one.x + dx * k, z: one.z + dz * k }; } } return { x: px, z: pz }; },
    dispose() { for (const row of made) for (const mesh of row) mesh.dispose(); for (const row of shapes) for (const shape of row) shape.dispose(); stuff.dispose(); },
  };
};
