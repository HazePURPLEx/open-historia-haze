/*! Open Historia — the one sound output for everything one hears while walking © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Weapons, powers, animals, finds and water all go through it, so that a shot presses the rest down for a moment instead of both running over, and each follows "Sound effects" in Settings. It is opened by the first who takes it and closed by the last who gives it back.
import { effectsVolume } from "../../../runtime/vaultSounds.js";
/** How loud somebody with a compressor of their own goes in, so that they come out as loud as by themselves: the shared one lifts what is quiet by about that much. */ export const FITS = 0.68;
let shared = null;
/** Take it from a key or a press only: browsers let nothing be heard before. `loud`: how loud this one is among the others. Gives { ctx, out: connect to this, level(): call it now and then, it looks up the volume he has set, wake(), gone() }, or null where there is no sound. */
export const takeOutput = ({ volume = effectsVolume, loud = 1, Context = globalThis.AudioContext } = {}) => {
  if (!shared) { if (!Context) return null; const ctx = new Context(), press = ctx.createDynamicsCompressor(); press.threshold.value = -9; press.knee.value = 6; press.ratio.value = 6; press.attack.value = 0.002; press.release.value = 0.14; press.connect(ctx.destination); shared = { ctx, press, users: 0 }; }
  const own = shared, { ctx } = own, out = ctx.createGain(); let looked = -1, done = false; own.users += 1; out.gain.value = loud * volume(); out.connect(own.press);
  return {
    ctx, out, level() { if (ctx.currentTime - looked > 0.5) { looked = ctx.currentTime; out.gain.value = loud * volume(); } }, wake() { if (!done) ctx.resume?.(); },
    gone() { if (done) return; done = true; out.disconnect(); own.users -= 1; if (!own.users) { if (shared === own) shared = null; ctx.close?.(); } },
  };
};
