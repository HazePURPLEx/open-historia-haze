/*! Open Historia — made worlds: what stands on the Liss' islands in place of things that could come from Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The islands were laid out with boats of planks, tables, stalls, benches, lamps, crates and nets. Since then the Liss have things of their own, grown and not built (street/laid.js): this says which of them stands where
// one of the old ones is said, so that every town has the same family and no place had to be laid out anew. A world hands its `finds` through `grown`, and says `laid: PIECES`.
//   [shape, x, z, turn, size, y]: beside the middle of the old thing, turned with it (degrees), so many times its size; several lists: one after the other in turn.
export const PIECES = "street/liss/pieces.bin";
const boat = (size) => [[["openboat", 0, 0, 0, size]]], one = (...piece) => [[piece]];
export const INSTEAD = Object.freeze({
  // (A boat with sails was twice as long as theirs: so theirs are the larger ones here.)
  fanner0: boat(1.35), fanner1: boat(1.2), fanner2: boat(1.3), fanner3: boat(1.4), sailer0: boat(1.05), sailer1: boat(1), yacht: boat(1.1),
  twinlamp: one("seabell", 0, 0, 0, 0.82), lamppost: one("seabell", 0, 0, 0, 1), boat: boat(1), bollard: one("landbud", 0, 0, 0, 0.8),
  longtable: [[["cafe", 0, 0, 0, 1]], [["cafe1", 0, 0, 60, 1]]], bench: [[["shellseat", -0.5, 0, 0, 1], ["shellseat", 0.5, 0, 0, 1]]],
  // (Their shops open to the back, seen from the old stalls.)
  stall0: [[["shellfood", 0, 0, 180, 1]], [["shellvases", 0, 0, 180, 1]]], stall1: [[["shelljewels", 0, 0, 180, 1]], [["shellfood", 0, 0, 180, 1]]],
  crates: one("planter", 0, 0, 90, 0.9), barrel: one("clampot", 0, 0, 0, 0.95), basket0: one("clampot", 0, 0, 40, 0.7), basket1: one("clampot", 0, 0, 160, 0.75), basket2: one("clampot", 0, 0, 280, 0.65),
  traps: [[["clampot", -0.6, 0, 20, 0.9], ["clampot", 0.55, 0.15, 200, 0.7]]], nets: [[["clampot", -0.5, 0, 90, 0.85], ["clampot", 0.6, 0, 250, 0.7]]], sacks0: one("clampot", 0, 0, 0, 0.9), sacks1: one("clampot", 0, 0, 120, 0.9),
  fishrack: [[["planter", -1.55, 0, 90, 0.95], ["planter", 1.55, 0, 90, 0.95]]], fruitdrying: [[["planter", -1.55, 0, 90, 0.95], ["planter", 1.55, 0, 90, 0.95]]], netpoles0: one("belltree0", 0, 0, 0, 0.9), netpoles1: one("belltree1", 0, 0, 90, 1),
  // (Their next boat, held in the air between two hoops of light.)
  slip: [[["openboat", 0, 0, 0, 1.3, 1.75], ["lightveil", 0, -3.4, 0, 1, 0], ["lightveil", 0, 3.6, 0, 1, 0]]],
});
export const grown = (finds) => { const had = {}; return finds.flatMap((find) => { const all = INSTEAD[find.shape]; if (!all) return [find]; const n = had[find.shape] = (had[find.shape] ?? -1) + 1, { at: [x, z], turn = 0, size = 1, tint: _, tall: __, ...rest } = find, c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180); return all[n % all.length].map(([shape, a, b, more, wide, up = 0]) => ({ ...rest, shape, at: [x + (a * c - b * s) * size, z + (a * s + b * c) * size], turn: turn + more, size: size * wide, ...(up ? { y: (find.y || 0) + up } : {}) })); }); };
