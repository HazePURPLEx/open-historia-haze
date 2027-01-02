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
// How far round the world open ground may have gone on with the sun and still be the same, as an angle.
const NEAR_BY = 0.12;
// How far from a city still counts as having landed at it, in metres.
const AT_CITY = 1600;
// From how near the Earth he is asked where he wants to land, in metres, as long as he doesn't fly away from it; how high he has lifted off when the port is left behind; how long its people are waited for, in seconds; and how high over it he is in space then, in lengths of fly/.
const ASKED = 1e6, LEFT = 45, WAITS = 9, ABOVE = 70;
/** Whether the Sun goes on now: about eight times in a second, for with each step all shadows are thrown anew, and so often none is seen to jump. At once where the clock itself has jumped. `by`: how far it would go, as an angle; `passed`: seconds since it last did. */
export const goesOn = (by, passed) => by > 0.01 || (passed >= 0.12 && by > 1e-5);
/** `city(mark)`: { city, seed, near } of a place of his, `city` null for open ground; `hear`: as createFly's; `feet`, `folk`: scene.js createLanding's;
    `drives(homes)`: whether he may drive his rover there (`homes`: it is a place of his), scene.js createLanding's, or null;
    `seeks(place)`: what there is to find there, scene.js createLanding's, or null;
    `ports()`: the space ports of the Earth he can land at (port/list.js), or on the home of a people whose city he gets into by their station, that one (made/join/cities.js citiesAt): nobody flies down there either. Nor where he can land at a town (`town`) and nobody of his lives there (`only`); with places of his own that town stands beside the way down to them; `hour()`: what the clock says, with every part of a second in it (11.5 is half past eleven). The Sun stands by it over the place of his that he comes to, as it does for whoever walks there, and goes on with it. */
export const createDown = ({ canvas, calm = false, city, hear = () => {}, start = undefined, feet = null, folk = null, hour = null, ports = () => [], drives = () => null, seeks = () => null }) => {
  let fly = null, craft = null, made = null, skies = null, under = null, marks = [], own = null, next = null, on = false, size = [1, 1, 1], wants = "", since = 0, broken = false, lost = 0, lit = -1, stands = null, moved = false, first_ = true, goes = null, waited = 0, asks = false, free = false, making = 0, stood = null, passed = 0, tried = 0, refused = null, far = "";
  // (Where he has places of his those count, and the open ground only where he has none.)
  const those = (place) => { const all = place.marks.filter((one) => !one.dock), his = all.filter((one) => one.key !== place.place); return his.length ? his : all.slice(0, 1); };
  // (Where he is only on his way to it: how the light comes to that world.)
  const sunFar = new THREE.Vector3();
  const bars = () => made.world.look.bars, plain = (mark) => ({ seed: 0, near: "", ...city(mark, made.place) });
  const begun = (mark) => { const has = plain(mark), { city: its, seed, near } = has, landing = createLanding({ fly, on: fly.renderer, canvas, place: made, mark, city: its || cityOf({ plots: [], bars: bars() }), craft, calm, seed, near, painted: skies.painted, over: under, others: marks.filter((one) => one !== mark), hear, feet, folk, drives: drives(Boolean(its), made.place), seeks: seeks(made.place), lit: () => (far ? sunFar : fly.lit.sun), ...(start ? { start } : {}) }); landing.size(...size); return { landing, mark, homes: Boolean(its), has: JSON.stringify(has) }; };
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
  // Goes on with making the ground of `one`. Where something goes wrong with it, it is begun once more from the start, and if that fails too nobody can fly down there.
  // (He may be over it already, waiting for it: he must never hang there for something that doesn't come. `own` is in his flight again then, or a new one.)
  const work = (one) => {
    if (!one || one.landing.ready) return; const from = performance.now(); let fails = false; try { one.landing.prepare(SPENT); } catch (error) { console.warn("[landing]", error); fails = true; } making += (performance.now() - from) / 1000; if (!fails) return;
    if (one === next) { refused = next.mark; end(next); next = null; return; }
    const { mark } = own, down = on; if (down) own.landing.leave(); end(own); own = null; on = false; tried += 1; if (tried > 1) { broken = true; return; } own = begun(mark); if (down) { own.landing.begin(); on = true; }
  };
  const nearest = (at) => { const up = at.clone().normalize(); let best = null, off = Infinity; for (const one of marks) { const by = siteOn({ lng: one.lng, lat: one.lat, ...made.balls[0] }).up.angleTo(up); if (by < off) { off = by; best = one; } } return { mark: best, off: off * made.balls[0].r * made.balls[0].km * 1000 }; };
  // (Only once it has been the nearest for a moment: between two of them he would have both made again and again.)
  const settles = (mark, dt) => { if (mark.key !== wants) { wants = mark.key; since = 0; } since += dt; return since > STAYS; };
  // (A world that always shows its star the same side has it where it is; and over the Earth, by the clock of London, it stands where it truly does.)
  const sunNow = (place, by) => { lit = hour(); return place.sunOn ? place.sunOn(lit) : sunWay(lit).applyQuaternion(siteOn({ lng: by.lng, lat: by.lat, ...place.balls[0] }).turn); }, shines = () => { if (!hour || !made?.turns || !skies || hour() === lit) return; const to = sunNow(made, under); if (stood && !goesOn(to.angleTo(stood), passed)) return; stood = to.clone(); passed = 0; fly.lit.sun.copy(to); skies.sunAt(to); own?.landing.sunMoved(); next?.landing.sunMoved(); };
  // He comes to a world whose ground he has already, or that is being made: the same one, with the same places of his and the same light. (He has looked at the map, or it was begun while he was on his way.)
  const same = (place, first) => {
    if (!made?.world || !skies || !first || !place.world || place.place !== made.place) return false; const { maps, look, airless, made: say } = place.world, had = made.world, off = (a, b) => new THREE.Vector3(...onBall(a)).angleTo(new THREE.Vector3(...onBall(b))), says = ({ gone = "", giant, balls, turns, marks: all }, { look: its }) => JSON.stringify([gone, Boolean(turns), balls[0].r, balls[0].km, giant ? [giant.at, giant.pole].map((v) => v?.map((k) => Math.round(k / 40))) : 0, its, all.map(({ key, name, dock }) => [key, name, Boolean(dock)])]);
    if (maps.heights !== had.maps.heights || maps.base !== had.maps.base || airless !== had.airless || say !== had.made || says(place, { look }) !== says(made, had)) return false;
    // (Open ground that is looked for by where the sun stands may lie a little further on by now: he comes to where it was.)
    return place.marks.every((one, n) => off(one, made.marks[n]) < (say?.whole && one.key === place.place ? NEAR_BY : 1e-6));
  };
  const sameShip = (ship) => ship === craft || (Boolean(craft) && ship?.key === craft.key && JSON.stringify(ship.row) === JSON.stringify(craft.row));
  const drop = () => { end(next); end(own); own = next = null; on = false; wants = ""; goes = null; asks = false; tried = 0; refused = null; };
  return {
    get on() { return on; }, get landing() { return own?.landing || null; }, /** How long making the ground took of the last picture, in seconds. */ get making() { return making; }, get mark() { return own?.mark || null; }, get homes() { return Boolean(own?.homes); }, /** Whether real streets are to be seen: then their map is credited (Flight.jsx). */ get streets() { return on && Boolean(own?.landing.streets?.seen); },
    /** Before fly/ takes a world: the sky over it, the same as on its ground. (A planet that is made from a description he comes to where the sun stands low just then: made/join/arrive.js. The clock is still that of the first place on its map.) */
    dress(place) { const first = those(place)[0] || (place.place === "earth" && ports()[0]) || null; if (!place.world || !first) return { place, skies: null, first: null }; if (hour && place.turns) place.sun = sunNow(place, first).toArray(); if (place.world.made) { const [ball] = place.balls, { airless, seaTint, made: say } = place.world; Object.assign(place, byLowSun(place, () => groundOfWorld({ ...groundOf(place.world, null), radius: ball.r * ball.km * 1000, airless, seaTint, made: say }))); } const now = those(place)[0] || first; if (same(place, now)) { place.marks = made.marks; place.heavens = skies.sky; return { place, skies, first: under }; } const its = createSkies({ made: place, mark: first, bars: place.world.look.bars }); place.heavens = its.sky; return { place, skies: its, first }; },
    /** He is there: `dressed` is what dress() gave. The Sun is put where the clock has it with the next picture: fly/ may still have it where it was before that world was turned. (He steps into his ship where he left it: stands it on the ground there, that is where he begins.) */
arrive(from, ship, dressed) {
      const was = skies, keeps = Boolean(was) && dressed.skies === was && sameShip(ship); if (!keeps) drop(); else { end(next); next = null; goes = null; asks = false; wants = ""; refused = null; } fly = from; craft = ship; far = ""; ({ place: made, skies, first: under } = dressed); marks = skies ? those(made) : []; if (!keeps) broken = !skies; if (was !== skies) was?.dispose(); stands = first_ && !broken && !byStation() ? made.stands : null; first_ = false; lit = NaN; stood = null;
      // (His places there may have changed meanwhile.)
      if (own && (on || !marks.some(({ key }) => key === own.mark.key) || JSON.stringify(plain(own.mark)) !== own.has)) { end(own); own = null; on = false; } if (own) { own.mark = marks.find(({ key }) => key === own.mark.key); skies.sunAt(new THREE.Vector3(...made.sun)); own.landing.sunMoved(); }
    },
    /** He is on his way to a world, `dressed` as dress() gave it: its ground is begun meanwhile, and there for arrive(). */
    ahead(ship, dressed) { const { place, skies: its } = dressed, was = skies; if (was && was === its) return; drop(); craft = ship; made = place; skies = its; under = dressed.first; marks = its ? those(place) : []; broken = !its; was?.dispose(); far = place.place; sunFar.set(...(place.sun || [1, 0, 0])); lit = NaN; stood = null; },
    /** Which world that is, or "". */ get heads() { return far; },
    /** Goes on with it while his ship flies there by itself. */ makes() { making = 0; if (far && !broken) { own ||= begun(under); work(own); } },
    /** He has changed to another of his ships, up in space: the ground is made ready for that one. */
    ship(to) { craft = to; drop(); },
    size(...to) { size = to; own?.landing.size(...to); next?.landing.size(...to); },
    /** One picture, in space or down there (`alone`: how long the ship goes on where it flies by itself, fly/pace.js): what fly/ or scene.js tells, with `down` whether it is the second. */
    frame(dt, held, pointer, alone = dt) {
      making = 0; passed += dt; if (far) { const told = fly.frame(dt, held, pointer); this.makes(); return { ...told, down: false }; } shines(); if ((onEarth() || byStation()) && !broken) return overEarth(dt, held, pointer, alone);
      if (stands) {
        const [x, y, z] = onBall(stands), at = new THREE.Vector3(x, y, z).multiplyScalar(made.balls[0].r); own ||= begun(nearest(at).mark); try { own.landing.prepare(SPENT * 5); } catch (error) { console.warn("[landing]", error); broken = true; }
        if (broken) stands = null; else if (!own.landing.ready || !own.landing.near(at, 3)) { fly.renderer.setRenderTarget(null); fly.renderer.clear(); return { mode: "ship", stage: "waits", waits: true, speed: 0, high: 0, down: true }; } else { const { foot = null } = stands, other = own.landing.stand(stands, moved); moved = Boolean(other); stands = other; if (other) return { mode: "ship", stage: "waits", waits: true, speed: 0, high: 0, down: true }; on = true; /* (One picture with him in his ship first, which the next is drawn over: it sets the ship and its shadow on the ground.) */ if (foot) { own.landing.frame(0, {}, { x: 0, y: 0 }); own.landing.goOut(foot); } }
      }
      if (!on) {
        const told = fly.frame(dt, held, pointer); lost = Math.max(0, lost - dt); if (broken) return { ...told, down: false };
        const { mark } = nearest(fly.state.at); if (!own || (own.mark !== mark && settles(mark, dt))) { end(own); own = begun(mark); } work(own); if (broken) return { ...told, down: false, open: false };
        if (own.landing.goesDown()) { own.landing.begin(); on = true; } asks = Boolean(made) && asksNow(); /* (Beside a town the open ground isn't named: he can land there and at his own places.) */ const named = told.places && ports().length ? { places: told.places.filter(({ key }) => key !== made.place) } : null; return { ...told, ...named, down: false, open: !broken, lost: lost > 0, asks };
      }
      const { landing } = own; if (landing.state.stage === "landed" && landing.mode === "ship" && held.ahead) landing.rise(); const told = landing.frame(dt, held, pointer, alone); work(own); if (own?.landing !== landing) return on ? { ...told, down: true } : { ...fly.frame(0, held, pointer), down: false, open: false };
      if (told.out) { on = false; lost = told.lost ? 5 : 0; end(next); next = null; return { ...fly.frame(0, held, pointer), down: false, open: true, lost: lost > 0 }; }
      const { state, site } = landing, at = site.there(state.at), { mark, off } = nearest(at);
      if (landing.mode === "ship" && state.stage === "air" && landing.ready && mark !== own.mark && mark !== refused && off < OVER_TO) {
        if (!next && settles(mark, dt)) next = begun(mark); if (next && next.mark !== mark) { end(next); next = null; } work(next);
        if (next?.landing.near(at, state.over)) { landing.leave(); fly.gazing.set(landing.gazing); const was = own; own = next; next = null; own.landing.begin({ over: true }); end(was); return { ...own.landing.frame(0, held, pointer), down: true }; }
      } else if (next) { end(next); next = null; }
      return { ...told, down: true };
    },
    /** He has chosen one of the Earth's ports: it is made with the next pictures, and `on` once he stands in it. */
    land(port) { if (onEarth() && !broken && !on) { goes = port; waited = 0; } }, get comes() { return Boolean(goes); },
    /** Where his ship is down there: { key: the place of his it stands at, or "" out on open ground or in the air, lng, lat, turn (its nose, by the compass), landed }; null in space. */
    where() { if (stands) return { key: "", ...stands, landed: true }; if (!on) return null; const landed = own.landing.state.stage === "landed" || Boolean(own.landing.state.goal); /* (Called, it is as good as where it goes.) */ const { site, state } = own.landing, { x, y, z } = site.there(state.goal || state.at).normalize(), deg = 180 / Math.PI, home = landed && own.homes && nearest(new THREE.Vector3(x, y, z)); return { key: home && home.mark === own.mark && home.off < AT_CITY ? own.mark.key : "", lng: Math.atan2(x, z) * deg, lat: Math.asin(y) * deg, landed, turn: headingOf(state), called: Boolean(state.called) }; },
    /** Where he stands on foot down there: { lng, lat, turn }, or null. As `foot` of the place's `stands` he begins there again. */
    get stood() { return (on && own?.landing.stood) || null; },
    /** He leaves it as he is, for another world or another part of this one. */
    up() {
      stands = goes = null; if (!on) return; if (onEarth()) { const up = new THREE.Vector3(...onBall(own.mark)), east = new THREE.Vector3(up.z, 0, -up.x).normalize(), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), east.addScaledVector(up, 0.5), up)); own.landing.leave(); fly.rise({ at: up.multiplyScalar(made.balls[0].r + ABOVE), turn, way: new THREE.Vector3(), eyes: turn, burn: 0.5 }); end(own); own = null; on = false; return; }
      end(next); next = null; own.landing.leave(); on = false;
    },
    /** What E does. Gives "find" where he presses something there is to find, "out" as he gets out, "in" as he climbs in, "rover" as he gets into that or out of it, or "". */
    press() { if (!on) return ""; const { landing } = own, { mode, state } = landing; if (landing.press()) return "find"; if (landing.ride()) return "rover"; if (mode === "ship" && state.stage === "air") { if (!onEarth()) landing.land(); return ""; } if (mode === "ship" && state.stage === "landed") return landing.goOut() ? "out" : ""; return mode === "foot" && landing.goIn() ? "in" : ""; },
    /** His rover is set down beside his ship; and written down where he has driven it. */
    drop: () => on && own.landing.drop(), keepRover: () => { if (on) own.landing.keepRover(); },
    /** On foot he calls his ship to him: gives { far } or { why }, as scene.js calls has them; "earth": there it stays at its port. Null where he isn't on foot. */
    call() { if (!on || own.landing.mode !== "foot") return null; return onEarth() ? { why: "earth" } : own.landing.call(); },
    dispose() { drop(); skies?.dispose(); skies = null; },
  };
};
