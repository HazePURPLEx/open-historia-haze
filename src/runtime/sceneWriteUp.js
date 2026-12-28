/*! Open Historia — a night's words, written on to it once it is filed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scene's night was filed only when the AI had written it up, so what he had done hung on a request that could fail, or that he could walk away from
// (HazePURPLEx, 2026-12-24: "it works correctly with other scenes / updating stats"). Now AI/gameplay.js endScene files everything counted the moment he presses
// End, and asks for the words after. Here is where they go:
//
//   withWordsOf       how each of them feels now, what he found out, her word on him, on the night's records as they stand
//   withMoreOfChange  what was added, in the night's own record change, so that one Undo takes back the numbers and the words
//
// Nothing here counts anything: a number the night brought is never brought twice. Pure, and runs in bare node.
import { bookOwner } from "./dicksBook.js";
import { withReview } from "./dicksBookRecords.js";
import { normalizeHousehold, withSceneTrait } from "./household.js";
import { normalizeRecordChanges, withRecordChange } from "./recordChanges.js";
import { sceneHappened } from "./scene.js";
import { SIZE_TASTE, easeAfter } from "./sceneEase.js";
import { withSceneLeft } from "./sceneHer.js";
import { withoutAgeSlips } from "./ageSlips.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const same = (a, b) => Boolean(clean(a)) && clean(a).toLowerCase() === clean(b).toLowerCase();
const profileOf = (household, name) => list(household?.profiles).find((profile) => same(profile?.name, name)) || null;

// `told`: the write-up's `women`. `before`: his household as it stood before the night, which how used to him she is was worked out from.
export const withWordsOf = (world, scene, told, { before = null } = {}) => {
  // (What she feels, likes and is: sceneHer.js, as for a scene where nothing happened, so that none of the night is counted again.)
  const next = withoutAgeSlips(world, withSceneLeft(world, scene, told, { happened: false }), String(scene?.started || "")).world;
  if (!sceneHappened(scene)) return next;
  let household = normalizeHousehold(next.household);
  for (const name of scene.with) {
    const first = name.split(" ")[0], sharesIt = scene.with.filter((other) => same(other.split(" ")[0], first)).length > 1;
    const said = list(told).find((row) => same(row?.name, name)) || (sharesIt ? null : list(told).find((row) => same(row?.name, first))) || {};
    const size = clean(said.size).toLowerCase(), profile = profileOf(household, name), was = profileOf(before, name) || { name };
    // Her word on his size, where it was not known: it has its part in how used to him tonight left her.
    if (Object.hasOwn(SIZE_TASTE, size) && profile && !profile.size) {
      const counted = easeAfter(was, scene);
      household = withSceneTrait(household, name, { ...profile, size, ...(profile.ease === counted ? { ease: easeAfter({ ...was, size }, scene) } : {}) });
    }
    if (bookOwner(next) && (clean(said.verdict) || clean(said.firstSight))) household = { ...household, dick: withReview(household.dick, { name, says: clean(said.verdict), first: clean(said.firstSight), date: scene.started }) };
  }
  return { ...next, household };
};

// `first`: the world as it stood before the change `id` was made. `was`, `now`: before and after what is being added to it. Its place in the history stays, and
// so does the snapshot it has: only what it did not touch before is put with it, as it was at the first.
export const withMoreOfChange = (first, was, now, id, { player = "" } = {}) => {
  const entries = normalizeRecordChanges(was?.recordChanges), entry = entries.find((row) => row.id === id);
  if (!entry || entry.undone) return null;
  const alone = (from) => normalizeRecordChanges(withRecordChange(from, { ...now, recordChanges: [] }, { id, player })?.recordChanges)[0];
  const added = alone(was), whole = alone(first);
  if (!added) return { ...now, recordChanges: entries };
  const snapshot = { ...entry.snapshot };
  for (const key of added.sections) {
    if (!snapshot[key]) { if (whole?.snapshot?.[key]) snapshot[key] = whole.snapshot[key]; continue; }
    const parts = added.snapshot?.[key]?.__parts, had = snapshot[key].__parts, from = whole?.snapshot?.[key]?.__parts;
    if (parts && had && from) snapshot[key] = { __parts: { ...Object.fromEntries(Object.keys(parts).filter((part) => Object.hasOwn(from, part)).map((part) => [part, from[part]])), ...had } };
  }
  const stats = { ...entry.stats };
  for (const [path, [before, after]] of Object.entries(added.stats || {})) stats[path] = [stats[path] ? stats[path][0] : before, after];
  const more = { ...entry, notes: [...new Set([...entry.notes, ...added.notes.filter((note) => note !== "Records changed")])], ...(entry.sheet || added.sheet ? { sheet: [...new Set([...(entry.sheet || []), ...(added.sheet || [])])] } : {}), sections: [...new Set([...entry.sections, ...added.sections])], stats, ...(entry.snapshot ? { snapshot } : {}) };
  return { ...now, recordChanges: entries.map((row) => (row.id === id ? more : row)) };
};
