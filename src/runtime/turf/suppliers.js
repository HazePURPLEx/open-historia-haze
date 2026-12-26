/*! Open Historia — the people his drugs come from, and what he has with each © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He meets one, makes a deal, gets a better one, ends it, or takes the business over (docs/integration/suppliers/plan.md). Who they are and every
// figure is supplierList.js's. What a deal is worth is a part of what his dealers take (trade.js), and never less than it is with nobody. Only what
// he has done is kept, beside the rest of his streets:
//   world.gangs.suppliers   [{ id, met, deal, better, his, runBy, fight: { begun, due } | null }]
// `met`, `deal`, `better`, `his`: the day each began, "" where it hasn't. `runBy`: whoever he put in to run it once it is his; "": they still do.
//
// No luck, no police and no downsides, as he decided: a deal he has goes on till a fight for the business is won. What is between him and a
// supplier is apart from all of it: nothing here asks for it or reads it. Pure.
import { bornFromAge } from "../ages.js";
import { findPerson, normalizeCircle, withPerson, withStage } from "../circle.js";
import { compareGameDates, isCanonicalGameDate } from "../gameDates.js";
import { drugById } from "../drugs.js";
import { fightOf, payFor, withGangs } from "./ground.js";
import { SHARES, supplierById, SUPPLIERS } from "./supplierList.js";

const list = (value) => (Array.isArray(value) ? value : []);
const day = (value) => (isCanonicalGameDate(value) ? value : "");
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
const NEW = Object.freeze({ met: "", deal: "", better: "", his: "", runBy: "", fight: null });
export const suppliersKept = (raw) => SUPPLIERS.flatMap(({ id }) => {
  const one = list(raw).find((row) => row?.id === id);
  return one ? [{ id, met: day(one.met), deal: day(one.deal), better: day(one.better), his: day(one.his), runBy: clean(one.runBy), fight: isCanonicalGameDate(one.fight?.due) ? { begun: day(one.fight.begun), due: one.fight.due } : null }] : [];
});
const rowOf = (world, id) => suppliersKept(world?.gangs?.suppliers).find((one) => one.id === id) || { id, ...NEW };
// All six, as they stand with him: who they are and what he has with each.
export const suppliersOf = (world) => SUPPLIERS.map((one) => ({ ...one, ...rowOf(world, one.id) }));
const withRow = (world, id, change) => {
  const row = { ...rowOf(world, id), ...change };
  return withGangs(world, { suppliers: suppliersKept([...suppliersKept(world?.gangs?.suppliers).filter((one) => one.id !== id), row]) });
};
export const drugsSaid = (drugs) => { const names = drugs.map((id) => (id === "lsd" ? drugById(id).name : drugById(id).name.toLowerCase())); return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || ""; };

// --- What it is worth ----------------------------------------------------------------------------------------------------------
const stands = (one, on) => ["his", "better", "deal"].find((what) => one[what] && (!on || compareGameDates(one[what], on) <= 0)) || "";
// Who a drug comes from, and his part of what his dealers take of it: whoever leaves him most, and of two alike the one he dealt with first.
// `on`: as it stood on a day; "" as it stands. { share, from: a supplier's id or "" }
export const supplyOf = (world, drug, on = "") => suppliersKept(world?.gangs?.suppliers).reduce((best, one) => {
  const what = supplierById(one.id).drugs.includes(drug) ? stands(one, on) : "", since = what && (one.deal || one[what]);
  if (!what || SHARES[what] < best.share || (SHARES[what] === best.share && best.since && compareGameDates(best.since, since) <= 0)) return best;
  return { share: SHARES[what], from: one.id, since };
}, { share: SHARES.none, from: "", since: "" });
// The days between two on which any of it changed, so that a long skip comes to what many short ones do.
export const supplyDays = (world, from, to) => [...new Set(suppliersKept(world?.gangs?.suppliers).flatMap((one) => [one.deal, one.better, one.his]))].filter((one) => one && compareGameDates(one, from) > 0 && compareGameDates(one, to) < 0).sort(compareGameDates);

// Why he could have a better deal from one of them now: { trust: true }, { offer: <the other supplier> }, or null. Trust is how their card says
// they get on with him (circle.js `standing`); an offer is there from anybody else he has met who sells one of the same drugs and isn't his.
const TRUSTS = new Set(["warm", "close"]);
export const betterFrom = (world, id) => {
  const all = suppliersOf(world), one = all.find((row) => row.id === id);
  if (!one?.deal || one.better || one.his) return null;
  if (TRUSTS.has(findPerson(world?.circle, one.name, { loose: false })?.standing)) return { trust: true };
  const offer = all.find((row) => row.id !== id && row.met && !row.his && row.drugs.some((drug) => one.drugs.includes(drug)));
  return offer ? { offer } : null;
};

// --- What he does --------------------------------------------------------------------------------------------------------------
const sells = (one) => `sells ${drugsSaid(one.drugs)} from ${one.town}`, runsIt = (one) => `runs the ${one.town} business (${drugsSaid(one.drugs)}) for him`, ranIt = (one) => `ran the ${one.town} business (${drugsSaid(one.drugs)}) until he took it over`;
// Their card among the people he knows, made the day they meet. One he has of them already is kept, and told only what they do now.
const withCard = (world, one, date, role) => {
  const circle = normalizeCircle(world.circle), has = findPerson(circle, one.name, { loose: false });
  const card = has ? { ...has, role } : { name: one.name, group: "people", role, where: `${one.town}, ${one.country}`, origin: one.country, born: bornFromAge(one.age, date) };
  return { ...world, circle: withPerson(circle, card.stage ? card : withStage(card, "met", date)) };
};
const nobody = (world) => ({ world, problem: "" });
export const meetSupplier = (world, id, date) => {
  const one = supplierById(id);
  if (!one || rowOf(world, id).met) return nobody(world);
  return { world: withRow(withCard(world, one, date, sells(one)), id, { met: date }), problem: "" };
};
// (Whatever he does with one he hasn't met, he meets them first.)
export const dealWith = (world, id, date) => {
  const met = meetSupplier(world, id, date).world, row = rowOf(met, id);
  return !supplierById(id) || row.deal || row.his ? nobody(world) : { world: withRow(met, id, { deal: date }), problem: "" };
};
// (`asWritten`: an Action of his, which needs no reason.)
export const betterDeal = (world, id, date, { asWritten = false } = {}) => {
  const row = rowOf(world, id);
  if (!supplierById(id) || row.better || row.his) return nobody(world);
  if (!row.deal) return { world, problem: "Make a deal with them first." };
  return asWritten || betterFrom(world, id) ? { world: withRow(world, id, { better: date }), problem: "" } : { world, problem: "They'd need to trust you, or to hear of an offer from somebody else who sells the same." };
};
export const cutOut = (world, id) => {
  const row = rowOf(world, id);
  return !row.deal || row.his ? nobody(world) : { world: withRow(world, id, { deal: "", better: "" }), problem: "" };
};
const taken = (world, id, date) => { const one = supplierById(id); return withCard(withRow(world, id, { met: rowOf(world, id).met || date, his: date, fight: null }), one, date, runsIt(one)); };
export const buyOut = (world, player, { id, date }) => {
  const one = supplierById(id);
  if (!one || rowOf(world, id).his) return nobody(world);
  const paid = payFor(world, player, { amount: one.price, text: `Bought ${one.name}'s business`, date });
  return paid.problem ? { world, problem: paid.problem } : { world: taken(paid.world, id, date), problem: "" };
};
// His by an Action of his, on its day, for what it says he pays: his all the same where he hasn't got it.
export const takeOver = (world, player, { id, date, pays = 0 }) => {
  const one = supplierById(id);
  if (!one || rowOf(world, id).his) return world;
  const paid = pays > 0 ? payFor(world, player, { amount: pays, text: `Bought ${one.name}'s business`, date }) : { world };
  return taken(paid.problem ? world : paid.world, id, date);
};
// A fight for it, as for a gang's streets and in the same queue (ground.js): { men, days, begun, due }.
export const supplierFight = (world, id, date) => fightOf(world, supplierById(id).men, date);
export const fightSupplier = (world, { id, date }) => {
  const row = rowOf(world, id);
  if (!supplierById(id) || row.his || row.fight) return nobody(world);
  const { begun, due } = supplierFight(world, id, date);
  return { world: withRow(meetSupplier(world, id, date).world, id, { fight: { begun, due } }), problem: "" };
};
export const callOffSupplier = (world, id) => (rowOf(world, id).fight ? { world: withRow(world, id, { fight: null }), problem: "" } : nobody(world));
// Who runs it for him once it is his: one of his own people by name, or "" for them again.
export const putIn = (world, id, name, date) => {
  const one = supplierById(id), row = rowOf(world, id), runBy = clean(name) === one?.name ? "" : clean(name);
  if (!one || !row.his || row.runBy === runBy) return nobody(world);
  return { world: withRow(withCard(world, one, date, runBy ? ranIt(one) : runsIt(one)), id, { runBy }), problem: "" };
};
// The fights for a business won by `date`: his from the day each was won. { world, notes }
export const settleSuppliers = (world, date) => {
  const won = isCanonicalGameDate(date) ? suppliersKept(world?.gangs?.suppliers).filter((one) => one.fight && compareGameDates(one.fight.due, date) <= 0) : [];
  return { world: won.reduce((now, one) => taken(now, one.id, one.fight.due), world), notes: won.map((one) => `${supplierById(one.id).name}'s business is his`) };
};

// --- For the history of changes (trade.js gangsMoved) and the week's card (streetsRecap) -----------------------------------------
export const takenOver = (before, after) => suppliersOf(after).filter((one, n) => one.his && !suppliersOf(before)[n].his).map((one) => `${one.name}'s business`);
export const suppliersMoved = (before, after) => {
  const was = suppliersOf(before);
  return suppliersOf(after).flatMap((now, n) => {
    const had = was[n], { name } = now, notes = [];
    if (Boolean(now.met) !== Boolean(had.met)) notes.push(now.met ? `Met ${name}, who sells ${drugsSaid(now.drugs)}` : `Not met: ${name}`);
    if (Boolean(now.his) !== Boolean(had.his)) notes.push(now.his ? `${name}'s business is yours` : `${name}'s business is no longer yours`);
    else if (Boolean(now.better) !== Boolean(had.better) && now.deal) notes.push(now.better ? `A better deal with ${name}` : `The better deal with ${name} is off`);
    else if (Boolean(now.deal) !== Boolean(had.deal)) notes.push(now.deal ? `A deal with ${name}` : `Over: the deal with ${name}`);
    if (now.fight?.due !== had.fight?.due && !now.his) notes.push(now.fight ? `Fight for ${name}'s business, yours on ${now.fight.due}` : `Over: the fight for ${name}'s business`);
    if (now.runBy !== had.runBy) notes.push(`${now.runBy || name} runs ${name}'s business for you`);
    return notes;
  });
};
