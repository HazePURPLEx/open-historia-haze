/*! Open Historia — size bets: can she take more of him than last time? © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1 and 3 from your suggested" (HazePURPLEx, 2026-12-17). 3: size bets. On the scene screen he bets her she can't take
// more of him than she does now, with a prize for each of them; she takes the bet or laughs it off, and where she takes it,
// whether she gets there is worked out here before the beat is written, so the story and the gauge agree. Nobody is worse
// off for losing: if she gets there she takes that much of him from then on, and if not she has got nearer.
//
// Each step is kept on the beat it was played in (scene.js `bet`), so taking a beat back takes it back too:
//   offer  { step, name, target, his, hers, yes }   try  { step, name, won }   prize  { step, name, id }
// and the end of the scene files the bet on the household (`bets`: { id, name, target, his, hers, won, date, paid }).
// Pure.
import { easeOf } from "./sceneEase.js";
import { hasSize, inchesOf, profileOf, takesOf, takesWord } from "./sizeImpact.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();
const seedOf = (text) => [...String(text ?? "")].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 11);
export const BETS_MOST = 100;

export const HIS_PRIZES = Object.freeze(["She does the work all night", "Her mouth, whenever you ask, for a day", "She tells you her dirtiest fantasy", "She wears what you pick"]);
export const HER_PRIZES = Object.freeze(["Your tongue until she says stop", "She's in charge all night", "A long massage, and then you", "You beg for it"]);

export const normalizeBet = (raw) => {
  const step = ["offer", "try", "prize"].includes(raw?.step) ? raw.step : "";
  const name = clean(raw?.name, 80);
  if (!step || !name) return null;
  if (step === "offer") return { step, name, target: targetIn(raw.target), his: clean(raw.his), hers: clean(raw.hers), ...(typeof raw.yes === "boolean" ? { yes: raw.yes } : {}) };
  return step === "try" ? { step, name, won: raw.won === true } : { step, name, id: clean(raw.id, 60) };
};
function targetIn(value) { return Math.max(40, Math.min(100, Math.round(Number(value) || 100))); }
export const normalizeBets = (raw) => list(raw).map((bet) => ({
  id: clean(bet?.id, 60), name: clean(bet?.name, 80), target: targetIn(bet?.target), his: clean(bet?.his), hers: clean(bet?.hers),
  won: bet?.won === true, date: clean(bet?.date, 10), paid: bet?.paid === true,
})).filter((bet) => bet.id && bet.name).slice(-BETS_MOST);

// --- The bet ---------------------------------------------------------------------------------------
// What the next bet with her is for: an inch more (an eighth where no inches are written), as a share of him; at all of him
// already, all of him without a sound.
export const nextTarget = (profile, inches) => Math.min(100, Math.round(inches > 0 ? ((inchesOf(profile, inches) + 1) / inches) * 100 : takesOf(profile) + 12.5));
// "5.5 of your 8 inches"; `his`: said to the AI.
export const targetWords = (target, inches, his = "your") => (inches > 0 ? (target >= 100 ? `all ${inches} inches` : `${Math.round((target / 100) * inches * 2) / 2} of ${his} ${inches} inches`) : target >= 100 ? `all of ${his === "your" ? "you" : "him"}` : takesWord(target).replace("him", his === "your" ? "you" : "him"));
export const betWords = (profile, target, inches, his = "your") => `${targetWords(target, inches, his)}${takesOf(profile) >= 100 ? " without making a sound" : ""}`;

// Tonight's bet with her, from the beats: null, or { target, his, hers, state: refused | on | done, won }.
export const betTonight = (scene, name) => list(scene?.beats).map((beat) => normalizeBet(beat?.bet)).filter((bet) => bet && same(bet.name, name) && bet.step !== "prize").reduce((now, bet) => (
  bet.step === "offer" ? { target: bet.target, his: bet.his, hers: bet.hers, state: bet.yes ? "on" : "refused", won: false } : now?.state === "on" ? { ...now, state: "done", won: bet.won } : now), null);
// What is owed between them: bets of other nights not paid, and tonight's once settled, less what was paid tonight.
export const owedWith = (household, scene, name) => {
  const paid = new Set(list(scene?.beats).map((beat) => normalizeBet(beat?.bet)).filter((bet) => bet?.step === "prize" && same(bet.name, name)).map((bet) => bet.id));
  const tonight = betTonight(scene, name);
  return [...normalizeBets(household?.bets).filter((bet) => same(bet.name, name) && !bet.paid), ...(tonight?.state === "done" ? [{ id: "tonight", name, ...tonight }] : [])]
    .filter((bet) => !paid.has(bet.id)).map((bet) => ({ id: bet.id, whose: bet.won ? "hers" : "his", prize: bet.won ? bet.hers : bet.his }));
};
// Whether she gets there when she tries: even at the start of the night, likelier the nearer she is, the slower he goes and
// the more she likes his size.
export const getsThere = (scene, household, name, { pace = "steady" } = {}) => {
  const bar = list(list(scene?.beats).at(-1)?.women).find((woman) => same(woman?.name, name))?.pct ?? 0;
  const chance = 45 + Math.round(bar / 5) + (["slow", "gentle"].includes(pace) ? 10 : 0) + ({ loves: 12, likes: 6 }[profileOf(household, name)?.size] || 0);
  return seedOf(`${scene?.id}|${list(scene?.beats).length}|${name}`) % 100 < Math.min(90, chance);
};

// --- His moves --------------------------------------------------------------------------------------
// The move sent, and the step that goes with it.
export const offerMove = (household, name, { his, hers }) => {
  const profile = profileOf(household, name);
  const inches = Number(household?.bedroom?.inches) || 0;
  const target = nextTarget(profile, inches);
  return { move: `Bet ${name} she can't take ${betWords(profile, target, inches, "his")}. If he wins: ${clean(his)}. If she wins: ${clean(hers)}`, bet: { step: "offer", name, target, his: clean(his), hers: clean(hers) } };
};
export const tryMove = (name) => ({ move: `The bet: let ${name} try for it`, bet: { step: "try", name } });
export const prizeMove = (name, owed) => ({ move: owed.whose === "hers" ? `Pay ${name} what she won: ${owed.prize}` : `Collect what he won from ${name}: ${owed.prize}`, bet: { step: "prize", name, id: owed.id } });

// The step as the beat is written with it: a try that has no bet on is none, and how it goes is settled now.
export const betForBeat = (scene, household, asked, { pace = "steady" } = {}) => {
  const bet = normalizeBet(asked);
  if (!bet || !hasSize(household) || !list(scene?.with).some((name) => same(name, bet.name))) return null;
  if (bet.step === "offer") return bet.his && bet.hers ? bet : null;
  if (bet.step === "try") return betTonight(scene, bet.name)?.state === "on" ? { ...bet, won: getsThere(scene, household, bet.name, { pace }) } : null;
  return owedWith(household, scene, bet.name).some((owed) => owed.id === bet.id) ? bet : null;
};
// What the beat is told. i18n-ignore: the model's instructions, never shown.
export const betText = (scene, household, bet) => {
  if (!bet) return "\"betTaken\": false.";
  const { name } = bet;
  const on = betTonight(scene, name);
  const inches = Number(household?.bedroom?.inches) || 0;
  if (bet.step === "offer") return `He is betting ${name}. She takes the bet, haggles over it and takes it, or laughs it off, as herself: "betTaken" is true only where she has taken it. Nobody tries for it yet in this beat.`;
  if (bet.step === "prize") return `${name} and he are settling a bet in this beat, playfully. She can still ask for something else instead, and stop whenever she likes. "betTaken": false.`;
  const words = betWords(profileOf(household, name), on?.target ?? 100, inches, "his");
  return `${name} goes for the bet in this beat, at her own speed, because she wants to win it: ${bet.won ? `she gets there, ${words}, and lets him know who has won` : `she gets nearer than ever before and falls just short of ${words}, laughing and swearing about it, and owes him`}. It feels good either way, and both of them are enjoying it. "betTaken": false.`;
};

// --- After the night --------------------------------------------------------------------------------
// How used to him she must be to take so much (sizeImpact.js takesOf, turned round).
const easeFor = (target) => (target >= 100 ? 85 : Math.min(84, Math.ceil((target - 40) / 0.62)));
export const withBetsFiled = (household, scene) => {
  const beats = list(scene?.beats).map((beat) => normalizeBet(beat?.bet)).filter(Boolean);
  if (!beats.length) return household;
  let bets = normalizeBets(household?.bets);
  let profiles = list(household?.profiles);
  const paid = beats.filter((bet) => bet.step === "prize");
  bets = bets.map((bet) => (paid.some((prize) => prize.id === bet.id) ? { ...bet, paid: true } : bet));
  for (const name of list(scene?.with)) {
    const bet = betTonight(scene, name);
    if (bet?.state !== "done") continue;
    bets.push({ id: `bet-${scene.id}-${name}`.slice(0, 60), name, target: bet.target, his: bet.his, hers: bet.hers, won: bet.won, date: scene.started, paid: paid.some((prize) => prize.id === "tonight" && same(prize.name, name)) });
    profiles = profiles.map((profile) => (same(profile?.name, name) ? { ...profile, ease: Math.min(100, Math.max(easeOf(profile), bet.won ? Math.max(easeFor(bet.target), easeOf(profile) + 6) : easeOf(profile) + 3)), ...(bet.won && bet.target >= 100 && !profile.allOf ? { allOf: scene.started || "yes" } : {}) } : profile));
  }
  return { ...household, profiles, bets: normalizeBets(bets) };
};
// What stands between them as a night begins, for its first beats. i18n-ignore: the model's instructions, never shown.
export const owedText = (household, names) => list(names).flatMap((name) => owedWith(household, null, name).map((owed) => `From a bet about his size, ${owed.whose === "hers" ? `he owes ${name}` : `${name} owes him`}: ${owed.prize}. Either may tease the other about it; it is settled when he says so.`)).slice(0, 4).join(" ");
// For his page: { his, hers } won.
export const betScore = (household) => { const bets = normalizeBets(household?.bets); const hers = bets.filter((bet) => bet.won).length; return { his: bets.length - hers, hers }; };
