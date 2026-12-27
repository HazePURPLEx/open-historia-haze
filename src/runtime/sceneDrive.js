/*! Open Historia — each adult's drive, and the partner's own turn in a live scene © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one-to-one rework (docs/integration/one-to-one-rework.md, "Opus High | Live scenes and sex drive"): the game, not
// the model, decides what she does with his move, from who she is and how she is right now, and each adult carries a
// drive that the scene, its ending and the days between change. The beat's text is still the model's; what she chose,
// why, and what it did to them both is the game's, kept on the beat, so taking a beat back or writing it again removes
// or repeats exactly its effects and nothing else.
//
// Field map (all numbers 0 to 100 unless said):
//   libido        long-term baseline. Read from the save (world.sceneDrive.baseline, set by the player; else what the
//                 Bedroom's own rules say of his drive, or her record's words); 50 where the save is silent.
//   desire        how much they want it now. Returns towards libido with time apart (faster for a higher libido); rises
//                 with anticipation, a welcome, a liked move; falls after satisfaction and when stopped.
//   attraction    to this person: his is her card's 1-10 (household profile), hers is read from his looks, Magnetism as set,
//                 nights together and how the last one went. It colours desire, never consent.
//   stamina       physical reserve. Each beat spends some, a peak more; rest restores it within the day, faster with
//                 an ability that says so (recovery).
//   satisfaction  how the encounter is going, and how the last one went (carried to the next meeting).
//
// world.sceneDrive = { baseline: { [person]: { libido, by } }, encounters: [{ scene, with, date, people: { [person]:
//   { desire, stamina, satisfaction, stopped, highlight } } }] } with person "Him" or her name. An encounter is rewritten
// from the scene's beats after each accepted beat (withEncounterKept), so it is the beats' projection, never a second
// writer. The scene's end leaves it as it stood (sceneEnd is Integration's).
//
// Consent is never computed here: the scene gate (sceneGate.js) and her own decline stand above all of it. Desire,
// attraction, his powers and past nights only shape what she offers once she is willing; a decline, a pause or a stop
// ends sexual contact in that beat whatever the numbers say.
//
// Pure, and runs in bare node. Text here is the game's instructions to the scene's model, and never explicit.
import { diffGameDays, isGameDate } from "./gameDates.js";
import { stageOf } from "./household.js";
import { isMagnetism, normalizeCharacter } from "./character.js";
import { leftWith } from "./afterHim.js";
import { ageOn } from "./ages.js";
import { NIGHT_PACES, paceOf } from "./nightSums.js";
import { moveAlone } from "./scene.js";
import { EXPERIENCE, easeOf } from "./sceneEase.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const clamp = (value, low = 0, high = 100) => Math.max(low, Math.min(high, Math.round(Number(value) || 0)));
const hash = (text) => { let h = 7; for (const c of String(text)) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };
const sameName = (a,b) => Boolean(fold(a)) && fold(a) === fold(b);
const participant = (world,name) => {
  const matches=list(world?.circle?.people).filter(row=>sameName(row.name,name));
  return matches.length===1 ? matches[0] : null;
};
const knownTo = (world, row, name) => {
  const card=participant(world,name);
  if (row?.participantId) return !!card && card.id===row.participantId;
  return list(world?.circle?.people).filter(c=>sameName(c.name,name)).length<=1;
};

export const HIM = "Him";
export const LIBIDO_STEPS = Object.freeze([["low", 30], ["medium", 50], ["high", 75], ["very high", 92]]);
export const DRIVE_MOST_ENCOUNTERS = 60;

// --- Baselines ------------------------------------------------------------------------------------------------------
const HIGH_DRIVE = /\b(?:(?:a\s+)?strong(?:,|\s+and)?\s+constant\s+drive|high\s+(?:sex\s+)?drive|high\s+libido|insatiable|never\s+(?:satisfied|tires))\b/i;
const LOW_DRIVE = /\b(?:low\s+(?:sex\s+)?drive|low\s+libido|little\s+interest\s+in\s+sex|asexual)\b/i;
const WARM_WORDS = /\b(passionate|adventurous|wild|flirt\w*|sensual|playful|bold|hungry)\b/i;
const COOL_WORDS = /\b(shy|reserved|guarded|careful|prim|prudish|cool|distant)\b/i;
const profileOf = (household, name) => list(household?.profiles).find((row) => sameName(row?.name, name)) || null;
const recordOf = (world, name) => [...list(world?.household?.brides), ...list(world?.household?.girlfriends), ...list(world?.household?.lovers), ...list(world?.household?.contacts), ...list(world?.household?.mirrors), ...list(world?.circle?.people)].filter((row) => sameName(row?.name, name));
const wordsOf = (world, name) => [profileOf(world?.household, name), ...recordOf(world, name)].filter(Boolean).map((row) => [row.personality, row.notes, row.life, row.likes, row.standing].map(clean).join(" ")).join(" ");

// Long-term libido, and where it came from: { libido, from: "you" | "rules" | "record" | "default" }.
export const libidoOf = (world, person) => {
  const set = Object.entries(world?.sceneDrive?.baseline || {}).find(([key]) => sameName(key, person))?.[1];
  if (Number.isFinite(Number(set?.libido)) && (person === HIM || knownTo(world,set,person))) return { libido: clamp(set.libido), from: "you" };
  if (person === HIM) {
    const said = [world?.household?.bedroom?.body, world?.household?.bedroom?.rules, world?.character?.body].map(clean).join(" ");
    if (HIGH_DRIVE.test(said)) return { libido: 90, from: "rules" };
    if (LOW_DRIVE.test(said)) return { libido: 30, from: "rules" };
    return { libido: 50, from: "default" };
  }
  const words = wordsOf(world, person);
  if (HIGH_DRIVE.test(words)) return { libido: 85, from: "record" };
  if (LOW_DRIVE.test(words)) return { libido: 30, from: "record" };
  // Silent: 50, moved by her own words and a little by who she is, so two silent partners are not the same person.
  const lean = (WARM_WORDS.test(words) ? 15 : 0) - (COOL_WORDS.test(words) ? 12 : 0) + ((hash(fold(person)) % 17) - 8);
  return { libido: clamp(50 + lean), from: words ? "record" : "default" };
};
export const withLibido = (world, person, libido) => ({ ...world, sceneDrive: { ...(world?.sceneDrive || {}), baseline: { ...(world?.sceneDrive?.baseline || {}), [clean(person)]: { libido: clamp(libido), by: "you", ...(person !== HIM && participant(world,person)?.id ? {participantId:participant(world,person).id} : {}) } } } });
export const withoutLibido = (world, person) => {
  const baseline = Object.fromEntries(Object.entries(world?.sceneDrive?.baseline || {}).filter(([key]) => !sameName(key, person)));
  return { ...world, sceneDrive: { ...(world?.sceneDrive || {}), baseline } };
};

// --- His established strengths, from his sheet (checkpoint 3) ---------------------------------------------------------
// Read from what his powers say they do and how each is set; a power set Off gives nothing. The Bedroom's bars already
// use attraction, his first stamina stage and the powers that act while he is inside her (sceneBars.js): those are not
// counted again here. { recovery, skill, appeal, afterglow, mastery, notes }.
const POWER_SAYS = {
  recovery: /\b(regenerat\w*|fast recovery|quick(?:er)? recovery|lost sleep|tireless|never tires|endless stamina)\b/i,
  skill: /\b(lover|seduc\w*|technique|what (?:she|they|a woman) (?:wants|likes)|reads (?:her|people)|forgets nothing|treats her|all his attention|keep a partner on the edge)\b/i,
  afterglow: /\b(comes back through her|aftershock|afterglow|echo)\b/i,
};
export const strengthsOf = (world) => {
  const character = normalizeCharacter(world?.character);
  const on = character.powers.filter((power) => fold(power.setting) !== "off");
  const level = (power) => (fold(power.setting) === "low" ? 0.5 : 1);
  const pick = (kind) => on.filter((power) => POWER_SAYS[kind].test(`${power.name} ${power.does}`)).reduce((top, power) => Math.max(top, level(power)), 0);
  // Skill adds up (an always-on memory for what she likes, and a setting that gives her all his attention), to 1.
  const skill = Math.min(2, on.filter((power) => POWER_SAYS.skill.test(`${power.name} ${power.does}`)).reduce((sum, power) => sum + level(power), 0)) / 2;
  const stage = stageOf(world?.household);
  const tiers = list(stage.tiers);
  const at = tiers.findIndex((tier) => fold(tier.name) === fold(stage.tier));
  // His experience with women by his stamina stage: 0 at the first, 1 at the last.
  const mastery = tiers.length > 1 && at >= 0 ? at / (tiers.length - 1) : 0;
  // (How he draws people: his mark, and Magnetism as it is set. Never a word found in a power's text.)
  const draw = on.filter(isMagnetism).reduce((top, power) => Math.max(top, level(power)), 0);
  const looks = Number(character.looks) || Number(world?.character?.looks) || 0;
  const drive = HIGH_DRIVE.test(clean(world?.household?.bedroom?.body)) && /\bfast recovery\b/i.test(clean(world?.household?.bedroom?.body));
  const out = { recovery: Math.max(pick("recovery"), drive ? 1 : 0), skill, appeal: Math.max(draw, looks >= 8 ? 0.5 : 0), afterglow: pick("afterglow"), mastery, looks };
  out.notes = [out.recovery ? "recovers fast" : "", out.skill ? "reads her well" : "", out.mastery >= 0.5 ? "experienced" : "", out.afterglow ? "the night stays with her" : ""].filter(Boolean);
  return out;
};

// --- Projection: each of them as the scene begins ---------------------------------------------------------------------
// The last meeting with her on or before `before`, never the scene `except` (the one under way keeps its own record).
const encounterWith = (world, name, before = "", except = "") => list(world?.sceneDrive?.encounters)
  .filter((row) => row?.scene !== clean(except) && knownTo(world,row,name) && list(row?.with).some((who) => sameName(who, name)) && (!before || String(row.date) <= before))
  .sort((a, b) => String(a.date).localeCompare(String(b.date))).at(-1) || null;
const nightsWith = (world, name) => Number(list(world?.household?.log?.rows).find((row) => sameName(row?.name, name))?.times) || 0;
// Her attraction to him as she would have it of any man: his looks, and how he has set Magnetism. 0 to 100. What their nights have added to it is kept apart
// (world.sceneKeeps `drawn`, in points of ten: sceneNight.js nightEnds), half a point a night at most, so what is shown after one is all that moved.
export const herAttractionOf = (world) => { const strengths = strengthsOf(world); return clamp(30 + strengths.looks * 4 + strengths.appeal * 10); };
// Desire after `days` apart, from where it was left, towards the libido: a high libido comes back in a day or two.
export const desireAfterDays = (left, libido, days) => {
  if (!(days > 0)) return clamp(left);
  const tau = 0.8 + (100 - libido) / 25;
  return clamp(libido - (libido - left) * Math.exp(-days / tau));
};
// Stamina after `days` of rest: most of it back within the day, faster with recovery.
export const staminaAfterDays = (left, days, recovery = 0) => (days > 0 ? clamp(100 - (100 - left) * Math.exp(-days * 3 * (1 + recovery * 2))) : clamp(left));
// What is left of the last night's satisfaction after `days`: towards 50, slower where it stays with her.
export const satisfactionAfterDays = (left, days, afterglow = 0) => (days > 0 ? clamp(50 + (left - 50) * Math.exp(-days / (5 + afterglow * 10))) : clamp(left));

// Each of them as the scene starts, on `date`: { [person]: { libido, desire, stamina, satisfaction, attraction,
// familiar, nights, lastDate, stoppedLast } }. Anticipation (a plan made for tonight, time apart for someone attracted)
// lifts desire; nothing here starts an encounter.
export const driveAtStart = (world, scene, { date = "" } = {}) => {
  const day = isGameDate(date) ? date : clean(scene?.started);
  const strengths = strengthsOf(world);
  const people = {};
  const planned = Boolean(clean(scene?.plan));
  for (const person of [HIM, ...list(scene?.with)]) {
    const { libido } = libidoOf(world, person);
    const partner = person === HIM ? list(scene?.with)[0] : person;
    const last = encounterWith(world, partner, day, scene?.id);
    const was = last?.people?.[person === HIM ? HIM : clean(person)] || null;
    const days = was && isGameDate(last.date) && isGameDate(day) ? Math.max(0, diffGameDays(last.date, day)) : 30;
    const recovery = person === HIM ? strengths.recovery : 0;
    const attraction = person === HIM ? (Number(profileOf(world?.household, partner)?.attraction) || 5) * 10 : herAttractionOf(world) + (Number(keptOf(world, person)?.drawn) || 0) * 10;
    let desire = was ? desireAfterDays(was.desire, libido, days) : libido;
    // Anticipation: tonight was planned, or they have been apart a while and want each other.
    if (planned) desire += 8;
    if (was && days >= 5 && attraction >= 60) desire += Math.min(12, days);
    desire += Math.round((attraction - 50) / 10);
    people[person] = {
      libido, desire: clamp(desire), attraction: clamp(attraction),
      stamina: was ? staminaAfterDays(was.stamina, days, recovery) : 100,
      satisfaction: was ? satisfactionAfterDays(was.satisfaction, days, person === HIM ? 0 : strengths.afterglow) : 50,
      nights: nightsWith(world, partner), familiar: nightsWith(world, partner) > 0 || Boolean(was), lastDate: last?.date || "", stoppedLast: Boolean(was?.stopped), highlight: was?.highlight || "",
    };
  }
  return people;
};

// --- His move, read ---------------------------------------------------------------------------------------------------
// The screen's own commands, each by its exact words and nothing else ("yes lets see if we can fix this", HazePURPLEx,
// 2026-12-22): "Hold her against the wall" was read as only talking, "Wait for her to undress" as a pause, "Stop teasing
// and kiss her" as a stop for the whole night, and "I want to stop" as going on, by a word in each. Anything else he
// types or picks is a move in his own words: the scene's AI reads what he means by it and says how it went (WENT below).
export const MOVE_KINDS = Object.freeze(["stop", "pause", "checkin", "lead", "private", "together", "slower", "faster", "liked", "limit", "intense", "shower", "move", "begin"]);
const COMMANDS = Object.freeze({
  "begin the scene": "begin", stop: "stop", pause: "pause", "check in with her": "checkin", "let her lead": "lead",
  "go somewhere private with her": "private", "take a shower together": "shower", "spend time together: hold her and talk": "together", "spend time together: just talk": "together",
  "slow down": "slower", "speed up": "faster", "fuck harder": "intense", "fuck rough": "intense",
});
// A move as he said it, without the screen's settings after it.
const saidOf = (move) => fold(moveAlone(move)).replace(/[.!]+$/, "");
export const moveKindOf = (move) => {
  const said = saidOf(move);
  return said ? (Object.hasOwn(COMMANDS, said) ? COMMANDS[said] : "move") : "begin";
};

// --- Her turn (checkpoint 1) --------------------------------------------------------------------------------------------
// What she does with his move, decided before the beat is written: { response, action, reason, initiative, stops,
// sexual, kind }. `response`: welcomes | leads | redirects | slows | pauses | declines | reassures | rests | stops |
// initiates | together. `sexual`: whether the beat may hold sexual contact at all.
const PUBLIC = /\b(bar|pub|restaurant|club|caf[eé]|park|street|office|gala|party|lobby|museum|theatre|cinema|station|train|plane|beach|concert|shop|crowd)\b/i;
const PRIVATE = /\b(home|flat|apartment|bedroom|bed|house|hotel room|suite|his place|her place|room)\b/i;
const VALUES_TIME = /\b(time together|quality time|cosy|cozy|homebody|affectionate|romantic|cuddl\w*|domestic|family)\b/i;
export const isPublicPlace = (place) => PUBLIC.test(clean(place)) && !PRIVATE.test(clean(place));

// Her side, a few ways each, chosen so the same move twice is not met the same way twice.
const SAYS = {
  welcomes: ["welcomes it and answers in kind", "goes with him, clearly enjoying it", "meets him halfway and lets him see she likes it"],
  leads: ["takes the lead and sets the pace herself", "takes over, her way", "decides what comes next and shows him"],
  initiates: ["makes the first move, before he can", "starts it herself, her familiar way with him", "reaches for him first"],
  redirects: ["steers him towards something she prefers", "turns it into something she wants more right now", "suggests something else instead"],
  slows: ["asks him to slow down, and he does", "slows them both down to her pace", "wants it gentler for now"],
  pauses: ["wants to pause and breathe for a moment", "asks for a break", "stops to catch her breath and wants to rest a little"],
  declines: ["says no to that, plainly", "declines it, and he leaves it there", "isn't up for that and tells him"],
  reassures: ["tells him she's fine and means it", "laughs, says she's more than fine, and kisses him quiet", "says she'll tell him if anything changes"],
  rests: ["is tired and would rather rest with him", "wants to lie close and recover", "is done for now and curls up beside him"],
  stops: ["agrees to stop there", "stops with him, unhurried", "is happy to leave it there"],
  together: ["is glad of the time together", "settles in with him, talking", "spends the time close to him, no rush"],
  shower: ["pulls him under the water with her", "washes his back, and turns round for hers", "stands under the warm water with him, in no hurry"],
  private: ["suggests somewhere more private first", "wants them to go somewhere they won't be seen", "proposes they leave for somewhere private"],
};
const pickSay = (key, seed, avoid = "") => {
  const options = SAYS[key];
  const start = hash(seed) % options.length;
  for (let k = 0; k < options.length; k += 1) { const say = options[(start + k) % options.length]; if (say !== avoid) return say; }
  return options[start];
};

// `state`: her current drive ({ desire, stamina, satisfaction, attraction, familiar, highlight }), `his`: his, `move`:
// his move as sent, `context`: { name, likes, spot, place, discretion (scene.js discretionOf), valuesTime,
// ease (sceneEase.js), experience, older, after (how the last night left her: sceneNight.js), previous: [her last turns], again (how many beats just before this one had the very same move), beatIndex, sceneId, strengths, pace }.
const WORN = "she is worn out";
export const RESTED = 40;
// How many beats of it count as the start, and who is new to it: by her experience and how used to him she is, never her desire.
const START_BEATS = 3;
const NEW_TO_IT = 40;
export const partnerTurn = (state, his, move, context = {}) => {
  const kind = moveKindOf(move);
  const previous = list(context.previous);
  const last = previous.at(-1) || null;
  const seed = `${context.sceneId}|${context.beatIndex}|${kind}`;
  const make = (response, reason, extra = {}) => ({
    kind, response, reason, action: `${context.name || "She"} ${extra.say || pickSay(response === "private" ? "private" : response, seed, last?.action?.replace(/^\S+\s/, "") || "")}`,
    initiative: ["leads", "initiates", "redirects", "private"].includes(response), stops: ["stops", "declines", "pauses", "rests", "together", "private"].includes(response) && response !== "redirects",
    // (Asked to slow down, he does: the pace this beat is played at.)
    ...(response === "slows" && ["hard", "rough"].includes(context.pace) ? { pace: "steady" } : {}),
    sexual: !["stops", "declines", "pauses", "rests", "together", "private"].includes(response), ...extra,
  });
  // Ending or stepping back is always hers to grant at once, and his to ask for.
  // Once it has stopped, intimacy stays stopped for the rest of the scene. Staying close and talking is still theirs.
  const stoppedEarlier = previous.some((turn) => turn.response === "stops");
  if (kind === "stop") return make("stops", stoppedEarlier ? "it already ended tonight" : "he asked to stop");
  if (stoppedEarlier) {
    if (kind === "together" || kind === "shower") return make("together", "they stopped earlier; now they just stay close and talk");
    return make("stops", "they stopped earlier tonight, and it stays stopped");
  }
  if (kind === "pause") return make("pauses", "he asked to pause");
  // They leave for somewhere private: the beat is the going, and from then on the place no longer holds her back.
  if (kind === "private") return make("together", "they slip away somewhere they won't be seen", { say: `${context.name || "She"} goes with him, glad to be out of sight` });
  if (kind === "shower") return make("together", "a shower, and nothing more for now", { say: `${context.name || "She"} ${pickSay("shower", seed, last?.action?.replace(/^\S+\s/, "") || "")}` });
  if (kind === "together") return make("together", state.desire >= 70 && state.stamina >= 40 ? "she enjoys it, and may want more later" : "she values the time together");
  // Her own state first: worn out or not wanting it now, she says so, whatever he asked.
  // Worn out lasts until she has rested (BUGS.md B-63: it lasted one step): through every beat since without contact in it, till she has got enough back.
  const since = previous.slice(previous.findLastIndex((turn) => turn.sexual !== false) + 1);
  if (state.stamina < 15 || (state.stamina < RESTED && since.some((turn) => turn.reason === WORN))) return make("rests", WORN);
  if (state.desire < 20 && kind !== "begin") return make("rests", "she isn't in the mood any more");
  // An affair at a public place: privacy before anything else (her discretion, the place).
  if (context.discretion && isPublicPlace(context.place) && context.discretion.knows !== "knows" && !previous.some((turn) => turn.kind === "private")) return make("private", `her ${context.discretion.role || "partner"} must not hear of it, and they are in public`);
  if (kind === "begin") {
    // Last time is still with her: she wants to talk before anything else. A turn of hers, and the night goes on from it.
    if (context.after === "guilty") return make("together", "last time is on her mind, and she wants to talk first");
    // A partner who values their time together and isn't in the mood tonight chooses that over an encounter.
    if (context.valuesTime && (state.desire < 45 || state.stamina < 35)) return make("together", state.stamina < 35 ? "she's had a long day and wants his company more" : "she'd rather simply be with him tonight");
    if (state.desire < 30) return make("together", "she isn't in the mood tonight");
    if (state.familiar && state.desire >= 60) return make("initiates", context.spot ? `she knows what she likes with him (${context.spot})` : "they know each other now", context.spot ? { plan: context.spot } : {});
    return make("welcomes", state.familiar ? "she's glad to see him" : "a first night: curious and a little nervous");
  }
  if (kind === "checkin") {
    // Asked again and again, she stops answering the question and shows him instead.
    const asked = previous.filter((turn) => turn.kind === "checkin").length;
    if (state.desire < 35 || state.stamina < 30) return make("slows", "she's honest: she wants it gentler or a rest");
    if (asked >= 1 && last?.kind === "checkin") return make("leads", "asked twice, she answers by taking over");
    return make("reassures", "she's enjoying it");
  }
  if (kind === "lead") {
    if (state.desire < 40) return make("together", "given the choice, she'd rather slow right down and be close");
    return make("leads", context.spot ? `she goes for what she likes (${context.spot})` : context.likes ? `she chooses from what she likes (${clean(context.likes).split(/[,;]/)[0]})` : "she shows him what she wants", context.spot ? { plan: context.spot } : {});
  }
  // Somebody new to it, or not used to him yet, slows a rough start, however much she wants him (BUGS.md B-63: it was answered "she wants it too").
  const rough = kind === "intense" || (["hard", "rough"].includes(context.pace) && ["move", "faster"].includes(kind));
  const first = context.experience === "none" && !state.familiar;
  if (rough && (first || (context.ease ?? 100) < NEW_TO_IT) && previous.filter((turn) => turn.sexual !== false && turn.kind !== "begin").length < START_BEATS)
    return make("slows", first ? "it is all new to her, and she wants to start slower" : "she isn't used to him yet, and wants to start slower");
  if (kind === "intense" || kind === "faster") {
    if (state.desire < 55 || state.stamina < 35) return make("slows", "she isn't there yet");
    if (/\b(slow|gentle|tender)\b/i.test(context.likes || "") && previous.filter((turn) => turn.kind === kind).length >= 1) {
      // Said once; the next time she shows him instead of saying it again.
      if (last?.response === "redirects") return make("leads", "she shows him the slower way she likes it");
      return make("redirects", "she likes it slower, and says so");
    }
    return make("welcomes", "she wants it too");
  }
  if (kind === "slower") return make(state.desire >= 85 && state.stamina >= 50 ? "leads" : "welcomes", state.desire >= 85 ? "she wants more than slow, and takes over" : "it suits her");
  const ledLately = previous.slice(-2).some((turn) => turn.initiative);
  // Anything else he does: welcomed while she is receptive; a partner far keener than him, or repeated moves, she takes
  // over; a mismatch she redirects.
  const sameAgain = (context.again || 0) >= 2 && previous.slice(-2).every((turn) => turn.response === "welcomes");
  if (sameAgain && state.desire >= 50) return make("leads", "after the same thing twice she wants to change it up");
  if (state.desire - (his?.desire ?? 50) >= 25 && state.stamina >= 40 && !ledLately) return make("initiates", "she wants it more than he does right now");
  // Shown what he can do, a satisfied partner wants to give it back and takes her turn (his abilities, only while on).
  const skilled = (context.strengths?.skill || 0) + (context.strengths?.mastery || 0);
  if (skilled >= 1 && (state.satisfaction ?? 50) >= 75 && state.stamina >= 40 && !ledLately) return make("initiates", "he's shown her what he can do, and she wants to give some of it back");
  // An older woman leads more: as soon as it has been two beats since she last did.
  if (context.older && previous.length >= 2 && !ledLately && state.desire >= 45 && state.stamina >= 40) return make("leads", "she knows what she wants, and shows him");
  if (state.desire < 40) return make("slows", "she needs more time");
  return make("welcomes", "she's into it");
};

// --- The accepted turn (checkpoint 2 and 3) -----------------------------------------------------------------------------
// What an accepted beat did to them both: { [person]: state } after it. `beat`: the saved beat (its bars, who came);
// `turn`: her turn. Skill counts only while she is receptive, and only once per beat.
// A rise that slows near the top, so a very good night and an exceptional one still differ.
const raise = (value, gain) => (gain > 0 ? clamp(value + (gain * (100 - value)) / 100) : clamp(value + gain));
export const afterTurn = (people, turn, beat, { name = "", strengths = {}, pace = "steady" } = {}) => {
  const out = Object.fromEntries(Object.entries(people).map(([key, value]) => [key, { ...value }]));
  const her = out[name] || Object.values(out).find((_, at) => at === 1);
  const him = out[HIM];
  if (!her || !him) return out;
  const came = new Set(list(beat?.came));
  const spend = { gentle: 2, steady: 4, hard: 6, rough: 8 }[paceOf(beat?.how?.pace || pace)] ?? 4;
  const receptive = turn?.sexual && !["slows", "redirects"].includes(turn?.response);
  // Skill shown: a move she likes, letting her lead when she wanted to, a check-in, his experience, his read of her.
  const shown = receptive ? (clean(beat?.liked) || turn.kind === "liked" ? 6 : 0) + (turn.kind === "lead" || turn.response === "leads" ? 4 : 0) + Math.round((strengths.mastery || 0) * 6) + Math.round((strengths.skill || 0) * 8) : 0;
  if (turn?.sexual) {
    her.stamina = clamp(her.stamina - spend);
    him.stamina = clamp(him.stamina - Math.round(spend * (1 - (strengths.recovery || 0) * 0.6)));
    // (Slowed down where she asked for it, she warms to it; only being hurried on past that cools her. It cooled her
    // either way, so one who started a little cool said "slower" to every beat until she was out of the mood.)
    const heard = turn.response === "slows" && !["faster", "intense"].includes(turn.kind);
    her.desire = clamp(her.desire + (receptive ? 4 + Math.round(shown / 2) : heard ? 4 : -4));
    him.desire = clamp(him.desire + 3);
    her.satisfaction = raise(her.satisfaction, (receptive ? 3 + shown : -3));
    him.satisfaction = raise(him.satisfaction, 3);
  } else if (turn?.response === "together" || turn?.response === "rests") {
    her.stamina = clamp(her.stamina + (turn.response === "rests" ? 15 : 10));
    him.stamina = clamp(him.stamina + 10);
    her.satisfaction = raise(her.satisfaction, 4);
  } else if (turn?.response === "declines") {
    her.desire = clamp(her.desire - 8);
  } else if (turn?.response === "stops" || turn?.response === "pauses") {
    her.desire = clamp(her.desire - 5);
  }
  if (turn?.response === "reassures") her.satisfaction = raise(her.satisfaction, 2);
  for (const who of came) {
    const key = who === HIM ? HIM : Object.keys(out).find((person) => sameName(person, who));
    if (!key) continue;
    const person = out[key];
    const fast = key === HIM ? strengths.recovery || 0 : 0;
    person.satisfaction = raise(person.satisfaction, 35 + (key === HIM ? 0 : shown * 2));
    person.desire = clamp(person.desire - Math.round(35 * (1 - fast * 0.7) * (1 - (person.libido - 50) / 200)));
    person.stamina = clamp(person.stamina - Math.round(15 * (1 - fast * 0.7)));
  }
  if (turn?.response === "stops") { her.stopped = true; him.stopped = true; }
  return out;
};

// Ten years or more older than he is, by the days they were born; where either is not written down, the Bedroom's band says it.
export const OLDER_BY = 10;
export const isOlder = (world, name, date = "") => {
  const his = ageOn(world?.character?.born, date), hers = ageOn(participant(world, name)?.born, date);
  return his !== null && hers !== null ? hers - his >= OLDER_BY : fold(profileOf(world?.household, name)?.band) === "mature";
};
// What the nights before left her with (sceneNight.js nightKeeps), or null.
export const keptOf = (world, name) => Object.entries(world?.sceneKeeps?.women || {}).find(([key]) => sameName(key, name))?.[1] || null;

// The scene's drive, folded over its beats from the start: each beat's turn and what it did. { start, now, turns }.
export const driveOfScene = (world, scene, { date = "" } = {}) => {
  const start = driveAtStart(world, scene, { date });
  const strengths = strengthsOf(world);
  const name = list(scene?.with)[0] || "";
  let now = start;
  const turns = [];
  for (const beat of list(scene?.beats)) {
    if (beat.turn && !beat.turn.group) { turns.push(beat.turn); now = afterTurn(now, beat.turn, beat, { name, strengths, pace: scene.pace }); }
  }
  return { start, now, turns, strengths };
};
// Her turn for his next move, from the scene as it stands. `world` for her record, `move` as sent.
// (`pace`: the one this beat is asked for at.)
export const nextTurn = (world, scene, move, { date = "", discretion = null, pace = "" } = {}) => {
  const drive = driveOfScene(world, scene, { date });
  const name = list(scene?.with)[0] || "";
  const profile = profileOf(world?.household, name);
  const words = wordsOf(world, name);
  const card=participant(world,name);
  const personal=card && list(world.household?.personal).find(r=>r.id===card.id && sameName(r.name,name));
  const before = list(scene?.beats).map((entry) => saidOf(entry.asked)).reverse();
  const other = before.findIndex((said) => said !== saidOf(move));
  const turn = partnerTurn(drive.now[name] || { desire: 50, stamina: 100, satisfaction: 50 }, drive.now[HIM], move, {
    name: name.split(" ")[0], likes: [profile?.likes,personal?.preference].filter(Boolean).join("; "), spot: profile?.spot, place: scene?.place, discretion,
    // (Where the Bedroom says nothing of his body, there is nothing to be used to: scene.js sceneTonight.)
    ...(clean(world?.household?.bedroom?.body) ? { ease: easeOf(profile) } : {}), experience: Object.hasOwn(EXPERIENCE, profile?.experience || "") ? profile.experience : "",
    older: isOlder(world, name, date || scene?.started), after: leftWith(world, name, date || scene?.started)?.after || "",
    valuesTime: VALUES_TIME.test(words) || list(world?.household?.brides).some((row) => sameName(row?.name, name)),
    previous: drive.turns, again: other < 0 ? before.length : other, beatIndex: list(scene?.beats).length, sceneId: scene?.id, pace: paceOf(pace) || scene?.pace, strengths: drive.strengths,
  });
  // Asked to go faster, she would rather not: it is played no faster than the pace she last went along with.
  const now = NIGHT_PACES.indexOf(turn.pace || paceOf(pace)), was = NIGHT_PACES.indexOf(paceOf(scene?.pace));
  const slower = turn.sexual && (["slows", "redirects"].includes(turn.response) || (["intense", "faster"].includes(turn.kind) && turn.response === "leads")) && was >= 0 && now > was;
  return { ...turn, ...(slower ? { pace: NIGHT_PACES[was] } : {}), beat: list(scene?.beats).length };
};

// What the beat is told of her turn and of them both (sceneVariables' sceneTonight). i18n-ignore: model instructions.
export const turnText = (turn, drive, name) => {
  if (!turn) return "";
  const her = drive?.now?.[name];
  const him = drive?.now?.[HIM];
  const lines = [`Her side of this beat, decided by the game (play it as decided; it is hers, not his): ${turn.action}, because ${turn.reason}.${turn.plan ? ` What she goes for: ${turn.plan}.` : ""}`];
  if (!turn.sexual) lines.push("No sexual contact in this beat: put nothing in acts or came. They stay together as the moment allows.");
  if (turn.response === "stops") lines.push("This is where it ends tonight: close it warmly, with nothing more between them.");
  if (turn.sexual && turn.kind === "move") lines.push(READ_HIS_MOVE);
  if (her && him) lines.push(`How they are now, for tone only (never say numbers): she ${wantWord(her.desire)}, ${tiredWord(her.stamina)}; he ${wantWord(him.desire)}, ${tiredWord(him.stamina)}.`);
  return lines.join("\n");
};
export const wantWord = (desire) => (desire >= 80 ? "wants him badly" : desire >= 60 ? "wants this" : desire >= 40 ? "is warm to it" : desire >= 20 ? "is lukewarm" : "isn't in the mood");
export const youWantWord = (desire) => (desire >= 80 ? "want her badly" : desire >= 60 ? "want this" : desire >= 40 ? "are warm to it" : desire >= 20 ? "are lukewarm" : "aren't in the mood");
export const tiredWord = (stamina) => (stamina >= 70 ? "full of energy" : stamina >= 40 ? "a little tired" : stamina >= 15 ? "tired" : "worn out");

// --- A move in his own words, as the beat played it ----------------------------------------------------------------------
// `went`, the answer's: the beat goes on between them (on), or it turned to talk or closeness, a break, her no, or a stop
// for the night, by him or by her. It can only hold a beat back: what the game had her say no to stays a no, whatever the
// answer claims.
export const WENT = Object.freeze(["on", "talk", "pause", "no", "stop"]);
const PLAYED = Object.freeze({
  talk: ["together", "the moment asked for it"], pause: ["pauses", "one of them wanted a moment"],
  no: ["declines", "it wasn't what she wanted"], stop: ["stops", "one of them wanted to leave it there"],
});
export const turnAsPlayed = (turn, went, { name = "" } = {}) => {
  const [response, reason] = PLAYED[clean(went).toLowerCase()] || [];
  if (!turn || turn.sexual === false || !response) return turn;
  const { plan: _plan, ...rest } = turn;
  return { ...rest, response, reason, action: `${clean(name).split(" ")[0] || "She"} ${pickSay(response, `${turn.beat}|${turn.action}`)}`, initiative: false, stops: true, sexual: false };
};
// What a beat on such a move is told. i18n-ignore: model instructions.
const READ_HIS_MOVE = "His move is in his own words: take it for what he means by it, never for one word in it. Nearly always it just goes on (went: on). Only where he means to talk, rest or stop, or she would rather, the beat is that instead (went: talk, pause, no or stop): no acts, no came.";

// --- Several women -------------------------------------------------------------------------------------------------------
// Each with her own say: what the beat was for each of them is the answer's (scene.js PARTS), and one who is out has
// stopped for tonight, whatever the others do.
export const outTonight = (scene) => [...new Set(list(scene?.beats).flatMap((beat) => list(beat.women).filter((woman) => woman.part === "out").map((woman) => clean(woman.name))))];
const GROUP_SAYS = {
  stops: "leave it there, all of them", pauses: "take a moment", together: "stay close and talk", welcomes: "go on, each in her own way",
};
export const groupTurn = (scene, move) => {
  const kind = moveKindOf(move);
  const make = (response, reason) => ({ group: true, kind, response, reason, action: `They ${GROUP_SAYS[response]}`, initiative: false, stops: response !== "welcomes", sexual: response === "welcomes", beat: list(scene?.beats).length });
  const stopped = list(scene?.beats).some((beat) => beat.turn?.response === "stops");
  if (["together", "private", "shower"].includes(kind)) return make("together", stopped ? "they stopped earlier; now they just stay close" : "it's time together they want");
  if (kind === "stop" || stopped) return make("stops", kind === "stop" && !stopped ? "he asked to stop" : "they stopped earlier tonight, and it stays stopped");
  if (outTonight(scene).length >= list(scene?.with).length) return make("stops", "they've all had enough for tonight");
  if (kind === "pause") return make("pauses", "he asked to pause");
  return make("welcomes", "each of them decides for herself");
};
// i18n-ignore: model instructions.
export const groupTurnText = (world, scene, turn, { date = "" } = {}) => {
  if (!turn) return "";
  const out = outTonight(scene);
  const now = driveAtStart(world, scene, { date });
  const moods = list(scene?.with).filter((name) => !out.includes(name)).map((name) => `${name} ${wantWord(now[name]?.desire ?? 50)}`);
  if (!turn.sexual) return ["No sexual contact in this beat: put nothing in acts or came.", turn.response === "stops" ? "This is where it ends tonight: close it warmly, with nothing more between them." : `They ${GROUP_SAYS[turn.response]}.`].join(" ");
  return [
    `Each of them decides for herself, whatever the others do: ${moods.join("; ")} (for tone only).${out.length ? ` ${out.join(" and ")} ${out.length > 1 ? "have" : "has"} stopped for tonight: nothing more with ${out.length > 1 ? "them" : "her"}, part out.` : ""}`,
    "women[].part: inside (he is inside her), with (with him another way), other (with another of them, or herself), watching (or resting), out (she has had enough for tonight).",
    turn.kind === "move" ? READ_HIS_MOVE : "",
  ].filter(Boolean).join("\n");
};

// The screen's contextual choices for his next move, from her state and her last turn: [{ key, label, move }]. Always
// a way to stop; the rest change with how she is.
export const contextChoices = (world, scene, { date = "" } = {}) => {
  const drive = driveOfScene(world, scene, { date });
  const name = list(scene?.with)[0] || "";
  const first = name.split(" ")[0] || "her";
  const her = drive.now[name] || { desire: 50, stamina: 100 };
  const last = drive.turns.at(-1);
  const choices = [];
  const add = (key, label, move) => { if (!choices.some((choice) => choice.key === key)) choices.push({ key, label, move }); };
  if (last && last.response === "private") {
    add("private", "Go somewhere private", "Go somewhere private with her");
    add("together", "Stay and talk", "Spend time together: just talk");
  } else if (last && !last.sexual) {
    add("together", "Stay close and talk", "Spend time together: hold her and talk");
    // After a no he doesn't ask for more: she will, if she wants to. After a stop, not again tonight at all.
    const stopped = drive.turns.some((turn) => turn.response === "stops");
    if (!stopped && her.desire >= 45 && her.stamina >= 30 && last.response !== "declines") add("checkin", `Ask ${first} if she wants more`, "Check in with her");
  } else {
    if (her.desire >= 55 && her.stamina >= 35) add("lead", `Let ${first} lead`, "Let her lead");
    // (Slower is the pace itself set to Gentle, and Carry on.)
    if (paceOf(scene?.pace) === "gentle") add("pace", "Speed up", "Speed up");
    add("checkin", `Check in with ${first}`, "Check in with her");
    if (her.stamina < 45 || her.desire < 40) add("together", "Rest together", "Spend time together: hold her and talk");
    else add("together", "Spend time together", "Spend time together: hold her and talk");
  }
  add("stop", "Stop here", "Stop");
  return choices;
};

// --- Persistence between scenes (handoff) -------------------------------------------------------------------------------
// The scene's outcome as the next meeting reads it: rewritten after each accepted beat from the beats themselves, so a
// beat taken back or written again changes it exactly. `highlight`: the move of his she welcomed most.
export const encounterOf = (world, scene, { date = "" } = {}) => {
  const drive = driveOfScene(world, scene, { date });
  if (!drive.turns.length) return null;
  const name = list(scene?.with)[0] || "";
  const best = list(scene?.beats).filter((beat) => beat.turn?.sexual && ["welcomes", "leads", "initiates", "reassures"].includes(beat.turn.response) && clean(beat.asked) && !/^begin the scene$/i.test(clean(beat.asked)))
    .map((beat) => ({ asked: moveAlone(beat.asked), score: (clean(beat.liked) || beat.turn.kind === "liked" ? 3 : 0) + (list(beat.came).length ? 4 : 0) + (beat.turn.response === "leads" ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)[0];
  const people = Object.fromEntries(Object.entries(drive.now).map(([key, value]) => [key, { desire: value.desire, stamina: value.stamina, satisfaction: value.satisfaction, stopped: Boolean(value.stopped), ...(key !== HIM && best ? { highlight: best.asked.slice(0, 120) } : {}) }]));
  const participantId=participant(world,name)?.id;
  return { ...(participantId ? {participantId} : {}), scene: clean(scene?.id), with: list(scene?.with), date: clean(date) || clean(scene?.started), people, stopped: drive.turns.some((turn) => turn.response === "stops") };
};
export const withEncounterKept = (world, scene, { date = "" } = {}) => {
  if (scene?.with?.length !== 1) return world;
  const encounter = encounterOf(world, scene, { date });
  const others = list(world?.sceneDrive?.encounters).filter((row) => row?.scene !== clean(scene?.id));
  return { ...world, sceneDrive: { ...(world?.sceneDrive || {}), encounters: encounter ? [...others, encounter].slice(-DRIVE_MOST_ENCOUNTERS) : others } };
};
// Those he typed in for a scene and nobody knew before it (`fresh`, kept on the scene): gone with it when it is cancelled, if a name and an age is still
// all there is of them.
const ONLY = new Set(["id", "name", "age", "born", "group", "status"]);
export const withoutTypedIn = (world, fresh) => {
  const fold = (name) => String(name ?? "").trim().toLowerCase(), names = list(fresh).map(fold), h = world?.household || {}, of = (rows) => list(rows).filter((one) => names.includes(fold(one?.name)));
  if (!names.length) return world;
  const bare = (one) => Object.entries(one).every(([key, value]) => ONLY.has(key) || !value || (Array.isArray(value) && !value.length));
  const said = new Set([h.brides, h.girlfriends, h.lovers, h.order, h.contacts].flatMap(of).concat([...of(h.profiles), ...of(world?.circle?.people)].filter((one) => !bare(one))).map((one) => fold(one.name)));
  const gone = (one) => names.includes(fold(one?.name)) && !said.has(fold(one?.name)), without = (rows) => (list(rows).some(gone) ? rows.filter((one) => !gone(one)) : rows);
  const profiles = without(h.profiles), people = without(world?.circle?.people);
  return profiles === h.profiles && people === world?.circle?.people ? world : { ...world, household: { ...h, profiles }, circle: { ...world.circle, people } };
};
export const withoutEncounter = (world, sceneId) => ({ ...world, sceneDrive: { ...(world?.sceneDrive || {}), encounters: list(world?.sceneDrive?.encounters).filter((row) => row?.scene !== clean(sceneId)) } });
const LEFT_HER = Object.freeze({ guilty: "left her guilty, and she wants to talk about it first", glowing: "left her glowing for days", hooked: "got her hooked on him" });
// What the next meeting knows of the last (for the opening beat, and for herSide by Integration): one line or "".
// i18n-ignore: model instructions.
export const lastEncounterText = (world, name, { date = "", except = "" } = {}) => {
  const last = encounterWith(world, name, date, except);
  const hers = last?.people?.[clean(name)] || Object.entries(last?.people || {}).find(([key]) => sameName(key, name))?.[1];
  if (!last || !hers) return "";
  const days = isGameDate(last.date) && isGameDate(date) ? diffGameDays(last.date, date) : null;
  const when = days === null ? "last time" : days === 0 ? "earlier today" : days === 1 ? "yesterday" : `${days} days ago`;
  if (hers.stopped) return `${name} remembers ${when}: they stopped when one of them asked to, and that was respected. She brings it up only if he does, and won't assume tonight goes further.`;
  const left = LEFT_HER[leftWith(world, name, date)?.after];
  return `${name} remembers ${when}${hers.highlight ? `, and one thing in particular that went well: "${hers.highlight}"` : ""}. It ${left ? left : hers.satisfaction >= 70 ? "left her wanting more" : hers.satisfaction >= 50 ? "was good" : "was so-so for her"}.`;
};

// The last meeting with her, for the screen: { days, stopped, highlight, satisfaction } or null.
export const lastTimeOf = (world, name, { date = "", except = "" } = {}) => {
  const last = encounterWith(world, name, date, except);
  const hers = last?.people?.[clean(name)] || Object.entries(last?.people || {}).find(([key]) => sameName(key, name))?.[1];
  if (!last || !hers) return null;
  return { days: isGameDate(last.date) && isGameDate(date) ? diffGameDays(last.date, date) : null, stopped: Boolean(hers.stopped), highlight: hers.highlight || "", satisfaction: hers.satisfaction };
};
// Which step of LIBIDO_STEPS a libido is closest to.
export const libidoStep = (libido) => LIBIDO_STEPS.reduce((best, step) => (Math.abs(step[1] - libido) < Math.abs(best[1] - libido) ? step : best))[0];
