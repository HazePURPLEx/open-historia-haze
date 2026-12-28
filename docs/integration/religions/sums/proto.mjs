// The religion's month: the movement's sum (movements.js) at half its speed, and at most 60 in 100 of a place. Prints five years, keeps the map.
const R = "/home/user/open-historia-haze/src/runtime/";
const { provinceTable, tableProvince } = await import(R + "regions/provinces.js"), { figuresOf } = await import(R + "regions/figures.js"), { feelingOf } = await import(R + "countrySums.js");
import { writeFileSync } from "node:fs";
const GB = "United Kingdom", owners = Object.fromEntries(provinceTable().flatMap((o) => o.areas.map((a) => [a, o.from])));
const w = { regionOwnershipOverrides: owners, person: { home: GB }, politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], government: { approval: 38, stability: 79 } } } } };
const figs = figuresOf(w, GB, "2016-01-01"), all = provinceTable().filter((o) => o.from === GB && figs.at.get(o.id)?.people > 0), P = new Map(all.map((o) => [o.id, figs.at.get(o.id)])), total = [...P.values()].reduce((s, o) => s + o.people, 0);
const london = all.find((o) => /London/.test(o.name)); console.log(london.id, total, [...P.values()].map((o) => Math.round(o.happy)).join(","));
const GAINS = { small: 0.0002, medium: 0.001, large: 0.004, huge: 0.015 };
const run = (fame, act, speed, years = 5) => {
  let by = { [london.id]: 500 + 100 * fame }; const sum = () => Object.values(by).reduce((a, b) => a + b, 0), row = [sum()], f = 0.5 + fame / 100, reach = 0.5 + (fame / 100) * 1.5; let at1;
  for (let m = 0; m < years * 12; m++) {
    if (m % 12 === 0 && act) { const n = GAINS[act] * total * reach, now = sum(); by = Object.fromEntries(all.map((o) => [o.id, (by[o.id] || 0) + n * ((by[o.id] || 0) / now + P.get(o.id).people / total) / 2])); }
    const next = {}; for (const [id, n] of Object.entries(by)) { const p = P.get(id); next[id] = (next[id] || 0) + n * (1 + (speed * (0.12 + Math.max(0, 60 - (p.happy ?? 38)) / 100) * f) / (1 + n / p.people / 0.03)); if (n > 4000) { const near = tableProvince(id).near.filter((x) => P.has(x)); for (const x of near) next[x] = (next[x] || 0) + (n * 0.02) / near.length; } }
    by = Object.fromEntries(Object.entries(next).map(([id, n]) => [id, Math.min(n, P.get(id).people * 0.6)]));
    if (m % 12 === 11) row.push(sum());
  }
  return { row, by };
};
const show = (r) => r.map((n) => `${Math.round(n)} (${((100 * n) / total).toFixed(2)}%)`).join(" → ");
for (const [n, f, a] of [["fame0 nothing", 0, ""], ["fame20 nothing", 20, ""], ["fame20 medium/yr", 20, "medium"], ["fame60 large/yr", 60, "large"]]) console.log(n, "\n  half:", show(run(f, a, 0.5).row), "\n  third:", show(run(f, a, 0.33).row));
const pick = run(20, "medium", 0.5); writeFileSync("/tmp/rel/uk.json", JSON.stringify(Object.fromEntries(all.map((o) => [o.id, (100 * (pick.by[o.id] || 0)) / P.get(o.id).people]))));
const y2 = run(20, "medium", 0.5, 2); writeFileSync("/tmp/rel/uk2.json", JSON.stringify(Object.fromEntries(all.map((o) => [o.id, (100 * (y2.by[o.id] || 0)) / P.get(o.id).people]))));
const five = pick.row.at(-1); writeFileSync("/tmp/rel/after5.json", JSON.stringify({ n: (Math.round(five / 1000) * 1000).toLocaleString("en-GB"), pct: `${((100 * five) / total).toFixed(1)}%` })); console.log(five, y2.row);
