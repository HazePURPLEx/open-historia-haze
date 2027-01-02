/*! Open Historia — flying about the whole solar system in the game he plays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Between fly/Flight.jsx and the system round the Sun (picture.js, drive.js). It keeps the days on the game's own clock (Live/clock.js) and the save in step with where he flies:
//   he leaves a world and points at another     he is bound for that one from now on, as on any trip (pilot.js withOwnCourse), and there as soon as his engine takes for it
//   he turns to another on the way              he is bound for that one instead
//   he comes to a world, whichever              he is there that day (withOwnArrival); what waits there and the ground under him are made ready
//   he leaves his ship on the way               the trip goes on by itself, as one he pressed "Fly there" for
//   he sits down in it on the way               he is where it has come to on its road (`openOn`), bound for where it goes; nothing is written before he has flown somewhere
// Which ship he steers, his own or one of a fleet, is told by `helm` (runtime/space/age/helm.js). One that was sent somewhere stays bound for that until it has come to a world.
// On its way from one star to another it is out among the stars (`openOn` as well, starPicture.js) and goes by the same rules, only that a star is where he comes to: the world of it his ship was sent to, or the one
// a press on that star on the map means. That world is a place of its own: `onStar(place)` puts him there. As the days of such a way are many, the calendar comes after him: the farther behind it is the slower he goes (`brake`), and he is only there, or lets go, with all of them reckoned (`owes`).
// Between two worlds of another star it is as between two of ours (farWorlds.js), at the speed its trip has; and where he comes to a world there, that is a place of its own as well.
// Time can stop by itself on the way, for what needs him: then the hyperdrive is off, and Flight.jsx asks him.
import { Vector3 } from "three";
import { addGameDays, diffGameDays } from "../../../../runtime/gameDates.js";
import { OWN_HELM } from "../../../../runtime/space/age/helm.js";
import { fleetsOf } from "../../../../runtime/space/age/fleets.js";
import { whereIs } from "../../../../runtime/space/age/aloft.js";
import { worldOf } from "../../../../runtime/space/age/whereHe.js";
import { goneWorlds, isEaten, isGone } from "../../../../runtime/space/age/gone.js";
import { ruleNumber } from "../../../../runtime/rules/numbers.js";
import { bestEngine, engineByHand, takesNoTime } from "../../../../runtime/space/age/roads.js";
import { stoppedOf } from "../../../../runtime/space/age/stopped.js";
import { daysAcross, daysByHand } from "../../../../runtime/space/orbits.js";
import { letTimeGo, pauseTime, timeNow, wayStops, wayTime } from "../../../Live/clock.js";
import { partOfDay } from "../../../Live/liveClock.js";
import { worldMeant } from "../../send/fleet.js";
import { amongStars, starAt } from "./amongStars.js";
import { dialsOf, keepsPace } from "./drive.js";
import { wayOf } from "../../ships/formation.js";
import { roundAStar } from "./farWorlds.js";
import { createSystem } from "./picture.js";
import { createAmongStars } from "./starPicture.js";
import { AU, BODIES } from "./worlds.js";

const PLACES = new Set(BODIES.map(({ place }) => place).filter(Boolean));
// How long time may take to begin going by the way, in seconds.
const BEGINS = 1;
/** Whether a place of the game is one of the worlds round the Sun that he can fly to by himself. */
export const roundTheSun = (place) => PLACES.has(place);
/** Whether he can steer a ship on this way himself: between two worlds round the Sun or another star, or from one star to another. */
export const steered = (road) => amongStars(road) || (Boolean(road) && [road.from === "sun" ? "earth" : road.from, road.to].every((one) => roundTheSun(one) || roundAStar(one)));
// So many days ahead of the calendar he comes to a stop between the stars, and before that goes the slower the nearer he is to it. (It goes by the month there, so fewer would have him go by jerks.)
const SLOWED = 90;

// Where on its road it is, from the Sun's middle, as the map of space has it; null where that road is no line of its own (to the Moon).
const spotOn = (road) => { const at = road.from === "sun" ? null : wayOf(road)?.(road.share); return at ? new Vector3(at.x * AU, 0, -at.y * AU) : null; };
/** `helm`: whose; `today()`: { world, when: { date, round } } as the save has it; `looks(place)`, `towns()`, `hour()`: as picture.js; `write(change, order)`: into the save, a promise (`order`: it is sent somewhere else than it was); `onAway()`: he has left the world he was at; `onHere(place)`: he is
    at one, and it is written down; `onHome()`: he is by an Earth he had stopped; `onStop(why)`: time has stopped on the way; `onStar(place, found)`: he has come to a world of another star, or from one to the Sun, and it is written down; `onSearched(found)`: police went through his ship as he came there; `wonders`: of wonder/index.js, what goes on out there; `room`: as in drive.js, how far his ship reaches before its middle. */
export const createRoaming = ({ helm = OWN_HELM, room = 0, wonders = null, today, looks, towns, hour, write, onAway, onHere, onHome, onStop, onSearched = () => {}, onStar = () => {} }) => {
  let place = null, begun = "", way = null, since = 0, wants = "", sure = 0, bound = "", due = "", sent = "", from = "", here = "", busy = false, flew = false, pace = null, seen = {}, stands = null, flown = 0, kept = false;
  // (Every number of it is on the Rules & AI page: SPACE_WAY.)
  const say = (id) => ruleNumber(today().world, id);
  const now = () => diffGameDays(begun, timeNow().date) + partOfDay(), drive = () => place?.system.drive, star = () => place?.system.star || "", without = (to) => { const { world } = today(); return [...goneWorlds(world).filter((one) => starAt(one) === starAt(to) && one !== to), ...["jupiter", "saturn"].filter((one) => starAt(to) === "sun" && !isGone(world, one) && isEaten(world, one)).map((one) => `moons:${one}`)].sort(); };
  const stars = () => Boolean(place?.system.stars), ballAt = (key) => (key === "sun" && !stars() && !star() ? place.balls[0] : place.system.ballsOf(key)[0]), daysTo = (key, at, least = 2) => Math.max(least, Math[pace ? "round" : "ceil"](drive().daysTo(ballAt(key), at) + partOfDay() - (pace ? 0 : 0.05)));
  // How many days he has flown between the stars that the calendar hasn't gone through yet. (`flown`: since `begun`.)
  const owes = () => (stars() ? Math.max(0, flown - now()) : 0);
  // How much of the way is behind him, by how far it still is.
  const behind = (to, at) => { const [a, b] = [from, to].map(ballAt); return a && b && a !== b ? Math.max(0, 1 - b.at.distanceTo(at) / Math.max(1, a.at.distanceTo(b.at))) : 0; };
  const slow = () => { way?.leave(); way = null; }, lag = ({ date }) => Math.max(0, diffGameDays(date, timeNow().date));
  // (The save may be some days behind the clock on the screen while time goes quickly.)
  // (One that turns back to where it set off from is on the road from the world it was bound for: helm.js as well.)
  const course = (to, at, least) => { if (bound && ballAt(from) === ballAt(to) && ballAt(bound) !== ballAt(to)) from = bound; const days = daysTo(to, at, least) + Math.round(owes()), order = to !== helm.bound(today().world, today().when.date), had = behind(to, at), off = { on: timeNow().date, part: Math.round(partOfDay() * 100) / 100, ...(stars() ? {} : { at: drive().offFrom(ballAt(to), at) }) }; bound = to; due = addGameDays(timeNow().date, days); flew = false; return write((was) => { const { when } = today(); return helm.course(was, to, days + lag(when), when, had, off); }, order); };
  const comes = async (to) => {
    busy = true; flew = false; slow(); let found = null;
    try {
      if (!helm.key && to === "earth" && stoppedOf(today().world)) { onHome(); return; }
      { const { world, when: { date } } = today(), goes = helm.bound(world, date); if (helm.round(world, date) !== to || goes) { await pauseTime(); await write((was) => { const come = helm.comes(was, to, today().when); found = come.found; return come; }, goes !== to); void letTimeGo(); } }
      bound = ""; sent = ""; pace = null; from = to; here = to; if (place && (stars() || star())) { onStar(to, found); return; } if (place) onHere(to); if (place && found) onSearched(found);
    } finally { busy = false; }
  };
  return {
    get place() { return place; }, get on() { return Boolean(place && !place.system.gone); }, get drive() { return this.on ? drive() : null; },
    /** He is out between the worlds, on a way he steers. */
    get between() { return this.on && !here; },
    /** The world he is at, "" out between them. */
    get here() { return this.on ? here : ""; },
    /** The one he is bound for there, or "". */
    get bound() { return this.between ? bound : ""; },
    /** Whether he can be bound for a place from where he is by a course of his own: a world round the Sun, or among the stars one of any star there. */
    reaches: (to) => (stars() || star() ? Boolean(to && ballAt(to)) : roundTheSun(to)), daysTo: (key, at) => daysTo(key, at),
    /** The place for createFly or its arrive(), with him at a world of it: over a spot of it, { lng, lat }, or the first of his places there; or before the harbour of the station `docked`, where his ship lay in it. */
    async open(to, spot = null, docked = "", day = false) {
      const at = { place: to, lng: spot?.lng, lat: spot?.lat, day }, gone = without(to); stands = spot?.landed && !docked ? { lng: spot.lng, lat: spot.lat, turn: spot.turn || 0 } : null; slow(); bound = ""; sent = ""; pace = null; from = to; here = to; wants = ""; kept = false;
      return this.made(at, gone, docked);
    },
    /** The same, with him out on the way his ship is on, as `helm.road` tells it; or on none (`rests`, as `helm.rests` tells it), looking at `to`. */
    async openOn(road) {
      const goes = road.to; slow(); bound = road.rests ? "" : goes; ({ due } = road); sent = helm.key ? bound : ""; ({ from } = road); here = ""; wants = ""; stands = null; flew = false; pace = null;
      const its = await this.made({ place: goes, way: { from, to: goes, share: road.share, at: amongStars(road) ? null : spotOn(road), off: road.off || null } }, amongStars(road) ? [] : without(goes), "");
      // (It flies already, so it needn't get up speed again: straight on, it is there on the day it was to be.)
      if (road.rests) return its;
      const ball = ballAt(goes); if (!stars()) { drive().meant = ball; kept = true; } pace = { days: Math.max(0, diffGameDays(timeNow().date, due) - partOfDay()), km: Math.max(1, ball.at.length() - ball.r) * ball.km }; return its;
    },
    async made(at, gone, docked) {
      const { place: to } = at, far = starAt(to) === "sun" ? "" : starAt(to);
      if (at.way && amongStars(at.way)) return this.among(at.way);
      if (this.on && !stars() && star() === far && gone.join() === place.without) { await place.system.ready(to); Object.assign(place.begin, place.system.comeTo(at)); place.from = docked; return place; }
      begun = timeNow().date; const its = createSystem({ star: far, heavens: wonders?.heavens, own: far ? {} : wonders?.own, date: begun, now, across: (km) => { const { world } = today(), { date } = timeNow(); if (far && pace) return takesNoTime(world, date) ? 0 : (km * pace.days) / pace.km; return takesNoTime(world, date) ? 0 : keepsPace(daysByHand(engineByHand(world, date), km, { rocket: say("w-rocket"), nuclear: say("w-nuclear") }) / helm.faster(world), km, pace); }, dials: () => ({ ...dialsOf(say), room }), looks, towns, hour, without: gone, at }); its.without = gone.join(); its.from = docked; its.wonders = (!far && wonders?.round(its.system.drive)) || null; await its.first; place = its; return its;
    },
    // Out among the stars, on a way from one to another.
    among(at) {
      begun = timeNow().date; flown = now(); const engine = () => bestEngine(today().world, timeNow().date), across = (km) => { const { world } = today(), { date } = timeNow(); return takesNoTime(world, date) ? 0 : keepsPace(daysAcross(engine(), km) / helm.faster(world), km, pace); };
      const its = createAmongStars({ ...at, meant: (star) => worldMeant(today().world, { star }, timeNow().date), heavens: wonders?.heavens, date: begun, now, across, dials: (apart) => ({ ...dialsOf(say), most: (apart * say("w-stars")) / 100 }), at: { way: at } }); its.without = ""; its.from = ""; its.wonders = null; place = its; return its;
    },
    /** The names of his fleets that are at a world today, by its place. */
    fleets() { const { world } = today(), { date } = timeNow(); if (seen.world !== world || seen.date !== date || seen.place !== place) { const by = {}; for (const one of fleetsOf(world)) { if (one.id === helm.key) continue; const now = whereIs(one, date), lies = now.state === "flying" ? "" : worldOf(world, now.from, date), at = lies && stars() ? ballAt(lies)?.one.place : lies; if (at) (by[at] ||= []).push(one.name); } seen = { world, date, place, by }; } return seen.by; },
    /** The other worlds are made while he flies; those he has changed are made again, and he waits for no more than those. */
    fill: () => (place ? place.system.fill().catch((error) => console.warn("[system]", error)) : null), refresh() { return (place ? place.system.refresh().then(() => { void this.fill(); }).catch((error) => console.warn("[system]", error)) : null); },
    /** What land/inGame.js takes of the world he is at, or null; `stands`: where his ship was left on its ground, as places.js has it. */
    ground: () => { const its = place && drive().held ? place.system.ground(drive().anchor) : null; return its && { ...its, stands }; },
    /** The same of the world he is bound for, or null as long as that isn't made. */
groundAhead: () => { const ball = place && !stars() && bound ? ballAt(bound) : null; return ball ? place.system.ground(ball) : null; },
    /** The hyperdrive, on or off. */
    press() { if (!this.on || busy) return; if (drive().on) { drive().stop(); return; } drive().start(); way ||= wayTime(); since = 0; },
    stop() { if (this.on) { drive().stop(); drive().quick = 0; } slow(); },
    /** After every picture he flies in. `at`: where he is, as flight.js has it. */
    step(dt, at) {
      if (!this.on || busy) return; const its = drive(), moving = its.on || its.quick > 0, far = stars(); since += dt;
      if (far) { if (moving) flown += its.went; else if (owes() < 1) flown = now(); its.meant = (bound && ballAt(bound)) || null; its.brake = its.on ? Math.max(0, 1 - owes() / SLOWED) : 1; }
      // (Among the planets several stand close together as he looks: till he has turned away from the one his ship was sent to, that is the one he points at.)
      else if (kept && ((its.ahead && its.ahead !== its.meant) || here)) { kept = false; its.meant = null; }
      const late = owes();
      if (moving || late >= 1) { flew ||= moving; if (!way) { way = wayTime(); since = 0; } way.gone(far ? Math.max(0, late - way.left()) : its.went); if ((its.on || late >= 1) && since > BEGINS) { const why = wayStops(); if (why) { its.stop(); its.quick = 0; slow(); if (!here && bound) course(bound, at); onStop(why); return; } } } else if (way) { slow(); if (!here && bound) course(bound, at); }
      if (here && !its.anchor) { here = ""; onAway(); }
      const there = (its.there || (its.held && its.anchor) || null)?.one.place; if (there && there !== here) { if (late >= 1) return; void comes(there).catch((error) => console.warn("[system]", error)); return; }
      if (here) return;
      // Whichever he points at for a moment is where he is bound, once he flies: sitting down in it and looking about sends it nowhere else.
      const to = its.ahead?.one.place || ""; if (to !== wants) { wants = to; sure = 0; } else sure += dt; if (moving && to && to !== bound && !sent && sure > say("w-point")) course(to, at); else if (bound && timeNow().date >= addGameDays(due, -1)) course(bound, at);
    },
    /** He lets go of it, or looks at the map: it goes on from where he has flown it to. A promise; nothing is written where he hasn't flown it anywhere. */
    async letGo(at) { if (this.between && bound && flew && !busy) await course(bound, at, 1); },
    drop() { slow(); place = null; pace = null; here = ""; bound = ""; sent = ""; },
  };
};
