/*! Open Historia — the Fate Engine's powers on foot, put together for any place one walks in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sums are onFoot.js, the bolts lightning.js, the light round him law/look.js, his hands ../../first/. A host (a city, an empty planet, a ship he has boarded) says who is there and what hurts them; it knows its own keys. Guide: docs/integration/space-age/next/powers-on-foot.md.
import { Vector3 } from "three";
import { createShieldLook } from "../law/look.js";
import { aimedAt, createFlight, FOOT, leapsTo } from "./onFoot.js";

const PUTS = (v) => new Vector3(...v), /* (From inside, so that he still sees the street while he is shot at.) */ INSIDE = 0.3;
/** `made`, `walker`; `solid`: made.solid()'s; `shots`: made.shots(). `near(at, wide)`: who is near a point, [{ what, one, at: [x, y, z] }], what "drone" for whatever hangs in the air; `hurts(hit, harm, way)`; `foe(one)`: they are after him; `open(a, b)`: nothing stands between; `loud()`: it is heard that he strikes; `first()`: { bolts: lightning.js's, gun: { sounds, sparks, and law/gun.js's impact and meets where a bolt burns into what it hits } } (first/onMade.js's, or walkPowers.js); `rules`: onFoot.js FOOT, or others; `roof`: how high he may fly; `within`: as onFoot.js has it. */
export const createAfoot = ({ made, walker, solid = made.solid(), shots = made.shots(), near = () => [], hurts = () => {}, foe = () => false, open = () => true, loud = () => {}, first = () => null, rules = FOOT, roof = 420, within }) => {
  const { me } = walker, look = createShieldLook({ made, much: INSIDE }); let aim = null, safe = false, slow = false;
  const flight = createFlight({ walker, rules, roof, within, clear: solid.clear, first: shots.first, lands: (x, z) => made.ground(x, z) > made.sea - 0.3 || !Number.isFinite(made.sea), floor: (x, z, y) => Math.max(made.ground(x, z, y), Number.isFinite(made.sea) ? made.sea : -Infinity, solid.floor?.(x, z, y) ?? -Infinity) });
  const aims = ({ from, way }) => { aim = aimedAt(from, way, near(from, rules.reach), rules, open); return aim?.at || null; };
  // From one to the next, and into the ground under each of them.
  const strikes = ({ from, way }) => {
    loud(); const his = first(); if (!aim || !his) return; const { bolts, gun } = his; let last = null;
    leapsTo(aim, near(aim.at, rules.next * rules.leaps), rules, { foe, open }).forEach((hit, n) => {
      const at = PUTS(hit.at), push = last ? at.clone().sub(last).normalize().toArray() : way; if (last) for (let k = 0; k < 2; k += 1) bolts.strike(last, at, { wide: 0.16, late: 0.06 + n * 0.07 + k * 0.05, lives: 0.42, forks: 4, off: 0.06 });
      hurts({ ...hit, far: Math.hypot(...hit.at.map((v, k) => v - from[k])), part: "body" }, rules.harm, push); gun.sparks.burst("steel", hit.at, push.map((v) => -v), 1.6); last = at; if (hit.what === "drone") return;
      const under = gun.impact && gun.meets(hit.at, [0, -1, 0], 2.5); if (under) gun.impact.strikes(under, [0, -1, 0], (a, b, late) => bolts.strike(PUTS(a), PUTS(b), { wide: 0.06, late: late + n * 0.07, lives: 0.4, forks: 2, off: 0.16 }));
    });
  };
  return {
    flight, rules, /** What a bolt from his hand does, for createFirst's `powers`. */ bolt: { aims, does: strikes },
    /** Nothing can hurt him. */ get safe() { return safe; }, shields(on) { if (on === safe) return; safe = on; if (on) look.hit([me.x, me.y + 3, me.z]); }, /** A shot from there was kept off him. */ stopped(from) { look.hit(from); first()?.gun.sounds.steel(3, 0.35); },
    get slow() { return slow; }, slows(on) { slow = on; }, /** So much of his time goes by for everybody else. */ get pace() { return slow ? 1 / rules.slows : 1; },
    /** One moment of his own time, instead of walker.step. `able`: he has the power to fly. */ walks(dt, held, able = true) { if (!flight.step(dt, held, able)) walker.step(dt, held); },
    /** Before each picture, by his own time. */ show(dt) { look.show(dt, { x: me.x, y: me.y, z: me.z }, safe ? 1 : 0); }, /** He is put somewhere else. */ ends() { flight.ends(); },
    /** For the display (first/face.js). */ meters: () => [...(safe ? [{ id: "shield", name: "Shield", part: 1, note: "On", always: true }] : []), ...(slow ? [{ id: "slow", name: "Time", part: 1, note: `${rules.slows} times slower`, always: true }] : [])],
    dispose: () => look.dispose(),
  };
};
