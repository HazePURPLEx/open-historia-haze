/*! Open Historia — what is kept of a family © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we need a family tree system i think?" (HazePURPLEx, 2026-12-28). The records under it, apart so that household.js can keep them.
//
// On a child of his (household.children), beside what was there:
//   father     who the father is, where it isn't him; adopted: true
//   died       the day they died; job: what they do; due: the day a child of theirs is due, where the story has one on the way
//   together   [{ name, sex, born, since, until, died, job, own }]  who they are and were with, the last one last. `own`: the game found them
//              (livingOn.js), and nobody else; `carded`: their card has been told of it, so that a card that says nobody any more is a parting.
// household.family: those who come after his children, one row each, never among his own children:
//   { id, name, sex, born, stopped, parents: [one or two names], adopted, died, job, due, together, notes }
//
// Pure.
import { isGameDate, normalizeGameDate } from "../gameDates.js";
import { settledRows } from "../settledRows.js";

export const SEXES = Object.freeze(["girl", "boy"]);
const TOGETHER_MOST = 8;
const list = (value) => (Array.isArray(value) ? value : []);
const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const dateOf = (value) => (isGameDate(line(value, 20)) ? normalizeGameDate(line(value, 20)) : "");
const given = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => (Array.isArray(value) ? value.length : value)));
const sexOf = (value) => (SEXES.includes(value) ? value : "");

const normalizeTogether = (raw) => (line(raw?.name, 80) ? given({
  name: line(raw.name, 80), sex: sexOf(raw.sex), born: dateOf(raw.born), since: dateOf(raw.since), until: dateOf(raw.until), died: dateOf(raw.died), job: line(raw.job, 80), own: raw.own === true, carded: raw.carded === true,
}) : null);
const lived = (raw) => ({ adopted: raw?.adopted === true, died: dateOf(raw?.died), job: line(raw?.job, 80), due: dateOf(raw?.due), together: list(raw?.together).map(normalizeTogether).filter(Boolean).slice(-TOGETHER_MOST) });
export const childsOwn = (raw) => given({ father: line(raw?.father, 80), ...lived(raw) });
const normalizeRelative = (raw) => {
  const name = line(raw?.name, 80), parents = (typeof raw?.parents === "string" ? raw.parents.split(",") : list(raw?.parents)).map((one) => line(one, 80)).filter(Boolean).slice(0, 2);
  return parents.length ? { id: line(raw.id, 60), name, ...given({ sex: sexOf(raw.sex), born: dateOf(raw.born), stopped: dateOf(raw.stopped), parents, ...lived(raw), notes: line(raw.notes, 300) }) } : null;
};
const settled = settledRows(normalizeRelative);
export const relativesOf = (raw) => list(raw).map((row) => settled(row)).filter(Boolean);

// The one they are with now, or null.
export const partnerNow = (row) => { const last = list(row?.together).at(-1); return last && !last.until && !last.died ? last : null; };
