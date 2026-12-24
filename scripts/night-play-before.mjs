/*! Open Historia — the bars as they were before 24 December 2026, for night-play.mjs to compare with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the pleasure orgasm bars for both are very slow", "band has no effect", "the how deep barline doesn't work" (HazePURPLEx,
// 2026-12-18), and his answers to how it should work: the game pushes both bars up every beat, the deeper he is the
// faster she comes, "esp when creamer and the grip is on", "during virgin phase player barely last more then a few",
// "Attractiveness should be a multiplier to how fast he cums and when he finishes that should be a multiplier for women,
// his cum makes them wet". The model still writes the beat and may go higher; it never goes lower than this. When a bar
// reaches 100 the beat is told beforehand that its owner comes in it, so the story and the count agree.
//
//   barsAhead(scene, household, character, { asked })  what this beat's bars reach at least, and who comes in it
//   barsText(ahead)                                     the line every beat is told
//   withBarsPushed(beat, ahead, { scene, household, character, asked })  the answer's beat, held to it
//   depthCap(household, name)                           how deep he can be in her tonight, 0 to 100 (sizeImpact.js)
//
// Every number here is a starting point he can ask to change. Pure, and runs in bare node.
import { AFTER_FINISH_MOST, finishAsked, normalizeScene } from "../src/runtime/scene.js";
import { stageOf } from "../src/runtime/household.js";
import { profileOf, takesOf } from "../src/runtime/sizeImpact.js";
import { normalizeCharacter } from "../src/runtime/character.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const bounded = (value) => Math.max(0, Math.min(100, Math.round(value)));

// What his move carries (scene.js sceneMessage: "Fuck harder (pace: intense; protection: none)"): the move and its pace.
const PACE = Object.freeze({ slow: 0.6, steady: 1, intense: 1.35 });
const HARD = 1.4;
const HARD_MOVES = new Set(["fuck harder", "fuck rough"]);
const moveOf = (asked) => {
  const text = clean(asked);
  const pace = text.match(/\(pace: (slow|intense)\b/)?.[1] || "steady";
  const move = fold(text.replace(/\s*\((?:pace|protection):[^)]*\)\s*$/, ""));
  return { pace, hard: HARD_MOVES.has(move), hold: move === "hold back" };
};

// Each band by its exact name (the Bedroom's bands, as Fate names them); another name changes nothing.
const BAND = Object.freeze({
  virgin: { him: 1.3, her: 1.3 },
  tight: { him: 1.25, her: 1 },
  accommodating: { him: 0.9, her: 1 },
  mature: { him: 1, her: 1 },
});
const herBand = (band, now) => (fold(band) === "mature" ? (now < 60 ? 0.8 : 1.4) : BAND[fold(band)]?.her ?? 1);
// His powers that work on her while he is inside her, by their exact names and settings: what each adds a beat.
const CREAMER = Object.freeze({ low: 2, full: 4 });
const GRIP = Object.freeze({ low: 1, "slow waves": 3, flutter: 4, hold: 2 });
const settingOf = (character, name) => fold(normalizeCharacter(character).powers.find((power) => fold(power.name) === name)?.setting);
// How attractive he finds her: 1/10 slows him a little, 10/10 makes him come 1.2 times as fast. Unrated: as 5.
const attractionPull = (score) => (Number(score) >= 1 ? 0.8 + Math.min(10, Number(score)) * 0.04 : 1);
// His first stamina stage (a new body: Fate's Virgin Phase) has him come this much faster.
const FIRST_STAGE = 1.5;
// Once he has finished tonight, her bar climbs this much faster for the rest of the night.
const AFTER_HIM = 1.3;
// Where she starts again after she has come.
const AFTER_HER_MOST = 15;

// How deep he can be in her tonight, 0 to 100: what she takes of him (sizeImpact.js), or all of him where the Bedroom
// writes no body.
export const depthCap = (household, name) => (clean(household?.bedroom?.body) ? takesOf(profileOf(household, name)) : 100);

// What a beat is worth to one of several women who is not the one he is with (scene.js PARTS; "with two women, both bars
// move together", B-45, 2026-12-22). One he is inside climbs as the only one does; one he is with another way as one
// before he is.
const ASIDE = Object.freeze({ other: 5, watching: 1.5, out: 0 });

// How much each bar rises in this beat, from where the last beat left him: { him, women: { name: rise } }. `parts`: what
// the beat was for each of several women; without it each as if he were with her.
const risesOf = (s, household, character, { asked, depth, parts = null }) => {
  const { pace, hard, hold } = moveOf(asked);
  const speed = PACE[pace] * (hard ? HARD : 1);
  const inside = depth > 0;
  const profiles = s.with.map((name) => profileOf(household, name));
  const stage = stageOf(household);
  const firstStage = Boolean(stage.tier) && fold(stage.tiers?.[0]?.name) === fold(stage.tier);
  const creamer = inside ? CREAMER[settingOf(character, "the creamer")] || 0 : 0;
  const grip = inside ? GRIP[settingOf(character, "the grip")] || 0 : 0;
  const heFinished = s.beats.some((beat) => list(beat.came).includes("Him"));
  const last = s.beats.at(-1);
  const justFinished = list(last?.came).includes("Him");
  const himBand = Math.max(...profiles.map((profile) => BAND[fold(profile?.band)]?.him ?? 1));
  const pull = Math.max(...profiles.map((profile) => attractionPull(profile?.attraction)));
  const him = hold || justFinished ? 0
    : ((inside ? 8 + depth * 0.08 : 5) + (grip ? 2 : 0)) * speed * himBand * pull * (firstStage ? FIRST_STAGE : 1);
  const women = Object.fromEntries(s.with.map((name, at) => {
    const now = herNow(last, name);
    const part = parts?.[name] || "";
    const hers = inside && part !== "with";
    const base = part in ASIDE ? ASIDE[part] : hers ? 8 + depth * 0.15 + creamer + grip : 6;
    return [name, base * speed * herBand(profiles[at]?.band, now) * (heFinished ? AFTER_HIM : 1)];
  }));
  return { him, women, hold, justFinished };
};
// Where the last beat left each bar: back down once its owner came in it.
const himNow = (last) => (list(last?.came).includes("Him") ? Math.min(last?.him ?? 0, AFTER_FINISH_MOST) : last?.him ?? 0);
const herNow = (last, name) => {
  const pct = list(last?.women).find((woman) => fold(woman.name) === fold(name))?.pct ?? 0;
  return list(last?.came).some((who) => fold(who) === fold(name)) ? Math.min(pct, AFTER_HER_MOST) : pct;
};

const hasStopped = (s, name) => s.with.length > 1 && s.beats.some((beat) => list(beat.women).some((woman) => woman.part === "out" && fold(woman.name) === fold(name)));

// What this beat's bars reach at least, before it is written: { him: { at, peak, rest }, women: [{ name, at, peak }] };
// `rest`: he holds back, or it is his break after finishing, so his bar is not pushed.
// `asked`: his move as the screen sent it. The depth is where the last beat left him.
export const barsAhead = (scene, household, character, { asked = "" } = {}) => {
  const s = normalizeScene(scene);
  if (!s || !s.beats.length) return null;
  const last = s.beats.at(-1);
  const rises = risesOf(s, household, character, { asked, depth: last.depth ?? 0 });
  // (Pressing where he finishes is finishing, wherever his bar stood.)
  const finish = Boolean(finishAsked(asked)), himAt = finish ? 100 : bounded(himNow(last) + rises.him);
  return {
    him: { at: himAt, peak: finish || (!rises.hold && !rises.justFinished && himAt >= 100), rest: !finish && (rises.hold || rises.justFinished) },
    ...(s.with.length > 1 ? { group: true } : {}),
    women: s.with.filter((name) => !hasStopped(s, name)).map((name) => { const at = bounded(herNow(last, name) + rises.women[name]); return { name, at, peak: at >= 100 }; }),
  };
};
// i18n-ignore: the model's instructions, never shown.
export const barsText = (ahead) => {
  if (!ahead) return "";
  // With several women, hers by whether he is with her: which of them he goes to is the beat's to tell.
  if (ahead.group) return [
    ahead.him.rest ? "" : `The game sets the bars: in this beat his ${ahead.him.at} at least (higher if the beat earns it).`,
    ahead.him.peak ? "He reaches 100 and comes in this beat: write it, and put \"Him\" in came." : "",
    ahead.women.length ? `Theirs, for the one he is with in it: ${ahead.women.map((woman) => `${woman.name}'s ${woman.at}${woman.peak ? " (she comes: write it, and put her in came)" : ""}`).join(", ")} at least. One with another of them climbs slower, one watching hardly at all.` : "",
    "depth: for the one he is inside, 0 to 100 (0 for none).",
  ].filter(Boolean).join(" ");
  const peaks = [ahead.him.peak ? "he" : "", ...ahead.women.filter((woman) => woman.peak).map((woman) => woman.name)].filter(Boolean);
  const floors = [ahead.him.rest ? "" : `his ${ahead.him.at}`, ...ahead.women.map((woman) => `${woman.name}'s ${woman.at}`)].filter(Boolean);
  return [
    `The game sets the bars: in this beat ${floors.join(", ")} at least (higher if the beat earns it).`,
    peaks.length ? `${peaks.map((who) => (who === "he" ? "He" : who)).join(" and ")} ${peaks.length > 1 ? "reach 100 and come" : "reaches 100 and comes"} in this beat: write it, and put ${peaks.map((who) => (who === "he" ? "\"Him\"" : who)).join(" and ")} in came.` : "",
    "depth: how much of his length is inside her right now, 0 to 100 (0 when he is not inside her).",
  ].filter(Boolean).join(" ");
};

// A beat with no sexual contact in it (they talk, rest or stop): every bar stays where the last beat left it, whatever
// the answer wrote, so a word with her doesn't start them both again from nothing.
export const withBarsHeld = (beat, scene) => {
  const last = normalizeScene(scene)?.beats.at(-1);
  if (!last) return beat;
  return { ...beat, him: himNow(last), women: list(beat.women).map((woman) => ({ ...woman, pct: herNow(last, woman.name) })) };
};

// The answer's beat (scene.js beatFromAnswer), held to what the game set: no bar lower than this beat reaches given how
// deep he went, a bar the beat was told reaches 100 at 100 with its owner in came, any other short of 100 unless the
// beat itself had its owner come; and his depth no deeper than she takes tonight.
export const withBarsPushed = (beat, ahead, { scene, household, character, asked = "" } = {}) => {
  const s = normalizeScene(scene);
  if (!s || !ahead || !beat) return beat;
  const last = s.beats.at(-1);
  const depth = Math.min(bounded(beat.depth ?? 0), depthCap(household, s.with[0]));
  const group = s.with.length > 1;
  const parts = group ? Object.fromEntries(list(beat.women).map((woman) => [woman.name, woman.part || "with"])) : null;
  const rises = risesOf(s, household, character, { asked, depth: Math.max(depth, last?.depth ?? 0), parts });
  const came = new Set(list(beat.came));
  const held = (now, floor, told, who) => {
    if (told) { came.add(who); return 100; }
    if (came.has(who)) return now ?? 100;
    return Math.max(now ?? 0, Math.min(99, bounded(floor)));
  };
  const him = rises.hold || rises.justFinished ? beat.him : held(beat.him, himNow(last) + rises.him, ahead.him.peak, "Him");
  const women = list(beat.women).map((woman) => {
    if (group && woman.part === "out") return { ...woman, pct: herNow(last, woman.name) };
    // (Told what she reaches if he is with her: hers only where he was.)
    const told = group && (parts[woman.name] in ASIDE) ? null : ahead.women.find((entry) => fold(entry.name) === fold(woman.name));
    return { ...woman, pct: held(woman.pct, herNow(last, woman.name) + (rises.women[woman.name] ?? 0), told?.peak, woman.name) };
  });
  return { ...beat, him, women, came: [...came], depth };
};
