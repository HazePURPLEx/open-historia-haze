/*! Open Historia — what it is to destroy a world, in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the card of that world (Weapons.jsx) and for whoever steers the Sunderer to it himself (fly/FleetFlight.jsx): the same things are said before he fires, wherever he does it from. Pure.
import { devModeOn } from "../../../runtime/devMode.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { spaceHolds } from "../../../runtime/space/age/credits.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { allGetOut, firePrice, monthsToFire, outSaid } from "../../../runtime/space/age/weapons.js";
import { placeSaid } from "../../../runtime/space/places.js";
import { peopleSaid } from "../colonySaid.js";
import { spanSaid } from "../spaceView.js";

const MONTH = 30.4;
/** { says: what happens, line by line; price; holds: what he has; poor: that isn't enough for it }. */
export const fireSaid = (world, player, place, date) => {
  const homes = coloniesOf(world, date).filter((one) => one.place === place), people = homes.reduce((sum, one) => sum + one.people, 0), mood = ruleNumber(world, "n-sunderer-mood"), price = firePrice(world, date), holds = spaceHolds(world, player);
  return { price, holds, poor: Number.isFinite(holds) && holds !== null && holds < price, says: [
    devModeOn(world) ? `Its beam breaks ${placeSaid(place)} apart at once. ${outSaid(world)} A field of asteroids is left, for good.` : `In ${spanSaid(monthsToFire(world) * MONTH)} its beam breaks ${placeSaid(place)} apart. ${outSaid(world)} A field of asteroids is left, for good.`,
    homes.length > 0 && `You lose ${homes.length === 1 ? homes[0].name : `your ${homes.length} colonies here`}. The ${peopleSaid(people)} there ${allGetOut(world) ? "move to your nearest world" : "die"}.`,
    ageOf(world).factions.length > 0 && mood > 0 && `Those in space who want something of their own like you ${mood} points less for it.`,
  ].filter(Boolean) };
};
