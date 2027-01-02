/*! Open Historia — whom he knows that is out at a pub or a club tonight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As in a colony of his (talk/where.js): those whose card says they live in the town, grown up, and out of an evening. Which place each is at goes by who they are, the day and the
// place, so it is the same whenever it is asked, nothing of it is kept, and the AI is asked and told nothing. Pure.
import { normalizeCircle, neverMet } from "./circle.js";
import { ruleNumber } from "./rules/numbers.js";
import { hisCrew } from "./space/age/crewed.js";
import { closeness, mayMeet } from "./talk/evening.js";
import { kindOf, mayStand, whereAt } from "./talk/where.js";
import { pickOf } from "./space/age/waits.js";

const EVENING = 20, fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
// Where somebody lives, as their card has it: "London", or a part of it that names it too ("Hackney, London").
const livesIn = (card, town) => String(card.where ?? "").split(/[,;]/).some((part) => fold(part) === fold(town));
/** [{ name, kind }] of those at `place` ({ id, kind }) this evening, by name. */
export const outTonight = (world, place, { town = "", date = "" } = {}) => {
  const many = ruleNumber(world, "n-out");
  if (!town || !date || !many || !(place.kind === "bar" || place.one === "Nightclub")) return [];
  const aboard = new Set(hisCrew(world).filter((one) => one.circle && one.ship).map((one) => one.circle));
  return normalizeCircle(world?.circle).people.flatMap((card) => {
    if (!livesIn(card, town) || neverMet(card) || aboard.has(card.id) || !mayStand(world, card, date)) return [];
    const kind = kindOf(card), about = whereAt({ name: card.name, kind, lives: true }, { hour: EVENING, date });
    return about?.at === "bar" && pickOf(`out ${card.name} ${date} ${place.id}`, many) === 0 && closeness(world, card.name) > 0 && mayMeet(world, card.name, date).ok ? [{ name: card.name, kind }] : [];
  }).sort((a, b) => a.name.localeCompare(b.name));
};
