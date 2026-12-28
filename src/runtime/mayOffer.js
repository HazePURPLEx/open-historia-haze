/*! Open Historia — whom he can share a drink, a smoke or a drug with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A person on his cards; not a robot. Never anybody known to be under 18, nor by him where he is. They are told plainly what it is, and may
// say no (drugs.js offerText). Whether somebody truly lived makes no difference (HazePURPLEx, 2026-12-25). Those whose age isn't
// written down are left out by addedLimits.js. Pure.
import { mayShareWith } from "./addedLimitsInUse.js";
import { ageOn } from "./ages.js";
import { findPerson } from "./circle.js";
import { saidUnderAge } from "./sceneGate.js";

const heIsUnder = (world, date) => { const age = ageOn(world?.character?.born, date); return age !== null && age < 18; };

export const canOffer = (world, name, date) => {
  const card = findPerson(world?.circle, name, { loose: false });
  return Boolean(card) && card.status !== "dead" && !heIsUnder(world, date) && !saidUnderAge(world, card.name, date) && mayShareWith(world, card.name, date);
};
// Whom a line means by a name ("Mia" for Mia Stone), where he can offer them something; else "".
export const offeredTo = (world, name, date) => { const card = findPerson(world?.circle, name); return card && canOffer(world, card.name, date) ? card.name : ""; };
