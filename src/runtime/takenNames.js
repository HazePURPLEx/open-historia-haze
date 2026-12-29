/*! Open Historia — the names already in his life © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "is there anyway for the AI not to generate the same generic names?" (HazePURPLEx, 2026-12-12): the AI named a
// second Callum and a second Price beside the ones he already knew. The Advisor and the time skip are told the names
// the game already holds for the people in his life (his household, his inner circle and friends, the people who
// text him), so a new person gets a first name and a surname nobody there has, family aside.
//
// Pure, and runs in bare node.

import { SHIP_COMPUTER } from "./robotPeople.js";
import { normalizeHousehold } from "./household.js";
import { normalizeCircle } from "./circle.js";
import { normalizePhone } from "./phoneTexts.js";

export const TAKEN_NAMES_MOST = 160;
export const TAKEN_NAMES_CHARS = 2400;

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
// A person's name, without a title or what is said of them in brackets ("Dr Anna Kerr (his GP)" is Anna Kerr).
const personName = (value) => clean(value)
  .replace(/\s*[([].*$/, "")
  .replace(/^(mr|mrs|ms|miss|dr|prof|sir|dame|lady|lord)\.?\s+/i, "")
  .trim();

// Every name the records hold for the people in his life, once each, as they are written, newest records last.
export const takenNames = (world = {}, { player = "" } = {}) => {
  const h = normalizeHousehold(world?.household);
  const c = normalizeCircle(world?.circle);
  const phone = normalizePhone(world?.phone);
  const raw = [
    ...c.people.map((p) => p.name),
    ...h.brides.map((p) => p.name),
    ...h.girlfriends.map((p) => p.name),
    ...h.lovers.map((p) => p.name),
    ...h.children.map((p) => p.name),
    ...h.pregnancies.map((p) => p.mother),
    ...h.contacts.map((p) => p.name),
    ...h.profiles.map((p) => p.name),
    ...phone.threads.filter((t) => t.robot !== SHIP_COMPUTER).map((t) => t.author),
    // (Last, so that a long line of them takes nobody else's place.)
    ...(h.family || []).map((p) => p.name),
    ...[...h.children, ...(h.family || [])].flatMap((p) => (p.together || []).map((one) => one.name)),
  ];
  const self = personName(player).toLowerCase();
  const seen = new Set();
  const names = [];
  for (const entry of raw) {
    const name = personName(entry);
    const key = name.toLowerCase();
    if (!name || key === self || seen.has(key) || !/\p{L}/u.test(name)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
};

// i18n-ignore: the model's instructions, never shown.
export const takenNamesBlock = (world = {}, { player = "", most = TAKEN_NAMES_MOST, chars = TAKEN_NAMES_CHARS } = {}) => {
  const names = takenNames(world, { player });
  if (!names.length) return "";
  const shown = [];
  let used = 0;
  // The newest are the likeliest to be met again; an over-long list keeps those.
  for (const name of [...names].reverse()) {
    if (shown.length >= most || used + name.length + 2 > chars) break;
    shown.unshift(name);
    used += name.length + 2;
  }
  return [
    `[Names Already in ${clean(player) || "His"}${clean(player) ? "'s" : ""} Life]`,
    shown.join(", "),
    "A new person gets a first name and a surname that nobody here has, unless they are family of someone here. These people are who they are: never give their names to anyone else.",
  ].join("\n");
};
