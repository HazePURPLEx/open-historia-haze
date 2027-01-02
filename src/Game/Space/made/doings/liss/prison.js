/*! Open Historia — made worlds: the Liss' prison under the sea, with what there is to do in it and who keeps it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The place itself: worlds/liss-prison.js; what guards do and see: prison/keep.js. He gets out by the hatch at the western end of the walk, through the rooms with the pumps, over the covered way and up in the lift.
import { at, CELLS, HATCH, HIS, ISLE, OVER, SERVICE, SOUTH, STORE, STOREY, WALK, WAY } from "../../prisonPlan.js";
import say from "../../worlds/liss-prison.js";

const DEG = Math.PI / 180, T = Math.PI, beside = (by) => at(HATCH.a + by / HATCH.r, HATCH.r), RING = 37.4, on = (deg, r) => at(deg * DEG, r);
// A round of the watch: [x, z, seconds, where he looks]. (Where he looks: 0 to the north, a quarter turn to the east.)
const stop = (deg, r, long = 0, looks = null) => [...on(deg, r), long, looks === null ? null : looks * DEG];
const WEST = [38.75, -43.6], EAST = [38.75, 43.6], [doorIn, doorBack] = [on(WEST[1], WEST[0]), on(EAST[1], EAST[0])], doorOut = on(-46.6, WEST[0]);
/** From the great door along the walk to the gate, before everybody's eyes. */
const AWAY = [doorOut, on(-54, 37.6), ...Array.from({ length: 12 }, (_, k) => on(-64 - k * 10, 38.2)), on(-178, 36.6)];
const ROUNDS = [
  // Among the pumps, from the hatch to the mouth of the covered way.
  { way: [stop(-39, 42.6, 4, -45), stop(-33, 43.4), stop(-24, 40.6, 3, -80), stop(-15.5, 47.2, 4, 90), stop(-8, 43.6), stop(-1, 40.2, 4, 180)], from: doorBack, to: doorIn, out: AWAY },
  // Over the covered way and back.
  { way: [[0, -40.5, 4, 0], [0, -34, 0, null], [0, -26, 2, 90 * DEG], [0, -18.5, 0, null], [0, -13, 5, T]], from: doorBack, to: doorIn, out: AWAY },
  // On the island, between the store and the lift.
  { way: [stop(-52, 9.6, 5, -10), stop(-26, 9.8), stop(0, 9.4, 5, 0), stop(28, 9.8), stop(56, 9.6, 4, 20)], from: on(0, 6.0), to: on(0, 6.0), out: null },
];
const patrol = Array.from({ length: 13 }, (_, k) => stop(-60 - k * 20, 36.4, k % 4 === 2 ? 5 : 0, -60 - k * 20 + 180)), POINTS = [], WAYS = [], point = ([x, z], r = 0) => { POINTS.push([x, 0, z, r]); return POINTS.length - 1; }, chain = (list, wide) => { let last = null; for (const p of list) { const n = typeof p === "number" ? p : point(p); if (last !== null) WAYS.push([last, n, wide]); last = n; } return last; };
// Where they can go: round the walk; through the rooms, past pumps and chests; over the covered way; and round the island.
chain([on(-46.2, RING), ...Array.from({ length: 27 }, (_, k) => on(-50 - k * 10, RING))], 5.4);
{ const mouth = point(on(0, 41.6)), isle = point(on(0, 9.6), 3); chain([on(-43.4, 37.4), on(-43.2, 40.4), on(-38, 42.6), on(-31.5, 43.6), on(-26, 40.6), on(-19, 39.6), on(-13, 44.4), on(-7.5, 43.6), on(-3.2, 44.2), mouth, on(6, 41.2), on(12, 44.2), on(19, 43.4), on(27, 42.6), on(33, 44.4), on(39, 43.4), on(43.2, 40.4), on(43.4, 37.4)], 3.2); chain([on(-13, 44.4), on(-15.5, 48)], 2.2); chain([mouth, [0, -34], [0, -26], [0, -18], isle], 2 * WAY.half - 0.5); chain([isle, point(on(0, 6.6), 5), on(0, 5.4)], 3); chain([on(-62, 9.6), on(-42, 9.6), on(-22, 9.6), isle, on(22, 9.6), on(42, 9.6), on(62, 9.6)], 6.4); }
export const PLACE = Object.freeze({ points: POINTS, ways: WAYS });

const [cx, cz] = at(HIS - 0.55 / 44.9, 44.9), bed = at(HIS - 1.95 / 45, 45);
export default {
  say, start: { x: at(HIS, 43.2)[0], z: at(HIS, 43.2)[1], turn: HIS, up: 0.02 }, door: at(HIS, 43.2), box: [-56, 56, -56, 56], part: [-56, 56, -56, 56],
  keep: {
    people: "liss", out: "capital", /** Where he comes out in the city: behind the space port. */ docks: { x: -8, z: 96, turn: 0, up: 0.02 }, most: 24,
    /** What the hull closes in, for whoever flies there (powers/onFoot.js). */ hull: (x, y, z) => y < (OVER + 1) * STOREY - 2.5 && Math.hypot(x, z) < (Math.abs(Math.atan2(x, -z)) < SERVICE.half ? SERVICE.to : WALK.back) - 0.5,
    shut: (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(x, -z); return r < ISLE.r + 0.4 || (Math.abs(a) < SERVICE.half && r > WALK.rail - 0.4) || (Math.abs(x) < WAY.half + 0.3 && z < 0 && r < WALK.rail); },
    rounds: ROUNDS, walk: [{ way: [stop(-184.5, 36.2, 1e9, 180)], who: "sea-liss-city-guard" }, { way: [stop(-175.5, 36.2, 1e9, 180)] }, { way: patrol, from: 3 }, { way: patrol, from: 10 }],
  },
  doings: [
    { id: "cell", kind: "cell", name: "Your cell", at: [cx, cz], turn: Math.atan2(bed[0] - cx, -(bed[1] - cz)), reach: 1.7, says: "A bed in a shell, a table, and a window on the deep." },
    { id: "hatch", kind: "hatch", name: "The low hatch", at: beside(-1.15), spots: [[...beside(-1.15), HATCH.a + T / 2], [...beside(1.15), HATCH.a - T / 2]], reach: 1.5, says: "At the western end of the walk, beside the great door. Whoever mends the pumps goes in there." },
    { id: "store", kind: "store", name: "The store", at: at(STORE.a, 10.7), turn: STORE.a, reach: 1.9, says: "They keep here what they took from their prisoners." },
    { id: "lift", kind: "lift", name: "The lift", at: at(0, 5.9), turn: T, reach: 1.9, says: "It is the only way up. It ends at the docks of the city." },
    { id: "gate", kind: "sight", name: "The gate of light", at: at(SOUTH, 36), says: "The bridge to the island begins behind it. It opens for guards only." },
  ],
  houses: CELLS.map((a) => [...at(a, (WALK.front + WALK.back) / 2), 6.6, 5.6, a]), pools: [],
};
/** Its guards, for cityWalk.js `crowd`: all of them are of the city's guard. `file`: the people's pack; `residents(made)`: the game's own whole models for whoever is close, or null. */
export const prisonCrowd = ({ file, residents = null, whole = 4, most = 60 }) => async ({ made, clear, hour, tell }) => {
  const [{ createCrowd }, { default: people }, { armoured }] = await Promise.all([import("../../crowd/crowd.js"), import("../../crowd/peoples/liss.js"), import("../../crowd/peoples/lissGuard.js")]), guards = { ...people, pack: "crowd-liss-guard.bin", pairs: 0, once: undefined, who: () => 1, body: ({ name, nth, drawn }) => (name === people.guard ? { kind: "found", body: name, drawn, name: "A guard", age: 40, lit: 1 } : { kind: "liss", nth, drawn, name: `Guard ${nth}`, age: 32, lit: 1 }), dressed: async (row) => (row.kind === "found" ? null : armoured(row)) }, [pack, folk] = await Promise.all([file(guards.pack), residents ? residents(made, guards.dressed) : null]);
  const open = (x, z, r) => { const to = clear(x, z, r, 0); return Math.hypot(to.x - x, to.z - z) < 1e-3; };
  return createCrowd({ made, place: { ...PLACE, open }, people: guards, file: pack, most, hour, whole: folk ? whole : 0, kept: 7, folk, tell });
};
