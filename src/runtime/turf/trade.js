/*! Open Historia — what he runs on his streets: dealers, rackets and the house © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "hire dealers … Rackets … Pimping" (HazePURPLEx, 2026-12-25). Each stands in a borough he holds (ground.js) and earns while he holds it;
// the game pays him in cash at every skip. Kept on world.gangs:
//   dealers  [{ id, name, area, drug, since }]     one dealer of a drug (runtime/drugs.js) to a borough
//   rackets  [{ id, area, kind, since }]           one of each kind to a borough
//   houses   [{ id, area, since }]                 one to a borough
//   women    [{ id, name, age, why, area, since, until }]
// Who his dealers' drugs come from is suppliers.js's, kept there too.
//
// The women are grown (21 and over) and asked to work there themselves: whom each is, how old and why is said before he takes her on. She
// keeps most of what she earns, says no to whom she likes, and leaves on the day she said she would: nothing of his can hold her longer.
// No police and no downsides, as he decided. No luck: every figure is said before he pays. Pure.
import { addGameDays, compareGameDates, diffGameDays, isCanonicalGameDate } from "../gameDates.js";
import { normalizeCharacter } from "../character.js";
import { drugById } from "../drugs.js";
import { areaById, CITIES, gangById } from "./areas.js";
import { cityGround, gangsOf, payFor, withGangs } from "./ground.js";
import { dealersBy } from "../moneyDoors.js";
import { hasYourStats, statsAtWork } from "../yourStats.js";
import { formBonusOver } from "../lust.js";
import { SHARES } from "./supplierList.js";
import { sellersKept, sellersMoved } from "./sellers.js";
import { supplyDays, supplyOf, suppliersKept, suppliersMoved, takenOver } from "./suppliers.js";

// How many of each a dealer sells in a day. Half of what he takes pays for him and for the drugs; the other half is his boss's, and more of it
// where he has a supplier (suppliers.js).
const SOLD = Object.freeze({ weed: 10, cocaine: 6, ecstasy: 15, mushrooms: 4, lsd: 5, ketamine: 6, viagra: 8 });
// `share`: what it brings in a month, of what the borough's streets bring. It costs three months of that to set up.
export const RACKETS = Object.freeze([
  { id: "protection", name: "Protection", say: "Bars and shops pay to be left alone", share: 0.3 },
  { id: "cards", name: "Card rooms", say: "Games behind closed doors", share: 0.4 },
  { id: "loans", name: "Loans", say: "Quick money, dearly paid back", share: 0.3 },
  { id: "smuggling", name: "Smuggling", say: "Drink and tobacco nobody paid tax on", share: 0.25 },
  { id: "cars", name: "Stolen cars", say: "Gone tonight, abroad by the weekend", share: 0.25 },
].map(Object.freeze));
export const HOUSE_COST = 20000, HER_MONTH = 12000, HER_SHARE = 0.6, HOUSE_MOST = 6;
const MONTH = 365.25 / 12;
const round = (value) => Math.round(value / 50) * 50;
export const dealerMonth = (drugId) => { const drug = drugById(drugId); return drug ? round((drug.price * (SOLD[drugId] || 5) * 30) * SHARES.none) : 0; };
export const racketById = (id) => RACKETS.find((one) => one.id === id) || null;
export const racketMonth = (kind, area) => round((racketById(kind)?.share || 0) * (areaById(area)?.pays || 0));
export const hisFromHer = HER_MONTH * (1 - HER_SHARE);

const text = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const list = (value) => (Array.isArray(value) ? value : []);
export const tradeOf = (world) => {
  const raw = world?.gangs || {}, placed = (one) => one && areaById(one.area) && text(one.id);
  return {
    dealers: list(raw.dealers).filter((one) => placed(one) && drugById(one.drug)),
    rackets: list(raw.rackets).filter((one) => placed(one) && racketById(one.kind)),
    houses: list(raw.houses).filter(placed),
    women: list(raw.women).filter((one) => placed(one) && Number(one.age) >= 21),
  };
};
const heldAreas = (world) => new Set(CITIES.flatMap((city) => cityGround(world, city)).filter((one) => one.his).map((one) => one.id));

// --- Names ------------------------------------------------------------------------------------------------------------------
// Everybody here is made up, and the same each time for the same day and place, so that looking again changes nobody.
const HERS = "Amber Bianca Carmen Daphne Elena Freya Gina Holly Irina Jade Kiki Lola Monique Nadia Odette Paloma Ruby Sasha Tess Uma Vera Willa Yasmin Zoe".split(" ");
const HIS = "Ade Benny Cass Danny Errol Finn Gaz Harvey Ike Jonah Kit Lenny Micky Nate Ollie Perry Reece Sid Tariq Vince Wes Zed Cole Dex".split(" ");
const LAST = "Archer Bell Cobb Dunne Ellery Fox Gale Harte Ives Jarrow Kane Lowe Marlow Nash Orr Pike Quinn Rudd Stone Tate Usher Vale Wilde York".split(" ");
const WHY = ["She makes more here in a week than her office paid in a month.", "It's paying for her degree.", "She likes choosing her own hours.", "She's saving for a flat of her own.", "She did it on her own and wants a safe door and a driver.", "She enjoys it, and says so."];
const hash = (value) => { let sum = 2166136261; for (const letter of String(value)) sum = Math.imul(sum ^ letter.charCodeAt(0), 16777619) >>> 0; sum ^= sum >>> 15; return Math.imul(sum, 2246822519) >>> 0; };
const nameFrom = (seed, first, taken) => { for (let n = 0; ; n += 1) { const at = hash(`${seed}:${n}`), name = `${first[at % first.length]} ${LAST[Math.floor(at / 97) % LAST.length]}`; if (!taken.has(name) || n > 200) return name; } };

// Who is asking to work at his house in a borough today: three, until he has taken them on.
export const askingAt = (world, area, date) => {
  const { women } = tradeOf(world), taken = new Set(women.map((one) => one.name));
  return [0, 1, 2].map((n) => {
    const seed = `${area}:${String(date).slice(0, 7)}:${n}`, name = nameFrom(seed, HERS, taken), at = hash(name + seed);
    taken.add(name);
    return { id: `w-${at.toString(36)}`, name, age: 21 + (at % 15), why: WHY[Math.floor(at / 31) % WHY.length], until: addGameDays(date, 180 + (Math.floor(at / 7) % 540)) };
  }).filter((one) => !women.some((has) => has.id === one.id));
};

// --- What he does -------------------------------------------------------------------------------------------------------------
const withTrade = (world, next) => withGangs(world, { ...tradeOf(world), ...next });
const paidFor = (world, player, { area, amount, what, date }, make) => {
  if (!heldAreas(world).has(area)) return { world, problem: "You don't hold those streets." };
  const paid = payFor(world, player, { amount, text: `${what}, ${areaById(area).name}`, date });
  return paid.problem ? { world, problem: paid.problem } : { world: make(paid.world), problem: "" };
};
// A dealer: his first month's drugs cost what he brings in a month.
export const hireDealer = (world, player, { id, area, drug, date }) => {
  const { dealers } = tradeOf(world);
  if (!drugById(drug) || dealers.some((one) => one.area === area && one.drug === drug)) return { world, problem: "" };
  const name = nameFrom(`${area}:${drug}:${date}`, HIS, new Set(dealers.map((one) => one.name)));
  return paidFor(world, player, { area, amount: dealerMonth(drug), what: `${drugById(drug).name} for a dealer`, date }, (now) => withTrade(now, { dealers: [...dealers, { id, name, area, drug, since: date }] }));
};
export const setUpRacket = (world, player, { id, area, kind, date }) => {
  const { rackets } = tradeOf(world);
  if (!racketById(kind) || rackets.some((one) => one.area === area && one.kind === kind)) return { world, problem: "" };
  return paidFor(world, player, { area, amount: racketMonth(kind, area) * 3, what: racketById(kind).name, date }, (now) => withTrade(now, { rackets: [...rackets, { id, area, kind, since: date }] }));
};
export const openHouse = (world, player, { id, area, date }) => {
  const { houses } = tradeOf(world);
  if (houses.some((one) => one.area === area)) return { world, problem: "" };
  return paidFor(world, player, { area, amount: HOUSE_COST, what: "A house", date }, (now) => withTrade(now, { houses: [...houses, { id, area, since: date }] }));
};
export const takeOn = (world, { id, area, date }) => {
  const { houses, women } = tradeOf(world), her = askingAt(world, area, date).find((one) => one.id === id);
  if (!her || !houses.some((one) => one.area === area)) return { world, problem: "" };
  if (women.filter((one) => one.area === area).length >= HOUSE_MOST) return { world, problem: `A house has room for ${HOUSE_MOST}.` };
  return { world: withTrade(world, { women: [...women, { ...her, area, since: date }] }), problem: "" };
};
// Any of them ended: a dealer let go, a racket or a house closed (with all who worked there), a woman let go.
export const endTrade = (world, id) => {
  const trade = tradeOf(world), house = trade.houses.find((one) => one.id === id), without = (rows) => rows.filter((one) => one.id !== id);
  return { world: withTrade(world, { dealers: without(trade.dealers), rackets: without(trade.rackets), houses: without(trade.houses), women: without(trade.women).filter((one) => one.area !== house?.area) }), problem: "" };
};

// --- What it brings -------------------------------------------------------------------------------------------------------------
// Whose money it is that a borough brings: "" for his own, or the identity's who runs it.
const runnerIn = (world) => { const c = normalizeCharacter(world.character); return (area) => c.identities.find((one) => one.name === c.turf.find((piece) => piece.area === area && piece.status !== "lost")?.runBy)?.name || ""; };
// (A dealer sells more for a name people know: his Street name, yourStats.js. More again where a woman of his in crime is: moneyDoors.js.)
// (`on`: with the suppliers as they stood on a day; "" as they stand.)
export const dealerBrings = (world, drug, area = "", on = "") => round(dealerMonth(drug) * statsAtWork(world).dealers * dealersBy(world, area) * (supplyOf(world, drug, on).share / SHARES.none));
// What each brings in a month, on streets that are his now: [{ kind: "dealer" | "racket" | "house", area, month, since, until }].
const earning = (world) => {
  const his = heldAreas(world), { dealers, rackets, houses, women } = tradeOf(world);
  return [
    ...dealers.map((one) => ({ kind: "dealer", area: one.area, drug: one.drug, month: dealerBrings(world, one.drug, one.area), since: one.since })),
    ...rackets.map((one) => ({ kind: "racket", area: one.area, month: racketMonth(one.kind, one.area), since: one.since })),
    ...women.filter((one) => houses.some((house) => house.area === one.area)).map((one) => ({ kind: "house", area: one.area, month: hisFromHer, since: one.since, until: one.until })),
  ].filter((one) => his.has(one.area));
};
// (`his`: only what comes to himself, and not to an identity of his.)
export const tradeMonth = (world, area = "", { his = false } = {}) => { const runner = his ? runnerIn(world) : null; return earning(world).reduce((sum, one) => sum + ((!area || one.area === area) && !runner?.(one.area) ? one.month : 0), 0); };
const PAID_AS = { dealer: "Dealers", racket: "Rackets", house: "The house" };
// From `from` to `to`, by the day, one sum for each of the three and for each whose streets they are (`to`); and the women whose day to stop has come are gone. { world, payments: [{ text, amount, to }], left: [names] }
export const settleTrade = (world, from, to) => {
  if (!world?.gangs || !isCanonicalGameDate(from) || !isCanonicalGameDate(to) || compareGameDates(to, from) <= 0) return { world, payments: [], left: [] };
  const sums = new Map(), runner = runnerIn(world), changed = supplyDays(world, from, to);
  // (His dealers sell more in the week after a night of his as the Warlord, by the day: lust.js.)
  // (A dealer's month is cut at each day on which who supplies him changed.)
  const parts = earning(world).flatMap((one) => (one.drug ? [from, ...changed].map((day, n) => ({ ...one, month: dealerBrings(world, one.drug, one.area, day), since: one.since && compareGameDates(one.since, day) > 0 ? one.since : day, until: changed[n] })) : [one]));
  for (const one of parts) {
    const start = one.since && compareGameDates(one.since, from) > 0 ? one.since : from, end = one.until && compareGameDates(one.until, to) < 0 ? one.until : to;
    const to_ = runner(one.area), key = `${one.kind}|${to_}`;
    sums.set(key, { text: PAID_AS[one.kind], to: to_, amount: (sums.get(key)?.amount || 0) + (one.month / MONTH) * Math.max(0, diffGameDays(start, end) || 0) * (one.kind === "dealer" && diffGameDays(start, end) > 0 && hasYourStats(world) ? 1 + formBonusOver(world, "warlord", start, end) : 1) });
  }
  const { women } = tradeOf(world), gone = women.filter((one) => one.until && compareGameDates(one.until, to) <= 0);
  return {
    world: gone.length ? withTrade(world, { women: women.filter((one) => !gone.includes(one)) }) : world,
    payments: [...sums.values()].map((one) => ({ ...one, amount: Math.round(one.amount * 100) / 100 })).filter((one) => one.amount > 0),
    left: gone.map((one) => one.name),
  };
};

// What a period did to his streets, for the card at the top of its events (runtime/recap.js): { won, lost, left }, or null.
export const streetsRecap = (before, after) => {
  if (!after?.gangs && !after?.character?.turf?.length) return null;
  const was = heldAreas(before), now = heldAreas(after), names = (ids) => ids.map((id) => areaById(id).name), women = tradeOf(after).women;
  const out = { won: [...names([...now].filter((id) => !was.has(id))), ...takenOver(before, after)], lost: names([...was].filter((id) => !now.has(id))), left: tradeOf(before).women.filter((one) => !women.some((has) => has.id === one.id)).map((one) => one.name) };
  return out.won.length || out.lost.length || out.left.length ? out : null;
};

// --- For the history of changes (runtime/recordChanges.js) -----------------------------------------------------------------------------
// All that is kept of it, in one shape; and what a change to it was, in plain words, for the line with its Undo.
export const gangsKept = (value) => { const world = { gangs: value }, { stands, fights } = gangsOf(world); return { stands, fights, ...tradeOf(world), suppliers: suppliersKept(value?.suppliers), ...(sellersKept(value?.sellers).length ? { sellers: sellersKept(value.sellers) } : {}) }; };
export const gangsMoved = (before, after) => {
  const was = gangsKept(before), now = gangsKept(after), notes = [], place = (one) => (one.area ? areaById(one.area).name : gangById(one.gang).name);
  const told = (key, says) => {
    for (const one of now[key].filter((row) => !was[key].some((old) => old.id === row.id))) notes.push(`${says(one)}`);
    for (const one of was[key].filter((row) => !now[key].some((old) => old.id === row.id))) notes.push(`Over: ${says(one)}`);
  };
  told("fights", (one) => `Fight for ${place(one)}, yours on ${one.due}`);
  told("dealers", (one) => `${drugById(one.drug).name} dealer in ${place(one)}: ${one.name}`);
  told("rackets", (one) => `${racketById(one.kind).name} in ${place(one)}`);
  told("houses", (one) => `A house in ${place(one)}`);
  told("women", (one) => `${one.name} at the house in ${place(one)}`);
  for (const id of new Set([...Object.keys(was.stands), ...Object.keys(now.stands)])) if (was.stands[id]?.how !== now.stands[id]?.how) notes.push(`${gangById(id).name}: ${now.stands[id]?.how === "his" ? "work for you now" : now.stands[id]?.how === "allied" ? "stand with you" : "no longer with you"}`);
  return [...notes, ...suppliersMoved({ gangs: before }, { gangs: after }), ...sellersMoved(before, after)];
};
