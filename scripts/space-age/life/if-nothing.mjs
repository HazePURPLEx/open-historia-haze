// What becomes of the thirty young peoples if he does nothing at all, in twenty different games.
//   node scripts/space-age/life/if-nothing.mjs
// Where the great powers live is from THE-RACES.md (28 December 2026); the hive and the machines hold each other, so nobody is eaten here. Only for sizing.
import { REGIONS } from "../../../src/runtime/space/age/galaxyShape.js";
import { diceFor } from "./life.js";
import { beginsAs, dealtWith, peoplesOf, settled, stepOf } from "./peoples.js";

export const REACH = Object.freeze({
  hurn: { near: 9100, from: 1, to: 3, one: 40 }, // from cities to first flight, within two regions of one of theirs: one year in forty they are made to swear
  liss: { near: 13600, from: 3, to: 4, one: 15 }, // from first flight on, within three regions: one year in fifteen they are asked to the table
  ordin: { near: 4600 },                          // beside a region of the machines: kept as they are, for good
});
const by = (names) => names.map((name) => REGIONS.find((one) => one.name === name)), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), near = (a, sites) => Math.min(...sites.map((one) => far(a, one)));
const round = (names, many, shut) => { const seeds = by(names); return REGIONS.filter((one) => !shut.has(one.n)).sort((a, b) => near(a, seeds) - near(b, seeds)).slice(0, many); };
const THRUM = by(["The Core 2", "The Core 4", "The Core 6", "The Core 11"]), ORDIN = by(["The Core 8", "The Core 9", "The Core 13", "The Core 14", "The Core 16", "The Core 18", "Scutum-Centaurus Arm 1", "Scutum-Centaurus Arm 2"]), OURANTH = by(["The Rim 66", "The Rim 67", "The Rim 87", "Sagittarius Arm 46", "Sagittarius Arm 49"]);
const first = new Set([...THRUM, ...ORDIN, ...OURANTH].map(({ n }) => n)), HURN = round(["Scutum-Centaurus Arm 9", "Scutum-Centaurus Arm 10"], 14, first), LISS = round(["Perseus Arm 29", "Perseus Arm 36", "Perseus Arm 39"], 10, new Set([...first, ...HURN.map(({ n }) => n)]));
export const TAKEN = [...THRUM, ...ORDIN, ...OURANTH, ...HURN, ...LISS].map(({ n }) => n);
for (const year of [2050, 2100, 2150, 2216]) {
  const sum = { "reached the stars": 0, "climbed a step or more": 0, "set back": 0, "swear to the Hurn": 0, "sit with the Liss": 0, "kept still by the Ordin": 0, "on their own": 0 };
  for (let game = 0; game < 20; game += 1) for (const people of peoplesOf(game, TAKEN)) {
    const at = REGIONS[people.region - 1]; let state = beginsAs(people), back = false; if (near(at, ORDIN) < REACH.ordin.near) state = dealtWith(state, { under: "ordin" });
    for (let y = 2017; y <= year; y += 1) {
      state = settled(people, state, (y - 2016) * 365, ({ what }) => { if (what === "set back") back = true; }); const dice = diceFor(`${people.world}/powers/${game}/${y}`), step = stepOf(state.points);
      for (const [key, sites] of [["hurn", HURN], ["liss", LISS]]) if (state.under === "none" && near(at, sites) < REACH[key].near && step >= REACH[key].from && step <= REACH[key].to && dice.roll() * REACH[key].one < 1) state = dealtWith(state, { under: key });
    }
    const step = stepOf(state.points); if (step >= 4) sum["reached the stars"] += 1; if (step > people.begins) sum["climbed a step or more"] += 1; if (back) sum["set back"] += 1;
    sum[{ none: "on their own", hurn: "swear to the Hurn", liss: "sit with the Liss", ordin: "kept still by the Ordin" }[state.under]] += 1;
  }
  console.log(`${year}: ${Object.entries(sum).map(([key, many]) => `${key} ${(many / 20).toFixed(1)}`).join(", ")}`);
}
