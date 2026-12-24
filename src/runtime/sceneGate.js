/*! Open Historia — who a scene may be with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The age check of the scene screen, in code (HazePURPLEx, 2026-12-16: "i don't mind the age thing"). Everyone in a scene,
// him included, is an adult whose age the game knows; asked again before every beat (AI/gameplay.js playSceneBeat). An
// age nobody has written down is asked for once (GameUI/scene.jsx SceneStart). Nobody in one is his child or his family
// (docs/agents/adult-content.md), and somebody who truly lived has only a public life here, as the real politicians always had
// (inPower/). Nothing else is decided here: his own rules say the rest, and no other limit is added without his asking.
//
// Pure, and runs in bare node.

import { ageNumber, ageOn, normalizeBorn } from "./ages.js";
import { findPerson, kinOf } from "./circle.js";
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
// Whether anything written down says somebody is under 18 on `date`: her card, or his records of her.
export const saidUnderAge = (world, name, date = "") => ageSaid(world, name, { date }) === "under";
// Whether a child of his is who a card or a name means: by name, by the day they were born where a card has them under another,
// or by first name and year where a card has no more than the year. (Renamed on a card, or carded under a longer name, a grown
// child of his was somebody the records had never heard of: the review, 2026-12-24.)
const first = (value) => fold(value).split(" ")[0];
const isChild = (child, names, born) => {
  if (child.name && names.some((name) => fold(name) === fold(child.name))) return true;
  if (!child.born || !born) return false;
  if (child.born === born && DAY.test(born)) return true;
  const year = (value) => Number(String(value).replace(/-\d\d-\d\d$/, ""));
  return !(DAY.test(child.born) && DAY.test(born)) && Boolean(child.name) && names.some((name) => first(name) === first(child.name)) && Math.abs(year(child.born) - year(born)) <= 1;
};
const DAY = /^-?\d+-\d\d-\d\d$/;
// His family, never in one (docs/agents/adult-content.md): whoever is of his blood by their card's own word, whatever else the
// records say; and one only filed under family, or of it by marriage, unless his records have her as his already. How a card
// is grouped never keeps him from his own wife, his girlfriend or a lover.
const isHis = (household, same) => [household.brides, household.girlfriends, household.lovers, household.order, household.mirrors, household.log?.rows].some((records) => list(records).some(same))
  || list(household.cults).some((cult) => list(cult.members).some(same)) || [...household.pregnancies, ...household.children].some((record) => same({ name: record.mother }));
const isFamily = (household, card, name, same) => {
  const kin = kinOf(card || { title: name });
  return kin === "blood" || ((kin === "family" || card?.stage === "family") && !isHis(household, same));
};
// { ok, problem, needsAge: [names] } for a scene with `names` on `date`. `problem`: why there is none, for him to read;
// `needsAge`: those whose age is on no record, where that is all that is missing. `ageOnly`: their age and nothing else (a lunch
// with his mother asks it too), unless `family` says that they may be nobody of his family either, nor a real person.
export const sceneGate = (world, names, { date = "", ageOnly = false, family = !ageOnly } = {}) => {
  const no = (problem) => ({ ok: false, problem, needsAge: [] });
  const wanted = [...new Set(list(names).map(clean).filter(Boolean))];
  if (!wanted.length) return no("Say who the scene is with.");
  const robot = wanted.find((name) => robotNamed(world, name));
  if (robot) return no(`${robot} is a robot.`);
  // (Somebody who truly lived, a politician of the day or one he found: only their public life is here. foundPeople.js.)
  const real = !family ? "" : wanted.find((name) => isRealPerson(world, clean(findPerson(world?.circle, name, { loose: false })?.name) || name));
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
    const same = (record) => fold(record?.name) === fold(known) || fold(record?.name) === fold(name);
    const age = ageSaid(world, name, { date, household });
    if (family && household.children.some((child) => isChild(child, [known, name], normalizeBorn(card?.born)))) return no(`${known} is your child.`);
    if (family && isFamily(household, card, name, same)) return no(`${known} is family.`);
    if (age === "under") return no(`${known} is under 18.`);
    if (!age) needsAge.push(known);
  }
  return { ok: !needsAge.length, problem: needsAge.length ? `How old ${needsAge.length > 1 ? "are" : "is"} ${needsAge.join(" and ")}?` : "", needsAge };
};
