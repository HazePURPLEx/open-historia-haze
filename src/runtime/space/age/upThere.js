/*! Open Historia — everybody of his who is in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For his People (Game/GameUI/people/UpThere.jsx): who leads a fleet or governs a world of his (named.js, names.js) and who works aboard his ships (crewed.js), read off the same records as their cards on
// the map of space. Nothing is told to the AI. Pure.
import { foldName } from "../../household.js";
import { JOBS, thinks } from "./crew.js";
import { hisCrew, shipCalled } from "./crewed.js";
import { jobSaid, leaderless, wantOf } from "./names.js";
import { namesNow } from "./named.js";
import { choicesOf } from "./waits.js";

/** [{ id, name, born, who, circle, page: "people" | "crew", does, says, calls }]: `page` is where their card is, `calls` whether they ask him something. Those come first, then whoever is best known, then his crews. */
export const upThere = (world) => {
  if (!world?.hisSpace?.age) return [];
  const asks = new Set(choicesOf(world).open.filter(({ kind }) => kind === "person" || kind === "stands").map(({ about }) => about));
  const row = (one, page, does, says, calls = false) => ({ id: one.id, name: one.name, born: one.born, who: one.who, circle: one.circle || "", page, does, says, calls });
  return [
    ...[...namesNow(world)].sort((a, b) => Number(asks.has(b.id)) - Number(asks.has(a.id)) || b.renown - a.renown || (a.id < b.id ? -1 : 1)).map((one) => row(one, "people", jobSaid(world, one), asks.has(one.id) ? "Asks you for something" : `Wants: ${wantOf(one).name.toLowerCase()}`, asks.has(one.id))),
    ...hisCrew(world).map((one) => row(one, "crew", one.ship ? `${JOBS[one.job].name} aboard ${shipCalled(world, one.ship)}` : `${JOBS[one.job].name}, without a ship`, one.hurt ? `Hurt, ${thinks(one).toLowerCase()}` : thinks(one))),
  ];
};
/** What one of his People does up there, or null. */
export const isUpThere = (world, name) => upThere(world).find((one) => foldName(one.name) === foldName(name)) || null;
/** Whether his People have a page for space: somebody of his is there, or a fleet waits for somebody to lead it. */
export const hasUpThere = (world) => Boolean(world?.hisSpace?.age) && (namesNow(world).length > 0 || hisCrew(world).length > 0 || leaderless(world).length > 0);
