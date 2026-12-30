/*! Open Historia — his admirals and governors: how they come, what they ask, what they are known for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first part of "People who matter in space" (HazePURPLEx said yes to the page, 2026-12-28). What is kept of them is named.js; who offers is officers.js.
//
//   an admiral     three offer when a fleet of his has nobody to lead it, on the day of the month's news or whenever he presses on the People page
//   a governor     one of those he has already, who lives on their world (locals.js), once there is room: on the first of a month
//   a wish         they ask for it every few years, as anything else he is asked up there (choices.js): given, traded or refused
//   renown         from what really came about: `told` rows of ships they led and worlds they governed
//   loyalty        what they began with, what he answered, and the months that went by
//
// No AI call. The same in one long skip and in many short ones. Every number is a rule on the Rules & AI page (rules/numbers.js PEOPLE_ALOFT). Pure.
import { credited } from "../coins.js";
import { ageOn } from "../../ages.js";
import { normalizeCircle, withPerson } from "../../circle.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import COUNTRY_NAMES from "../../generated/countryNames.js";
import { ruleNumber } from "../../rules/numbers.js";
import { placeName } from "../places.js";
import { colonyBy } from "./colony.js";
import { payCredits } from "./credits.js";
import { fleetNamed, fleetsOf, priceOfShips, withFleet, withOrder, withShips } from "./fleets.js";
import { governorAt, postOf, postsOf, withFreed, withPost } from "./governed.js";
import { homesUnder, postName } from "./governors.js";
import { isGone } from "./gone.js";
import { knows, treeOf } from "./knows.js";
import { everNamed, jobOf, nameBy, namesIn, namesNow, OFFICER_SKILLS, tidyName } from "./named.js";
import { familyFrom, newName, officersFor } from "./officers.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { roadOn } from "./roads.js";
import { seenOn } from "./starMap.js";
import { starNamed, STARS, starOf, worldsRound } from "./stars.js";
import { STAGES } from "./standing.js";
import { standsNow, withStandAnswer } from "./stands.js";
import { leftWith } from "./theirs.js";
import { choicesOf, nextNewsDay } from "./waits.js";

const DEEDS_KEPT = 40, YEAR = 365.25, month1 = (date) => `${date.slice(0, -2)}01`, nextMonth = (from) => month1(addGameDays(month1(from), 32));
const credits = credited((value) => (value >= 1e9 ? `${Number((value / 1e9).toPrecision(3))}bn` : value >= 1e6 ? `${Number((value / 1e6).toPrecision(3))}m` : `${Math.round(value).toLocaleString("en-GB")}`));
const last = (name) => name.split(" ").at(-1), bounded = (value) => Math.max(0, Math.min(100, value));
const the = (name) => (/^(the|a|an) |'s /i.test(name) ? name.replace(/^The /, "the ") : `the ${name}`);
const change = (world, id, to, date = "") => withAgeOn(world, date, (age) => ({ names: namesIn(age).map((one) => (one.id === id ? tidyName({ ...one, ...to(one) }) : tidyName(one))) }));

// (How each is drawn says which: named.js `who`.)
const SAYS = Object.freeze({ her: { sub: "she", ob: "her", its: "her", self: "herself" }, him: { sub: "he", ob: "him", its: "his", self: "himself" } });
export const wordsFor = (one) => SAYS[one.who];

// --- What they do, and how that is said ---------------------------------------------------------------------------------------------------------------
/** "Admiral of the Home Guard", "Governs Mars" or "Waiting for something to do". */
export const jobSaid = (world, one) => { const { fleet, post } = jobOf(world, one.id); if (one.away) return `On the way to ${one.away.star ? starNamed(one.away.star).name : "a far star"}, and back in ${one.away.back.split("-")[0]}`; const does = fleet ? `Admiral of ${the(fleetNamed(world, fleet).name)}` : post ? `Governs ${postName(world, post)}` : ""; return one.second ? `Your second${does ? `. ${does}` : ""}` : does || "Waiting for something to do"; };
export const goodSaid = (world, one) => { const { name, says } = OFFICER_SKILLS.find(({ key }) => key === one.good); return `${name}: ${says.replace("{n}", ruleNumber(world, "p-good"))}`; };
const WANTS = Object.freeze({
  job: { name: "Your job", says: "To be where you are one day, and to say so out loud.", told: "wants his job", card: "Wants his job and says so." },
  glory: { name: "Glory in battle", says: "Warships, and somebody to use them on.", told: "wants glory in battle", card: "Wants glory in battle." },
  home: { name: "The best for home", says: "That the place they come from does well.", told: "wants the best for their home", card: "Wants the best for the place they come from." },
  name: { name: "A name that lasts", says: "To be read about long after the job is done.", told: "wants their name to last", card: "Wants their name on something that lasts." },
  star: { name: "A star nobody has seen", says: "To be the first somewhere.", told: "wants to go where nobody has been", card: "Wants to go where nobody has been." },
  money: { name: "Money", says: "To be rich.", told: "wants money", card: "Wants money." },
  quiet: { name: "A quiet life", says: "To do the job, and then go home.", told: "wants a quiet life", card: "Wants a quiet life." },
});
export const wantOf = (one) => WANTS[one.wants] || WANTS.quiet;
export const loyalSaid = (loyal) => (loyal < 25 ? "Unhappy" : loyal < 50 ? "Restless" : loyal < 75 ? "Loyal" : "Very loyal");
/** Why their loyalty is what it is: [{ says, by }], which come to it exactly. */
export const loyalWhy = (one) => { const known = one.came + one.why.reduce((sum, { by }) => sum + by, 0), rest = Math.round((one.loyal - known) * 10) / 10; return [{ says: "At the start", by: one.came }, ...one.why.map(({ on, what, by }) => ({ on, says: WHY[what] || what, by })), ...(rest ? [{ says: rest > 0 ? "The months with you" : "Hard months on that post", by: rest }] : [])]; };
const WHY = Object.freeze({ give: "You gave what was asked", trade: "You gave it, for something back", no: "You said no", raised: "A higher post", stone: "You put up a monument to them", forgot: "You took the credit", second: "You made them your second", back: "You won them back" });
/** The same of their renown, the newest first. */
export const renownWhy = (one) => { const known = one.first + one.deeds.reduce((sum, { by }) => sum + by, 0), rest = one.renown - known; return [...[...one.deeds].reverse().map(({ on, says, by }) => ({ on, says, by })), ...(rest ? [{ says: "Older deeds", by: rest }] : []), { says: "At the start", by: one.first }]; };

// --- Somebody new ------------------------------------------------------------------------------------------------------------------------------------
/** Why nobody new can come now: "" where somebody can. */
export const noRoom = (world, date) => {
  const most = ruleNumber(world, "p-most"), apart = ruleNumber(world, "p-apart"), came = everNamed(world).reduce((newest, { since }) => (since > newest ? since : newest), ""), from = came && apart ? addGameDays(came, Math.round(apart * YEAR)) : "";
  return namesNow(world).length >= most ? `You have ${most} of them already.` : from > date ? { from } : "";
};
/** His fleets that nobody leads, but for those of a governor's own. */
export const leaderless = (world) => { const guards = new Set(postsOf(world).map(({ guard }) => guard).filter(Boolean)); return fleetsOf(world).filter((one) => !one.lead && !guards.has(one.id)); };
/** Has one of the three lead a fleet. { world } or { world, problem }. */
export const withOfficer = (world, player, fleet, id, when) => {
  const { date } = when, at = fleetNamed(world, fleet), full = noRoom(world, date); if (!at) return { world, problem: "That fleet is not there any more." }; if (full) return { world, problem: full.from ? "Somebody new came not long ago." : full };
  const one = officersFor(world, fleet, date).find((each) => each.id === id); if (!one) return { world, problem: "They have gone elsewhere." };
  const led = withFleet(withAgeOn(world, date, (age) => ({ names: [...namesIn(age).map(tidyName), tidyName(one)] })), player, { id: fleet, lead: id }, when); if (led.problem) return { world, problem: led.problem };
  return { world: withAge(led.world, (age) => told(age, { on: date, what: "leader", id: fleet, who: id, says: `${one.name} leads ${the(at.name)} now` })) };
};
// Which governor is next: whoever has the most people under them, of those who live where they govern.
const governorNext = (world, day) => {
  const had = new Set(everNamed(world).map(({ id }) => id));
  return postsOf(world).filter((one) => one.who && !had.has(one.run) && !leftWith(world, one.key)).map((one) => ({ ...one, homes: homesUnder(world, one.key, day) })).filter(({ homes }) => homes.length)
    .map((one) => ({ ...one, people: one.homes.reduce((sum, { people }) => sum + people, 0) })).sort((a, b) => b.people - a.people || (a.key < b.key ? -1 : 1))[0] || null;
};

// --- What they ask -----------------------------------------------------------------------------------------------------------------------------------
const doneOf = (world, player, amount, text, when) => { const paid = payCredits(world, player, amount, text, when.date); return paid.problem ? paid : { world: paid.world }; };
// The nearest star nobody of his has seen that their fleet can reach from where it is.
const starFor = (world, fleet, date) => { for (const { key } of [...STARS].sort((a, b) => a.ly - b.ly)) { if (key === "sun" || seenOn(world, key) || starNamed(key).hidden) continue; const at = worldsRound(key).find((one) => !isGone(world, one.key)); if (at && starOf(fleet.leg?.to || fleet.at) !== key && roadOn(world, fleet.leg?.to || fleet.at, at.key, date)) return { name: starNamed(key).name, to: at.key }; } return null; };
/** What one of them would ask for on a day: { says, costs, does, act(world, when) }, or null while there is nothing to ask for. */
export const wishOf = (world, player, one, date) => {
  const { fleet: fleetId, post } = jobOf(world, one.id), fleet = fleetId ? fleetNamed(world, fleetId) : null, million = (id) => ruleNumber(world, id) * 1e6; if (!fleet && !post) return null; const { its, ob, self } = wordsFor(one);
  switch (one.wants) {
    case "glory": {
      if (!knows(world, "Cruisers", date)) return null; const into = fleet?.id || fleetNamed(world, postOf(world, post).guard)?.id || "";
      return { says: `wants a Cruiser of ${its} own to fight with`, costs: priceOfShips(world, "cruiser", 1, "earth", date), does: fleet ? `One more Cruiser for ${the(fleet.name)}` : `A Cruiser to keep ${postName(world, post)} safe`, act: (was, when) => withShips(was, player, { what: "cruiser", ...(into ? { fleet: into } : { post }) }, when) };
    }
    case "home": { const costs = million("p-home"); return { says: `wants ${credits(costs)} spent on ${one.from}, back home`, costs, does: `${one.from} has schools and houses of it`, act: (was, when) => doneOf(was, player, costs, `${one.from}, for ${one.name}`, when) }; }
    case "name": { const called = `${last(one.name)}'s Fleet`; return !fleet || one.had || fleet.name === called ? null : { says: `wants ${the(fleet.name)} to carry ${its} name`, costs: 0, does: `It is called ${called} from now on`, act: (was, when) => withFleet(was, player, { id: fleet.id, name: called }, when) }; }
    case "star": { const star = fleet && starFor(world, fleet, date); return star ? { says: `wants to take ${the(fleet.name)} to ${star.name}, where nobody has been`, costs: 0, does: `${fleet.name} leaves what it does now, and goes there`, act: (was, when) => withOrder(was, player, fleet.id, { do: "go", to: star.to }, when) } : null; }
    case "money": { const costs = million("p-money"); return { says: `wants ${credits(costs)} for ${self}`, costs, does: `It is for ${ob} to spend`, act: (was, when) => doneOf(was, player, costs, `For ${one.name}`, when) }; }
    case "quiet": return { says: "wants to stop, and go home for good", costs: 0, goes: true, stay: million("p-money"), does: `${fleet ? the(fleet.name).replace(/^./, (a) => a.toUpperCase()) : postName(world, post).replace(/^./, (a) => a.toUpperCase())} needs somebody else then`, act: (was, when) => ({ world: withGone(was, one.id, "home", when.date).world }) };
    default: return null;
  }
};
// What he gets back where he trades: his research in space is a little further. Null with nothing being researched.
const backFor = (world) => { const going = treeOf(world).going.filter((one) => !one.rests); return going.length ? going.reduce((most, one) => (one.done > most.done ? one : most)) : null; };
/** The three answers: { give, trade, no }, each { name, costs, does }; `trade` null where there is nothing to have back. */
export const answersTo = (world, player, one, date) => {
  const wish = wishOf(world, player, one, date); if (!wish) return null; const up = (id) => `Loyalty +${ruleNumber(world, id)}`, tech = backFor(world), { sub, ob } = wordsFor(one), Sub = sub.replace(/^./, (a) => a.toUpperCase());
  return {
    says: wish.says,
    give: { name: wish.goes ? `Let ${ob} go` : `Give it to ${ob}`, costs: wish.costs, does: wish.goes ? wish.does : `${wish.does}. ${up("p-give")}` },
    trade: wish.goes ? { name: `Pay ${ob} to stay`, costs: wish.stay, does: `${Sub} stays, and doesn't ask again for a while. ${up("p-trade")}` } : tech ? { name: "Give it, for something back", costs: wish.costs, does: `${wish.does}. ${Sub} helps with ${tech.name}: ${ruleNumber(world, "p-back")}% more done. ${up("p-trade")}` } : null,
    no: { name: "Say no", costs: 0, does: `${Sub} stays, and doesn't like it. Loyalty −${ruleNumber(world, "p-no")}` },
  };
};
// Their loyalty after something he did, and in their post too, where they govern.
export const feels = (world, id, what, by, date) => {
  const one = nameBy(world, id); if (!one) return world; const { post } = jobOf(world, id), from = post ? postOf(world, post).loyal ?? one.loyal : one.loyal, to = bounded(from + by), moved = Math.round((to - from) * 10) / 10;
  const next = change(world, id, () => ({ loyal: to, why: [...one.why, { on: date, what, by: moved }] }), date); return post ? withPost(next, post, () => ({ loyal: to }), date) : next;
};
/** Something more they are known for (a monument, legend.js): `deed` as they are kept. */
export const withKnownFor = (world, id, deed, date) => { const one = nameBy(world, id); if (!one) return world; const by = Math.min(100 - one.renown, deed.by); return change(world, id, () => ({ renown: one.renown + by, deeds: [...one.deeds, { ...deed, by }].slice(-DEEDS_KEPT) }), date); };
/** His answer to what one of them asked: "give", "trade" or "no". { world } or { world, problem }. */
export const withNameAnswer = (world, player, id, answer, when) => {
  const one = nameBy(world, id), { date } = when, how = one && answersTo(world, player, one, date); if (!one || !how) return { world };
  if (!["give", "trade", "no"].includes(answer) || !how[answer]) return { world, problem: "Choose one of these." };
  const wish = wishOf(world, player, one, date), asked = (was) => change(was, id, () => ({ asked: date }), date);
  if (answer === "no") return { world: feels(asked(world), id, "no", -ruleNumber(world, "p-no"), date) };
  if (wish.goes && answer === "trade") { const paid = doneOf(world, player, wish.stay, `For ${one.name}, to stay`, when); return paid.problem ? { world, problem: paid.problem } : { world: feels(asked(paid.world), id, "trade", ruleNumber(world, "p-trade"), date) }; }
  const done = wish.act(world, when); if (done.problem) return { world, problem: done.problem }; if (wish.goes) return { world: done.world };
  let next = feels(change(asked(done.world), id, () => ({ had: one.had + 1 }), date), id, answer, ruleNumber(world, answer === "give" ? "p-give" : "p-trade"), date);
  if (answer === "trade") { const { name } = backFor(world), more = ruleNumber(world, "p-back"); next = withAge(next, (age) => ({ tree: { ...age.tree, going: age.tree.going.map((each) => (each.name === name ? { ...each, done: Math.max(each.done, Math.min(99.9, each.done + more)) } : each)) } })); }
  return { world: next };
};
/** Those who ask for something on the day of a month's news (choices.js). */
export const asksOfNames = (world, player, day) => namesNow(world).flatMap((one) => {
  if (diffGameDays(one.asked > one.since ? one.asked : one.since, day) < ruleNumber(world, "p-asks") * YEAR) return [];
  const wish = wishOf(world, player, one, day); return wish ? [{ id: `person:${one.id}:${day}`, kind: "person", on: day, about: one.id, name: one.name, want: one.wants, says: `${one.name} ${wish.says}` }] : [];
});
/** The fleet that needs somebody to lead it, asked once for each (and again when whoever led it has gone). */
export const asksForLeader = (world, day) => {
  if (noRoom(world, day)) return []; const gone = everNamed(world);
  return leaderless(world).map((one) => ({ id: `leader:${one.id}:${gone.filter(({ left }) => left?.fleet === one.id).length}`, kind: "leader", on: day, about: one.id, name: one.name }));
};

// --- Going -------------------------------------------------------------------------------------------------------------------------------------------------
const SAID = Object.freeze({ retired: (one, age) => `${one.name} has retired, at ${age}`, home: (one) => `${one.name} has gone home`, died: (one) => `${one.name} is dead`, own: (one) => `${one.name} has left you` });
/** No longer with him: "retired", "home", "died" or "own". What they led has nobody then. */
export const withGone = (world, id, how, date) => {
  const one = nameBy(world, id); if (!one) return { world, row: null }; const { fleet, post } = jobOf(world, id), at = fleet && fleetNamed(world, fleet), without = at ? `. ${the(at.name).replace(/^./, (a) => a.toUpperCase())} has nobody to lead it` : post ? `. Nobody governs ${postName(world, post)}` : "";
  const row = { on: date, what: "leader", id: fleet || post || id, who: id, says: `${SAID[how](one, ageOn(one.born, date))}${without}` }, next = change(withFreed(world, id, date), id, () => ({ left: { on: date, how, fleet: fleet || "" } }), date);
  return { world: withAge(next, (age) => told(age, row)), row };
};
/** He lets one of them go. (Whoever has said they want his job goes as they do when he says no to it: stands.js.) */
export const withLetGo = (world, id, when) => (standsNow(world)?.id === id ? withStandAnswer(world, "", "no", when) : nameBy(world, id) ? { world: withGone(world, id, "home", when.date).world } : { world, problem: "They have gone already." });

// --- Meeting them: from then on they are among his People like anybody else ---------------------------------------------------------------------------------------
/** What their card says of them, for whoever writes as them: at most 200 characters. */
export const cardOf = (world, one) => {
  const { fleet, post } = jobOf(world, one.id), what = fleet ? `Admiral of his ${fleetNamed(world, fleet).name.replace(/^The /, "")}` : post ? `Governor of ${postName(world, post)}` : "Without a post now", from = `${what} since ${one.since.split("-")[0]}, from ${one.from}.`, good = fleet ? ` Good at ${OFFICER_SKILLS.find(({ key }) => key === one.good).name.toLowerCase()}.` : "", deed = [...one.deeds].reverse().find(({ by }) => by > 0);
  const base = `${from}${good} ${WANTS[one.wants]?.card || ""}`.trim(), whole = deed ? `${base} ${deed.says}, ${daySaid(deed.on)}.` : base; return whole.length <= 200 ? whole : base.slice(0, 200);
};
const MONTHS = "January February March April May June July August September October November December".split(" "), daySaid = (date) => { const [year, month, day] = date.split("-").map(Number); return `${day} ${MONTHS[month - 1]} ${year}`; };
const titleOf = (world, one) => { const { fleet, post } = jobOf(world, one.id); return fleet ? "Admiral" : post ? "Governor" : ""; };
/** Has him meet one of them. (`origin` is for how they are drawn in a scene, the same as on their card here, and the AI is never told of it.) { world } or { world, problem }. */
export const withMet = (world, id, when) => {
  const one = nameBy(world, id); if (!one) return { world, problem: "They have gone." }; if (one.circle && normalizeCircle(world.circle).people.some((each) => each.id === one.circle)) return { world };
  const notes = cardOf(world, one), circle = withPerson(world.circle, { name: one.name, group: "circle", title: titleOf(world, one), notes, stage: "met", stages: [{ stage: "met", date: when.date }], since: when.date, born: one.born, origin: COUNTRY_NAMES[familyFrom(one.name)] || "", noWants: true }), card = circle.people.find((each) => each.name === one.name);
  return card ? { world: change({ ...world, circle }, id, () => ({ circle: card.id, card: notes }), when.date) } : { world, problem: "There is no room for more people." };
};
// What the game wrote on their card is kept right, as long as nobody has written anything else there.
const cardsRight = (world) => {
  const met = namesNow(world).filter(({ circle }) => circle); if (!met.length) return world; let { circle } = world, next = world;
  for (const one of met) { const card = normalizeCircle(circle).people.find(({ id }) => id === one.circle), notes = cardOf(world, one); if (!card || card.notes !== one.card || notes === one.card) continue; circle = withPerson(circle, { ...card, notes, title: titleOf(world, one) }); next = change(next, one.id, () => ({ card: notes })); }
  return next === world ? world : { ...next, circle };
};

// --- What they are known for ----------------------------------------------------------------------------------------------------------------------------------
// Whose a thing that came about is, what it is worth, and how it is said: { id, rule, says }. `row.fleet`: the ships that did it.
const deedOf = (world, row) => {
  const leads = row.fleet ? fleetNamed(world, row.fleet)?.lead || "" : "", governs = (place) => governorAt(world, place)?.run || "";
  if (row.what === "star") return { id: leads, rule: "p-star", says: `The first at ${starNamed(row.id)?.name || "a new star"}` };
  if (row.what === "colony") return { id: leads, rule: "p-colony", says: `Brought the first people to ${colonyBy(world, row.id)?.name || placeName(row.place)}` };
  if (row.what === "pirates") return { id: leads, rule: "p-pirates", says: `Took the pirates' base at ${starNamed(row.id)?.name || "their star"}` };
  if (row.what === "world") return { id: governs(row.id), rule: "p-world", says: `${placeName(row.id)} turned greener` };
  if (row.what === "stage") { const home = colonyBy(world, row.id), stage = STAGES.find(({ key }) => key === row.stage); return { id: home ? governs(home.place) : "", rule: "p-city", says: `${home?.name} grew to a ${stage?.name.toLowerCase()}`.replace(" a outpost", " an outpost") }; }
  return null;
};
const withDeeds = (world, from, day) => {
  let next = world;
  for (const row of ageOf(world).told) {
    if (row.on < from || row.on > day) continue; const deed = deedOf(world, row), one = deed?.id && nameBy(next, deed.id), key = `${row.what}:${row.id}:${row.stage || ""}`; if (!one || row.on < one.since || one.deeds.some((each) => each.key === key && each.on === row.on)) continue;
    const by = Math.min(100 - one.renown, ruleNumber(world, deed.rule)); next = change(next, one.id, () => ({ renown: one.renown + by, deeds: [...one.deeds, { on: row.on, key, says: deed.says, by }].slice(-DEEDS_KEPT) }));
  }
  return next;
};

// A fleet that waits for somebody comes first: he is asked on the day of the month's news. Once he has been, and some time is gone, a governor may take the room.
const fleetsHadTheirTurn = (world, day) => {
  if (!leaderless(world).length) return true; const { open, done } = choicesOf(world), came = everNamed(world).reduce((newest, { since }) => (since > newest ? since : newest), "");
  return [...open, ...done].some(({ id, on, asked }) => id.startsWith("leader:") && (asked || on) > came && diffGameDays(asked || on, day) >= ruleNumber(world, "p-turn"));
};

// --- The part (parts.js) ------------------------------------------------------------------------------------------------------------------------------------------
const monthOn = (world, day) => {
  const rows = [], gone = (id, how) => { const done = withGone(next, id, how, day); next = done.world; rows.push(done.row); }; let next = world;
  const dead = new Set(normalizeCircle(world.circle).people.filter(({ status }) => status === "dead").map(({ id }) => id)), stops = ruleNumber(world, "p-stops");
  for (const one of namesNow(world)) if (one.circle && dead.has(one.circle)) gone(one.id, "died"); else if (!one.away && (ageOn(one.born, day) ?? 0) >= stops) gone(one.id, "retired");
  const by = ruleNumber(world, "p-month"), till = ruleNumber(world, "p-till");
  for (const one of namesNow(next)) { const { fleet, post } = jobOf(next, one.id), loyal = post ? postOf(next, post).loyal ?? one.loyal : fleet && one.loyal < till ? Math.min(till, one.loyal + by) : one.loyal; if (loyal !== one.loyal) next = change(next, one.id, () => ({ loyal })); }
  if (!noRoom(next, day) && fleetsHadTheirTurn(next, day)) {
    const one = governorNext(next, day); if (one) { const home = one.homes.reduce((most, each) => (each.people > most.people ? each : most)), row = { on: day, what: "leader", id: one.key, who: one.run, says: `${one.who.name}, who governs ${postName(next, one.key)}, has become somebody people talk about` }, made = { ...newName(one.run, one.who, day, { kind: "post", from: home.name, home: home.id }), loyal: one.loyal, came: one.loyal }; next = withAge(next, (age) => ({ names: [...namesIn(age).map(tidyName), tidyName(made)], ...told(age, row) })); rows.push(row); }
  }
  return { world: cardsRight(next), rows };
};
export const NAMES = Object.freeze({
  key: "names",
  // (The first of a month, and the day of its news, on which they ask: choices.js.)
  nextDay: (age, from) => { if (!namesIn(age).some(({ left, crew }) => !left && !crew) && !Object.values(age.posts).some((one) => one?.who) && !age.fleets.some(({ lead }) => !lead)) return ""; const first = nextMonth(from), news = nextNewsDay(from); return first < news ? first : news; },
  onDay: (world, day, { from }) => {
    if (!ageOf(world).names.length && !postsOf(world).some(({ who }) => who)) return { world, happened: [] };
    const next = withDeeds(world, from, day); if (day !== month1(day)) return { world: next, happened: [] };
    const done = monthOn(next, day); return { world: done.world, happened: done.rows };
  },
  // (Loyalty and renown come and go by the month and are no news.)
  moved: (was, now) => {
    const had = new Map(namesIn(was).map((one) => [one.id, one])), said = [];
    for (const one of namesIn(now)) { if (one.crew) continue; const old = had.get(one.id); if (!old) said.push(`${one.name}: somebody who matters up there`); else { if (one.left && !old.left && one.left.how !== "own") said.push(`${one.name}: no longer with you`); if (one.circle && !old.circle) said.push(`You met ${one.name}`); for (const row of one.why.slice(old.why.length)) said.push(`${one.name}: ${(WHY[row.what] || row.what).toLowerCase()}`); } }
    return said;
  },
});
