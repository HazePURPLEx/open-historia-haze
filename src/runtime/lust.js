/*! Open Historia — how much each of them wants him, and what a night with her does for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "how about him cuming in a women creates some sort of bonus for him?" · "it should just be a lustting feature rather then a drug" (HazePURPLEx, 2026-12-27;
// docs/integration/lust/plan.md on plan/lust). Read from the log and kept nowhere, so a night undone takes it back, and an old save has it from the nights it holds:
//
//   lustOf(world, name)            0 to 100; lustWord(score) the word for it and what it is worth
//   formBonus(world, form, date)   what his nights as that one of his lives add that day (0.15: 15%), and over(world, form, from, to) as a day of a period has it
//   bonusesNow(world, date)        for him to read: [{ form, by, days, does }]
//   lustPage(world, date)          the page in People: { women: [{ name, score, … }], needsAge: [names] }
//   wantsLine(world, name)         what the AI has of it, for her own record: how much she wants him, and how good it is for her (TOLD_TO_AI)
//   mindOf(name, score, date)      one line of what is on her mind, written here and by no AI
//
// It has no other side: nothing about her work, her moods or her life goes by it, nothing fades, and nothing here decides for her. She can say no as she always
// could (sceneDrive.js, sceneGate.js). Grown women only, by the gate; nobody of his family, and nobody who truly lives.
//
// Every number of it is in LUST, each a first guess of the planner's and his to change. Pure, and runs in bare node.
import { normalizeBedroom, whereOf } from "./bedroom.js";
import { findPerson, normalizeCircle } from "./circle.js";
import { addGameDays as addDays, diffGameDays, isGameDate } from "./gameDates.js";
import { HER_OWN, actsOfNightIn, foldName, normalizeHousehold, togetherWith } from "./household.js";
import { trulyLives } from "./inPower/leaders.js";
import { MIRROR_FORMS } from "./mirrorsRecords.js";
import { sceneGate } from "./sceneGate.js";

export const LUST = Object.freeze({
  night: 5, inside: 3, most: 100,
  days: 7,
  words: [{ from: 0, word: "Likes you", bonus: 0.05 }, { from: 25, word: "Wants you", bonus: 0.1 }, { from: 50, word: "Lusts after you", bonus: 0.15 }, { from: 80, word: "Can't get enough", bonus: 0.2 }].map(Object.freeze),
});
export { MIRROR_FORMS as FORMS } from "./mirrorsRecords.js";
export const DOES = Object.freeze({ warlord: "armies and streets", architect: "winning people over", paragon: "fame and trust" });
const list = (value) => (Array.isArray(value) ? value : []);
const same = (a, b) => foldName(a) === foldName(b);
export const lustWord = (score) => LUST.words.filter((row) => score >= row.from).at(-1);
export const lustStep = (score) => LUST.words.indexOf(lustWord(score));

// --- From the log -----------------------------------------------------------------------------------------------------------------------------
// The log's columns that are him finishing inside her: what the Bedroom counts such a finish under, or a column of that very name; never one that also counts
// something else.
const insideColumns = (h) => {
  const practices = normalizeBedroom(h.bedroom).practices, keyed = (practice) => [practice.label, practice.counts, practice.name].filter(Boolean).map(foldName), isInside = (practice) => practice.finish && whereOf(practice) === "inside";
  const others = new Set(practices.filter((practice) => !isInside(practice)).flatMap(keyed)), mine = new Set(practices.filter(isInside).flatMap(keyed));
  return h.log.columns.filter((column) => foldName(column) !== HER_OWN && !others.has(foldName(column)) && (mine.has(foldName(column)) || whereOf({ name: column }) === "inside"));
};
// (The household read once for one and the same records: a skip asks for every sum of it.)
const read = new WeakMap();
const logOf = (world) => {
  const raw = world?.household;
  if (!raw || typeof raw !== "object") return null;
  if (read.has(raw)) return read.get(raw);
  const h = normalizeHousehold(raw), made = { h, columns: insideColumns(h), nights: h.log.nights.map((night, at) => ({ night, at })).filter(({ night }) => night.form && isGameDate(night.date)) };
  read.set(raw, made);
  return made;
};
// Her nights as her page has them, and beside those listed one by one, any the log's own line has from before they were (a table he brought in, a number he typed).
const nightsWith = (h, name, row) => {
  const nights = togetherWith(h, name)?.nights || 0, listed = h.log.nights.filter((night) => same(night.name, name)).reduce((sum, night) => sum + (night.times || 1), 0);
  return listed || row?.earlier ? nights + Math.max(0, (row?.times || 0) - listed - (row?.earlier || 0)) : nights;
};
// `upTo`: as it stood when that line of the log was filed (its place in it), so that what comes later never changes what a night was worth.
const scoreIn = ({ h, columns }, name, upTo = Infinity) => {
  const row = h.log.rows.find((one) => same(one.name, name)), later = upTo === Infinity ? [] : h.log.nights.slice(upTo + 1).filter((night) => same(night.name, name));
  const insideOf = (counts) => columns.reduce((sum, column) => sum + (Number(counts?.[column]) || 0), 0);
  const nights = nightsWith(h, name, row) - later.length, inside = insideOf(row?.counts) - later.reduce((sum, night) => sum + insideOf(actsOfNightIn(h, night)), 0);
  return Math.min(LUST.most, Math.max(0, nights) * LUST.night + Math.max(0, inside) * LUST.inside);
};
export const lustOf = (world, name) => { const log = logOf(world); return log ? scoreIn(log, name) : 0; };

// --- His week -----------------------------------------------------------------------------------------------------------------------------------
// The nights whose week a day is in, each woman's latest alone: { name, form, date, by }.
const running = (world, date) => {
  const log = logOf(world);
  if (!log?.nights.length || !isGameDate(date)) return [];
  const latest = new Map();
  for (const one of log.nights) { const { night } = one, had = latest.get(foldName(night.name)); if (diffGameDays(night.date, date) >= 0 && (!had || diffGameDays(had.night.date, night.date) >= 0)) latest.set(foldName(night.name), one); }
  return [...latest.values()].filter(({ night }) => diffGameDays(night.date, date) < LUST.days).map(({ night, at }) => ({ name: night.name, form: night.form, date: night.date, by: lustWord(scoreIn(log, night.name, at)).bonus }));
};
const two = (value) => Math.round(value * 100) / 100;
export const formBonus = (world, form, date) => two(running(world, date).filter((one) => one.form === form).reduce((sum, one) => sum + one.by, 0));
// Over the days from `from` up to `to`, the last not in it: the same whether they are gone through at once or a few at a time.
export const formBonusOver = (world, form, from, to) => {
  const days = isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : 0;
  if (!(days > 0)) return formBonus(world, form, to || from);
  const log = logOf(world);
  if (!log?.nights.some(({ night }) => night.form === form)) return 0;
  let sum = 0; for (let n = 0; n < days; n += 1) { const day = addDays(from, n); if (!log.nights.some(({ night }) => diffGameDays(night.date, day) < LUST.days)) break; sum += formBonus(world, form, day); }
  return sum / days;
};
export const bonusesNow = (world, date) => MIRROR_FORMS.flatMap((form) => { const rows = running(world, date).filter((one) => one.form === form); return rows.length ? [{ form, by: formBonus(world, form, date), days: Math.max(...rows.map((one) => LUST.days - diffGameDays(one.date, date))), does: DOES[form] }] : []; });
// What he was last, for the next time: he picks it once and it stays till he picks another.
export const lastForm = (world) => logOf(world)?.nights.at(-1)?.night.form || "";
// The life his power has him in, where Three Lives is his and set to one of them: that is who he is that night, over what he picks ("" for off, and in a game without
// his own bars, which has no such lives). Never the other way.
const THREE_LIVES = "three lives"; // i18n-ignore: the power's own name (readyPowers.js)
export const lifeOn = (world) => { if (!world?.person?.yours) return ""; const set = foldName(list(world?.character?.powers).find((power) => foldName(power?.name) === THREE_LIVES)?.setting); return MIRROR_FORMS.includes(set) ? set : ""; };
// The night's own lines in the log with who he was, as it is filed.
const formOfNight = (world, scene) => lifeOn(world) || scene?.form;
export const withFormOnNight = (world, scene) => (scene?.id && MIRROR_FORMS.includes(formOfNight(world, scene)) && list(world?.household?.log?.nights).some((night) => night.sceneId === scene.id)
  ? { ...world, household: { ...world.household, log: { ...world.household.log, nights: world.household.log.nights.map((night) => (night.sceneId === scene.id ? { ...night, form: formOfNight(world, scene) } : night)) } } } : world);

// Whoever has died, left him or is against him wants nothing of him, whatever the log has of her; nor anybody who truly lives.
const wantsNothing = (world, h, card, name) => trulyLives(world, name) || trulyLives(world, card?.name) || card?.status === "dead" || card?.stage === "ex" || card?.standing === "hostile" || [...h.brides, ...h.girlfriends, ...h.lovers].some((one) => one.died && same(one.name, name));

// --- For the AI ---------------------------------------------------------------------------------------------------------------------------------
// How good it is for her is something the two of them can talk about ("a intemacy thing between partners they can discuss", HazePURPLEx, 2026-12-27): told of
// whoever he is with now, by the same gate. Her count is "at least": nights from before it was kept, and those of a skip, have none, and none counted says nothing.
// One short line on each of them who lusts after him or more, with the rest of her own record where she is in the story: her chats, her scenes, and the Advisor where a turn names
// her. Never in a skip, which is told nothing of the bedroom. On since he saw its size and said yes (HazePURPLEx, 2026-12-27).
export const TOLD_TO_AI = true;
const SEEING = ["dating", "girlfriend", "wife"];
const isHis = (h, card, name) => SEEING.includes(card?.stage) || [...h.brides, ...h.girlfriends, ...h.lovers.filter((lover) => lover.status !== "ended")].some((one) => same(one.name, name));
export const wantsLine = (world, name, { date = "", leader = "", told = TOLD_TO_AI } = {}) => {
  const log = told && name ? logOf(world) : null, him = leader || "him"; // i18n-ignore: for the AI
  if (!log || !lustOf(world, name)) return "";
  const card = findPerson(world.circle, name, { loose: false }), step = lustStep(scoreIn(log, name));
  if (wantsNothing(world, log.h, card, name) || !sceneGate(world, [name], { date }).ok) return "";
  const hers = log.h.log.rows.find((one) => same(one.name, name))?.counts[HER_OWN] || 0;
  return [
    step === 2 ? `She lusts after ${him}: alone with him, she tells him what she's been thinking about, in detail.` : step > 2 ? `She can't get enough of ${him}: alone with him, she starts it herself.` : "",
    isHis(log.h, card, name) ? `${hers ? `She has come at least ${hers === 1 ? "once" : `${hers} times`} with ${him}. ` : ""}How good it is for her, and what she'd like more of, is hers to bring up in private, honestly and in her own way.` : "",
  ].filter(Boolean).join(" ");
};

// --- The page -----------------------------------------------------------------------------------------------------------------------------------
export const ORDERS = Object.freeze([["lust", "Most lust first"], ["nights", "Most nights first"], ["longest", "Longest since first"]]);
export const lustPage = (world, date) => {
  const log = logOf(world);
  if (!log) return { women: [], needsAge: [] };
  const { h, columns } = log, needsAge = [], women = [], circle = normalizeCircle(world.circle), read = { ...world, circle, household: h }; // (Read once, for all of them.)
  const names = [...new Map([...h.log.rows, ...h.brides, ...h.girlfriends, ...h.lovers.filter((lover) => lover.status !== "ended")].map((one) => [foldName(one.name), one.name])).values()];
  for (const name of names) {
    const card = findPerson(circle, name, { loose: false });
    if (wantsNothing(world, h, card, name)) continue; // (She is in the full table with her nights.)
    const gate = sceneGate(read, [name], { date });
    if (!gate.ok) { if (gate.needsAge.length) needsAge.push(name); continue; }
    const row = h.log.rows.find((one) => same(one.name, name)), score = scoreIn(log, name), last = isGameDate(row?.lastNight) ? row.lastNight : "";
    women.push({ name, score, step: lustStep(score), ...lustWord(score), nights: togetherWith(h, name)?.nights || 0, counts: h.log.columns.map((column) => ({ column, count: row?.counts[column] || 0, inside: columns.includes(column) })).filter((one) => one.count > 0),
      since: last && isGameDate(date) ? Math.max(0, diffGameDays(last, date)) : null, mind: mindOf(name, score, date) });
  }
  return { women: inOrder(women), needsAge };
};
export const inOrder = (women, order = "lust") => {
  const by = { lust: (a, b) => b.score - a.score || b.nights - a.nights, nights: (a, b) => b.nights - a.nights || b.score - a.score, longest: (a, b) => (b.since ?? -1) - (a.since ?? -1) || b.score - a.score }[order] || (() => 0);
  return [...women].sort((a, b) => by(a, b) || a.name.localeCompare(b.name));
};
// Two of them in the same city as he is tonight, with nothing of his own planned and neither of them away or busy, or null. `near`: the names of those the map has
// near him (lifeOnMap.js); `away`: he is somewhere else, or has an evening.
export const bothFree = (world, women, { near = new Set(), away = false, date = "" } = {}) => {
  if (away || women.some((her) => her.since === 0)) return null; // (Nor once he has had tonight.)
  const free = women.filter(({ name, nights }) => {
    const card = findPerson(world?.circle, name, { loose: false }), busy = list(world?.household?.personal).find((one) => one?.id === card?.id)?.busyUntil;
    return nights > 0 && card && near.has(foldName(card.name)) && (!card.status || card.status === "active") && !(isGameDate(busy) && isGameDate(date) && diffGameDays(date, busy) >= 0);
  });
  return free.length > 1 ? free.slice(0, 2).map((one) => one.name) : null;
};

// What is on her mind: a thought, and never something that happened, which her records might not have.
const MIND = Object.freeze([
  ["She looks a second too long, and doesn't mind that you noticed.", "She's wondering what you're doing tonight.", "She smiles when somebody says your name.", "She'd like an evening with you, just the two of you.", "She's saving a joke for you.", "She keeps finding reasons to stand near you.", "She's curious, and in no hurry.", "She likes the way you listen."],
  ["She'd text first, if you don't.", "She's thinking about what to wear for you.", "She has a song stuck in her head, and it's about you.", "She'd say yes before you finished asking.", "She wants you to come and distract her.", "She can still smell your cologne, and she isn't complaining.", "She's hoping you're free this week.", "She catches herself planning your next evening."],
  ["She wants a rematch, and she plans to be on top.", "She's thinking about your mouth, and losing her place.", "She'd like to tell you exactly what she wants, slowly.", "She bites her lip whenever somebody says your name.", "She keeps going back over the last time.", "She has a few ideas, and one of them needs a locked door.", "She wants your hands on her hips.", "She'd skip dinner for you."],
  ["She isn't waiting for you to start.", "She's thinking about your hands, and smiling.", "She'd have your shirt off before the door shut.", "She wants you tonight, and again in the morning.", "She can't sit through a meeting without thinking of you.", "She knows exactly what she's going to do to you.", "She'd clear a whole weekend, and not leave the bed.", "She wants you, and she doesn't care who can tell."],
]);
const hash = (value) => { let sum = 2166136261; for (const letter of String(value)) sum = Math.imul(sum ^ letter.codePointAt(0), 16777619) >>> 0; sum ^= sum >>> 15; return Math.imul(sum, 2246822519) >>> 0; };
// (Another each week, and the same one all week.)
export const mindOf = (name, score, date = "") => { const lines = MIND[lustStep(score)], week = isGameDate(date) ? Math.floor(diffGameDays("2016-01-01", date) / 7) : 0; return lines[(hash(foldName(name)) + week + lines.length * 1e6) % lines.length]; };
