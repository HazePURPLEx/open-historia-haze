/*! Open Historia — aiming, firing and loading a weapon in the hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no sound, no keys. `step` is given what is held down and gives back what happened, in order; hold.js shows it and the page or the game does the harm.
// It never runs empty and never has to be loaded. Whoever likes to can load it (R): then a fresh magazine goes in, and nothing else changes.
import { ARMS } from "../../../runtime/carriedArms.js";

const DRAW = 0.42, AIM = 9;
export const createShooter = ({ kind }) => {
  const arm = ARMS[kind]; let wait = 0, pulled = false, asked = false;
  const me = { kind, arm, loaded: arm.holds, aim: 0, draw: 0, load: 0, loading: false, charge: 0, burning: false, heat: 0 };
  /** `held`: { fire, aim, load }; `load` is only for the moment it is pressed. */
  me.step = (dt, held = {}) => {
    const out = [], fresh = held.fire && !pulled; pulled = Boolean(held.fire); me.draw = Math.min(1, me.draw + dt / DRAW); wait = Math.max(-dt, wait - dt); me.heat = Math.max(0, me.heat - dt * 0.45);
    const ready = me.draw >= 1, aiming = held.aim && ready && !(me.loading && !arm.each); me.aim += ((aiming ? 1 : 0) - me.aim) * (1 - Math.exp(-dt * AIM)); if (me.aim < 0.002) me.aim = 0; if (me.aim > 0.995) me.aim = 1;
    // (Pressed a moment too early, just after a shot, it is remembered until the weapon is ready.)
    if (held.load) asked = true; if (fresh) asked = false;
    if (asked && ready && wait <= 0 && !me.loading) asked = !arm.burns && me.loaded < arm.holds;
    if (asked && ready && wait <= 0 && !me.loading) { asked = false; me.loading = true; me.load = 0; out.push({ type: "loading" }); }
    if (me.loading) {
      // (He can always stop for a shot.)
      if (fresh) { me.loading = false; me.load = 0; out.push({ type: "loaded" }); wait = 0; }
      else { me.load += dt / arm.reload; if (me.load >= 1) { me.loaded = arm.each ? me.loaded + 1 : arm.holds; out.push({ type: "in" }); me.load = 0; if (me.loaded >= arm.holds) { me.loading = false; out.push({ type: "loaded" }); wait = arm.each ? 0.3 : 0.05; } } return out; }
    }
    if (arm.burns) { const burns = Boolean(held.fire && ready); if (burns !== me.burning) out.push({ type: burns ? "beam" : "beamOff" }); me.burning = burns; if (burns) { me.heat = Math.min(1, me.heat + dt * 0.75); out.push({ type: "burn", harm: arm.harm * dt }); } return out; }
    const fire = () => { me.loaded = me.loaded > 1 ? me.loaded - 1 : arm.holds; wait += arm.every; me.heat = Math.min(1, me.heat + 0.12); out.push({ type: "shot" }); };
    if (me.charge > 0) { me.charge += dt / arm.charge; if (me.charge >= 1) { me.charge = 0; fire(); } return out; }
    if (!ready || !(arm.auto ? held.fire : fresh)) return out;
    if (wait > 0) { if (!arm.auto) pulled = arm.every > 0.5; return out; }
    if (arm.charge) { me.charge = 1e-3; out.push({ type: "charge" }); return out; }
    // (More than one in a moment, when pictures come slowly: it fires as fast as it says whatever the picture does.)
    do fire(); while (arm.auto && wait <= 0);
    return out;
  };
  return me;
};
/** Which way each ball of a shot goes: `aim` 0 from the hip to 1 aimed; `way` [x, y, z]; `dice()` 0 to 1. */
export const waysOf = (arm, aim, way, moving = 0, dice = Math.random) => {
  const wide = ((arm.wide[0] + (arm.wide[1] - arm.wide[0]) * aim) * (1 + moving * 0.6) * Math.PI) / 180, l = Math.hypot(way[0], way[2]) || 1, right = [-way[2] / l, 0, way[0] / l], up = [(-way[0] * way[1]) / l, l, (-way[2] * way[1]) / l];
  return Array.from({ length: arm.many }, () => { const a = dice() * Math.PI * 2, r = Math.tan(wide) * Math.sqrt(dice()), x = Math.cos(a) * r, y = Math.sin(a) * r, to = way.map((v, k) => v + right[k] * x + up[k] * y), size = Math.hypot(...to); return to.map((v) => v / size); });
};
