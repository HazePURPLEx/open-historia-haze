// Four lines: food, metal, fuel (shared along the routes) and energy (each colony its own). Needs are counted in districts of the colony's own size.
import { coloniesOf, doesOf, stageOf, STAGES } from "../../src/runtime/space/age/colony.js";
import { barsOf, giftsAt } from "../../src/runtime/space/age/green.js";
import { growthOf } from "../../src/runtime/space/age/colony.js";
import { knows } from "../../src/runtime/space/program.js";
import { starOf } from "../../src/runtime/space/age/stars.js";
import { fortuneOf, withMoneyOut } from "../../src/runtime/character.js";
import { diffGameDays } from "../../src/runtime/gameDates.js";
const ON = process.env.ECO !== "0", EARTH = process.env.EARTH !== "0", SMART = process.env.SMART !== "0", HALF = Number(process.env.HALF || 1e9), CAP = process.env.CAP !== "0", MORE = Number(process.env.MORE || 1.5);
const W = [1, 2, 10, 60, 400, 2500], R = 3, F = 1, P = 1 / 3;
const NEED = JSON.parse(process.env.NEED || "null") || { food: [1, 1, 2, 4, 7, 10], metal: [0.5, 1, 1.5, 3, 5, 7], fuel: [0.5, 0.5, 1, 2, 3, 4], energy: [1, 1, 2, 4, 6, 9] };
const FROM = { food: "farm", metal: "mine", fuel: "water", energy: "power" }, IS = { moon: [P, R, F], mars: [R, F, P], mercury: [P, R, F], ceres: [P, R, F], jupiter: [F, P, R], saturn: [F, P, R], "p:nova:1": [R, P, F], "p:tau-ceti:1": [P, R, F] }, SUN = { mercury: 3, moon: 1, mars: 0.5, ceres: 0.33, jupiter: 0.1, saturn: 0.05 };
const STAGE = { food: ["Living off the Land", "City Gardens", "World Factories"], metal: ["Orbital Works", "Star Metal", "Star Harvest"], fuel: ["Fusion Engine", "Antimatter Engine", "Warp Two"], energy: ["Fusion Engine", "Sun Swarm", "Star Harvest"] };
const KIDS = Number(process.env.KIDS || 3), BACK = Number(process.env.BACK || 1000), SEND = Number(process.env.SEND || 3), PEOPLE = process.env.PEOPLE !== "0", greened = {}; let fromEarth = 0;
globalThis.GROWS = {}; globalThis.WANT = {}; const been = {}, log = []; let spent = 0; const low = {};
const down = (since, at) => Math.max(1 / 3, 0.5 ** (diffGameDays(since, at) / 365 / HALF));
export const eco = (world, me, at, months) => {
  const all = coloniesOf(world, at), at3 = Object.fromEntries(Object.entries(STAGE).map(([line, names]) => [line, names.reduce((n, name) => (knows(world, name, at) ? n + 1 : n), 1)])), sum = { food: [0, 0], metal: [0, 0], fuel: [0, 0] }, own = new Map();
  for (const one of all) {
    const n = STAGES.indexOf(stageOf(one.people)), g = giftsAt(world, one.place, at).room > 1, was = IS[one.place], is = g ? [was[0] * 2, was[1] / 3, was[2]] : was; globalThis.GREEN ??= {}; globalThis.GREEN[one.id] = 1 + (KIDS - 1) * Math.min(...barsOf(world, one.place)) / 100; if (g) greened[one.place] ??= at.slice(0, 7); been[one.id] ??= { place: one.place, on: {} }; been[one.id].on[STAGES[n].key] ??= at.slice(0, 7);
    ["food", "metal", "fuel"].forEach((line, i) => { sum[line][0] += doesOf(one, FROM[line], at) * W[n] * is[i] * MORE ** (at3[line] - 1) * (line === "food" ? 1 : down(one.since, at)); sum[line][1] += NEED[line][n] * W[n]; });
    // (Every colony begins with enough of its own power for a camp.)
    const energy = (0.7 + doesOf(one, "power", at)) * Math.max(starOf(one.place) ? 1 : SUN[one.place] ?? 1, at3.energy > 1 ? MORE ** (at3.energy - 1) : 0); own.set(one.id, energy / NEED.energy[n]);
  }
  if (ON && all.length) {
    const ratio = Object.fromEntries(Object.entries(sum).map(([line, [made, need]]) => [line, made / need]));
    for (const line of ["food", "metal"]) if (EARTH && ratio[line] < 1) { const gap = (sum[line][1] - sum[line][0]) * months, cost = gap * 1e6 * (1 + gap / 1000) ** Number(process.env.STEEP || 1); if (cost < Math.max(0, fortuneOf(world, me) || 0) * 0.1) { world = withMoneyOut(world, me, { amount: cost, text: `${line} from the Earth`, date: at }).world; spent += cost; ratio[`bought${line}`] = true; } }
    for (const one of all) {
      const n = STAGES.indexOf(stageOf(one.people)), is = IS[one.place], next = STAGES[n + 1], most = CAP ? [2, 3, 4, 5][Math.min(at3.food, at3.energy) - 1] : 5, held = next && n + 1 > [1, 3, 4, 5][Math.min(at3.food, at3.energy) - 1] && CAP && one.people > next.people * 0.9;
      const has = Math.min(1, own.get(one.id), ratio.boughtfood ? 1 : ratio.food, ratio.boughtmetal ? 1 : 0.5 + ratio.metal / 2); globalThis.GROWS[one.id] = held ? 1e-9 : Math.max(1e-9, has);
      const y = at.slice(0, 4); if (has < 0.95) { low[y] ??= {}; const why = has === own.get(one.id) ? "energy" : ratio.food <= ratio.metal ? "food" : "metal"; low[y][why] = (low[y][why] || 0) + months; }
      if (SMART) { const lines = ["food", "metal", "fuel"].map((line, i) => [ratio[line] / is[i], line, is[i]]).filter(([, line, fit]) => ratio[line] < 1.15 && fit >= F).sort((a, b) => a[0] - b[0]); const want = own.get(one.id) < 1.05 ? "power" : lines[0] ? FROM[lines[0][1]] : ""; globalThis.WANT[one.id] = want && one.plots.some((plot) => plot.what === want && plot.on > at) ? "" : want; }
    }
  }
  if (ON && PEOPLE && all.length) {
    // People come from the Earth (one backer more every five years, ten at most) and from his own cities and worlds: the smallest places first.
    globalThis.PEOPLE = undefined; const years = diffGameDays("2018-01-01", at) / 365, backers = Math.max(0, Math.min(10, 1 + Math.floor(years / Number(process.env.EACH || 5)))), earth = backers * BACK;
    const asks = new Map(all.map((one) => [one.id, growthOf(world, one, at).come / 1000])), sends = new Map(all.map((one) => [one.id, one.people >= 5e4 ? one.people * SEND / 1000 : 0])), own = [...sends.values()].reduce((a, b) => a + b, 0);
    let left = earth + own; const got = {}; for (const one of [...all].sort((a, b) => a.people - b.people)) { const has = Math.min(left, asks.get(one.id)); got[one.id] = has; left -= has; }
    const used = earth + own - left, off = own ? Math.max(0, used - earth) / own : 0; fromEarth += Math.min(used, earth) * months; for (const one of all) got[one.id] -= off * sends.get(one.id); globalThis.PEOPLE = got;
  }
  if (/-01-01$/.test(at) && all.length && [2021, 2023, 2025, 2027, 2030, 2035, 2040, 2050, 2060, 2075, 2090, 2110].includes(Number(at.slice(0, 4)))) log.push(`${at.slice(0, 4)}: ${Object.entries(sum).map(([line, [made, need]]) => `${line} ${made.toFixed(0)}/${need.toFixed(0)}`).join(" ")} energy ${all.map((o) => own.get(o.id).toFixed(1)).join(",")} people ${all.reduce((a, o) => a + o.people, 0).toLocaleString()} stages ${Object.values(at3).join("")} fortune ${((fortuneOf(world, me) || 0) / 1e9).toFixed(1)}bn`);
  return world;
};
process.on("exit", () => { console.error(log.join("\n")); for (const one of Object.values(been)) console.error("STAGE", one.place, JSON.stringify(one.on)); console.error("GREEN", JSON.stringify(greened), "from Earth", Math.round(fromEarth).toLocaleString()); console.error(`Earth ${(spent / 1e9).toFixed(2)}bn; colony-months slowed: ${JSON.stringify(low)}`); });
