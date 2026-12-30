/*! Open Historia — who walks about at his space port on the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Travellers before the hall and between their cars, and those who work there round the ships, all in the same clothes. They walk as people do in a real town (streets/strollers.js), only near him.
// Nobody of them is in the save and nothing is remembered of them.
import { Group } from "three";
import { createCast } from "../people/castOf.js";
import { createStrollers } from "../streets/strollers.js";
import { netOf } from "../streets/ways.js";
import { BUS, COURT, GATE, HOUSE, MAIN, PAD, TALL } from "./launchPlan.js";
import { BERTHS, HALL, ROAD } from "./plan.js";

const X = HALL.x, Z = HALL.z, V = BERTHS[0][1], NEAR = 110, LOW = 45, STEP = 4, SIDE = 2, DOOR = X + 5.2;
/** The ways they take, each [how far to either side of it they walk, [x, z], …]; where two meet, they turn off. `ships`: how many lie there. */
export const walksOf = (ships) => ({
  hall: [[1.4, [X - 118, Z + 78], [DOOR, Z + 78], [X + 118, Z + 78]], [1.2, [DOOR, Z + 57], [DOOR, Z + 78], [DOOR, Z + 104]], [1.4, [X - 150, Z + 104], [DOOR, Z + 104], [X + 150, Z + 104]], [1.6, [X - 150, Z + 104], [X - 158, Z + 129]], [1.6, [X + 150, Z + 104], [X + 158, Z + 129]], [2.2, [X - 158, Z + 129], [X + 158, Z + 129]]],
  field: BERTHS.slice(0, Math.max(1, ships)).flatMap(([x]) => [[1.1, [x - 128, V + 57], [x - 60, V + 57], [x + 128, V + 57]], [1.1, [x - 60, V + 57], [x - 60, ROAD + 22]], [1.1, [x - 100, ROAD + 22], [x - 60, ROAD + 22], [x + 100, ROAD + 22]]]),
});
/** The same at his launch site: between the control house and its cars, before the hall, and at the foot of the pad. */
const FRONT = HOUSE.z + 40, SHOPS = TALL.z + 84, SIDE_ = PAD.z + 78;
export const LAUNCH_WALKS = Object.freeze({
  hall: [[1.6, [HOUSE.x - 46, FRONT], [HOUSE.x + 46, FRONT]], [1.6, [HOUSE.x - 46, FRONT], [HOUSE.x - 46, COURT.z], [GATE + 9, COURT.z - 6]], [1.8, [HOUSE.x - 46, COURT.z], [HOUSE.x + 46, COURT.z], [HOUSE.x + 46, FRONT]]],
  shops: [[1.4, [TALL.x - 46, SHOPS], [BUS.x + 40, SHOPS]], [1.4, [BUS.x + 40, SHOPS], [BUS.x + 40, PAD.z + 20], [BUS.x + 80, PAD.z + 20]]],
  pad: [[1.6, [PAD.x - 60, SIDE_], [PAD.x + 30, SIDE_]], [1.6, [PAD.x - 60, SIDE_], [PAD.x - 60, MAIN - 9], [PAD.x + 30, MAIN - 9], [PAD.x + 30, SIDE_]]],
});
/** The net of them, as streets/ways.js has one. `floor(x, z)`: how high one stands there. */
export const netAt = (walks, floor) => netOf(walks.map(([side, ...line]) => { const points = []; line.forEach(([x, z], n) => { if (!n) return; const [a, b] = line[n - 1], many = Math.ceil(Math.hypot(x - a, z - b) / STEP); for (let k = n > 1 ? 1 : 0; k <= many; k += 1) { const px = a + ((x - a) * k) / many, pz = b + ((z - b) * k) / many; points.push(px, pz, floor(px, pz)); } }); return { half: side - SIDE, one: false, big: false, points }; }));

const WORK = { him: { top: "hoodie", bottom: "trousers", shoes: "boots", hat: "cap", gloves: "leather" }, her: { top: "hoodie", bottom: "trousers", onepiece: "none", shoes: "boots", hat: "cap", gloves: "leather" } }, DYED = { top: "mustard", bottom: "charcoal", shoes: "black", hat: "charcoal", gloves: "black" };
/** What they have on: the port's own clothes for those who work there, and in the cold everybody is dressed for it. */
export const dressedFor = (who, { shape, look }, works, cold) => {
  const { over: _, ...wear } = look.wear, own = works ? { ...wear, ...WORK[who], ...(cold ? { hat: "beanie", scarf: "wound" } : {}) } : cold ? { ...look.wear, ...(wear.onepiece && wear.onepiece !== "none" ? { onepiece: "none", top: "jumper" } : {}), bottom: who === "her" ? "trousers" : "jeans", over: "coat", shoes: "boots", scarf: "wound", gloves: "knitted" } : look.wear;
  return { shape, look: { ...look, wear: own, colours: { ...look.colours, ...(works ? DYED : {}) } } };
};
/** `base`: where the scene maker's files are; `stands`: stands.js; `ships`: how many lie there, `launch`: it is his launch site, `kind`: plan.js builtOf; `out(x, z, y)`: where a spot of the port is in the picture; `ready(group)`: settles once all of them can be drawn without a stop (zoom/madeReady.js joinsReady), and nobody of them is seen before. */
export const createPortPeople = ({ base, stands, ships, kind, out, launch = false, ready = null }) => {
  const group = new Group(), cold = kind === "cold", walks = launch ? LAUNCH_WALKS : walksOf(ships), floor = (x, z) => (launch ? 0.03 : stands.floor(x, z, () => 0) - 0.09), off = (x, z) => { const to = stands.solid.clear(x, z, 0.5, 0.1); return to.x === x && to.z === z ? 9 : 0; }, here = (x, z, y) => out(x, z, y), cast = createCast(base); let late = 0, seen = !ready, asked = false;
  const crews = (launch ? [["hall", 5, false], ["shops", 4, true], ["pad", 3, true]] : [["hall", ships ? 8 : 4, false], ["field", ships ? 5 : 2, true]]).map(([key, many, works]) => { const all = createStrollers({ scene: group, base, many, cast, named: `Port ${key}`, dress: (who, its) => dressedFor(who, its, works, cold) }); all.over(netAt(walks[key], floor), off); const lines = walks[key].flatMap(([, ...line]) => line), at = [0, 1].map((k) => [Math.min(...lines.map((p) => p[k])), Math.max(...lines.map((p) => p[k]))]); return { all, at }; });
  const come = () => { const there = crews.map(({ all }) => all.come()).every(Boolean); if (there && !asked && ready) { asked = true; ready(group).then(() => { seen = true; }); } return there && seen; };
  return {
    group, crews: crews.map(({ all }) => all),
    /** He looks from x, z of the port, so many metres over the ground; `foot`: he stands there. Gives whether what throws a shadow has moved. */
    step(dt, x, z, over, foot) {
      come(); let any = false; for (const { all, at: [[x0, x1], [z0, z1]] } of crews) { if (!seen || over > LOW || Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) > NEAR) { all.hide(); continue; } all.show(); all.step(dt, [x, z], foot, here); any ||= all.many > 0; }
      late += dt; if (!any || late < 0.05) return false; late = 0; return true;
    },
    /** They are fetched and dressed now, before he sees any of this. Gives whether all of them are there and can be drawn. */ come,
    clear(x, z, r) { for (const { all } of crews) [x, z] = all.clear(x, z, r); return { x, z }; },
    dispose() { for (const { all } of crews) all.dispose(); cast.dispose(); group.removeFromParent(); },
  };
};
