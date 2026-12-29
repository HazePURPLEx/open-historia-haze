/*! Open Historia — who walks about at his space port on the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Travellers before the hall and between their cars, and those who work there round the ships, all in the same clothes. They walk as people do in a real town (streets/strollers.js), only near him.
// Nobody of them is in the save and nothing is remembered of them.
import { Group } from "three";
import { loadPeople } from "../../../SceneMaker/js/people/people.js";
import { createStrollers } from "../streets/strollers.js";
import { netOf } from "../streets/ways.js";
import { BERTHS, HALL, ROAD } from "./plan.js";

const X = HALL.x, Z = HALL.z, V = BERTHS[0][1], NEAR = 110, LOW = 45, STEP = 4, SIDE = 2, DOOR = X + 5.2;
/** The ways they take, each [how far to either side of it they walk, [x, z], …]; where two meet, they turn off. `ships`: how many lie there. */
export const walksOf = (ships) => ({
  hall: [[1.4, [X - 118, Z + 78], [DOOR, Z + 78], [X + 118, Z + 78]], [1.2, [DOOR, Z + 57], [DOOR, Z + 78], [DOOR, Z + 104]], [1.4, [X - 150, Z + 104], [DOOR, Z + 104], [X + 150, Z + 104]], [1.6, [X - 150, Z + 104], [X - 158, Z + 129]], [1.6, [X + 150, Z + 104], [X + 158, Z + 129]], [2.2, [X - 158, Z + 129], [X + 158, Z + 129]]],
  field: BERTHS.slice(0, Math.max(1, ships)).flatMap(([x]) => [[1.1, [x - 128, V + 57], [x - 60, V + 57], [x + 128, V + 57]], [1.1, [x - 60, V + 57], [x - 60, ROAD + 22]], [1.1, [x - 100, ROAD + 22], [x - 60, ROAD + 22], [x + 100, ROAD + 22]]]),
});
/** The net of them, as streets/ways.js has one. `floor(x, z)`: how high one stands there. */
export const netAt = (walks, floor) => netOf(walks.map(([side, ...line]) => { const points = []; line.forEach(([x, z], n) => { if (!n) return; const [a, b] = line[n - 1], many = Math.ceil(Math.hypot(x - a, z - b) / STEP); for (let k = n > 1 ? 1 : 0; k <= many; k += 1) { const px = a + ((x - a) * k) / many, pz = b + ((z - b) * k) / many; points.push(px, pz, floor(px, pz)); } }); return { half: side - SIDE, one: false, big: false, points }; }));

const WORK = { him: { top: "hoodie", bottom: "trousers", shoes: "boots", hat: "cap", gloves: "leather" }, her: { top: "hoodie", bottom: "trousers", onepiece: "none", shoes: "boots", hat: "cap", gloves: "leather" } }, DYED = { top: "mustard", bottom: "charcoal", shoes: "black", hat: "charcoal", gloves: "black" };
/** What they have on: the port's own clothes for those who work there, and in the cold everybody is dressed for it. */
export const dressedFor = (who, { shape, look }, works, cold) => {
  const { over: _, ...wear } = look.wear, own = works ? { ...wear, ...WORK[who], ...(cold ? { hat: "beanie", scarf: "wound" } : {}) } : cold ? { ...look.wear, ...(wear.onepiece && wear.onepiece !== "none" ? { onepiece: "none", top: "jumper" } : {}), bottom: who === "her" ? "trousers" : "jeans", over: "coat", shoes: "boots", scarf: "wound", gloves: "knitted" } : look.wear;
  return { shape, look: { ...look, wear: own, colours: { ...look.colours, ...(works ? DYED : {}) } } };
};
/** `base`: where the scene maker's files are; `stands`: stands.js; `ships`: how many lie there, `kind`: plan.js builtOf; `out(x, z, y)`: where a spot of the port is in the picture. */
export const createPortPeople = ({ base, stands, ships, kind, out }) => {
  const group = new Group(), cold = kind === "cold", walks = walksOf(ships), floor = (x, z) => stands.floor(x, z, () => 0) - 0.09, off = (x, z) => { const to = stands.solid.clear(x, z, 0.5, 0.1); return to.x === x && to.z === z ? 9 : 0; }, here = (x, z, y) => out(x, z, y); let from = null, late = 0;
  const load = () => (from ??= loadPeople({ base, light: false }));
  const crews = [["hall", ships ? 8 : 4, false], ["field", ships ? 5 : 2, true]].map(([key, many, works]) => { const all = createStrollers({ scene: group, base, many, load, named: `Port ${key}`, dress: (who, its) => dressedFor(who, its, works, cold) }); all.over(netAt(walks[key], floor), off); const lines = walks[key].flatMap(([, ...line]) => line), at = [0, 1].map((k) => [Math.min(...lines.map((p) => p[k])), Math.max(...lines.map((p) => p[k]))]); return { all, at }; });
  return {
    group, crews: crews.map(({ all }) => all),
    /** He looks from x, z of the port, so many metres over the ground; `foot`: he stands there. Gives whether what throws a shadow has moved. */
    step(dt, x, z, over, foot) {
      let any = false; for (const { all, at: [[x0, x1], [z0, z1]] } of crews) { if (over > LOW || Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) > NEAR) { all.hide(); continue; } all.show(); all.step(dt, [x, z], foot, here); any ||= all.many > 0; }
      late += dt; if (!any || late < 0.05) return false; late = 0; return true;
    },
    clear(x, z, r) { for (const { all } of crews) [x, z] = all.clear(x, z, r); return { x, z }; },
    dispose() { for (const { all } of crews) all.dispose(); group.removeFromParent(); },
  };
};
