/*! Open Historia — where the finds of an empty planet lie © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: the same land gives the same places. Level ground is looked for outwards from where he lands, and nothing is put where a wall of rock stands.
const TAU = Math.PI * 2, /* (shapes.js: where the fallen star is broken.) */ STAR = Math.atan2(0.66, 0.62);
/** How places are looked for on a land: `uneven(x, z, r)`: how uneven it is so far round; `best`: the most level place from so far to so far round another, a step at a time, `wants(x, z, a)`: what else counts against it; `at`: a place as all here gives them. */
export const finderOn = (land) => {
  const uneven = (x, z, r, rings = [0.5, 1]) => { const h = land.height(x, z); let most = 0; for (let a = 0; a < TAU; a += TAU / 10) for (const k of rings) most = Math.max(most, Math.abs(land.height(x + Math.cos(a) * r * k, z + Math.sin(a) * r * k) - h)); return most; }, dry = (x, z) => land.height(x, z) > land.sea + 1.5 && (!land.free || land.free(x, z));
  const best = function* (cx, cz, from, to, r, wants = () => 0) { let it = null, n = 0; for (let d = from; d <= to; d += 13) for (let a = 0; a < TAU; a += 14 / Math.max(14, d)) { if ((n += 1) % 12 === 0) yield; const x = cx + Math.sin(a) * d, z = cz - Math.cos(a) * d, own = wants(x, z, a); if ((it && own >= it.score) || !dry(x, z)) continue; const score = own + uneven(x, z, r); if (!it || score < it.score) it = { x, z, score }; } return it; };
  const at = (one, turn = 0) => ({ x: one.x, z: one.z, y: land.height(one.x, one.z), turn }), off = (a, b) => Math.abs(((((a - b) % TAU) + TAU * 1.5) % TAU) - Math.PI);
  return { uneven, best, at, off };
};
/** `land`: { height(x, z), sea, free(x, z): whether nothing of his stands there }; `start`: { x, z, turn }. Gives { hall, pillars: [3], wreck, recorder, crates, mast, star, bones }, each { x, z, y, turn }; or null where the land is too rough. A step at a time: on a whole world it takes a while. */
export const layOutSlowly = function* (land, start) {
  const { uneven, best, at, off } = finderOn(land);
  const spot = yield* best(start.x, start.z, 520, 900, 18, (x, z, a) => off(a, start.turn) * 1.6 + uneven(x, z, 85, [1]) * 0.35); if (!spot || uneven(spot.x, spot.z, 18) > 4) return null; const hall = at(spot);
  const first = Math.atan2(start.x - hall.x, -(start.z - hall.z)), pillars = []; for (let n = 0; n < 3; n += 1) { const a = first + 0.5 + (n * TAU) / 3, it = yield* best(hall.x + Math.sin(a) * 52, hall.z - Math.cos(a) * 52, 0, 12, 2); if (!it) return null; pillars.push(at(it, a)); }
  const half = { x: (start.x + hall.x) / 2, z: (start.z + hall.z) / 2 }, crash = yield* best(half.x, half.z, 0, 190, 15, (x, z) => Math.hypot(x - half.x, z - half.z) * 0.006); if (!crash) return null; const hull = at(crash, first + 0.9);
  const beside = (one, a, b, turn = 0) => { const c = Math.cos(one.turn), s = Math.sin(one.turn), x = one.x + a * c - b * s, z = one.z + a * s + b * c; return { x, z, y: land.height(x, z), turn }; };
  const /* (Turned so that the side one looks for shows towards where he comes from; `own`: where that side looks in its own shape.) */ facing = (one, own) => ({ ...one, turn: Math.atan2(start.z - one.z, start.x - one.x) - own });
  const way = Math.atan2(hall.x - start.x, -(hall.z - start.z)), aside = { x: half.x + Math.cos(way) * 230, z: half.z + Math.sin(way) * 230 }, fell = yield* best(aside.x, aside.z, 0, 110, 5), b = first + 0.5 + TAU / 6, lies = yield* best(hall.x + Math.sin(b) * 62, hall.z - Math.cos(b) * 62, 0, 14, 7); if (!fell || !lies) return null; const star = at(fell), bones = at(lies, b + 1.1);
  return { hall, pillars, wreck: hull, recorder: facing(beside(hull, 8, 9), Math.PI / 2), crates: [beside(hull, 9.5, 11, 0.3), beside(hull, 11, 8, 1.2), beside(hull, 7, 14, 2.2)], mast: beside(hull, 15, 3), star: facing(star, STAR), bones };
};
/** The same at once. */
export const layOut = (land, start) => { const work = layOutSlowly(land, start); for (;;) { const { done, value } = work.next(); if (done) return value; } };
/** Where nothing may grow: [x, z, r] (spread.js `bare`). */
export const bareFor = (places) => [[places.hall.x, places.hall.z, 24], ...places.pillars.map(({ x, z }) => [x, z, 5]), [places.wreck.x, places.wreck.z, 22], [places.star.x, places.star.z, 6], [places.bones.x, places.bones.z, 11]];
