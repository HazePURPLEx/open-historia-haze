/*! Open Historia — aiming, firing and loading a weapon in the hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no sound, no keys. `step` is given what is held down and gives back what happened, in order; hold.js shows it and the page or the game does the harm.
import { ARMS } from "../../../runtime/carriedArms.js";

const DRAW = 0.42, AIM = 9;
/** `loaded`: how many are in it; `spare()`: how many he has besides; `take(n)`: takes as many as there are, up to n, and says how many. */
export const createShooter = ({ kind, loaded, spare = () => 0, take = () => 0 }) => {
  const arm = ARMS[kind]; let wait = 0, pulled = false, idle = 9;
  const me = { kind, arm, loaded: loaded ?? arm.holds, aim: 0, draw: 0, load: 0, loading: false, charge: 0, burning: false, heat: 0, since: 9 };
  const begin = (out) => { if (me.loading || !arm.fits || me.loaded >= arm.holds || spare() < 1) return false; me.loading = true; me.load = 0; out.push({ type: "loading", empty: me.loaded === 0 }); return true; };
  /** `held`: { fire, aim, load, run }; `load` is only for the moment it is pressed. */
  me.step = (dt, held = {}) => {
    const out = [], fresh = held.fire && !pulled; pulled = Boolean(held.fire); me.draw = Math.min(1, me.draw + dt / DRAW); wait = Math.max(-dt, wait - dt); me.since += dt; idle += dt; me.heat = Math.max(0, me.heat - dt * 0.45);
    const ready = me.draw >= 1, aiming = held.aim && ready && !held.run && !(me.loading && !arm.each); me.aim += ((aiming ? 1 : 0) - me.aim) * (1 - Math.exp(-dt * AIM)); if (me.aim < 0.002) me.aim = 0; if (me.aim > 0.995) me.aim = 1;
    if (held.load && ready && wait <= 0) begin(out);
    if (me.loading) {
      // (Shells go in one by one, and he can stop for a shot whenever one is in.)
      if (arm.each && fresh && me.loaded > 0) { me.loading = false; me.load = 0; out.push({ type: "loaded" }); wait = 0.25; }
      else { me.load += dt / arm.reload; if (me.load >= 1) { const got = take(arm.each ? 1 : arm.holds - me.loaded); me.loaded += got; if (got) out.push({ type: "in", many: got }); if (arm.each && got && me.loaded < arm.holds && spare() > 0) me.load = 0; else { me.loading = false; me.load = 0; out.push({ type: "loaded" }); wait = arm.each ? 0.3 : 0.05; } } }
      return out;
    }
    if (arm.burns) {
      const burns = held.fire && ready && !held.run && me.loaded > (me.burning ? 0 : 6); if (burns !== me.burning) out.push({ type: burns ? "beam" : "beamOff" }); me.burning = Boolean(burns);
      if (burns) { me.loaded = Math.max(0, me.loaded - arm.burns * dt); me.heat = Math.min(1, me.heat + dt * 0.75); me.since = 0; idle = 0; out.push({ type: "burn", harm: arm.harm * dt }); } else { if (fresh && me.loaded <= 6) out.push({ type: "dry" }); if (idle > arm.waits) me.loaded = Math.min(arm.holds, me.loaded + arm.fills * dt); } return out;
    }
    const fire = () => { me.loaded -= 1; wait += arm.every; me.since = 0; me.heat = Math.min(1, me.heat + 0.12); out.push({ type: "shot", left: me.loaded }); };
    if (me.charge > 0) { me.charge += dt / arm.charge; if (me.charge >= 1) { me.charge = 0; fire(); } return out; }
    if (!ready || held.run || !(arm.auto ? held.fire : fresh)) { if (wait <= 0 && me.loaded === 0 && ready && !held.run && idle > 0.2 && me.since > 0.35) begin(out); return out; }
    if (wait > 0) { if (!arm.auto) pulled = arm.every > 0.5; return out; }
    if (me.loaded < 1) { if (fresh) out.push({ type: "dry" }); if (fresh || me.since > 0.35) begin(out); return out; }
    if (arm.charge) { if (wait <= 0) { me.charge = 1e-3; out.push({ type: "charge" }); } return out; }
    // (More than one in a moment, when pictures come slowly: it fires as fast as it says whatever the picture does.)
    do fire(); while (arm.auto && wait <= 0 && me.loaded > 0);
    return out;
  };
  return me;
};
/** Which way each ball of a shot goes: `aim` 0 from the hip to 1 aimed; `way` [x, y, z]; `dice()` 0 to 1. */
export const waysOf = (arm, aim, way, moving = 0, dice = Math.random) => {
  const wide = ((arm.wide[0] + (arm.wide[1] - arm.wide[0]) * aim) * (1 + moving * 0.6) * Math.PI) / 180, l = Math.hypot(way[0], way[2]) || 1, right = [-way[2] / l, 0, way[0] / l], up = [(-way[0] * way[1]) / l, l, (-way[2] * way[1]) / l];
  return Array.from({ length: arm.many }, () => { const a = dice() * Math.PI * 2, r = Math.tan(wide) * Math.sqrt(dice()), x = Math.cos(a) * r, y = Math.sin(a) * r, to = way.map((v, k) => v + right[k] * x + up[k] * y), size = Math.hypot(...to); return to.map((v) => v / size); });
};
