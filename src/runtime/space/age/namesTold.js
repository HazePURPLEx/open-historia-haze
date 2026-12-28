/*! Open Historia — what the AI is told of who matters in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Switched on (dials.js TOLD.names) by the owner, who has seen the words and their size (2026-12-28, "Yes, with your picks"). One piece in the one line of
// facts (spaceLine.js), of the two best known. Whoever he has met has a card among his People, as anybody has (names.js cardOf).
// i18n-ignore: model instructions. Pure.
import { TOLD } from "./dials.js";
import { fleetNamed } from "./fleets.js";
import { postName } from "./governors.js";
import { wantOf } from "./names.js";
import { jobOf, namesNow } from "./named.js";

export const NAMES_MOST = 240;
const TWO = 2, MOOD = [[75, "very loyal"], [50, "loyal"], [25, "restless"], [0, "unhappy"]];
const saidOf = (world, one) => { const { fleet, post } = jobOf(world, one.id); return `${one.name}, ${fleet ? `admiral of his ${fleetNamed(world, fleet).name.replace(/^The /, "")}` : `governor of ${postName(world, post)}`}, renown ${Math.round(one.renown)}, ${MOOD.find(([from]) => one.loyal >= from)[1]}, ${wantOf(one).told}`; };
export const namesPiece = (world, { on = TOLD.names } = {}) => {
  if (!on) return ""; const all = namesNow(world).filter(({ id }) => { const { fleet, post } = jobOf(world, id); return fleet || post; }).sort((a, b) => b.renown - a.renown || (a.id < b.id ? -1 : 1));
  for (let many = Math.min(TWO, all.length); many > 0; many -= 1) { const text = `Known people up there: ${all.slice(0, many).map((one) => saidOf(world, one)).join("; ")}. Only the game says who rises, turns or leaves. `; if (text.length <= NAMES_MOST) return text; }
  return "";
};
