/*! Open Historia — whom he can share a drink, a smoke or a drug with, and whether everybody is sober © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A person on his cards whose age is known to be 18 or over; not a robot, nor somebody who truly lived. They are told plainly what it is, and may
// say no (drugs.js offerText). Pure.
import { findPerson } from "./circle.js";
import { isRealPerson } from "./foundPeople.js";
import { sceneGate } from "./sceneGate.js";
import { drunkNow, highNow } from "./taking.js";

export const canOffer = (world, name, date) => {
  const card = findPerson(world?.circle, name, { loose: false });
  return Boolean(card) && card.status !== "dead" && !isRealPerson(world, card.name) && sceneGate(world, [card.name], { date, ageOnly: true }).ok;
};
// Whom a line means by a name ("Mia" for Mia Stone), where he can offer them something; else "".
export const offeredTo = (world, name, date) => { const card = findPerson(world?.circle, name); return card && canOffer(world, card.name, date) ? card.name : ""; };

// No scene starts, and a skip has no night, on a day when either of them is drunk or high (the inventory's plan, "Other people"). Fine or tipsy
// changes nothing. Asked where one starts and not in sceneGate, which is asked for much else.
const DRUNK_FROM = 5;
const pastIt = (world, who, date) => (drunkNow(world, who, date)?.from >= DRUNK_FROM ? "drunk" : highNow(world, who, date).length ? "high" : "");
export const soberGate = (world, names, date) => {
  const his = pastIt(world, "", date), other = (names || []).map((name) => ({ name, how: pastIt(world, name, date) })).find((one) => one.how);
  const problem = his ? `You're ${his} today. Wait till it has worn off.` : other ? `${other.name} is ${other.how} today. Wait till it has worn off.` : "";
  return { ok: !problem, problem, needsAge: [] };
};
