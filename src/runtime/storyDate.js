/*! Open Historia — the story's date and the game's clock © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the Advisor's story has gone ahead of the game's clock ("spend the next 7 days developing it": the story on the
// 11th, the clock still on the 1st, and the Week Planner showing a week the plans are not in; HazePURPLEx, 2026-12-14).
// The story's date is the one its replies open on ("[2016-01-11 | Oxford]"); the Advisor and the Week Planner offer to
// catch the clock up to it with a time skip told that the chat has already told those days. Pure, and runs in bare node.
import { diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
// How far ahead the story must be to offer it: a day ahead is a chat that went on into the night.
export const CATCH_UP_DAYS = 2;

const iso = (year, month, day) => {
  const made = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return isGameDate(made) ? normalizeGameDate(made) : "";
};
const monthOf = (word) => {
  const said = String(word || "").toLowerCase();
  if (said.length < 3) return 0;
  return MONTHS.findIndex((month) => month.startsWith(said)) + 1;
};

// A whole date however it is written ("2016-01-11", "2016/01/11", "Monday 11 January 2016", "January 11, 2016"), as the game writes one. "" for none,
// for one without its year or before our era, and for one of figures alone that could be read two ways ("03/04/2016").
export const dateWritten = (value) => {
  const said = String(value ?? "").trim();
  if (/\bBCE?\b/i.test(said)) return "";
  const isoDate = said.match(/(\d{4})([-/.])(\d{1,2})\2(\d{1,2})/);
  if (isoDate) return iso(isoDate[1], isoDate[3], isoDate[4]);
  const dayFirst = said.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?([A-Za-z]{3,})\.?,?\s+(\d{3,4})/);
  if (dayFirst && monthOf(dayFirst[2])) return iso(dayFirst[3], monthOf(dayFirst[2]), dayFirst[1]);
  const monthFirst = said.match(/([A-Za-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{3,4})/);
  if (monthFirst && monthOf(monthFirst[1])) return iso(monthFirst[3], monthOf(monthFirst[1]), monthFirst[2]);
  return "";
};
// The date a reply opens on: its first line in brackets, "[2016-01-11 | …]", "[Monday 11 January 2016 | …]" or
// "[January 11, 2016 | …]". "" for none.
export const storyDateOf = (text) => {
  const first = String(text ?? "").replace(/\r/g, "").trim().split("\n")[0] || "";
  const head = first.match(/^\s*\[([^\]|]{6,60})[|\]]/);
  if (!head) return "";
  return dateWritten(head[1]);
};

// The story's date where it is CATCH_UP_DAYS or more ahead of the clock: the newest Advisor reply's that opens on a
// date. "" otherwise (none, or the clock already there or past it).
export const storyAhead = (messages, gameDate) => {
  if (!isGameDate(gameDate)) return "";
  const list = Array.isArray(messages) ? messages : [];
  for (let at = list.length - 1; at >= 0; at -= 1) {
    const message = list[at];
    if (message?.role !== "advisor" || message.scene) continue;
    const date = storyDateOf(message.text);
    if (!date) continue;
    return (diffGameDays(gameDate, date) ?? 0) >= CATCH_UP_DAYS ? date : "";
  }
  return "";
};

// The chat since the clock's day: his messages and the Advisor's replies after the last reply that opens on the
// clock's day or before it (scene cards left out), newest kept where it runs long. The time skip is never shown the
// Advisor's chat, so the note carries it.
export const catchUpTold = (messages, from, { chars = 9000 } = {}) => {
  const list = (Array.isArray(messages) ? messages : []).filter((message) => !message?.scene && (message?.role === "advisor" || message?.role === "user") && String(message.text ?? "").trim());
  let start = 0;
  for (let at = list.length - 1; at >= 0; at -= 1) {
    const date = list[at].role === "advisor" ? storyDateOf(list[at].text) : "";
    if (date && (diffGameDays(from, date) ?? 1) <= 0) { start = at + 1; break; }
  }
  const lines = list.slice(start).map((message) => `${message.role === "user" ? "He" : "Advisor"}: ${String(message.text).trim()}`);
  const kept = [];
  let used = 0;
  for (let at = lines.length - 1; at >= 0 && used < chars; at -= 1) {
    const line = lines[at].slice(0, Math.max(200, chars - used));
    kept.unshift(line);
    used += line.length;
  }
  return kept.join("\n\n");
};

// What the catching-up time skip is told (in its message, as a retry's directive is), with the chat's own telling.
export const catchUpNote = (from, to, told = "") => [
  `CATCHING UP: the player's chat with his Advisor has already told the story from ${from} to ${to}, and this time skip only brings the game's clock and the world up to it.`,
  "Keep to what that chat says happened to him and his people in those days: never tell it again or contradict it, and give him no events of his own that it did not have.",
  "Tell the rest of the world in those days as usual, and let his records, ventures and plans settle as they would.",
  told ? `The chat, as it told those days:\n<<<\n${told}\n>>>` : "",
].filter(Boolean).join(" ");

// The days from the clock to the story's date, for the time skip.
export const catchUpDays = (gameDate, date) => Math.max(0, diffGameDays(gameDate, date) ?? 0);
