/*! Open Historia — nets of the walk's own shapes (walk/shapes.js) gathered into the parts of a station © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For stations that are made with y up, as the walk is (trench.js, lantern.js): they are turned here, so that the axis of the ring lies along z.
import { BufferAttribute, BufferGeometry } from "three";
import { SPOKES } from "./wheel.js";

/** `kinds`: { name: number of its stuff }. `take(shape)`: adds one (and uses it up). `shapes()`: [[name, net]], `spot`: its skin's two ways and its luck, a hundred times. */
export const gather = (kinds) => {
  const rows = new Map(Object.entries(kinds).map(([name, id]) => [id, { name, position: [], normal: [], spot: [], index: [] }]));
  const take = (shape) => { const g = shape.rotateX(Math.PI / 2), { position, normal, stuff } = g.attributes, seen = new Map(); for (const at of g.index.array) { const to = rows.get(Math.round(stuff.getX(at))); if (!to) continue; let id = seen.get(at); if (id === undefined) { id = to.position.length / 3; seen.set(at, id); to.position.push(position.getX(at), position.getY(at), position.getZ(at)); to.normal.push(normal.getX(at), normal.getY(at), normal.getZ(at)); to.spot.push(stuff.getZ(at) * 100, stuff.getW(at) * 100, stuff.getY(at) * 100, 0); } to.index.push(id); } g.dispose(); };
  const shapes = () => [...rows.values()].filter(({ index }) => index.length).map(({ name, position, normal, spot, index }) => { const g = new BufferGeometry(), put = (key, row, size) => g.setAttribute(key, new BufferAttribute(Float32Array.from(row), size)); put("position", position, 3); put("normal", normal, 3); put("spot", spot, 4); put("along", Array.from({ length: position.length }, (_, n) => (n % 3 ? 0 : 1)), 3); g.setIndex(new BufferAttribute(Uint32Array.from(index), 1)); g.computeBoundingSphere(); return [name, g]; }); return { take, shapes };
};
/** A sixth of the ring, set at each of the six spokes, with its lamps ([x, y, z, how large, colour], z along the axis). */
export const aroundSpokes = ({ shapes, lamps }, take, all) => { for (const way of SPOKES) { const a = (way * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); for (const shape of shapes) take(shape.clone().rotateY(a)); for (const [x, y, z, ...rest] of lamps) all.push([x * c - y * s, x * s + y * c, z, ...rest]); } };
