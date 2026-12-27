/*! Open Historia — the flat Political map's shapes: borders, outlines and where a name fits © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The shapes file (public/maps/fate-provinces.json, scripts/maps/build-province-shapes.mjs) holds every border between two of the
// game's areas once. An outline, of a province, a country or anything else, is the borders that only one side of it uses: worked
// out here from the areas it is made of, so land that changes hands, a province split in two or a new country needs no new shape.
//
// Everything is in kilometres on a flat map, east of Greenwich and south of the Equator, as the screen counts. A ring is a flat
// array, x, y, x, y, …. Pure: no canvas, no page.

export const EARTH_KM = 6378.137;
export const WORLD_KM = 2 * Math.PI * EARTH_KM;
// The map goes round (round.js): a place past its edge, east or west, is the one it comes to on the other side.
export const wrapped = (x) => (Math.abs(x) > WORLD_KM / 2 + 1e-6 ? x - Math.round(x / WORLD_KM) * WORLD_KM : x);
export const lngOf = (x) => (wrapped(x) / WORLD_KM) * 360;
export const latOf = (y) => ((2 * Math.atan(Math.exp(-y / EARTH_KM)) - Math.PI / 2) * 180) / Math.PI;
export const placeOf = (lng, lat) => [(lng / 360) * WORLD_KM, -EARTH_KM * Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360))];
// Pixels to a kilometre at a zoom of the world map's, whose world is 512 pixels wide at nought.
export const scaleOfZoom = (zoom) => (512 * 2 ** zoom) / WORLD_KM;

// A border's corners cut once, its two ends left where they are, so that the next border still meets it.
const rounded = (points) => {
  const count = points.length / 2;
  if (count < 3) return points;
  const out = [points[0], points[1]];
  for (let at = 0; at < count - 1; at += 1) {
    const x0 = points[at * 2], y0 = points[at * 2 + 1], x1 = points[at * 2 + 2], y1 = points[at * 2 + 3];
    if (at) out.push(x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25);
    if (at < count - 2) out.push(x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75);
  }
  out.push(points[count * 2 - 2], points[count * 2 - 1]);
  return Float64Array.from(out);
};
// The same border from far off: only the points more than `off` km from a straight line between the ones kept.
export const thinned = (points, off) => {
  const count = points.length / 2;
  if (count < 3) return points;
  const keep = new Uint8Array(count);
  keep[0] = keep[count - 1] = 1;
  const stack = [[0, count - 1]];
  while (stack.length) {
    const [from, to] = stack.pop();
    const ax = points[from * 2], ay = points[from * 2 + 1], dx = points[to * 2] - ax, dy = points[to * 2 + 1] - ay, long = Math.hypot(dx, dy);
    let far = 0, at = -1;
    for (let n = from + 1; n < to; n += 1) {
      const px = points[n * 2] - ax, py = points[n * 2 + 1] - ay;
      // (An island's border begins and ends at one point: then it is how far from that.)
      const away = long < 1e-6 ? Math.hypot(px, py) : Math.abs(px * dy - py * dx) / long;
      if (away > far) { far = away; at = n; }
    }
    if (at < 0 || far <= off) continue;
    keep[at] = 1;
    stack.push([from, at], [at, to]);
  }
  const out = [];
  for (let n = 0; n < count; n += 1) if (keep[n]) out.push(points[n * 2], points[n * 2 + 1]);
  return Float64Array.from(out);
};
const FAR_KM = 7;

// The file as the map reads it: { near, far: each border's points, rounded off and from far off; ends: [first, last] of each, as
// keys; areas: Map(id → [border numbers of every ring, ~n where it runs backwards]); east: how far east the land goes }.
export const readShapes = (file) => {
  const [sx, sy] = file.scale, [tx, ty] = file.move, near = [], far = [], ends = [];
  for (const arc of file.arcs) {
    const points = new Float64Array(arc.length);
    let x = 0, y = 0;
    for (let at = 0; at < arc.length; at += 2) {
      x += arc[at]; y += arc[at + 1];
      if (!at) ends.push([`${x},${y}`, ""]);
      points[at] = x * sx + tx; points[at + 1] = y * sy + ty;
    }
    ends[ends.length - 1][1] = `${x},${y}`;
    near.push(rounded(points));
    far.push(thinned(points, FAR_KM));
  }
  let east = WORLD_KM / 2;
  for (const points of near) for (let at = 0; at < points.length; at += 2) if (points[at] > east) east = points[at];
  return { near, far, ends, east, areas: new Map(Object.entries(file.areas).map(([id, polygons]) => [id, polygons.flat(1)])) };
};
// The same file with the land that is cut in two at 180° made whole: the end of Siberia and Wrangel Island. The piece in the west goes round to the
// east, where the rest of it is, and the cut between them is one border, which is no country's edge. So that land lies past the edge, up to `east`.
const CUT = 100, CLOSE = 50; // in the file's own steps, an eighth of a kilometre: how long a cut is at least, and how near two ends are the same place
export const madeWhole = (file) => {
  const most = Math.round(WORLD_KM / file.scale[0]);
  if (Math.abs(file.move[0] + WORLD_KM / 2) > 1) return file;
  const arcs = [...file.arcs], lines = new Map(), pieces = new Map(), cuts = { west: [], east: [] };
  const readLine = (arc) => { const line = []; let x = 0, y = 0; for (let at = 0; at < arc.length; at += 2) { x += arc[at]; y += arc[at + 1]; line.push([x, y]); } return line; };
  // Each border that runs along the edge is parted there: the numbers of its pieces, and which of them is the cut.
  file.arcs.forEach((arc, n) => {
    let x = 0, cut = 0;
    for (let at = 0; at < arc.length && !cut; at += 2) { x += arc[at]; if (at && !arc[at] && Math.abs(arc[at + 1]) > CUT && (x === 0 || x === most)) cut = at / 2; }
    if (!cut) return;
    const line = readLine(arc), own = [];
    [line.slice(0, cut), line.slice(cut - 1, cut + 1), line.slice(cut)].forEach((piece, part) => {
      if (piece.length < 2) return;
      const number = own.length ? arcs.push(null) - 1 : n;
      own.push(number); lines.set(number, piece);
      if (part === 1) cuts[x ? "east" : "west"].push(number);
    });
    pieces.set(n, own);
  });
  // The two sides of a cut are the same border, and the west's ends are where the east's are.
  const same = new Map();
  for (const west of cuts.west) for (const east of cuts.east) {
    const [a, b] = lines.get(west), [c, d] = lines.get(east), back = Math.abs(a[1] - d[1]) < CLOSE && Math.abs(b[1] - c[1]) < CLOSE;
    if (!back && !(Math.abs(a[1] - c[1]) < CLOSE && Math.abs(b[1] - d[1]) < CLOSE)) continue;
    same.set(west, back ? ~east : east);
    for (const [from, to] of back ? [[a, d], [b, c]] : [[a, c], [b, d]]) { const [x, y] = from; for (const line of lines.values()) for (const point of line) if (point[0] === x && point[1] === y) point[1] = to[1]; }
  }
  const round = new Set(), areas = Object.fromEntries(Object.entries(file.areas).map(([id, polygons]) => [id, polygons.map((polygon) => polygon.map((ring) => {
    if (!ring.some((arc) => pieces.has(arc < 0 ? ~arc : arc))) return ring;
    const all = ring.flatMap((arc) => { const own = pieces.get(arc < 0 ? ~arc : arc); return !own ? [arc] : arc < 0 ? [...own].reverse().map((one) => ~one) : own; }), isWest = all.some((arc) => same.has(arc < 0 ? ~arc : arc));
    return all.map((arc) => { const n = arc < 0 ? ~arc : arc; if (same.has(n)) return arc < 0 ? ~same.get(n) : same.get(n); if (isWest) round.add(n); return arc; });
  }))]));
  const written = (line, by) => line.flatMap(([x, y], at) => (at ? [x - line[at - 1][0], y - line[at - 1][1]] : [x + by, y]));
  for (const [n, line] of lines) arcs[n] = written(line, round.has(n) ? most : 0);
  for (const n of round) if (!lines.has(n)) arcs[n] = [arcs[n][0] + most, ...arcs[n].slice(1)];
  return { ...file, arcs, areas };
};

// The outline of some areas together: [[border number, or ~number where it runs backwards, …], …], a list a ring. An area with no
// shape is passed over.
export const outlineOf = (shapes, ids) => {
  const used = new Map();
  for (const id of ids) for (const ring of shapes.areas.get(String(id)) || []) for (const arc of ring) {
    const key = arc < 0 ? ~arc : arc;
    if (used.has(key) && used.get(key) !== arc) used.set(key, null); else if (!used.has(key)) used.set(key, arc);
  }
  const from = new Map(), end = (arc, last) => shapes.ends[arc < 0 ? ~arc : arc][(arc < 0) === last ? 0 : 1];
  for (const arc of used.values()) if (arc !== null) { const at = end(arc, false); if (from.has(at)) from.get(at).push(arc); else from.set(at, [arc]); }
  const rings = [];
  for (const arcs of from.values()) while (arcs.length) {
    const ring = [arcs.pop()], start = end(ring[0], false);
    for (let at = end(ring[0], true); at !== start;) {
      const next = from.get(at)?.pop();
      if (next === undefined) break;
      ring.push(next);
      at = end(next, true);
    }
    rings.push(ring);
  }
  return rings;
};
// A ring's points, one after another. `arcs`: shapes.near or shapes.far.
export const pointsOf = (arcs, ring) => {
  const out = [];
  for (const arc of ring) {
    const points = arcs[arc < 0 ? ~arc : arc], count = points.length / 2;
    for (let at = out.length ? 1 : 0; at < count; at += 1) { const n = arc < 0 ? count - 1 - at : at; out.push(points[n * 2], points[n * 2 + 1]); }
  }
  return out;
};

// Twice the ground a ring goes round, with its sign: which way it runs.
export const areaOf = (ring) => {
  let sum = 0;
  for (let at = 0, last = ring.length - 2; at < ring.length; last = at, at += 2) sum += ring[last] * ring[at + 1] - ring[at] * ring[last + 1];
  return sum;
};
export const boxOf = (rings) => {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const ring of rings) for (let at = 0; at < ring.length; at += 2) {
    if (ring[at] < box[0]) box[0] = ring[at];
    if (ring[at + 1] < box[1]) box[1] = ring[at + 1];
    if (ring[at] > box[2]) box[2] = ring[at];
    if (ring[at + 1] > box[3]) box[3] = ring[at + 1];
  }
  return box;
};
export const inside = (rings, x, y) => {
  let odd = false;
  for (const ring of rings) for (let at = 0, last = ring.length - 2; at < ring.length; last = at, at += 2) {
    const y0 = ring[at + 1], y1 = ring[last + 1];
    if ((y0 > y) !== (y1 > y) && x < ((ring[last] - ring[at]) * (y - y0)) / (y1 - y0) + ring[at]) odd = !odd;
  }
  return odd;
};
// The box a country is shown by: its largest piece, whatever else of it is big and not an ocean away, and the small islands close in.
// Borneo counts for Malaysia, and Alaska, Réunion and Shetland are found by moving the map.
// `at`: a place where most of its people are, which is on the piece it is shown by: Denmark opens on Denmark, not on Greenland.
const BIG_REACH_KM = 900, SMALL_REACH = 0.07;
export const mainBox = (rings, at = null) => {
  const pieces = rings.map((ring) => ({ ring, box: boxOf([ring]), size: Math.abs(areaOf(ring)) })).sort((a, b) => b.size - a.size);
  if (!pieces.length) return null;
  const home = at ? pieces.findIndex(({ ring }) => inside([ring], at[0], at[1])) : -1;
  if (home > 0) pieces.unshift(...pieces.splice(home, 1));
  const box = [...pieces[0].box], small = Math.max(box[2] - box[0], box[3] - box[1]) * SMALL_REACH;
  for (const { box: other, size } of pieces.slice(1)) {
    const apart = Math.max(other[0] - box[2], box[0] - other[2], other[1] - box[3], box[1] - other[3]);
    if (apart > (size > pieces[0].size * 0.05 ? BIG_REACH_KM : small)) continue;
    box[0] = Math.min(box[0], other[0]); box[1] = Math.min(box[1], other[1]); box[2] = Math.max(box[2], other[2]); box[3] = Math.max(box[3], other[3]);
  }
  return box;
};

// How far a point is from the nearest edge, less than nothing outside.
const depth = (rings, x, y) => {
  let near = Infinity;
  for (const ring of rings) for (let at = 0, last = ring.length - 2; at < ring.length; last = at, at += 2) {
    const ax = ring[last], ay = ring[last + 1], dx = ring[at] - ax, dy = ring[at + 1] - ay;
    const t = dx || dy ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))) : 0;
    near = Math.min(near, (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2);
  }
  return (inside(rings, x, y) ? 1 : -1) * Math.sqrt(near);
};
// Where a name fits best: the middle of the widest flat space, and half its width. [x, y, half]. `flat`: how flat a name is, its
// height over its width; the shape is squashed by it, the deepest point found, and put back.
export const nameSpot = (rings, flat) => {
  const pieces = rings.map((ring) => ({ ring, size: areaOf(ring) })).sort((a, b) => Math.abs(b.size) - Math.abs(a.size));
  if (!pieces.length) return [0, 0, 0];
  const big = pieces[0], around = boxOf([big.ring]);
  // (Its own holes are where a name can't go: rings that run the other way, inside it.)
  const holes = pieces.slice(1).filter(({ ring, size }) => Math.sign(size) !== Math.sign(big.size) && ring[0] >= around[0] && ring[0] <= around[2] && ring[1] >= around[1] && ring[1] <= around[3] && Math.abs(size) > Math.abs(big.size) * 0.002);
  const squashed = [big, ...holes].map(({ ring }) => ring.map((value, at) => (at % 2 ? value : value * flat)));
  const [x0, y0, x1, y1] = boxOf([squashed[0]]), cell = Math.min(x1 - x0, y1 - y0) || 1;
  const at = (x, y, half) => { const d = depth(squashed, x, y); return { x, y, half, d, most: d + half * Math.SQRT2 }; };
  let best = at((x0 + x1) / 2, (y0 + y1) / 2, 0);
  const queue = [];
  for (let x = x0; x < x1; x += cell) for (let y = y0; y < y1; y += cell) queue.push(at(x + cell / 2, y + cell / 2, cell / 2));
  const close = Math.max(0.3, cell / 60);
  for (let turn = 0; queue.length && turn < 400; turn += 1) {
    let top = 0;
    for (let n = 1; n < queue.length; n += 1) if (queue[n].most > queue[top].most) top = n;
    const one = queue.splice(top, 1)[0];
    if (one.d > best.d) best = one;
    if (one.most - best.d <= close) continue;
    const half = one.half / 2;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) queue.push(at(one.x + dx * half, one.y + dy * half, half));
  }
  return [best.x / flat, best.y, Math.max(0, best.d) / flat];
};
