/*! Open Historia — formations on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How can we create formations as well?" (HazePURPLEx, 2026-12-23 14:25; docs/integration/units/plan.md, step 2). What a formation is and what
// each way of fighting does is runtime/formations.js. Here it is only drawn: from afar all of it is one counter with its own name; close up
// its units stand in its shape, on a pale band that holds them together. An open place is no different from anybody's: each still stands on
// its own side's ground and clear of the rest (counters.js).
//
//   together(units)          each formation's units as one counter, the rest as they are
//   stands(shape, units)     [{ unit, t, n, row }]: how far along the front each stands from the middle, in counters; how far back it steps
//                            for the shape's sake, with nobody of it in front of it; and which row behind that it is in
//   band(g, units, s, …)     what is drawn under them, and its name
const FONT = "Figtree, system-ui, sans-serif", PALE = "244,241,230";
// i18n-ignore: said on a picture.
const SAID = Object.freeze({ line: "Line", spearhead: "Spearhead", pincer: "Pincer", wall: "Wall", reserve: "Reserve" });
const idOf = (unit) => unit.formation?.id || "";
export const formationsIn = (units) => { const all = new Map(); for (const unit of units) if (idOf(unit)) { if (!all.has(idOf(unit))) all.set(idOf(unit), []); all.get(idOf(unit)).push(unit); } return all; };

export const together = (units) => {
  const all = formationsIn(units), seen = new Set();
  return units.flatMap((unit) => {
    const id = idOf(unit), mine = all.get(id);
    if (!id || mine.length < 2) return [unit];
    if (seen.has(id)) return [];
    seen.add(id);
    const count = mine.reduce((sum, one) => sum + one.count, 0), biggest = mine.reduce((most, one) => (one.count > most.count ? one : most));
    return [{ ...biggest, id: `${unit.side}:${id}`, name: unit.formation.name, count, condition: Math.round(mine.reduce((sum, one) => sum + one.condition * one.count, 0) / Math.max(1, count)), does: SAID[unit.formation.shape].toLowerCase(), back: false, many: mine.length }];
  });
};

// In the middle out: 0, 1, -1, 2, -2 …
const outward = (at) => (at % 2 ? 1 : -1) * Math.ceil(at / 2);
export const stands = (shape, units) => {
  const of = (spot) => units.filter((one) => (one.spot || "front") === spot).sort((a, b) => b.count - a.count), front = of("front"), side = of("side"), out = [];
  const lead = front.length ? front : side, wings = front.length ? side : [];
  if (shape === "spearhead") [...lead, ...wings].forEach((unit, at) => { const t = outward(at); out.push({ unit, t, n: Math.abs(t), row: 0 }); });
  else if (shape === "pincer") {
    // (As the page he makes it on has it, power/Formations.jsx: the first two are its horns, any more behind them, those at the sides outside,
    // and those behind in the middle, between the two.)
    const all = [...lead, ...wings], horns = all.slice(0, Math.max(2, lead.length)), outside = all.slice(horns.length), middle = of("back"), reach = Math.max(1, (middle.length + 1) / 2);
    horns.forEach((unit, at) => out.push({ unit, t: (at % 2 ? 1 : -1) * reach, n: 0, row: Math.floor(at / 2) }));
    outside.forEach((unit, at) => out.push({ unit, t: (at % 2 ? 1 : -1) * (reach + 1 + Math.floor(at / 2)), n: 1.2, row: 0 }));
    middle.forEach((unit, at) => out.push({ unit, t: at - (middle.length - 1) / 2, n: 1.2, row: 0 }));
  } else {
        // The biggest in the middle, those at the sides on either end.
    const abreast = []; lead.forEach((unit, at) => (at % 2 ? abreast.push(unit) : abreast.unshift(unit)));
    wings.forEach((unit, at) => (at % 2 ? abreast.push(unit) : abreast.unshift(unit)));
    abreast.forEach((unit, at) => out.push({ unit, t: at - (abreast.length - 1) / 2, n: 0, row: 0 }));
  }
  const deep = shape === "pincer" ? 1.2 : 0;
  let row = Math.max(0, ...out.map((one) => one.row));
  for (const spot of ["back", "reserve"]) {
    const who = of(spot);
    if (!who.length || (shape === "pincer" && spot === "back")) continue;
    row += spot === "reserve" ? 1.5 : 1.15;
    who.forEach((unit, at) => out.push({ unit, t: at - (who.length - 1) / 2, n: shape === "spearhead" && who.length > 1 ? 1 : deep, row }));
  }
  return out;
};
// Under a formation's counters: a pale band through whoever is in front, an edge or arrows for how it fights, a broken ring round whoever
// waits, and its name over the lot. `units`: [{ x, y, t, n, row, nx, ny }], on the screen, all of one formation.
const arrow = (g, x, y, a, size) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(size, 0); g.lineTo(-size * 0.55, -size * 0.72); g.lineTo(-size * 0.2, 0); g.lineTo(-size * 0.55, size * 0.72); g.closePath(); g.fill(); g.stroke(); g.restore(); };
export const band = (g, units, s, { box: [w, h], name, shape }) => {
  const front = units.filter((one) => one.row === 0).sort((a, b) => a.t - b.t), rest = units.filter((one) => !front.includes(one)), lead = front.length ? front : rest, { nx, ny } = lead[0], forward = Math.atan2(ny, nx), reach = Math.abs(nx) * (w / 2) + Math.abs(ny) * (h / 2);
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  g.strokeStyle = `rgba(${PALE},.26)`; g.lineWidth = h + 12 * s;
  if (front.length) { g.beginPath(); front.forEach(({ x, y }, at) => g[at ? "lineTo" : "moveTo"](x, y)); if (front.length === 1) g.lineTo(front[0].x + 0.01, front[0].y); g.stroke(); }
  // Whoever stands behind, tied to the middle of the front.
  const mid = lead[Math.floor((lead.length - 1) / 2)];
  g.lineWidth = 2 * s; g.setLineDash([2 * s, 6 * s]); g.strokeStyle = `rgba(${PALE},.75)`;
  for (const one of rest) { if (front.length) { g.beginPath(); g.moveTo(mid.x, mid.y); g.lineTo(one.x, one.y); g.stroke(); } g.beginPath(); g.roundRect(one.x - w / 2 - 6 * s, one.y - h / 2 - 6 * s, w + 12 * s, h + 12 * s, 12 * s); g.stroke(); }
  g.setLineDash([]);
  g.fillStyle = `rgb(${PALE})`; g.strokeStyle = "rgba(11,15,19,.8)"; g.lineWidth = 1.4 * s;
  const ahead = (one, by) => [one.x + nx * (reach + by * s), one.y + ny * (reach + by * s)];
  if (front.length && shape === "spearhead") arrow(g, ...ahead(front.reduce((best, one) => (one.n < best.n ? one : best)), 15), forward, 11 * s);
  if (front.length && shape === "pincer") { const horns = front.filter((one) => one.n === 0), [a, b] = [horns[0] || front[0], horns.at(-1) || front.at(-1)], turn = front.length > 1 ? 0.75 * Math.sign((b.x - a.x) * -ny + (b.y - a.y) * nx || 1) : 0; arrow(g, ...ahead(a, 14), forward + turn, 10 * s); if (a !== b) arrow(g, ...ahead(b, 14), forward - turn, 10 * s); }
  if (shape === "line") for (const one of front) arrow(g, ...ahead(one, 12), forward, 6.5 * s);
  if (front.length && shape === "wall") { const pts = front.map((one) => ahead(one, 8)), half = (Math.abs(ny) * w + Math.abs(nx) * h) * 0.36, dx = -ny * half, dy = nx * half, run = [[pts[0][0] - dx, pts[0][1] - dy], ...pts, [pts.at(-1)[0] + dx, pts.at(-1)[1] + dy]];
    if (front.length > 1 && (pts.at(-1)[0] - pts[0][0]) * dx + (pts.at(-1)[1] - pts[0][1]) * dy < 0) { run[0] = [pts[0][0] + dx, pts[0][1] + dy]; run[run.length - 1] = [pts.at(-1)[0] - dx, pts.at(-1)[1] - dy]; }
    for (const [wide, how] of [[7 * s, "rgba(11,15,19,.8)"], [4.4 * s, `rgb(${PALE})`]]) { g.lineWidth = wide; g.strokeStyle = how; g.beginPath(); run.forEach(([x, y], at) => g[at ? "lineTo" : "moveTo"](x, y)); g.stroke(); } }
  // Its name, over the highest of them.
  const top = units.reduce((best, one) => (one.y < best.y ? one : best)), says = `${name} · ${SAID[shape]}`, size = Math.max(10.5, 11.5 * s);
  g.font = `700 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  const wide = g.measureText(says).width + 14, y = top.y - h / 2 - 8 * s - size;
  g.fillStyle = "rgba(11,15,19,.82)"; g.beginPath(); g.roundRect(top.x - wide / 2, y - size * 0.85, wide, size * 1.7, size * 0.85); g.fill();
  g.fillStyle = "#f4f1e6"; g.fillText(says, top.x, y + 0.5);
  g.restore();
};
