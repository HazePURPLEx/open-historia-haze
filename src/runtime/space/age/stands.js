/*! Open Historia — somebody of his up there who wants his job © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The third part of "People who matter in space" (HazePURPLEx said yes to the page, 2026-12-28). Nobody can take his job: the worst they can do is leave with the colonies
// that chose them, and those can be won back.
//
//   who      whoever wants his job, once they are better known than he is; anybody else better known than he is whose loyalty is low, who wants it from then on
//   when     they say so on the first of a month, a year ahead, one at a time, and not again for ten years once it is settled
//   answers  "second": they get the highest post that is free, stand beside him and never want it again     "wait": the colonies choose on the day
//            "send": they go to a far star with one ship of his, and are back in ten years with what they found     "no": they leave now, with those who stand with them now
//   the day  each colony of his goes with whom it stands. One that can't decide stays with him. Where none goes, they stay too.
//
// `age.stands`: { id, on (they said so), day (they stand), chose ("wait"), saw: [worlds he came to see since] }. Those who left are a faction of the kind "person" (theirs.js), and are
// won back as every other that left is. What each colony goes by is colonyStands, with every reason. No AI call. Every number is a rule on the Rules & AI page (rules/numbers.js STANDS). Pure.
import { addGameDays, diffGameDays, isGameDate } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { fleetsOf, howMany, priceOfShips, SHIPS } from "./fleets.js";
import { postOf, sectorPost, starPost, withFreed } from "./governed.js";
import { postName, withGovernor } from "./governors.js";
import { treeOf } from "./knows.js";
import { hisRenown, legendMood } from "./legendKept.js";
import { everNamed, jobOf, nameBy, namesIn, namesNow, tidyName } from "./named.js";
import { feels, withGone, withKnownFor, wordsFor } from "./names.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { coloniesOf } from "./standing.js";
import { seenOn, withSeen } from "./starMap.js";
import { starOf, STARS, starNamed } from "./stars.js";
import { factionAt, leftWith, tidyFaction } from "./theirs.js";
import { withChoices } from "./waits.js";
import { heIsOn } from "./whereHe.js";
import { hearsHim } from "./workDone.js";

const YEAR = 365.25, month1 = (date) => `${date.slice(0, -2)}01`, nextMonth = (from) => month1(addGameDays(month1(from), 32)), yearsOn = (date, years) => addGameDays(date, Math.round(years * YEAR));
const list = (value) => (Array.isArray(value) ? value : []), up = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);
const change = (world, id, to, date) => withAgeOn(world, date, (age) => ({ names: namesIn(age).map((one) => tidyName(one.id === id ? { ...one, ...to } : one)) }));

/** Whether somebody's wish for his job was settled between two records, which says by itself that they no longer lead what they led. */
export const settledFor = (was, now, id) => Boolean(was.stands && !now.stands && was.stands.id === id);
/** Who says they will stand against him, or null: { id, on, day, chose, saw, one }. */
export const standsNow = (world) => { const raw = ageOf(world).stands, one = raw && isGameDate(raw.day) ? nameBy(world, raw.id) : null; return one ? { ...raw, chose: raw.chose === "wait" ? "wait" : "", saw: list(raw.saw), one } : null; };

// --- Where each colony stands ---------------------------------------------------------------------------------------------------------------------------------
// (His own capital and the Errant Moon choose nobody else, and nor do the regions of the galaxy.)
const choosers = (world, date) => coloniesOf(world, date).filter((one) => !one.moon && one.place !== ageOf(world).capital?.place && !leftWith(world, one.id));
/** One colony: { id, name, people, side: "you", "none" or "them", sum, why: [{ says, worth }] }. More than nothing is for him. */
export const colonyStands = (world, now, colony, date) => {
  const { one, saw } = now, n = (id) => ruleNumber(world, id), { sub } = wordsFor(one), Sub = up(sub), { post } = jobOf(world, one.id), mood = legendMood(world, colony.id, date), theirs = factionAt(world, colony.id);
  const most = n("j-known"), known = Math.max(-most, Math.min(most, Math.round(hisRenown(world).value - one.renown))), here = post && (post === colony.place || post === starPost(starOf(colony.place) || "sun"));
  const why = [
    { says: "You gave them their home", worth: n("j-built") },
    { says: known >= 0 ? "You are the better known" : `${Sub} is the better known`, worth: known },
    { says: "You came to see them", worth: saw.includes(colony.place) || heIsOn(world, date) === colony.place ? n("j-visit") : 0 },
    { says: "The days they keep", worth: mood.days }, { says: "What you put up for them", worth: mood.stones },
    { says: "What they think of you", worth: theirs && Number.isFinite(n("j-mood")) ? Math.round((theirs.mood - 50) / Math.max(1, n("j-mood"))) : 0 },
    { says: `${Sub} governs them`, worth: here ? -n("j-governs") : 0 },
    { says: `It is ${wordsFor(one).its} home`, worth: one.home === colony.id ? -n("j-home") : 0 },
    { says: `${Sub} brought the first of them`, worth: one.deeds.some(({ key }) => key === `colony:${colony.id}:`) ? -n("j-first") : 0 },
    { says: "They live round another star", worth: starOf(colony.place) ? -n("j-far") : 0 },
    { says: "They go hungry", worth: colony.hungry > 0 ? -n("j-hungry") : 0 },
  ].filter(({ worth }) => worth);
  const sum = why.reduce((all, { worth }) => all + worth, 0), sure = Math.max(1, n("j-sure")), voice = hearsHim(world, colony.id, date);
  return { id: colony.id, name: colony.name, people: colony.people, sum, side: voice || sum >= sure ? "you" : sum <= -sure ? "them" : "none", why: voice ? [...why, { says: "They hear your Voice, and stand with you whatever else", worth: 0 }] : why };
};
/** All of them: { all, you, none, them }, the last three as how many. */
export const whoStands = (world, now, date) => { const all = choosers(world, date).map((one) => colonyStands(world, now, one, date)), many = (side) => all.filter((one) => one.side === side).length; return { all, you: many("you"), none: many("none"), them: many("them") }; };

// --- His four answers ------------------------------------------------------------------------------------------------------------------------------------------------
// The highest post that is free, or an AI holds: a region of the galaxy, the largest first, and then a star of his. "" where there is none.
const postFor = (world, id, date) => {
  const free = (key) => { const { run } = postOf(world, key); return !run || run === "robots" || run === id; }, first = (keys) => keys.find((key) => free(key) && !postOf(world, key).run) || keys.find(free) || "";
  const regions = Object.entries(ageOf(world).regions).filter(([n]) => !leftWith(world, `r${n}`)).sort(([a, x], [b, y]) => (y.share || 0) - (x.share || 0) || a - b).map(([n]) => sectorPost(n));
  const people = new Map(); for (const one of choosers(world, date)) { const key = starPost(starOf(one.place) || "sun"); people.set(key, (people.get(key) || 0) + one.people); }
  return first(regions) || first([...people].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)).map(([key]) => key));
};
// The ship that goes: the cheapest there is, out of their own fleet before any other, and never the last of one. { fleet, ship } or null.
const shipFor = (world, id, date) => { const { fleet } = jobOf(world, id), all = fleetsOf(world).filter(({ ships }) => howMany(ships) > 1).sort((a, b) => Number(b.id === fleet) - Number(a.id === fleet)); for (const one of all) { const ship = Object.keys(SHIPS).filter((key) => one.ships[key] > 0 && key !== "flagship").sort((a, b) => priceOfShips(world, a, 1, "earth", date) - priceOfShips(world, b, 1, "earth", date))[0]; if (ship) return { fleet: one, ship }; } return null; };
// The furthest star nobody of his has seen; "" where they have seen them all.
const farStar = (world) => [...STARS].filter(({ key }) => key !== "sun" && !starNamed(key).hidden && !seenOn(world, key)).sort((a, b) => b.ly - a.ly || (a.key < b.key ? -1 : 1))[0]?.key || "";
/** The answers there are now: [{ key, name, costs (words), does, off }]. `off`: why one can't be given. */
export const standAnswers = (world, now, date) => {
  const { one } = now, { sub, ob } = wordsFor(one), Sub = up(sub), post = postFor(world, one.id, date), { them } = whoStands(world, now, date), star = farStar(world), ship = shipFor(world, one.id, date), years = ruleNumber(world, "j-away"), goes = Number.isFinite(years);
  return [
    { key: "second", name: `Make ${ob} your second`, costs: "Free", does: `${post ? `${Sub} governs ${postName(world, post)} and stands beside you` : `${Sub} stands beside you`}. ${Sub} never wants your job again. Loyalty +${ruleNumber(world, "j-second")}` },
    ...(now.chose ? [] : [{ key: "wait", name: "Let the colonies choose", costs: diffGameDays(date, now.day) > 330 ? "A year" : "", does: "Visit them, help them or put something up before then, and they may change their minds" }]),
    { key: "send", name: `Send ${ob} to a far star`, costs: "One ship", does: goes ? `${star ? `To ${starNamed(star).name}, where nobody has been` : "Out past every star you know"}. ${Sub} is back in ${years} years, with whatever ${sub} found` : `${Sub} never comes back`, off: ship ? "" : "You have no ship to spare: every fleet keeps at least one" },
    { key: "no", name: "Say no", costs: "Free", does: them ? `${Sub} leaves now, with the ${them === 1 ? "colony that stands" : `${them} colonies that stand`} with ${ob}. You can win them back` : `${Sub} leaves now, and nobody goes with ${ob}` },
  ];
};
const settled = (world, date) => withAge(withChoices(world, ({ open, done }) => ({ open: open.filter(({ kind }) => kind !== "stands"), done: [...done, ...open.filter(({ kind }) => kind === "stands").map(({ id, on }) => ({ id, on: date, asked: on }))] })), () => ({ stands: null }));
// They go, and `homes` (colonies' ids) with them.
const goes = (world, now, homes, date) => {
  const { one } = now, gone = withGone(settled(world, date), one.id, "own", date), rows = [gone.row]; let next = gone.world;
  if (homes.length) {
    const ids = new Set(homes), id = newAgeId(next, "faction"), row = { on: date, what: "left", id, who: one.id, says: `The followers of ${one.name} have gone their own way, and ${homes.length === 1 ? "1 colony" : `${homes.length} colonies`} with them` };
    next = withAge(next, (age) => ({ factions: [...list(age.factions).map((raw) => (list(raw.of).some((key) => ids.has(key)) ? { ...raw, of: raw.of.filter((key) => !ids.has(key)) } : raw)).filter((raw) => list(raw.of).length), tidyFaction({ id, kind: "person", name: one.name, who: one.id, since: date, of: homes, mood: 40, left: date })], ...told(age, row) })); rows.push(row);
  }
  return { world: next, rows };
};
/** His answer: "second", "wait", "send" or "no". { world } or { world, problem }. */
export const withStandAnswer = (world, _player, answer, when) => {
  const now = standsNow(world), { date } = when; if (!now) return { world, problem: "Nobody wants your job now." }; const { one } = now, how = standAnswers(world, now, date).find(({ key }) => key === answer);
  if (!how) return { world, problem: "Choose one of these." }; if (how.off) return { world, problem: `${how.off}.` };
  if (answer === "wait") return { world: withAgeOn(withChoices(world, ({ open, done }) => ({ open: open.filter(({ kind }) => kind !== "stands"), done: [...done, ...open.filter(({ kind }) => kind === "stands").map(({ id, on }) => ({ id, on: date, asked: on }))] })), date, (age) => ({ stands: { ...age.stands, chose: "wait" } })) };
  if (answer === "no") return { world: goes(world, now, whoStands(world, now, date).all.filter(({ side }) => side === "them").map(({ id }) => id), date).world };
  if (answer === "second") {
    const post = postFor(world, one.id, date), given = post && postOf(world, post).run !== one.id ? withGovernor(world, post, one.id, when) : { world }; if (given.problem) return { world, problem: given.problem };
    // (What they are after now is what they were after before; whoever wanted it from the start has got as near as anybody can.)
    return { world: change(feels(settled(given.world, date), one.id, "second", ruleNumber(world, "j-second"), date), one.id, { second: date, stood: date, wants: one.wanted || "name", wanted: "" }, date) };
  }
  const { fleet, ship } = shipFor(world, one.id, date), star = farStar(world), years = ruleNumber(world, "j-away"); let next = settled(world, date);
  if (!Number.isFinite(years)) next = withGone(next, one.id, "home", date).world;
  next = withAge(next, (age) => ({ fleets: age.fleets.map((each) => (each.id === fleet.id ? { ...each, ships: Object.fromEntries(Object.entries({ ...each.ships, [ship]: each.ships[ship] - 1 }).filter(([, many]) => many > 0)) } : each)) }));
  if (Number.isFinite(years)) next = change(withFreed(next, one.id, date), one.id, { stood: date, away: { on: date, back: yearsOn(date, years), ...(star ? { star } : {}) } }, date);
  return { world: next };
};

// --- Back from a far star -----------------------------------------------------------------------------------------------------------------------------------------------
const cameBack = (world, one, day) => {
  const { star = "" } = one.away, seen = star ? withSeen(world, star, { id: "", name: one.name }, day) : { world, row: null }, going = treeOf(world).going.filter((each) => !each.rests), found = ruleNumber(world, "j-found"); let next = change(seen.world, one.id, { away: null, stood: day }, day);
  const more = !seen.row && going.length && found > 0; if (more) next = withAge(next, (age) => ({ tree: { ...age.tree, going: age.tree.going.map((each) => (each.rests ? each : { ...each, done: Math.max(each.done, Math.min(99.9, each.done + found)) })) } }));
  const row = seen.row ? { ...seen.row, fleet: undefined, who: one.id, says: `${one.name} is back from ${starNamed(star).name}: ${seen.row.says.split(": ").slice(1).join(": ")}` } : { on: day, what: "leader", id: one.id, who: one.id, says: `${one.name} is back${star ? ` from ${starNamed(star).name}` : ""}${more ? `, and your research is ${found}% further for it` : ""}` }, said = Object.fromEntries(Object.entries(row).filter(([, value]) => value !== undefined));
  next = withAge(next, (age) => told(age, said)); if (seen.row) next = withKnownFor(next, one.id, { on: day, key: `star:${star}:`, says: `The first at ${starNamed(star).name}`, by: ruleNumber(world, "p-star") }, day);
  return { world: next, row: said };
};

// --- Won back (factions.js) ------------------------------------------------------------------------------------------------------------------------------------------------
/** Those who left with somebody are his again, and whoever they followed is one of his people once more, where there is room for them. */
export const withFollowersBack = (world, faction, date) => {
  const without = withAgeOn(world, date, (age) => ({ factions: list(age.factions).filter((raw) => raw?.id !== faction.id) })), one = everNamed(world).find(({ id }) => id === faction.who); if (!one?.left || namesNow(world).length >= ruleNumber(world, "p-most")) return without;
  const back = change(without, one.id, { left: null, stood: date }, date); return one.loyal < 50 ? feels(back, one.id, "back", 50 - one.loyal, date) : back;
};

// --- The part (parts.js) ------------------------------------------------------------------------------------------------------------------------------------------------------
const loyalNow = (world, one) => { const { post } = jobOf(world, one.id); return (post ? postOf(world, post).loyal : null) ?? one.loyal; };
/** Who would say so on a day: the best known of those who are better known than he is. Null where nobody would. */
export const whoWants = (world, day) => {
  if (ageOf(world).stands || !Number.isFinite(ruleNumber(world, "j-year"))) return null; const his = hisRenown(world).value, again = ruleNumber(world, "j-again"), under = ruleNumber(world, "j-under");
  const all = namesNow(world).filter((one) => { const { fleet, post } = jobOf(world, one.id); return (fleet || post) && !one.second && one.renown > his && (one.wants === "job" || loyalNow(world, one) < under) && !(one.stood && diffGameDays(one.stood, day) < again * YEAR); }).sort((a, b) => b.renown - a.renown || (a.id < b.id ? -1 : 1));
  return all.length && choosers(world, day).length ? all[0] : null;
};
const awayNow = (age) => namesIn(age).filter(({ away, left }) => away && !left);
export const STANDS = Object.freeze({
  key: "stands",
  // (Nobody goes in the same skip they say it in, however long that is: he has always had the chance to answer. As in factions.js.)
  begin: (world) => { const now = standsNow(world); return { said: now ? `${now.id} ${now.day}` : "" }; },
  nextDay: (age, from, kept) => {
    if (!namesIn(age).some(({ left, crew }) => !left && !crew)) return ""; const due = (on) => (on > from ? on : addGameDays(from, 1)), days = [nextMonth(from), ...awayNow(age).map(({ away }) => due(away.back))];
    if (age.stands && kept?.said === `${age.stands.id} ${age.stands.day}`) days.push(due(age.stands.day)); return days.sort()[0];
  },
  onDay: (world, day, { kept }) => {
    const happened = []; let next = world;
    for (const one of awayNow(ageOf(world))) if (one.away.back <= day) { const back = cameBack(next, one, day); next = back.world; happened.push(back.row); }
    // (Whoever it was is no longer with him: dead, or retired.)
    if (ageOf(next).stands && !standsNow(next)) next = settled(next, day);
    const now = standsNow(next);
    if (now) {
      const at = heIsOn(next, day); if (at && at !== "earth" && !now.saw.includes(at)) next = withAge(next, (age) => ({ stands: { ...age.stands, saw: [...now.saw, at] } }));
      if (now.day <= day && kept?.said === `${now.id} ${now.day}`) {
        const fresh = standsNow(next), homes = whoStands(next, fresh, day).all.filter(({ side }) => side === "them").map(({ id }) => id);
        if (homes.length) { const done = goes(next, fresh, homes, day); next = done.world; happened.push(...done.rows); }
        else { const row = { on: day, what: "leader", id: now.id, who: now.id, says: `Every colony chose you. ${now.one.name} stays with you` }; next = withAge(change(settled(next, day), now.id, { stood: day }, day), (age) => told(age, row)); happened.push(row); }
      }
    } else if (day === month1(day)) {
      const one = whoWants(next, day);
      if (one) {
        const on = yearsOn(day, ruleNumber(next, "j-year")), row = { on: day, what: "leader", id: one.id, who: one.id, says: `${one.name} wants your job, and will stand against you on ${dayIn(on)}` };
        next = withAge(change(next, one.id, { ...(one.wants === "job" ? {} : { wants: "job", wanted: one.wants }) }, day), (age) => ({ stands: { id: one.id, on: day, day: on }, ...told(age, row) }));
        next = withChoices(next, ({ open }) => ({ open: [...open, { id: `stands:${one.id}:${day}`, kind: "stands", on: day, about: one.id, name: one.name, says: `${one.name} wants your job`, stops: true }] })); happened.push(row);
      }
    }
    return { world: next, happened };
  },
  moved: (was, now) => {
    const old = was.stands, name = (id) => namesIn(now).find((one) => one.id === id)?.name || "", said = [], before = new Map(namesIn(was).map((one) => [one.id, one]));
    for (const one of namesIn(now)) if (!one.left && before.get(one.id)?.left?.how === "own") said.push(`${one.name} and their followers are with you again`);
    if (!old) return said;
    if (now.stands && now.stands.chose && !old.chose) said.push(`${name(old.id)} wants your job: the colonies choose`);
    const one = !now.stands && namesIn(now).find(({ id }) => id === old.id), then = before.get(old.id); if (one && one.away && !then?.away) said.push(`${one.name} goes to a far star`);
    if (one?.left && !then?.left) { const homes = list(now.factions).find((each) => each.who === one.id && !list(was.factions).some(({ id }) => id === each.id))?.of.length || 0; said.push(`${one.name} has left you${homes ? `, and ${homes === 1 ? "1 colony" : `${homes} colonies`} with them` : ""}`); }
    return said;
  },
});
const MONTHS = "January February March April May June July August September October November December".split(" "), dayIn = (date) => { const [year, month, day] = date.split("-").map(Number); return `${day} ${MONTHS[month - 1]} ${year}`; };
