/*! Open Historia — a superweapon sent by a press on the map: press it, press where it goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same as a fleet (send/fleet.js). It flies there, and does what it is for once it is there, or only flies there: he chooses at the place he pressed. What it can do there and
// why not is runtime/space/age/weapons.js's to say. Pure.
import { devModeOn } from "../../../runtime/devMode.js";
import { diffGameDays } from "../../../runtime/gameDates.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { moonPlace, starOf } from "../../../runtime/space/age/stars.js";
import { firePrice, legSaid, starSaid, weaponNamed, weaponOrders, weaponsIn, withWeaponSent } from "../../../runtime/space/age/weapons.js";
import { placeSaid } from "../../../runtime/space/places.js";
import { daySaid, moneySaid } from "../spaceView.js";

const upper = (text) => text.replace(/^the /, "The ");
// What a press there would do for it (send/movers.js, `sees`). `on`: { place, spot } or { star }.
export const weaponSent = (world, player, id, on, when) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id); if (!one || !(on?.place || on?.star)) return null;
  const place = on.place || "", land = on.spot || "", star = place ? (place === "orbit" ? "sun" : starOf(place) || "sun") : on.star, name = place ? placeSaid(place) : starSaid(star), { no, orders } = weaponOrders(world, id, { star, place, land }, date);
  // (The Errant Moon is a world itself: a second press on it goes there on the map.)
  if (one.kind === "moon" && !one.leg && place === moonPlace(one.at)) return null;
  if (!orders.length) return { state: "no", name, problem: no };
  const due = orders[0].due, homes = place ? coloniesOf(world, date).filter((each) => each.place === place).length : 0, price = one.kind === "sunderer" && !devModeOn(world) ? firePrice(world, date) : 0, to = place || (star === "sun" ? "orbit" : moonPlace(star)), from = one.by || (one.at === "sun" ? "orbit" : moonPlace(one.at)), goes = orders.some(({ key }) => key === "go");
  return { state: "goes", name: upper(name), due, days: Math.max(0, diffGameDays(date, due)), first: "", note: no, asks: orders.some(({ key }) => key === "do"),
    plan: goes && from !== to ? { weapon: id, from, to, engine: "", leaves: date, arrives: due, leavesSaid: "", arrivesSaid: `${upper(name)}, ${daySaid(due)}`, aim: true } : null,
    acts: orders.map(({ key, says }) => ({ key, label: key === "do" ? [says, one.kind === "sunderer" && homes > 0 && (homes === 1 ? "with your colony there" : `with your ${homes} colonies there`), price > 0 && moneySaid(price)].filter(Boolean).join(", ") : says, change: (was) => withWeaponSent(was, id, place || star, when, key === "do" ? { then: { place: place === "orbit" ? "orbit" : place, ...(land ? { land } : {}) }, player } : { player }) })) };
};
// The one he has pressed on the map, or picked on its card. (What is round a star for good can't be sent.)
export const weaponMover = (world, player, at, when) => {
  const one = !at.page && at.pick ? weaponsIn(world).find(({ id }) => id === at.pick) : null; if (!one?.on || weaponNamed(one.kind).fixed) return null;
  return { key: one.id, kind: "weapon", name: one.name, keep: { page: "", pick: one.id }, going: one.leg ? legSaid(one.leg) : "", sees: (on) => weaponSent(world, player, one.id, on, when) };
};
