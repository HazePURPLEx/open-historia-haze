/*! Open Historia — everybody he could meet in a city of his at an hour © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Those he knows (where.js), the dealer (dealer.js), and some of those who live there (passing.js), nobody twice. What the walk sets down in the city, and
// what whoever he speaks to is told (told.js). Whoever's card says they are dead, missing or gone is not there, nor whoever where.js mayStand keeps out, and a city with nobody left has none of its own. Pure.
import { ageOn } from "../ages.js";
import { normalizeCircle } from "../circle.js";
import { dealerIn } from "./dealer.js";
import { metHere, saysNow, streetFolk } from "./passing.js";
import { aboutNow, mayStand, partOfDay } from "./where.js";

const fold = (value) => String(value ?? "").trim().toLowerCase();
// Where strangers are about, the first of these first, and how many of them by how many live there: [people, by day, of an evening]. One more keeps the bar once it opens in the evening, and is nowhere else by day.
const OUT = Object.freeze({ day: ["street", "street", "park", "street", "street", "street", "street"], evening: ["bar", "street", "street", "bar", "street"], night: [] });
const MANY = Object.freeze([[0, 3, 2], [1000, 5, 3], [10000, 6, 4], [100000, 7, 5]]), manyOut = (part, people) => { const [, day, evening] = MANY.filter(([from]) => people >= from).at(-1); return part === "day" ? day : evening; };
// (Undefined where only a mark says they are grown up: whoever draws them then takes an adult's usual age.)
const yearsOn = (born, date) => ageOn(born, date) ?? undefined;

/** [{ name, who: what they are, in words, kind: "partner" | "friend" | "known" | "dealer" | "stranger", spot: { at, what }, born, age, lives, says }] */
export const everybodyNow = (world, colony, { date, hour, times = 0 }) => {
  const known = aboutNow(world, colony, { date, hour }).map(({ name, card, kind, lives, hers, spot }) => ({ name, who: card.role || "", kind, hers, spot, lives, born: card.born || "", age: yearsOn(card.born, date), says: "", ...(card.drawn ? { drawn: card.drawn } : {}) }));
  // (Known by a card, and not one who can stand there: dead, missing, or by the age on it.)
  const gone = (name) => normalizeCircle(world?.circle).people.some((one) => fold(one.name) === fold(name) && !mayStand(world, one, date));
  const part = partOfDay(hour), dealer = dealerIn(world, colony, date), cards = new Set((world?.circle?.people || []).map((one) => fold(one.name))), all = [...known], add = (one) => { if (!all.some((other) => fold(other.name) === fold(one.name))) all.push(one); };
  if (!(colony.people > 0)) return all;
  if (part !== "day" && dealer && !gone(dealer.name)) add({ name: dealer.name, who: `a dealer in ${colony.name}`, kind: "dealer", spot: { at: "alley", what: "" }, lives: true, born: dealer.born, age: yearsOn(dealer.born, date), says: "" });
  const [keeper, ...others] = streetFolk(colony, date, 8).filter((one) => one.name !== dealer?.name && !gone(one.name)), rest = others.filter((one) => !cards.has(fold(one.name))), stranger = (one, spot, who) => ({ name: one.name, who, kind: "stranger", spot, lives: true, born: one.born, age: yearsOn(one.born, date), says: saysNow(world, colony, one.name, { date, hour, times }) });
  // (The same one keeps the bar once he knows them.)
  if (part !== "day" && keeper) { const spot = { at: "bar", what: "", keeps: true }, met = all.find((one) => fold(one.name) === fold(keeper.name)); if (met) met.spot = spot; else if (!cards.has(fold(keeper.name))) add(stranger(keeper, spot, `keeps the bar in ${colony.name}`)); }
  OUT[part].slice(0, manyOut(part, colony.people)).forEach((at, n) => { if (rest[n]) add(stranger(rest[n], { at, what: "" }, `somebody who lives in ${colony.name}`)); });
  return all;
};
/** The world once he has spoken to them: a stranger or a dealer has a card from then on. */
export const spokenTo = (world, colony, one, date) => (one.kind === "stranger" || one.kind === "dealer" ? metHere(world, colony, { name: one.name, born: one.born, age: one.age, role: one.who }, date) : world);
