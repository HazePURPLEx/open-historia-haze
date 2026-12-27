import { coloniesOf, doesOf, stageOf, STAGES } from "../../src/runtime/space/age/colony.js";
import { fleetsOf } from "../../src/runtime/space/age/fleets.js";
import { fortuneOf, withMoneyOut } from "../../src/runtime/character.js";
const ON = process.env.ECO !== "0", EARTH = process.env.EARTH !== "0", ONLY = process.env.ONLY || "", FAST = Number(process.env.FAST || 2), W = [1, 2, 10, 60, 400, 2500], PRICE = 1e6;
const GOODS = { food: "farm", fuel: "water", metal: "mine", machines: "works" }, BEST = { moon: "fuel", mars: "food", venus: "food", mercury: "machines", ceres: "metal", jupiter: "fuel", saturn: "fuel", "p:nova:1": "food", "p:tau-ceti:1": "metal" };
const NEED = { town: { food: 60, fuel: 30, metal: 10, machines: 30 }, city: { food: 1200, fuel: 600, metal: 600, machines: 1200 }, world: { food: 24000, fuel: 12000, metal: 12000, machines: 24000 }, homeworld: { food: 4e5, fuel: 2e5, metal: 2e5, machines: 4e5 } };
globalThis.GROWS = {}; const been = {}, paidFor = {}; let spent = 0, now = null, waited = 0; const log = [];
const add = (a, b, k = 1) => { for (const key of Object.keys(b)) a[key] = (a[key] || 0) + b[key] * k; return a; };
export const eco = (world, me, at, months) => {
  const all = coloniesOf(world, at), made = { food: 0, fuel: 0, metal: 0, machines: 0 };
  for (const one of all) { const n = STAGES.indexOf(stageOf(one.people)); been[one.id] ??= { place: one.place, on: {} }; been[one.id].on[STAGES[n].key] ??= at.slice(0, 7); if (paidFor[one.id] && n >= paidFor[one.id]) { delete paidFor[one.id]; delete globalThis.GROWS[one.id]; } if (now?.id === one.id && n >= now.n) now = null;
    for (const [good, what] of Object.entries(GOODS)) made[good] += doesOf(one, what, at) * W[n] * (BEST[one.place] === good ? 3 : 1); }
  if (ON) {
    if (!now) { const free = all.filter((one) => !paidFor[one.id] && NEED[STAGES[STAGES.indexOf(stageOf(one.people)) + 1]?.key] && (!ONLY || one.place === ONLY)).sort((a, b) => a.people - b.people)[0]; if (free) { const n = STAGES.indexOf(stageOf(free.people)) + 1; now = { id: free.id, place: free.place, n, key: STAGES[n].key, had: {}, from: at, bought: 0, cost: 0 }; } }
    if (now) {
      const need = NEED[now.key]; add(now.had, made, months);
      const short = Object.entries(need).reduce((sum, [good, many]) => sum + Math.max(0, many - (now.had[good] || 0)), 0), cost = short * PRICE * (1 + short / 1000);
      if (!short || (EARTH && cost <= (fortuneOf(world, me) || 0) * 0.2)) {
        if (cost) { world = withMoneyOut(world, me, { amount: cost, text: "Goods from the Earth", date: at }).world; spent += cost; }
        log.push(`${now.place} ${now.key} ${now.from.slice(0, 7)}>${at.slice(0, 7)} earth ${Math.round(100 * short / Object.values(need).reduce((a, b) => a + b))}% £${(cost / 1e9).toFixed(1)}bn`);
        paidFor[now.id] = now.n; globalThis.GROWS[now.id] = FAST; now = null;
      }
    }
  }
  if (/^20(25|30|35|40|50)-01-01$/.test(at)) log.push(`${at.slice(0, 4)}: a month ${Object.entries(made).map(([k, v]) => `${k} ${Math.round(v)}`).join(", ")}; freighters ${fleetsOf(world).reduce((s, f) => s + (f.ships.freighter || 0), 0)}`);
  return world;
};
process.on("exit", () => { console.error(log.join("\n")); for (const one of Object.values(been)) console.error("STAGE", one.place, JSON.stringify(one.on)); console.error("spent on Earth", (spent / 1e9).toFixed(1), "bn"); });
