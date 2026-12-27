/*! Open Historia — whether anybody of his, or a laboratory, is at a named place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the research that can only be begun where it is about something (techsMore.js, the line Places): Titan's seas, a dead star, the middle of the
// galaxy. A place is a key of places.js ("saturn"), "star:<key>" for any world round a star, or "great:<key>" for one of the great places of the
// galaxy (galaxyShape.js). Anybody counts: a base with people or a laboratory, a colony, a crew of his while it is there, and himself. Pure.
import { baseOn, handedOver, normalizeSpace } from "../atWork.js";
import { reached } from "./galaxy.js";
import { coloniesOf } from "./standing.js";
import { heIsOn } from "./whereHe.js";

const fits = (key) => (key.startsWith("star:") ? (place) => String(place).startsWith(`p:${key.slice(5)}:`) : (place) => place === key);
export const anybodyAt = (world, key, date = "") => {
  if (!world?.hisSpace) return false;
  if (key.startsWith("great:")) return Boolean(reached(world, key.slice(6), date));
  const space = normalizeSpace(world.hisSpace), now = date || space.on, is = fits(key);
  return space.bases.some((base) => { const on = is(base.place) && !handedOver(base, now) && baseOn(base, now); return Boolean(on && (on.people || on.parts.lab)); })
    || coloniesOf(world, now).some((one) => is(one.place) && one.people > 0)
    || space.craft.some((one) => one.kind === "crew" && is(one.to) && one.due <= now && (!one.back || now < one.back.left)) || is(heIsOn(world, now));
};
// The first day after `from` on which a base opens there, is sent people or a laboratory, or a crew comes down: "" where nothing is on its way. (What the
// parts of the space age bring, a colony or a region or himself, comes on a day of theirs.)
export const nextThere = (world, key, from) => {
  if (key.startsWith("great:") || !world?.hisSpace) return "";
  const space = normalizeSpace(world.hisSpace), is = fits(key);
  return [...space.bases.filter((base) => is(base.place)).flatMap((base) => [base.since, ...base.adds.filter((one) => one.what === "lab" || one.what === "people").map((one) => one.on)]), ...space.craft.filter((one) => one.kind === "crew" && is(one.to)).map((one) => one.due)].filter((day) => day > from).sort()[0] || "";
};
