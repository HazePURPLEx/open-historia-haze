/*! Open Historia — feast food and starlight fuel: what he makes of what his colonies have to spare © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He says how much is made, and it is made at once: so many loads of spare food or fuel out of his stores (economy.js) for one of these, which are kept with his
// other rare goods (wares.js).
//
//   feast   a faction that is sent some thinks better of him (factions.js)
//   fuel    a country that wants space ships of its own takes so many loads on the first of each month, pays for them, and comes to need him (aloft.js)
//           `age.fuels`: { <country>: { since, paid } }, `paid`: the first of the last month it was sent any
//
// Every number is on the Rules & AI page (runtime/rules/numbers.js SPACE_GOODS). Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { withThe } from "../../withThe.js";
import { withCheered } from "./factions.js";
import { spareAt, withGoods } from "./economy.js";
import { programmesOn } from "./programmes.js";
import { ageOf, withAge, withAgeOn } from "./record.js";
import { hasOf, loadsSaid, near, WARES } from "./wares.js";

export const MADE_OF = Object.freeze({ feast: Object.freeze({ line: "people", of: "food" }), fuel: Object.freeze({ line: "ships", of: "fuel" }) });
const first = (date) => `${date.slice(0, -2)}01`;
/** How many loads of spare food or fuel one of them takes. */
export const takesOf = (world, key) => ruleNumber(world, `g-${key}-loads`);
const stores = (world, line, date) => Object.keys(ageOf(world).goods).map((store) => ({ store, spare: spareAt(world, store, date, line) })).filter(({ spare }) => spare > 0).sort((a, b) => b.spare - a.spare);
/** How many whole loads he could make now. */
export const canMake = (world, key, date) => { const each = takesOf(world, key); return each > 0 ? Math.floor(stores(world, MADE_OF[key].line, date).reduce((sum, { spare }) => sum + spare, 0) / each) : 0; };
export const withMade = (world, key, many, when) => {
  const loads = Math.min(Math.floor(Number(many)) || 0, canMake(world, key, when.date)), { line } = MADE_OF[key]; if (loads < 1) return { world, problem: "You haven't enough to spare for that." };
  let next = world, left = loads * takesOf(world, key);
  for (const { store, spare } of stores(world, line, when.date)) { const takes = Math.min(left, spare); if (takes <= 0) break; next = withGoods(next, store, line, takes, when.date); left -= takes; }
  return { world: withAgeOn(next, when.date, ({ wares }) => ({ wares: { ...wares, [key]: near((wares[key] || 0) + loads) } })) };
};
const used = (world, key, many) => withAge(world, ({ wares }) => ({ wares: { ...wares, [key]: near((wares[key] || 0) - many) } }));

// --- Feast food ---------------------------------------------------------------------------------------------------------------------------------------------
export const feastMood = (world) => ruleNumber(world, "g-feast-mood");
export const withFeast = (world, id, when) => {
  if (hasOf(world, "feast") < 1) return { world, problem: "You have no feast food." };
  const done = withCheered(world, id, feastMood(world), when.date); return done.problem ? done : { world: used(done.world, "feast", 1) };
};

// --- Starlight fuel -----------------------------------------------------------------------------------------------------------------------------------------
export const fuelEach = (world) => ruleNumber(world, "g-fuel-each");
export const fuelPays = (world) => Math.round(ruleNumber(world, "g-fuel-price") * 1e9);
/** The countries that have something up there of their own, and don't buy it yet. */
export const wantFuel = (world, date) => programmesOn(world, date).map(({ country }) => country).filter((country) => !ageOf(world).fuels[country]);
/** Who buys it: [{ country, since, sent: whether it had any this month }]. */
export const fuelBuyers = (world, date) => Object.entries(ageOf(world).fuels).map(([country, row]) => ({ country, since: row.since, sent: row.paid === first(date) }));
// (Those who have bought the longest first, while there is enough.)
const sendOut = (world, day) => {
  const { fuels } = ageOf(world), each = fuelEach(world); let left = hasOf(world, "fuel"); const paid = [];
  for (const [country, row] of Object.entries(fuels).sort(([a, x], [b, y]) => (x.since < y.since ? -1 : x.since > y.since ? 1 : a < b ? -1 : 1))) if (each > 0 && row.paid !== first(day) && left >= each) { left = near(left - each); paid.push(country); }
  return paid.length ? withAge(world, (age) => ({ wares: { ...age.wares, fuel: left }, fuels: { ...age.fuels, ...Object.fromEntries(paid.map((country) => [country, { ...age.fuels[country], paid: first(day) }])) } })) : world;
};
export const withFuelSold = (world, country, when) => {
  if (!wantFuel(world, when.date).includes(country)) return { world, problem: "Choose which country." };
  if (hasOf(world, "fuel") < fuelEach(world)) return { world, problem: "You haven't enough starlight fuel for that." };
  return { world: sendOut(withAgeOn(world, when.date, ({ fuels }) => ({ fuels: { ...fuels, [country]: { since: when.date, paid: "" } } })), when.date) };
};
export const withFuelStopped = (world, country, when) => ({ world: withAgeOn(world, when.date, (age) => { const { [country]: _gone, ...fuels } = age.fuels; return { fuels }; }) });
export const sparePart = Object.freeze({
  key: "spare",
  nextDay: (age, from) => (Object.keys(age.fuels).length ? first(addGameDays(first(from), 32)) : ""),
  onDay: (world, day) => ({ world: day === first(day) && Object.keys(ageOf(world).fuels).length ? sendOut(world, day) : world, happened: [] }),
  month: (world, date) => fuelBuyers(world, date).filter(({ sent }) => sent).map(({ country }) => ({ key: `fuel:${country}`, name: `Starlight fuel for ${withThe(country)}`, amount: fuelPays(world), home: true })),
  moved: (was, now) => [...Object.keys(MADE_OF).flatMap((key) => { const more = near((now.wares[key] || 0) - (was.wares[key] || 0)); return more > 0 ? [`${WARES[key].name}: ${loadsSaid(more)} made`] : []; }),
    ...Object.keys(now.fuels).filter((one) => !was.fuels[one]).map((one) => `Starlight fuel for ${withThe(one)}`), ...Object.keys(was.fuels).filter((one) => !now.fuels[one]).map((one) => `No longer: starlight fuel for ${withThe(one)}`)],
});
