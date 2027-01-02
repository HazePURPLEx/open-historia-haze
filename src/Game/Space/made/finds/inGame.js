/*! Open Historia — the finds of an empty planet on the ground of the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// land/scene.js has one of these on a planet with weather of its own (runtime/space/age/weather.js). Its storms are everywhere on it, and go on without him. Where there is something to find too (outings.js WHERE), that lies at one fixed place of
// the round world, there before anybody came (outings.js placeOfFinds), counted from wherever everything is counted from (land/way.js), in the game's own sky, among its stones, with his ship and his rover to hide behind. What there is to do,
// and how it looks, is onMade.js. All of it is made a little with every picture, once he is near.
import { Vector3 } from "three";
import { lit } from "../../human/shaped.js";
import { lieOn } from "../../land/lie.js";
import { between, siteOn, upAt } from "../../land/way.js";
import { FAR, SKY } from "../../walk/air.js";
import { joinsReady } from "../../zoom/madeReady.js";
import { createDrawn } from "../drawn.js";
import { mix, rgb } from "../noise.js";
import { createStops } from "../stops.js";
import * as desert from "./desert.js";
import { bareFor, layOutSlowly } from "./layOut.js";
import { loadMatter } from "./matter.js";
import { createFinds } from "./onMade.js";
import { createOutside, skyOver } from "./outside.js";
import { SHAPES } from "./shapes.js";
import { createFindSounds } from "./sound.js";
import { DARK, SEES } from "./storm.js";

const WORDS = { desert, dust: desert }, V = (...at) => new Vector3(...at), DEG = 180 / Math.PI;
// From how near it is there at all, and from how near what happens there goes on, in metres; and how much of each picture goes into making it: so many milliseconds, or that part of a picture that takes longer.
const NEAR = 9000, GOES = 2500, /* (And how low he has to be, and where else its ground is looked at when it is too rough, each so many metres on.) */ HIGHEST = 9000, FURTHER = 2600, ROUND = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1], [2, 0], [0, 2], [-2, 0], [0, -2]], SPENT = 4, PART = 0.12;
// (What look.js AIR says there, said with the game's own sky, as land/rover.js has it.)
const SEEN = `uniform vec3 eye;uniform sampler2D grain;${SKY}${FAR}vec3 hazed(vec3 c,vec3 at){return seenFar(c,at,eye);}vec3 shown(vec3 c){return c;}\n#define sunlit (sunTint*smoothstep(-.05,.10,toSun.y))\n#define rim (dustLow*airy.y)\n`;

/**
 * The game's sky, and a storm in it. The game sets these numbers itself whenever its sun moves on: whatever isn't as it was left here last is what it wants now, and the storm is put over that.
 * Gives what storm.js asks of an `air`, and `put()`, before each picture.
 */
export const skyOf = ({ all, light, dim, scene }, dust) => {
  const slot = (get, set, to) => { let was = null, mine = null; return (s, flash) => { const now = get(); if (!mine || now.some((v, n) => v !== mine[n])) was = now; mine = s > 0 ? to(was, s, flash) : was; set(mine); mine = get(); }; };
  const number = (of, key, to) => slot(() => [of[key]], ([v]) => { of[key] = v; }, ([was], s, flash) => [to(was, s, flash)]), hue = (one, k) => slot(() => one.value.toArray(), (v) => { one.value.fromArray(v); }, (was, s) => was.map((v, n) => mix(v, dust[n] * k, s)));
  const slots = [
    number(all.airy.value, "z", (was, s) => mix(was, 1 / SEES / (1 + 0.6 * (1 - all.airy.value.x)), s ** 3)), number(all.thins.value, "x", (was, s) => was * (1 - s)), hue(all.dustHigh, DARK.top), hue(all.dustLow, DARK.rim), hue(all.halo, DARK.warm),
    slot(() => all.sunTint.value.toArray(), (v) => { all.sunTint.value.fromArray(v); }, (was, s) => was.map((v) => v * (1 - 0.66 * s))), number(light, "intensity", (was, s, flash) => was * (1 - 0.72 * s) * (1 + 0.8 * flash)), number(dim, "intensity", (was, s, flash) => was * (1 - 0.35 * s) * (1 + flash)), number(scene, "environmentIntensity", (was, s, flash) => was * (1 - 0.6 * s) * (1 + flash)),
  ]; let last = [0, 0]; const put = () => { for (const one of slots) one(...last); };
  return { code: SEEN, bright: 1.35, set(s, flash) { last = [s, flash]; put(); }, put, again() {} };
};
/** `places` (layOut.js) as they lie round `own`, put where they are round `site`: the same objects, changed. `first`: a copy from when they were laid out. */
export const placedAt = (places, first, own, site, ground) => {
  const to = between(own, site), { x: a, z: b } = to.way(V(0, 0, -1)), yaw = Math.atan2(a, -b), put = (one, was) => { const p = to.at(V(was.x, was.y, was.z)); Object.assign(one, { x: p.x, z: p.z, y: ground(p.x, p.z), turn: was.turn + yaw }); };
  for (const [key, was] of Object.entries(first)) if (Array.isArray(was)) was.forEach((one, n) => put(places[key][n], one)); else put(places[key], was);
};

/** `walk`: walk/scene.js; `ball`: land/way.js; `heights`: open/real.js groundOfWorld's; `made`: join/which.js's description; `weather`: weather.js weatherOn's, `hour()`: what hour it is there (hourOf); `finds`: what there is to find, { kind: WHERE's, at: placeOfFinds', signal: fromOrbit.js's, had, keep(its): outings.js outingOn and what writes it }, or null; `rules`: stormRules; `calm`: he wants less that moves; `loud()`: how loud the game is, 0 to 1;
 *  `gone()`: nobody wants it any more; `settled()`: it lies there now, so that no stones may;
 *  `now()`: { site, lie, state, mode, me: who walks there or null, solids(x, z, r, y), floor(x, z, y), rover, beside(): a free place by his ship, shadows() }. */
export const createFindsHere = ({ walk, renderer, ball, heights, made: say, weather, hour, finds: to = null, rules, calm = false, loud = () => 1, now, gone = () => false, settled = () => {} }) => {
  const words = WORDS[to?.kind || weather.kind], stops = createStops({ besides: () => -9, height: (x, z) => now().lie.ground(x, z), towns: { say: null } }, () => 0, { drawn: createDrawn((name) => SHAPES[name][0](0.5)) }), dust = rgb(say.weather.colour), eye = { value: V() }, air = skyOf(walk, dust);
  let its = to?.had || null, work = null, own = null, first = null, places = null, bare = [], finds = null, matter = null, on = false, site = null, cards = [], broken = false; const sounds = createFindSounds({ loud });
  const lies = to && siteOn({ ...ball, ...to.at }), ship = { x: 0, y: 0, z: 0, turn: 0, vx: 0, vz: 0, air: false }, me = () => { const { me: him, state } = now(); return him || Object.assign(ship, { x: state.at.x, y: state.at.y, z: state.at.z }); }, aboard = () => now().mode !== "foot", far = () => { const { x, z } = me(); return places ? Math.hypot(places.hall.x - x, places.hall.z - z) : Infinity; };
  const into = {
    scene: walk.scene, all: { ...walk.all, eye }, air, land: { height: (x, z) => now().lie.ground(x, z), paint(x, z, y, k, out) { const c = now().lie.hue(x, z); out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; } }, ground: (x, z, y) => Math.max(now().lie.ground(x, z), y === undefined ? -Infinity : stops.floor(x, z, y)),
    solid: () => ({ add: stops.add, drop: stops.drop, clear: (x, z, r, y) => now().solids(x, z, r, y) }), shadows: () => now().shadows(), fit: (look) => { look.toneMapped = false; lit(look, walk.inAir); },
  };
  const his = {
    aboard: () => aboard() || Boolean(now().rover?.driving), safe: aboard, dust: (...at) => now().rover?.dust(...at),
    breaks: () => { const { rover, state } = now(); return [...(rover?.at && !rover.driving ? [{ x: rover.at.x, z: rover.at.z, r: 4 }] : []), ...(state.stage === "landed" ? [{ x: state.at.x, z: state.at.z, r: 11 }] : [])]; },
    home() { const { rover, beside } = now(); if (rover?.driving) rover.use(); const to = rover?.beside() || beside(); if (to) Object.assign(me(), to); },
  };
  const writes = () => { const { it } = finds.outing, next = { ...its, found: [...it.found], open: it.open, home: it.home }; if (next.found.length === its.found.length && next.open === its.open && next.home === its.home) return; its = next; to.keep(its); };
  const happened = (list) => { for (const what of list) { if (words.SAYS[what]) { const [head, body] = words.SAYS[what]; cards.push({ head, body }); } else if (what === "lit") cards.push(`${words.TOLD.lit}: ${finds.it.lit.filter(Boolean).length} of 3`); else if (what === "swept") cards.push(words.TOLD[now().rover?.at ? "swept" : "sweptShip"]); else if (what === "over") cards.push(words.TOLD[on && far() < GOES && !finds.outing.has("bones") ? "over" : "past"]); else if (words.TOLD[what]) cards.push(words.TOLD[what]); } if (on) writes(); };
  // The weather, over the whole planet.
  const outside = createOutside({ made: into, sky: skyOver({ weather, hour, site: () => now().site }), me, his, hue: say.weather.colour, rules, calm, sounds, high: () => (now().mode === "foot" ? 0 : Math.max(0, now().state.over || 0)), air }), home = () => { his.home(); const him = me(); Object.assign(him, { y: into.ground(him.x, him.z, him.y), vx: 0, vz: 0, vy: 0, air: false, up: 0 }); }; let ready = false; void joinsReady(renderer, walk.scene, walk.camera, { traverse: (take) => outside.storm.meshes.forEach(take) }, { gone }).then(() => { ready = true; sounds.wake(); });
  const make = function* (at) {
    let flat = null, laid = null; for (const [east, north] of ROUND) {
      const dy = (north * FURTHER) / (ball.r * ball.km * 1000) * DEG, lat = at.lat + dy, lng = at.lng + ((east * FURTHER) / (ball.r * ball.km * 1000) * DEG) / Math.cos(lat / DEG), up = siteOn({ ...ball, lng, lat }).up; own = siteOn({ ...ball, lng, lat, high: heights.at(up.x, up.y, up.z, 1.3, false).high }); flat = lieOn({ site: own, heights });
      laid = yield* layOutSlowly({ height: flat.far, sea: heights.sea > -8000 ? heights.sea - own.high : -1e9 }, { x: 0, z: 0, turn: at.turn / DEG }); if (laid) break;
    } if (!laid) return false;
    places = laid; first = structuredClone(laid); ({ site } = now()); placedAt(places, first, own, site, now().lie.ground); bare = bareFor(places); if (!its) its = { lng: at.lng, lat: at.lat, turn: at.turn, found: [], open: false, home: false }; yield;
    let came = false, fails = null; loadMatter(to.kind).then((is) => { if (gone()) is.dispose(); else matter = is; }, (error) => { fails = error; }).then(() => { came = true; }); while (!came) yield "wait"; if (fails) throw fails; for (const one of [matter.hue, matter.lean, matter.cut]) { renderer.initTexture(one); yield "wait"; }
    finds = createFinds({ made: into, matter, places, walker: { get me() { return me(); } }, his, hue: say.weather.colour, rules, had: its, sounds, outside, calm }); finds.group.visible = false; yield; yield* finds.work();
    came = false; void joinsReady(renderer, walk.scene, walk.camera, finds.group, { gone }).then(() => { came = true; }); while (!came) yield "wait";
    return true;
  };
  // (From orbit down to its ground it is made as soon as he comes near, so that it stands there before he does.)
  const begins = () => {
    if (!to || work || on || broken) return; const { state, site: from } = now(), up = upAt(from, me()).applyQuaternion(from.turn); if ((state.over || 0) > HIGHEST || siteOn({ ...ball, ...to.at }).up.angleTo(up) * ball.r * ball.km * 1000 > NEAR) return; work = make(to.at);
  };
  let last = 0; const goes = () => { const from = performance.now(), until = from + Math.max(SPENT, Math.min(150, (last ? from - last : 0) * PART)); last = from; while (work && performance.now() < until) { let step = null; try { step = work.next(); } catch (error) { console.warn("[finds]", error); broken = true; work = null; return; } if (step.done) { work = null; on = Boolean(step.value); if (on) { finds.group.visible = true; settled(); now().shadows(); } return; } if (step.value === "wait") return; } };
  return {
    get on() { return on; }, /** Where it lies, while he isn't through with it yet: { name, says, site: land/way.js's }, or null. */ get signal() { return to && !its?.home ? { name: to.signal.name, says: to.signal.says(), site: lies } : null; }, /** Where each thing lies now (layOut.js), and how it stands (outing.js). */ get places() { return places; }, get it() { return finds?.it; }, get sheltered() { return finds?.sheltered; }, height: (x, z) => into.ground(x, z),
    /** The weather there (outside.js). */ outside,
    /** One moment of it. */
    frame(dt) {
      if (!ready) return; begins(); if (work) goes(); const step = Math.min(0.1, dt), near = on && far() < GOES && now().state.stage === "landed"; if (on) finds.group.visible = far() < NEAR;
      const said = outside.step(step, { hears: !aboard(), more: near ? finds.heard() : {} }); if (said.includes("swept")) home(); happened(said); if (near) happened(finds.step(step)); else if (on) finds.rests(step);
    },
    /** E. Gives whether there was something to do. */
    use() { sounds.wake(); if (!on || aboard() || now().rover?.driving || !finds.offers()) return false; happened(finds.use()); return true; },
    /** What is to be read of it: { marks: [{ id, name, x, y, z }], offer: { does, can } or null, suit: { part, says } or null, aim, cards: what has happened since it was asked last }, or null. */
    told() {
      const says = cards; cards = []; const { strength, sheltered } = outside, { strain } = outside.suit.it, suit = !aboard() && (strain > 0.02 || strength > 0.5) ? { part: 1 - strain, says: strength > 0.5 ? (sheltered ? "Sheltered" : "In the open") : "" } : null, near = on && far() < GOES && now().state.stage === "landed"; if (!near && !says.length && !suit) return null;
      const offer = near && !aboard() && !now().rover?.driving ? finds.offers() : null, aim = near ? finds.outing.aim() : "";
      return { marks: near ? finds.outing.marks().map(({ id, kind: what, x, z }) => ({ id, name: words.MARKS[what], x, y: now().lie.ground(x, z) + 1.6, z })) : [], offer: offer && { can: offer.can, does: offer.can ? words.DOES[offer.kind] : words.DOES.asleep }, suit, aim: aim && desert.aimed(words.AIMS[aim], finds.due), cards: says };
    },
    /** Everything is counted from another place now. */
    from() { outside.asks(); if (!places || now().site === site) return; ({ site } = now()); placedAt(places, first, own, site, now().lie.ground); bare = bareFor(places); finds?.moved(); },
    /** Before a picture is drawn from `at`. */
    seen(at) { eye.value.copy(at); air.put(); },
    /** How far it is from there to where no stone may lie, in metres; and how high something stands there, for a ship. */
    off: (x, z) => bare.reduce((least, [a, b, r]) => Math.min(least, Math.hypot(x - a, z - b) - r + 4), 1e9), stands: (x, z) => (bare.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) ? 3 : 0),
    clear: (x, z, r, y) => (on ? stops.clear(x, z, r, y) : { x, z }), floor: (x, z, y) => (on ? stops.floor(x, z, y) : -Infinity),
    /** The ground shakes, or the wind, where his eyes are. */ shakes(at) { if (calm || aboard()) return; const t = performance.now() / 1000, s = (on && far() < GOES ? finds.shakes * 0.05 : 0) + (outside.sheltered ? 0 : outside.strength * 0.0175); if (s > 0.001) { at.x += Math.sin(t * 39) * s; at.y += Math.sin(t * 47 + 1) * s; } }, hush() { sounds.hush(); },
    dispose() { work = null; finds?.dispose(); outside.dispose(); sounds.dispose(); matter?.dispose(); },
  };
};
