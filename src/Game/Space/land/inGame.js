/*! Open Historia — down to the ground in the game he plays, and up again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Between fly/Flight.jsx and the way down (scene.js). It makes the ground of the world he flies round ready while he is still in space, about the place of his that is nearest, and
// changes from fly/'s flight to that one and back where the air begins. Flies he on to another place of his down there, that one is made beside it, and he comes over to it in the air.
// His stations aren't among them: Flight.jsx has its own way of docking there.
import * as THREE from "three";
import { createLanding } from "./scene.js";
import { createSkies } from "./skies.js";
import { headingOf, siteOn } from "./way.js";
import { sunWay } from "../talk/night.js";
import { cityOf } from "../walk/plan.js";

const onBall = ({ lng, lat }) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
// How much of each picture goes into making the ground, in milliseconds; from how near he comes over to another place, in metres; and how long that has to be the nearest.
const SPENT = 5, OVER_TO = 250000, STAYS = 0.8;
// How far from a city still counts as having landed at it, in metres.
const AT_CITY = 1600;
/** `city(mark)`: { city, seed, near } of a place of his, `city` null for open ground; `hear`: as createFly's; `feet`, `folk`: scene.js createLanding's;
    `hour()`: what the clock says (11.5 is half past eleven). The Sun stands by it over the place of his that he comes to, as it does for whoever walks there, and goes on with it. */
export const createDown = ({ canvas, calm = false, city, hear = () => {}, start = undefined, feet = null, folk = null, hour = null }) => {
  let fly = null, craft = null, made = null, skies = null, under = null, marks = [], own = null, next = null, on = false, size = [1, 1, 1], wants = "", since = 0, broken = false, lost = 0, lit = -1, stands = null, first_ = true;
  // (Where he has places of his those count, and the open ground only where he has none.)
  const those = (place) => { const all = place.marks.filter((one) => !one.dock), his = all.filter((one) => one.key !== place.place); return his.length ? his : all.slice(0, 1); };
  const bars = () => made.world.look.bars, plain = (mark) => ({ seed: 0, near: "", ...city(mark) });
  // (His space port and his launch site on the Earth: the ground is made with them wherever he comes down.)
  const portsHere = () => marks.flatMap(({ lng, lat, port, launch }) => (port ? [{ lng, lat, ...port }] : launch ? [{ lng, lat, launch }] : []));
  const begun = (mark) => { const { city: its, seed, near } = plain(mark), landing = createLanding({ fly, on: fly.renderer, canvas, place: made, mark, city: its || cityOf({ plots: [], bars: bars() }), craft, calm, seed, near, painted: skies.painted, over: under, others: marks.filter((one) => one !== mark), ports: portsHere(), hear, feet, folk, ...(start ? { start } : {}) }); landing.size(...size); return { landing, mark, homes: Boolean(its) }; };
  const end = (one) => { one?.landing.dispose(); };
  const work = (one) => { if (!one || one.landing.ready) return; try { one.landing.prepare(SPENT); } catch (error) { console.warn("[landing]", error); broken = true; } };
  const nearest = (at) => { const up = at.clone().normalize(); let best = null, off = Infinity; for (const one of marks) { const by = siteOn({ lng: one.lng, lat: one.lat, ...made.balls[0] }).up.angleTo(up); if (by < off) { off = by; best = one; } } return { mark: best, off: off * made.balls[0].r * made.balls[0].km * 1000 }; };
  // (Only once it has been the nearest for a moment: between two of them he would have both made again and again.)
  const settles = (mark, dt) => { if (mark.key !== wants) { wants = mark.key; since = 0; } since += dt; return since > STAYS; };
  // (A world that always shows its star the same side has it where it is; and over the Earth, by the clock of London, it stands where it truly does.)
  const sunNow = (place, by) => { lit = hour(); return place.sunOn ? place.sunOn(lit) : sunWay(lit).applyQuaternion(siteOn({ lng: by.lng, lat: by.lat, ...place.balls[0] }).turn); }, shines = () => { if (!hour || !made?.turns || !skies || hour() === lit) return; const to = sunNow(made, under); fly.lit.sun.copy(to); skies.sunAt(to); own?.landing.sunMoved(); next?.landing.sunMoved(); };
  const drop = () => { end(next); end(own); own = next = null; on = false; wants = ""; };
  return {
    get on() { return on; }, get landing() { return own?.landing || null; }, /** Whether the ground is still being made: pictures come slower for that while. */ get busy() { return Boolean((own && !own.landing.ready) || next); }, get mark() { return own?.mark || null; }, get homes() { return Boolean(own?.homes); }, /** Whether real streets are to be seen: then their map is credited (Flight.jsx). */ get streets() { return on && Boolean(own?.landing.streets?.seen); },
    /** Before fly/ takes a world: the sky over it, the same as on its ground. */
    dress(place) { const [first] = those(place); if (!place.world || !first) return { place, skies: null, first: null }; if (hour && place.turns) place.sun = sunNow(place, first).toArray(); const its = createSkies({ made: place, mark: first, bars: place.world.look.bars }); place.heavens = its.sky; return { place, skies: its, first }; },
    /** He is there: `dressed` is what dress() gave. The Sun is put where the clock has it with the next picture: fly/ may still have it where it was before that world was turned. (He steps into his ship where he left it: stands it on the ground there, that is where he begins.) */
    arrive(from, ship, dressed) { drop(); const was = skies; fly = from; craft = ship; ({ place: made, skies, first: under } = dressed); marks = skies ? those(made) : []; broken = !skies; was?.dispose(); stands = first_ && !broken ? made.stands : null; first_ = false; lit = NaN; },
    /** He has changed to another of his ships, up in space: the ground is made ready for that one. */
    ship(to) { craft = to; drop(); },
    size(...to) { size = to; own?.landing.size(...to); next?.landing.size(...to); },
    /** One picture, in space or down there: what fly/ or scene.js tells, with `down` whether it is the second. */
    frame(dt, held, pointer) {
      shines();
      if (stands) {
        const [x, y, z] = onBall(stands), at = new THREE.Vector3(x, y, z).multiplyScalar(made.balls[0].r); own ||= begun(nearest(at).mark); try { own.landing.prepare(SPENT * 5); } catch (error) { console.warn("[landing]", error); broken = true; }
        if (broken) stands = null; else if (!own.landing.ready || !own.landing.near(at, 3)) { fly.renderer.setRenderTarget(null); fly.renderer.clear(); return { mode: "ship", stage: "waits", waits: true, speed: 0, high: 0, down: true }; } else { own.landing.stand(stands); stands = null; on = true; }
      }
      if (!on) {
        const told = fly.frame(dt, held, pointer); lost = Math.max(0, lost - dt); if (broken) return { ...told, down: false };
        const { mark } = nearest(fly.state.at); if (!own || (own.mark !== mark && settles(mark, dt))) { end(own); own = begun(mark); } work(own);
        if (!broken && own.landing.goesDown()) { own.landing.begin(); on = true; } return { ...told, down: false, open: !broken, lost: lost > 0 };
      }
      const { landing } = own; if (landing.state.stage === "landed" && landing.mode === "ship" && held.ahead) landing.rise(); const told = landing.frame(dt, held, pointer); work(own);
      if (told.out) { on = false; lost = told.lost ? 5 : 0; end(next); next = null; return { ...fly.frame(0, held, pointer), down: false, open: true, lost: lost > 0 }; }
      const { state, site } = landing, at = site.there(state.at), { mark, off } = nearest(at);
      if (landing.mode === "ship" && state.stage === "air" && landing.ready && mark !== own.mark && off < OVER_TO) {
        if (!next && settles(mark, dt)) next = begun(mark); if (next && next.mark !== mark) { end(next); next = null; } work(next);
        if (next?.landing.near(at, state.over)) { landing.leave(); fly.gazing.set(landing.gazing); const was = own; own = next; next = null; own.landing.begin({ over: true }); end(was); return { ...own.landing.frame(0, held, pointer), down: true }; }
      } else if (next) { end(next); next = null; }
      return { ...told, down: true };
    },
    /** Where his ship is down there: { key: the place of his it stands at, or "" out on open ground or in the air, lng, lat, turn (its nose, by the compass), landed }; null in space. */
    where() { if (stands) return { key: "", ...stands, landed: true }; if (!on) return null; const landed = own.landing.state.stage === "landed"; const { site, state } = own.landing, { x, y, z } = site.there(state.at).normalize(), deg = 180 / Math.PI, home = landed && own.homes && nearest(new THREE.Vector3(x, y, z)); return { key: home && home.mark === own.mark && home.off < AT_CITY ? own.mark.key : "", lng: Math.atan2(x, z) * deg, lat: Math.asin(y) * deg, landed, turn: headingOf(state) }; },
    /** He leaves it as he is, for another world or another part of this one. */
    up() { stands = null; if (!on) return; end(next); next = null; own.landing.leave(); on = false; },
    /** What E does. Gives "out" as he gets out, "in" as he climbs in, or "". */
    press() { if (!on) return ""; const { landing } = own, { mode, state } = landing; if (mode === "ship" && state.stage === "air") { landing.land(); return ""; } if (mode === "ship" && state.stage === "landed") return landing.goOut() ? "out" : ""; return mode === "foot" && landing.goIn() ? "in" : ""; },
    dispose() { drop(); skies?.dispose(); skies = null; },
  };
};
