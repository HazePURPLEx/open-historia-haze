/*! Open Historia — "Play the rest of the night", settled before it is told © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The write-up told of an end nobody had counted, so the page said he finished and the numbers said that he hadn't (BUGS.md B-96, fix/night-counts). The
// game settles it first, as beats of the scene like any other, so everything a night counts holds them (AI/gameplay.js endScene): in the position they are
// in, each of them who is with him and hasn't yet tonight finishes, then he does, once. The write-up is told that and no more.
//
// Her no wins: nothing goes on where one of them stopped, or where the last beat had no contact in it (she declined, rested, they talked); nobody who has had
// enough for tonight, or is only watching, is counted in; and he never finishes where she said no to it tonight, or won't have it (her limits). Where nothing
// goes on, the write-up is told so, and nothing is counted. Pure, and runs in bare node.
import { normalizeBedroom, whereOf } from "./bedroom.js";
import { finishAsked, normalizeScene, positionMark, withActsPlayed, withSceneBeat } from "./scene.js";
import { outTonight } from "./sceneDrive.js";
import { practicesFor } from "./sceneLedger.js";
import { withNight } from "./sceneNight.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
// What the screen's button sends. i18n-ignore: how the scene ended, for its write-up.
export const PLAY_THE_REST = "The rest of the night plays out to its natural end, as the scene was going.";
// i18n-ignore: as above, never longer than what the button sends.
const NOTHING_MORE = "The rest of the night passes quietly: nothing more between them.";
const SAID = Object.freeze({ inside: "inside her", anal: "in her, anal", swallowed: "swallowed", elsewhere: "not inside her" });
const toldOf = (names, theirs, where) => {
  const first = (name) => name.split(" ")[0], him = `he finishes once (${SAID[where]})`;
  if (names.length === 1) return `The rest plays out: ${him}${theirs.length ? ", and she does too" : ""}.`;
  const said = `The rest plays out: ${him}${theirs.length ? `, so ${theirs.length > 1 ? "do" : "does"} ${theirs.map(first).join(", ")}` : ""}.`;
  // (By how many, where their names would make it longer or say two of them the same.)
  return said.length <= PLAY_THE_REST.length && new Set(names.map(first)).size === names.length ? said : `The rest plays out: ${him}, and ${theirs.length} of them ${theirs.length > 1 ? "do" : "does"}.`;
};

// { scene, how }: the scene with the rest of it played, and what its write-up is told.
export const withRestPlayed = (world, raw, { date = "" } = {}) => {
  const scene = normalizeScene(raw), beats = list(scene?.beats), last = beats.at(-1), quiet = { scene, how: NOTHING_MORE };
  const out = outTonight(scene), came = (who) => beats.some((beat) => beat.came.some((one) => fold(one) === fold(who)));
  if (!last?.acts.length || last.turn?.sexual === false || last.came.includes("Him") || beats.some((beat) => beat.turn?.response === "stops")) return quiet;
  const partOf = (name) => last.women.find((woman) => fold(woman.name) === fold(name))?.part || "";
  const there = scene.with.filter((name) => !out.includes(name) && !["watching", "out"].includes(partOf(name)));
  const whom = there.find((name) => fold(name) === fold(last.how?.whom)) || there.find((name) => partOf(name) === "inside") || there[0];
  if (!whom) return quiet;
  const theirs = there.filter((name) => !came(name)), finishes = practicesFor(normalizeBedroom(world?.household?.bedroom), scene.with.length).filter((practice) => practice.finish);
  // (Nobody pressed it: what he does is what was going on. Protection is as the scene has it.)
  const more = (from, who, where = "") => withNight({
    asked: "", text: "…", him: null, women: last.women, choices: [], acts: [], came: who, turn: { kind: "move", response: "welcomes", sexual: true, reason: "", action: "", beat: from.beats.length },
  }, null, { world, scene: from, date, settled: true, how: { closeness: from.closeness, position: from.position, whom, ...(where ? { where } : {}), ...(from.protection === "used" ? { protection: "used" } : {}) } });
  const add = (from, beat) => withSceneBeat(from, withActsPlayed(beat, world?.household));
  const before = theirs.length ? add(scene, more(scene, theirs)) : scene;
  // Where he has finished with her tonight already, else as it would be anywhere: inside her where the position is one of sex.
  const again = beats.findLast((beat) => beat.came.includes("Him") && beat.how?.where && fold(beat.how.whom) === fold(whom))?.how.where || "";
  const his = more(before, ["Him"], again), { where } = his.how;
  const no = beats.some((beat) => beat.turn?.response === "declines" && finishes.some((finish) => fold(finish.name) === fold(finishAsked(beat.asked)) && whereOf(finish) === where))
    || finishes.some((finish) => whereOf(finish) === where && positionMark(world?.household, whom, finish.name) === "locked");
  const done = no && where !== "elsewhere" ? more(before, ["Him"], "elsewhere") : his;
  return { scene: add(before, done), how: toldOf(scene.with, theirs, done.how.where) };
};
