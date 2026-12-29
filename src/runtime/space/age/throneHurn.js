/*! Open Historia — the five houses of the Hurn and the throne they share © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five houses share one throne, and whoever sits on it stands while houses with more than half of all warships stand by them. When that is no longer so, a rival says so ahead,
// and on that day the two meet in the ring. He can back either side: his own warships count for it, a house he gives Cruisers to comes nearer to it and is stronger for good,
// and two houses whose quarrel he ends owe him. Whoever loses the throne lives on, and those from a house go back to it, which holds it against the next.
//
// How a throne is counted, and what is kept of it: rule.js. The numbers are his to change: rules/numbers.js SPACE_OTHERS, "o-hurn-…". Nothing here happens before he has met
// them. Nothing is told to the AI. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { SHIPS } from "./aloft.js";
import { fleetsOf } from "./fleets.js";
import { hasMet, monthsOn, moodOf, otherBy, withMark } from "./others.js";
import { partShips, withoutTreaties, withPartShips } from "./powers.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { leanOf, marksOf, rivalOf, ruleOf, THRONE, throneOf, throwOf, withRule, withVoiceMark, yearDay, yearsBy } from "./rule.js";

export const HURN = "hurn";
const house = (id, name, head = "") => Object.freeze({ id, name, head });
/** The houses; `head`: whoever leads it, where one can be shown. (Their warships: powers.js. Dhorn and Varr begin as the two largest.) */
export const HOUSES = Object.freeze([house("dhorn", "House Dhorn", "Drovhan"), house("varr", "House Varr", "Yskarra"), house("ovrane", "House Ovrane", "Tharsika"), house("keld", "House Keld"), house("durrow", "House Durrow")]);
const FIRST = "Vharenne", ROW = "hurn", houseOf = (id) => HOUSES.find((one) => one.id === id), n = (world, id) => ruleNumber(world, `o-hurn-${id}`), list = (value) => (Array.isArray(value) ? value : []);
/** Whoever has the throne, by the voice they come from ("" for the one who has no house). */
export const nameOnThrone = (who) => houseOf(who)?.head || FIRST;
const noneYet = "You haven't met them yet.", months = (world, id) => Math.round(n(world, id) * 12);

// (Their years are their own and go back to the first one of them all, "o-young-year", so the houses have a past on the day he meets them. The dice: as governments.js has them.)
const beganOn = (world) => `${String(Math.max(1, Math.floor(ruleNumber(world, "o-young-year")))).padStart(4, "0")}-01-01`, seedOf = (world) => ageOf(world).powers?.seed || otherBy(world, HURN)?.met || "";

// --- What moves a house by itself ----------------------------------------------------------------------------------------------------------------------------------------
const quarrelIn = (world, year) => {
  const seed = seedOf(world), day = yearDay(beganOn(world), year);
  if (throwOf(HURN, seed, "quarrel", year) * 100 >= n(world, "quarrel")) return null;
  const a = Math.floor(throwOf(HURN, seed, "one", year) * HOUSES.length), b = (a + 1 + Math.floor(throwOf(HURN, seed, "other", year) * (HOUSES.length - 1))) % HOUSES.length;
  return { year, houses: [HOUSES[a].id, HOUSES[b].id], on: day, till: monthsOn(day, months(world, "quarrel-years")) };
};
/** The quarrels between two houses that go on, on a day: [{ year, houses, on, till }]. */
export const quarrelsOn = (world, date) => {
  const { met } = otherBy(world, HURN) || {}; if (!met || met > date) return []; const last = yearsBy(beganOn(world), date), over = new Set(list(ruleOf(world, HURN).settled)), all = [], long = Math.ceil(n(world, "quarrel-years"));
  // (Two that quarrel already begin no other, whether he ended the first or not. So twice as far back is looked at.)
  for (let year = Math.max(1, last - 2 * long); year <= last; year += 1) { const one = quarrelIn(world, year); if (one && !all.some((had) => had.till > one.on && had.houses.every((id) => one.houses.includes(id)))) all.push(one); }
  return all.filter(({ year, on, till }) => on <= date && till > date && !over.has(year));
};
// What a house and the throne have had to do with each other, year by year since it was won: each year fades a little in the next.
const dealings = (world, since, id, date) => { const began = beganOn(world), seed = seedOf(world), stays = 1 - Math.min(100, n(world, "calm")) / 100, last = yearsBy(began, date); let sum = 0; for (let year = 1; year <= last; year += 1) sum = yearDay(began, year) <= since ? 0 : sum * stays + (throwOf(HURN, seed, id, year) * 2 - 1) * n(world, "swing"); return Math.round(sum); };
// (Its warships are those it fights the Hurn's wars with: powers.js. `ships` in an older save: what he gave it before they were counted there.)
const shipsOf = (world, date, id) => partShips(world, HURN, id, date) + (ruleOf(world, HURN).ships?.[id] || 0);

// --- As it stands ------------------------------------------------------------------------------------------------------------------------------------------------------------
/** His own warships that count for the side he backs. */
export const lentShips = (world) => Math.floor((fleetsOf(world).reduce((sum, { ships }) => sum + (ships.cruiser || 0) + (ships.flagship || 0), 0) * n(world, "lend")) / 100);
/** All of it on a day, or null before they have met: rule.js throneOf, and { met, mood, moodReasons, who, name, since, side, mine, claim, rival, fell, quarrels, backs }. Each voice: { id, name, head, lean, reasons, weight, stands }. */
export const throneOn = (world, date) => {
  const now = moodOf(world, HURN, date); if (!now) return null;
  const { met } = otherBy(world, HURN), { who = "", since = "", side = "", claim = null, fell } = ruleOf(world, HURN), quarrels = quarrelsOn(world, date), mine = lentShips(world);
  const voices = HOUSES.map((one) => ({ ...one, weight: shipsOf(world, date, one.id), ...leanOf([
    { kind: "start", worth: n(world, "start") }, one.id === "ovrane" && who !== one.id && { kind: "wants", worth: -n(world, "grudge") }, one.id === who && { kind: "theirs", worth: n(world, "grudge") }, { kind: "dealings", worth: dealings(world, since, one.id, date) },
    ...quarrels.filter(({ houses }) => houses.includes(one.id)).map(({ houses, till }) => ({ kind: "quarrel", with: houses.find((id) => id !== one.id), worth: -n(world, "quarrel-worth"), till })), ...marksOf(world, HURN, one.id, date),
  ].filter(Boolean)) }));
  const throne = throneOf(voices, { from: n(world, "sworn"), half: ruleHolds(world, "o-hurn-half") ? n(world, "half") : null, side, mine });
  return { ...throne, met, mood: now.mood, moodReasons: now.reasons, who, name: nameOnThrone(who), since, side, mine, claim, rival: throne.holds ? null : rivalOf(throne, who, side), fell: list(fell), quarrels, backs: [THRONE, ...HOUSES.filter((one) => one.head && one.id !== who).map(({ id }) => id)] };
};
/** Whom a side is, by name. */
export const sideName = (now, side) => (side === THRONE ? now.name : houseOf(side)?.head || "");

// --- What he does ----------------------------------------------------------------------------------------------------------------------------------------------------------------
const row = (on, says) => ({ on, what: ROW, id: HURN, says }), pressed = (world, date, says) => withAgeOn(says ? withAge(world, (age) => told(age, row(date, says))) : world, date, () => ({}));
const toward = (side) => (side === THRONE ? 1 : -1);
/** He backs one of them, or nobody (""). */
export const withSide = (world, side, { date }) => {
  const now = throneOn(world, date); if (!now) return { world, problem: noneYet }; if (side && !now.backs.includes(side)) return { world, problem: "Choose whom to back." }; if (side === now.side) return { world };
  return { world: pressed(withRule(world, HURN, () => ({ side: side || undefined })), date, side ? `You stand by ${sideName(now, side)} among the Hurn` : "You stand by nobody among the Hurn any more") };
};
// (Every fleet keeps a ship, and one on its way flies on whole.)
const spare = (fleet, date) => (fleet.leg && fleet.leg.left <= date && fleet.leg.due > date ? 0 : Math.min(fleet.ships.cruiser || 0, Object.values(fleet.ships).reduce((sum, many) => sum + many, 0) - 1));
/** How many Cruisers he can give away on a day. */
export const spareCruisers = (world, date) => fleetsOf(world).reduce((sum, one) => sum + Math.max(0, spare(one, date)), 0);
/** Cruisers of his for a house, which comes nearer to the side he backs. */
export const withCruisersFor = (world, id, many, { date }) => {
  const now = throneOn(world, date), ships = Math.floor(Number(many)) || 0; if (!now) return { world, problem: noneYet }; if (!houseOf(id)) return { world, problem: "Choose a house." }; if (!now.side) return { world, problem: "Choose whom to back first." };
  if (ships < 1) return { world, problem: "Choose how many." }; if (ships > spareCruisers(world, date)) return { world, problem: "You haven't that many Cruisers to give. Every fleet keeps one ship, and one on its way can't give any." };
  let left = ships; const fleets = fleetsOf(world).map((one) => { const out = Math.min(left, Math.max(0, spare(one, date))); if (!out) return one; left -= out; const { cruiser, ...rest } = one.ships; return { ...one, ships: cruiser > out ? { ...rest, cruiser: cruiser - out } : rest }; });
  const given = withPartShips(withAge(world, () => ({ fleets })), HURN, id, ships, date);
  return { world: pressed(withVoiceMark(given, HURN, id, now.side === THRONE ? "ships" : "ships-against", toward(now.side) * ships * n(world, "ship"), date, months(world, "remembers")), date, `You gave ${houseOf(id).name} ${ships.toLocaleString("en-GB")} ${ships === 1 ? SHIPS.cruiser.label : SHIPS.cruiser.many}`) };
};
/** A quarrel between two houses is ended, and both owe him: they come nearer to the side he backs, or to the throne where he backs nobody. */
export const withQuarrelEnded = (world, year, { date }) => {
  const now = throneOn(world, date), one = now?.quarrels.find((each) => each.year === year); if (!now) return { world, problem: noneYet }; if (!one) return { world, problem: "They don't quarrel any more." };
  const side = now.side || THRONE, next = withRule(world, HURN, ({ settled }) => ({ settled: [...list(settled), year] }));
  return { world: pressed(one.houses.reduce((to, id) => withVoiceMark(to, HURN, id, side === THRONE ? "settled" : "settled-against", toward(side) * n(world, "settle"), date, months(world, "remembers")), next), date, `You ended the quarrel between ${one.houses.map((id) => houseOf(id).name).join(" and ")}`) };
};

// --- Its days (parts.js) ----------------------------------------------------------------------------------------------------------------------------------------------------------
const thought = (world, kind, worth, date) => (worth && months(world, "crowned-years") ? withMark(world, HURN, kind, worth, date, months(world, "crowned-years")) : world);
// The day they meet in the ring: { world, says }.
const inTheRing = (world, now, date) => {
  const { by } = now.claim, rival = houseOf(by), won = throwOf(HURN, seedOf(world), "ring", date) * 100 < n(world, "ring"), backed = now.side === by ? "rival" : now.side === THRONE ? THRONE : "", pleased = backed && (backed === "rival") === won;
  let next;
  if (won) {
    next = withRule(world, HURN, () => ({ who: by, since: date, claim: undefined, marks: undefined, side: backed === "rival" ? THRONE : undefined, fell: [...now.fell, { who: now.who, on: date, ...(backed === "rival" ? { his: true } : {}) }] }));
    if (now.who) next = withVoiceMark(next, HURN, now.who, "lost", -n(world, "grudge"), date, months(world, "remembers"));
  } else { next = withRule(world, HURN, () => ({ claim: undefined })); for (const one of HOUSES) next = withVoiceMark(next, HURN, one.id, "ring", n(world, one.id === by ? "beaten" : "spoke"), date, months(world, "remembers")); }
  // (A treaty of theirs is with whoever has the throne.)
  let gone = ""; if (won) { const done = withoutTreaties(next, HURN, date); next = done.world; gone = done.says.map((one) => `. ${one}`).join(""); }
  if (backed) next = thought(next, pleased ? "crowned" : "against", pleased ? n(world, "crowned") : -n(world, "against"), date);
  return { world: next, says: won ? `${rival.head} of ${rival.name} beat ${now.name} in the ring, and has the throne of the Hurn. ${now.name} lives${gone}` : `${now.name} beat ${rival.head} of ${rival.name} in the ring, and keeps the throne of the Hurn` };
};
export const hurnPart = Object.freeze({
  key: HURN,
  nextDay: ({ others }, from) => { const one = others[HURN]; if (!one?.met) return ""; const due = one.rule?.claim?.due; return [one.met > from ? one.met : `${Number(from.slice(0, 4)) + 1}-01-01`, due > from ? due : ""].filter(Boolean).sort()[0]; },
  onDay: (world, date) => {
    if (!hasMet(world, HURN, date)) return { world }; const rows = []; let next = world, now = throneOn(next, date); const says = (words) => rows.push(row(date, words));
    // (Whether they meet is settled on the day itself: whoever has more than half again by then keeps the throne.)
    const settle = () => { if (!now.claim || now.claim.due > date) return; if (now.holds) { says(`Enough houses of the Hurn stand by ${now.name} again, and ${houseOf(now.claim.by).head} takes back what was said`); next = withRule(next, HURN, () => ({ claim: undefined })); } else { const done = inTheRing(next, now, date); next = done.world; says(done.says); } now = throneOn(next, date); };
    settle();
    if (!rows.length && !now.claim && now.rival && now.met < date && date.endsWith("-01-01")) {
      const { id, head, name } = now.rival, long = Math.round(n(world, "warns")), due = monthsOn(date, long); next = withRule(next, HURN, () => ({ claim: { by: id, on: date, due } })); now = throneOn(next, date);
      if (due > date) says(`${head} of ${name} wants the throne of the Hurn, and will meet ${now.name} in the ring in ${long === 1 ? "a month" : `${long} months`}`); else settle();
    }
    return rows.length ? { world: withAge(next, (age) => told(age, ...rows)), happened: rows } : { world: next };
  },
  moved: ({ others: was }, { others: now }) => {
    const before = was[HURN]?.rule || {}, after = now[HURN]?.rule || {}, gave = (rule) => list(rule.marks).filter(({ kind }) => kind.startsWith("ships")).length;
    return [(before.side || "") !== (after.side || "") && (before.who || "") === (after.who || "") ? "The Hurn: whom you back" : "", gave(after) > gave(before) ? "The Hurn: Cruisers for a house" : "", list(after.settled).length > list(before.settled).length ? "The Hurn: a quarrel ended" : ""].filter(Boolean);
  },
});
