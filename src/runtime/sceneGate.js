/*! Open Historia — who a scene may be with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The review of the scene screen (HazePURPLEx, 2026-12-16): it asked the model for adults only and checked nothing
// itself. Nothing of a scene is written before this says so, wherever it was started from, and it is asked again before
// every beat (AI/gameplay.js playSceneBeat). Everyone in one is a living adult whose age the game knows, none of his
// family, and never a real public figure. An age nobody has written down is asked for (GameUI/scene.jsx SceneStart).
//
// Pure, and runs in bare node.

import { ageNumber, ageOn, normalizeBorn } from "./ages.js";
import { findPerson } from "./circle.js";
import { adultByRecords, normalizeHousehold } from "./household.js";
import { cardIsFamily } from "./people.js";
import { keepsPerson } from "./person.js";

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
// The real people the world is run by, by the names its political records keep (runtime/politicalActors.js).
const publicFigures = (world, player) => {
  const found = new Set();
  const read = (node, depth) => {
    if (!node || typeof node !== "object" || depth > 5) return;
    if (Array.isArray(node)) { for (const entry of node) read(entry, depth + 1); return; }
    for (const [key, value] of Object.entries(node)) {
      if (key === "parties") continue;
      if (typeof value === "string") { if (["name", "holder", "leader", "headOfState", "headOfGovernment"].includes(key)) found.add(fold(value)); } else read(value, depth + 1);
    }
  };
  for (const polity of Object.values(world?.politicalActors?.byPolity ?? {})) read(polity?.leader ? { leader: polity.leader, government: polity.government, leadership: polity.leadership } : polity, 0);
  found.delete(fold(player));
  return found;
};

// { ok, problem, needsAge: [names] } for a scene with `names` on `date`. `problem`: why there is none, for him to read;
// `needsAge`: those whose age is on no record, where that is all that is missing.
export const sceneGate = (world, names, { date = "", player = "" } = {}) => {
  const no = (problem) => ({ ok: false, problem, needsAge: [] });
  const wanted = [...new Set(list(names).map(clean).filter(Boolean))];
  if (!wanted.length) return no("Say who the scene is with.");
  const him = bySaid(world?.character?.born, date);
  if (him === "under") return no("Scenes are for adults. Your character is under 18.");
  if (!him && keepsPerson(world)) return no("Scenes are for adults. Put your date of birth on your Character screen first.");
  const household = normalizeHousehold(world?.household);
  const real = publicFigures(world, player);
  const needsAge = [];
  for (const name of wanted) {
    const card = findPerson(world?.circle, name, { loose: false });
    const known = clean(card?.name) || name;
    const same = (record) => fold(record?.name) === fold(known) || fold(record?.name) === fold(name);
    if (real.has(fold(known)) || real.has(fold(name))) return no(`${known} is a real person, so there are no scenes with them.`);
    if (card?.status === "dead") return no(`${known} has died.`);
    if ((card && cardIsFamily(card)) || household.children.some(same)) return no(`${known} is your family.`);
    const said = [
      bySaid(card?.born, date),
      ...[...household.brides, ...household.girlfriends, ...household.profiles, ...household.lovers, ...household.contacts].filter(same).map((record) => byAge(record.age)),
    ];
    if (said.includes("under") || !adultByRecords(household, known)) return no(`${known} is under 18.`);
    if (!said.includes("adult")) needsAge.push(known);
  }
  return { ok: !needsAge.length, problem: needsAge.length ? `How old ${needsAge.length > 1 ? "are" : "is"} ${needsAge.join(" and ")}?` : "", needsAge };
};
