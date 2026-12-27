/*! Open Historia — the plots of a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A colony's ground is laid out in six-sided plots round its middle. Each has a number that never changes, whatever the colony grows to: 0 is the
// middle, 1 to 6 go round it, 7 to 18 round those, and so on. A number is all a save keeps of where a district stands (`plots: [{ at, what }]`).
// Pure sums, shared by the colonies' own rules (who stands beside whom) and by both drawings of the ground.
export const RINGS_MOST = 4;
export const plotsWithin = (rings) => 1 + 3 * rings * (rings + 1);
export const PLOTS_MOST = plotsWithin(RINGS_MOST);
const ROUND = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
const CELLS = [], NUMBER = new Map();
const add = (q, k) => { NUMBER.set(`${q},${k}`, CELLS.length); CELLS.push(Object.freeze({ q, k, ring: (Math.abs(q) + Math.abs(k) + Math.abs(q + k)) / 2 })); };
add(0, 0);
for (let ring = 1; ring <= RINGS_MOST; ring += 1) {
  // (Begins at one corner of the ring and walks its six sides.)
  let q = ROUND[4][0] * ring, k = ROUND[4][1] * ring;
  for (const [dq, dk] of ROUND) for (let n = 0; n < ring; n += 1) { add(q, k); q += dq; k += dk; }
}
export const isPlot = (at) => Number.isInteger(at) && at >= 0 && at < PLOTS_MOST;
// { q, k, ring }, or null for a number that is none.
export const cellOf = (at) => (isPlot(at) ? CELLS[at] : null);
export const plotAt = (q, k) => NUMBER.get(`${q},${k}`) ?? -1;
// The plots that touch it, fewer at the rim.
const BESIDE = CELLS.map((cell) => Object.freeze(ROUND.map(([q, k]) => plotAt(cell.q + q, cell.k + k)).filter((one) => one >= 0)));
export const besidePlot = (at) => (isPlot(at) ? BESIDE[at] : []);

// Where it lies: x to the east, y to the south, for plots whose corners are `size` from their middle, and flat above and below.
const TALL = Math.sqrt(3);
export const middleOf = (at, size = 1) => { const cell = cellOf(at); return cell ? { x: 1.5 * size * cell.q, y: TALL * size * (cell.k + cell.q / 2) } : null; };
export const cornersOf = (size = 1) => [0, 1, 2, 3, 4, 5].map((n) => ({ x: size * Math.cos((n * Math.PI) / 3), y: size * Math.sin((n * Math.PI) / 3) }));
// The plot at a point, or -1 outside them all.
export const plotNear = (x, y, size = 1) => {
  const q = x / (1.5 * size), k = y / (TALL * size) - q / 2, s = -q - k; let a = Math.round(q), b = Math.round(k); const c = Math.round(s), da = Math.abs(a - q), db = Math.abs(b - k), dc = Math.abs(c - s);
  if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
  return plotAt(a, b);   // (`${-0}` is "0", so a minus nought finds its plot)
};

// What stands on a plot on a day, of a save's rows { at, what, since, on, was }: what was there before does its work until what is being built in
// its place is ready. "" for nothing yet.
export const standsOn = (plot, date) => (plot.on <= date ? plot.what : plot.was || "");
