/*! Open Historia — what his three forms keep of his women: the records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His three forms each keep a ledger (warlordsLedger.js, affairs.js shadowLedgerOf, paragonsLedger.js). From 2026-12-17
// each keeps his women as well, in its own way (HazePURPLEx, 2026-12-17: "think about what the warlord would want his
// partners to do", "in this same vein what would the architect want", "I want the paragon to be the worst of the 3"):
//
//   Warlord    order     what he tells her to do; photo (one nude, one during sex, one of The Claim) and video; tattoo
//   Architect  terms     an arrangement: what he offers, what she agreed to; trying: that they are trying for a child;
//                        training: Deep, Control and Stamina, each by the nights they worked on it
//   Paragon    says      what he has told her; piercing: the ones he asks for
//
// One flat list, household.forms: { id, kind, name, what, status, date, said, place, skills? }. She answers every one of
// them herself: "asked" until she has. Import-free but for dates.
import { isGameDate, normalizeGameDate } from "./gameDates.js";

export const FORMS_MOST = 600;
export const FORM_OF = Object.freeze({ order: "warlord", photo: "warlord", video: "warlord", tattoo: "warlord", terms: "architect", trying: "architect", training: "architect", says: "paragon", piercing: "paragon",
  // (No ledger's: what she has been wanting to try with him, on his voice's page and the scene screen.)
  fantasy: "" });
export const FORM_KINDS = Object.freeze(Object.keys(FORM_OF));
export const SHOTS = Object.freeze(["nude", "during", "claim"]);
export const SHOT_LABEL = Object.freeze({ nude: "Nude", during: "During sex", claim: "The Claim" });
export const PIERCINGS = Object.freeze(["tongue", "nipples", "clit hood", "navel", "nose", "ears"]);
// What an entry comes to once she has said yes and it is so.
const DONE = { order: "done", photo: "taken", video: "taken", tattoo: "done", piercing: "done", terms: "agreed", trying: "trying" };
export const doneOf = (kind) => DONE[kind] || "done";
const STATUSES = {
  order: ["asked", "agreed", "refused", "done"], photo: ["asked", "agreed", "refused", "taken"], video: ["asked", "agreed", "refused", "taken"],
  tattoo: ["asked", "agreed", "refused", "done"], piercing: ["asked", "agreed", "refused", "done"],
  terms: ["asked", "agreed", "refused", "ended"], trying: ["asked", "trying", "refused", "ended"], training: ["asked", "agreed", "refused", "ended"], says: ["said"], fantasy: ["wanted", "done"],
};
export const statusesOf = (kind) => STATUSES[kind] || [];
const STATUS_WORDS = { offered: "asked", ordered: "asked", waiting: "asked", pending: "asked", yes: "agreed", accepted: "agreed", said: "said", no: "refused", declined: "refused", complete: "done", completed: "done", finished: "done", obeyed: "done", got: "done", made: "taken", filmed: "taken", recorded: "taken", sent: "taken", stopped: "ended", over: "ended", off: "ended" };
export const statusOfForm = (kind, value) => {
  const said = String(value ?? "").trim().toLowerCase();
  const word = STATUS_WORDS[said] || said;
  const list = statusesOf(kind);
  if (list.includes(word)) return word;
  if (["done", "taken", "agreed"].includes(word) && list.includes(doneOf(kind))) return doneOf(kind);
  if (word === "agreed" && kind === "trying") return "trying";
  return "";
};

// --- Training -------------------------------------------------------------------------------------
export const SKILLS = Object.freeze(["deep", "control", "stamina"]);
export const SKILL_LABEL = Object.freeze({ deep: "Deep", control: "Control", stamina: "Stamina" });
export const SKILL_MEANS = Object.freeze({ deep: "taking all of him, with her mouth and otherwise", control: "holding back, and finishing when he says", stamina: "keeping going, round after round" });
// How far along she is, by the nights they worked on it.
export const SKILL_STEPS = Object.freeze([["not started", 0], ["learning", 1], ["good", 3], ["his", 7]]);
export const skillWord = (times) => SKILL_STEPS.filter(([, from]) => (times || 0) >= from).at(-1)[0];
export const skillNext = (times) => { const next = SKILL_STEPS.find(([, from]) => from > (times || 0)); return next ? { word: next[0], left: next[1] - (times || 0) } : null; };

// --- The records ----------------------------------------------------------------------------------
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const shotOf = (value) => { const said = fold(value); return SHOTS.find((shot) => said === shot || said === fold(SHOT_LABEL[shot])) || (/claim|face/.test(said) ? "claim" : /during|sex/.test(said) ? "during" : "nude"); };
export const normalizeForm = (raw, index = 0) => {
  const kind = FORM_KINDS.includes(raw?.kind) ? raw.kind : "";
  const name = oneLine(raw?.name, 80);
  if (!kind || !name) return null;
  const what = kind === "photo" ? shotOf(raw.what) : oneLine(raw.what, 240);
  if (!what && !["trying", "training", "video"].includes(kind)) return null;
  return {
    id: oneLine(raw.id, 60) || `form-${index + 1}-${kind}`, kind, name, what,
    status: statusOfForm(kind, raw.status) || statusesOf(kind)[0], date: dateOf(raw.date), said: oneLine(raw.said, 240),
    ...(oneLine(raw.place, 120) ? { place: oneLine(raw.place, 120) } : {}),
    ...(kind === "training" ? { skills: Object.fromEntries(SKILLS.map((key) => [key, Math.min(99, Math.max(0, Math.trunc(Number(raw.skills?.[key]) || 0)))])) } : {}),
  };
};
// One of each shot of a woman, one training, one trying; the latest stands.
const oneOf = (entry) => (entry.kind === "photo" ? `photo|${entry.what}|${fold(entry.name)}` : ["training", "trying"].includes(entry.kind) ? `${entry.kind}|${fold(entry.name)}` : entry.id);
export const normalizeForms = (raw) => {
  const ids = new Set();
  const made = (Array.isArray(raw) ? raw : []).map(normalizeForm).filter(Boolean).map((entry) => {
    let { id } = entry;
    while (ids.has(id)) id = `${id}x`;
    ids.add(id);
    return { ...entry, id };
  });
  return [...new Map(made.map((entry) => [oneOf(entry), entry])).values()].slice(-FORMS_MOST);
};
const newId = () => `form-${globalThis.crypto?.randomUUID?.().slice(0, 8) || Math.random().toString(36).slice(2, 10)}`;
export const withForm = (forms, entry) => {
  const now = normalizeForms(forms);
  const made = normalizeForm({ ...entry, id: entry?.id || newId() });
  if (!made) return now;
  const key = oneOf(made);
  const at = now.findIndex((one) => one.id === made.id || oneOf(one) === key);
  return normalizeForms(at < 0 ? [...now, made] : now.map((one, index) => (index === at ? { ...made, id: one.id } : one)));
};
export const withoutForm = (forms, id) => normalizeForms(forms).filter((entry) => entry.id !== id);
// The one an entry is about: the same kind and woman, and for an order, a piece of ink or metal the same thing.
export const findForm = (forms, kind, name, what = "") => {
  const mine = normalizeForms(forms).filter((entry) => entry.kind === kind && fold(entry.name) === fold(name));
  if (["training", "trying"].includes(kind)) return mine[0] || null;
  if (kind === "photo") return mine.find((entry) => entry.what === shotOf(what)) || null;
  const exact = mine.findLast((entry) => fold(entry.what) === fold(what));
  if (exact || (what && kind !== "video")) return exact || null;
  return mine.findLast((entry) => entry.status === "asked" || entry.status === "agreed") || mine.at(-1) || null;
};
export const formsOf = (forms, name) => normalizeForms(forms).filter((entry) => fold(entry.name) === fold(name));
// A night they worked on one of them.
export const withTrained = (forms, name, skill, { date = "", times = 1 } = {}) => {
  if (!SKILLS.includes(skill)) return normalizeForms(forms);
  const was = findForm(forms, "training", name);
  return withForm(forms, { ...(was || { kind: "training", name }), status: "agreed", date, skills: { ...(was?.skills || {}), [skill]: (was?.skills?.[skill] || 0) + times } });
};
