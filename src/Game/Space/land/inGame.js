/*! Open Historia — down to the ground in the game he plays, and up again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Between fly/Flight.jsx and the way down (scene.js). It makes the ground of the world he flies round ready while he is still in space, about the place of his that is nearest, and
// changes from fly/'s flight to that one and back where the air begins. Flies he on to another place of his down there, that one is made beside it, and he comes over to it in the air.
// His stations aren't among them: Flight.jsx has its own way of docking there.
// The Earth is otherwise: nobody flies down to it. Near it he chooses a space port (port/list.js) and is in it, his ship on its field, with only the land round that port made (port/plain.js); and as he lifts off he is in space over it again.
import * as THREE from "three";
import { nearestPort, standsAt } from "../port/list.js";
import { landAt } from "../port/plain.js";
import { createLanding } from "./scene.js";
import { byLowSun } from "../made/join/arrive.js";
import { groundOf } from "../fly/oddWorld.js";
import { groundOfWorld } from "../open/real.js";
import { createSkies } from "./skies.js";
import { headingOf, siteOn } from "./way.js";
import { sunWay } from "../talk/night.js";
import { cityOf } from "../walk/plan.js";

const onBall = ({ lng, lat }) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
// How much of each picture goes into making the ground, in milliseconds; from how near he comes over to another place, in metres; and how long that has to be the nearest.
const SPENT = 5, OVER_TO = 250000, STAYS = 0.8;
// How far from a city still counts as having landed at it, in metres.
const AT_CITY = 1600;
// From how near the Earth he is asked where he wants to land, in metres, as long as he doesn't fly away from it; how high he has lifted off when the port is left behind; how long its people are waited for, in seconds; and how high over it he is in space then, in lengths of fly/.
const ASKED = 1e6, LEFT = 45, WAITS = 9, ABOVE = 70;
/** Whether the Sun goes on now: about eight times in a second, for with each step all shadows are thrown anew, and so often none is seen to jump. At once where the clock itself has jumped. `by`: how far it would go, as an angle; `passed`: seconds since it last did. */
export const goesOn = (by, passed) => by > 0.01 || (passed >= 0.12 && by > 1e-5);
/** `city(mark)`: { city, seed, near } of a place of his, `city` null for open ground; `hear`: as createFly's; `feet`, `folk`: scene.js createLanding's;
    `drives(homes)`: whether he may drive his rover there (`homes`: it is a place of his), scene.js createLanding's, or null;
    `ports()`: the space ports of the Earth he can land at (port/list.js), or on the home of a people whose city he gets into by their station, that one (made/join/cities.js citiesAt): nobody flies down there either. Nor where he can land at a town (`town`) and nobody of his lives there (`only`); with places of his own that town stands beside the way down to them; `hour()`: what the clock says, with every part of a second in it (11.5 is half past eleven). The Sun stands by it over the place of his that he comes to, as it does for whoever walks there, and goes on with it. */
export const createDown = ({ canvas, calm = false, city, hear = () => {}, start = undefined, feet = null, folk = null, hour = null, ports = () => [], drives = () => null }) => {
  let fly = null, craft = null, made = null, skies = null, under = null, marks = [], own = null, next = null, on = false, size = [1, 1, 1], wants = "", since = 0, broken = false, lost = 0, lit = -1, stands = null, moved = false, first_ = true, goes = null, waited = 0, asks = false, free = false, making = 0, stood = null, passed = 0;
  // (Where he has places of his those count, and the open ground only where he has none.)
  const those = (place) => { const all = place.marks.filter((one) => !one.dock), his = all.filter((one) => one.key !== place.place); return his.length ? his : all.slice(0, 1); };
  const bars = () => made.world.look.bars, plain = (mark) => ({ seed: 0, near: "", ...city(mark) });
  const begun = (mark) => { const { city: its, seed, near } = plain(mark), landing = createLanding({ fly, on: fly.renderer, canvas, place: made, mark, city: its || cityOf({ plots: [], bars: bars() }), craft, calm, seed, near, painted: skies.painted, over: under, others: marks.filter((one) => one !== mark), hear, feet, folk, drives: drives(Boolean(its)), ...(start ? { start } : {}) }); landing.size(...size); return { landing, mark, homes: Boolean(its) }; };
  // --- The Earth: a port, and the land round it
  const onEarth = () => made?.place === "earth", byStation = () => Boolean(made) && !onEarth() && ports().some(({ town, only }) => !town || only), portAt = (port) => { const { lng, lat, sea, port: its, launch } = port, landing = createLanding({ fly, on: fly.renderer, canvas, place: { ...made, world: { ...made.world, plain: { port: { lng, lat, ...(its || { launch }) }, sea, land: landAt(made.world.maps.base, port) } } }, mark: port, city: cityOf({ plots: [], bars: bars() }), craft, calm, painted: skies.painted, over: under, hear, feet, folk, ...(start ? { start } : {}) }); landing.size(...size); return { landing, mark: port, homes: false }; };
  // (Nothing is seen before all of it is there, its people as well: then it never stops while he looks round.)
  const comesTo = (dt) => {
    const at = standsAt(goes), [x, y, z] = onBall(at); own ||= portAt(goes); try { own.landing.prepare(SPENT * 6); } catch (error) { console.warn("[landing]", error); broken = true; } fly.renderer.setRenderTarget(null); fly.renderer.clear(); if (broken) { goes = null; end(own); own = null; return; }
    if (!own.landing.ready || !own.landing.near(new THREE.Vector3(x, y, z).multiplyScalar(made.balls[0].r), 3)) return; waited += dt; const peopled = own.landing.port?.all.map(({ people }) => !people || people.come()).every(Boolean) ?? true; if (!peopled && waited < WAITS) return; own.landing.stand(at); goes = null; on = true; free = false;
  };
  // (Near it, and not flying away from it.)
  const asksNow = () => { const { at, turn } = fly.state, { r, km } = made.balls[0], away = new THREE.Vector3(0, 0, -1).applyQuaternion(turn).dot(at.clone().normalize()), high = (at.length() - r) * km * 1000; return !broken && high < ASKED && away < (asks ? 0.4 : 0.2) && ports().length > 0; };
  const overEarth = (dt, held, pointer, alone) => {
    if (stands) { goes = nearestPort(ports(), stands); stands = null; waited = 0; } if (goes) comesTo(dt); if (goes) return { mode: "ship", stage: "waits", waits: true, speed: 0, high: 0, down: true };
    if (on) { const { landing } = own, { state } = landing; free ||= !held.ahead; if (free && state.stage === "landed" && landing.mode === "ship" && held.ahead) landing.rise(); const told = landing.frame(dt, held, pointer, alone); return { ...told, down: true, land: false, leaves: landing.mode === "ship" && (state.stage === "air" || (state.stage === "rising" && state.over > LEFT)) }; }
    const told = fly.frame(dt, held, pointer); asks = asksNow(); return { ...told, ...(onEarth() || !told.places ? {} : { places: told.places.filter((one) => one.dock) }), down: false, open: true, earth: true, asks };
  };
  const end = (one) => { one?.landing.dispose(); };
  const work = (one) => { if (!one || one.landing.ready) return; const from = performance.now(); try { one.landing.prepare(SPENT); } catch (error) { console.warn("[landing]", error); broken = true; } making += (performance.now() - from) / 1000; };
  const nearest = (at) => { const up = at.clone().normalize(); let best = null, off = Infinity; for (const one of marks) { const by = siteOn({ lng: one.lng, lat: one.lat, ...made.balls[0] }).up.angleTo(up); if (by < off) { off = by; best = one; } } return { mark: best, off: off * made.balls[0].r * made.balls[0].km * 1000 }; };
  // (Only once it has been the nearest for a moment: between two of them he would have both made again and again.)
  const settles = (mark, dt) => { if (mark.key !== wants) { wants = mark.key; since = 0; } since += dt; return since > STAYS; };
  // (A world that always shows its star the same side has it where it is; and over the Earth, by the clock of London, it stands where it truly does.)
  const sunNow = (place, by) => { lit = hour(); return place.sunOn ? place.sunOn(lit) : sunWay(lit).applyQuaternion(siteOn({ lng: by.lng, lat: by.lat, ...place.balls[0] }).turn); }, shines = () => { if (!hour || !made?.turns || !skies || hour() === lit) return; const to = sunNow(made, under); if (stood && !goesOn(to.angleTo(stood), passed)) return; stood = to.clone(); passed = 0; fly.lit.sun.copy(to); skies.sunAt(to); own?.landing.sunMoved(); next?.landing.sunMoved(); };
  const drop = () => { end(next); end(own); own = next = null; on = false; wants = ""; goes = null; asks = false; };
  return {
    get on() { return on; }, get landing() { return own?.landing || null; }, /** How long making the ground took of the last picture, in seconds. */ get making() { return making; }, get mark() { return own?.mark || null; }, get homes() { return Boolean(own?.homes); }, /** Whether real streets are to be seen: then their map is credited (Flight.jsx). */ get streets() { return on && Boolean(own?.landing.streets?.seen); },
    /** Before fly/ takes a world: the sky over it, the same as on its ground. (A planet that is made from a description he comes to where the sun stands low just then: made/join/arrive.js. The clock is still that of the first place on its map.) */
    dress(place) { const first = those(place)[0] || (place.place === "earth" && ports()[0]) || null; if (!place.world || !first) return { place, skies: null, first: null }; if (hour && place.turns) place.sun = sunNow(place, first).toArray(); if (place.world.made) { const [ball] = place.balls, { airless, seaTint, made: say } = place.world; Object.assign(place, byLowSun(place, () => groundOfWorld({ ...groundOf(place.world, null), radius: ball.r * ball.km * 1000, airless, seaTint, made: say }))); } const its = createSkies({ made: place, mark: first, bars: place.world.look.bars }); place.heavens = its.sky; return { place, skies: its, first }; },
    /** He is there: `dressed` is what dress() gave. The Sun is put where the clock has it with the next picture: fly/ may still have it where it was before that world was turned. (He steps into his ship where he left it: stands it on the ground there, that is where he begins.) */
    arrive(from, ship, dressed) { drop(); const was = skies; fly = from; craft = ship; ({ place: made, skies, first: under } = dressed); marks = skies ? those(made) : []; broken = !skies; was?.dispose(); stands = first_ && !broken && !byStation() ? made.stands : null; first_ = false; lit = NaN; stood = null; },
    /** He has changed to another of his ships, up in space: the ground is made ready for that one. */
    ship(to) { craft = to; drop(); },
    size(...to) { size = to; own?.landing.size(...to); next?.landing.size(...to); },
    /** One picture, in space or down there (`alone`: how long the ship goes on where it flies by itself, fly/pace.js): what fly/ or scene.js tells, with `down` whether it is the second. */
    frame(dt, held, pointer, alone = dt) {
      making = 0; passed += dt; shines(); if ((onEarth() || byStation()) && !broken) return overEarth(dt, held, pointer, alone);
      if (stands) {
        const [x, y, z] = onBall(stands), at = new THREE.Vector3(x, y, z).multiplyScalar(made.balls[0].r); own ||= begun(nearest(at).mark); try { own.landing.prepare(SPENT * 5); } catch (error) { console.warn("[landing]", error); broken = true; }
        if (broken) stands = null; else if (!own.landing.ready || !own.landing.near(at, 3)) { fly.renderer.setRenderTarget(null); fly.renderer.clear(); return { mode: "ship", stage: "waits", waits: true, speed: 0, high: 0, down: true }; } else { const other = own.landing.stand(stands, moved); moved = Boolean(other); stands = other; if (other) return { mode: "ship", stage: "waits", waits: true, speed: 0, high: 0, down: true }; on = true; }
      }
      if (!on) {
        const told = fly.frame(dt, held, pointer); lost = Math.max(0, lost - dt); if (broken) return { ...told, down: false };
        const { mark } = nearest(fly.state.at); if (!own || (own.mark !== mark && settles(mark, dt))) { end(own); own = begun(mark); } work(own);
        if (!broken && own.landing.goesDown()) { own.landing.begin(); on = true; } asks = Boolean(made) && asksNow(); /* (Beside a town the open ground isn't named: he can land there and at his own places.) */ const named = told.places && ports().length ? { places: told.places.filter(({ key }) => key !== made.place) } : null; return { ...told, ...named, down: false, open: !broken, lost: lost > 0, asks };
      }
      const { landing } = own; if (landing.state.stage === "landed" && landing.mode === "ship" && held.ahead) landing.rise(); const told = landing.frame(dt, held, pointer, alone); work(own);
      if (told.out) { on = false; lost = told.lost ? 5 : 0; end(next); next = null; return { ...fly.frame(0, held, pointer), down: false, open: true, lost: lost > 0 }; }
      const { state, site } = landing, at = site.there(state.at), { mark, off } = nearest(at);
      if (landing.mode === "ship" && state.stage === "air" && landing.ready && mark !== own.mark && off < OVER_TO) {
        if (!next && settles(mark, dt)) next = begun(mark); if (next && next.mark !== mark) { end(next); next = null; } work(next);
        if (next?.landing.near(at, state.over)) { landing.leave(); fly.gazing.set(landing.gazing); const was = own; own = next; next = null; own.landing.begin({ over: true }); end(was); return { ...own.landing.frame(0, held, pointer), down: true }; }
      } else if (next) { end(next); next = null; }
      return { ...told, down: true };
    },
    /** He has chosen one of the Earth's ports: it is made with the next pictures, and `on` once he stands in it. */
    land(port) { if (onEarth() && !broken && !on) { goes = port; waited = 0; } }, get comes() { return Boolean(goes); },
    /** Where his ship is down there: { key: the place of his it stands at, or "" out on open ground or in the air, lng, lat, turn (its nose, by the compass), landed }; null in space. */
    where() { if (stands) return { key: "", ...stands, landed: true }; if (!on) return null; const landed = own.landing.state.stage === "landed" || Boolean(own.landing.state.goal); /* (Called, it is as good as where it goes.) */ const { site, state } = own.landing, { x, y, z } = site.there(state.goal || state.at).normalize(), deg = 180 / Math.PI, home = landed && own.homes && nearest(new THREE.Vector3(x, y, z)); return { key: home && home.mark === own.mark && home.off < AT_CITY ? own.mark.key : "", lng: Math.atan2(x, z) * deg, lat: Math.asin(y) * deg, landed, turn: headingOf(state), called: Boolean(state.called) }; },
    /** He leaves it as he is, for another world or another part of this one. */
    up() {
      stands = goes = null; if (!on) return; if (onEarth()) { const up = new THREE.Vector3(...onBall(own.mark)), east = new THREE.Vector3(up.z, 0, -up.x).normalize(), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), east.addScaledVector(up, 0.5), up)); own.landing.leave(); fly.rise({ at: up.multiplyScalar(made.balls[0].r + ABOVE), turn, way: new THREE.Vector3(), eyes: turn, burn: 0.5 }); end(own); own = null; on = false; return; }
      end(next); next = null; own.landing.leave(); on = false;
    },
    /** What E does. Gives "out" as he gets out, "in" as he climbs in, "rover" as he gets into that or out of it, or "". */
    press() { if (!on) return ""; const { landing } = own, { mode, state } = landing; if (landing.ride()) return "rover"; if (mode === "ship" && state.stage === "air") { if (!onEarth()) landing.land(); return ""; } if (mode === "ship" && state.stage === "landed") return landing.goOut() ? "out" : ""; return mode === "foot" && landing.goIn() ? "in" : ""; },
    /** His rover is set down beside his ship; and written down where he has driven it. */
    drop: () => on && own.landing.drop(), keepRover: () => { if (on) own.landing.keepRover(); },
    /** On foot he calls his ship to him: gives { far } or { why }, as scene.js calls has them; "earth": there it stays at its port. Null where he isn't on foot. */
    call() { if (!on || own.landing.mode !== "foot") return null; return onEarth() ? { why: "earth" } : own.landing.call(); },
    dispose() { drop(); skies?.dispose(); skies = null; },
  };
};
