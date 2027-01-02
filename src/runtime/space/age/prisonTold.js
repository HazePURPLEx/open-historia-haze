/*! Open Historia — what the AI is told while he sits in a prison, and the day it says he is out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An Action happens as he wrote it, an escape too: but only whoever writes the skip knows that one of his Actions got him out. So a skip is told these sentences, and its answer has a place for the day
// (gameplaySchemas.js withPlayerRecords), only while he is held (held.js); in every other skip neither is there. The owner chose this and saw the words (31 December 2026). What comes of it is prison.js
// withEscape's, as with every other way out. Nothing here reads his words or the story's.
// i18n-ignore: model instructions. Pure.
import { compareGameDates, isGameDate } from "../../gameDates.js";
import { dateWritten } from "../../storyDate.js";
import { heldOn } from "./held.js";
import { POWERS } from "./others.js";
import { longSaid, withEscape } from "./prison.js";

/** The sentences for a skip that begins on that day, or "". */
export const prisonLine = (world, date) => {
  const held = heldOn(world, date); if (!held) return "";
  const people = (POWERS[held.people]?.name || "another people").replace(/^The /, "the "), killed = held.killed === 1 ? "1 person" : `${held.killed} people`, left = longSaid(held.days);
  return [`He is held in the prison of ${people}${held.killed ? ` for killing ${killed}` : ""}, with ${left} still to serve.`,
    "If one of his Actions gets him out, it happens exactly as he wrote it: give the day he is out as prisonEscape (YYYY-MM-DD). Otherwise leave prisonEscape out."].join(" ");
};
/** What the answer said, as a day of that time; "" where it said none, or one that is still to come. */
export const outOn = (said, { from, to }) => {
  const text = typeof said === "string" ? said.trim() : "", day = isGameDate(text) ? text : dateWritten(text); if (!day || compareGameDates(day, to) > 0) return "";
  return compareGameDates(day, from) < 0 ? from : day;
};
/** The world with him out from the day the answer said; the same world where he isn't held or it said none. { world, says }. */
export const withWrittenEscape = (world, said, { from, to }) => { const day = outOn(said, { from, to }); return day && heldOn(world, day) ? withEscape(world, { way: "written" }, { date: day }) : { world, says: [] }; };
