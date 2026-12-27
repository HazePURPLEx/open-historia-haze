/*! Open Historia — the night's words and its sums between nights © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rebuilt scene screen (docs/integration/the-night/README.md, HazePURPLEx, 2026-12-24). What more than one file has to
// say the same way: the words a beat keeps for how close, how fast and where, and what the days between two nights do to
// his load and to what is left in her. Imports only dates, so scene.js, expecting.js and her page can read it as well as
// the engine (sceneNight.js) without going round in a circle. Pure, and runs in bare node.
import { diffGameDays, isGameDate } from "./gameDates.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const one = (value, words) => (words.includes(value) ? value : "");

export const CLOSENESS = Object.freeze(["tease", "close", "all"]);
export const NIGHT_PACES = Object.freeze(["gentle", "steady", "hard", "rough"]);
export const WHERES = Object.freeze(["inside", "anal", "swallowed", "elsewhere"]);
export const CLOSENESS_LABEL = Object.freeze({ tease: "Tease", close: "Close", all: "All in" });
export const PACE_LABEL = Object.freeze({ gentle: "Gentle", steady: "Steady", hard: "Hard", rough: "Rough" });
// Where each closeness sits on the same scale as her comfort.
export const CLOSENESS_AT = Object.freeze({ tease: 30, close: 62, all: 95 });
// A scene from before kept one of three paces.
const PACE_BEFORE = Object.freeze({ slow: "gentle", steady: "steady", intense: "hard" });
export const paceOf = (value) => one(value, NIGHT_PACES) || PACE_BEFORE[value] || "";
export const closenessOf = (value) => one(value, CLOSENESS);

// A beat he asked for that she did not go along with: her no, her rest, her stopping there. Not one he asked for as a rest himself, or the opening. Nothing
// he set for it is kept: her last yes stands.
const HIS_REST = Object.freeze(["begin", "stop", "pause", "together", "private", "shower"]);
export const turnedDown = (beat) => beat?.turn?.sexual === false && !HIS_REST.includes(beat.turn.kind);

// A beat's `how`, tidied: only the fields that were set; null for none. `declined`: what he had asked for in one she turned down, for writing it again and for
// saying what she said no to; it is never a setting. `ask`: he finished in it and nothing says where, so he is asked (nightCounts.js) and it is counted nowhere till he says.
// `grip`: what The Grip was set to as it was played, so that switching it later moves no beat before.
export const howOf = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const how = {
    closeness: closenessOf(raw.closeness), pace: paceOf(raw.pace), position: clean(raw.position).slice(0, 60),
    where: one(raw.where, WHERES), whom: clean(raw.whom).slice(0, 80), gift: clean(raw.gift).slice(0, 120),
    ask: raw.ask === true && !one(raw.where, WHERES), held: raw.held === true, shower: raw.shower === true, protection: one(raw.protection, ["used", "none"]), grip: clean(raw.grip).toLowerCase().slice(0, 40),
    declined: raw.declined && typeof raw.declined === "object" ? howOf({ ...raw.declined, declined: null }) : null,
  };
  const kept = Object.fromEntries(Object.entries(how).filter(([, value]) => value));
  return Object.keys(kept).length ? kept : null;
};

const daysFrom = (from, to) => (isGameDate(from) && isGameDate(to) ? Math.max(0, diffGameDays(from, to)) : null);
const num = (value, low, high, other) => (value !== null && value !== "" && Number.isFinite(Number(value)) ? Math.max(low, Math.min(high, Number(value))) : other);

// --- His load -------------------------------------------------------------------------------------------
// Full after two days, 110 after four, 120 after six, by straight line between them.
export const LOAD_FULL = 100;
export const LOAD_MOST = 120;
const REFILL = Object.freeze([[0, 0], [2, 100], [4, 110], [6, LOAD_MOST]]);
const along = (rows, at, from, to) => {
  const next = rows.findIndex((row) => row[from] >= at);
  if (next < 0) return rows.at(-1)[to];
  if (next === 0) return rows[0][to];
  const [a, b] = [rows[next - 1], rows[next]];
  return a[to] + ((b[to] - a[to]) * (at - a[from])) / (b[from] - a[from]);
};
// What he holds on `date`, from what a night left (sceneKeeps.him); full where no night is kept.
export const loadOn = (him, date) => {
  const left = num(him?.load, 0, LOAD_MOST, null);
  if (left === null) return LOAD_FULL;
  const days = daysFrom(him.date, date);
  return days === null ? LOAD_FULL : along(REFILL, along(REFILL, left, 1, 0) + days, 0, 1);
};
// How much the most he can hold has grown to, in percent of what he began with.
export const MOST_START = 100;
export const MOST_EVER = 200;
export const mostOf = (him) => num(him?.most, MOST_START, MOST_EVER, MOST_START);

// --- What is left in her --------------------------------------------------------------------------------
// Half of it each night after; under 1 it is gone.
export const fillOn = (her, date) => {
  const left = num(her?.fill, 0, 100, 0);
  const days = daysFrom(her?.date, date);
  const now = days === null ? 0 : left * 0.5 ** days;
  return now < 1 ? 0 : now;
};

// --- A child --------------------------------------------------------------------------------------------
// The day's own chance (expecting.js chanceWith) by how full she is, as the whole percent that is both shown and rolled:
// 0 at an empty bar, 50 at the most. (Any chance at all is at least 1, so a number that says 0 means 0.)
export const RISK_MOST = 50;
export const riskPct = (chance, fill) => {
  const day = num(chance, 0, 1, 0), full = num(fill, 0, 100, 0);
  return day > 0 && full > 0 ? Math.max(1, Math.min(RISK_MOST, Math.round(day * (0.35 + (1.45 * full) / 100) * 100))) : 0;
};
