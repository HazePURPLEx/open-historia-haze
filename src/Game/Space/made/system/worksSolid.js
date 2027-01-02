/*! Open Historia — made worlds: what of the great portal and the works of the Liss is solid © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As at every station (stations/solid.js) it is worked out from the very shapes that are drawn: one goes round what one sees and through what is open, the way through the portal among it. Each kind of thing once, a little with every picture.
import { Vector3 } from "three";
import { createSolid } from "../../stations/solid.js";

// (Too low over the ground to be flown at, too small, or the glass over a dome that is solid already.)
const LEFT_OUT = new Set(["way", "pane", "buoy", "town0", "town1"]), made = new Map();
/** `key`: which world; `laid`: inPlace.js LAY gave; `shapes`: shapes.js shapesOf gave; `mil`: how many metres one is; `foldAt()`: how far the portal's shells are open. Gives { work(ms), ready, off(x, y, z), half }, in metres from the middle of the world; `half`: how far out any of it is, in halves of the world's width. */
export const createWorksSolid = ({ key, laid, shapes, mil, foldAt = () => 0 }) => {
  const all = laid.all.filter(([name]) => !LEFT_OUT.has(name)), scaleOf = (m) => { const v = m.elements; return Math.min(Math.hypot(v[0], v[1], v[2]), Math.hypot(v[4], v[5], v[6]), Math.hypot(v[8], v[9], v[10])); }; if (!all.length) return null;
  const bodies = made.get(`${key} ${mil}`) || new Map(); made.set(`${key} ${mil}`, bodies);
  if (!bodies.size) for (const name of new Set(all.map(([one]) => one))) {
    const list = shapes[name], [shape] = list[Math.min(1, list.length - 1)], most = Math.max(...all.filter(([one]) => one === name).map(([, m]) => scaleOf(m))) * mil; shape.computeBoundingBox(); const wide = shape.boundingBox.getSize(new Vector3()), step = Math.max(1.5, (Math.max(wide.x, wide.y, wide.z) * most) / 560), grow = most / step;
    const of = (from) => createSolid(() => { const g = shape.clone(); if (from) g.setAttribute("position", g.attributes[from].clone()); return [{ turns: false, shapes: [[null, g.scale(grow, grow, grow)]] }]; }, { cell: 4 }), r = wide.length() / 2 + shape.boundingBox.getCenter(new Vector3()).length();
    // (The shells of the portal fold: one body shut, one open.)
    bodies.set(name, { grow, r, shut: of(null), open: shape.attributes.pose3 ? of("pose3") : null });
  }
  const list = [...bodies.values()].flatMap(({ shut, open }) => [shut, open].filter(Boolean)), p = new Vector3(), mid = new Vector3(), one = all.map(([name, m]) => ({ body: bodies.get(name), m, back: m.clone().invert(), had: m.clone(), size: scaleOf(m), wide: m.getMaxScaleOnAxis() })), half = Math.max(...one.map(({ m, body, wide }) => mid.setFromMatrixPosition(m).length() + body.r * wide)) / 1000;
  return {
    half, get ready() { return list.every(({ ready }) => ready); }, work: (ms = 3) => { const next = list.find(({ ready }) => !ready); if (next) next.work(ms); return !next; },
    off(px, py, pz) {
      const x = px / mil, y = py / mil, z = pz / mil; let best = Infinity;
      for (const it of one) { const e = it.m.elements, { body } = it, away = Math.hypot(x - e[12], y - e[13], z - e[14]) - body.r * it.wide; if (away * mil > 60) { best = Math.min(best, away * mil); continue; } if (away * mil >= best) continue; if (!it.had.equals(it.m)) { it.had.copy(it.m); it.back.copy(it.m).invert(); } p.set(x, y, z).applyMatrix4(it.back).multiplyScalar(body.grow); best = Math.min(best, ((body.open && foldAt() > 0.5 ? body.open : body.shut).off(p.x, p.y, p.z) / body.grow) * it.size * mil); }
      return best;
    },
  };
};
