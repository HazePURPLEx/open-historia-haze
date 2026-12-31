/*! Open Historia — made worlds: the Liss' prison, in the sea under their city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It hangs a hundred metres down under the capital: a ring of cells round one lit shaft, seven storeys of them, with the deep behind their glass. One lift goes up to the docks. In the north, behind two bulkheads, are the rooms with the pumps and the
// water gate where the supply ships come in, and from there a covered way leads over the drop to the lift. Where everything lies: prisonPlan.js. Metres round the shaft, x east, z south, his storey at 0.
import { FROM } from "../kitPrison.js";
import { at, CELLS, GATE, HIS, ISLE, OVER, SERVICE, SOUTH, STEP, STORE, STOREY, UNDER, WALK, WAY } from "../prisonPlan.js";
import liss from "./liss.js";

const marks = [], lights = [], places = [], TURN = Math.PI * 2, put = (shape, [x, z], turn = 0, y = 0, size = 1) => { marks.push({ shape, at: [x, z], y, turn, wide: size, tall: size }); }, light = ([x, z], y, colour, strong, long = 0) => { lights.push([x, y, z, colour, strong, long]); };
// The ring: his storey, then the others over and under it, three bays at a time.
for (const [k, a] of CELLS.entries()) { const his = Math.abs(a - HIS) < 0.01, gate = Math.abs(a - SOUTH) < 0.01; put(his ? "gaolhis" : gate ? "gaolgate" : `gaolcell${[0, 2, 1, 0, 0, 2, 0][k % 7]}`, at(a, FROM), a); light(at(a, WALK.front - 1.2), 4.4, "#ffe0b0", 1.5); light(at(a, WALK.rail + 0.6), 3.2, "#9fe4e0", 0.5); if (his) { light(at(a, 44.6), 3.6, "#ffe6c4", 1.6); light(at(a, 46.6), 2.4, "#58c4d0", 1.6); } }
for (let s = -UNDER; s <= OVER; s += 1) if (s) for (let k = 0; k < 9; k += 1) put(`gaoltier${(((k * 2 + s * 5) % 3) + 3) % 3}`, at((60 + k * 30) * (Math.PI / 180), FROM), (60 + k * 30) * (Math.PI / 180), s * STOREY);
for (let s = -UNDER; s <= OVER; s += 1) if (s) for (const [k, side] of [-1, 1].entries()) put(`gaolend${k}`, at(side * SERVICE.half, FROM), side * SERVICE.half, s * STOREY);
put("gaolribs", at(HIS, FROM), HIS);
// The middle.
for (const one of ["gaolshaft", "gaolisle", "gaolbridge", "gaolway", "gaolback", "gaolroof", "gaolpool", "gaolrooms"]) put(one, [0, 0]); put("gaolstore", at(STORE.a, 13.4), STORE.a + Math.PI);
for (let k = 0; k < 10; k += 1) light(at((k / 10) * TURN, 6.6), 3.6, "#fff0d8", 1.7); light(at(-0.5, 11), 4.0, "#ffe2b4", 2.0); light(at(0.5, 11), 4.0, "#ffe2b4", 2.0); light(at(STORE.a, 12.0), 3.0, "#ffdcaa", 1.8); for (let k = 0; k < 5; k += 1) light([0, -18 - k * 4], 2.6, "#ffcf96", 0.7); light([0, 26], 3, "#cfeee8", 1.0, 12);
// Behind the bulkheads: pumps, chests, few lamps.
const DEG = Math.PI / 180; put("gaolbulk1", at(-SERVICE.half, FROM), -SERVICE.half); put("gaolbulk0", at(SERVICE.half, FROM), SERVICE.half);
export const PUMPS = [[-33, 39.2], [-22, 47.4], [-13, 39.0], [12, 39.4], [37, 40.0]].map(([a, r]) => [a * DEG, r]), CHESTS = [[-38.5, 47.6, 0, 0.2], [-27.5, 43.6, 1, 0.1], [-17.5, 43.0, 0, 1.5], [-7.5, 46.8, 1, 0.3], [-5.2, 41.6, 0, 1.4], [6.5, 44.6, 1, 0.5], [9, 48.2, 0, -0.2], [35, 47.6, 1, 0.2], [40, 45.4, 0, 0.8]].map(([a, r, lot, turn]) => [a * DEG, r, lot, turn]);
for (const [a, r] of PUMPS) { put("gaolpump", at(a, r), a + (r < 43 ? 0 : Math.PI)); light(at(a, r + (r < 43 ? 2 : -2)), 1.6, "#3fd0ca", 0.8); } for (const [a, r, lot, turn] of CHESTS) put(`gaolchest${lot}`, at(a, r), a + turn); for (const a of [-39, -28, -17, -6, 6, 17, 28, 39]) light(at(a * DEG, a % 4 ? 38.6 : 47.2), 4.6, "#ffb565", a % 3 ? 1.3 : 0.7); light(at(GATE.a, 47), 1.4, "#43d8d0", 2.2);

// ---- Where one can walk, for him and for those who keep it.
/* (In short pieces: what is paved is reckoned from straight ones, up to 40 metres long.) */ const bows = (from, to, r, many, wide) => Array.from({ length: many }, (_, k) => ({ wide, paved: true, along: [0, 0.5, 1].map((t) => { const [x, z] = at(from + ((to - from) * (k + t)) / many, r); return [x, 0, z]; }) })), ways = [...bows(CELLS[0] - STEP / 2 + 0.01, CELLS.at(-1) + STEP / 2 - 0.01, (WALK.front + WALK.rail) / 2 + 0.1, 30, WALK.front - WALK.rail - 0.3), ...bows(-SERVICE.half, SERVICE.half, (SERVICE.from + SERVICE.to) / 2, 10, SERVICE.to - SERVICE.from + 1), { wide: 2 * WAY.half + 0.8, paved: true, along: [[0, 0, -14], [0, 0, -25], [0, 0, -37]] }, { wide: 5.2, paved: true, along: [[0, 0, 15], [0, 0, 25], [0, 0, 36]] }];
const floors = [{ name: "the island", at: [0, 0], r: ISLE.r + 0.2, shape: "none" }, { name: "his cell", at: at(HIS, 44.2), r: 4.8, shape: "none" }];
const DEEP = `vec3 hangs(vec3 c,vec3 w){float up=max(w.y,0.),a=atan(w.x,-w.z);vec2 g=vec2(a*1.3+w.y*.35,.2);float r=texture2D(grain,g*vec2(.55,1.)+seconds*.0011).r*.6+texture2D(grain,g*vec2(1.7,1.)-seconds*.0017).g*.4;c+=vec3(.05,.34,.38)*smoothstep(.46,.78,r)*smoothstep(-.15,.75,w.y)*.55;c*=.80+.35*texture2D(grain,vec2(a*.4,w.y*.5)+seconds*.0004).b;return c;}`;
export default {
  ...liss, name: "The prison under the sea", seed: 733, base: -58, kit: "prison", towns: undefined, sea: undefined, says: undefined, wears: undefined, art: undefined, trails: undefined, finds: undefined, folk: "street",
  sky: { top: "#1f8a9a", rim: "#0a3a49", warm: "#000000", far: 190, deep: 1e5, fall: 1.7, light: { colour: "#8fdce0", strong: 1.4, dim: 0.35, from: [70, 200] }, suns: [{ from: [80, 200], colour: "#000000", wide: 0.0001 }], shade: ["#5f9aa6", "#1b3138", 0.42], clouds: null, hangs: DEEP, wind: 0.1, lamps: 0, glow: [1.15, 1.05, 0.92], film: { bright: 1.0, shine: 0.17 } },
  land: [{ shape: "rolling", high: 9, wide: 90, turns: 3 }], ground: [{ colours: ["#12333c", "#1f4a52"], wide: 30 }], grows: [], weather: { kind: "spores", many: 420, colour: "#7fc8cc", wind: [40, 0.10] }, lights: { all: lights, over: [-56, -56, 56, 56], byDay: true }, start: { x: at(HIS, 43.4)[0], z: at(HIS, 43.4)[1], turn: HIS + Math.PI },
  city: { foot: 0, reach: 60, far: 900, every: 400, least: 1e9, districts: [{ name: "The prison", at: [0, 0], wide: 60, high: 1, shapes: [["gaolchest0", 1]] }], marks, floors, ways, lanes: [], places, gaps: [], near: { x: 0, z: 0, r: 70 } },
};
