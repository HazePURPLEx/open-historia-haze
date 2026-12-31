/*! Open Historia — the trial of a colony one walks in: buildings in lines of light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. How large each of the twelve would be and what it is roughly made of; only the glasshouse has its real shape (glasshouse.js). A building in his hand is drawn so, and one that was built stays so.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { HOUSE, level, placed } from "./ground.js";
import { LOTS, ROOM } from "./lots.js";

const YES = new Color("#ffe2a0"), NO = new Color("#ff5a30"), STANDS = new Color("#e8d9c0"), TAU = Math.PI * 2;
// Each in its own frame, x across and z towards its door: box [x, z, wide, long, high], drum [x, z, r, high, r at the top], dome [x, z, r, high], vault [x, z, wide, long, high].
const PARTS = {
  homes: [["vault", -3.4, 0, 6, 15, 6.5], ["vault", 3.4, 0, 6, 15, 6.5], ["box", 0, 7, 2.6, 2, 3]], farm: [["vault", 0, 0, HOUSE.wide, HOUSE.long, 5.6]], water: [["drum", -4, -3.6, 3, 8], ["drum", 3.4, -3.6, 3, 8], ["box", 0, 4, 11, 5, 3.6]], power: [["drum", 0, -3, 4.4, 11, 3], ["box", 0, 5, 9, 5, 4]],
  mine: [["box", 0, 3, 10, 8, 5], ["drum", 0, -4.6, 2.6, 15, 0.7]], works: [["box", 0, 0, 13, 13, 7], ["drum", -4.6, -4.6, 1, 13]], lab: [["dome", 0, -2, 6, 6.5], ["box", 0, 6, 6, 4, 3.6]], shipyard: [["box", -6, 0, 1.4, 14, 15], ["box", 6, 0, 1.4, 14, 15], ["box", 0, -6, 12, 1.4, 15]],
  port: [["drum", 0, 0, 8.4, 0.5], ["drum", 6.6, -6.2, 0.7, 11]], garrison: [["box", 0, 0, 12, 12, 4.4], ["box", -5, 5, 3, 3, 7], ["box", 5, 5, 3, 3, 7], ["box", 5, -5, 3, 3, 7], ["box", -5, -5, 3, 3, 7]], park: [["dome", 0, 0, 8, 7.5], ["box", 0, 8.4, 3, 2.4, 3]], air: [["drum", -5, -2, 2.2, 13, 1.4], ["drum", 0, -2, 2.2, 13, 1.4], ["drum", 5, -2, 2.2, 13, 1.4], ["box", 0, 4, 14, 5, 4]],
};
const ends = ([kind, x, z, a, b]) => (kind === "drum" || kind === "dome" ? [x - a, x + a, z - a, z + a] : [x - a / 2, x + a / 2, z - b / 2, z + b / 2]);
/** Wide and long, with everything that belongs to it, its middle where it is put. */
export const sizeOf = (what) => { const all = PARTS[what].map(ends); return { wide: 2 * Math.max(...all.map(([a, b]) => Math.max(-a, b))), long: 2 * Math.max(...all.map(([, , c, d]) => Math.max(-c, d))) }; };
/** Round what one can't walk through, { x, z, r } in its own frame. */
export const stopsOf = (what) => PARTS[what].flatMap(([kind, x, z, a, b]) => { if (kind === "drum" || kind === "dome") return what === "port" && a > 5 ? [] : Array.from({ length: Math.ceil(a * 8) }, (_, n) => ({ x: x + Math.cos((n / Math.ceil(a * 8)) * TAU) * (a - 0.3), z: z + Math.sin((n / Math.ceil(a * 8)) * TAU) * (a - 0.3), r: 0.45 })); const out = []; for (let k = 0; k <= 1.0001; k += 0.7 / Math.max(a, b)) for (const s of [-1, 1]) out.push({ x: x + (k - 0.5) * (a - 0.6), z: z + s * (b / 2 - 0.3), r: 0.45 }, { x: x + s * (a / 2 - 0.3), z: z + (k - 0.5) * (b - 0.6), r: 0.45 }); return out; });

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

export const createOutlines = ({ made, taken }) => {
  const { scene, all } = made, shapes = new Map(), held = [], shapeOf = (what) => { if (!shapes.has(what)) shapes.set(what, linesOf(what)); return shapes.get(what); }, glow = (colour, opacity = 1) => { const m = new MeshBasicMaterial({ color: colour.clone(), toneMapped: false, transparent: true, opacity, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); held.push(m); return m; }, bright = () => (all.film.value > 0.5 ? 1.6 : 1);
  const ghost = new Group(), ink = glow(YES), under = glow(YES, 0.16), bed = new Mesh(new PlaneGeometry(1, 1, 16, 16).rotateX(-Math.PI / 2), under), flat = Float32Array.from(bed.geometry.attributes.position.array), own = new Mesh(shapeOf("farm"), ink); own.renderOrder = 11; bed.renderOrder = 10; bed.frustumCulled = false; ghost.add(own); ghost.visible = bed.visible = false; scene.add(ghost, bed); held.push(bed.geometry);
  // The free places: a ring on the sand, and a thin line upwards by which he finds them from further off.
  const mark = glow(YES, 0.75), rings = LOTS.map((lot) => { const g = new TorusGeometry(ROOM, 0.05, 4, 90).rotateX(Math.PI / 2), p = g.attributes.position; for (let n = 0; n < p.count; n += 1) p.setY(n, p.getY(n) + level(lot.x + p.getX(n), lot.z + p.getZ(n)) + 0.05); const mesh = new Mesh(joined([g, new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0, 16, 0)]), 1, 0.05, 5)]), mark); mesh.position.set(lot.x, 0, lot.z); mesh.visible = false; mesh.renderOrder = 9; scene.add(mesh); held.push(mesh.geometry); return { lot, mesh }; });
  const built = new Map(), white = glow(STANDS, 0.85); let last = "";
  return {
    /** The building in his hand on a site ({ at, x, y, z, way, wide, long, why }), or nothing (null). */
    shows(what, site) {
      ghost.visible = bed.visible = Boolean(site); for (const { lot, mesh } of rings) mesh.visible = Boolean(site) && lot.at !== site.at && !taken(lot.at); if (!site) return; own.geometry = shapeOf(what); ghost.position.set(site.x, site.y, site.z); ghost.rotation.y = (site.way * Math.PI) / 2;
      const good = site.why ? NO : YES; ink.color.copy(good).multiplyScalar(bright()); under.color.copy(good); mark.color.copy(YES).multiplyScalar(bright());
      const key = `${site.x.toFixed(2)},${site.z.toFixed(2)},${site.way},${what}`; if (key === last) return; last = key; const p = bed.geometry.attributes.position; for (let n = 0; n < p.count; n += 1) { const to = placed(site, flat[n * 3] * site.wide, flat[n * 3 + 2] * site.long); p.setXYZ(n, to.x, level(to.x, to.z) + 0.03, to.z); } p.needsUpdate = true;
    },
    /** How far one that he built has come, 0 to 1; null takes it away. */
    stands(what, site, part) { let mesh = built.get(site.at); if (part === null) { if (mesh) scene.remove(mesh); built.delete(site.at); return; } if (!mesh) { mesh = new Mesh(shapeOf(what), white); mesh.position.set(site.x, site.y, site.z); mesh.rotation.y = (site.way * Math.PI) / 2; mesh.renderOrder = 9; scene.add(mesh); built.set(site.at, mesh); } white.color.copy(STANDS).multiplyScalar(all.film.value > 0.5 ? 0.9 : 1); mesh.scale.y = Math.max(0.01, part); },
    dispose() { scene.remove(ghost, bed); for (const { mesh } of rings) scene.remove(mesh); for (const mesh of built.values()) scene.remove(mesh); for (const one of [...held, ...shapes.values()]) one.dispose(); },
  };
};
