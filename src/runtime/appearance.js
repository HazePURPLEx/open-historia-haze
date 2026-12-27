/*! Open Historia — how he looks, as people see it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "an actual thing that the advisor and other NPC'S see and realise" (HazePURPLEx, 2026-12-25): his body, face, hair, marks and clothes, each
// set by him on You, Body and looks, beside the text he had (character.js `body`, never touched) and his mark out of ten (`looks`, which
// only he picks). Kept on his sheet:
//   character.appearance  { height, build, defined, face, eyes, hair, hairColour, beard, skin, dress, marks: [{ id, what, where }],
//                           log: [{ id, date, what, was }], training: { defined, build, noBuild } }
// A field holds one of the choices' keys, or words of his own or the story's. What the story changes (his hair, beard, clothes and marks, and
// nothing else) is kept in `log` with what it was, and can be put back. So is what training does (`training`: the sessions since the last
// step of each). Pure.
import { EYE_COLOURS, HAIR_COLOURS, SKINS, WARDROBE } from "../SceneMaker/js/people/names.js";

const pairs = (rows) => Object.freeze(rows.map(([key, label]) => Object.freeze({ key, label })));
const taken = (rows) => pairs(rows.map((one) => [one.key || "classic", one.label]));
export const HEIGHT = Object.freeze({ min: 120, max: 230 });
// (From least to most: training goes up them, a step at a time.)
export const BUILDS = pairs([["slim", "Slim"], ["lean", "Lean"], ["athletic", "Athletic"], ["muscular", "Muscular"], ["big", "Big"]]);
export const DEFINED = pairs([["soft", "Soft"], ["some", "A little defined"], ["defined", "Defined"], ["very", "Very defined"]]);
// The colours and hair are the scene maker's own, so that his figure can be made to match. (A face is one of the heads there, and has no word of its own: what was set here before stays as it was said.)
export const CHOICES = Object.freeze({
  build: BUILDS, defined: DEFINED, face: [], eyes: taken(EYE_COLOURS), hair: taken(WARDROBE.him.hair), hairColour: taken(HAIR_COLOURS),
  beard: pairs([["none", "Clean-shaven"], ["stubble", "Stubble"], ["short", "Short beard"], ["full", "Full beard"]]), skin: taken(SKINS),
});
export const LABELS = Object.freeze({ height: "Height", build: "Build", defined: "How defined you are", face: "Face", eyes: "Eyes", hair: "Hair", hairColour: "Hair colour", beard: "Beard", skin: "Skin", dress: "How you dress" });
const FIELDS = Object.keys(LABELS), STORY = new Set(["hair", "hairColour", "beard", "dress"]);
export const MARKS_MOST = 12, LOG_MOST = 12;
// Training he has kept: this many sessions for each step up (his yes, 2026-12-25).
export const SESSIONS = Object.freeze({ defined: 12, build: 40 });

const list = (value) => (Array.isArray(value) ? value : []);
const line = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => line(value).toLowerCase();
const mostOf = (field) => (field === "dress" ? 200 : 60);
// A choice by its key or its label, whole; else the words as they are.
const chosen = (field, value) => {
  if (field === "height") { const n = Math.round(Number(String(value ?? "").replace(/\s*cm$/i, ""))); return n >= HEIGHT.min && n <= HEIGHT.max ? n : ""; }
  const said = line(value, mostOf(field));
  return CHOICES[field]?.find((one) => fold(one.key) === fold(said) || fold(one.label) === fold(said))?.key || said;
};
export const labelOf = (field, value) => CHOICES[field]?.find((one) => one.key === value)?.label || String(value ?? "");

const markOf = (raw, n) => { const what = line(raw?.what); return what ? { id: line(raw.id, 40) || `mark-${n + 1}`, what, where: line(raw.where) } : null; };
// null where he has set nothing.
export const normalizeAppearance = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const out = Object.fromEntries(FIELDS.map((field) => [field, chosen(field, raw[field])]).filter(([, value]) => value));
  const marks = list(raw.marks).map(markOf).filter(Boolean).slice(0, MARKS_MOST);
  const log = list(raw.log).filter((one) => one && line(one.what, 200) && one.was && typeof one.was === "object").slice(-LOG_MOST).map((one, n) => ({ id: line(one.id, 40) || `look-${n + 1}`, date: line(one.date, 12), what: line(one.what, 200), was: one.was }));
  if (marks.length) out.marks = marks;
  if (log.length) out.log = log;
  const count = (value) => Math.max(0, Math.trunc(Number(value)) || 0), t = raw.training || {}, training = { ...(count(t.defined) ? { defined: count(t.defined) } : {}), ...(count(t.build) ? { build: count(t.build) } : {}), ...(t.noBuild === true ? { noBuild: true } : {}) };
  if (Object.keys(training).length) out.training = training;
  return Object.keys(out).length ? out : null;
};
export const appearanceOf = (character) => normalizeAppearance(character?.appearance) || {};

// --- Changed ------------------------------------------------------------------------------------------------------------------------
// By him, on the page: just so. `fields`: any of the above; "" clears one.
export const withAppearance = (character, fields) => ({ ...character, appearance: normalizeAppearance({ ...appearanceOf(character), ...fields }) || undefined });
// By the story, or by anything that is to be seen and put back: `what` says it. The fields it had before are kept.
export const withLogged = (character, fields, { date = "", what = "" } = {}) => {
  const had = appearanceOf(character), was = Object.fromEntries(Object.keys(fields).map((field) => [field, had[field] ?? (field === "marks" ? [] : "")]));
  const next = normalizeAppearance({ ...had, ...fields }) || {}, same = Object.keys(fields).every((field) => JSON.stringify(next[field] ?? null) === JSON.stringify(had[field] ?? null));
  if (same) return character;
  const top = list(had.log).reduce((most, one) => Math.max(most, Number(one.id.replace(/^look-/, "")) || 0), 0);
  return { ...character, appearance: normalizeAppearance({ ...next, log: [...list(had.log), { id: `look-${top + 1}`, date, what, was }] }) };
};
// One of those put back as it was, and what came after it with it only where it is the same field.
export const putBack = (character, id) => {
  const had = appearanceOf(character), one = list(had.log).find((entry) => entry.id === id);
  if (!one) return character;
  return { ...character, appearance: normalizeAppearance({ ...had, ...one.was, log: had.log.slice(0, had.log.indexOf(one)).concat(had.log.slice(had.log.indexOf(one) + 1).filter((entry) => !Object.keys(entry.was).some((field) => field in one.was))) }) || undefined };
};

// `sessions` of training kept: a step more defined for every 12 and more built for every 40, each up to its top step and never down.
// Where he hasn't said how built or defined he is, or has it in words of his own, they wait till he picks a step. { character, notes }
export const withTraining = (character, sessions, { date = "" } = {}) => {
  if (!(sessions > 0)) return { character, notes: [] };
  const had = appearanceOf(character), training = { ...had.training }, notes = [];
  let next = character;
  for (const [field, steps] of [["defined", DEFINED], ["build", BUILDS]]) {
    if (field === "build" && training.noBuild) continue;
    const at = steps.findIndex((one) => one.key === had[field]), total = (training[field] || 0) + sessions, up = at < 0 ? 0 : Math.min(steps.length - 1 - at, Math.floor(total / SESSIONS[field]));
    training[field] = at === steps.length - 1 || (up && at + up === steps.length - 1) ? 0 : total - up * SESSIONS[field];
    if (!up) continue;
    const to = steps[at + up], what = `${field === "build" ? "More built" : "More defined"}, from training: ${to.label.toLowerCase()}`;
    next = withLogged(next, { [field]: to.key }, { date, what }); notes.push(what);
  }
  return { character: withAppearance(next, { training }), notes };
};

// A record line's fields ("look set | hair: shaved | mark: a scar, left cheek"): { character, notes }. `story`: from a time skip, which may change
// what a day can change of him and never his height, build, face or skin.
export const applyLookLine = (character, fields, { date = "", story = false } = {}) => {
  const said = { ...fields, hairColour: fields.hairColour ?? fields.haircolour ?? fields.haircolor, dress: fields.dress ?? fields.clothes ?? fields.style };
  const set = Object.fromEntries(FIELDS.filter((field) => (!story || STORY.has(field)) && line(said[field])).map((field) => [field, chosen(field, said[field])]).filter(([, value]) => value));
  const had = appearanceOf(character), what = Object.entries(set).filter(([field, value]) => had[field] !== value).map(([field, value]) => `${LABELS[field].replace("How you dress", "Clothes").replace("How defined you are", "Defined")}: ${field === "height" ? `${value} cm` : labelOf(field, value)}`);
  let marks = list(had.marks);
  if (line(said.mark)) {
    const [name, ...where] = line(said.mark, 160).split(","), mark = { what: line(name), where: line(said.where || where.join(",")) };
    if (!marks.some((one) => fold(one.what) === fold(mark.what) && fold(one.where) === fold(mark.where))) { marks = [...marks, { ...mark, id: `mark-${marks.reduce((most, one) => Math.max(most, Number(one.id.replace(/^mark-/, "")) || 0), 0) + 1}` }]; what.push(`New: ${mark.what}${mark.where ? `, ${mark.where}` : ""}`); }
  }
  if (line(said.unmark)) { const gone = marks.find((one) => fold(one.what) === fold(said.unmark) || fold(`${one.what}, ${one.where}`) === fold(said.unmark)); if (gone) { marks = marks.filter((one) => one !== gone); what.push(`Gone: ${gone.what}`); } }
  if (!what.length) return { character, notes: [] };
  return { character: withLogged(character, { ...set, ...(marks !== had.marks && JSON.stringify(marks) !== JSON.stringify(list(had.marks)) ? { marks } : {}) }, { date, what: what.join("; ") }), notes: what };
};

// --- Said ---------------------------------------------------------------------------------------------------------------------------
const small = (field, value) => { const said = labelOf(field, value); return CHOICES[field]?.some((one) => one.key === value) ? said.toLowerCase() : said; };
// How he looks, in a line. `brief`: what anybody sees at a glance, for a text or a group chat. "" where he has set nothing.
// i18n-ignore: the model's words for him, never shown.
export const appearanceText = (character, { brief = false } = {}) => {
  const a = appearanceOf(character), hair = a.hair === "none" ? "head shaved" : [a.hairColour && small("hairColour", a.hairColour), a.hair && !brief ? `hair${a.hairColour ? "," : ":"} ${small("hair", a.hair)}` : a.hairColour || a.hair ? "hair" : "", brief && !a.hairColour && a.hair ? `(${small("hair", a.hair)})` : ""].filter(Boolean).join(" ");
  const bits = [
    a.height ? `${a.height} cm` : "", a.build ? small("build", a.build) : "", a.defined && !brief ? small("defined", a.defined) : "",
    hair, a.eyes ? `${small("eyes", a.eyes)} eyes` : "", a.beard ? small("beard", a.beard) : "",
    !brief && a.face ? `face: ${small("face", a.face)}` : "", !brief && a.skin ? `${small("skin", a.skin)} skin` : "",
  ].filter(Boolean);
  const marks = brief ? [] : list(a.marks).map((one) => `${one.what}${one.where ? ` (${one.where})` : ""}`);
  return [bits.length ? `${bits.join(", ")}.` : "", marks.length ? `Marks: ${marks.join(", ")}.` : "", a.dress && !brief ? `Dresses: ${a.dress}.` : ""].filter(Boolean).join(" ");
};
// His body is built (sceneHer.js counts it): by what he has set, never by a word in his text.
export const isBuilt = (character) => { const a = appearanceOf(character); return ["athletic", "muscular", "big"].includes(a.build) || ["defined", "very"].includes(a.defined); };
