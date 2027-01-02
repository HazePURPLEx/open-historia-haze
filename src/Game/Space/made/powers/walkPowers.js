/*! Open Historia — the Fate Engine's powers on foot, as somebody uses them who walks somewhere in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Round afoot.js: which of them he has, what one press does, his bolts and what is heard of them, and where he is while he floats. A host asks it for every moment and every picture (doings/cityWalk.js); it knows its own keys. Guide: docs/integration/space-age/next/powers-on-foot.md.
import { Group, Vector3 } from "three";
import { createSounds } from "../../arms/sounds.js";
import { lit } from "../law/shown.js";
import { createAfoot } from "./afoot.js";
import { createLightning } from "./lightning.js";

const EVERY = 0.42, /* (From beside him and below his eyes, just outside the picture: where his right hand is.) */ HAND = [0.34, -0.34, 0.22], ABOVE = 3.5, NOTHING = () => {};
/** `made`, `walker`; `solid`: one that carries him too (made.solid()'s carries); `has(does)`: whether he has that power now (runtime/powerSpace.js footPowers); `rules`: onFoot.js FOOT, or others; `law()`: law/law.js's, or null where there is none: then nobody is there to strike; `within`: as onFoot.js has it. */
export const createWalkPowers = ({ made, walker, solid, has = () => false, rules, law = () => null, within, calm = false }) => {
  const { me } = walker, { camera } = made, shots = made.shots(), sounds = createSounds(), root = new Group(), bolts = createLightning({}, { calm, most: 2200 }); root.userData.unshot = true; root.add(bolts.mesh); made.scene.add(root); lit(root);
  const streets = () => (law()?.near ? law() : null), none = { burst: NOTHING }; let rests = 0, above = false, hears = false; const v = new Vector3();
  const his = createAfoot({ made, walker, solid, shots, rules, roof: rules.roof, within, near: (at, wide) => streets()?.near(at, wide) || [], hurts: (...hit) => streets()?.hurts(...hit), open: (a, b) => shots.first(a, b) >= 1, loud: () => streets()?.watch?.shot(true),
    foe: (one) => { const it = streets(); return Boolean(rules.angry && it && (it.drones.all.includes(one) || it.watch?.guards.get(one)?.on || it.highs.includes(one))); },
    first: () => ({ bolts, gun: { sounds, sparks: streets()?.gun.sparks || none, impact: streets()?.gun.impact, meets: streets()?.gun.meets } }) });
  const hand = () => v.set(...[0, 1, 2].map((k) => camera.position.getComponent(k))).addScaledVector(new Vector3(Math.cos(me.turn), 0, Math.sin(me.turn)), HAND[0]).addScaledVector(new Vector3(0, 1, 0), HAND[1]).addScaledVector(new Vector3(Math.sin(me.turn), 0, -Math.cos(me.turn)), HAND[2]);
  return {
    /** Nothing can hurt him now. */ get safe() { return his.safe; }, /** So much of his time goes by for everybody else. */ get pace() { return his.pace; }, get slow() { return his.slow; }, get flies() { return his.flight.on; },
    /** He is over the places here, or on a roof, and in none of them. */ get above() { return above; },
    /** One press: the shield goes on or off. */ shields(on = !his.safe) { his.shields(Boolean(on) && has("bubble")); return his.safe; },
    /** One press: a bolt from his hand to whoever he looks at, and on from there; or into what stands there. False while the last one is hardly gone. */
    strikes() {
      if (rests > 0 || !has("leaps")) return false; rests = EVERY; const from = camera.position.toArray(), up = Math.cos(me.up), way = [Math.sin(me.turn) * up, Math.sin(me.up), -Math.cos(me.turn) * up], aimed = his.bolt.aims({ from, way }), far = Number.isFinite(rules.reach) ? Math.min(rules.reach, 400) : 400;
      const end = aimed || from.map((one, k) => one + way[k] * far * Math.min(1, shots.first(from, from.map((at, n) => at + way[n] * far)))), to = new Vector3(...end), starts = () => hand().clone(); for (let n = 0; n < 3; n += 1) bolts.strike(starts(), to, { wide: 0.07, late: n * 0.05, lives: 0.34, forks: 6, off: 0.03, starts });
      if (hears) sounds.boom(24); his.bolt.does({ from, way }); return true;
    },
    /** A shot from there was kept off him. */ stopped(from) { his.stopped(from); }, /** That sound may be made: he has pressed something. */ wake() { sounds.wake(); hears = true; }, /** He is put somewhere else, or sits in something. */ ends() { his.ends(); above = false; },
    /** One moment of his own time, instead of walker.step. `held`: walker.js's, with `sinks` and `slows`. `may`: he can move at all. */
    walks(dt, held, may = true) { his.walks(dt, may ? held : {}, may && has("floats")); if (his.flight.on) above = me.y - made.ground(me.x, me.z) > ABOVE; else if (above && !me.air) above = me.y - made.ground(me.x, me.z) > ABOVE; },
    /** Before anybody moves, once each moment. */ step(dt, held) { rests = Math.max(0, rests - dt); his.slows(Boolean(held.slows) && has("slows")); if (his.safe && !has("bubble")) his.shields(false); const it = streets(); if (it) it.him.safe = his.safe; },
    /** Before each picture, by his own time. */ show(dt) { his.show(dt); bolts.draw(dt); },
    dispose() { his.dispose(); bolts.dispose(); sounds.dispose(); root.removeFromParent(); },
  };
};
