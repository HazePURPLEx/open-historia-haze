/*! Open Historia — the pirates' ships: how strong they are, the alarm, and a battle with them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// pirates.js (near home) and farPirates.js (in a region of the galaxy) say when they come and where they live. Both of them ask here for the fighting, by their key in the record:
//
//   raid    a month before they strike a road that nobody guards he is asked: send a fleet, lead it himself, or leave it (choices.js "raid"). Whoever he sends is there in time, or isn't offered. Any battle
//           saves the load, won or lost; won, it is known where they live, too. Left alone it goes as it always did
//   base    his warships at their star fight for it the day after they come. Beaten, they stay and try
//           again once they are mended (turrets and guard drones stand there too, and are whole again each time). While he is there himself in his own ship, or on his way, they wait for him
//
//   age.<key>.meet   { star, by, sure }     the raid he was warned of: where, the day, and whether he sends somebody
//   age.<key>.hurt   { on, worth }          what they have lost of late: they are so much weaker till they have found others
//
// How strong they are, and everything else: rules/numbers.js SPACE_BATTLES. Nothing is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { KINDS } from "../battleKinds.js";
import { fleetAt, fleetNamed, fleetsOf, whereIs } from "./aloft.js";
import { alwaysAt, withDone } from "./always.js";
import { bandOf, bySum, forceOf, forceSaid, guardsOf, hisAt, starAt, withBattle, worthOf } from "./battles.js";
import { withOrder } from "./fleets.js";
import { withHisDays } from "./him.js";
import { takenFar } from "./farPirates.js";
import { YOU } from "./parties.js";
import { fliesRound, flownShip, withOwnTrip } from "./pilot.js";
import { haulOf, poundsSaid, taken } from "./pirates.js";
import { isArmed, warshipsAt } from "./raids.js";
import { withLairs } from "./lairs.js";
import { ageOf, told, withAge } from "./record.js";
import { coloniesOf } from "./standing.js";
import { starNamed, worldsRound } from "./stars.js";
import { choicesOf, withChoices } from "./waits.js";

export const BANDS = Object.freeze(["pirates", "farPirates"]);
const PARTY = "other:pirates", SUN = "sun", starSaid = (key) => (!key || key === SUN ? "the Sun" : starNamed(key)?.name || key);
const setBand = (world, key, change) => withAge(world, (age) => { const next = { ...age[key], ...change }; return { [key]: Object.fromEntries(Object.entries(next).filter(([, value]) => value !== null && value !== undefined)) }; });

// --- How strong they are ------------------------------------------------------------------------------------------------------------------------------------
/** What they are worth on a day, for a raid or at their base: more each year they are left alone, more after each base he has taken, less while they are hurt. */
export const strengthOf = (world, key, what, date) => {
  const now = ageOf(world)[key] || {}, years = now.since ? Math.max(0, diffGameDays(now.since, date)) / 365.25 : 0, n = (id) => ruleNumber(world, id);
  const all = n("b-raid") + n("b-year") * years + n("b-more") * (now.beaten || 0) + (key === "farPirates" ? n("b-far") : 0), hurt = now.hurt && diffGameDays(now.hurt.on, date) < n("b-hurt") * 30.4 ? now.hurt.worth : 0;
  return Math.max(4, Math.round(all * (what === "base" ? 1 + n("b-base") / 100 : 1) - hurt));
};
export const foeOf = (world, key, what, date) => {
  // (At their base its turrets and drones are some of that strength, not more of it.)
  const all = strengthOf(world, key, what, date), stand = what === "base" ? guardsOf(world) : {}, { ships, lead } = bandOf(what === "base" ? Math.max(strengthOf(world, key, "raid", date), all - worthOf({ ships: stand })) : all);
  return { party: PARTY, name: "Pirates", ships: { ...ships, ...stand }, lead, guns: 1, shield: 1 };
};
/** How a force of his stands beside them, in words. */
export const oddsSaid = (ours, theirs) => { const share = worthOf(ours) / Math.max(1, worthOf(theirs)); return share >= 2 ? "Far stronger than they are" : share >= 1.15 ? "Stronger than they are" : share >= 0.87 ? "About as strong as they are" : share >= 0.5 ? "Weaker than they are" : "Far weaker than they are"; };

// (No superweapon among them: a Rookery at their star ends it by itself, as it always did.)
const hisShipsAt = (world, star, date) => warshipsAt(world, star, date).filter(({ id }) => fleetNamed(world, id));

// --- The battles there are to fight ------------------------------------------------------------------------------------------------------------------------------
const placeAtStar = (world, star, date) => coloniesOf(world, date).find((one) => starAt(one.place) === star)?.place || worldsRound(star)[0]?.key || "";
// One of them, as withBattle takes it. `fleets`: his warships there; `beside`: he is there himself.
const fightAt = (world, key, what, { star, place, fleets, date, beside = false }) => {
  const now = ageOf(world)[key], ours = forceOf(world, fleets, date, { beside });
  return { what: what === "raid" ? "raid" : "war", id: `${key}:${what}`, key, kind: what, star, place, at: starSaid(star), by: what === "raid" ? now.meet.by : "", fleets: fleets.map(({ id }) => id), sides: [{ party: YOU, name: fleets.map(({ name }) => name).join(", "), mends: true, ...ours }, foeOf(world, key, what, date)] };
};
/** What he could fight on a day in the ship he flies, where he is: [fight]. */
export const fightsHere = (world, date) => {
  const place = flownShip(world) ? fliesRound(world, date) : ""; if (!place || place === "earth") return [];
  const star = starAt(place), all = []; if (star === SUN) return all;
  for (const key of BANDS) { const now = ageOf(world)[key]; if (!now) continue; const has = (what) => all.push(fightAt(world, key, what, { star, place, date, beside: true, fleets: hisShipsAt(world, star, date) })); if (now.meet?.star === star && now.meet.by > date) has("raid"); if (now.base === star && now.warned && now.found) has("base"); }
  return all;
};

/** Whether some warships of his would take their base with no hand of his in it, as far as anybody can say. */
export const couldTake = (world, key, fleets, date) => worthOf(forceOf(world, fleets, date)) >= worthOf(foeOf(world, key, "base", date)) * 1.15;

// --- What comes of one --------------------------------------------------------------------------------------------------------------------------------------------
const who = (names, flew) => { const all = [...(flew ? ["You"] : []), ...names]; return all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0] || "You"; };
// What his fleets brought home beside it (loot.js withShare), as the end of a line.
const shareSaid = (share) => { if (!share) return ""; const all = [...(share.money ? [`${poundsSaid(share.money)} of their goods`] : []), ...share.gear.map((one) => `a ${one.toLowerCase()}`)]; return `. They brought home ${all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0]}`; };
/**
 * A battle with them that has ended: { world, row, battle, wakes, won }. (What taking their base brings is pirates.js's and farPirates.js's.)
 * `ship`: the id of the ship he flew himself, "" where he wasn't there.
 */
export const withFought = (world, player, { fight, result, ship = "" }, date) => {
  const { key, kind } = fight, done = withBattle(world, player, { fight, result, ship }, date), won = result.won === YOU, names = fleetsOf(world).filter(({ id }) => fight.fleets.includes(id)).map(({ name }) => name), by = who(names, Boolean(ship)), worth = Object.entries(result.sides[1].downed).reduce((sum, [one, many]) => sum + (KINDS[one].post ? 0 : many * KINDS[one].worth), 0);
  if (won && kind === "base") {
    // (What was in their stores is paid by whoever ends them; the battle's own row keeps it beside what was left of the ships, so that both can be told as one sum.)
    const stores = haulOf(ageOf(world)[key].took), battle = stores ? { ...done.row, stores } : done.row, noted = stores ? withAge(done.world, ({ battles }) => ({ battles: battles.map((one) => (one.id === battle.id ? battle : one)) })) : done.world;
    const end = (key === "pirates" ? taken : takenFar)(noted, player, date, { by, fleet: fight.fleets[0] || "", more: shareSaid(done.row.share) }); return { ...end, battle, wakes: done.wakes, won };
  }
  const now = ageOf(world)[key], fresh = now.hurt && diffGameDays(now.hurt.on, date) < ruleNumber(world, "b-hurt") * 30.4 ? now.hurt.worth : 0, finds = won && !now.found, out = kind === "raid";
  const says = won ? `${by} beat the pirates at ${fight.at}, and the load is safe${finds ? `. It is known now where they live: at ${starSaid(now.base)}` : ""}` : out ? `${by} lost to the pirates at ${fight.at}. The load got away while they fought` : `${by} lost to the pirates at their base, at ${fight.at}${fight.fleets.length ? ". They try again once their ships are mended" : ""}`;
  const next = setBand(done.world, key, { ...(worth ? { hurt: { on: date, worth: fresh + worth } } : {}), ...(out ? { meet: null, ...(key === "pirates" ? { next: null, got: null } : {}) } : {}), ...(finds ? { found: date } : {}), ...(won ? { turned: null } : {}) });
  const row = { on: date, what: "battle", id: done.row.id, place: fight.place, says: `${says}${shareSaid(done.row.share)}` }; return { world: withLairs(withAge(next, (age) => told(age, row)), date), row, battle: done.row, wakes: done.wakes, won };
};
/** His warships at their star, or where he sent them against a raid, on a day nobody waits for: the same with no hand of his in it, or null where there is no battle. */
export const foughtBySum = (world, player, key, kind, day) => {
  const now = ageOf(world)[key], star = kind === "base" ? now?.base : now?.meet?.star; if (!star || (kind === "raid" && !now.meet.sure) || (kind === "base" && hisAt(world, star, day))) return null;
  const fleets = hisShipsAt(world, star, day); if (!fleets.length) return null;
  const fight = fightAt(world, key, kind, { star, place: whereIs(fleets[0], day).from, fleets, date: day }); return withFought(world, player, { fight, result: bySum(world, fight.sides, `${fight.id} ${day} ${fleets.map(({ id }) => id)}`) }, day);
};

// --- The alarm --------------------------------------------------------------------------------------------------------------------------------------------------
// (One that fights or guards a country, or stands over one, has its work; so has one that trades.)
const isFree = ({ ships, order }) => isArmed(ships) && (!order || ["go", "home"].includes(order.do));
/** Who could be at a star by a day: { place, fleets: [{ id, name, ships, due }], him: { due, here } | null }, the soonest first. `by` "": whenever. */
export const whoCouldGo = (world, player, star, by, date) => {
  const place = placeAtStar(world, star, date), intime = (due) => !by || due < by; if (!place) return { place, fleets: [], him: null };
  const fleets = fleetsOf(world).filter(isFree).flatMap((fleet) => {
    const now = whereIs(fleet, date); if (now.state !== "flying" && starAt(now.from) === star) return [{ id: fleet.id, name: fleet.name, ships: fleet.ships, due: date, here: true }];
    const tried = withOrder(world, player, fleet.id, { do: "go", to: place }, { date }), then = tried.problem ? null : fleetAt(tried.world, fleet.id, date), due = then && (then.state === "port" ? date : then.due); return due && intime(due) ? [{ id: fleet.id, name: fleet.name, ships: fleet.ships, due }] : [];
  }).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  const here = flownShip(world) ? fliesRound(world, date) : "", his = !here ? null : starAt(here) === star && here !== "earth" ? { due: date, here: true } : ((went) => (went.problem ? null : { due: went.due, here: false }))(withOwnTrip(world, place, { date }));
  return { place, fleets, him: his && intime(his.due) ? his : null };
};
/** Some fleets sent to a star, and he with them where `lead`: on the way they keep together. { world } or { world, problem }. */
export const withSent = (world, player, { star, by = "", fleets = [], lead = false }, when) => {
  const { date } = when, could = whoCouldGo(world, player, star, by, date); let next = world, last = date;
  if (!fleets.length && !lead) return { world, problem: "Choose who goes." };
  for (const id of fleets) { const one = could.fleets.find((each) => each.id === id); if (!one) return { world, problem: "They can't be there in time any more." }; if (one.here) continue; if (one.due > last) last = one.due; const went = withOrder(next, player, id, { do: "go", to: could.place }, when); if (went.problem) return { world, problem: went.problem }; next = went.world; }
  if (!lead) return { world: next }; if (!could.him) return { world, problem: "You can't be there in time any more." }; if (could.him.here) return { world: next };
  const went = withOwnTrip(next, could.place, when); if (went.problem) return { world, problem: went.problem }; if (went.due >= last) return { world: went.world };
  return { world: withHisDays(withAge(went.world, ({ him: { there: _there, ...him } }) => ({ him: { ...him, due: last } })), date) };
};
// They will strike at a star on a day a month from now, and nobody of his is there: he is asked, or it is done as he always answers. Nothing where nobody could be there in time. { world, row }.
export const withAlarm = (world, player, key, { star, by, where }, day) => {
  if (!ruleHolds(world, "b-alarm")) return { world };
  const could = whoCouldGo(world, player, star, by, day); if (!could.fleets.length && !could.him) return { world };
  const foe = foeOf(world, key, "raid", day), warned = setBand(world, key, { meet: { star, by } }), always = alwaysAt(world, "raid"); if (always === "leave") return { world: withDone(warned, "raid", day) };
  if (always === "send" && could.fleets.length) {
    // (The first that is strong enough for it by itself, or the strongest there is.)
    const worth = ({ ships }) => worthOf(forceOf(world, [{ ships }], day)), pick = could.fleets.find((one) => worth(one) >= worthOf(foe) * 1.15) || [...could.fleets].sort((a, b) => worth(b) - worth(a))[0], sent = withSent(warned, player, { star, by, fleets: [pick.id] }, { date: day });
    if (!sent.problem) return { world: withDone(setBand(sent.world, key, { meet: { star, by, sure: true } }), "raid", day) };
  }
  const row = { on: day, what: "battle", id: `${key}:${by}`, says: `Pirates are making for ${where}: ${forceSaid(foe.ships)}` };
  return { world: withAge(withChoices(warned, ({ open }) => ({ open: [...open, { id: `raid:${key}:${by}`, kind: "raid", on: day, about: star, name: starSaid(star), band: key, by, where, says: `Pirates are making for ${where}`, stops: true }] })), (age) => told(age, row)), row };
};
/** His answer to it: "leave", or "send:<fleet>,<fleet>", or "lead:<fleet>…" where he goes himself. { world } or { world, problem }. */
export const withRaidAnswer = (world, player, one, answer, when) => {
  const [how, ids = ""] = String(answer).split(":"), now = ageOf(world)[one.band]; if (!now?.meet) return { world, problem: "That is over already." };
  if (how === "leave") return { world: setBand(world, one.band, { meet: null }) };
  const sent = withSent(world, player, { star: one.about, by: one.by, fleets: ids.split(",").filter(Boolean), lead: how === "lead" }, when); return sent.problem ? sent : { world: setBand(sent.world, one.band, { meet: { ...now.meet, sure: true } }) };
};
export const raidWaits = (world) => choicesOf(world).open.find(({ kind }) => kind === "raid") || null;
/** Pirates at a star from today, and everybody knows of it: a press of Dev mode's (devTools.js). */
export const withPiratesAt = (world, star, date) => (star && star !== SUN && worldsRound(star).length ? { world: withLairs(withAge(world, () => ({ pirates: { since: addGameDays(date, -365), base: star, warned: date, found: date } })), date) } : { world, problem: "Choose a star other than the Sun." });
