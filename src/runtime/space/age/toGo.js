/*! Open Historia — what he still needs before he can go to a place in space himself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the small card of a world he has no ship to go to (Game/Getting/GoSteps.jsx). Nothing here is a rule of its own: each step is one that buying a ship (pilot.js) or the way there
// (roads.js) asks for already, and only those he hasn't got. Pure.
import { devModeOn } from "../../devMode.js";
import { isCountrys } from "../purse.js";
import { priceOf, siteOf, wayOf } from "../program.js";
import { hasShip } from "./him.js";
import { ownShipCosts, ownShipNeeds } from "./pilot.js";
import { creditsHeld, creditsMonthly, holdsOf, inCredits, price } from "./priced.js";
import { ageOf } from "./record.js";
import { roadOn } from "./roads.js";
import { engineNeeds } from "./starMap.js";
import { teleportTo } from "./teleport.js";
import { ageTechs, costOf, daysLeft, standsStill, wayTo } from "./tree.js";

/** The steps in order, or null where he can go or a country is played: { key, tech, going, days, still, before, amount, costs }. `going`: under way by itself; `still`: but without the money for it; `days`: how long it takes; `before`: how many finds come first; `costs`: the words for its price beside what he has. */
export const toGo = (world, player, place, date) => {
  if (!place || place === "orbit" || devModeOn(world) || isCountrys(world, player) || ageOf(world).pilot || hasShip(world, date) || teleportTo(world, place, date, { player })) return null;
  const holds = holdsOf(world, player), held = creditsHeld(world, player), needs = ownShipNeeds(world, date), all = new Map(ageTechs(world).map((one) => [one.name, one]));
  const find = (name) => { const { status, science } = all.get(name), going = status === "going"; return { key: "find", tech: name, going, days: science ? null : daysLeft(world, player, name, date), still: going && !science && Boolean(standsStill(world, player, name)), before: wayTo(world, name).length - 1, costs: creditsMonthly(held, costOf(world, name)) }; };
  const engine = roadOn(world, "earth", place, date) ? "" : engineNeeds(world, date), ship = ownShipCosts(world);
  return [
    needs?.tech && find("Life Support"),
    needs?.site && wayOf(world, date) === "ride" && find("Rocketry"),
    needs?.site && !siteOf(world)?.own && { key: "site", amount: priceOf.pad(), costs: price(holds, priceOf.pad()) },
    { key: "ship", amount: ship, costs: inCredits(held, ship) },
    engine && find(engine),
  ].filter(Boolean);
};
/** The one to press now: the first that isn't under way and that nothing before it holds up. Null while there is only waiting to do. */
export const stepNow = (steps) => steps.find((one, at) => !one.going && (one.key === "find" || at === 0)) || null;
