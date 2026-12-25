/*! Open Historia — whom he can share a drink, a smoke or a drug with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A person on his cards whose age is known to be 18 or over; not a robot. They are told plainly what it is, and may
// say no (drugs.js offerText). Whether somebody truly lived makes no difference (HazePURPLEx, 2026-12-25). Pure.
import { findPerson } from "./circle.js";
import { sceneGate } from "./sceneGate.js";

export const canOffer = (world, name, date) => {
  const card = findPerson(world?.circle, name, { loose: false });
  return Boolean(card) && card.status !== "dead" && sceneGate(world, [card.name], { date, ageOnly: true }).ok;
};
// Whom a line means by a name ("Mia" for Mia Stone), where he can offer them something; else "".
export const offeredTo = (world, name, date) => { const card = findPerson(world?.circle, name); return card && canOffer(world, card.name, date) ? card.name : ""; };
