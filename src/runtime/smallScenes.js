/*! Open Historia — which small moving picture goes beside a scene © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "for all of these, do you think you can create me small tiny animations … they dont need to be doing much just the visual cue" (HazePURPLEx,
// 2026-12-24): a small moving picture beside the scene screen, which changes with the position he presses and with how far the night has got.
// The pictures (src/SceneMaker/js/small) only ever show two adults close, holding, kissing, asleep, or the room: the story carries the rest.
//
// A position has its own picture by its exact name; one that a scenario adds under a name of its own always gets the same one of the
// general ones. Nothing here is sent to his AI. Pure.
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim(), fold = (value) => clean(value).toLowerCase(), list = (value) => (Array.isArray(value) ? value : []);
export const PICTURE_OF = Object.freeze({
  missionary: "above-him", cowgirl: "above-her", spooning: "behind", lotus: "lap", "standing/against the wall": "wall", "edge of the bed": "edge",
  "legs over shoulders": "tight", doggy: "shoulder", "prone bone": "back", "reverse cowgirl": "lean-back", blowjob: "her-kisses", "going down on her": "his-kisses",
  69: "over", "eating her ass": "nape", anal: "back-near", rough: "facing", "under orders": "fingers",
});
// While nothing is chosen: a few for each part of the night, changing with every exchange.
export const PICTURES_AT = Object.freeze({ mood: ["sofa", "glasses", "dance"], close: ["first-kiss", "hug", "edge"], together: ["above-him", "facing", "above-her", "behind"], peak: ["lamp", "brow", "rain", "candle", "city"], after: ["chest", "floor", "asleep", "morning"] });
const GENERAL = Object.freeze(["facing", "brow", "over", "fingers", "tight", "nape"]);
const seedOf = (text) => [...text].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 7);
// asked: what he has done so far, oldest first; step: how far the night has got; practices: the Bedroom's; beats: how many exchanges.
export const pictureFor = ({ step = "mood", asked = [], practices = [], beats = 0 } = {}) => {
  const at = PICTURES_AT[step] || PICTURES_AT.mood, usual = at[Math.max(0, beats - 1) % at.length]; if (step === "after") return usual;
  const names = new Set(list(practices).filter((practice) => !practice?.finish).map((practice) => fold(practice?.name))), chosen = list(asked).map((move) => fold(clean(move).split(": ")[0])).filter((move) => names.has(move)).at(-1);
  return chosen ? PICTURE_OF[chosen] || GENERAL[seedOf(chosen) % GENERAL.length] : usual;
};
