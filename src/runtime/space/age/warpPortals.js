/*! Open Historia — the great portals of the Liss: from one of their worlds to another at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player flies his own ship through one (Game/Space/fly/gate) and comes out at another world of the same star on the same day, with whoever is with him. It works for him while the Liss are
// fine with him: not in a war with them, not with a price on his head there, and not while they wouldn't let him into a station of theirs (stations.js letsIn). Each time costs a toll, on the
// Rules & AI page (rules/numbers.js STATION_NUMBERS, "s-portal-toll"). Arriving is him.js's, as by any other way. Nothing here is told to the AI. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { creditsApart } from "../coins.js";
import { fold } from "../atWork.js";
import { againstHim, warsWith } from "./aloft.js";
import { payCredits, spaceHolds } from "./credits.js";
import { isGone } from "./gone.js";
import { cantLeave } from "./held.js";
import { himOn, withArrived, withHisDays } from "./him.js";
import { settledFrom } from "./homes.js";
import { priceFor } from "./law.js";
import { otherBy, POWERS } from "./others.js";
import { partyRef, partyThinks } from "./parties.js";
import { fliesRound } from "./pilot.js";
import { withAgeOn } from "./record.js";
import { shipWithHim, withShipAlong } from "./shipStays.js";
import { otherFace } from "./stations.js";

const LISS = partyRef("other", "liss");
/** The worlds one stands at, in the order of the list he picks from. */
export const PORTAL_WORLDS = Object.freeze([
  { place: "p:r165-3:3", name: "Home of the Liss", says: "Calal III, with their city and the Celestial Ring" },
  { place: "p:r165-3:4", name: "Ismere", says: "Calal IV, towns under glass on the ice" },
  { place: "p:r165-3:2", name: "The Nacre Yard", says: "Calal II, where their ships are built" },
  { place: "p:r165-3:1", name: "The Sunflowers", says: "Calal I, fields of mirrors in the light of both suns" },
  { place: "p:r165-3:5", name: "The Drifting Bells", says: "Calal V, gatherers over the clouds of the giant" },
].map(Object.freeze));
/** Where the portal at a world leads, for whoever has met the Liss: rows of PORTAL_WORLDS. Empty where there is none. */
export const portalsFrom = (world, place, date) => (PORTAL_WORLDS.some((one) => one.place === place) && settledFrom(world, place, date) === "liss" && !isGone(world, place, date) ? PORTAL_WORLDS.filter((one) => one.place !== place && !isGone(world, one.place, date)) : []);
export const portalToll = (world) => (ruleHolds(world, "s-portal-toll") ? ruleNumber(world, "s-portal-toll") : 0) * 1000;
// (Wars are kept by the names of whoever fights them.)
const atWar = (world, player) => { const all = [otherBy(world, "liss")?.name, POWERS.liss.name].filter(Boolean); return all.some((name) => againstHim(world, name) || (Boolean(player) && warsWith(world, name).some(({ sideA, sideB }) => { const has = (side, who) => (Array.isArray(side) ? side : []).some((one) => fold(one) === fold(who)); return (has(sideA, name) && has(sideB, player)) || (has(sideB, name) && has(sideA, player)); }))); };
/** Why it stays shut for him, one sentence to read, or "". */
export const portalShut = (world, date, player = "") => {
  const held = cantLeave(world, date); if (held) return held;
  if (!otherFace(world)) {
    if (atWar(world, player)) return "The portal stays shut for you: you are at war with the Liss.";
    if (priceFor(world, LISS, date)) return "The portal stays shut for you: there is a price on your head.";
    const thinks = partyThinks(world, LISS, date, player), least = ruleNumber(world, "s-refuse"); if (thinks && thinks.mood < least) return `The portal stays shut for you: the Liss think ${Math.round(thinks.mood)} of 100 of you, and it takes ${least}.`;
  }
  const toll = portalToll(world), has = spaceHolds(world, player); return Number.isFinite(has) && has !== null && has < toll ? `The portal stays shut for you: it costs ${creditsApart(toll, has)}, and you have ${creditsApart(has, toll)}.` : "";
};
/** He has flown through it: { world } or { world, problem }. The day stays the same. */
export const withPortal = (world, player, to, when) => {
  const { date } = when, from = fliesRound(world, date), goal = portalsFrom(world, from, date).find((one) => one.place === to), was = himOn(world, date); if (!goal || was?.state !== "there" || !shipWithHim(world, date)) return { world, problem: "The portal doesn't lead there." };
  const shut = portalShut(world, date, player); if (shut) return { world, problem: shut };
  const paid = payCredits(world, player, portalToll(world), "Toll at a portal of the Liss", date); if (paid.problem) return { world, problem: paid.problem };
  const him = { at: to, since: date, left: date, due: date, from: was.at, ...(was.with.length ? { with: was.with.map(({ id }) => id) } : {}), flown: true };
  return { world: withHisDays(withArrived(withAgeOn(withShipAlong(paid.world, date), date, () => ({ him })), date).world, date) };
};
