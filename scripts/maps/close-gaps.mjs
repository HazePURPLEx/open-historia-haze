/*! Open Historia — no border twice on the flat map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Some borders of the map's areas come out of build-province-shapes.mjs twice, once for each neighbour, with a gap of nothing to a few hundred metres
// between them. Then neither has two sides, and the map draws no line there and doesn't know that the two are neighbours (B-491). Here the area
// with the longest side of such a gap takes its neighbours' line for its own. Lakes and seas are left alone: they are kilometres wide.
//
//   node scripts/maps/close-gaps.mjs [shapes.json]        (build-province-shapes.mjs does it by itself)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const WIDE_KM = 0.3;
const flip = (arc) => ~arc;

// Changes `file.areas` and gives what it closed: [{ took, from, wide }].
export const closeGaps = (file) => {
  const [sx, sy] = file.scale, lines = file.arcs.map((arc) => { let x = 0, y = 0; const out = []; for (let n = 0; n < arc.length; n += 2) { x += arc[n]; y += arc[n + 1]; out.push([x * sx, y * sy]); } return out; });
  const used = new Map();
  for (const [id, shapes] of Object.entries(file.areas)) for (const rings of shapes) for (const ring of rings) for (const arc of ring) { const key = arc < 0 ? flip(arc) : arc; if (used.has(key)) used.get(key).push([id, arc, ring]); else used.set(key, [[id, arc, ring]]); }
  // Each border with one side, the way the gap has it: against the way its own area does.
  const from = new Map(), at = ([x, y]) => `${x},${y}`, alone = [];
  for (const all of used.values()) {
    if (all.length !== 1) continue;
    const [id, arc, ring] = all[0], line = arc < 0 ? lines[flip(arc)] : [...lines[arc]].reverse(), one = { id, arc, ring, line };
    alone.push(one); const start = at(line[0]); if (from.has(start)) from.get(start).push(one); else from.set(start, [one]);
  }
  const way = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), done = new Set(), closed = [];
  for (const first of alone) {
    if (done.has(first)) continue;
    const gap = [first]; done.add(first);
    for (let last = first; at(last.line.at(-1)) !== at(first.line[0]);) {
      const back = way(last.line.at(-1), last.line.at(-2)), turn = ({ line }) => (way(line[0], line[1]) - back + 4 * Math.PI) % (2 * Math.PI);
      last = (from.get(at(last.line.at(-1))) || []).filter((one) => !done.has(one)).sort((a, b) => turn(a) - turn(b))[0];
      if (!last) { gap.length = 0; break; }
      done.add(last); gap.push(last);
    }
    const round = gap.flatMap(({ line }) => line.slice(0, -1)), long = round.reduce((sum, [x, y], n) => { const [a, b] = round.at(n - 1); return sum + Math.hypot(x - a, y - b); }, 0), size = Math.abs(round.reduce((sum, [x, y], n) => { const [a, b] = round.at(n - 1); return sum + a * y - x * b; }, 0)) / 2;
    const ids = [...new Set(gap.map(({ id }) => id))], wide = (2 * size) / long;
    if (ids.length < 2 || !(wide < WIDE_KM)) continue;
    const length = (id) => gap.filter((one) => one.id === id).reduce((sum, { line }) => sum + line.slice(1).reduce((all, [x, y], n) => all + Math.hypot(x - line[n][0], y - line[n][1]), 0), 0);
    const took = ids.sort((a, b) => length(b) - length(a))[0];
    // The gap turned so that it begins with that area's side; the rest of it, as it goes, is that area's border now.
    const turned = [...gap]; for (let n = 0; n < gap.length && !(turned[0].id === took && turned.at(-1).id !== took); n += 1) turned.push(turned.shift());
    const its = turned.filter(({ id }) => id === took), rest = turned.filter(({ id }) => id !== took), ring = its[0].ring;
    if (turned.slice(0, its.length).some(({ id }) => id !== took) || its.some((one) => one.ring !== ring)) { closed.push({ took, from: ids.slice(1), wide, left: true }); continue; }
    // (Its own ring has its side the other way round, the last first.)
    const start = ring.indexOf(its.at(-1).arc), next = [...ring.slice(start), ...ring.slice(0, start)];
    next.splice(0, its.length, ...rest.map(({ arc }) => flip(arc)));
    ring.splice(0, ring.length, ...next);
    closed.push({ took, from: ids.slice(1), wide });
  }
  return closed;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = process.argv[2] || fileURLToPath(new URL("../../public/maps/fate-provinces.json", import.meta.url)), file = JSON.parse(readFileSync(path, "utf8")), closed = closeGaps(file);
  writeFileSync(path, `${JSON.stringify(file)}\n`);
  for (const { took, from, wide, left } of closed) console.log(`${left ? "LEFT" : "closed"}: ${took} and ${from.join(", ")}, ${Math.round(wide * 1000)} m wide`);
}
