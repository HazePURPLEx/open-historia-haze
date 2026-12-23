/*! Open Historia — where a front stands on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A war's record says which of the map's areas is being crossed, by which side, and how far across it they are (runtime/regions/film.js,
// `going`). This finds the line that is: the border they came over, moved in. No new shapes: that border is drawn thicker and
// thicker, cut to the area. Carried over from the example (docs/integration/regions/screen/source/page.html, front). Pure.
import { areaShape } from "./model.js";

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const points = (arcs) => { const out = []; for (const arc of arcs) for (let at = 0; at < arc.length; at += 2) out.push([arc[at], arc[at + 1]]); return out; };
const thin = (list, most) => { const every = Math.max(1, Math.floor(list.length / most)); return list.filter((_, at) => at % every === 0); };

// `holderAt(area)`: who has an area; `ours`: the names on the side that attacks. { area, arcs (the lines it is drawn from), from (the
// middle of them), dx, dy (which way it goes), far (km to the last of it), size }. Where the attackers have no land beside it, it
// starts from the beach nearest what they have; and an army with no land anywhere (his own: runtime/wars.js) comes ashore where the area
// meets the sea, or over its border with somebody else. null for an area with no shape.
export const frontOf = (model, area, ours, holderAt) => {
  const { shapes } = model, shape = areaShape(shapes, area);
  if (!shape) return null;
  const arcs = [], coast = [], border = [], theirs = holderAt(String(area));
  for (const ring of shapes.areas.get(String(area))) for (const arc of ring) {
    const key = arc < 0 ? ~arc : arc, other = model.sides.get(key)?.find((id) => id !== String(area));
    if (other !== undefined && ours.has(holderAt(other))) arcs.push(shapes.near[key]);
    else if (other === undefined) coast.push(shapes.near[key]);
    else if (holderAt(other) !== theirs) border.push(shapes.near[key]);
  }
  const edge = points(shape.near), [x, y] = shape.name;
  if (!arcs.length) {
    let best = null, near = Infinity;
    for (const [id, holder] of model.holderOf) if (id !== String(area) && ours.has(holderAt(id) ?? holder)) { const { box } = areaShape(shapes, id), ax = (box[0] + box[2]) / 2, ay = (box[1] + box[3]) / 2, away = Math.hypot(ax - x, ay - y); if (away < near) { near = away; best = [ax, ay]; } }
    const ashore = best ? edge : points(coast.length ? coast : border.length ? border : [Float64Array.from(edge.flat())]);
    best ??= [x, y];
    const beach = ashore.reduce((a, b) => (gap(a, best) < gap(b, best) ? a : b));
    arcs.push(Float64Array.of(beach[0], beach[1], beach[0] + 0.01, beach[1]));
  }
  const line = points(arcs), mid = [line.reduce((sum, one) => sum + one[0], 0) / line.length, line.reduce((sum, one) => sum + one[1], 0) / line.length], from = line.reduce((a, b) => (gap(a, mid) < gap(b, mid) ? a : b));
  const some = thin(line, 40);
  let far = 0;
  for (const point of thin(edge, 60)) far = Math.max(far, Math.min(...some.map((one) => gap(one, point))));
  const dx = x - from[0], dy = y - from[1], long = Math.hypot(dx, dy) || 1;
  return { area: String(area), arcs, from, dx: dx / long, dy: dy / long, far: far * 1.06, size: Math.max(long * 1.5, far * 0.8) };
};
