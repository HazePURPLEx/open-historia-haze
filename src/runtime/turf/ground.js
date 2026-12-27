/*! Open Historia — who holds which streets, and how he takes them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he holds is his Warlord's Ledger's turf, as before (character.js `turf`): a piece with an `area` is a whole area of a city, and the
// map shows it. All the rest is the gangs' as areas.js has it. Only what he has changed is kept:
//   world.gangs   { stands: { <gang>: { how: "allied" | "his", since } }, fights: [{ id, gang, area, begun, due }] }   (`area` "": all of it)
//
// There is no luck in it, and nothing he can't do. An area is bought (a year of what it brings) or fought for, and a fight is always won: it
// takes twice their men there divided by his, in days, one fight after another. His men are himself, who counts as five, those of the
// areas he holds, and those of the gangs that stand with him. Pure.
import { addGameDays, compareGameDates, isCanonicalGameDate } from "../gameDates.js";
import { normalizeCharacter, purseOf, withMoneyOut, wornIdentity } from "../character.js";
import { normalizeRival, normalizeTurf, withStage } from "../warlordsLedgerRecords.js";
import { movePersonStat } from "../person.js";
import { bornFromAge } from "../ages.js";
import { findPerson, normalizeCircle, withPerson, withStage as withMet } from "../circle.js";
import { areaById, areaNamed, CITIES, gangById, gangNamed } from "./areas.js";
import { boroughPrice } from "../moneyDoors.js";
import { hasYourStats, statsAtWork } from "../yourStats.js";

export const HIMSELF = 5, YEARS_TAKE = 12;
const fold = (value) => String(value ?? "").trim().toLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);
const later = (a, b) => (compareGameDates(a, b) >= 0 ? a : b);

export const gangsOf = (world) => {
  const raw = world?.gangs && typeof world.gangs === "object" ? world.gangs : {};
  const stands = Object.fromEntries(Object.entries(raw.stands || {}).filter(([id, one]) => gangById(id) && ["allied", "his"].includes(one?.how)).map(([id, one]) => [id, { how: one.how, since: String(one.since || "") }]));
  const fights = list(raw.fights).filter((one) => one && gangById(one.gang) && (!one.area || areaById(one.area)) && isCanonicalGameDate(one.due));
  // (What he runs on his streets is trade.js's, kept beside them.)
  return { ...raw, stands, fights };
};
export const withGangs = (world, next) => ({ ...world, gangs: { ...gangsOf(world), ...next } });

// The area a piece of his turf is, or null: a club or a corner is a place in one, not the whole of it.
export const areaOf = (piece) => areaById(piece?.area) || areaNamed(piece?.name);
const hisPieces = (world) => new Map(list(world?.character?.turf).map((piece) => [areaOf(piece)?.id, piece]).filter(([id]) => id));

// Every area of a city, as it stands: { ...area, his, gang (whose it is where it isn't his, or null), piece }.
export const cityGround = (world, city) => {
  const pieces = hisPieces(world), { stands } = gangsOf(world);
  return city.areas.map((area) => {
    const piece = pieces.get(area.id) || null, his = Boolean(piece) && piece.status !== "lost";
    // (Lost to a gang that is named, it is theirs; else whoever had it, if they are still there.)
    const holder = his ? null : (piece && gangNamed(piece.contestedBy)) || gangById(area.gang);
    return { ...area, piece, his, contested: his && piece.status === "contested", gang: holder && stands[holder.id]?.how !== "his" ? holder : null, pays: his ? piece.pays : area.pays };
  });
};
const everyArea = (world) => CITIES.flatMap((city) => cityGround(world, city));

// The men of his streets and of the gangs that stand with him; how many he counts for himself; and what they all come to in a fight. In a game
// with the new bars that goes by his Fitness and by how he leads them, and the Warlord's Mirror sends her own once she is his (yourStats.js).
export const menWithHim = (world, ground = everyArea(world)) => {
  const { stands } = gangsOf(world);
  return ground.reduce((sum, one) => sum + (one.his || stands[one.gang?.id]?.how === "allied" ? one.men : 0), 0);
};
export const himself = (world) => statsAtWork(world).men ?? HIMSELF;
// (`date`: for the week after a night of his as the Warlord, lust.js.)
export const hisMen = (world, ground = everyArea(world), date = "") => { const { soldiers, herMen } = statsAtWork(world, { date }); return Math.round((himself(world) + herMen + menWithHim(world, ground) * soldiers) * 10) / 10; };
export const fightDays = (theirs, his) => Math.max(1, Math.ceil((2 * theirs) / his));
// What streets that bring `pays` a month cost him: less, the better his Street name.
export const costOf = (world, pays) => Math.round(pays * YEARS_TAKE * statsAtWork(world).prices);
// What some areas cost, each less where a woman of his in crime is (moneyDoors.js).
export const priceOf = (world, areas) => costOf(world, areas.reduce((sum, one) => sum + one.pays * boroughPrice(world, one.id), 0));

// The gangs of a city: { ...gang, how ("" their own, "allied" or "his"), areas, men, price (for the whole of it), atWar }.
export const cityGangs = (world, city) => {
  const ground = cityGround(world, city), { stands, fights } = gangsOf(world), rivals = list(world?.character?.rivals);
  return city.gangs.map((gang) => {
    const areas = ground.filter((one) => one.gang?.id === gang.id);
    return { ...gang, how: stands[gang.id]?.how || "", areas, men: areas.reduce((sum, one) => sum + one.men, 0), price: priceOf(world, areas),
      atWar: fights.some((one) => one.gang === gang.id) || rivals.some((one) => fold(one.name) === fold(gang.name) && one.status === "at war") };
  });
};
const targetOf = (world, gangId, areaId) => {
  const ground = everyArea(world), areas = ground.filter((one) => (areaId ? one.id === areaId && !one.his : one.gang?.id === gangId));
  return { ground, areas, men: areas.reduce((sum, one) => sum + one.men, 0), price: priceOf(world, areas) };
};

// --- What he does ----------------------------------------------------------------------------------------------------------
const withRival = (world, gang, status, { date, why, add = false }) => {
  const c = normalizeCharacter(world.character), found = c.rivals.find((one) => fold(one.name) === fold(gang.name));
  if (!found && !add) return world;
  const fresh = found || { ...normalizeRival({ name: gang.name, who: `${gang.boss}'s gang in ${gang.city.name}`, status }), stages: [] };
  const next = withStage("rival", fresh, status, { date, why });
  return { ...world, character: normalizeCharacter({ ...c, rivals: found ? c.rivals.map((one) => (one === found ? next : one)) : [...c.rivals, next] }) };
};
// A gang's boss among the people he knows of, from the day he has to do with the gang: never one he has a card of already.
// `met`: the boss joined him or works for him now, so he knows them, and can text them.
const withBoss = (world, gang, date, { role = `runs ${gang.name}, a London gang`, met = false } = {}) => {
  const circle = normalizeCircle(world.circle), has = findPerson(circle, gang.boss), known = (card) => (met && ["", "talking", undefined].includes(card.stage) ? withMet(card, "met", date) : card);
  return { ...world, circle: withPerson(circle, known(has ? { ...has, role } : { name: gang.boss, group: "people", role, born: bornFromAge(gang.age, date) })) };
};
// Each borough that becomes his raises his Underworld standing, where the game keeps that number (HazePURPLEx, 2026-12-25: "Yes to all"). One
// lost takes nothing off. `before`: the world as it was. (With the new bars that is growing.js's to count, for Street name and his Warlord both.)
export const STANDING = 3;
export const withStanding = (before, world) => {
  if (hasYourStats(world)) return world;
  const was = new Set(everyArea(before).filter((one) => one.his).map((one) => one.id)), won = everyArea(world).filter((one) => one.his && !was.has(one.id)).length;
  return won ? movePersonStat(world, "underworld", won * STANDING).world : world;
};
// The areas his, from that day. Taken or bought while he is one of his identities, that man runs them, and what they pay is his (warlordsLedger.js
// turfPaymentsFor): "yes", HazePURPLEx, 2026-12-25.
export const withAreas = (world, ids, { date, why = "" }) => {
  const c = normalizeCharacter(world.character), runBy = wornIdentity(c)?.name || "";
  let turf = c.turf;
  for (const id of ids) {
    const area = areaById(id), had = turf.find((one) => areaOf(one)?.id === id);
    const piece = withStage("turf", had ? { ...had, area: id, contestedBy: "", ...(had.status === "lost" ? { runBy } : {}) } : { ...normalizeTurf({ name: area.name, kind: "streets", where: areaById(id).city.name, area: id, pays: area.pays, per: "month", runBy }), stages: [] }, "held", { date, why });
    turf = had ? turf.map((one) => (one === had ? piece : one)) : [...turf, piece];
  }
  return withStanding(world, { ...world, character: normalizeCharacter({ ...c, turf }) });
};
const beaten = (world, gang, { date, why }) => {
  const left = everyArea(world).some((one) => one.gang?.id === gang.id);
  return left ? world : withRival(world, gang, "broken", { date, why });
};

// Paid out of his cash first and then his bank, or not at all. { world, problem }
export const payFor = (world, player, { amount, text, date }) => {
  const { name: from, cash, bank } = purseOf(world, player);
  if (cash + (bank === null ? 0 : Number(bank)) < amount) return { world, problem: "You don't have that much." };
  const first = withMoneyOut(world, player, { amount: Math.min(cash, amount), text, date, from, cash: true });
  const rest = withMoneyOut(first.world, player, { amount: amount - first.paid, text, date, from });
  return first.paid + rest.paid < amount ? { world, problem: "Your bank couldn't pay for it." } : { world: rest.world, problem: "" };
};
// Bought: an area, or with `area` "" all a gang has, its men and its boss with it. Out of his cash first and then his bank. { world, problem }
export const buyGround = (world, player, { gang: gangId = "", area = "", date }) => {
  const { areas, price } = targetOf(world, gangId, area);
  if (!areas.length) return { world, problem: "There is nothing of theirs left to buy." };
  const gang = areas[0].gang, text = area ? `Bought ${areas[0].name}${gang ? ` from ${gang.name}` : ""}` : `Bought out ${gang.name}`;
  const paid = payFor(world, player, { amount: price, text, date });
  if (paid.problem) return paid;
  let next = withAreas(paid.world, areas.map((one) => one.id), { date, why: gang ? `Bought from ${gang.name}` : "Bought" });
  if (!area) next = withGangs(next, { stands: { ...gangsOf(next).stands, [gang.id]: { how: "his", since: date } } });
  if (gang && !everyArea(next).some((one) => one.gang?.id === gang.id)) next = withRival(next, gang, "ended", { date, why: "Bought out" });
  if (gang) next = withBoss(next, gang, date, area ? {} : { role: `runs ${gang.name} for him`, met: true });
  return { world: settled(next), problem: "" };
};
// How long a fight would take, and the day it would be won: after the one before it.
export const fightPlan = (world, { gang = "", area = "", date }) => { const { ground, men } = targetOf(world, gang, area); return fightOf(world, men, date, ground); };
// The same against any number of men. (A fight for a supplier's business, suppliers.js, stands in the same queue.)
export const fightOf = (world, men, date, ground = everyArea(world)) => {
  const { fights, suppliers } = gangsOf(world), days = statsAtWork(world).quickFight ? 1 : fightDays(men, hisMen(world, ground, date));
  const begun = [...fights, ...list(suppliers).map((one) => one?.fight)].reduce((day, one) => (isCanonicalGameDate(one?.due) ? later(one.due, day) : day), date);
  return { men, days, begun, due: addGameDays(begun, days) };
};
export const startFight = (world, { id, gang: gangId = "", area = "", date }) => {
  const { areas } = targetOf(world, gangId, area), gang = areas[0]?.gang, { fights, stands } = gangsOf(world);
  if (!areas.length) return { world, problem: "There is nobody left to fight there." };
  if (fights.some((one) => one.area === area && (area || one.gang === gangId))) return { world, problem: "" };
  // (Streets nobody holds are his by walking in.)
  if (!gang) return { world: withAreas(world, [area], { date, why: "Nobody else held it" }), problem: "" };
  const { begun, due } = fightPlan(world, { gang: gang.id, area, date }), { [gang.id]: _was, ...others } = stands;
  const next = withGangs(world, { stands: others, fights: [...fights, { id, gang: gang.id, area, begun, due }] });
  return { world: withRival(withBoss(next, gang, date), gang, "at war", { date, why: area ? `He moved on ${areas[0].name}` : "He went after all of it", add: true }), problem: "" };
};
export const callOff = (world, id) => ({ world: withGangs(world, { fights: gangsOf(world).fights.filter((one) => one.id !== id) }), problem: "" });
// They stand with him: they keep their streets, and their men count as his in a fight.
export const joinWith = (world, gangId, date) => {
  const { stands, fights } = gangsOf(world), gang = gangById(gangId);
  if (!gang) return { world, problem: "" };
  return { world: withRival(withGangs(withBoss(world, gang, date, { met: true }), { stands: { ...stands, [gangId]: { how: "allied", since: date } }, fights: fights.filter((one) => one.gang !== gangId) }), gang, "ended", { date, why: "They stand together" }), problem: "" };
};
export const partWays = (world, gangId) => { const { [gangId]: _was, ...stands } = gangsOf(world).stands; return { world: withGangs(world, { stands }), problem: "" }; };

// A fight for what is his by now is over.
const settled = (world) => {
  const { fights } = gangsOf(world), left = fights.filter((one) => targetOf(world, one.gang, one.area).areas.length);
  return left.length === fights.length ? world : withGangs(world, { fights: left });
};
// A borough's own record of how it became his, where that was a fight.
const BY_FIGHT = " in a fight";
export const foughtFor = (why) => String(why || "").endsWith(BY_FIGHT);
// The fights won by `date`: each area his from the day it was won. { world, notes }
export const settleFights = (world, date) => {
  if (!world?.gangs || !isCanonicalGameDate(date)) return { world, notes: [] };
  const notes = [];
  let next = settled(world);
  for (;;) {
    const fight = gangsOf(next).fights.filter((one) => compareGameDates(one.due, date) <= 0).sort((a, b) => compareGameDates(a.due, b.due))[0];
    if (!fight) return { world: next, notes };
    const gang = gangById(fight.gang), { areas } = targetOf(next, fight.gang, fight.area);
    next = callOff(next, fight.id).world;
    if (!areas.length) continue;
    const why = `Taken from ${gang.name}${BY_FIGHT}`;
    next = withAreas(next, areas.map((one) => one.id), { date: fight.due, why });
    next = beaten(next, gang, { date: fight.due, why: "He has all their streets" });
    notes.push(`${areas.map((one) => one.name).join(", ")} taken from ${gang.name}`);
  }
};
