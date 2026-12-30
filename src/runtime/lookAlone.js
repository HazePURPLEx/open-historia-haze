/*! Open Historia — one person of his game in the scene maker, by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From somebody's page in People, and from his own on You (GameUI/editLook.jsx): the maker with nobody but them in it, to change how they look.
// Asked before it can be pressed, by the scene's own check (sceneGate.js), so the two can't disagree: whoever is Adult or Ageless by their mark there, and
// nobody else (his word, 2026-12-25 and 2026-12-27). The maker holds a man and a woman; the seat that isn't theirs is empty (`away`).
import { ageOn } from "./ages.js";
import { findPerson, plainName, withPerson } from "./circle.js";
import { bornInPower } from "./inPower/born.js";
import { inPowerNamed, inPowerWhere, realPolitician } from "./inPower/index.js";
import { officeOf, trulyLives } from "./inPower/leaders.js";
import { peopleOfHisLife } from "./phoneTexts.js";
import { sceneGate } from "./sceneGate.js";
import { supplierNamed } from "./turf/supplierList.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);
export const ADULT_ONLY = "Their card has to say Adult or Ageless first.";
export const OWN_AGE_FIRST = "Put your date of birth on the You screen first.";
const ownAge = (born, date) => { const age = ageOn(born, date); return Number.isFinite(age) && age !== null ? age : null; };
// { shown, ready, why }: whether the press is there at all, and whether it can be pressed. Where nothing says what they are, or his own age isn't known, it is asked for.
// `born`: when they were born, where that is kept somewhere else than on their card (an invented politician he hasn't met, inPower/born.js). It
// counts only while his records say nothing of their age.
// (A real politician has a portrait instead, a face and everyday clothes and in no scene, so no age is asked for: GameUI/editLook.jsx.)
export const canEditLook = (world, name, date, { born = "" } = {}) => {
  if (realPolitician(name)) return { shown: true, ready: true, why: "" };
  const his = ownAge(world?.character?.born, date);
  // (His own missing is all the check would say: whether they may be there at all is asked as if he were grown up, and he waits for his.)
  const gate = sceneGate(his === null ? { ...world, character: { ...world?.character, born: "1900-01-01" } } : world, [name], { date, ageOnly: true });
  const theirs = !gate.ok && gate.needsAge.length > 0 && born ? ownAge(born, date) : null, ok = gate.ok || (theirs !== null && theirs > 18), shown = theirs === null ? gate.ok || gate.needsAge.length > 0 : ok;   // (A year alone: over 18, so that they are it whatever the day.)
  if (his === null) return { shown, ready: false, why: OWN_AGE_FIRST };
  return { shown, ready: ok, why: ok ? "" : ADULT_ONLY };
};
// The same for anybody at all by name, wherever he meets them (their page in Power, their page in People, met or not), with what the window opens on:
// { shown, ready, why, portrait, born, origin }. `portrait`: { name, who, country } of whoever has a portrait and not the whole editor: a real politician
// (inPower/index.js), a real leader abroad (inPower/leaders.js), and somebody the record has in office of whom he has no card and nothing else is known.
// An invented politician is as old as they were written (inPower/born.js) wherever they are met; it was read in Power alone, and in People they were asked for an age.
export const lookFor = (world, name, date) => {
  const portrait = trulyLives(world, name); if (portrait) return { shown: true, ready: true, why: "", portrait, born: "", origin: portrait.country };
  const listed = inPowerNamed(name) || inPowerNamed(plainName(name)), born = listed ? bornInPower(listed.id) : "", origin = listed ? inPowerWhere(listed.name) : officeOf(world, name);
  if (origin && !listed && !findPerson(world?.circle, name, { loose: false })) return { shown: true, ready: true, why: "", portrait: { id: "", name, who: "", country: origin }, born: "", origin };
  return { ...canEditLook(world, name, date, { born }), portrait: null, born, origin };
};
export const canEditOwnLook = (born, date) => { const age = ownAge(born, date); return { shown: age === null || age >= 18, ready: age !== null && age >= 18, why: age === null ? OWN_AGE_FIRST : "" }; };

// Why somebody may be in no scene at all, however it is begun, "" where nothing says so: the scene's own check (sceneGate.js). Somebody of his life whose
// age isn't known waits for it, as on their page; a name that is nobody of his game is only a figure. (His own age is asked for first, by whatever opens the
// maker. `ageOnly`: only how they look is being made, which his family may have too. `checked`: those whoever opened it has asked the age of already.)
export const notInScenes = (world, name, date, { ageOnly = false, checked = [] } = {}) => {
  if (!fold(name) || fold(name) === fold(world?.character?.name)) return "";
  const his = ownAge(world?.character?.born, date), gate = sceneGate(his === null ? { ...world, character: { ...world?.character, born: "1900-01-01" } } : world, [name], { date, ageOnly });
  if (gate.ok) return ""; if (!gate.needsAge.length) return gate.problem;
  const theirs = findPerson(world?.circle, name, { loose: false }) || peopleOfHisLife(world).some((one) => fold(one.name) === fold(name));
  return theirs && !list(checked).some((one) => fold(one) === fold(name)) ? ADULT_ONLY : "";
};

const madeOf = (one) => { try { return typeof one?.what === "string" ? JSON.parse(one.what) : one?.what || null; } catch { return null; } };
const savedAs = (made, name) => list(made).map(madeOf).find((what) => (what?.who === "her" || what?.who === "him") && fold(what.npc) && fold(what.npc) === fold(name));
// Whether he has saved a look for them.
export const hasOwnLook = (made, name) => Boolean(savedAs(made, name));
// How his records describe somebody, in their own words: what "Describe her" in the maker opens with. "" where they say nothing.
export const describedOnCard = (world, name) => {
  const own = (rows) => list(rows).find((one) => fold(one?.name) && fold(one.name) === fold(name))?.looks, home = world?.household;
  return String(own(home?.profiles) || own(home?.girlfriends) || own(home?.brides) || "").replace(/\s+/g, " ").trim();
};
// Which of the two they are drawn as: as he made them before; "her" for a woman who is his by the records; one of the six suppliers as they are; else "" and he is asked.
export const drawnAs = (made, name, { hers = false } = {}) => {
  const was = savedAs(made, name);
  return was?.who || (hers ? "her" : "") || supplierNamed(name)?.who || "";
};
// The player's own answer to "a woman or a man?", kept on their card, so that it is asked once: "" where nobody was asked.
export const drawnOnCard = (world, name) => findPerson(world?.circle, name, { loose: false })?.drawn || "";
export const withDrawn = (world, name, drawn) => {
  const card = findPerson(world?.circle, name, { loose: false });
  return card && (drawn === "her" || drawn === "him") ? { ...world, circle: withPerson(world.circle, { ...card, drawn }) } : world;
};
// What the maker begins with (sceneMoves.js hereNow gives how they look): only them.
export const aloneIn = (here, who) => (who === "him" ? { him: here.him, her: [{ away: true }] } : { him: { away: true }, her: list(here.her).slice(0, 1) });
export const isAlone = (here) => Boolean(here?.him?.away || here?.her?.[0]?.away);
