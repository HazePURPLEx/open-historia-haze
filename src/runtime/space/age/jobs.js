/*! Open Historia — jobs and bounties, made from what is going on in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Four kinds of work, for anybody with a ship and somewhere to dock. No colony, country, money or title is asked for, and nobody is asked what they are: a trader, a
// bounty hunter, a smuggler and a leader read the same boards, and a pirate band has a board like everybody else.
//
//   hunt      a ship to bring down        rescue    a ship without power to reach in time
//   deliver   loads somebody goes short of        smuggle   loads that are banned where they go
//
// EVERY JOB HAS A CAUSE THAT IS IN THE SAVE (`why`), and CAUSES below is the whole list of them. Another one is one entry more. Nobody is made up: the engine knows
// no names, and a scenario can put jobs of its own in `age.jobs` as rows of the same shape.
//
//   age.jobs   [{ id, kind, from, at, why: { what, id }, on, until, state, by, goal: { do, target, key, many, to }, pays: { money }, law, marks }]
//      from    the party that pays (parties: "you", "other:liss", "faction:faction-2" …)        at   the place whose board it hangs on, where its loads are too
//      goal    do: "down", "save", "carry" or "sneak". `target`: the ship (age.vessels) it is about, or "you": a price on the player's own head (wanted.js). `key`, `many`, `to`: what goes where
//      state   "open", "taken", "done", "failed"        by   "you" once it is taken        law   the party whose law it breaks, or ""
//      marks   once it is over, what it was, for whoever has an opinion: "bounty", "rescue", "cargo", "smuggling", "for:<party>"
//
// Offers are written on the first of a month and by what is so on that day, so a year in one skip and in 365 is the same. Whether a ship was brought down or helped is
// read off that ship's own row and off age.battles; nothing here fights. Every number is on the Rules & AI page (rules/numbers.js SPACE_JOBS). Nothing is told to the
// AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { drugById, drugWord } from "../../taking.js";
import { withCreditsFor } from "./credits.js";
import { lineStage, starAt, withMore } from "./economy.js";
import { farPiratesOn } from "./farPirates.js";
import { withCheered } from "./factions.js";
import { goodBy } from "./goods.js";
import { holdOf, withLoaded, withUnloaded } from "./hold.js";
import { lawAt, placesNow } from "./law.js";
import { partyOf, ROAD_PIRATES, YOU } from "./parties.js";
import { goodAt, LINES, richOf } from "./lines.js";
import { withMark } from "./others.js";
import { fliesRound, flownShip, ownShipPrice } from "./pilot.js";
import { shipWithHim } from "./shipStays.js";
import { heIsOn } from "./whereHe.js";
import { piratesOn } from "./pirates.js";
import { ageOf, told, withAge } from "./record.js";
import { roadOn } from "./roads.js";
import { runsShort } from "./runsShort.js";
import { surpriseOn } from "./surprises.js";
import { pickOf } from "./waits.js";
import { priceMoved, withPriceSet } from "./wanted.js";

export const JOB_KINDS = Object.freeze({
  hunt: Object.freeze({ do: "down", name: "Bounty", mark: "bounty", pays: "j-hunt" }),
  rescue: Object.freeze({ do: "save", name: "Rescue", mark: "rescue", pays: "j-rescue" }),
  deliver: Object.freeze({ do: "carry", name: "Delivery", mark: "cargo", pays: "j-deliver" }),
  smuggle: Object.freeze({ do: "sneak", name: "Smuggling", mark: "smuggling", pays: "j-smuggle" }),
});
export { ROAD_PIRATES };
const OVER_KEPT = 40, EARTH = "earth", NONE = Object.freeze([]);
const list = (value) => (Array.isArray(value) ? value : NONE), first = (date) => `${date.slice(0, -2)}01`, monthAfter = (date) => first(addGameDays(first(date), 32));
export const jobsOf = (world) => list(ageOf(world).jobs);
export const jobBy = (world, id) => jobsOf(world).find((one) => one.id === id) || null;
export const vesselBy = (world, id) => list(ageOf(world).vessels).find((one) => one.id === id) || null;
const isOver = ({ state }) => state === "done" || state === "failed";

// --- Where, and how far -----------------------------------------------------------------------------------------------------------------------------------
const THE_EARTH = Object.freeze({ id: EARTH, name: "The Earth", world: EARTH, party: "", kind: "", partyName: "", people: 0 });
const daysTo = (world, one, other, date) => { if (one === other) return 1; const road = roadOn(world, one, other, date); if (!road) return null; return Math.max(1, Math.min(4000, diffGameDays(date, road.arrives) ?? 0)); };
const lawful = (one) => one.kind !== "band", near = (one, other) => starAt(one.world) === starAt(other.world);

// --- What each is worth, and how long there is ---------------------------------------------------------------------------------------------------------------
const two = (value) => (value > 0 ? Number(value.toPrecision(2)) : 0);
// A part of what a ship to fly costs in this game, and more the further it is: so it is worth as much in a scenario where ships are cheap.
export const jobPays = (world, kind, days) => two((ownShipPrice(world) * ruleNumber(world, JOB_KINDS[kind].pays) / 100) * (1 + (ruleNumber(world, "j-way") / 100) * (days / 30)));
// Twice as long as it takes and some weeks more. (Somebody without power can wait for less: but never so little that nobody gets there.)
const untilFor = (world, kind, days, date) => addGameDays(date, days * 2 + ruleNumber(world, kind === "rescue" ? "j-days-rescue" : "j-days"));

// --- What is going on ------------------------------------------------------------------------------------------------------------------------------------------
// Each gives what could hang on a board that day: [{ kind, at, from, why, goal, days, vessel, law }]. `vessel`: a ship that comes with it.
const near2 = (places, star, fits = lawful) => places.filter((one) => starAt(one.world) === star && fits(one)).sort((a, b) => b.people - a.people || a.id.localeCompare(b.id))[0];
const chance = (world, id, text) => ruleHolds(world, id) && pickOf(text, Math.max(1, Math.round(ruleNumber(world, id)))) === 0;
const ship = (party, at, state, kind = "") => ({ party, at, state, kind });

export const CAUSES = Object.freeze({
  // Pirates on a road of the player's: whoever lives at the end of it pays to be rid of one of their ships.
  raid: (world, day, places) => {
    const now = piratesOn(world, day), far = farPiratesOn(world, day), rows = [];
    const road = now && (now.unsafe[0] || now.safe[0]), end = road && near2(places, road.to === "sun" ? road.from : road.to);
    if (end) rows.push({ kind: "hunt", at: end, why: { what: "raid", id: road.id }, vessel: ship(ROAD_PIRATES, end.world, "flying"), days: 1 });
    const there = far && near2(places, far.star); if (there) rows.push({ kind: "hunt", at: there, why: { what: "raid", id: `r${far.region}` }, vessel: ship(ROAD_PIRATES, there.world, "flying"), days: 1 });
    // (They took a load that very day: whoever they left behind has no power. The day they are first seen, and the day they turn back, nothing was taken.)
    const { pirates } = ageOf(world), hit = pirates && day !== pirates.warned && day !== pirates.turned && road && list(ageOf(world).told).some((one) => one.on === day && one.what === "pirates" && one.id === road.id);
    if (hit && end) rows.push({ kind: "rescue", at: end, why: { what: "robbed", id: road.id }, vessel: ship(end.party, end.world, "crippled"), days: 1 });
    return rows;
  },
  // Pirate bands of the scenario, and those they rob: each pays for a ship of the other. Whom a band goes after is whoever lives nearest.
  band: (world, day, places) => places.filter((one) => !lawful(one)).flatMap((band) => {
    const prey = places.filter(lawful).map((one) => [one, daysTo(world, band.world, one.world, day)]).filter(([, days]) => days !== null).sort((a, b) => a[1] - b[1] || a[0].id.localeCompare(b[0].id)); if (!prey.length) return [];
    // (Nobody asks the player to bring down a ship of his own.)
    const [one, days] = prey[0], other = prey.find(([{ party }]) => party !== YOU), why = { what: "band", id: band.party };
    // (Of those who rob the player's own roads `raid` tells already.)
    return [...(band.party === ROAD_PIRATES ? [] : [{ kind: "hunt", at: one, why, vessel: ship(band.party, band.world, "flying"), days }]), ...(other ? [{ kind: "hunt", at: band, why: { what: "band", id: other[0].party }, vessel: ship(other[0].party, other[0].world, "flying"), days: other[1], law: other[0].party }] : [])];
  }),
  // What those who rob the player's roads took, and can't sell themselves: it goes to whoever lives nearest.
  loot: (world, day, places) => places.filter((one) => one.party === ROAD_PIRATES).flatMap((lair) => {
    const { taken, took } = ageOf(world)[lair.id.split(":")[1]] || {}, to = taken && places.filter((one) => lawful(one) && one.people > 0).map((place) => ({ place, days: daysTo(world, lair.world, place.world, day) })).filter(({ days }) => days !== null).sort((a, b) => a.days - b.days || a.place.id.localeCompare(b.place.id))[0]; if (!to) return [];
    // (What they have most of. Of loads that were only counted in money, it is what is scarcest there.)
    const rich = richOf(to.place.world) || {}, trades = LINES.filter(({ stays }) => !stays), key = trades.filter((line) => took?.[line.key] > 0).sort((a, b) => took[b.key] - took[a.key])[0]?.key || [...trades].sort((a, b) => (rich[a.key] ?? 1) - (rich[b.key] ?? 1))[0].key;
    return [{ kind: "deliver", at: lair, from: ROAD_PIRATES, why: { what: "loot", id: lair.id }, goal: { key, to: to.place.id }, days: to.days }];
  }),
  // What the player's own people go short of.
  short: (world, day, places) => runsShort(world, day).flatMap((one) => { const to = one.line === "energy" ? null : near2(places, one.stars[0]), at = to && sourceOf(world, places, to, one.line, day); return at ? [{ kind: "deliver", at: at.place, from: to.party, why: { what: "short", id: one.line }, goal: { key: one.line, to: to.id }, days: at.days }] : []; }),
  // What a place of somebody else's hasn't got in its own ground, so that it always comes from elsewhere.
  needs: (world, day, places) => places.filter((one) => one.party !== YOU && one.people > 0).flatMap((to) => {
    const rich = richOf(to.world), line = rich && LINES.filter(({ from, stays }) => from && !stays).sort((a, b) => rich[a.key] - rich[b.key])[0], at = line && sourceOf(world, places, to, line.key, day);
    return at ? [{ kind: "deliver", at: at.place, from: to.party, why: { what: "needs", id: line.key }, goal: { key: line.key, to: to.id }, days: at.days }] : [];
  }),
  storm: (world, day, places) => { const now = surpriseOn(world, day), at = now?.kind === "storm" && now.on <= day ? near2(places, now.at) : null; return at ? [{ kind: "rescue", at, why: { what: "storm", id: now.at }, vessel: ship(at.party, at.world, "crippled"), days: 1 }] : []; },
  // Now and then a ship breaks down near where people live.
  adrift: (world, day, places) => places.filter((one) => lawful(one) && one.people > 0 && chance(world, "j-adrift", `adrift ${day} ${one.id}`)).map((at) => ({ kind: "rescue", at, why: { what: "adrift", id: at.id }, vessel: ship(at.party, at.world, "crippled"), days: 1 })),
  // What a law bans, somebody there wants. It comes from the nearest place where nobody bans it, and a band's before any other.
  ban: (world, day, places) => places.filter((one) => one.people > 0).flatMap((to) => {
    const law = lawAt(world, to.id, day, places); if (!law?.bans.length || !chance(world, "j-banned", `ban ${day} ${to.id}`)) return [];
    const key = law.bans[pickOf(`what ${day} ${to.id}`, law.bans.length)], free = places.filter((one) => one.id !== to.id && !lawAt(world, one.id, day, places)?.bans.includes(key)).map((place) => ({ place, days: daysTo(world, place.world, to.world, day) })).filter(({ days }) => days !== null).sort((a, b) => Number(lawful(a.place)) - Number(lawful(b.place)) || a.days - b.days || a.place.id.localeCompare(b.place.id))[0];
    return free ? [{ kind: "smuggle", at: free.place, why: { what: "ban", id: key }, goal: { key, to: to.id }, days: free.days, law: law.party }] : [];
  }),
});
// Where a line can be had for a place: the richest ground anybody lives on that a ship can come from, or the Earth.
function sourceOf(world, places, to, line, day) {
  // (The road from each is looked up only for ground that is richer: over many places that took half of a skip.)
  const here = richOf(to.world)?.[line] || 0, all = places.filter((one) => one.id !== to.id && one.world !== to.world && one.people > 0).map((place) => ({ place, rich: richOf(place.world)?.[line] || 0 })).filter(({ rich }) => rich > here).map((one) => ({ ...one, days: daysTo(world, one.place.world, to.world, day) })).filter(({ days }) => days !== null).sort((a, b) => b.rich - a.rich || a.days - b.days || a.place.id.localeCompare(b.place.id));
  if (all[0]) return all[0];
  const days = to.world === EARTH ? null : daysTo(world, EARTH, to.world, day); return days === null ? null : { place: THE_EARTH, days };
}

/** Whether there is a job board at a place, by its id. (A station that has other counters but not that one gives no work, and none is brought to it: the Thrum deal with nobody.) */
export const hasBoard = (world, id) => { const parts = ageOf(world).stations?.find((one) => one.id === id)?.parts; return !parts?.length || parts.some(({ kind }) => kind === "jobs"); };
// The month's offers, each once: what hangs there already for the same cause isn't written again.
const offers = (world, day) => {
  const places = placesNow(world, day).filter(({ id }) => hasBoard(world, id)); if (!places.length) return world;
  const him = fliesRound(world, day) || heIsOn(world, day) || EARTH, had = new Set(jobsOf(world).filter((one) => !isOver(one)).map(({ kind, at, why }) => `${kind} ${at} ${why.what} ${why.id}`)), jobs = [], vessels = [];
  for (const cause of Object.values(CAUSES)) for (const one of cause(world, day, places)) {
    const key = `${one.kind} ${one.at.id} ${one.why.what} ${one.why.id}`; if (had.has(key) || !ruleHolds(world, JOB_KINDS[one.kind].pays)) continue; const there = daysTo(world, him, one.at.world, day); if (there === null) continue; had.add(key);
    // (Nobody has less time than it takes to get there from where he is.)
    const until = untilFor(world, one.kind, Math.max(one.days, there), day);
    const id = `job:${one.kind}:${one.at.id}:${one.why.what}:${one.why.id}:${day}`, vessel = one.vessel && { id: `ship:${id}`, name: "", hold: [], since: day, till: until, ...one.vessel };
    if (vessel) vessels.push(vessel);
    jobs.push({ id, kind: one.kind, from: one.from || one.at.party, at: one.at.id, why: one.why, on: day, until, state: "open", by: "", goal: { do: JOB_KINDS[one.kind].do, ...(vessel ? { target: vessel.id } : { many: ruleNumber(world, "j-loads") }), ...one.goal }, pays: { money: jobPays(world, one.kind, one.days) }, law: one.law || "", marks: [] });
  }
  return jobs.length ? withAge(world, (age) => ({ jobs: [...list(age.jobs), ...jobs], ...(vessels.length ? { vessels: [...list(age.vessels), ...vessels] } : {}) })) : world;
};

// --- What he reads ----------------------------------------------------------------------------------------------------------------------------------------------
export const goodName = (world, key, date) => { const line = LINES.find((one) => one.key === key), drug = drugById(key); return line ? goodAt(line, lineStage(world, line, date)).toLowerCase() : drug ? drugWord(drug) : goodBy(key)?.name.toLowerCase() || key; };
const lower = (text) => text.replace(/^The /, "the ");
export const placeCalled = (world, id, date) => (id === EARTH ? "the Earth" : lower(placesNow(world, date).find((one) => one.id === id)?.name || id));
const whose = (world, party) => (party === YOU ? "Your people" : party === ROAD_PIRATES ? "Pirates" : partyOf(world, party)?.name || "Somebody");
/** { title, says }: what is wanted, and why, in a sentence each. */
export const jobSaid = (world, job, date) => {
  const at = placeCalled(world, job.at, date), to = job.goal.to ? placeCalled(world, job.goal.to, date) : "", good = job.goal.key ? goodName(world, job.goal.key, date) : "", party = whose(world, vesselBy(world, job.goal.target)?.party), loads = `${job.goal.many} loads of ${good}`;
  const title = { hunt: job.law ? `Bring down a ship of ${lower(party)}` : party === "Pirates" ? "Hunt down a pirate" : `Hunt down a ship of ${lower(party)}`, rescue: `A ship without power near ${at}`, deliver: `Take ${good} to ${to}`, smuggle: `Get ${good} into ${to}` }[job.kind];
  const says = {
    raid: `Pirates are on the road to ${at}. One of their ships waits near here.`, band: `${party} ${job.law ? "carry more than they can guard" : "rob the ships that come to"}${job.law ? "." : ` ${at}.`}`, robbed: `Pirates took its load and left it without power.`, storm: `The storm caught it on its way in.`, adrift: `Its engines stopped, and it is drifting.`,
    short: `${to} is running short. ${loads} are ready.`, loot: `They took it off somebody's ship. ${loads} are ready, and nobody asks where they are from.`, needs: `There isn't enough of it there. ${loads} are ready.`, ban: `It is banned there, and somebody wants ${loads}.`,
  }[job.why.what] || job.says || "";
  return { title: job.title || title, says: says.replace(/^./, (letter) => letter.toUpperCase()) };
};
/** What hangs on the board of a place: its own, and every bounty and rescue round the same star. */
export const jobsAt = (world, at, date) => {
  const places = placesNow(world, date), here = at === EARTH ? THE_EARTH : places.find(({ id }) => id === at); if (!here) return NONE;
  return jobsOf(world).filter((one) => one.state === "open" && one.goal.target !== YOU && one.until > date && (one.at === at || (!one.goal.key && places.some((place) => place.id === one.at && near(place, here) && lawful(place) === lawful(here)))));
};
export const jobsTaken = (world) => jobsOf(world).filter(({ state }) => state === "taken");
/** Where a job is flown: { world, place }, the world he goes to, and the place there it is about ("" for a ship out in the open). */
export const jobGoal = (world, job, date) => { if (!job.goal.to) return { world: vesselBy(world, job.goal.target)?.at || "", place: "" }; return { world: job.goal.to === EARTH ? EARTH : placesNow(world, date).find(({ id }) => id === job.goal.to)?.world || "", place: job.goal.to }; };
/** Those of his that are flown round the world his ship is at. */
export const jobsHere = (world, date) => { const now = fliesRound(world, date); return now ? jobsTaken(world).filter((one) => one.by === YOU && one.until > date && jobGoal(world, one, date).world === now) : NONE; };

// --- What he presses -------------------------------------------------------------------------------------------------------------------------------------------
const put = (world, id, change, more = () => ({})) => withAge(world, (age) => ({ jobs: list(age.jobs).map((one) => (one.id === id ? { ...one, ...change(one) } : one)), ...more(age) }));
/** `at`: where the ship stands. { world } or { world, problem }. */
export const withJobTaken = (world, id, { date, at }) => {
  const job = jobBy(world, id); if (job?.state !== "open" || job.until <= date) return { world, problem: "Somebody else has it now." };
  if (!flownShip(world)) return { world, problem: "You need a ship of your own first." };
  if (!shipWithHim(world, date)) return { world, problem: "Your ship isn't here." };
  if (!job.goal.key) return { world: put(world, id, () => ({ state: "taken", by: YOU })) };
  if (at !== job.at) return { world, problem: `The loads are at ${placeCalled(world, job.at, date)}.` };
  const loaded = withLoaded(world, { key: job.goal.key, many: job.goal.many, from: job.at, job: id }); return loaded.problem ? { world, problem: loaded.problem } : { world: put(loaded.world, id, () => ({ state: "taken", by: YOU })) };
};
const isOf = (id) => (row) => row.job === id;
// Whoever gave it thinks a little better of him, or worse: with the mood they have already.
const thought = (world, party, by, date) => { const [kind, id] = party.split(":"); if (!by || party === ROAD_PIRATES) return world; if (kind === "faction") return withCheered(world, id, by, date).world; return kind === "other" ? withMark(world, id, "job", by, date, 60) : world; };
const over = (world, player, job, date, part = 1) => {
  const money = Math.round(job.pays.money * part), { title } = jobSaid(world, job, date), paid = money ? withCreditsFor(world, player, { amount: money, text: `A job: ${title}`, date, taxable: !job.law }).world : world;
  const row = { on: date, what: "job", id: job.id, says: `You did a job: ${title}` };
  const done = thought(put(paid, job.id, () => ({ state: "done", until: date, marks: [JOB_KINDS[job.kind].mark, `for:${job.from}`] }), (age) => told(age, row)), job.from, ruleNumber(world, "j-likes"), date);
  // (Whose ship it was knows who brought it down. Loads that got past everybody are nobody's business.)
  const priced = job.law && job.kind === "hunt" ? withPriceSet(done, job.law, "raid", date) : { world: done }; return { world: priced.world, rows: [row, priced.row].filter(Boolean), money };
};
/** He hands the loads over where they were to go: paid for as many as are left. */
export const withJobGiven = (world, player, id, { date, at }) => {
  const job = jobBy(world, id); if (job?.state !== "taken" || !job.goal.key) return { world, problem: "There is nothing to hand over." };
  if (at !== job.goal.to) return { world, problem: `They go to ${placeCalled(world, job.goal.to, date)}.` };
  const { world: next, many } = withUnloaded(world, isOf(id)); if (!many) return { world, problem: "You have none of it left." };
  // (What the player's own people went short of goes into their store.)
  const place = placesNow(world, date).find((one) => one.id === at), stored = place?.party === YOU && LINES.some(({ key }) => key === job.goal.key) ? withMore(next, starAt(place.world), job.goal.key, many, date) : next;
  return over(stored, player, job, date, Math.min(1, many / job.goal.many));
};
/** Caught, or too late for them: it is over, and its loads are gone. */
export const withJobLost = (world, id, date) => { const job = jobBy(world, id); return job?.state === "taken" ? { world: put(withUnloaded(world, isOf(id)).world, id, () => ({ state: "failed", until: date })) } : { world, problem: "You haven't got that job." }; };
/** He gives it back. The loads he still has go back with it, and it hangs there again for those, and for the pay of those; with none left it is lost. */
export const withJobLeft = (world, id, date) => {
  const job = jobBy(world, id); if (job?.state !== "taken") return { world, problem: "You haven't got that job." };
  const { world: next, many } = withUnloaded(world, isOf(id)), left = !job.goal.key || many >= job.goal.many ? {} : { goal: { ...job.goal, many }, pays: { ...job.pays, money: Math.round((job.pays.money * many) / job.goal.many) } };
  return { world: put(next, id, (one) => (one.until > date && (!job.goal.key || many) ? { state: "open", by: "", ...left } : { state: "failed" })) };
};
/** A ship a job is about is another than it was: "flying" (it has power again), "wreck", "gone", "taken". */
export const withVesselNow = (world, id, state) => withAge(world, (age) => ({ vessels: list(age.vessels).map((one) => (one.id === id ? { ...one, state } : one)) }));

// Whether what a job is about has been done: by the ship's own row, or a battle in which it was brought down.
const isDone = (world, { goal }) => { const now = vesselBy(world, goal.target); if (goal.do === "save") return now?.state === "flying"; return goal.do === "down" && (["wreck", "gone", "taken"].includes(now?.state) || list(ageOf(world).battles).some(({ downed }) => list(downed).some((one) => one.vessel === goal.target))); };
/** Pays for every hunt and rescue that is done: as he lands, and on each day worked out. { world, rows, money } */
export const withJobsPaid = (world, player, date) => jobsTaken(world).filter((one) => one.by === YOU && isDone(world, one)).reduce((all, one) => { const { world: next, rows, money } = over(all.world, player, one, date); return { world: next, rows: [...all.rows, ...rows], money: all.money + money }; }, { world, rows: [], money: 0 });

/** The numbers of flying one, as the Rules & AI page has them now, for play.js. */
export const jobPlay = (world, job) => { const n = (id) => ruleNumber(world, id), loads = holdOf(world).filter(isOf(job.id)).reduce((sum, { many }) => sum + many, 0); return { deliver: { loads, seconds: n("j-time"), knock: n("j-knock") }, smuggle: { loads, caught: n("j-caught") }, rescue: { seconds: n("j-air"), knock: n("j-rock") / 100, across: n("j-across") } }[job.kind]; };
/** What came of flying it (Game/Space/fly/jobs): `ended` "done", "lost" (caught, or nobody left to save) or "again" (he can try it once more), and how many loads are left.
 *  { world, money } or { world, problem }. */
export const withJobFlown = (world, player, id, { ended, loads = Infinity }, date) => {
  const job = jobBy(world, id); if (job?.state !== "taken") return { world, problem: "You haven't got that job." };
  if (!job.goal.key) {
    if (ended === "again") return { world }; if (ended === "lost") return withJobLost(withVesselNow(world, job.goal.target, "wreck"), id, date);
    const { world: next, money } = withJobsPaid(withVesselNow(world, job.goal.target, job.goal.do === "save" ? "flying" : "gone"), player, date); return { world: next, money };
  }
  const has = holdOf(world).filter(isOf(id)).reduce((sum, { many }) => sum + many, 0), less = withUnloaded(world, isOf(id), Math.max(0, has - loads)).world;
  if (ended === "lost" || has - Math.max(0, has - loads) <= 0) { const lost = withJobLost(less, id, date).world; return { world: ended === "lost" && job.law ? withPriceSet(lost, job.law, "caught", date).world : lost }; }
  return ended === "done" ? withJobGiven(less, player, id, { date, at: job.goal.to }) : { world: less };
};

// --- The part (parts.js) -------------------------------------------------------------------------------------------------------------------------------------------
// A day too late: an offer is gone, and a job of his is too. Loads he never brought are his now, and whose they were is known.
const expired = (world, day) => {
  const late = jobsOf(world).filter((one) => !isOver(one) && one.until <= day); if (!late.length) return world;
  const his = late.filter(({ state }) => state === "taken"), gone = new Set(late.filter(({ state }) => state === "open").map(({ id }) => id)), ids = new Set(his.map(({ id }) => id));
  let next = withAge(world, (age) => ({
    jobs: list(age.jobs).filter(({ id }) => !gone.has(id)).map((one) => (ids.has(one.id) ? { ...one, state: "failed" } : one)), vessels: list(age.vessels).filter(({ id }) => !late.some(({ goal }) => goal.target === id && goal.target)),
    ...(age.pilot?.hold ? { pilot: { ...age.pilot, hold: age.pilot.hold.map((one) => (ids.has(one.job) ? { ...one, job: "", hot: his.find(({ id }) => id === one.job).from } : one)) } } : {}),
  }));
  for (const one of his) if (one.goal.key) next = thought(next, one.from, -ruleNumber(world, "j-keeps"), day);
  return next;
};
const tidy = (world) => { const done = jobsOf(world).filter(isOver); if (done.length <= OVER_KEPT) return world; const old = new Set(done.slice(0, done.length - OVER_KEPT).map(({ id }) => id)); return withAge(world, (age) => ({ jobs: age.jobs.filter(({ id }) => !old.has(id)), vessels: list(age.vessels).filter(({ id }) => !old.has(id.replace(/^ship:/, ""))) })); };

export const jobsPart = Object.freeze({
  key: "jobs",
  nextDay: (age, from) => {
    const ends = list(age.jobs).filter((one) => !isOver(one) && one.until > from).map(({ until }) => until), any = age.colonies.length || list(age.stations).length || Object.values(age.others || {}).some((one) => one?.holds?.length);
    return [...ends, any ? monthAfter(from) : ""].filter(Boolean).sort()[0] || "";
  },
  onDay: (world, day, { player }) => {
    const paid = withJobsPaid(world, player, day), next = expired(paid.world, day);
    return { world: tidy(day === first(day) && !jobsOf(next).some(({ on }) => on === day) ? offers(next, day) : next), happened: paid.rows };
  },
  moved: (was, now) => { const before = new Map(list(was.jobs).map((one) => [one.id, one.state])); return list(now.jobs).flatMap((one) => (one.state === "taken" && before.get(one.id) === "open" ? ["You took a job"] : one.state === "open" && before.get(one.id) === "taken" ? ["You gave a job back"] : before.get(one.id) === "taken" && one.state === "done" ? ["You did a job"] : before.get(one.id) === "taken" && one.state === "failed" ? ["You lost a job"] : [])).concat(priceMoved(was, now)); },
});
