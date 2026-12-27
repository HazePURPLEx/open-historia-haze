/*! Open Historia — the night's counts, to put right before they are filed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "how can we make sure it picks up stats correctly from scenes?" (HazePURPLEx, 2026-12-27; docs/integration/lust/plan.md). The game counts a scene, not
// the AI; and what neither a button nor the answer says is asked, never guessed (sceneNight.js `how.ask`). What he puts right is written on the scene's own
// beats, so that the bars, the log, the chance of a child and what is undone all go by it, and there is no second count anywhere.
//
//   finishesTonight(scene, household)            [{ at, whom, name, ask }], one for each time he finished, in order
//   askedNow(scene)                              the beat he is being asked about: { at, whom }, or null
//   withFinishAt(scene, household, at, name)     where that one was, by the Bedroom's name for it; "" where he didn't finish after all
//                                                `whom` (the last argument): with whom, where there are several
//   withHersTonight(scene, name, more)           one more of hers, on the last beat with room for it, or the last of them taken off; the scene as it was where there is none
//   withOneMore(scene, household, name)          one nobody counted, on the last beat that has none
//   nightTally(scene, household)                 [{ label, count, act }] under the Bedroom's labels; `act`: what was done, once a night, which he can switch
//   withActTonight(scene, household, label, on)
//
// Pure, and runs in bare node.
import { normalizeBedroom, whereOf } from "./bedroom.js";
import { nightByLabel, normalizeScene } from "./scene.js";
import { practicesFor } from "./sceneLedger.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const HIM = "Him"; // i18n-ignore: as a beat's `came` has him
const practicesOf = (scene, household) => practicesFor(normalizeBedroom(household?.bedroom), list(scene?.with).length || 1);
const finishesIn = (scene, household) => practicesOf(scene, household).filter((practice) => practice.finish);
const finished = (beat) => list(beat.came).includes(HIM);
// (Only a beat with contact in it, and never its opening line.)
const contact = (beat, at) => at > 0 && beat.turn?.sexual !== false;
const changed = (scene, at, change) => ({ ...scene, beats: scene.beats.map((beat, n) => (n === at ? change(beat) : beat)) });

export const finishesTonight = (raw, household) => {
  const scene = normalizeScene(raw), finishes = finishesIn(scene, household);
  return list(scene?.beats).flatMap((beat, at) => (finished(beat)
    ? [{ at, whom: beat.how?.whom || scene.with[0], name: finishes.find((practice) => beat.acts.some((act) => fold(act) === fold(practice.name)))?.name || "", ask: beat.how?.ask === true }] : []));
};
export const askedNow = (raw) => { const scene = normalizeScene(raw), at = list(scene?.beats).length - 1, beat = scene?.beats[at]; return beat?.how?.ask && finished(beat) ? { at, whom: beat.how.whom || scene.with[0] } : null; };

export const withFinishAt = (raw, household, at, name, whom = "") => {
  const scene = normalizeScene(raw), beat = scene?.beats[at], finishes = finishesIn(scene, household), practice = finishes.find((one) => fold(one.name) === fold(name));
  if (!beat || (name && !practice)) return scene;
  const { where: _where, ask: _ask, held: _held, ...how } = beat.how || {}, others = beat.acts.filter((act) => !finishes.some((one) => fold(one.name) === fold(act)));
  if (!name) return changed(scene, at, () => ({ ...beat, how, acts: others, came: beat.came.filter((who) => who !== HIM), him: Math.min(99, beat.him ?? 99) }));
  return changed(scene, at, () => ({ ...beat, how: { ...how, where: whereOf(practice), ...(scene.with.includes(whom) ? { whom } : {}) }, acts: [practice.name, ...others], came: [...new Set([HIM, ...beat.came])], him: 100 }));
};
// The last beat with contact in it that he hasn't finished in, or -1: one more can be put there.
export const roomForOne = (raw) => list(normalizeScene(raw)?.beats).findLastIndex((beat, at) => contact(beat, at) && !finished(beat));
export const withOneMore = (raw, household, name) => { const at = roomForOne(raw); return at < 0 || !name ? normalizeScene(raw) : withFinishAt(raw, household, at, name); };

// Her own, one at a time: a beat with contact that she had a part in and didn't finish in, or the last she did.
const roomOf = (scene, name) => scene.beats.findLastIndex((beat, n) => contact(beat, n) && !list(beat.came).includes(name) && !["watching", "out"].includes(list(beat.women).find((woman) => fold(woman.name) === fold(name))?.part));
export const roomForHers = (raw, name) => { const scene = normalizeScene(raw); return Boolean(scene) && roomOf(scene, name) >= 0; };
export const withHersTonight = (raw, name, more = true) => {
  const scene = normalizeScene(raw), had = (beat) => list(beat.came).includes(name);
  const at = !scene?.with.includes(name) ? -1 : more ? roomOf(scene, name) : scene.beats.findLastIndex(had);
  return at < 0 ? scene : changed(scene, at, (beat) => ({ ...beat, came: more ? [...beat.came, name] : beat.came.filter((who) => who !== name), women: list(beat.women).map((woman) => (fold(woman.name) === fold(name) ? { ...woman, pct: more ? 100 : Math.min(99, woman.pct ?? 99) } : woman)) }));
};

export const nightTally = (raw, household) => {
  const scene = normalizeScene(raw), practices = practicesOf(scene, household);
  return nightByLabel(scene, household).map(({ label, count }) => { const its = practices.filter((practice) => fold(practice.label) === fold(label)); return { label, count, act: its.length > 0 && its.every((practice) => !practice.finish) }; });
};
export const withActTonight = (raw, household, label, on) => {
  const scene = normalizeScene(raw), its = practicesOf(scene, household).filter((practice) => !practice.finish && fold(practice.label) === fold(label)), names = new Set(its.map((practice) => fold(practice.name)));
  if (!scene || !its.length) return scene;
  if (!on) return { ...scene, beats: scene.beats.map((beat) => ({ ...beat, acts: beat.acts.filter((act) => !names.has(fold(act))) })) };
  const at = scene.beats.findLastIndex(contact);
  return at < 0 || scene.beats.some((beat) => beat.acts.some((act) => names.has(fold(act)))) ? scene : changed(scene, at, (beat) => ({ ...beat, acts: [its[0].name, ...beat.acts] }));
};
