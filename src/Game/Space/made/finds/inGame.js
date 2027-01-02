/*! Open Historia — the finds of an empty planet on the ground of the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// land/scene.js has one of these on a planet with something to find (runtime/space/age/outings.js WHERE). What there is to do, and how it looks, is onMade.js; this puts it on the round world of the game: near the place
// where his ship first stood on open ground, always the same spot afterwards, counted from wherever everything is counted from (land/way.js), in the game's own sky, among its stones, with his ship and his rover to hide behind.
// All of it is made a little with every picture, while he gets out of his ship.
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
import { SHAPES } from "./shapes.js";
import { createFindSounds } from "./sound.js";
import { DARK, SEES } from "./storm.js";

const WORDS = { desert }, V = (...at) => new Vector3(...at), DEG = 180 / Math.PI;
// From how near it is there at all, and from how near what happens there goes on, in metres; and how much of each picture goes into making it: so many milliseconds, or that part of a picture that takes longer.
const NEAR = 6000, GOES = 2500, SPENT = 4, PART = 0.12;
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

/** `walk`: walk/scene.js; `ball`: land/way.js; `heights`: open/real.js groundOfWorld's; `made`: join/which.js's description; `kind`: WHERE's; `had`, `keep(its)`: outings.js outingOn and what writes it; `rules`: stormRules; `calm`: he wants less that moves; `loud()`: how loud the game is, 0 to 1;
 *  `gone()`: nobody wants it any more; `settled()`: it lies there now, so that no stones may;
 *  `now()`: { site, lie, state, mode, me: who walks there or null, solids(x, z, r, y), floor(x, z, y), rover, beside(): a free place by his ship, shadows() }. */
export const createFindsHere = ({ walk, renderer, ball, heights, made: say, kind, had, keep, rules, calm = false, loud = () => 1, now, gone = () => false, settled = () => {} }) => {
  const words = WORDS[kind], stops = createStops({ besides: () => -9, height: (x, z) => now().lie.ground(x, z), towns: { say: null } }, () => 0, { drawn: createDrawn((name) => SHAPES[name][0](0.5)) }), dust = rgb(say.weather.colour), eye = { value: V() }, air = skyOf(walk, dust);
  let its = had, work = null, own = null, first = null, places = null, bare = [], finds = null, matter = null, on = false, tried = false, site = null, cards = [], broken = false;
  const ship = { x: 0, y: 0, z: 0, turn: 0, vx: 0, vz: 0, air: false }, me = () => { const { me: him, state } = now(); return him || Object.assign(ship, { x: state.at.x, y: state.at.y, z: state.at.z }); }, aboard = () => now().mode !== "foot", far = () => { const { x, z } = me(); return places ? Math.hypot(places.hall.x - x, places.hall.z - z) : Infinity; };
  const into = {
    scene: walk.scene, all: { ...walk.all, eye }, air, land: { height: (x, z) => now().lie.ground(x, z), paint(x, z, y, k, out) { const c = now().lie.hue(x, z); out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; } }, ground: (x, z, y) => Math.max(now().lie.ground(x, z), y === undefined ? -Infinity : stops.floor(x, z, y)),
    solid: () => ({ add: stops.add, drop: stops.drop, clear: (x, z, r, y) => now().solids(x, z, r, y) }), shadows: () => now().shadows(), fit: (look) => { look.toneMapped = false; lit(look, walk.inAir); },
  };
  const his = {
    aboard: () => aboard() || Boolean(now().rover?.driving), safe: aboard, dust: (...at) => now().rover?.dust(...at),
    breaks: () => { const { rover, state } = now(); return [...(rover?.at && !rover.driving ? [{ x: rover.at.x, z: rover.at.z, r: 4 }] : []), ...(state.stage === "landed" ? [{ x: state.at.x, z: state.at.z, r: 11 }] : [])]; },
    home() { const { rover, beside } = now(); if (rover?.driving) rover.use(); const to = rover?.beside() || beside(); if (to) Object.assign(me(), to); },
  };
  const writes = () => { const { it } = finds.outing, next = { ...its, found: [...it.found], open: it.open, home: it.home }; if (next.found.length === its.found.length && next.open === its.open && next.home === its.home) return; its = next; keep(its); };
  const happened = (list) => { for (const what of list) { if (words.SAYS[what]) { const [head, body] = words.SAYS[what]; cards.push({ head, body }); } else if (what === "lit") cards.push(`${words.TOLD.lit}: ${finds.it.lit.filter(Boolean).length} of 3`); else if (what === "swept") cards.push(words.TOLD[now().rover?.at ? "swept" : "sweptShip"]); else if (words.TOLD[what]) cards.push(words.TOLD[what]); } writes(); };
  const make = function* (at) {
    const up = siteOn({ ...ball, ...at }).up; own = siteOn({ ...ball, ...at, high: heights.at(up.x, up.y, up.z, 1.3, false).high }); const flat = lieOn({ site: own, heights }), { lie, site: from } = now(), to = between(own, from);
    const laid = yield* layOutSlowly({ height: flat.far, sea: heights.sea > -8000 ? heights.sea - own.high : -1e9, free: (x, z) => { const p = to.at(V(x, 0, z)); return lie.keepOff(p.x, p.z) > 40; } }, { x: 0, z: 0, turn: at.turn / DEG }); if (!laid) return false;
    places = laid; first = structuredClone(laid); ({ site } = now()); placedAt(places, first, own, site, now().lie.ground); bare = bareFor(places); if (!its) { its = { ...at, found: [], open: false, home: false }; keep(its); } yield;
    let came = false, fails = null; loadMatter(kind).then((is) => { if (gone()) is.dispose(); else matter = is; }, (error) => { fails = error; }).then(() => { came = true; }); while (!came) yield "wait"; if (fails) throw fails; for (const one of [matter.hue, matter.lean, matter.cut]) { renderer.initTexture(one); yield "wait"; }
    finds = createFinds({ made: into, matter, places, walker: { get me() { return me(); } }, his, hue: say.weather.colour, wind: say.weather.wind[0], rules, had: its, sounds: createFindSounds({ loud }), calm }); finds.group.visible = false; yield; yield* finds.work();
    came = false; void joinsReady(renderer, walk.scene, walk.camera, { traverse: (take) => { finds.group.traverse(take); finds.storm.meshes.forEach(take); } }, { gone }).then(() => { came = true; }); while (!came) yield "wait";
    return true;
  };
  const begins = () => {
    const { state } = now(); if (work || on || broken) return; if (state.stage === "air") { tried = false; return; } if (state.stage !== "landed" || tried) return; tried = true;
    const up = upAt(now().site, state.at).applyQuaternion(now().site.turn), here = { lng: Math.atan2(up.x, up.z) * DEG, lat: Math.asin(Math.max(-1, Math.min(1, up.y))) * DEG, turn: 0 };
    if (its) { const [a, b] = [siteOn({ ...ball, ...its }).up, up]; if (a.angleTo(b) * ball.r * ball.km * 1000 > NEAR) return; } work = make(its || here);
  };
  let last = 0; const goes = () => { const from = performance.now(), until = from + Math.max(SPENT, Math.min(150, (last ? from - last : 0) * PART)); last = from; while (work && performance.now() < until) { let step = null; try { step = work.next(); } catch (error) { console.warn("[finds]", error); broken = true; work = null; return; } if (step.done) { work = null; on = Boolean(step.value); if (on) { finds.group.visible = true; finds.sounds.wake(); settled(); now().shadows(); } return; } if (step.value === "wait") return; } };
  return {
    get on() { return on; }, /** Where each thing lies now (layOut.js), and how it stands (outing.js). */ get places() { return places; }, get it() { return finds?.it; }, get sheltered() { return finds?.sheltered; }, height: (x, z) => into.ground(x, z),
    /** One moment of it. */
    frame(dt) {
      begins(); if (work) goes(); if (!on) return; const off = far(); finds.group.visible = off < NEAR; if (off > GOES || now().state.stage !== "landed") { finds.rests(dt); return; }
      happened(finds.step(Math.min(0.1, dt)));
    },
    /** E. Gives whether there was something to do. */
    use() { if (!on || aboard() || now().rover?.driving || !finds.offers()) return false; finds.sounds.wake(); happened(finds.use()); return true; },
    /** What is to be read of it: { marks: [{ id, name, x, y, z }], offer: { does, can } or null, suit: { part, says } or null, aim, cards: what has happened since it was asked last }, or null. */
    told() {
      const says = cards; cards = []; if (!on || far() > GOES || now().state.stage !== "landed") return says.length ? { marks: [], offer: null, suit: null, aim: "", cards: says } : null; const offer = aboard() || now().rover?.driving ? null : finds.offers(), { strain, strength } = finds.it;
      return { marks: finds.outing.marks().map(({ id, kind: what, x, z }) => ({ id, name: words.MARKS[what], x, y: now().lie.ground(x, z) + 1.6, z })), offer: offer && { can: offer.can, does: offer.can ? words.DOES[offer.kind] : words.DOES.asleep }, suit: strain > 0.02 || strength > 0.5 ? { part: 1 - strain, says: strength > 0.5 ? (finds.sheltered ? "Sheltered" : "In the open") : "" } : null, aim: words.AIMS[finds.outing.aim()], cards: says };
    },
    /** Everything is counted from another place now. */
    from() { if (!places || now().site === site) return; ({ site } = now()); placedAt(places, first, own, site, now().lie.ground); bare = bareFor(places); finds?.moved(); },
    /** Before a picture is drawn from `at`. */
    seen(at) { eye.value.copy(at); if (on) air.put(); },
    /** How far it is from there to where no stone may lie, in metres; and how high something stands there, for a ship. */
    off: (x, z) => bare.reduce((least, [a, b, r]) => Math.min(least, Math.hypot(x - a, z - b) - r + 4), 1e9), stands: (x, z) => (bare.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) ? 3 : 0),
    clear: (x, z, r, y) => (on ? stops.clear(x, z, r, y) : { x, z }), floor: (x, z, y) => (on ? stops.floor(x, z, y) : -Infinity),
    /** The ground shakes, or the wind, where his eyes are. */ shakes(at) { if (!on || calm || aboard() || far() > GOES) return; const t = performance.now() / 1000, s = finds.shakes * 0.05 + (finds.sheltered ? 0 : finds.it.strength * 0.0175); if (s > 0.001) { at.x += Math.sin(t * 39) * s; at.y += Math.sin(t * 47 + 1) * s; } }, hush() { finds?.sounds.hush(); },
    dispose() { work = null; finds?.dispose(); matter?.dispose(); },
  };
};
