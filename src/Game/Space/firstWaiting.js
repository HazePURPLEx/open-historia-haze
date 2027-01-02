/*! Open Historia — where the first thing that waits for him in space is answered © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The number on the map's Space button counts what he is asked to decide (waits.js) and what countries ask of him (programmes.js). A press goes to the first of
// them: what can't wait for ever before the rest, as on the Earth's own card (Choices.jsx). In the words of openSpace; null where nothing waits.
import { asksOf } from "../../runtime/space/age/programmes.js";
import { choicesOf } from "../../runtime/space/age/waits.js";
import { rivalsWaiting } from "../../runtime/space/owners/waits.js";

export const firstWaiting = (world) => {
  if (rivalsWaiting(world).some(({ stops }) => stops)) return {};
  const { open } = choicesOf(world), first = open.find(({ stops }) => stops) || open[0], [ask] = asksOf(world);
  // (All but the factions' stand first on the Earth's card, where the map opens by itself.)
  return first ? (first.kind === "faction" ? { factions: true, craft: first.about } : {}) : ask ? { others: true, craft: ask.country } : rivalsWaiting(world).length ? {} : null;
};
