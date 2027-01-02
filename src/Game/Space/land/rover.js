/*! Open Historia — the rover from his ship, on the ground of the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// scene.js has one where he may use it. How it drives, looks and leaves dust is drive/'s; this puts it into the world as the game has it: on the very triangles that are drawn, against stones, his ship, houses and people, in the
// game's light and air, from one place everything is counted from to the next (way.js), beside his ship as he sets it down, and where he left it when he comes back.
import * as THREE from "three";
import { createFloor } from "../drive/floor.js";
import runabout from "../drive/kinds/runabout.js";
import { createRide } from "../drive/ride.js";
import { lit } from "../human/shaped.js";
import { DOME } from "../walk/plan.js";
import { FAR, SKY } from "../walk/air.js";
import { between, FOOT, siteOn, upAt } from "./way.js";

const V = (...at) => new THREE.Vector3(...at), DEG = 180 / Math.PI;
// What made/look.js AIR says there, said with the game's own sky. (By night no sun lights the dust.)
const AIR = `uniform vec3 eye;uniform sampler2D grain;${SKY}${FAR}vec3 hazed(vec3 c,vec3 at){return seenFar(c,at,eye);}vec3 shown(vec3 c){return c;}\n#define sunlit (sunTint*smoothstep(-.05,.10,toSun.y))\n#define rim (dustLow*airy.y)\n`;
// It is there from so near, in metres; so far from his ship it is set down, from the hull; so far it rolls; and the colour of the ground, for its dust, is asked anew after so many metres.
const NEAR = 4000, BESIDE = [3.2, 4.6, 6.2], ROLLS = 2.6, HUES = 4;
// (It is let down from the hull, so high up.)
const RISES = 1.1;

/** `walk`: walk/scene.js; `ball`: the world in fly/'s measures, `place`: its key; `gravity`; `dust`: "#rrggbb"; `airy`; `base`: where public/ is; `kept`: where it stands by the save, runtime/space/age/rover.js, or null; `keep(where)`: it stands there now, or is aboard (null).
 *  `now()`: { site, lie, state, standing, outdoors, city, solids(x, z, r, y): somebody so wide put out of all that is solid but `outdoors`' own stones, people(): [{ x, z, health }], shadows() }, as scene.js has them at the moment. */
export const createRover = async ({ kind = runabout, walk, ball, place, gravity, dust, airy, base = import.meta.env?.BASE_URL || "/", kept, keep, now }) => {
  const { all } = walk; let close = false, out = kept, on = null, flown = false, rolling = 0;
  // --- What it drives on and into
  const walls = (x, y, z, tell) => {
    const { site, city, solids, people } = now(); if (site.home) for (const one of city.domes) { const dx = x - one.x, dz = z - one.z, d = Math.hypot(dx, dz), deep = DOME * 1.02 - d; if (deep > 0 && d > 1e-3) tell(dx / d, 0, dz / d, deep); }
    if (!close) return; const to = solids(x, z, 0.06, ride.car.y - kind.weight.middle), dx = to.x - x, dz = to.z - z, d = Math.hypot(dx, dz); if (d > 1e-5) tell(dx / d, 0, dz / d, d);
    for (const one of people()) { const px = x - one.x, pz = z - one.z, l = Math.hypot(px, pz); if (one.health > 0 && l < 0.4 && l > 1e-3) tell(px / l, 0, pz / l, 0.4 - l); }
  };
  const stones = { near: (x, z, tell) => now().outdoors.nearby?.(x, z, tell) }, floor = createFloor(null, stones, { on: (x, z) => now().lie.ground(x, z), water: (x, z) => now().lie.sea(x, z), walls });
  const hues = new Map(), paint = (x, z, to) => { const key = `${Math.round(x / HUES)},${Math.round(z / HUES)}`; let hue = hues.get(key); if (!hue) { if (hues.size > 400) hues.clear(); hue = now().lie.hue(x, z); hues.set(key, hue); } to[0] = hue[0]; to[1] = hue[1]; to[2] = hue[2]; };
  const clear = (x, z, r, y) => { const { outdoors, solids } = now(), a = solids(x, z, r, y); return outdoors.nearby ? outdoors.clear(a.x, a.z, r, y) : a; };
  const ride = await createRide({ kind, at: { x: 0, z: 0, yaw: 0 }, gravity, base, place: { floor, clear, scene: walk.scene, fit: (m) => lit(m, walk.inAir), dust, worn: airy ? 0.6 : 0.45, airy, air: { uniforms: all, code: AIR }, paint, shadows: () => now().shadows() } });

  // --- Where it stands: on the world, and here
  const world = () => { const { site } = now(), { car } = ride, up = upAt(site, car).applyQuaternion(site.turn), its = { lng: Math.atan2(up.x, up.z) * DEG, lat: Math.asin(Math.max(-1, Math.min(1, up.y))) * DEG }, [a, , c] = ride.ahead, way = between(site, siteOn({ ...its, ...ball })).way(V(a, 0, c)); return { ...its, turn: Math.atan2(way.x, -way.z) * DEG }; };
  const ship = () => { const { site, state } = now(), up = upAt(site, state.at).applyQuaternion(site.turn); return { lng: Math.atan2(up.x, up.z) * DEG, lat: Math.asin(Math.max(-1, Math.min(1, up.y))) * DEG }; };
  // (Straight up from there, as high as the ground is: a hill far from where all is counted from leans, and its top lies metres beside its foot.)
  const here = ({ lng, lat, turn }) => { const { site } = now(), to = between(siteOn({ lng, lat, ...ball, high: site.high }), site); let p = to.at(V()), high = 0; for (let n = 0; n < 4; n += 1) { high += now().lie.ground(p.x, p.z) - p.y; p = to.at(V(0, high, 0)); } const { x, z } = p, way = to.way(V(Math.sin(turn / DEG), 0, -Math.cos(turn / DEG))); return { x, z, yaw: Math.atan2(way.x, way.z) }; };
  const writes = () => { if (out) { out = { ...out, ...world() }; keep(out); } };
  const aboard = () => { if (!out) return; out = null; on = null; keep(null); };

  // --- Out of the ship: on level ground beside it, with nothing there, on his side of it if it can be
  const level = (x, z, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw), h = floor.ground(x, z); let most = 0; for (let a = -1.2; a <= 1.2; a += 0.6) for (let b = -2; b <= 2; b += 0.8) { const px = x + a * c + b * s, pz = z - a * s + b * c; most = Math.max(most, Math.abs(floor.top(px, pz, 1e9) - h)); if (floor.wet(px, pz)) most = 99; } return most; };
  const free = (x, z, r) => { const to = clear(x, z, r, floor.ground(x, z)); return Math.hypot(to.x - x, to.z - z) < 1e-6; };
  const beside = (me) => {
    const { state, standing } = now(), from = Math.atan2(me.x - state.at.x, me.z - state.at.z); let best = null;
    for (const far of BESIDE) { for (let n = 0; n < 16; n += 1) { const way = from + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (Math.PI / 8), long = standing.half * FOOT + far, x = state.at.x + Math.sin(way) * long, z = state.at.z + Math.cos(way) * long, off = Math.hypot(x - me.x, z - me.z); if (off < 2.6 || !free(x, z, 1.5) || !free(x + Math.sin(way) * 1.1, z + Math.cos(way) * 1.1, 1.3)) continue; const lean = level(x, z, way), much = lean + off * 0.03; if (lean < 0.7 && (!best || much < best.much)) best = { x, z, yaw: way, much }; } if (best) break; }
    return best;
  };
  return {
    kind, /** His ship has come to him, called, without it (call.js): it still belongs to that one, where it stands now. */ follows() { if (out) out = { ...out, from: ship() }; }, get driving() { return ride.driving; }, get out() { return Boolean(out); }, /** Where it is, or null while it is aboard or far away. */ get at() { return on ? ride.car : null; },
    /** Everything is counted from another place now, and this is the way there (way.js `between`). */
    moved(to) { hues.clear(); if (!on) return; ride.moved(to); on = now().site; },
    /** One picture: it is there or not, and rolls on by itself. */
    frame(dt, stage) {
      if (stage === "air" || stage === "rising") flown = true; else if (stage === "landed" && flown) { flown = false; aboard(); }
      const { site } = now(); if (on && on !== site) { on = null; hues.clear(); }
      if (out && !on) { const to = here(out), { at } = now().state; if (Math.hypot(to.x - at.x, to.z - at.z) < NEAR || ride.driving) { ride.put(to); on = site; } } ride.shown(Boolean(out && on)); if (!on || ride.driving) return;
      if (rolling > 0) { rolling -= dt; if (rolling <= 0) ride.alone(null); } const did = ride.rolls; close = did; ride.step(dt, {}); if (did && !ride.rolls) writes();
    },
    /** Somebody walks here (walk/walker.js), or nobody any more: gives the walker as the keys and the mouse move him, on his feet or driving. */
    rides(walker) {
      if (!walker) { if (ride.driving) writes(); ride.rider(null); return null; } ride.rider(walker);
      return { me: walker.me, /** Whether he drives, and what that sounds like (arms/sounds.js `engine`). */ get rides() { return ride.driving; },
        get sound() { if (!ride.driving) return null; const { hum: [low, high], loud, rolls } = kind.sound, { car } = ride, k = Math.min(1, Math.abs(car.speed) / ride.most); return { hum: low + (high - low) * k, loud: loud * (0.35 + 0.65 * k), rolls: rolls * k * (car.down / 4), dull: !airy }; }, look: (right, up) => (ride.driving ? ride.look(right, up) : walker.look(right, up)), step(dt, held) { if (!ride.driving) return walker.step(dt, held); const { car } = ride, to = now().solids(car.x, car.z, 3.4, car.y - kind.weight.middle); close = Math.hypot(to.x - car.x, to.z - car.z) > 1e-6 || now().people().some((one) => Math.hypot(one.x - car.x, one.z - car.z) < 4); ride.step(dt, held); return walker.me; } };
    },
    /** `solid` as somebody on foot has it, and the rover in it. */
    round: (solid) => ({ ...solid, clear: (x, z, r, ...how) => { const to = solid.clear(x, z, r, ...how); return on ? ride.clear(to.x, to.z, r) : to; } }),
    /** What a key does with it now: E "in", "out", "stop", "blocked" or ""; and whether it can be set down (`near`: he stands by his ship). */
    offers: () => (on ? ride.offers() : ""), can: (near) => near && !out,
    /** E. Gives what it did, as `offers` has it. */
    use() { if (!on) return ""; const did = ride.use(); if (did === "in") { rolling = 0; ride.alone(null); } if (did === "out") writes(); return did; },
    /** It comes down out of his ship and rolls a little way off. Gives whether there was room for it. */
    down(me) {
      if (out) return false; const to = beside(me); if (!to) return false; const x = to.x - Math.sin(to.yaw) * ROLLS, z = to.z - Math.cos(to.yaw) * ROLLS, begins = free(x, z, 1.2) ? { ...to, x, z } : to; out = { place, from: ship() }; on = now().site; ride.put(begins); ride.car.y += RISES; ride.shown(true); if (begins !== to) { rolling = 1.5; ride.alone({ ahead: true }); } writes(); return true;
    },
    /** Dust flies up there, as from its wheels. */ dust(...at) { if (on) ride.trail.burst(...at); },
    /** A free place for somebody beside it: { x, z, turn (he looks at it) }, or null while it isn't there. */ beside() { if (!on) return null; const { car } = ride; for (const r of [2.6, 3.4]) for (let n = 0; n < 8; n += 1) { const a = car.yaw + Math.PI / 2 + n * (Math.PI / 4), x = car.x + Math.sin(a) * r, z = car.z + Math.cos(a) * r; if (free(x, z, 0.35)) return { x, z, turn: Math.atan2(car.x - x, -(car.z - z)) }; } return null; },
    /** Written down where it is, wherever he has driven it. */ writes, view: (camera) => ride.view(camera), dispose() { ride.dispose(); },
  };
};
