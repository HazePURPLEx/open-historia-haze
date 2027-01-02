/*! Open Historia — made worlds: all that is seen and heard of somebody in water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// walk/walker.js (with `wades`) says where he is, how deep, and how he swims; this makes the rest of it: his arms (arms.js), the rings and foam (ripples.js), what flies (spray.js), the sounds (sounds.js), and what his eyes do.
// For his own eyes: step() after each step of the walker, show() in each picture, once the eye is where the host has it. Animals and other people: stirs() wherever they move in water, plunges() where something falls in. How to use it: docs/integration/worlds/water.md.
import { strideOf } from "../../arms/gait.js";
import { createArms } from "./arms.js";
import { createRipples } from "./ripples.js";
import { createWaterSounds } from "./sounds.js";
import { createSpray } from "./spray.js";
import { swayOf } from "./strokes.js";
import { clamp, FLOAT, mix, soft } from "./wade.js";
import { wetting } from "./wetting.js";

/** His eye never comes nearer to the water than this, in metres: under it there is nothing to see yet. */
const OVER = 0.13;
// How deep he has to stand before his hands feel their way over the water.
const HANDS = [0.86, 1.14];
/** `made`: scene.js's; `walker`: with `wades`; `stuff`: what hands are made of (`first.gun.hold.stuff`), or none: no arms; `level`: how high the water stands; `calm`: he wants little motion; `volume`: how loud, 0 to 1. */
export const createInWater = ({ made, walker, stuff = null, gravity = 9.8, level = made.sea, calm = false, volume }) => {
  const { me } = walker, ripples = createRipples({ made }), spray = createSpray({ made, gravity, lands: (x, z, size) => ripples.drop(x, z, 0.10 + size * 5, -0.006, 0) }), sounds = createWaterSounds(volume ? { volume } : {}), arms = stuff ? createArms({ scene: made.scene, stuff: wetting(stuff, made.all) }) : null;
  let rounds = 0, seconds = 0, stroke = 0, wet = 0, drips = 0, trail = 0, dip = 0, dive = 0, was = false, up = 0, roll = 0, nod = 0, handsOut = 0;
  const beside = (side, ahead) => { const s = Math.sin(me.turn), c = Math.cos(me.turn); return [me.x + c * side + s * ahead, me.z + s * side - c * ahead]; }, speedOf = () => Math.hypot(me.vx, me.vz), passes = (from, to, at) => Math.floor(to - at) > Math.floor(from - at);
  /** Something `wide` metres across moves in the water at x, z: rings, and foam once it is quick. */
  const stirs = (dt, x, z, { wide = 0.3, speed = 1 } = {}) => { if (speed > 0.05) ripples.drop(x, z, wide, -0.20 * Math.min(2.4, speed) * dt, clamp((speed - 0.45) * 0.9) * dt * 2.6); };
  /** Something falls in there. `big`: 0.1 a stone, 1 somebody from a height. */
  const plunges = (x, z, big, { far = 0, pan = 0 } = {}) => { ripples.drop(x, z, 0.5 + big * 0.9, -0.05 - 0.10 * big, 0.5 + big * 0.5); spray.splash([x, level, z], big, [0, 0], 0.12 + big * 0.28); sounds.play("plunge", { loud: 0.35 + 0.65 * big, far, pan, pitch: mix(1.4, 0.9, big) }); };
  // A foot comes down in water: on the left or the right.
  const treads = (k, speed) => {
    const side = k ? 0.13 : -0.13, [x, z] = beside(side, 0.16), { depth } = me, low = 1 - soft(0.25, 0.75, depth), hard = clamp(0.25 + speed * 0.28); ripples.drop(x, z, 0.34 + 0.16 * (1 - low), -0.045 - 0.045 * hard, 0.25 + 0.6 * hard);
    /* (His thigh pushes through the surface.) */ { const [a, b] = beside(side * 1.2, 0.32); spray.splash([a, level, b], 0.04 + 0.10 * hard, [me.vx * 0.9, me.vz * 0.9], 0.16); }
    if (low > 0.05) spray.splash([x, level, z], (0.08 + 0.42 * hard * hard) * low, [me.vx * 0.55, me.vz * 0.55], 0.11); const shallow = low > 0.5 || depth < 0.4; sounds.play(shallow ? "step" : "slosh", { loud: (shallow ? 0.34 : 0.30) + 0.45 * hard, pan: side * 1.6, pitch: mix(1.15, 0.85, soft(0.1, 1, depth)) });
  };
  // His hands go in and out of the water.
  const touches = (dt) => { if (!arms || arms.much < 0.5) return; for (const one of arms.sides) { const { at } = one, under = level - at.y, wasIn = one.wet; one.wet = under > (wasIn ? -0.03 : 0.0); if (one.wet && !wasIn) { const hard = clamp(one.fast / 4); ripples.drop(at.x, at.z, 0.22, -0.02 - 0.03 * hard, 0.25 + hard * 0.5); if (me.swims && one.fast > 1) { spray.splash([at.x, level, at.z], 0.07 + 0.16 * hard, [me.vx, me.vz], 0.07); sounds.play("hand", { loud: 0.22 + 0.4 * hard, pan: one.s * 0.35 }); } } else if (!one.wet && wasIn) { ripples.drop(at.x, at.z, 0.18, 0.016, 0.1); spray.drips([at.x, at.y - 0.03, at.z], 5); } else if (one.wet && under < 0.35) stirs(dt, at.x, at.z, { wide: 0.17, speed: one.fast * (1 - under / 0.35) }); else if (!one.wet && me.swims && Math.random() < dt * 14) spray.drips([at.x, at.y - 0.04, at.z]); } };
  return {
    ripples, spray, sounds, arms, stirs, plunges, /** Rounds of both his feet so far, for whoever draws him from outside. */ get rounds() { return rounds; }, get seconds() { return seconds; },
    /** After each step of the walker. */
    step(dt) {
      seconds += dt; const speed = speedOf(), { depth } = me, inside = depth > 0.03 && me.y < level; const before = rounds; if (!me.air && !me.swims) rounds += (speed * dt) / strideOf(speed);
      if (me.fell > 0) { const big = clamp((me.fell - 0.8) / 7) * soft(0.05, 0.6, depth); if (big > 0.02) { plunges(...beside(0, 0.3), big); dip = Math.max(dip, big); } me.fell = 0; }
      if (inside && !me.air && !me.swims && speed > 0.15) { for (let k = 0; k < 2; k += 1) { if (passes(before, rounds, k / 2)) treads(k, speed); const swing = Math.sin((rounds + k / 2) * Math.PI * 2), [x, z] = beside(k ? 0.12 : -0.12, 0.1 + swing * 0.18); stirs(dt, x, z, { wide: mix(0.20, 0.34, soft(0.4, 1, depth)), speed: speed * (1.6 + 2.0 * swing) }); } }
      if (me.swims) {
        if (!was) { ripples.drop(me.x, me.z, 0.6, -0.03, 0.3); sounds.play("slosh", { loud: 0.5 }); } const now = me.stroke; if (me.way === "breast" && passes(stroke, now, 0.34)) sounds.play("stroke", { loud: 0.5 }); else if (me.way === "tread" && passes(stroke, now, 0.5)) sounds.play("stroke", { loud: 0.16, pitch: 1.1 });
        // (His chest pushes a wave ahead of it, his feet leave foam behind him.)
        const [x, z] = beside(0, 0.18); stirs(dt, x, z, { wide: 0.46, speed: speed * 0.7 }); if (me.way === "tread") stirs(dt, ...beside(0.2 * Math.sin(seconds * 3), 0.1), { wide: 0.4, speed: 0.35 }); trail += dt; if (me.way === "crawl" && trail > 0.14) { trail = 0; const [a, b] = beside((Math.random() - 0.5) * 0.3, -1.35); ripples.drop(a, b, 0.34, -0.03, 0.8); spray.splash([a, level, b], 0.10, [me.vx * 0.5, me.vz * 0.5], 0.1); if (Math.random() < 0.35) sounds.play("step", { loud: 0.12, pitch: 0.8 }); }
      } else if (was && depth < FLOAT) sounds.play("slosh", { loud: 0.45 });
      stroke = me.stroke; was = me.swims;
      // (For a while water runs off him once he is out of it.)
      if (inside && depth > 0.5) wet = Math.min(1, depth); else if (wet > 0) { wet = Math.max(0, wet - dt / 7); drips -= dt; if (drips <= 0) { drips = 0.06 + 0.5 * (1 - wet) * Math.random(); const [x, z] = beside((Math.random() - 0.5) * 0.5, 0.35 + Math.random() * 0.3); spray.drips([x, me.y + 0.5 + Math.random() * 0.6, z]); if (Math.random() < 0.5) sounds.play("drip", { loud: 0.10 + 0.15 * wet, pan: Math.random() - 0.5 }); } }
      sounds.laps(me.swims ? 1 : inside ? 0.45 * soft(0.1, 1, depth) : 0);
    },
    /** One picture, once `made.camera` is where his eye would be on land. `own`: he sees out of his own eyes; `empty`: nothing is in his hands. */
    show(dt, { own = true, empty = true } = {}) {
      const { camera } = made, ease = 1 - Math.exp(-dt * 7), sway = me.swims ? swayOf(me.way, me.stroke) : { up: 0, roll: 0, nod: 0 }, much = calm ? 0.25 : 1, lean = !me.swims && me.depth > 0.3 && !me.air ? Math.sin(rounds * Math.PI * 2) * 0.016 * soft(0.3, 0.9, me.depth) * clamp(speedOf()) : 0; up += (sway.up * much - up) * ease; roll += ((sway.roll + lean) * much - roll) * ease; nod += (sway.nod * much - nod) * ease; if (calm) dip = 0; dive += (dip - dive) * (1 - Math.exp(-dt * 16)); dip *= Math.exp(-dt * 3.2);
      if (own) { const y = camera.position.y + up - dive * 0.45; camera.position.y = me.depth > 0.9 || me.swims ? Math.max(y, Math.min(camera.position.y, level + OVER)) : y; if (Math.abs(roll) > 1e-5) camera.rotateZ(-roll); if (Math.abs(nod) > 1e-5) camera.rotateX(nod); camera.updateMatrixWorld(); }
      if (arms) { const feels = own && empty && !me.swims && !me.air && me.depth > HANDS[0] ? soft(...HANDS, me.depth) : 0; handsOut = feels > 0.05 ? 1 : 0; const way = own && me.swims ? me.way : handsOut ? "wade" : null; arms.step(dt, { eye: { x: camera.position.x, y: camera.position.y, z: camera.position.z, turn: me.turn }, level, way, stroke: me.stroke, is: { steps: rounds, moves: clamp(speedOf() / 0.5), seconds } }); if (!own) arms.root.visible = false; touches(dt); }
      spray.step(dt, level); ripples.step(dt, me.x, me.z, me.depth);
    },
    wake() { sounds.wake(); },
    /** Everything is drawn once with `render`, before it is needed. */
    warm(render) { ripples.drop(me.x, me.z, 0.3, 0, 0); spray.splash([me.x, -1e4, me.z], 0.1); arms?.step(1, { eye: { x: me.x, y: level + 0.26, z: me.z, turn: me.turn }, level, way: "tread" }); spray.step(0.001, -2e4); ripples.step(0.02, me.x, me.z, 1); render(); for (let n = 0; n < 8; n += 1) arms?.step(1, { eye: { x: me.x, y: 0, z: me.z, turn: 0 }, level, way: null }); spray.step(5, -1e5); },
    dispose() { ripples.dispose(); spray.dispose(); arms?.dispose(); sounds.dispose(); },
  };
};
