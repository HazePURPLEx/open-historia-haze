/*! Open Historia — one person of his game in the scene maker, by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From somebody's page in People, and from his own on You (GameUI/editLook.jsx): the maker with nobody but them in it, to change how they look.
// Asked before it can be pressed, by the scene's own check (sceneGate.js): a grown-up by their records, and nothing else (his word, 2026-12-25). The maker holds a man and a woman; the seat that isn't theirs is empty (`away`).
import { ageOn } from "./ages.js";
import { realPolitician } from "./inPower/index.js";
import { sceneGate } from "./sceneGate.js";
import { supplierNamed } from "./turf/supplierList.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);
export const ADULT_ONLY = "Put their age on their card first.";
export const OWN_AGE_FIRST = "Put your date of birth on the You screen first.";
const ownAge = (born, date) => { const age = ageOn(born, date); return Number.isFinite(age) && age !== null ? age : null; };
// { shown, ready, why }: whether the press is there at all, and whether it can be pressed. An age that isn't known, theirs or his, is asked for.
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
export const canEditOwnLook = (born, date) => { const age = ownAge(born, date); return { shown: age === null || age >= 18, ready: age !== null && age >= 18, why: age === null ? OWN_AGE_FIRST : "" }; };

// Why somebody may be in no scene at all, however it is begun, "" where nothing says so: the scene's own check (sceneGate.js). An age that isn't known is
// asked for where a scene of the story begins. (His own is asked for first, by whatever opens the maker. `ageOnly`: only how they look is being made, which his family may have too.)
export const notInScenes = (world, name, date, { ageOnly = false } = {}) => {
  if (!fold(name) || fold(name) === fold(world?.character?.name) || !ageOn(world?.character?.born, date)) return "";
  const gate = sceneGate(world, [name], { date, ageOnly });
  return gate.ok || gate.needsAge.length ? "" : gate.problem;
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
// What the maker begins with (sceneMoves.js hereNow gives how they look): only them.
export const aloneIn = (here, who) => (who === "him" ? { him: here.him, her: [{ away: true }] } : { him: { away: true }, her: list(here.her).slice(0, 1) });
export const isAlone = (here) => Boolean(here?.him?.away || here?.her?.[0]?.away);
