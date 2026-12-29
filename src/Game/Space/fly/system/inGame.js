/*! Open Historia — flying about the whole solar system in the game he plays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Between fly/Flight.jsx and the system round the Sun (picture.js, drive.js). It keeps the days on the game's own clock (Live/clock.js) and the save in step with where he flies:
//   he leaves a world and points at another     he is bound for that one from now on, as on any trip (pilot.js withOwnCourse), and there as soon as his engine takes for it
//   he turns to another on the way              he is bound for that one instead
//   he comes to a world, whichever              he is there that day (withOwnArrival); what waits there and the ground under him are made ready
//   he leaves his ship on the way               the trip goes on by itself, as one he pressed "Fly there" for
//   he comes back to it before he is there      he is out there still, as far on as the days have brought him (wayOut), after a save and a load too
// Time can stop by itself on the way, for what needs him: then the hyperdrive is off, and Flight.jsx asks him.
import { addGameDays, diffGameDays } from "../../../../runtime/gameDates.js";
import { himOn } from "../../../../runtime/space/age/him.js";
import { boundFor, fliesRound, withOwnCourse } from "../../../../runtime/space/age/pilot.js";
import { withCome } from "../../../../runtime/space/age/police.js";
import { fleetsOf } from "../../../../runtime/space/age/fleets.js";
import { whereIs } from "../../../../runtime/space/age/aloft.js";
import { worldOf } from "../../../../runtime/space/age/whereHe.js";
import { goneWorlds } from "../../../../runtime/space/age/gone.js";
import { ruleNumber } from "../../../../runtime/rules/numbers.js";
import { engineByHand, takesNoTime } from "../../../../runtime/space/age/roads.js";
import { stoppedOf } from "../../../../runtime/space/age/stopped.js";
import { daysByHand } from "../../../../runtime/space/orbits.js";
import { letTimeGo, pauseTime, timeNow, wayStops, wayTime } from "../../../Live/clock.js";
import { partOfDay } from "../../../Live/liveClock.js";
import { dialsOf } from "./drive.js";
import { createSystem } from "./picture.js";
import { BODIES } from "./worlds.js";

const PLACES = new Set(BODIES.map(({ place }) => place).filter(Boolean));
// How long time may take to begin going by the way, in seconds.
const BEGINS = 1;
/** Whether a place of the game is one of the worlds round the Sun that he can fly to by himself. */
export const roundTheSun = (place) => PLACES.has(place);
/** Where he is on a way between two worlds round the Sun: { to, from, rest: the days yet, off: how far from there, or null where the save doesn't know }. Null where he is on none. */
export const wayOut = (world, date) => {
  const to = boundFor(world, date), now = to && himOn(world, date); if (!to || !roundTheSun(to) || goneWorlds(world).includes(to)) return null;
  const home = now.state === "coming", due = home ? now.back.due : now.due, from = home ? worldOf(world, now.at, date) : now.from ? worldOf(world, now.from, date) : "earth"; if (!roundTheSun(from)) return null;
  const rest = Math.max(1, diffGameDays(date, due)), share = now.off ? Math.min(1, rest / Math.max(1, diffGameDays(now.off.on, due))) : 1; return { to, from, rest, off: now.off ? now.off.at.map((v) => v * share) : null };
};

/** `today()`: { world, when: { date, round } } as the save has it; `looks(place)`, `towns()`, `hour()`: as picture.js; `write(change)`: into the save, a promise; `onAway()`: he has left the world he was at; `onHere(place)`: he is
    at one, and it is written down; `onHome()`: he is by an Earth he had stopped; `onStop(why)`: time has stopped on the way; `onSearched(found)`: police went through his ship as he came there; `wonders`: of wonder/index.js, what goes on out there. */
export const createRoaming = ({ wonders = null, today, looks, towns, hour, write, onAway, onHere, onHome, onStop, onSearched = () => {} }) => {
  let place = null, begun = "", way = null, since = 0, wants = "", sure = 0, bound = "", due = "", here = "", busy = false, seen = {}, stands = null;
  // (Every number of it is on the Rules & AI page: SPACE_WAY.)
  const say = (id) => ruleNumber(today().world, id);
  const now = () => diffGameDays(begun, timeNow().date) + partOfDay(), drive = () => place?.system.drive, without = (to) => goneWorlds(today().world).filter((one) => roundTheSun(one) && one !== to).sort();
  const ballAt = (key) => place.system.ballsOf(key)[0], daysTo = (key, at) => Math.max(2, Math.ceil(drive().daysTo(ballAt(key), at)));
  const slow = () => { way?.leave(); way = null; }, lag = ({ date }) => Math.max(0, diffGameDays(date, timeNow().date));
  // (The save may be some days behind the clock on the screen while time goes quickly.)
  const course = (to, at) => { const days = daysTo(to, at), off = { on: timeNow().date, at: drive().offFrom(ballAt(to), at) }; bound = to; due = addGameDays(timeNow().date, days); void write((was) => { const { when } = today(); return withOwnCourse(was, to, days + lag(when), when, off); }); };
  const comes = async (to) => {
    busy = true; slow(); let found = null;
    try {
      if (to === "earth" && stoppedOf(today().world)) { onHome(); return; }
      if (fliesRound(today().world, today().when.date) !== to || boundFor(today().world, today().when.date)) { await pauseTime(); await write((was) => { const { when } = today(), on = boundFor(was, when.date) === to ? { world: was } : withOwnCourse(was, to, 1, when); if (on.problem) return on; const come = withCome(on.world, when); found = come.found; return come; }); void letTimeGo(); }
      bound = ""; here = to; if (place) onHere(to); if (place && found) onSearched(found);
    } finally { busy = false; }
  };
  return {
    get place() { return place; }, get on() { return Boolean(place && !place.system.gone); }, get drive() { return this.on ? drive() : null; },
    /** He is out between the worlds, on a way he steers. */
    get between() { return this.on && !here; },
    /** The one he is bound for there, or "". */
    get bound() { return this.between ? bound : ""; }, daysTo: (key, at) => daysTo(key, at),
    /** Where he is on his way, into the save. */
    keep(at) { if (this.between && bound) course(bound, at); },
    /** The place for createFly or its arrive(), with him at a world of it: over a spot of it, { lng, lat }, or the first of his places there; or before the harbour of the station `docked`, where his ship lay in it; or still on his way there, `out` (wayOut). */
    async open(to, spot = null, docked = "", out = null) {
      const at = { place: to, lng: spot?.lng, lat: spot?.lat, out }, gone = without(to); stands = spot?.landed && !docked ? { lng: spot.lng, lat: spot.lat, turn: spot.turn || 0 } : null; slow(); bound = out ? to : ""; due = out ? addGameDays(timeNow().date, out.rest) : ""; here = out ? "" : to; wants = "";
      if (this.on && gone.join() === place.without) { await place.system.ready(to); Object.assign(place.begin, place.system.comeTo(at)); place.from = docked; return place; }
      begun = timeNow().date; const its = createSystem({ heavens: wonders?.heavens, own: wonders?.own, date: begun, now, across: (km) => { const { world } = today(), { date } = timeNow(); return takesNoTime(world, date) ? 0 : daysByHand(engineByHand(world, date), km, { rocket: say("w-rocket"), nuclear: say("w-nuclear") }); }, dials: () => dialsOf(say), looks, towns, hour, without: gone, at }); its.without = gone.join(); its.from = docked; its.wonders = wonders?.round(its.system.drive) || null; await its.first; place = its; return its;
    },
    /** The names of his fleets that are at a world today, by its place. */
    fleets() { const { world } = today(), { date } = timeNow(); if (seen.world !== world || seen.date !== date) { const by = {}; for (const one of fleetsOf(world)) { const now = whereIs(one, date), at = now.state === "flying" ? "" : worldOf(world, now.from, date); if (at) (by[at] ||= []).push(one.name); } seen = { world, date, by }; } return seen.by; },
    /** The other worlds are made while he flies; those he has changed are made again, and he waits for no more than those. */
    fill: () => (place ? place.system.fill().catch((error) => console.warn("[system]", error)) : null), refresh() { return (place ? place.system.refresh().then(() => { void this.fill(); }).catch((error) => console.warn("[system]", error)) : null); },
    /** What land/inGame.js takes of the world he is at, or null; `stands`: where his ship was left on its ground, as places.js has it. */
    ground: () => { const its = place && drive().held ? place.system.ground(drive().anchor) : null; return its && { ...its, stands }; },
    /** The hyperdrive, on or off. */
    press() { if (!this.on || busy) return; if (drive().on) { drive().stop(); return; } drive().start(); way ||= wayTime(); since = 0; },
    stop() { if (this.on) { drive().stop(); drive().quick = 0; } slow(); },
    /** After every picture he flies in. `at`: where he is, as flight.js has it. */
    step(dt, at) {
      if (!this.on || busy) return; const its = drive(), moving = its.on || its.quick > 0; since += dt;
      if (moving) { way ||= wayTime(); way.gone(its.went); if (its.on && since > BEGINS) { const why = wayStops(); if (why) { its.stop(); its.quick = 0; slow(); if (!here && bound) course(bound, at); onStop(why); return; } } } else if (way) { slow(); if (!here && bound) course(bound, at); }
      if (here && !its.anchor) { here = ""; onAway(); }
      if (its.held && its.anchor.one.place && its.anchor.one.place !== here) { void comes(its.anchor.one.place).catch((error) => console.warn("[system]", error)); return; }
      if (here) return;
      // Whichever he points at for a moment is where he is bound.
      const to = its.ahead?.one.place || ""; if (to !== wants) { wants = to; sure = 0; } else sure += dt; if (to && to !== bound && sure > say("w-point")) course(to, at); else if (bound && timeNow().date >= addGameDays(due, -1)) course(bound, at);
    },
    drop() { slow(); place = null; here = ""; bound = ""; },
  };
};
