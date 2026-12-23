/*! Open Historia — where each stands in the small picture of a formation © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { stands } from "../../PoliticalMap/inShape.js";

// They stand as they will on the map (PoliticalMap/inShape.js `stands`), which gives how far along the front each is, how far back, and in
// which row behind. Its counters are at most this many hundredths apart, and closer where there are many.
const FROM = { spearhead: 34, pincer: 38, line: 50, wall: 50, reserve: 50 }, WIDE = 24, DEEP = { spearhead: 27, pincer: 24 }, ROW = 20, LOWEST = 92;
export const placesIn = (shape, who) => {
  const all = stands(shape, who), widest = Math.max(1, ...all.map(({ t }) => Math.abs(t))), step = Math.min(WIDE, 40 / widest), lowest = Math.max(1, ...all.map(({ n, row }) => (n * (DEEP[shape] || 0) + row * ROW) / (LOWEST - FROM[shape])));
  return all.map(({ unit, t, n, row }) => ({ ...unit, x: 50 + t * step, y: FROM[shape] + (n * (DEEP[shape] || 0) + row * ROW) / lowest }));
};
