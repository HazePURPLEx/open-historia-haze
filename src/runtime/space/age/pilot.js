/*! Open Historia — the ships he flies himself: which he has, and where he can go in one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He buys a ship, flies round the Earth in it, and from there to the planets (Game/Space/fly draws it and knows how each of them moves and shoots).
//
//   age.pilot   { ships: [{ id, kind, on }], flies, at }
//      ships    those he has, the first he bought first     kind   a key of OWN_SHIPS     on   the day he bought it
//      flies    the id of the one he flies: he changes to another wherever he stands
//      stays    where it was left, when he went somewhere without it (shipStays.js)
//      at       where it is, { place, lng, lat, landed }: over a point of a world ("earth" or a key of places.js), or standing on it (then to the metre, with `turn`, its nose by the compass). Which world he is at himself is
//               him.js's: one left at another world counts for nothing (shipAt)
//
// A ship of his own design (design.js) is one more to fly, for nothing, once he has bought any: it isn't in `ships`, and its id and kind are OWN_DESIGN.
//
// Any of them takes him wherever a ship of his fleets could go, as soon, by the best engine he has found (roads.js): the way itself is him.js's. The Earth goes
// on meanwhile, by the same clock (Game/Live/clock.js), unless he has stopped it himself (stopped.js). What a ship costs, and what he needs before
// he can buy one, are his to change on the Rules & AI page (rules/numbers.js). Nothing here is told to the AI. Pure.
import { devModeOn } from "../../devMode.js";
import { creditsWhole } from "../coins.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { PLACES, placeAt, placeName, placeSaid } from "../places.js";
import { siteOf } from "../program.js";
import { spaceHolds, withCreditsPaid } from "./credits.js";
import { designOf, GUNS, HULLS, OWN_DESIGN } from "./design.js";
import { goingHome } from "./stopped.js";
import { himOn, spotsOn, wayFor, withHim, withHimHome, withHisArrival, withHisCourse } from "./him.js";
import { isGone } from "./gone.js";
import { everAboard } from "./named.js";
import { knows } from "./knows.js";
import { whereNow } from "./lands.js";
import { OWN_SHIPS } from "./ownShips.js";
import { ageOf, withAgeOn } from "./record.js";
import { shipStays, shipWithHim } from "./shipStays.js";
import { letsIn } from "./stations.js";
import { worldOf } from "./whereHe.js";

export { OWN_DESIGN, OWN_SHIPS };
const AWAY = "Your ship isn't here.";
const NONE = Object.freeze([]);
// Those he has of the ones this game knows, and his own design after them.
export const ownShips = (world) => { const all = ageOf(world).pilot?.ships?.filter((one) => OWN_SHIPS[one.kind]) || NONE; return all.length && designOf(world) ? [...all, { id: OWN_DESIGN, kind: OWN_DESIGN }] : all; };
// What one is, by its kind, as OWN_SHIPS has it; null for a design where he has none.
export const shipNamed = (world, kind) => { if (kind !== OWN_DESIGN) return OWN_SHIPS[kind] || null; const design = designOf(world); return design && { key: OWN_DESIGN, name: "Your design", what: HULLS[design.hull].what, gun: OWN_SHIPS[GUNS[design.gun].from].gun }; };
// The one he flies, or null while he has none.
export const flownShip = (world) => { const all = ownShips(world), { flies } = ageOf(world).pilot || {}; return all.find((one) => one.id === flies) || all[0] || null; };
export const ownShipPrice = (world) => ruleNumber(world, "n-own-ship-price") * 1e6;
// What he pays for one: in Dev mode nothing, as for every other ship. (The jobs' pay and the price on his head go by the price itself.)
export const ownShipCosts = (world) => (devModeOn(world) ? 0 : ownShipPrice(world));
// What he still needs before he can buy one: { tech, site }, or null.
export const ownShipNeeds = (world, date) => { if (devModeOn(world) || !ruleHolds(world, "n-own-ship-needs")) return null; const tech = !knows(world, "Life Support", date), site = !siteOf(world)?.own; return tech || site ? { tech, site } : null; };

// --- What he presses ------------------------------------------------------------------------------------------------------------------------------------
// (All he has are one place: a new one has the others come to where he is.)
const withoutStays = (pilot) => { const { stays: _stays, ...rest } = pilot || {}; return rest; };
export const withShipBought = (world, player, kind, when) => {
  const { date } = when, ship = OWN_SHIPS[kind], all = ageOf(world).pilot?.ships || NONE, needs = ownShipNeeds(world, date);
  if (!ship) return { world, problem: "There is no such ship." };
  if (all.some((one) => one.kind === kind)) return { world, problem: "You have that one already." };
  if (needs) return { world, problem: needs.tech ? "You need Life Support first." : "You need a launch site of your own first." };
  const amount = ownShipCosts(world), has = spaceHolds(world, player); if (Number.isFinite(has) && has !== null && has < amount) return { world, problem: `It costs ${creditsWhole(amount)}, and you have ${creditsWhole(has)}.` };
  const paid = amount ? withCreditsPaid(world, player, { amount, text: `Your own ship, the ${ship.name}`, date }).world : world, id = `own-${Math.max(0, ...all.map((one) => Number(String(one.id).replace("own-", "")) || 0), ...everAboard(world).map(({ crew }) => Number(String(crew.ship).replace("own-", "")) || 0)) + 1}`; // (never one that was taken from him)
  return { world: withAgeOn(paid, date, () => ({ pilot: { ...withoutStays(ageOf(world).pilot), ships: [...all, { id, kind, on: date }], flies: id } })), id };
};
export const withShipFlown = (world, id, when) => (ownShips(world).some((one) => one.id === id) ? { world: withAgeOn(world, when.date, ({ pilot }) => ({ pilot: { ...pilot, flies: id } })) } : { world, problem: "You don't have that ship." });

// --- Where he is, and where he can go ---------------------------------------------------------------------------------------------------------------------
// The world he would fly round today: "earth", a key of places.js, or "" while he is on his way somewhere, or his ship is at another world.
export const fliesRound = (world, date) => { if (!shipWithHim(world, date)) return ""; const now = himOn(world, date); return !now || (now.state === "waiting" && !now.from) ? "earth" : now.state === "there" ? worldOf(world, now.at, date) : now.state === "waiting" ? worldOf(world, now.from, date) : ""; };
// Where on a world he comes to: the first place of his there, or the ground itself.
const spotAt = (world, place, date) => spotsOn(world, place, date)[0]?.key || place;
// The way to one world from where he is, to a place of his there (`to`) or the first of them: { place, name, here, leaves, arrives, engine, problem }, or null where there is none to fly to.
export const wayToFly = (world, place, date, to = "") => {
  const at = fliesRound(world, date), here = place === at;
  if (place === "earth") { const due = here ? null : goingHome(world, date); return { place, name: "The Earth", here, ...(here ? { leaves: date, arrives: date } : due.problem ? { problem: due.problem } : { leaves: date, arrives: due.due }) }; }
  // (A star none of his ships has been to as well: then he is the first there.)
  if (!placeAt(place) || place === "orbit" || isGone(world, place)) return null;
  return { place, name: PLACES[place]?.name || placeName(place), here, ...(here ? { leaves: date, arrives: date } : wayFor(world, to || spotAt(world, place, date), date)) };
};
// He sets off for a world, or a place of his on it (`to`), or home: { world, due } or { world, problem }.
export const withOwnTrip = (world, place, when, to = "") => {
  const { date } = when, now = himOn(world, date);
  if (!flownShip(world)) return { world, problem: "You need a ship of your own first." };
  if (!shipWithHim(world, date)) return { world, problem: AWAY };
  if (place === "earth") return goingHome(world, date);
  const next = withHim(world, { to: to || spotAt(world, place, date), along: now ? now.with.map((one) => one.id) : [], stay: "open", flown: true }, when);
  return next.problem ? { world, problem: next.problem } : { world: next.world, due: ageOf(next.world).him.due };
};
// The way he steers himself between the worlds of the Sun: he is bound for whichever he points at, `days` from now, and is there when he has flown there. (A spot of his own there as with withOwnTrip; `off` and `by` as in him.js.)
export const withOwnCourse = (world, place, days, when, off = null, by = null) => (!flownShip(world) ? { world, problem: "You need a ship of your own first." } : !shipWithHim(world, when.date) ? { world, problem: AWAY } : withHisCourse(world, place === "earth" ? place : spotAt(world, place, when.date), days, when, off, by));
export const withOwnArrival = (world, when) => withHisArrival(world, when);
// The world he is bound for, "" where he is on no way: "earth" or a key of places.js.
export const boundFor = (world, date) => { const now = himOn(world, date); return now?.state === "coming" ? "earth" : now?.state === "going" ? worldOf(world, now.at, now.due) : ""; };
// He comes down somewhere on the world he flies round: one of his places there, or its own ground (`key`, as him.js has it). Over the Earth, "" is the ground.
export const withLanding = (world, key, when, player = "") => {
  const { date } = when, now = himOn(world, date);
  if (!key) return now ? withHimHome(world, when) : { world };
  if (now?.at === key && now.state === "there") return { world };
  const open = letsIn(world, key, date, player); if (!open.in) return { world, problem: open.why };
  return withHim(world, { to: key, along: now ? now.with.map((one) => one.id) : [], stay: "open", flown: true }, when);
};

/** Where his ship was last written to be, on whichever world, or null: on the ground, it goes with the landing place it stands at (lands.js). */
export const shipLeft = (world) => { const at = (flownShip(world) && ageOf(world).pilot.at) || null; return at?.landed ? whereNow(at.place, at) : at; };
// The same on the world he is at himself, or null.
export const shipAt = (world, date) => { const at = shipLeft(world); return at && at.place === fliesRound(world, date) ? at : null; };
/** The world his ship is at, with him or not: "" while it is on its way. */
export const shipIsAt = (world, date) => { const stays = shipStays(world); return stays && !shipWithHim(world, date) ? (stays.due <= date ? stays.place : "") : fliesRound(world, date); };
// It is over a point of a world, or stands on it.
export const withShipAt = (world, { place, lng, lat, landed = false, turn = 0 }, when) => (flownShip(world) && place && Number.isFinite(lng) && Number.isFinite(lat) ? withAgeOn(world, when.date, ({ pilot }) => ({ pilot: { ...pilot, at: landed ? { place, lng: Math.round(lng * 1e5) / 1e5, lat: Math.round(lat * 1e5) / 1e5, landed, turn: Math.round(turn) || 0 } : { place, lng: Math.round(lng * 100) / 100, lat: Math.round(lat * 100) / 100, landed } } })) : world);

// --- The part (parts.js) ------------------------------------------------------------------------------------------------------------------------------------
// (Where he has left his ship, by himself: over a world, or down on it.)
const stood = (had, at) => (at && JSON.stringify(had) !== JSON.stringify(at) ? [`Your ship ${at.landed ? "stands on" : "is over"} ${at.place === "earth" ? "the Earth" : placeSaid(at.place)}`] : []);
export const pilotPart = {
  key: "pilot",
  moved: (was, now) => {
    const had = was.pilot?.ships || NONE, has = now.pilot?.ships || NONE, name = (one) => OWN_SHIPS[one?.kind]?.name || "ship"; if (was.pilot === now.pilot) return [];
    const more = has.filter((one) => !had.some(({ id }) => id === one.id)).map((one) => `The ${name(one)}, a ship of your own`), flies = has.find((one) => one.id === now.pilot?.flies);
    const loads = ({ pilot }) => (pilot?.hold || NONE).reduce((sum, one) => sum + (one.job ? 0 : one.many), 0); if (loads(now) < loads(was)) more.push("Fewer loads in your ship"); // (Sold, taken from him or thrown out.)
    if (now.pilot?.flies === OWN_DESIGN && was.pilot?.flies !== OWN_DESIGN) return [...more, "You fly your own design"];
    if ((was.pilot?.computer || "") !== (now.pilot?.computer || "")) return [...more, now.pilot?.computer ? `Your ship's computer is called ${now.pilot.computer}` : "Your ship's computer has its first name again"];
    return more.length ? more : flies && was.pilot?.flies !== flies.id ? [`You fly the ${name(flies)}`] : stood(was.pilot?.at, now.pilot?.at);
  },
};
