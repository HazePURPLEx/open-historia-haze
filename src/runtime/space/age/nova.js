/*! Open Historia — Nova Prime: who knows of it, and what he can do there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He stood on it once in each of his three lives, and there was no way back. The Vault holds which star it is: from the day he has been in it, and for
// him alone, it is on his map (docs/integration/space-age/plan.md, 4c). Before that day, and in every game without a Vault, nothing here gives anything.
// Nobody pushes him there: nothing is ever told of it by itself, and nothing is lost if he never goes. Nothing of it is told to the AI. Pure.
//
// `age.capital`: { place, on }: the capital of what he has out there, once he has said so.
import { diffGameDays } from "../../gameDates.js";
import { mirrorsOf } from "../../mirrors.js";
import { coloniesOf } from "./colony.js";
import { fleetAt, fleetsOf } from "./fleets.js";
import { NOVA, NOVA_PLACES, NOVA_STAR } from "./novaWorld.js";
import { ageOf, withAgeOn } from "./record.js";
import { roadOn } from "./roads.js";
import { seenOn } from "./starMap.js";
import { vaultSince } from "./vault.js";

export { NOVA, NOVA_PLACES, NOVA_STAR };
export const knowsNova = (world, date) => Boolean(vaultSince(world, date));
export const novaCapital = (world) => (ageOf(world).capital?.place === NOVA ? ageOf(world).capital.on : "");

// Everything a page shows of it on a day, or null while he doesn't know the way:
//   since     the day of the Vault            reached   the day a ship of his first got there, or ""          here   he can stand on it now
//   road      { days, engine } from the Earth for a ship that leaves today, or null          fleets   [{ fleet, there, on }], those there or on the way
//   places    NOVA_PLACES, each with `her`: the Mirror of that life where she is his again, or null          colonies, the first of them, capital
export const novaOn = (world, date) => {
  const since = vaultSince(world, date); if (!since) return null;
  const road = roadOn(world, "earth", NOVA, date), mirrors = mirrorsOf(world), colonies = coloniesOf(world, date).filter((one) => one.place === NOVA), colony = colonies[0] || null;
  const fleets = fleetsOf(world).map((fleet) => { const now = fleetAt(world, fleet.id, date); return { fleet, there: now.state !== "flying" && now.from === NOVA, on: (now.state === "flying" ? now.to : now.next) === NOVA ? now.due : "" }; }).filter((one) => one.there || one.on);
  return {
    since, reached: seenOn(world, NOVA_STAR.key, date), here: Boolean(colony) || fleets.some((one) => one.there), road: road && { days: diffGameDays(date, road.arrives), engine: road.engine }, fleets, colony, colonies, capital: novaCapital(world),
    places: NOVA_PLACES.map((one) => ({ ...one, her: mirrors.find((mirror) => mirror.form === one.form && mirror.back) || null })),
  };
};
// Making it the capital, or taking that back (`on` false). { world } or { world, problem }.
export const withNovaCapital = (world, on, when) => {
  const now = novaOn(world, when.date); if (!now) return { world, problem: "Choose where." };
  if (on && !now.colony) return { world, problem: "Somebody has to live there first." };
  return Boolean(now.capital) === Boolean(on) ? { world } : { world: withAgeOn(world, when.date, () => ({ capital: on ? { place: NOVA, on: when.date } : null })) };
};
// What the history of changes says of it (parts.js).
export const novaPart = Object.freeze({ key: "nova", moved: (was, now) => (Boolean(was.capital) === Boolean(now.capital) ? [] : [now.capital ? "Nova Prime made the capital" : "Nova Prime no longer the capital"]) });
