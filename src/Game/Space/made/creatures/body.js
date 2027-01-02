/*! Open Historia — creatures: one of them, to stand somewhere and go © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// createBody(kind, …) gives { object, kind, pose(dt, { speed, turn, floor, looks, calls, jaw }), fine(metres), dispose() }. Its feet stand at 0 and it looks along +z. Whoever owns it moves and turns `object` and says how fast it goes: what it wants is not decided here.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, Skeleton, SkinnedMesh, Sphere, Vector3 } from "three";
import { createGait } from "../../life/wild/gait.js";
import { coatOf } from "./coat.js";
import { formGait, giveAxes } from "./forms.js";
import { grow } from "./grow.js";
import { createJelly, jellyCoat } from "./jelly.js";
import { createLoose, lightCoat } from "./loose.js";

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1); giveAxes([X, Y, Z]);
/** How one goes, for gait.js, from its description: the more legs, the more of them stand; a heavy one goes slowly and swings little. */
export const gaitOf = (g) => {
  if (g.form) return formGait(g);
  const pairs = g.legs.length, long = g.legs.reduce((s, l) => s + l.long, 0) / pairs, wide = 1 - 0.25 * g.legs[0].sprawl, step = long * g.stride * wide, beat = {}, down = {};
  for (let n = 1; n <= pairs; n += 1) { const at = pairs === 1 ? 0 : pairs === 2 ? [0.25, 0][n - 1] : ((pairs - n) * (pairs === 3 ? 0.5 + 0.06 : 0.5 + 0.05)) % 1; beat[`L${n}`] = at; beat[`R${n}`] = (at + 0.5) % 1; }
  const quick = pairs === 2 && g.pace.run > step * 3; return {
    beat, down, stands: pairs === 1 ? 0.60 : g.heavy ? 0.74 : 0.64, step, lift: long * (g.heavy ? 0.09 : 0.15), bob: long * 0.014, ...(quick ? { trots: { L2: 0, L1: 0.47, R2: 0.5, R1: 0.97 }, flies: 0.36 } : {}),
    does({ turn, wave, root }, m, s, how) {
      const looks = how.looks || 0, calls = how.calls || 0, still = 1 - m, N = g.neck, eats = g.grazes ? still * Math.min(1, Math.max(0, 0.4 + 1.5 * wave(0.23))) * (1 - calls) * (1 - Math.min(1, Math.abs(looks) * 2)) : 0, two = pairs === 1 ? 1 : 0;
      root.quaternion.multiply(root.quaternion.clone().setFromAxisAngle(Z, (two ? 0.035 : 0.02) * Math.sin(s) * m)); turn("thorax", Y, (two ? 0.07 : 0.035) * Math.sin(s) * m + looks * 0.10, X, 0.012 * wave(0.9) + 0.07 * eats);
      const down_ = N.long > g.legs[0].long * 0.5 ? 0.42 : g.neck.end < 0 ? 0.08 : 0.2; turn("neck1", X, 0.03 * Math.sin(s * 2) * m + down_ * eats - 0.18 * calls + 0.02 * wave(0.7), Y, looks * 0.25 - 0.03 * Math.sin(s) * m); turn("neck2", X, down_ * 0.7 * eats - 0.12 * calls + 0.025 * wave(0.6, 1), Y, looks * 0.3 + 0.05 * wave(0.37) * still);
      turn("head", X, -0.03 * Math.sin(s * 2 + 0.6) * m + 0.2 * eats - 0.1 * calls + 0.03 * wave(0.8, 2), Y, looks * 0.35 + 0.12 * wave(0.41, 1) * still * (1 - eats)); turn("jaw", X, 0.02 + 0.10 * eats * Math.max(0, wave(4.2)) + 0.5 * Math.max(calls, how.jaw || 0) + 0.05 * Math.max(0, wave(0.5, 3)) ** 4);
      const swing = (g.tail?.swing ?? 0.2); for (let n = 1; n < 4; n += 1) turn(`tail${n}`, Y, swing * (0.5 * m * Math.sin(s - n * 0.7) + 0.6 * wave(0.8, -n * 0.8)), X, 0.05 * wave(1.1, -n));
      for (const [side, k] of [["L", 1], ["R", -1]]) { turn(`arm${side}`, X, 0.12 * Math.sin(s) * m * k + 0.06 * wave(0.9, k)); turn(`fore${side}`, X, 0.10 * wave(1.3, k * 2) - 0.12 * m); }
    },
  };
};
const shapeOf = ({ net, size }) => { const g = new BufferGeometry(), put = (name, list, each, tight = false) => g.setAttribute(name, new BufferAttribute(list, each, tight)); put("position", net.at, 3); put("normal", net.lean, 3, true); put("dye", net.dye, 4, true); put("coat", net.coat, 4); put("fold", net.fold, 4); put("sort", net.sort, 1); put("skinIndex", net.bones, 4); put("skinWeight", net.much, 4, true); g.setIndex(new BufferAttribute(net.faces, 1)); g.boundingSphere = new Sphere(new Vector3(0, size.high / 2, (size.front + size.rear) / 2), Math.hypot(size.long, size.high) * 0.62); return g; };
export const FINE = Object.freeze([0.8, 0.45, 0.2]);
// The shade close under an animal, which the sun's shadows are too coarse for: three rings that lie on the ground wherever it stands.
const RINGS = [[0.5, 0.55], [0.85, 0.26], [1.3, 0]], ROUND = 14, under = new MeshBasicMaterial({ color: 0, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false });
// (What gives light lights the ground instead.)
const lit = (colour) => { const m = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false }); m.color.setRGB(...colour).multiplyScalar(0.55); return m; };
const shadeOf = ({ front, rear, high }, wide, shines = null) => {
  const at = [0, 0, (front + rear) / 2], c = shines ? 1 : 0, dark = [c, c, c, shines ? 0.34 : 0.62], faces = [], long = (front - rear) * 0.42; for (const [r, a] of RINGS) for (let n = 0; n < ROUND; n += 1) { const q = (n / ROUND) * Math.PI * 2; at.push(Math.sin(q) * r * wide, 0, at[2] + Math.cos(q) * r * long); dark.push(c, c, c, shines ? a * 0.5 : a); } for (let k = 0; k < RINGS.length; k += 1) for (let n = 0; n < ROUND; n += 1) { const m = (n + 1) % ROUND, a = 1 + k * ROUND + n, b = 1 + k * ROUND + m; if (k) faces.push(a - ROUND, a, b, a - ROUND, b, b - ROUND); else faces.push(0, a, b); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(dark), 4)); g.setIndex(faces); g.boundingSphere = new Sphere(new Vector3(0, 0, at[2]), long + wide + high); const mesh = new Mesh(g, shines ? lit(shines) : under), p = new Vector3(); mesh.renderOrder = 1;
  return { mesh, lay(object, floor) { const list = g.attributes.position; for (let n = 0; n < list.count; n += 1) { p.fromBufferAttribute(list, n).setY(0).applyMatrix4(object.matrixWorld); p.y = floor(p.x, p.z) + 0.012; list.setY(n, object.worldToLocal(p).y); } list.needsUpdate = true; } };
};
/** What all of one kind share: its three nets and its coat. `made`: the three that were grown beside the page, or none, then they are grown here. */
export const createKind = (kind, shared, { made = null, fitted = null } = {}) => {
  const all = made || FINE.map((fine) => grow(kind.body, fine)), shapes = all.map(shapeOf), coat = coatOf(kind.body.coat, shared); fitted?.(coat); const jelly = Boolean(kind.body.jelly), loose = Boolean(kind.body.loose), walls = loose && all[0].skin ? [lightCoat(kind.body.coat, shared)] : jelly ? [jellyCoat(kind.body.coat, shared, true), jellyCoat(kind.body.coat, shared)] : [], skins = all[0].skin ? all.map(({ skin, size }) => shapeOf({ net: skin, size })) : []; for (const wall of walls) fitted?.(wall); const gait = jelly || loose ? null : gaitOf(kind.body);
  return { kind, shapes, coat, gait, walls, skins, bones: all[0].bones, parts: all[0].parts, size: all[0].size, triangles: shapes.map((g) => g.index.count / 3), dispose() { for (const g of [...shapes, ...skins, coat, ...walls]) g.dispose(); } };
};
/** One of them. `of`: createKind's. `on`: what it stands on (an Object3D over it), or null: then `floor` is counted in the world. A jelly's has `moves()` too: how much of its way it makes just now, for it stands still between its leaps. */
export const createBody = (of, { on = null } = {}) => {
  if (of.kind.body.loose) return createLoose(of, shadeOf(of.size, of.size.wide * (of.skins.length ? 1.9 : 0.9), of.skins.length ? of.kind.body.coat.glowEdge : null)); if (of.skins.length) return createJelly(of, shadeOf(of.size, of.size.long * 0.45));
  const object = new Group(), gait = createGait(of.gait, of.bones, { on }), far = Math.max(of.size.long, of.size.high); object.add(gait.root); object.updateMatrixWorld(true); const skeleton = new Skeleton(gait.bones); const shade = shadeOf(of.size, Math.max(of.kind.body.chest * of.kind.body.sx, ...of.bones.filter(({ name }) => /^[A-Z]\d?c$/.test(name)).map(({ to }) => to[0])) * 1.1); object.add(shade.mesh); let now = -1;
  const meshes = of.shapes.map((shape) => { const mesh = new SkinnedMesh(shape, of.coat); mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false; mesh.boundingSphere = shape.boundingSphere; object.add(mesh); mesh.bind(skeleton, mesh.matrixWorld.identity()); return mesh; });
  const fine = (metres) => { const to = metres < far * 4 + 4 ? 0 : metres < far * 12 + 12 ? 1 : 2; if (to !== now) { if (now >= 0) meshes[now].visible = false; meshes[to].visible = true; shade.mesh.visible = to < 2; now = to; } }; fine(0);
  return { object, kind: of.kind, size: of.size, fine, pose(dt, how) { object.updateWorldMatrix(true, false); gait.pose(dt, how); if (now < 2 && how.floor && !on) shade.lay(object, how.floor); }, fresh: () => gait.fresh(), dispose() { skeleton.dispose(); shade.mesh.geometry.dispose(); object.removeFromParent(); } };
};

