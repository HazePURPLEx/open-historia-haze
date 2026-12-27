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
// While nothing is chosen: a few for each part of the night, changing with every exchange. (`after`: he has finished, and the night goes on; `end`: it is over.)
export const PICTURES_AT = Object.freeze({ mood: ["sofa", "glasses", "dance"], close: ["first-kiss", "hug", "edge"], together: ["above-him", "facing", "above-her", "behind"], peak: ["lamp", "brow", "rain", "candle", "city"], after: ["chest", "floor", "asleep"], end: ["asleep", "morning"] });
const GENERAL = Object.freeze(["facing", "brow", "over", "fingers", "tight", "nape"]);
const seedOf = (text) => [...text].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 7);
// position: the one that is set now; asked: what he has just pressed, before it is answered (or done so far, oldest first); step: how far the night has
// got; practices: the Bedroom's; beats: how many exchanges. The peak and afterwards have their own, whatever the position.
// (A night that ended before the bed ends in the room they were in: a bed nobody went to stood empty there, B-557. `reached`: the step it ended at.)
const PARTED = Object.freeze({ mood: "sofa", close: "hug" });
export const pictureFor = ({ step = "mood", position = "", asked = [], practices = [], beats = 0, reached = "" } = {}) => {
  if (step === "end" && Object.hasOwn(PARTED, reached)) return PARTED[reached];
  const at = PICTURES_AT[step] || PICTURES_AT.mood, usual = at[Math.max(0, beats - 1) % at.length]; if (["after", "end", "peak"].includes(step)) return usual;
  const names = new Set(list(practices).filter((practice) => !practice?.finish).map((practice) => fold(practice?.name))), pressed = list(asked).map((move) => fold(clean(move).split(": ")[0].replace(/\s*\([^()]*$/, ""))), chosen = [fold(position), ...pressed].filter((move) => names.has(move)).at(-1);
  return chosen ? PICTURE_OF[chosen] || GENERAL[seedOf(chosen) % GENERAL.length] : usual;
};
// Across the whole top of the scene screen a picture is far wider than it is high, so each is seen from nearer than beside the story: how much nearer, and
// where another place to look from is better. `view`: the scene's own, [[x, y, z], how far, turned, how high]; `shape`: width over height.
const NEARER = 0.82, WIDE_FROM = 1.25;
// (Behind: from any lower, or further round, one of his hands is seen lying out on the covers. Above, either of them: from the usual place the covers fill
// near half of it and hide their faces, so he is seen from nearer by the pillow, and she from the other side of the bed. Against the wall: from further
// round, the end of the room is in it.)
const WIDE = Object.freeze({
  behind: [[-0.42, 0.84, -1.97], 1.12, -50, 48],
  "above-him": [[-0.34, 0.88, -2], 0.8, 95, 16], "above-her": [[-0.36, 0.96, -2.02], 0.95, -92, 12],
  facing: [[-0.38, 0.8, -2.02], 1, 10, 58], tight: [[-0.36, 0.87, -1.98], 1, -94, 10],
  fingers: [[-0.37, 0.75, -2.04], 0.85, 0, 60], wall: [[1.98, 1.63, -2.2], 1.1, 84, 6],
});
// What is past the end of the room, where a wide picture shows it: the colour of the wall in that light, not black.
export const PAST_THE_ROOM = "#857a66";
// Standing, dressed: how far up they come depends on who they are, so both their heads are found and kept in it (B-556). `heads`: how high each is, where
// the neck meets it, in metres. OVER: from there to the top of the hair; UNDER: down to the shoulder; HALF: half of what is seen, at a metre.
const STANDING = Object.freeze(["dance", "first-kiss", "hug"]), OVER = 0.27, UNDER = 0.14, HALF = Math.tan(Math.PI / 12);
export const wideView = (key, view, shape, heads = []) => {
  if (!Array.isArray(view) || !(shape > WIDE_FROM)) return view;
  const own = WIDE[key]; if (own) return own;
  const [on, far, ...rest] = view, nearer = far * NEARER; if (!STANDING.includes(key) || !heads.length || !heads.every(Number.isFinite)) return [on, nearer, ...rest];
  const top = Math.max(...heads) + OVER, away = Math.max(nearer, (top - Math.min(...heads) + UNDER) / (2 * HALF)); return [[on[0], top - away * HALF, on[2]], away, ...rest];
};
// Two of the ready pictures are of the two of them dressed, though they stand for positions in bed: there they wear what the others in bed do. (Under the
// covers together, nothing but what the covers hide; on the edge of the bed there are none, so only the top half of what they have on is off.)
export const BEDWEAR = Object.freeze({
  lap: { him: { over: "none", top: "none", bottom: "none", shoes: "none" }, her: { over: "none", top: "none", bottom: "none", onepiece: "none", shoes: "none", under: "bra" } },
  edge: { him: { over: "none", top: "none", shoes: "none" }, her: { over: "none", top: "none", onepiece: "none", shoes: "none", under: "bra" } },
});
export const wearIn = (key, who, person) => { const one = person || {}; return BEDWEAR[key] ? { ...one, look: { ...one.look, wear: { ...one.look?.wear, ...BEDWEAR[key][who] } } } : one; };
