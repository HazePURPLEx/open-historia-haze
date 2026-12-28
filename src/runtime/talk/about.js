/*! Open Historia — everybody he could meet in a city of his at an hour © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Those he knows (where.js), the dealer (dealer.js), and some of those who live there (passing.js), nobody twice. What the walk sets down in the city, and
// what whoever he speaks to is told (told.js). Whoever's card says they are dead, missing or gone is not there, and a city with nobody left has none of its own. Pure.
import { dealerIn } from "./dealer.js";
import { metHere, saysNow, streetFolk } from "./passing.js";
import { aboutNow, partOfDay } from "./where.js";

const fold = (value) => String(value ?? "").trim().toLowerCase();
// How many strangers are about, and where. The first of them keeps the bar once it opens in the evening, and is nowhere else by day.
const OUT = Object.freeze({ day: ["street", "street", "park"], evening: ["bar", "street"], night: [] });
const yearsOn = (born, date) => { const [y, m = "01", d = "01"] = String(born).split("-"), [ny, nm, nd] = date.split("-"); return y ? Number(ny) - Number(y) - (`${nm}-${nd}` < `${m}-${d}` ? 1 : 0) : 0; };

/** [{ name, who: what they are, in words, kind: "partner" | "friend" | "known" | "dealer" | "stranger", spot: { at, what }, born, age, lives, says }] */
export const everybodyNow = (world, colony, { date, hour, times = 0 }) => {
  const known = aboutNow(world, colony, { date, hour }).map(({ name, card, kind, lives, spot }) => ({ name, who: card.role || "", kind, spot, lives, born: card.born || "", age: card.born ? yearsOn(card.born, date) : Number(card.age) || 0, says: "" }));
  // (Known by a card, and not among those who are there: dead, missing, or somewhere else.)
  const gone = (name) => (world?.circle?.people || []).some((one) => fold(one.name) === fold(name) && one.status && !["active", "wounded"].includes(one.status));
  const part = partOfDay(hour), dealer = dealerIn(colony, date), cards = new Set((world?.circle?.people || []).map((one) => fold(one.name))), all = [...known], add = (one) => { if (!all.some((other) => fold(other.name) === fold(one.name))) all.push(one); };
  if (!(colony.people > 0)) return all;
  if (part !== "day" && !gone(dealer.name)) add({ name: dealer.name, who: `a dealer in ${colony.name}`, kind: "dealer", spot: { at: "alley", what: "" }, lives: true, born: dealer.born, age: yearsOn(dealer.born, date), says: "" });
  const [keeper, ...others] = streetFolk(colony, date, 8).filter((one) => one.name !== dealer.name && !gone(one.name)), rest = others.filter((one) => !cards.has(fold(one.name))), stranger = (one, spot, who) => ({ name: one.name, who, kind: "stranger", spot, lives: true, born: one.born, age: yearsOn(one.born, date), says: saysNow(world, colony, one.name, { date, hour, times }) });
  // (The same one keeps the bar once he knows them.)
  if (part !== "day" && keeper) { const spot = { at: "bar", what: "", keeps: true }, met = all.find((one) => fold(one.name) === fold(keeper.name)); if (met) met.spot = spot; else if (!cards.has(fold(keeper.name))) add(stranger(keeper, spot, `keeps the bar in ${colony.name}`)); }
  OUT[part].forEach((at, n) => { if (rest[n]) add(stranger(rest[n], { at, what: "" }, `somebody who lives in ${colony.name}`)); });
  return all;
};
/** The world once he has spoken to them: a stranger or a dealer has a card from then on. */
export const spokenTo = (world, colony, one, date) => (one.kind === "stranger" || one.kind === "dealer" ? metHere(world, colony, { name: one.name, born: one.born, age: one.age, role: one.who }, date) : world);
