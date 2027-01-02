/*! Open Historia — he himself in space: where he goes, who comes with him, and the way home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He can go anywhere a ship of his goes, and stay as long as he likes. What the rest of his life reads is his days (schedule.js `there`), written here as
// he sets off: so his texts, calls, dates, scenes and the story know the place in the line they have already, and his plans go on where he is.
//
//   age.him    { at, with: [ids], since, from, left, due, back: { left, due } | null, lives } | null
//     at         where he is, or is going: a colony's or a base's id, a key of places.js, or "flagship"
//     from       where he set off from ("" the Earth), on `left`; there on `due`
//     back       when he comes home; null till he says       lives   he lives there: his nights are there too
//     by, on     sent to another world on its way round the Sun: where it was then, [x, y] in AU, and the day (withHisCourse)
//     off        out between the worlds on a way he steers himself: { on, part, at: [x, y, z], had }, how far from where he is bound for his ship was on that day, `part` of it gone, and how much of the way (0 to 1) was behind it (Game/Space/fly/system), or nothing
//     flown      he is there, or on his way, at the controls of his own ship: he has reached that world, and stands on it only once he gets out (withStood)
//   age.been   { <place>: the first day he was there }, for good (the first steps are worth something; and the Vault asks it)
//   age.stood  { <place>: the first day he stood on its ground }: he went there himself, or got out of his ship
//
// Whoever comes is somebody he knows and is grown up (people.js). Nothing on the way goes wrong. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { devModeOn } from "../../devMode.js";
import { normalizeSchedule } from "../../schedule.js";
import { baseOn, clean, normalizeSpace } from "../atWork.js";
import { groundName, placeAt, PLACES, placeSaid } from "../places.js";
import { firstSteps } from "../program.js";
import { fleetAt, fleetsOf, howMany } from "./aloft.js";
import { canRun, personOf, whoHeKnows } from "./people.js";
import { baseBy, flagshipOf, worldOf } from "./whereHe.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { roadOn, whereSaid } from "./roads.js";
import { letsIn } from "./stations.js";
import { NOVA } from "./novaWorld.js";
import { lissGreet } from "./meetings.js";
import { comersGreet } from "./comes.js";
import { withSeen } from "./starMap.js";
import { starOf } from "./stars.js";
import { vaultSince } from "./vault.js";
import { youngGreet } from "./young.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { isFull, spacePower } from "../../powerSpace.js";
import { cantLeave } from "./held.js";
import { homeOf } from "./homes.js";
import { othersOf, withMark } from "./others.js";
import { shipWithHim, withShipAlong } from "./shipStays.js";

const list = (value) => (Array.isArray(value) ? value : []);
const later = (a, b) => (a > b ? a : b);

// --- Where things are ------------------------------------------------------------------------------------------------------------------------------
// (The far planets have no ground: what is his there stands on a moon of theirs.)
const groundSaid = (world, place) => (placeAt(place) ? groundName(place) : whereSaid(world, place));
// In words: "Ares, on Mars", "Jezero Crater, on Mars", "the flagship, over the Earth".
export const spotSaid = (world, key, date) => {
  if (key === "flagship") { const at = worldOf(world, key, date); return `the flagship, ${at === "earth" ? "over" : "at"} ${whereSaid(world, at)}`; }
  const station = ageOf(world).stations.find((one) => one.id === key); if (station) return `${station.name}, ${station.place === "earth" ? "in orbit" : `in orbit round ${placeSaid(station.place)}`}`;
  const own = ageOf(world).colonies.find((one) => one.id === key || one.base === key) || baseBy(world, key), place = own?.place || key;
  // (A city he hasn't named has its world's name, which is said once.)
  if (own) return place === "orbit" ? `${own.name}, in orbit` : own.name === groundSaid(world, place) ? own.name : `${own.name}, on ${groundSaid(world, place)}`;
  if (place === "venus") return "a ship high over Venus";
  return PLACES[place] && groundName(place) === placeSaid(place) ? `${PLACES[place].lands}, on ${placeSaid(place)}` : groundSaid(world, place);
};
// Where he could stand on a world, his own first: [{ key, name }]. On any of them there is the ground itself.
export const spotsOn = (world, place, date) => {
  const { colonies } = ageOf(world), own = colonies.filter((one) => one.place === place && one.since <= date), bases = normalizeSpace(world?.hisSpace).bases.filter((one) => one.place === place && !one.colony && baseOn(one, date));
  const his = [...own, ...bases].map((one) => ({ key: one.id, name: clean(one.name) })), ground = PLACES[place]?.lands || placeSaid(place);
  // (Stations last, whoever owns them, where he is let in: he comes to the ground of a world first.)
  const up = ageOf(world).stations.filter((one) => one.place === (place === "orbit" ? "earth" : place) && one.since <= date && letsIn(world, one.id, date).in).map((one) => ({ key: one.id, name: clean(one.name) }));
  return [...his, ...(placeAt(place) && place !== "orbit" && !his.some(({ name }) => name === ground) ? [{ key: place, name: ground }] : []), ...up];
};

// --- He himself, on a day ----------------------------------------------------------------------------------------------------------------------------
const namesOf = (world, ids) => list(ids).map((id) => personOf(world, id)).filter((one) => one && one.status !== "dead").map(({ id, name }) => ({ id, name }));
// { state, at, where, to, left, due, back, with, lives } or null, where he is on the Earth.
//   state   "waiting" (for the day it leaves) | "going" | "there" | "coming"
export const himOn = (world, date) => {
  const { him } = ageOf(world);
  if (!him || (him.back && him.back.due <= date)) return null;
  const state = date < him.left ? "waiting" : date < him.due ? "going" : him.back && him.back.left <= date ? "coming" : "there";
  return { ...him, state, where: spotSaid(world, state === "waiting" && him.from ? him.from : him.at, date), to: spotSaid(world, him.at, date), with: namesOf(world, him.with), back: him.back || null };
};
// (Free to go, too: nobody somebody else holds.)
const canCome = (world, person, date) => canRun(world, person, date) && person.status !== "captured";
export const whoCanCome = (world, date) => whoHeKnows(world, date).filter(({ id }) => canCome(world, personOf(world, id), date));

// His days as they come out of it, from a day on: [{ date, until, where, with, lives }] (schedule.js).
const daysOf = (world, date) => {
  const { him } = ageOf(world);
  if (!him) return [];
  const names = namesOf(world, him.with).map((one) => one.name), row = (from, end, where, lives = false) => (from && (!end || end > from) ? [{ date: from, until: end ? addGameDays(end, -1) : "", where, with: names, ...(lives ? { lives: true } : {}) }] : []);
  const on = later(him.due, date), end = him.back?.left || "", ship = him.at === "flagship" ? flagshipOf(world)?.leg : null, lives = Boolean(him.lives);
  // (Aboard the flagship he is wherever it is, day by day.)
  const flies = ship && ship.due > on, there = !flies ? row(on, end, spotSaid(world, him.at, on), lives)
    : [...row(on, later(ship.left, on), spotSaid(world, "flagship", on), lives), ...row(later(ship.left, on), end && end < ship.due ? end : ship.due, `the flagship, on the way to ${whereSaid(world, ship.to)}`, lives), ...row(ship.due, end, spotSaid(world, "flagship", ship.due), lives)];
  return [
    ...(him.from && date < him.left ? row(date, him.left, spotSaid(world, him.from, date)) : []),
    ...(date < him.due ? row(later(him.left, date), him.due, `the ship to ${him.at === "flagship" ? "the flagship" : whereSaid(world, worldOf(world, him.at, him.due))}`) : []),
    ...there.filter(() => !end || end > on),
    ...(him.back ? row(later(him.back.left, date), him.back.due, "the ship home") : []),
  ];
};
// The world with his days as they now come out, from a day on. Those gone by stay as they were: a skip still has to read them.
export const withHisDays = (world, date) => {
  const had = list(world?.schedule?.there), before = had.filter((one) => one.date < date).map((one) => (!one.until || one.until >= date ? { ...one, until: addGameDays(date, -1) } : one)), there = [...before, ...daysOf(world, date)];
  if (!had.length && !there.length) return world;
  const { there: _there, ...schedule } = world.schedule ? normalizeSchedule(world.schedule) : normalizeSchedule({});
  return { ...world, schedule: { ...schedule, ...(there.length ? { there } : {}) } };
};

// The same where the flagship he is aboard has a new order (fleets.js withOrder).
export const withHimAboard = (world, date) => (ageOf(world).him?.at === "flagship" ? withHisDays(world, date) : world);

// --- The way ------------------------------------------------------------------------------------------------------------------------------------------
// (One he flies himself does as well: pilot.js.)
// (His own ship keeps to no lane; one of his fleets does.)
const shipHis = (world, date) => Boolean(ageOf(world).pilot) && shipWithHim(world, date);
export const hasShip = (world, date) => shipHis(world, date) || fleetsOf(world).some((one) => howMany(one.ships) > 0);
// How he would get to a place from where he is, on a ship of his own, for nothing: { leaves, arrives, engine } or { problem }.
export const wayFor = (world, key, date) => {
  const now = himOn(world, date), to = worldOf(world, key, date);
  if (!to) return { problem: "That is not there any more." };
  if (to === NOVA && !vaultSince(world, date)) return { problem: "Choose where." };
  const held = cantLeave(world, date); if (held) return { problem: held };
  if (!hasShip(world, date) && !devModeOn(world)) return ageOf(world).pilot ? { problem: "Your ship isn't here." } : { problem: "You need a ship of your own first. Any will do.", ship: true };
  if (now && !["there", "waiting"].includes(now.state)) return { problem: "You are on your way. Wait until you are there, or turn round." };
  const from = startOf(world, now, date);
  if (from === to) return { leaves: date, arrives: date, engine: "" };
  return roadOn(world, from, to, date, { free: shipHis(world, date) }) || { problem: "No ship of yours can reach it yet." };
};
const startOf = (world, now, date) => (!now || (now.state === "waiting" && !now.from) ? "earth" : worldOf(world, now.state === "waiting" ? now.from : now.at, date));
// The way home from a place, for whoever is ready on a day: whatever he has takes him.
const homeFrom = (world, place, date) => (place === "earth" ? { left: date, due: date } : ((road) => (road ? { left: road.leaves, due: road.arrives } : { left: date, due: date }))(roadOn(world, place, "earth", date, { free: shipHis(world, date) })));

// --- Pressing a button ----------------------------------------------------------------------------------------------------------------------------------
// He goes. `stay`: a number of days there, "open" (till he says) or "lives". { world, him } or { world, problem }.
export const withHim = (world, { to = "", along = [], stay = "open", flown = false } = {}, when) => {
  const { date } = when, ids = [...new Set(list(along))];
  if (!ids.every((id) => canCome(world, personOf(world, id), date))) return { world, problem: "Not everybody you chose can come." };
  const way = wayFor(world, to, date), was = ageOf(world).him, here = himOn(world, date);
  if (way.problem) return { world, problem: way.problem };
  const { leaves: left, arrives: due } = way, from = here ? (here.state === "waiting" ? was.from || "" : was.at) : "", back = backAfter(world, to, due, stay);
  const him = { at: to, since: date, left, due, ...(from ? { from } : {}), ...(ids.length ? { with: ids } : {}), ...(back ? { back } : {}), ...(stay === "lives" ? { lives: true } : {}), ...(flown ? { flown } : {}) };
  const set = withAgeOn(withShipAlong(world, date), date, () => ({ him })), arrived = due <= date ? withArrived(set, date) : { world: set };
  return { world: withHisDays(arrived.world, date), him };
};
const backAfter = (world, key, due, stay) => (Number(stay) > 0 ? homeFrom(world, worldOf(world, key, due), addGameDays(due, Math.min(36500, Math.floor(Number(stay))))) : null);
// He goes home by the next road, or turns round where he is; one not gone yet is only called off.
export const withHimHome = (world, when) => {
  const { date } = when, now = himOn(world, date), { him } = ageOf(world);
  if (!now) return { world, problem: "You are on the Earth." };
  if (now.state === "coming") return { world, problem: "You are on your way home." };
  const held = cantLeave(world, date); if (held) return { world, problem: held };
  const { off: _off, ...kept } = him || {};
  const back = now.state === "waiting" && !him.from ? null : now.state === "waiting" ? homeFrom(world, worldOf(world, him.from, date), date) : now.state === "going" ? { left: date, due: addGameDays(date, Math.max(0, diffGameDays(him.left, date))) } : homeFrom(world, worldOf(world, him.at, date), date);
  const at = now.state === "waiting" && him.from ? him.from : him.at, next = !back || back.due <= date ? null : { ...kept, at, ...(now.state === "going" ? { turned: true } : {}), left: now.state === "waiting" ? date : him.left, due: now.state === "there" ? him.due : date, back };
  return { world: withHisDays(withAgeOn(now.state === "there" || (now.state === "waiting" && him.from) ? withShipAlong(world, date) : world, date, () => ({ him: next })), date), back: back || { left: date, due: date } };
};
// A way he steers himself (Game/Space/fly/system): from now on he is bound for `to`, a place as `at` has it or "earth", and there after `days` more, a whole number. He may turn to another world on
// the way as often as he likes; whoever is with him stays with him. `off`: how far from there he is, as above; `by`: where he is as he turns, for the map. `withHisArrival`: he is there, today.
export const withHisCourse = (world, to, days, when, off = null, by = null) => {
  const { date } = when, { him } = ageOf(world), now = himOn(world, date), due = addGameDays(date, Math.max(1, Math.round(days)));
  if (to === "earth" && !now) return { world };
  if (to !== "earth" && !worldOf(world, to, date)) return { world, problem: "That is not there any more." };
  const held = cantLeave(world, date); if (held) return { world, problem: held };
  const under = now && ["going", "coming"].includes(now.state), left = !under ? date : now.state === "coming" ? him.back.left : him.left, { back: _back, lives: _lives, there: _there, turned: _turned, from: _from, off: _off, by: _by, on: _on, ...rest } = him || {}, from = !now ? "" : now.state === "going" ? him.from || "" : now.state === "waiting" ? him.from || "" : him.at;
  const next = to === "earth" ? { ...rest, ...(from && now.state === "going" ? { from } : {}), ...(now.state === "going" ? { turned: true, due: date } : { there: true }), back: { left: now.state === "coming" ? left : date, due } } : { ...rest, at: to, since: date, left, due, flown: true, ...(from ? { from } : {}) };
  return { world: withHisDays(withAgeOn(withShipAlong(world, date), date, () => ({ him: off ? { ...next, off } : by ? { ...next, by, on: date } : next })), date), due };
};
export const withHisArrival = (world, when) => {
  const { date } = when, now = himOn(world, date), { him } = ageOf(world);
  if (now?.state === "going") return { world: withHisDays(withArrived(withAgeOn(world, date, () => ({ him: { ...him, due: date } })), date).world, date) };
  if (now?.state !== "coming") return { world };
  const row = { on: date, what: "you", id: "you", place: "earth", says: "You are home on the Earth" };
  return { world: withHisDays(withAgeOn(world, date, (age) => ({ him: null, ...told(age, row) })), date) };
};
// Who is with him, changed where he is; and how long he stays: "open", "lives", or a number of days from today.
export const withHisStay = (world, { along = null, stay = null } = {}, when) => {
  const { date } = when, { him } = ageOf(world), now = himOn(world, date);
  if (!now) return { world, problem: "You are on the Earth." };
  const ids = along && [...new Set(along)];
  if (ids && !ids.every((id) => canCome(world, personOf(world, id), date))) return { world, problem: "Not everybody you chose can come." };
  const { back: _back, lives: _lives, with: _with, ...rest } = him, back = stay === null ? him.back : backAfter(world, him.at, later(him.due, date), stay), lives = stay === null ? him.lives : stay === "lives", names = ids || him.with;
  if (stay !== null && now.state === "coming") return { world, problem: "You are on your way home." };
  return { world: withHisDays(withAgeOn(world, date, () => ({ him: { ...rest, ...(names?.length ? { with: names } : {}), ...(back ? { back } : {}), ...(lives ? { lives: true } : {}) } })), date) };
};

// Whoever he has met at a star thinks better of him for coming himself, where he has a power for it (powerSpace.js): once at a time, and for some years (rules/numbers.js SPACE_POWERS).
const withLiked = (world, star, day) => {
  const power = spacePower(world, "liked"), worth = power ? ruleNumber(world, isFull(power) ? "h-liked" : "h-liked-low") : 0; if (!worth) return world;
  const months = ruleHolds(world, "h-liked-years") ? Math.round(ruleNumber(world, "h-liked-years") * 12) : 0; if (!months && ruleHolds(world, "h-liked-years")) return world;
  return othersOf(world).filter(({ id, met, marks }) => met && met <= day && starOf(homeOf(id)) === star && !marks.some((one) => one.kind === "liked" && one.on <= day && (!one.till || one.till > day))).reduce((next, { id }) => withMark(next, id, "liked", worth, day, months), world);
};
// Home from his way out (a power took him, teleport.js): that is told of on the day. A journey that was only planned is just called off.
const lastOf = (age) => JSON.stringify((age.told || []).findLast((row) => row.what === "you") || null), cameHome = (was, now) => lastOf(was) !== lastOf(now);

// --- The part (parts.js) --------------------------------------------------------------------------------------------------------------------------------
const HIS_SHIP = Object.freeze({ id: "you", name: "Your own ship" });
// On the ground of a world, and not over it: at a place of his there or on its open ground. (Over Venus he is in a ship unless a place of his is there.)
const onGround = (world, { at, flown }, place) => !flown && at !== "flagship" && !(at === "venus" && place === at) && !ageOf(world).stations.some(({ id }) => id === at);
/** He stands on the world he is at: he has got out of his ship there, or walks in a city of his. Kept the first time. */
export const withStood = (world, place, date) => {
  const now = himOn(world, date), { stood } = ageOf(world); if (!PLACES[place] || stood[place] || now?.state !== "there" || worldOf(world, now.at, date) !== place) return world;
  return withAgeOn(world, date, () => ({ stood: { ...stood, [place]: date } }));
};
// He is there: the first time on a world it is told, and his name grows by it.
export const withArrived = (world, day) => {
  const { him: { off: _off, ...him }, been, stood } = ageOf(world), { at } = him, place = worldOf(world, at, day), first = place !== "earth" && !been[place], stands = Boolean(PLACES[place]) && place !== "orbit" && onGround(world, him, place), names = namesOf(world, him.with).map((one) => one.name), row = { on: day, what: "you", id: "you", place, says: `You ${at === "flagship" ? "are aboard" : "reached"} ${spotSaid(world, at, day)}${names.length ? `, with ${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]}` : ""}` };
  const next = withAge(world, (age) => ({ him: { ...him, there: true }, ...(first ? { been: { ...been, [place]: day } } : {}), ...(stands && !stood[place] ? { stood: { ...stood, [place]: day } } : {}), ...told(age, row) }));
  // (The first of his at a star may be himself, in his own ship: it is found all the same. And whoever lives there meets him on that day.)
  const star = at === "flagship" ? "" : starOf(place), rows = [row]; let after = next;
  if (star) {
    const found = withSeen(after, star, HIS_SHIP, day); after = found.world; if (found.row) { after = withAge(after, (age) => told(age, found.row)); rows.push(found.row); }
    for (const greet of [lissGreet, comersGreet, youngGreet]) { const met = greet(after, star, day); after = met.world; rows.push(...met.happened); }
    after = withLiked(after, star, day);
  }
  return { world: first && PLACES[place] ? firstSteps(after, place, day, stands) : after, happened: rows };
};
export const himPart = {
  key: "him",
  nextDay: (age, from) => { const { him } = age; if (!him) return ""; return [him.there || him.turned ? "" : him.due, him.back?.due, ...(him.at === "flagship" ? age.fleets.filter((one) => one.ships?.flagship).flatMap((one) => [one.leg?.left, one.leg?.due]) : [])].filter((day) => day && day > from).sort()[0] || ""; },
  onDay: (world, day) => {
    const { him } = ageOf(world);
    if (!him) return { world };
    let next = world, happened = [];
    if (!him.there && !him.turned && him.due <= day) ({ world: next, happened } = withArrived(next, him.due));
    const { him: now } = ageOf(next);
    if (now.back && now.back.due <= day) { const row = { on: now.back.due, what: "you", id: "you", place: "earth", says: "You are home on the Earth" }; next = withAge(next, (age) => ({ him: null, ...told(age, row) })); happened = [...happened, row]; }
    else if (now.at === "flagship") next = withHisDays(next, day);
    return { world: next, happened };
  },
  // (Where to is said with it, as "Your last order" on his ship's card shows no more than this.)
  moved: (was, now, world) => (was.him === now.him ? [] : now.him?.back && was.him && !was.him.back && was.him.at === now.him.at ? ["You are coming home"] : now.him && (!was.him || was.him.at !== now.him.at) ? [`You ${now.him.there ? "went" : "are going"} to ${now.him.at === "flagship" ? "the flagship" : whereSaid(world, worldOf(world, now.him.at, now.him.due))}`] : now.him ? ["Who is with you, or how long you stay"] : [was.him?.there || cameHome(was, now) ? "You are home on the Earth" : "You stay on the Earth"]),
};
