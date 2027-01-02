/*! Open Historia — the trial of a colony one walks in: buildings in lines of light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. How large each of the twelve would be and what it is roughly made of; their real shapes are in glasshouse.js and houses.js. A building in his hand is drawn so, and one that was built until its real shape is there.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { placed } from "../plan/boxes.js";
import { HOUSE, level } from "./ground.js";

const YES = new Color("#ffe2a0"), NO = new Color("#ff5a30"), STANDS = new Color("#e8d9c0"), TAU = Math.PI * 2;
// Each in its own frame, x across and z towards its door: box [x, z, wide, long, high], drum [x, z, r, high, r at the top], dome [x, z, r, high], vault [x, z, wide, long, high].
const PARTS = {
  homes: [["drum", -1.7, -2.5, 4.5, 9.9, 2.6], ["drum", 3.65, 0.6, 3.1, 7, 1.9], ["drum", 0, 3.4, 2.9, 4.2, 1.8], ["dome", 4.15, -4.7, 2.5, 3.4], ["box", 0, 6.4, 2.7, 2.3, 2.7]], farm: [["vault", 0, 0, HOUSE.wide, HOUSE.long, 5.6]], water: [["drum", -3.45, -3.3, 3.4, 8.1, 3], ["drum", 3.45, -3.3, 3.4, 8.1, 3], ["box", 0, 4.05, 11.8, 5.1, 3.5], ["box", -2.25, 6.8, 1.9, 0.7, 4.5], ["box", 2.25, 6.8, 1.9, 0.7, 4.5], ["box", 0, 7.2, 2.7, 1.3, 2.7]], power: [["drum", 0, -2.9, 5.1, 11, 2.7], ["box", 0, 4.55, 9.6, 4.7, 3.3], ["box", 0, 7.5, 2.7, 1.3, 2.7]],
  mine: [["box", -0.25, 4.65, 9.3, 4.5, 3.9], ["drum", -2.6, -3.4, 2.6, 15.8, 1.2], ["drum", 3.9, -3.4, 3, 3, 0.3], ["box", 0, 7.5, 2.7, 1.3, 2.7]], works: [["vault", 0, 0.1, 6.1, 13.6, 6.5], ["vault", -4.75, 0, 4.4, 12.6, 4.7], ["vault", 4.75, 0, 4.4, 12.6, 4.7], ["box", -4.75, 6.9, 2.7, 1.3, 2.7], ["drum", -4.4, -5, 0.7, 13.2]], lab: [["dome", 0, -1.9, 5.6, 9], ["drum", 0, -1.9, 6.4, 3, 5.4], ["box", 0, 5.25, 5.2, 3.3, 3], ["box", 0, 7.5, 2.7, 1.3, 2.7]], shipyard: [["box", -5.7, 0, 1.5, 13.6, 1.2], ["box", 5.7, 0, 1.5, 13.6, 1.2], ["box", 0, -0.2, 12.4, 4.8, 13.6], ["box", 0, 0, 9.8, 13.8, 0.1]],
  port: [["drum", 0, 0, 8.2, 0.15], ["drum", 6.25, -6.25, 1.9, 6.2, 1.6], ["box", 6.25, -4.2, 2.7, 1.4, 2.7], ["drum", 6.25, -6.25, 1.5, 8.8, 2.1], ["box", -6.2, -5.9, 1.7, 1.7, 7.4], ["drum", -6.9, 6.4, 1, 2.7], ["drum", 6.7, 6.6, 0.9, 2.3]], garrison: [["drum", 0, 0, 6.4, 3.6, 6.1], ["box", 0, 5.8, 5, 2.6, 5], ["drum", -4.45, 4.45, 1.9, 6.3, 1.65], ["drum", 4.45, 4.45, 1.9, 6.3, 1.65], ["drum", 4.45, -4.45, 1.9, 6.3, 1.65], ["drum", -4.45, -4.45, 1.9, 6.3, 1.65]], park: [["dome", 0, -0.9, 8, 7.8], ["box", 0, 7.5, 3.8, 2.8, 3.2], ["box", 0, 9.3, 2.7, 1.3, 2.7]], air: [["drum", -4.75, -2.9, 2.5, 11.8, 1.6], ["drum", 0, -2.9, 2.5, 13, 1.6], ["drum", 4.75, -2.9, 2.5, 11.8, 1.6], ["box", 0, 3.9, 14, 5.4, 3.8], ["box", 0, 7.2, 2.7, 1.3, 2.7], ["box", 0, 6.7, 11.8, 0.4, 3]],
  // (The houses of the people who live there: quarter.js. He doesn't build them.)
  small: [["drum", 0, 0, 3.5, 4.5, 1.8], ["box", 0, 3.8, 2.7, 1.8, 2.7]], round: [["drum", 0, 0, 4.7, 7.5, 2.5], ["box", 0, 5, 2.7, 1.8, 2.7]], tall: [["drum", 0, 0, 5.6, 13, 2.8], ["box", 0, 5.9, 2.7, 1.8, 2.7]], long: [["vault", 0, 0, 7.8, 14, 4.6], ["box", 0, 7.1, 2.7, 1.6, 2.7]], ring: [["drum", 0, 0, 7.6, 4, 4.9], ["box", 0, 7.7, 2.7, 2.2, 2.7]],
};
const ends = ([kind, x, z, a, b]) => (kind === "drum" || kind === "dome" ? [x - a, x + a, z - a, z + a] : [x - a / 2, x + a / 2, z - b / 2, z + b / 2]);
/** Wide and long, with everything that belongs to it, its middle where it is put. */
export const sizeOf = (what) => { const all = PARTS[what].map(ends); return { wide: 2 * Math.max(...all.map(([a, b]) => Math.max(-a, b))), long: 2 * Math.max(...all.map(([, , c, d]) => Math.max(-c, d))) }; };
/** Round what one can't walk through, { x, z, r } in its own frame. */
export const stopsOf = (what) => PARTS[what].flatMap(([kind, x, z, a, b]) => { if (kind === "drum" || kind === "dome") return what === "port" && a > 5 ? [] : Array.from({ length: Math.ceil(a * 8) }, (_, n) => ({ x: x + Math.cos((n / Math.ceil(a * 8)) * TAU) * (a - 0.3), z: z + Math.sin((n / Math.ceil(a * 8)) * TAU) * (a - 0.3), r: 0.45 })); const out = []; for (let k = 0; k <= 1.0001; k += 0.7 / Math.max(a, b)) for (const s of [-1, 1]) out.push({ x: x + (k - 0.5) * (a - 0.6), z: z + s * (b / 2 - 0.3), r: 0.45 }, { x: x + s * (a / 2 - 0.3), z: z + (k - 0.5) * (b - 0.6), r: 0.45 }); return out; });

/** Whether a place in its own frame lies under it, at least so far from its edge. */
export const under = (what, x, z, far) => PARTS[what].some(([kind, mx, mz, a, b]) => (kind === "drum" || kind === "dome" ? Math.hypot(x - mx, z - mz) < a - far : Math.abs(x - mx) < a / 2 - far && Math.abs(z - mz) < b / 2 - far));

const joined = (parts) => { const at = [], order = []; for (const g of parts) { const from = at.length / 3; for (const v of g.attributes.position.array) at.push(v); for (const n of g.index.array) order.push(n + from); g.dispose(); } const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.setIndex(order); return g; };
const linesOf = (what) => {
  const all = [], r = 0.035, line = (a, b) => all.push(new TubeGeometry(new CatmullRomCurve3([new Vector3(...a), new Vector3(...b)]), 1, r, 5)), round = (points) => all.push(new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "catmullrom", 0.2), points.length * 2, r, 5)), ring = (x, y, z, a) => all.push(new TorusGeometry(a, r, 5, 40).rotateX(Math.PI / 2).translate(x, y, z));
  for (const [kind, x, z, a, b, c] of PARTS[what]) {
    if (kind === "box") { const X = [x - a / 2, x + a / 2], Z = [z - b / 2, z + b / 2]; for (const y of [0.06, c]) { for (const q of Z) line([X[0], y, q], [X[1], y, q]); for (const p of X) line([p, y, Z[0]], [p, y, Z[1]]); } for (const p of X) for (const q of Z) line([p, 0, q], [p, c, q]); }
    if (kind === "drum") { const top = c ?? a; ring(x, 0.06, z, a); ring(x, b, z, top); if (b > 2) { ring(x, b / 2, z, (a + top) / 2); for (let n = 0; n < 6; n += 1) { const q = (n / 6) * TAU; line([x + Math.cos(q) * a, 0, z + Math.sin(q) * a], [x + Math.cos(q) * top, b, z + Math.sin(q) * top]); } } }
    if (kind === "dome") { ring(x, 0.06, z, a); ring(x, b * 0.7, z, a * Math.sqrt(1 - 0.49)); for (let n = 0; n < 5; n += 1) { const q = (n / 5) * Math.PI; round(Array.from({ length: 19 }, (_, k) => { const u = (k / 18) * Math.PI; return [x + Math.cos(u) * a * Math.cos(q), b * Math.sin(u), z + Math.cos(u) * a * Math.sin(q)]; })); } }
    if (kind === "vault") { const arch = (u) => [x - (Math.cos(Math.PI * u) * a) / 2, c * Math.sin(Math.PI * u) ** 0.8]; for (let n = 0; n < 6; n += 1) { const q = z - b / 2 + (n * b) / 5; round(Array.from({ length: 19 }, (_, k) => [...arch(k / 18), q])); line([x - a / 2, 0.06, q], [x + a / 2, 0.06, q]); } for (const u of [0, 0.25, 0.5, 0.75, 1]) line([...arch(u), z - b / 2], [...arch(u), z + b / 2]); }
  }
  // (Where its door is.)
  const { long } = sizeOf(what); line([-0.9, 0.06, long / 2 + 0.5], [0, 0.06, long / 2 + 1.7]); line([0.9, 0.06, long / 2 + 0.5], [0, 0.06, long / 2 + 1.7]); return joined(all);
};

export const createOutlines = ({ made }) => {
  const { scene, all } = made, shapes = new Map(), held = [], shapeOf = (what) => { if (!shapes.has(what)) shapes.set(what, linesOf(what)); return shapes.get(what); }, glow = (colour, opacity = 1) => { const m = new MeshBasicMaterial({ color: colour.clone(), toneMapped: false, transparent: true, opacity, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); held.push(m); return m; }, bright = () => (all.film.value > 0.5 ? 1.6 : 1);
  const ghost = new Group(), ink = glow(YES), under = glow(YES, 0.16), bed = new Mesh(new PlaneGeometry(1, 1, 16, 16).rotateX(-Math.PI / 2), under), flat = Float32Array.from(bed.geometry.attributes.position.array), own = new Mesh(shapeOf("farm"), ink); own.renderOrder = 11; bed.renderOrder = 10; bed.frustumCulled = false; ghost.add(own); ghost.visible = bed.visible = false; scene.add(ghost, bed); held.push(bed.geometry);
  const built = new Map(), white = glow(STANDS, 0.85); let last = "";
  return {
    /** The building in his hand on a site ({ x, y, z, turn, wide, long, why }), or nothing (null). */
    shows(what, site) {
      ghost.visible = bed.visible = Boolean(site); if (!site) return; own.geometry = shapeOf(what); ghost.position.set(site.x, site.y, site.z); ghost.rotation.y = site.turn;
      const good = site.why ? NO : YES; ink.color.copy(good).multiplyScalar(bright()); under.color.copy(good);
      const key = `${site.x.toFixed(2)},${site.z.toFixed(2)},${site.turn.toFixed(3)},${what}`; if (key === last) return; last = key; const p = bed.geometry.attributes.position; for (let n = 0; n < p.count; n += 1) { const to = placed(site, flat[n * 3] * site.wide, flat[n * 3 + 2] * site.long); p.setXYZ(n, to.x, level(to.x, to.z) + 0.03, to.z); } p.needsUpdate = true;
    },
    /** How far one that he built has come, 0 to 1; null takes it away. */
    stands(what, site, part) { let mesh = built.get(site.at); if (part === null) { if (mesh) scene.remove(mesh); built.delete(site.at); return; } if (!mesh) { mesh = new Mesh(shapeOf(what), white); mesh.position.set(site.x, site.y, site.z); mesh.rotation.y = site.turn; mesh.renderOrder = 9; scene.add(mesh); built.set(site.at, mesh); } white.color.copy(STANDS).multiplyScalar(all.film.value > 0.5 ? 0.9 : 1); mesh.scale.y = Math.max(0.01, part); },
    dispose() { scene.remove(ghost, bed); for (const mesh of built.values()) scene.remove(mesh); for (const one of [...held, ...shapes.values()]) one.dispose(); },
  };
};
