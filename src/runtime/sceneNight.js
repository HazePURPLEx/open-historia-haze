/*! Open Historia — the night: one engine for everything the scene screen counts © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "get this feature into ingame … EVERY part covered, it works correctly with other scenes / updating stats etc. Spend
// time getting it right" (HazePURPLEx, 2026-12-24). The rulebook is docs/integration/the-night/README.md. Every bar on the
// screen is worked out here, from the scene's beats and his records and nothing else: how near each of them is, the
// tension, The Creamer, his load, what is left in her and the chance of a child.
//
//   nightOf(world, scene, { date })                     as it stands after its last beat: what the screen draws
//   nightAhead(world, scene, { asked, how, date, turn }) before a beat is written: what it reaches, and the line for the AI
//   withNight(beat, ahead, { world, scene, how, date })  the answer, held to it
//   nightEnds(world, scene, { date })                   how it left each of them, for the end of the night
//   nightKeeps(world, scene, { date })                  that written down: world.sceneKeeps, and on the night's own record
//   riskOf(world, name, date, fill)                     the chance of a child, as shown and as rolled
//   standsOn(world, name, date)                         between nights: what is left of the last one, for her page
//
// One step (stepOn) does a beat, for all of them, so what is told beforehand, what is saved and what is drawn can't come
// apart, and a beat taken back is gone from every sum. The bars are the game's alone: a number the answer gives for one is
// not read (who finished in it is). Nothing here is rolled, nothing falls as a punishment, and every effect has its
// words in `last`. It never decides what she wants: her turn (sceneDrive.js), the gate and her no come first, and a beat
// without contact moves nothing.
//
// Pure, and runs in bare node. Its texts are plain and never explicit.
import { leftWith } from "./afterHim.js";
import { ageOn } from "./ages.js";
import { favoursOf, normalizeBedroom, whereOf } from "./bedroom.js";
import { normalizeCharacter } from "./character.js";
import { findPerson } from "./circle.js";
import { heatOf, startsAt } from "./dirtyTexts.js";
import { chanceWith, onBirthControl } from "./expecting.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { lovedCloseness, lovedPace, secretSpotOf, spotKnown, spotPositions } from "./herSpot.js";
import { normalizeHousehold, stageOf } from "./household.js";
import { mirrorMoves } from "./mirrorMoves.js";
import { CLOSENESS_AT, CLOSENESS_LABEL, LOAD_MOST, MOST_EVER, NIGHT_PACES, PACE_LABEL, closenessOf, fillOn, howOf, loadOn, mostOf, paceOf, riskPct, turnedDown } from "./nightSums.js";
import { finishAsked, moveAlone } from "./scene.js";
import { HIM, herAttractionOf, libidoOf, libidoStep } from "./sceneDrive.js";
import { easeOf } from "./sceneEase.js";
import { practicesFor } from "./sceneLedger.js";
import { giftsTonight } from "./sceneOpeners.js";
import { hasSize, profileOf, takesOf } from "./sizeImpact.js";

// --- Every number, in one place ----------------------------------------------------------------------
// Each is a starting point he can ask to change. Those tuned by playing hundreds of nights (scripts/night-play.mjs) say
// so; the table they came to is in docs/integration/the-night/nights.md.
export const SUMS = Object.freeze({
  // How many presses he lasts at a steady pace, by how attractive she is, in his first, second, third and later stages.
  lasts: [[5, [6, 7, 8, 9]], [7, [3, 5, 7, 9]], [9, [2, 4, 6, 8]], [10, [2, 3, 5, 8]]],
  roundLonger: 0.25, olderCounts: 2, firstPressMost: 95,
  him: { closeness: { tease: 0.65, close: 0.9, all: 1.15 }, pace: { gentle: 0.6, steady: 1, hard: 1.3, rough: 1.6 }, favours: { him: 1.15, both: 1, her: 0.9 }, band: { virgin: 1.3, tight: 1.25, accommodating: 0.9 }, grip: { low: 1.15, "slow waves": 1.25, flutter: 1.45, hold: 1.5 }, tongue: 1.2, slowTime: 1.25 },
  // Hers. `base`, `pace`, `longer` and her own timing are tuned: the pace moves her less than it moves him, and each time
  // after the first tonight takes a quarter longer, as his rounds do.
  her: { base: 8.5, longer: 0.25, closeness: { tease: 0.7, close: 1, all: 1.15 }, pace: { gentle: 0.85, steady: 1, hard: 1.1, rough: 1.2 }, liked: 1.2, spot: 1.5, lovedPace: 1.35, cream: [1, 1.06, 1.12, 1.18, 1.24], grip: { low: 1.15, "slow waves": 1.45, flutter: 1.25, hold: 1.5 }, insideHer: 1.2, sensitive: 1.25, older: 0.8, piercing: 1.15, experience: { none: 0.75, some: 1, plenty: 1.2 }, easeFrom: 0.8, easeAdds: 0.4, drawnFrom: 0.8, drawnAdds: 0.04 },
  drive: { low: 0.8, medium: 0.9, high: 1, "very high": 1.15 },
  tensionPull: 0.35,
  // Before a position has been picked they are only warming up, and both bars climb slower.
  warm: { him: 0.35, her: 0.6 },
  // What a beat is worth to one of several women who isn't the one he is with, by her part in it.
  aside: { inside: 0.75, with: 0.75, other: 0.5, watching: 0.15, out: 0, "": 0.15 },
  start: { him: 5, nine: 15, ten: 25, her: 5, hooked: 15, again: 15 },
  sensitive: { him: 2, her: 2 },
  hold: { to: [72, 79, 86, 92], load: 4, tension: 0.05 },
  friction: { press: 0.05, most: 0.25, push: 40 },
  comfort: { press: 6, cream: 4 },
  tension: {
    press: { gentle: 0.04, steady: 0.07, hard: 0.1, rough: 0.14 }, tie: { dating: 0.1, engaged: 0.18, married: 0.25 }, suspects: 0.08, day: 0.02, days: 0.12, first: 0.15, behind: 0.08, tattoo: 0.08, tattooTaken: 1.5,
    opener: 0.06, last: { glowing: 0.05, hooked: 0.1, guilty: 0.1 }, giftFirst: 0.12, gift: 0.05, mirror: 0.08, finish: 1 / 3,
  },
  giftHer: 10,
  cream: { press: { gentle: 5, steady: 8, hard: 11, rough: 14 }, low: 0.5, stages: [0, 22, 50, 78] },
  noLimit: 6, mostNight: 5,
  olderBy: 10, drawnTo: 7, lastedPresses: 5, earlyPresses: 3, drawnNight: 0.5, drawnMost: 2,
});
export const CREAM_STAGES = Object.freeze(["", "Wet", "Soaked", "Creamy", "Everywhere"]);
export const SHOWER_MOVE = "Take a shower together";
const TENSE_OPENERS = Object.freeze(["door", "car", "dare", "quiet"]);
// Where a piercing of hers is felt (sceneLedger.js says it in words), by the positions' exact names.
// i18n-ignore: the Bedroom's names, folded, never shown
const TONGUE_IN = new Set(["blowjob", "69", "double blowjob"]);
const NIPPLES_IN = new Set(["missionary", "legs over shoulders", "cowgirl", "reverse cowgirl", "lotus", "spooning", "edge of the bed", "standing/against the wall"]);
const HOOD_IN = new Set(["missionary", "cowgirl", "reverse cowgirl", "lotus", "going down on her", "69"]);

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const clamp = (value, low = 0, high = 100) => Math.max(low, Math.min(high, Number.isFinite(value) ? value : low));
const whole = (value) => Math.round(clamp(value));
const first = (name) => clean(name).split(" ")[0];
const and = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "");
// What he typed or pressed, without the screen's settings after it.
const saidOf = (asked) => clean(clean(asked).replace(/\s*\((?:closeness|pace|protection):[^)]*\)\s*$/, ""));
const keepOf = (world, name) => Object.entries(world?.sceneKeeps?.women && typeof world.sceneKeeps.women === "object" ? world.sceneKeeps.women : {}).find(([key]) => same(key, name))?.[1] || null;

// --- Who they are ------------------------------------------------------------------------------------
// What she and her partner are: "" where she has none, dating where nothing is said (household.js partnerTieOf).
const tieOf = (world, name) => { const lover = list(world?.household?.lovers).find((row) => same(row?.name, name)); return clean(lover?.cheatingOn) ? { tie: ["dating", "engaged", "married"].includes(lover.tie) ? lover.tie : "dating", knows: lover.partnerKnows || "nothing" } : null; };
// Ten years or more older than he is by their recorded births; where either is on no record, the band "mature".
export const olderThanHim = (world, name, date) => {
  const his = ageOn(world?.character?.born, date), hers = ageOn(findPerson(world?.circle, name, { loose: false })?.born, date);
  return his !== null && hers !== null ? hers - his >= SUMS.olderBy : fold(profileOf(world?.household, name)?.band) === "mature";
};
// How drawn to him she is, 1 to 10: as sceneDrive.js has it, with what their nights have added.
export const herScoreOf = (world, name, { except = "" } = {}) => clamp(herAttractionOf(world, name, { except }) / 10 + (Number(keepOf(world, name)?.drawn) || 0), 1, 10);
const driveOf = (world, person) => { const step = libidoStep(libidoOf(world, person).libido); return [SUMS.drive[step] || 1, step === "medium" ? "" : `${person === HIM ? "his" : "her"} drive is ${step}`]; };
const lastsFor = (score, stage) => {
  const rows = SUMS.lasts, next = rows.findIndex(([at]) => at >= score);
  if (next <= 0) return rows[0][1][stage];
  const [low, a] = rows[next - 1], [high, b] = rows[next];
  return a[stage] + ((b[stage] - a[stage]) * (score - low)) / (high - low);
};

// Everything about the night that its beats don't change.
const nightFor = (world, scene, date = "") => {
  if (!scene || typeof scene !== "object" || scene.ended) return null;
  const names = [...new Map(list(scene.with).map((woman) => clean(typeof woman === "string" ? woman : woman?.name)).filter(Boolean).map((name) => [fold(name), name])).values()].slice(0, 8);
  if (!names.length) return null;
  const w = world && typeof world === "object" ? world : {};
  // (The day the scene began on: it is one night, whatever day it is looked at.)
  const day = isGameDate(scene.started) ? scene.started : isGameDate(date) ? date : "";
  const raw = w.household && typeof w.household === "object" ? w.household : {}, h = normalizeHousehold(raw), character = normalizeCharacter(w.character);
  const bedroom = normalizeBedroom(h.bedroom), practices = practicesFor(bedroom, names.length);
  const positions = new Map(practices.filter((practice) => !practice.finish).map((practice) => [fold(practice.name), practice]));
  const sexLabel = [...positions.values()].find((practice) => practice.label && !(practice.women > 1))?.label || "";
  const stage = stageOf(h), tierAt = stage.tiers.findIndex((tier) => tier.name === stage.tier);
  // (No stages at all: as one in the middle of them. Not yet in the first one: as in it.)
  const at = !stage.tiers.length ? 1 : Math.max(0, tierAt), firstStage = stage.tiers.length > 0 && at === 0;
  const setTo = (name) => { const found = character.powers.find((entry) => fold(entry.name) === name); return found ? fold(found.setting) || "on" : ""; };
  const power = (name) => { const now = setTo(name); return now === "off" ? "" : now; };
  // (What only asks after a person doesn't read hundreds of nights again for it.)
  const light = { ...w, character, household: { ...h, log: { ...h.log, nights: [] } } };
  const women = names.map((name) => {
    const profile = profileOf(h, name), keep = keepOf(w, name), row = list(h.log?.rows).find((entry) => same(entry.name, name));
    const nights = Math.max(Number(row?.times) || 0, Number(keep?.nights) || 0), last = [row?.lastNight, keep?.date].filter(isGameDate).sort().at(-1) || "";
    const forms = list(h.forms).filter((form) => form.status === "done" && same(form.name, name));
    const pierced = (what) => forms.some((form) => form.kind === "piercing" && fold(form.what) === what);
    const rated = Number(profile?.attraction) >= 1 ? Math.min(10, Number(profile.attraction)) : 0, knownSpot = spotKnown(profile);
    const after = leftWith(light, name, day)?.after || "", hers = herScoreOf(light, name, { except: scene.id }), ease = easeOf(profile), H = SUMS.her;
    return {
      // (`after`: how their last night left her, till any later one with her has taken its place, played or told: afterHim.js.)
      name, keep, after, nights, his: rated, score: rated || 5, hers, band: fold(profile?.band),
      older: olderThanHim(light, name, day), taken: tieOf({ household: raw }, name), days: nights && last && day ? Math.max(0, diffGameDays(last, day)) : 0,
      tattoo: forms.some((form) => form.kind === "tattoo"), tongue: pierced("tongue"), nipples: pierced("nipples"), hood: pierced("clit hood"),
      liked: new Set(clean(profile?.likes).split(/[,;]/).map(fold).filter(Boolean)), tried: list(profile?.tried).map(fold),
      spot: knownSpot || secretSpotOf(bedroom, name), spotWas: Boolean(knownSpot), closeness: lovedCloseness(name), pace: lovedPace(name),
      comfort: hasSize(h) ? takesOf(profile) : 100,
// Her own timing: how much she has done before, how used to him she is, how drawn to him, and her drive (B-63: his
      // finish and hers came on the same step with nearly everybody, and a first-timer was as quick as anyone).
      own: [
        [H.experience[profile?.experience] || 1, { none: "it's all new to her", plenty: "she knows what she likes" }[profile?.experience]],
        [H.easeFrom + (H.easeAdds * ease) / 100, ease < 40 ? "she's still getting used to you" : ease >= 75 ? "she's used to you" : ""],
        [H.drawnFrom + H.drawnAdds * hers, hers >= 7 ? "she's very drawn to you" : ""], driveOf(light, name),
      ],
      // (Their texts today count from the start: dirtyTexts.js.)
      startsAt: Math.max(after === "hooked" ? SUMS.start.hooked : SUMS.start.her, day ? startsAt(heatOf(w, name, day)) || 0 : 0),
      out: list(keep?.out).map(fold),
    };
  });
  const recovers = [power("regeneration protocol") && "Regeneration Protocol", power("mend") && "Mend"].filter(Boolean);
  const best = Math.max(...women.map((woman) => woman.score));
  return {
    world: w, h, bedroom, names, women, positions, sexLabel, day, scene, stage: at, firstStage, rounds: stage.most || SUMS.noLimit,
    spots: spotPositions(bedroom), mirrors: new Set(mirrorMoves({ household: h }, names).map((entry) => fold(entry.move))),
    creamer: power("the creamer"), grip: setTo("the grip"), slowTime: power("slow time"), recovers, drive: driveOf(light, HIM),
    him: w.sceneKeeps?.him || null, startHim: (best >= 10 ? SUMS.start.ten : best >= 9 ? SUMS.start.nine : SUMS.start.him) * (firstStage ? 1 : 0.5),
    ready: (woman) => Math.max(0, SUMS.sensitive.him - (woman.score >= 9 ? 1 : 0) - recovers.length),
  };
};

// What the night starts out tense with: { at, why }. With several women, the most of each kind.
const tensionAtStart = (night) => {
  const T = SUMS.tension, many = night.women.length > 1, she = (woman) => (many ? first(woman.name) : "She"), her = (woman) => (many ? first(woman.name) : "her");
  const kinds = [
    (w) => w.taken && [T.tie[w.taken.tie], { dating: `${she(w)}${many ? " is" : "'s"} with someone`, engaged: `${she(w)}${many ? " is" : "'s"} engaged`, married: `${she(w)}${many ? " is" : "'s"} married` }[w.taken.tie]],
    (w) => w.taken?.knows === "suspects" && [T.suspects, `${many ? `${first(w.name)}'s` : "Her"} partner suspects`],
    (w) => w.nights > 0 && w.days > 0 && [Math.min(T.days, w.days * T.day), `${w.days} day${w.days === 1 ? "" : "s"} apart`],
    (w) => !w.nights && [T.first, `The first time with ${her(w)}`],
    (w) => !w.nights && w.taken && w.taken.knows !== "knows" && [T.behind, "The first time behind her partner's back"],
    (w) => w.tattoo && [T.tattoo * (w.taken ? T.tattooTaken : 1), `Your tattoo on ${her(w)}`],
    (w) => T.last[w.after] && [T.last[w.after], { glowing: `Last time left ${her(w)} glowing`, hooked: `${she(w)}${many ? " is" : "'s"} hooked on you`, guilty: `${she(w)} felt guilty after last time` }[w.after]],
  ];
  const found = kinds.map((kind) => night.women.map(kind).filter(Boolean).sort((a, b) => b[0] - a[0])[0]).filter(Boolean);
  if (TENSE_OPENERS.includes(night.scene.opener)) found.push([T.opener, { door: "Against the door", car: "In the back of the car", dare: "A dare", quiet: "Somebody could hear" }[night.scene.opener]]);
  return { at: clamp(found.reduce((sum, [much]) => sum + much, 0), 0, 1), why: found.map(([, why]) => why) };
};

// --- One night, beat by beat ---------------------------------------------------------------------------
// (The scene's own protection is only the newest setting: each beat says what it was played with, so one put on later never covers what came before it.)
const atStart = (night) => {
  const tension = tensionAtStart(night);
  return {
    him: { at: night.startHim, finishes: 0, soft: 0, climbs: 0, presses: 0, holds: 0 },
    women: night.women.map((woman) => ({ name: woman.name, at: woman.startsAt, finishes: 0, soft: 0, part: "", stopped: false, comfort: woman.comfort, inside: false, fill: fillOn(woman.keep, night.day), swallowed: 0, anal: 0, found: woman.spotWas, pace: woman.keep?.known?.pace === true, closeness: woman.spotWas || woman.keep?.known?.closeness === true, tried: [...woman.tried], lasted: false })),
    tension: tension.at, why: tension.why, cream: 0, load: loadOn(night.him, night.day), emptied: false,
    closeness: closenessOf(night.scene.closeness) || "close", pace: paceOf(night.scene.pace) || "steady", position: beatsOf(night.scene).length ? "" : night.positions.get(fold(night.scene.position))?.name || "", whom: night.names[0],
    friction: 0, key: "", out: [], presses: 0, lasted: false, over: false, condom: !beatsOf(night.scene).length && night.scene.protection === "used", last: { her: 0, him: 0, line: "", why: { her: [], him: [] }, moments: [], came: [], finish: null },
  };
};
export const creamStage = (at) => (at > 0 ? SUMS.cream.stages.filter((from) => at >= from).length : 0);
const isOpening = (beat) => (beat.turn ? beat.turn.kind === "begin" : !saidOf(beat.asked) || fold(saidOf(beat.asked)) === "begin the scene");
// A shower together: her turn for it is time together, no contact (sceneDrive.js), and it is one only where she went along.
const isShower = (beat) => (beat.turn?.kind === "shower" ? beat.turn.response === "together" : beat.how?.shower === true && beat.turn?.sexual !== false);
// A beat with contact in it. (The opening is never one: they are only setting the mood.)
const isPress = (beat) => beat.turn?.sexual !== false && !isShower(beat) && (!isOpening(beat) || list(beat.came).length > 0);
// The position a beat was in: as he set it, else the first of the Bedroom's that the answer says was done.
const positionIn = (beat, night) => night.positions.get(fold(beat.how?.position))?.name || list(beat.acts).map((act) => night.positions.get(fold(act))?.name).find(Boolean) || "";
const isSex = (night, position) => { const practice = night.positions.get(fold(position)); return Boolean(practice) && (practice.label || "") === night.sexLabel; };
// Where he finished: as he chose, else the finish the answer names, "" where neither says. Never a guess (B-517: one typed "on her stomach" was counted as inside).
const saidWhere = (beat, night) => beat.how?.where || list(beat.acts).map((act) => night.bedroom.practices.find((practice) => practice.finish && same(practice.name, act))).filter(Boolean).map(whereOf)[0] || "";
// The same, for a beat from before he was asked, and for the rest of a night the game plays out itself (restOfNight.js): in her where the position is one of sex.
const whereIn = (beat, night, position) => saidWhere(beat, night) || (beat.how?.ask ? UNSAID : isSex(night, position) ? "inside" : "elsewhere");
export const UNSAID = "unsaid";
const usedIn = (beat, before) => { const said = beat.how?.protection || clean(beat.asked).match(/\((?:[^()]*; )?protection: (used|none)\)$/)?.[1]; return said ? said === "used" : before; };

// Each thing that made a bar climb faster or slower, as [times, why]; the product, and the words for those that count.
const times = (rows) => ({ by: rows.reduce((sum, [much]) => sum * much, 1), why: rows.filter(([much, why]) => why && Math.abs(much - 1) > 0.001).map(([, why]) => why) });
const FULLNESS = [[100.5, "more than usual"], [80, "a lot"], [35, "the usual"], [0, "light"]];

// What The Grip does for each of them in a beat, by its setting as the beat was played ("it should basically make both reach orgasm faster", 2026-12-27). A setting
// that isn't one of its own counts as Low. A beat from before the setting was kept on it counts as it did: his bar alone, by whether it is on now.
const gripIn = (how, night) => {
  const him = SUMS.him.grip, her = SUMS.her.grip, set = how.grip;
  if (!set) return night.grip && night.grip !== "off" ? { him: him.low, her: 1 } : { him: 1, her: 1 };
  return set === "off" ? { him: 1, her: 1 } : { him: him[set] || him.low, her: her[set] || her.low };
};
// The night after one more beat. `forecast`: the beat is not written yet, so a bar of hers that gets there says so.
const stepOn = (was, beat, night, { forecast = false } = {}) => {
  const s = { ...was, him: { ...was.him }, women: was.women.map((woman) => ({ ...woman, soft: Math.max(0, woman.soft - 1), wasSoft: woman.soft > 0, tried: [...woman.tried] })), out: [...was.out] };
  const how = beat.how || {}, came = list(beat.came), S = SUMS, grip = gripIn(how, night);
  const last = { her: 0, him: 0, line: "", why: { her: [], him: [] }, moments: [], came: [], finish: null };
  s.last = last;
  s.condom = usedIn(beat, was.condom);
  const many = night.names.length > 1;
  for (const woman of s.women) { woman.part = list(beat.women).find((one) => same(one?.name, woman.name))?.part || (many ? "" : "with"); woman.stopped = woman.stopped || (many && woman.part === "out"); }
  const resting = was.him.soft > 0;
  s.him.soft = Math.max(0, was.him.soft - 1);
  // What he has set holds from here on, one he only wanted to talk or rest in too; but nothing of a beat she turned down.
  const chosen = turnedDown(beat) ? "" : night.names.find((name) => same(name, how.whom)) || "";
  if (!turnedDown(beat)) { s.closeness = closenessOf(how.closeness) || was.closeness; s.pace = paceOf(how.pace) || was.pace; }
  // With several, each says for herself: one who watches, is with another of them or has stopped is not the one he is with, whoever he chose.
  const goes = (woman) => Boolean(woman) && !woman.stopped && (!many || !["out", "watching", "other"].includes(woman.part)), named = (name) => s.women.find((woman) => woman.name === name);
  s.whom = [named(chosen), s.women.find((woman) => woman.part === "inside"), named(was.whom), s.women.find((woman) => woman.part === "with"), ...s.women].find(goes)?.name || was.whom;
  if (isShower(beat)) {
    s.him.soft = 0;
    for (const woman of s.women) { woman.soft = 0; woman.fresh = true; }
    s.over = true;
    last.line = "A shower together. Neither of them is sensitive any more.";
    return s;
  }
  if (!isPress(beat)) { s.over = s.him.finishes > 0 || s.women.some((woman) => woman.finishes > 0); if (isOpening(beat) && beat.turn?.sexual !== false) s.position = positionIn(beat, night) || was.position; return s; }
  s.over = false;
  // (Nor is a position for several kept where too few of them take part.)
  const there = s.women.filter((woman) => !woman.stopped && !["out", "watching"].includes(woman.part)).length;
  s.position = [positionIn(beat, night), was.position].find((name) => name && (night.positions.get(fold(name))?.women || 1) <= Math.max(1, there)) || "";
  s.presses += 1;
  // (Where the Bedroom names no positions, there is nothing to pick.)
  const together = Boolean(s.position) || !night.positions.size, practice = night.positions.get(fold(s.position)), position = fold(s.position), favours = favoursOf(practice);
  const hers = goes(named(s.whom)) ? named(s.whom) : null, about = night.women.find((woman) => woman.name === s.whom);
  const finishing = came.includes(HIM) || Boolean(how.where), held = how.held === true && !finishing, edge = was.him.at >= S.hold.to[0];

  // Something he gave her, or a Mirror's own move: the tension jumps before anything else is counted.
  const said = [];
  if (how.gift) {
    const isFirst = !about.out.includes(fold(how.gift)) && !s.out.some((item) => same(item, how.gift));
    s.tension = clamp(s.tension + (isFirst ? S.tension.giftFirst : S.tension.gift), 0, 1);
    s.out.push(how.gift);
    said.push(isFirst ? "what you gave her is out for the first time" : "she likes what you gave her");
  }
  if (night.mirrors.has(fold(saidOf(beat.asked)))) { s.tension = clamp(s.tension + S.tension.mirror, 0, 1); said.push("she knows you from before"); }

  // The same again builds up in them both; a change lets it go, and she has it at once.
  const key = `${position}|${s.closeness}|${s.pace}`;
  let push = 0;
  if (together) {
    if (was.key && was.key !== key) { push = was.friction * S.friction.push; s.friction = 0; }
    else if (was.key && !held) s.friction = Math.max(was.friction, Math.min(S.friction.most, was.friction + S.friction.press));
    if (held && edge) s.friction = Math.min(S.friction.most * 2, s.friction * 2);
    s.key = key;
  }
  const pull = [1 + S.tensionPull * s.tension, s.tension >= 0.5 ? "the tension's high" : ""], rub = [1 + s.friction, s.friction ? "the same again is building up" : ""];

  // --- Him
  if (held) {
    // (Below the edge there is nothing to hold back from: his bar only waits.)
    if (edge) {
      s.him.at = Math.min(was.him.at, S.hold.to[Math.min(was.him.holds, S.hold.to.length - 1)]);
      s.him.holds += 1;
      s.load = Math.min(LOAD_MOST, s.load + S.hold.load);
      last.why.him.push(`you held back: your load +${S.hold.load}`);
    } else last.why.him.push("you take a breath");
  } else if (!finishing && resting) last.why.him.push("you're still sensitive, so your bar waits");
  else if (!finishing && was.him.at >= 100) last.why.him.push("you're on the edge");
  else {
    const score = Math.min(10, about.score + (night.firstStage && about.older ? S.olderCounts : 0)), sex = isSex(night, s.position);
    const lasts = lastsFor(score, Math.min(3, night.stage)) * (1 + S.roundLonger * was.him.finishes) * (night.slowTime ? S.him.slowTime : 1);
    const { by, why } = times([
      [100 / lasts], [S.him.closeness[s.closeness], { tease: "teasing keeps you waiting", all: "all in" }[s.closeness]], [S.him.pace[s.pace], { gentle: "gentle lets you last", hard: "hard brings you on", rough: "rough brings you on fast" }[s.pace]],
      together ? [S.him.favours[favours], { him: "this position suits you", her: "this position is more hers" }[favours]] : [S.warm.him, "they're only warming up"],
      [S.him.band[about.band] || 1, `${about.band} brings you on`], sex && grip.him > 1 ? [grip.him, "The Grip"] : [1], about.tongue && TONGUE_IN.has(position) ? [S.him.tongue, "her tongue piercing"] : [1],
      pull, rub, night.drive,
    ]);
    if (was.him.finishes) why.push(`round ${was.him.finishes + 1} lasts longer`);
    if (night.slowTime) why.push("Slow Time makes you last");
    s.him.at = Math.min(was.him.climbs ? 100 : S.firstPressMost, was.him.at + by);
    if (together) s.him.climbs += 1;
    last.why.him.push(...why);
  }
  // (`presses`: how long he has lasted, holding back and staying on the edge among them.)
  if (together) s.him.presses += 1;
  last.him = Math.round(finishing ? 100 - was.him.at : s.him.at - was.him.at);

  // --- Her, and whoever else is there
  const cream = creamStage(s.cream);
  for (const woman of s.women) {
    const w = night.women.find((one) => one.name === woman.name), with_ = woman === hers;
    if (woman.part === "out") continue;
    const share = with_ && woman.part !== "watching" ? 1 : S.aside[woman.part] ?? S.aside[""];
    const isSpot = with_ && together && s.closeness === w.closeness && (w.spot ? same(s.position, w.spot) : !night.spots.length), isPace = with_ && s.pace === w.pace;
    const { by, why } = times([
      isSpot ? [S.her.spot, woman.found ? "that's her sweet spot" : "you've found her sweet spot"] : [1], isPace ? [S.her.lovedPace, woman.pace ? "she loves this pace" : "this is the pace she loves"] : [1],
      // (What she loves is never the slower way for her: there it counts as much as the most of it does.)
      [isSpot ? S.her.closeness.all : S.her.closeness[s.closeness]], [isPace ? S.her.pace.rough : S.her.pace[s.pace]],
      with_ && together && w.liked.has(position) ? [S.her.liked, "she likes this position"] : [1],
      woman.wasSoft && !woman.fresh ? [S.her.sensitive, "she's very sensitive"] : [1], woman.inside ? [S.her.insideHer, "you've finished inside her"] : [1],
      with_ && together ? [S.her.cream[cream], cream ? `The Creamer: ${CREAM_STAGES[cream].toLowerCase()}` : ""] : [1],
      with_ && isSex(night, s.position) && grip.her > 1 ? [grip.her, "The Grip"] : [1],
      with_ && w.nipples && NIPPLES_IN.has(position) ? [S.her.piercing, "her nipple piercings"] : [1], with_ && w.hood && HOOD_IN.has(position) ? [S.her.piercing, "her clit hood piercing"] : [1],
      w.older && !woman.finishes ? [S.her.older, "she takes her time over the first one"] : [1], together ? [1] : [S.warm.her, "they're only warming up"],
      pull, rub, ...w.own, [(S.her.base * share) / (1 + S.her.longer * woman.finishes)],
    ]);
    const extra = with_ ? push + (how.gift ? S.giftHer : 0) : 0, before = woman.at;
    woman.fresh = false;
    woman.at = Math.min(100, before + by + extra);
    const finished = came.some((who) => same(who, woman.name)) || (forecast && woman.at >= 100);
    if (with_) {
      last.her = Math.round((finished ? 100 : Math.min(99, woman.at)) - before);
      last.why.her = [...(push ? ["the change lets it all go at once"] : []), ...said, ...why];
      if (together) {
        if (isPace) woman.pace = true;
        if (s.closeness === w.closeness) woman.closeness = true;
        if (isSpot && !woman.found) { woman.found = true; last.moments.push("spot"); }
        if (s.position && !woman.tried.includes(position)) woman.tried.push(position);
        if (CLOSENESS_AT[s.closeness] > woman.comfort + cream * S.comfort.cream) last.why.her.push("it's more than she's used to");
        woman.comfort = Math.min(100, woman.comfort + S.comfort.press);
      }
    }
    if (finished) { woman.finishes += 1; woman.at = S.start.again; woman.soft = S.sensitive.her; last.came.push(woman.name); } else woman.at = Math.min(99, woman.at);
  }

  // --- What the beat leaves behind
  s.tension = clamp(s.tension + (held ? (edge ? S.hold.tension : 0) : S.tension.press[s.pace]), 0, 1);
  if (together && !held && night.creamer) s.cream = clamp(s.cream + S.cream.press[s.pace] * (night.creamer === "low" ? S.cream.low : 1));
  if (finishing) {
    // (With none of them, he finishes elsewhere.)
    const where = hers ? whereIn(beat, night, s.position) : "elsewhere", had = s.load, share = Math.min(had, 100 / night.rounds), much = share * (mostOf(night.him) / 100);
    const safe = s.condom && ["inside", "anal"].includes(where);
    s.load = had - share < 0.5 ? 0 : had - share;
    if (!s.load && had) s.emptied = true;
    const bar = { inside: "fill", anal: "anal", swallowed: "swallowed" }[where], added = bar && !safe ? Math.min(much, 100 - hers[bar]) : 0;
    if (bar && !safe) hers[bar] = clamp(hers[bar] + much);
    if (where === "inside" && !safe && had) hers.inside = true;
    if (!was.him.finishes && about.score >= 10 && was.him.presses >= S.lastedPresses && !about.keep?.lasted && hers) { hers.lasted = true; last.moments.push("lasted"); }
    if (!was.him.finishes && night.firstStage && was.him.presses <= S.earlyPresses) last.moments.push("early");
    if (last.came.length) last.moments.push("together");
    last.came.unshift(HIM);
    last.finish = { name: s.whom, where, added: Math.round(added), safe, empty: !had, full: had ? FULLNESS.find(([from]) => had >= from)[1] : "nothing left" };
    s.tension *= S.tension.finish;
    s.him = { at: night.startHim, finishes: was.him.finishes + 1, soft: night.ready(about), climbs: 0, presses: 0, holds: 0 };
    if (night.recovers.length && s.him.soft < S.sensitive.him) last.why.him.push(`${and(night.recovers)}: ready again sooner`);
  }
  last.line = lineOf(last, s, night);
  return s;
};

// What just happened, in one or two short sentences for the screen.
const lineOf = (last, s, night) => {
  const many = night.names.length > 1, who = first(s.whom), finish = last.finish, both = last.moments.includes("together");
  const isHer = last.came.includes(s.whom), others = last.came.filter((name) => name !== HIM && name !== s.whom).map(first);
  const parts = [];
  if (both) parts.push("They finish together.");
  else if (isHer) parts.push(`${many ? who : "She"} finishes, and she's very sensitive now.`);
  if (!isHer) parts.push(`${many ? who : "Her"} +${Math.max(0, last.her)}${last.why.her[0] ? `, ${last.why.her[0]}` : ""}.`);
  if (others.length) parts.push(`${and(others)} finish${others.length > 1 ? "" : "es"} too.`);
  if (finish) parts.push(finish.empty ? "You finish, but you're empty, so nothing is added." : finish.safe ? "You finish in a condom, so her bar stays as it was."
    : finish.where === UNSAID ? "You finish." : finish.where === "inside" ? `You finish: her fill bar +${finish.added}.` : finish.where === "anal" ? `You finish: anal +${finish.added}, no risk of a child.` : finish.where === "swallowed" ? `You finish: swallowed +${finish.added}, no risk of a child.` : "You finish elsewhere.");
  else if (last.why.him[0]?.startsWith("you")) parts.push(`${last.why.him[0].charAt(0).toUpperCase()}${last.why.him[0].slice(1)}.`);
  else parts.push(`You +${Math.max(0, last.him)}.`);
  return parts.join(" ");
};
const beatsOf = (scene) => list(scene?.beats).filter((beat) => beat && typeof beat === "object" && clean(beat.text)).map((beat) => ({ ...beat, how: howOf(beat.how) }));
const played = (night) => beatsOf(night.scene).reduce((state, beat) => stepOn(state, beat, night), atStart(night));

// --- The chance of a child ------------------------------------------------------------------------------
// expecting.js rolls this very percent for a night whose record keeps how full she was. `why` it is 0 where it is:
// she is carrying already, a condom, the pill, his own setting, or not one of her days.
export const riskOf = (world, name, date, fill, { condom = false } = {}) => {
  return riskIn(world || {}, normalizeHousehold(world?.household), name, date, fill, condom);
};
const riskIn = (world, household, name, date, fill, condom) => {
  const none = (why) => ({ pct: 0, why });
  if ([...list(household.pregnancies), ...list(household.expecting)].some((entry) => same(entry.mother, name))) return none("carrying");
  if (condom) return none("condom");
  if (onBirthControl(household, name)) return none("pill");
  const begins = household.settings?.begins;
  if (!["let", "trying"].includes(begins) || (begins === "trying" && !list(household.forms).some((form) => form.kind === "trying" && form.status === "trying" && same(form.name, name)))) return none("never");
  const chance = isGameDate(date) ? chanceWith(world, household, name, date) : 0;
  return chance > 0 ? { pct: riskPct(chance, fill), why: "" } : none("days");
};

// --- As it stands -----------------------------------------------------------------------------------------
const stepNow = (s, night) => {
  const last = beatsOf(night.scene).at(-1);
  if (!s.presses) return "mood";
  if (s.over && !isPress(last)) return "after";
  if (s.him.at >= 90 || s.last.came.length || s.women.some((woman) => woman.at >= 90)) return "peak";
  return s.position || !night.positions.size ? "together" : "close";
};
const drawn = (s, night) => {
  const cream = creamStage(s.cream), hers = s.women.find((woman) => woman.name === s.whom), about = night.women.find((woman) => woman.name === s.whom), many = night.names.length > 1;
  const comfort = clamp(hers.comfort + cream * SUMS.comfort.cream), past = CLOSENESS_AT[s.closeness] > comfort, on = hers.found && s.closeness === about.closeness && (!about.spot || same(s.position, about.spot));
  const pcts = (key) => Object.fromEntries(s.women.map((woman) => [woman.name, whole(woman[key])]));
  return {
    step: stepNow(s, night),
    him: { at: whole(s.him.at), finishes: s.him.finishes, sensitive: s.him.soft > 0, presses: s.him.presses, holds: s.him.holds },
    women: s.women.map((woman) => { const w = night.women.find((one) => one.name === woman.name); return { name: woman.name, at: whole(woman.at), finishes: woman.finishes, sensitive: woman.soft > 0, part: woman.part, comfort: whole(woman.comfort + cream * SUMS.comfort.cream), his: w.his, hers: Math.round(w.hers * 10) / 10, older: w.older }; }),
    tension: { at: whole(s.tension * 100), why: s.why },
    whom: s.whom, closeness: s.closeness, pace: s.pace, position: s.position,
    comfort: { at: whole(comfort), past },
    // `position` once both are found together; `closeness` and `pace` as soon as he has tried hers.
    spot: { position: hers.found ? about.spot : "", closeness: hers.closeness ? about.closeness : "", pace: hers.pace ? about.pace : "", found: hers.found, on, tried: hers.tried.filter((name) => night.spots.some((spot) => fold(spot) === name)).length, of: night.spots.length },
    creamer: { on: Boolean(night.creamer), at: whole(s.cream), stage: CREAM_STAGES[cream] },
    load: { at: Math.round(clamp(s.load, 0, LOAD_MOST)), empty: s.load <= 0, rounds: night.rounds, most: mostOf(night.him) },
    fill: Object.fromEntries(s.women.map((woman) => { const { pct, why } = riskIn(night.world, night.h, woman.name, night.day, whole(woman.fill), s.condom); return [woman.name, { at: whole(woman.fill), risk: pct, why }]; })),
    swallowed: pcts("swallowed"), anal: pcts("anal"),
    friction: Math.round(s.friction * 100),
    tags: [
      cream ? `The Creamer: ${CREAM_STAGES[cream]}` : "", on ? "Her sweet spot" : "", s.him.at >= 100 ? "You're on the edge" : "", s.him.soft ? "You're sensitive" : "",
      ...s.women.filter((woman) => woman.soft).map((woman) => (many ? `${first(woman.name)} is sensitive` : "She's sensitive")), past && s.position ? "Past her comfort" : "", s.load <= 0 ? "You're empty" : "",
    ].filter(Boolean),
    last: s.last,
  };
};
export const nightOf = (world, scene, { date = "" } = {}) => { const night = nightFor(world, scene, date); return night ? drawn(played(night), night) : null; };

// --- A beat before it is written -----------------------------------------------------------------------------
// What the beat will keep: his settings, and what he pressed where the button says it (each by its exact words).
const FASTER = Object.freeze({ "fuck harder": "hard", "fuck rough": "rough" });
const howFor = (night, was, asked, given) => {
  const said = saidOf(asked), how = { closeness: was.closeness, pace: was.pace, position: was.position, ...howOf(given) };
  delete how.declined;
  how.position = night.positions.get(fold(said))?.name || night.positions.get(fold(how.position))?.name || "";
  // (Not chosen: left open, for the one the answer has him inside, else whoever he was with.)
  how.whom = night.names.find((name) => same(name, how.whom)) || (night.names.length > 1 ? "" : was.whom);
  const at = NIGHT_PACES.indexOf(how.pace), least = FASTER[fold(said)];
  if (least) how.pace = NIGHT_PACES[Math.max(at, NIGHT_PACES.indexOf(least))];
  // (The step is taken from where the last beat was, once, whether or not the screen has moved the setting itself.)
  if (["slow down", "speed up"].includes(fold(said)) && how.pace === was.pace) how.pace = NIGHT_PACES[Math.max(0, Math.min(3, at + (fold(said) === "speed up" ? 1 : -1)))];
  if (fold(said) === "hold back") how.held = true;
  if (fold(said) === fold(SHOWER_MOVE)) how.shower = true;
  if (night.grip) how.grip = night.grip; else delete how.grip;
  const gift = how.gift || night.names.flatMap((name) => giftsTonight(night.h, name, Infinity)).find((entry) => same(entry.move, said))?.item;
  if (gift) how.gift = gift;
  const finish = finishAsked(asked), practice = finish && night.bedroom.practices.find((entry) => entry.finish && same(entry.name, finish));
  if (finish && !how.where) how.where = practice ? whereOf(practice) : isSex(night, how.position) ? "inside" : "elsewhere";
  if (how.where) delete how.held;
  if (usedIn({ asked, how }, ["used", "none"].includes(night.scene.protection) ? night.scene.protection === "used" : was.condom)) how.protection = "used"; else if (was.condom) how.protection = "none"; else delete how.protection;
  return howOf(how);
};
const tensionWord = (at) => (at >= 0.66 ? "very high" : at >= 0.33 ? "high" : "");
// i18n-ignore: the model's instructions, never shown.
const toldOf = (s, was, night, how, edge) => {
  const cream = creamStage(s.cream), finish = s.last.finish, hers = s.last.came.filter((name) => name !== HIM), stays = s.women.filter((woman) => woman.part !== "out");
  const bar = (woman) => (hers.includes(woman.name) ? 100 : whole(woman.at));
  const tense = tensionWord(was.tension), past = s.position && s.last.why.her.includes("it's more than she's used to");
  return [
    `The game sets the bars: ${[`his ${finish ? 100 : whole(s.him.at)}`, ...stays.map((woman) => `${woman.name}'s ${bar(woman)}`)].join(", ")}.`,
    `As he has it: ${[night.names.length > 1 ? `with ${s.whom}` : "", s.position, CLOSENESS_LABEL[s.closeness].toLowerCase(), PACE_LABEL[s.pace].toLowerCase()].filter(Boolean).join(", ")}${past ? ", more than she is used to" : ""}.`,
    [tense ? `Tension ${tense}` : "", cream ? `The Creamer: ${CREAM_STAGES[cream].toLowerCase()}` : ""].filter(Boolean).map((said) => `${said}.`).join(" "),
    s.last.moments.includes("together") ? "They finish in the same moment: make it one." : "",
    finish ? `He finishes (${finish.full}): "Him" in came.` : edge ? "He is right on the edge: he does not finish unless his own words say so." : how.held ? "He holds back and does not finish." : "",
    hers.length ? `${and(hers)} finish${hers.length > 1 ? "" : "es"} in it: ${hers.map((name) => `"${name}"`).join(", ")} in came.` : "",
    s.last.moments.includes("lasted") ? "He has never lasted like this with her: she notices, and will remember." : "",
    s.last.moments.includes("early") ? "It was quick: she takes it her own way, kind, flattered or teasing, never as a failure." : "",
  ].filter(Boolean).join(" ");
};
// `turn`: her turn as the game decided it (sceneDrive.js), so a beat she wants no contact in moves nothing.
export const nightAhead = (world, scene, { asked = "", how = null, date = "", turn = null } = {}) => {
  const night = nightFor(world, scene, date);
  if (!night) return null;
  const was = played(night), kept = howFor(night, was, asked, how), beat = { asked, how: kept, turn, came: [], acts: [], women: [] };
  // (With no beat yet, this is the opening, whatever is asked.)
  const press = isPress(beat) && beatsOf(scene).length > 0, s = press || isShower(beat) ? stepOn(was, beat, night, { forecast: true }) : was;
  const edge = press && !s.last.finish && s.him.at >= 100;
  return {
    press, how: kept, edge,
    him: { at: press && s.last.finish ? 100 : whole(s.him.at), peak: Boolean(press && s.last.finish), rest: Boolean(press && !s.last.finish && (kept?.held || was.him.soft > 0)) },
    ...(night.names.length > 1 ? { group: true } : {}),
    women: s.women.filter((woman) => woman.part !== "out").map((woman) => ({ name: woman.name, at: press && s.last.came.includes(woman.name) ? 100 : whole(woman.at), peak: Boolean(press && s.last.came.includes(woman.name)) })),
    where: press && s.last.finish ? s.last.finish.where : "", full: press && s.last.finish ? s.last.finish.full : "", moments: press ? s.last.moments : [], said: press ? s.last.line : "",
    line: press ? toldOf(s, was, night, kept || {}, edge) : "",
  };
};

// The answer's beat (scene.js beatFromAnswer) held to it: the bars as the game has them, `how` kept on it, whoever was told
// they finish in `came`, and where he finished settled once and for all. A beat without contact leaves every bar alone.
// `settled`: nobody is there to ask (restOfNight.js), so where he finished is as it would be; else, where nothing says it, the beat asks (`how.ask`).
export const withNight = (beat, ahead, { world, scene, how = null, date = "", settled = false } = {}) => {
  const night = nightFor(world, scene, date);
  if (!night || !beat) return beat;
  const was = played(night), full = howOf({ ...(ahead?.how || howFor(night, was, beat.asked, null)), ...howOf(how) }) || {};
  delete full.declined;
  const bars = (s, came = []) => list(beat.women).map((woman) => { const now = s.women.find((one) => same(one.name, woman.name)); return now ? { ...woman, pct: came.includes(now.name) ? 100 : whole(now.at) } : woman; });
  if (!isPress({ ...beat, how: full })) {
    const now = { ...beat, how: full }, s = stepOn(was, now, night), agreed = { closeness: s.closeness, pace: s.pace, position: s.position, whom: s.whom };
    // What of it she turned down, where she did.
    const no = turnedDown(beat) ? howOf(Object.fromEntries(["closeness", "pace", "position", "whom", "gift"].filter((key) => full[key] && full[key] !== agreed[key]).map((key) => [key, full[key]]))) : null;
    return { ...beat, him: whole(was.him.at), women: bars(was), depth: 0, how: howOf({ ...agreed, protection: full.protection, shower: isShower(now), declined: no }) || undefined };
  }
  const apart = new Set(list(beat.women).filter((woman) => night.names.length > 1 && ["out", "watching", "other"].includes(woman?.part)).map((woman) => fold(woman.name)));
  // (With several women, one who was told she finishes does where the answer has him with her.)
  const told = list(ahead?.women).filter((woman) => woman.peak && !apart.has(fold(woman.name))).map((woman) => woman.name);
  const came = [...new Set([...(ahead?.him?.peak ? [HIM] : []), ...list(beat.came), ...told])], done = { ...full };
  if (came.includes(HIM)) delete done.held; else delete done.where;
  if (came.includes(HIM) && !settled && night.bedroom.practices.some((practice) => practice.finish) && !saidWhere({ ...beat, how: done }, night)) done.ask = true; else delete done.ask;
  const s = stepOn(was, { ...beat, came, how: howOf(done) }, night), ended = s.last.finish?.where || "", where = ended === UNSAID ? "" : ended, asked = positionIn({ ...beat, how: full }, night);
  // (What none of them went along with is not one of the beat's acts either.)
  const not = (act) => (asked && !same(asked, s.position) && same(act, asked)) || (full.where && where && where !== full.where && night.bedroom.practices.some((practice) => practice.finish && same(practice.name, act) && whereOf(practice) === full.where));
  return { ...beat, came, ...(Array.isArray(beat.acts) ? { acts: beat.acts.filter((act) => !not(act)) } : {}), how: howOf({ ...done, closeness: s.closeness, pace: s.pace, position: s.position, whom: s.whom, where }), him: came.includes(HIM) ? 100 : whole(s.him.at), women: bars(s, came), depth: isSex(night, s.position) ? CLOSENESS_AT[s.closeness] : 0 };
};

// What she has said no to tonight and has not said yes to since, for a beat and for the night's end, so that neither brings it back by itself. Not what he is
// asking her for again now (`asked`, `how`). "" for nothing. i18n-ignore: the model's instructions, never shown.
const GOES_ON = Object.freeze(["go on", "carry on", "go again"]);
export const refusedText = (scene, { asked = "", how = null } = {}) => {
  const parts = (beat, set) => [set?.position, closenessOf(set?.closeness) && CLOSENESS_LABEL[set.closeness], paceOf(set?.pace) && `${PACE_LABEL[paceOf(set.pace)]} pace`, set?.gift, moveAlone(beat.asked)].map(clean).filter(Boolean);
  const no = new Map();
  for (const beat of beatsOf(scene)) {
    if (beat.turn?.response === "declines") {
      if (isOpening(beat) || (!beat.how?.declined && GOES_ON.includes(fold(moveAlone(beat.asked))))) continue;
      const said = parts({}, beat.how?.declined), all = said.length ? said : [`"${moveAlone(beat.asked).slice(0, 80)}"`];
      for (const one of all) if (one.length > 2) no.set(fold(one), one);
    } else if (beat.turn?.sexual !== false) for (const one of parts(beat, beat.how)) { no.delete(fold(one)); no.delete(fold(`"${one.slice(0, 80)}"`)); }
  }
  for (const one of parts({ asked }, how)) { no.delete(fold(one)); no.delete(fold(`"${one.slice(0, 80)}"`)); }
  return no.size ? `${list(scene?.with).length > 1 ? "They have" : "She has"} said no tonight to: ${[...no.values()].slice(-4).join(", ")}. It stays out unless he asks again and gets a yes.` : "";
};

// --- The end of the night ---------------------------------------------------------------------------------------
// How it left each woman who had a part in it: { [name]: { after, why, finishes, fill, risk, riskWhy, drawn, from, to,
// known, found, lasted, older } }, and him: { load, most, emptied, finishes }. null where nothing passed between them.
export const nightEnds = (world, scene, { date = "" } = {}) => {
  const night = nightFor(world, scene, date);
  if (!night) return null;
  const s = played(night);
  if (!s.presses) return null;
  const beats = beatsOf(scene).filter(isPress);
  const hadPart = (name) => night.names.length < 2 || beats.some((beat) => { const part = list(beat.women).find((woman) => same(woman?.name, name))?.part; return !part || !["watching", "out"].includes(part); });
  const both = beats.some((beat) => list(beat.came).includes(HIM) && list(beat.came).length > 1);
  const women = Object.fromEntries(s.women.filter((woman) => hadPart(woman.name)).map((woman) => {
    const w = night.women.find((one) => one.name === woman.name), risk = riskIn(night.world, night.h, woman.name, night.day, whole(woman.fill), s.condom);
    // What it does to how drawn to him she is: up to half a point, for what went well, and never down.
    const moved = Math.min(SUMS.drawnNight, (woman.finishes ? 0.2 : 0) + (woman.finishes > 1 ? 0.1 : 0) + (woman.found && !w.spotWas ? 0.1 : 0) + (both && woman.finishes ? 0.1 : 0) + (woman.lasted ? 0.1 : 0));
    const kept = Number(w.keep?.drawn) || 0, more = Math.max(0, Math.min(moved, SUMS.drawnMost - kept, 10 - w.hers));
    const after = !w.taken ? "" : woman.finishes >= 2 && w.hers >= SUMS.drawnTo ? "hooked" : woman.finishes ? "glowing" : "guilty";
    return [woman.name, {
      after, why: { hooked: `She finished ${woman.finishes} times, and she's drawn to him.`, glowing: "She finished, and it stays with her.", guilty: "She didn't finish, and it's on her mind. She'll want to talk first." }[after] || "",
      finishes: woman.finishes, fill: whole(woman.fill), risk: risk.pct, riskWhy: risk.why, drawn: Math.round(more * 100) / 100, from: Math.round(w.hers * 10) / 10, to: Math.round((w.hers + more) * 10) / 10,
      known: { pace: woman.pace, closeness: woman.closeness }, found: woman.found && !w.spotWas, lasted: woman.lasted, older: w.older,
    }];
  }));
  return { women, him: { load: Math.round(s.load), most: Math.min(MOST_EVER, mostOf(night.him) + (s.emptied ? SUMS.mostNight : 0)), emptied: s.emptied, finishes: s.him.finishes }, condom: s.condom, out: s.out, whom: s.whom, day: night.day };
};
// That, written on the world: sceneKeeps for the next night, and on this night's own rows of the log (once they are filed,
// beside expecting.js withNightCame) `fill`, which the chance of a child is rolled by, and `older`, for a night that counts
// as two towards his next stage. The same scene is only ever kept once. (Once it is, a night begins from what it left:
// what the end of the night shows is asked for before it, nightOf and nightEnds.)
export const nightKeeps = (world, scene, { date = "" } = {}) => {
  const ends = nightEnds(world, scene, { date });
  if (!ends) return world;
  const id = clean(scene.id), keeps = world?.sceneKeeps && typeof world.sceneKeeps === "object" ? world.sceneKeeps : {}, kept = Boolean(id) && keeps.scene === id;
  const women = { ...(keeps.women && typeof keeps.women === "object" ? keeps.women : {}) };
  if (!kept) for (const [name, end] of Object.entries(ends.women)) {
    const key = Object.keys(women).find((one) => same(one, name)) || name, was = women[key] || {};
    const gave = [...new Set([...list(was.out), ...(end && ends.whom === name ? ends.out : [])].map(clean).filter(Boolean))].slice(-40);
    women[key] = {
      fill: end.fill, after: end.after, known: end.known, nights: (Number(was.nights) || 0) + 1, date: ends.day,
      ...((Number(was.drawn) || 0) + end.drawn > 0 ? { drawn: Math.round(((Number(was.drawn) || 0) + end.drawn) * 100) / 100 } : {}),
      ...(gave.length ? { out: gave } : {}), ...(was.lasted || end.lasted ? { lasted: was.lasted || ends.day || "yes" } : {}),
    };
  }
  const nights = list(world?.household?.log?.nights), end = (row) => Object.entries(ends.women).find(([name]) => same(name, row?.name))?.[1];
  const onRow = (row) => { const hers = id && row?.sceneId === id ? end(row) : null; return hers ? { ...row, fill: ends.condom ? 0 : kept ? whole(Number(keepOf(world, row.name)?.fill)) : hers.fill, ...(hers.older ? { older: true } : {}) } : row; };
  return {
    ...world, ...(kept ? {} : { sceneKeeps: { ...keeps, ...(id ? { scene: id } : {}), him: { load: ends.him.load, most: ends.him.most, date: ends.day }, women } }),
    ...(nights.some((row) => onRow(row) !== row) ? { household: { ...world.household, log: { ...world.household.log, nights: nights.map(onRow) } } } : {}),
  };
};
// How she stands on a day between two nights: { fill, after, known: { pace, closeness, spot }, nights, date, drawn, lasted }
// or null where no night of theirs is kept.
export const standsOn = (world, name, date) => {
  const keep = keepOf(world, name);
  if (!keep) return null;
  const spot = spotKnown(profileOf(world?.household, name));
  return { fill: whole(fillOn(keep, date)), after: leftWith(world, name, date)?.after || "", known: { pace: keep.known?.pace === true ? lovedPace(name) : "", closeness: spot || keep.known?.closeness === true ? lovedCloseness(name) : "", spot }, nights: Number(keep.nights) || 0, date: isGameDate(keep.date) ? keep.date : "", drawn: Number(keep.drawn) || 0, lasted: clean(keep.lasted) };
};
export const loadNow = (world, date) => ({ at: Math.round(loadOn(world?.sceneKeeps?.him, date)), most: mostOf(world?.sceneKeeps?.him) });
