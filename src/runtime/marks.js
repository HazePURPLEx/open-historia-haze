/*! Open Historia — Adult, Child or Ageless on everybody's name © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "can we just mark all NPC's as adult child / timeline by default and then you can find out there age if you know them more?" (HazePURPLEx, 2026-12-27).
// What somebody is, for him to read. WHAT IT COMES TO IS NOT DECIDED HERE: sceneGate.js markOf is the one answer, for how they look and for scenes alike,
// from the age on their records, or where there is none from the fact on their card (ages.js `grown`). Their age itself he learns as he gets to know them
// (circle.js knowsAge); till then the game has it and he sees the mark. Pure.
import { ageNow, ageOn } from "./ages.js";
import { findPerson, knowsAge } from "./circle.js";
import { normalizeHousehold } from "./household.js";
import { markOf } from "./sceneGate.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
export const MARK_LABEL = Object.freeze({ adult: "Adult", child: "Child", ageless: "Ageless" });
// (A child of his is his child to every check there is, however old, and so is a grandchild. What is written on their name goes by their age: a grown son is an adult.)
const grownChild = (world, name, date) => {
  const household = normalizeHousehold(world?.household), his = [...household.children, ...(household.family || [])].filter((one) => fold(one.name) === fold(name));
  if (!his.length) return "child";
  const rest = markOf(world, name, { date, household: { ...household, children: household.children.filter((one) => !his.includes(one)), family: (household.family || []).filter((one) => !his.includes(one)) } });
  return rest === "child" || his.every((one) => (ageOn(one.born, date) ?? 0) >= 18) ? rest || "adult" : "child";
};
// The mark on somebody's name: "adult", "child", "ageless", or "" where nobody has said and he may be asked.
export const markShown = (world, name, date = "") => { const mark = markOf(world, name, { date }); return mark === "child" ? grownChild(world, name, date) : mark; };
export const markLabel = (world, name, date = "") => MARK_LABEL[markShown(world, name, date)] || "";
// After a name, in a few characters: the age he knows of them, else their mark.
export const ageSeen = (world, name, date = "") => {
  const card = findPerson(world?.circle, name, { loose: false }), age = knowsAge(card) ? ageNow(card, date) : null;
  return age === null ? markLabel(world, name, date) : String(age);
};
