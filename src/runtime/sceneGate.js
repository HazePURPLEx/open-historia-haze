/*! Open Historia — who a scene may be with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The age check of the scene screen, in code (HazePURPLEx, 2026-12-16: "i don't mind the age thing"). Everyone in a scene,
// him included, is an adult whose age the game knows; asked again before every beat (AI/gameplay.js playSceneBeat). An
// age nobody has written down is asked for once (GameUI/scene.jsx SceneStart). Nothing else is decided here: his own
// rules say the rest, and no other limit is added without his asking, but that somebody who truly lived has only a public life here, as the
// real politicians always had (inPower/).
//
// Pure, and runs in bare node.

import { ageNumber, ageOn, normalizeBorn } from "./ages.js";
import { findPerson } from "./circle.js";
import { isRealPerson } from "./foundPeople.js";
import { adultByRecords, normalizeHousehold } from "./household.js";
import { keepsPerson } from "./person.js";
import { robotNamed } from "./robotPeople.js";

export const ADULT = 18;
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();

// What a birth date or an age says: "adult", "under", or "" where it does not settle it. A year alone is the age they
// turn that year, so someone turning 18 may still be 17.
const bySaid = (born, date) => {
  const kept = normalizeBorn(born);
  const age = ageOn(kept, date);
  if (age === null) return "";
  if (age < ADULT) return "under";
  return /^-?\d+$/.test(kept) && age === ADULT ? "" : "adult";
};
const byAge = (value) => {
  const age = ageNumber(value);
  return age === null ? "" : age < ADULT ? "under" : "adult";
};
// Whether anything written down says somebody is under 18 on `date`: her card, or his records of her.
export const saidUnderAge = (world, name, date = "") => {
  const household = normalizeHousehold(world?.household), card = findPerson(world?.circle, name, { loose: false }), names = [clean(card?.name), clean(name)].filter(Boolean).map(fold);
  return [bySaid(card?.born, date), ...[...household.brides, ...household.girlfriends, ...household.profiles, ...household.lovers, ...household.contacts].filter((record) => names.includes(fold(record?.name))).map((record) => byAge(record.age))].includes("under") || !adultByRecords(household, clean(card?.name) || clean(name));
};
// What the records say of somebody's age on a day: "under" 18, "adult", or "" where none of them settles it.
export const ageSaid = (world, name, { date = "", household = normalizeHousehold(world?.household) } = {}) => {
  const card = findPerson(world?.circle, name, { loose: false }), known = clean(card?.name) || name;
  const same = (record) => fold(record?.name) === fold(known) || fold(record?.name) === fold(name);
  const said = [
    bySaid(card?.born, date),
    ...[...household.brides, ...household.girlfriends, ...household.profiles, ...household.lovers, ...household.contacts].filter(same).map((record) => byAge(record.age)),
  ];
  return said.includes("under") || !adultByRecords(household, known) ? "under" : said.includes("adult") ? "adult" : "";
};
// { ok, problem, needsAge: [names] } for a scene with `names` on `date`. `problem`: why there is none, for him to read;
// `needsAge`: those whose age is on no record, where that is all that is missing.
export const sceneGate = (world, names, { date = "", ageOnly = false } = {}) => {
  const no = (problem) => ({ ok: false, problem, needsAge: [] });
  const wanted = [...new Set(list(names).map(clean).filter(Boolean))];
  if (!wanted.length) return no("Say who the scene is with.");
  const robot = wanted.find((name) => robotNamed(world, name));
  if (robot) return no(`${robot} is a robot.`);
  // (Somebody who truly lived, a politician of the day or one he found: only their public life is here. foundPeople.js.)
  const real = ageOnly ? "" : wanted.find((name) => isRealPerson(world, clean(findPerson(world?.circle, name, { loose: false })?.name) || name));
  if (real) return no(`${real} is a real person: only their public life is here.`);
  const him = bySaid(world?.character?.born, date);
  if (him === "under") return no("Scenes are for adults. Your character is under 18.");
  if (!him && keepsPerson(world)) return no("Scenes are for adults. Put your date of birth on the You screen first.");
  const household = normalizeHousehold(world?.household);
  const needsAge = [];
  for (const name of wanted) {
    const card = findPerson(world?.circle, name, { loose: false });
    const known = clean(card?.name) || name;
    if (!ageOnly && card && household.personal?.some(r => r.id === card.id && r.paused)) return no(known + " has declined.");
    const age = ageSaid(world, name, { date, household });
    if (age === "under") return no(`${known} is under 18.`);
    if (!age) needsAge.push(known);
  }
  return { ok: !needsAge.length, problem: needsAge.length ? `How old ${needsAge.length > 1 ? "are" : "is"} ${needsAge.join(" and ")}?` : "", needsAge };
};
