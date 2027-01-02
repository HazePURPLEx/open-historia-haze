/*! Open Historia — a superweapon sent on the map: press it, press where it goes with the right button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same as a fleet (send/fleet.js). It flies there, and does what it is for once it is there, or only flies there: he chooses at the place he pressed. What it can do there and
// why not is runtime/space/age/weapons.js's to say. Pure.
import { devModeOn } from "../../../runtime/devMode.js";
import { diffGameDays } from "../../../runtime/gameDates.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { moonPlace, starOf } from "../../../runtime/space/age/stars.js";
import { fieldNamed } from "../../../runtime/space/age/fields.js";
import { atSaid, firePrice, legSaid, starSaid, weaponNamed, weaponOrders, weaponsIn, withWeaponSent } from "../../../runtime/space/age/weapons.js";
import { creditSaid, daySaid } from "../spaceView.js";

// (Those that empty all of a world's ground: he is told of his colonies there.)
const LOSES = new Set(["sunderer", "knell", "grasp"]);
const upper = (text) => text.replace(/^the /, "The ");
// What a press there would do for it (send/movers.js, `sees`). `on`: { place, spot } or { star }.
export const weaponSent = (world, player, id, on, when) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id); if (!one || !(on?.place || on?.star)) return null;
  const place = on.place || "", land = on.spot || "", field = fieldNamed(place), star = field ? field.star : place ? (place === "orbit" ? "sun" : starOf(place) || "sun") : on.star, name = place ? atSaid(place) : starSaid(star), { no, stands, orders } = weaponOrders(world, id, { star, place, land }, date);
  // (The Errant Moon is a world itself: a second press on it goes there on the map.)
  if (one.kind === "moon" && !one.leg && place === moonPlace(one.at)) return null;
  // (Where it stands and has nothing to do with the whole of that world, a second press goes there on the map, as with a fleet: the Scythe and the Long Stone strike a region, and he presses that there.)
  if (stands) return { state: "there" };
  if (!orders.length) return { state: "no", name, problem: no };
  const due = orders[0].due, homes = place && LOSES.has(one.kind) ? coloniesOf(world, date).filter((each) => each.place === place).length : 0, price = one.kind === "sunderer" && !devModeOn(world) ? firePrice(world, date) : 0, to = (!field && place) || (star === "sun" ? "orbit" : moonPlace(star)), from = one.by || (one.at === "sun" ? "orbit" : moonPlace(one.at)), goes = orders.some(({ key }) => key === "go");
  return { state: "goes", name: upper(name), due, days: Math.max(0, diffGameDays(date, due)), first: "", note: no, asks: orders.some(({ key }) => key !== "go"),
    plan: goes && from !== to ? { weapon: id, from, to, engine: "", leaves: date, arrives: due, leavesSaid: "", arrivesSaid: `${upper(name)}, ${daySaid(due)}`, aim: true } : null,
    acts: orders.map(({ key, says }) => ({ key, label: key !== "go" ? [says, (key === "drop" || one.kind !== "grasp") && homes > 0 && (homes === 1 ? "with your colony there" : `with your ${homes} colonies there`), price > 0 && creditSaid(price)].filter(Boolean).join(", ") : says, change: (was) => withWeaponSent(was, id, (!field && place) || star, when, key !== "go" ? { then: { place, ...(land ? { land } : {}), ...(key === "drop" ? { how: key } : {}) }, player } : { player }) })) };
};
// The one he has pressed on the map, or picked on its card. (What is round a star for good can't be sent.)
export const weaponMover = (world, player, at, when) => {
  const one = !at.page && at.pick ? weaponsIn(world).find(({ id }) => id === at.pick) : null; if (!one?.on || weaponNamed(one.kind).fixed) return null;
  return { key: one.id, kind: "weapon", name: one.name, keep: { page: "", pick: one.id }, going: one.leg ? legSaid(one.leg) : "", sees: (on) => weaponSent(world, player, one.id, on, when) };
};
