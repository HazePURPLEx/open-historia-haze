/*! Open Historia — the Warlord's Ledger: its records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Warlord's Ledger ("Do 1 and 2 … just call it warlords ledger", HazePURPLEx, 2026-12-12), kept on his character
// sheet (runtime/character.js normalizeCharacter: `rivals` and `turf`). Two halves:
//   rivals  the Blood Roll: each enemy, what they did to him, how it stands (dated stage by stage), what he has taken
//           from them and who stands with them;
//   turf    what he holds: what and where it is, who runs it for him (himself, one of his identities or one of his
//           people), what it pays him and how often, how it stands (dated), and who contests it.
// This module only shapes the records: filing them, paying the turf and telling the AI are runtime/warlordsLedger.js.
//
// Pure, and runs in bare node.

import { isGameDate, normalizeGameDate } from "./gameDates.js";

export const RIVAL_STATUSES = Object.freeze(["crossed", "warned", "at war", "broken", "bowed", "ended"]);
export const TURF_STATUSES = Object.freeze(["held", "contested", "lost"]);
export const LEDGER_VOICES = Object.freeze(["warlord", "architect", "paragon"]);
export const PAY_PERIODS = Object.freeze(["week", "month", "year"]);
export const LEDGER_MOST = Object.freeze({ rivals: 60, turf: 60, stages: 30 });

const oneLine = (value, most = 300) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => oneLine(value, 60).toLowerCase().replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");

// The status a word names, or `fallback`: "war" and "at-war" are "at war", "defeated" is "broken", "contest" is
// "contested", and so on.
const STATUS_WORDS = {
  rival: { war: "at war", atwar: "at war", fighting: "at war", feud: "at war", warn: "warned", threatened: "warned", cross: "crossed", crossedhim: "crossed", wronged: "crossed",
    beaten: "broken", defeated: "broken", destroyed: "broken", crushed: "broken", ruined: "broken", submitted: "bowed", yielded: "bowed", surrendered: "bowed", kneels: "bowed", bow: "bowed",
    over: "ended", done: "ended", settled: "ended", dead: "ended", gone: "ended", end: "ended", peace: "ended" },
  turf: { hold: "held", holds: "held", his: "held", owned: "held", contest: "contested", disputed: "contested", threatened: "contested", "under attack": "contested", lose: "lost", taken: "lost", gone: "lost" },
};
export const statusOf = (kind, value, fallback = "") => {
  const choices = kind === "turf" ? TURF_STATUSES : RIVAL_STATUSES;
  const said = fold(value);
  if (!said) return fallback;
  if (choices.includes(said)) return said;
  const words = STATUS_WORDS[kind === "turf" ? "turf" : "rival"];
  return words[said] || words[said.replace(/ /g, "")] || choices.find((choice) => said.startsWith(choice)) || fallback;
};
const voiceOf = (value) => (LEDGER_VOICES.includes(fold(value)) ? fold(value) : "");
const PERIOD_WORDS = { week: "week", weekly: "week", wk: "week", month: "month", monthly: "month", mo: "month", year: "year", yearly: "year", annual: "year", annually: "year", yr: "year", annum: "year" };
export const periodOf = (value) => PERIOD_WORDS[fold(value).replace(/^(a|per|each|every|an)\s+/, "")] || "";

const normalizeStage = (kind) => (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const status = statusOf(kind, raw.status);
  return status ? { date: dateOf(raw.date), status, why: oneLine(raw.why, 200) } : null;
};

export const normalizeRival = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const name = oneLine(raw.name, 100);
  if (!name) return null;
  return {
    id: oneLine(raw.id, 60),
    name,
    // Who they are: "a gang boss in Hackney", "a rival security firm".
    who: oneLine(raw.who, 200),
    // What they did to him.
    wronged: oneLine(raw.wronged, 300),
    status: statusOf("rival", raw.status, "crossed"),
    stages: list(raw.stages).map(normalizeStage("rival")).filter(Boolean).slice(-LEDGER_MOST.stages),
    // What he has taken from them, and who stands with them.
    taken: oneLine(raw.taken, 300),
    allies: oneLine(raw.allies, 200),
    voice: voiceOf(raw.voice) || "warlord",
    notes: oneLine(raw.notes, 400),
  };
};

export const normalizeTurf = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const name = oneLine(raw.name, 100);
  if (!name) return null;
  const pays = Number(raw.pays);
  return {
    id: oneLine(raw.id, 60),
    name,
    // What it is (streets, a club, a port, a contract) and where.
    kind: oneLine(raw.kind, 80),
    where: oneLine(raw.where, 120),
    // The whole area of a city it is (turf/areas.js), which the map shows.
    ...(oneLine(raw.area, 60) ? { area: oneLine(raw.area, 60) } : {}),
    // Who runs it for him: "" for himself, one of his identities, or one of his people.
    runBy: oneLine(raw.runBy, 100),
    pays: Number.isFinite(pays) && pays > 0 ? Math.round(pays * 100) / 100 : 0,
    per: periodOf(raw.per) || "month",
    status: statusOf("turf", raw.status, "held"),
    stages: list(raw.stages).map(normalizeStage("turf")).filter(Boolean).slice(-LEDGER_MOST.stages),
    // Who contests it: a name on the Blood Roll, or anyone.
    contestedBy: oneLine(raw.contestedBy, 100),
    notes: oneLine(raw.notes, 400),
  };
};

// `record` moved to `status` on `date` for `why`: a dated stage, only when the status changed (or it has none yet).
export const withStage = (kind, record, status, { date = "", why = "" } = {}) => {
  const now = statusOf(kind, status);
  if (!record || !now) return record;
  if (now === record.status && record.stages.length) return why && !record.stages.at(-1).why && record.stages.at(-1).status === now
    ? { ...record, stages: [...record.stages.slice(0, -1), { ...record.stages.at(-1), why: oneLine(why, 200) }] }
    : record;
  return { ...record, status: now, stages: [...record.stages, { date: dateOf(date), status: now, why: oneLine(why, 200) }].slice(-LEDGER_MOST.stages) };
};
