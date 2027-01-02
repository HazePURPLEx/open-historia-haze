/*! Open Historia — made worlds: what wading, swimming and falling into water sound like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No files. Water is heard as its bubbles: each rings for a moment, the smaller the higher, and rises as it closes; a rush of soft noise lies under them. `water` works one sound out as numbers (pure); they are made once, a few of each kind, and played.
import { effectsVolume } from "../../../../runtime/vaultSounds.js";
import { mix } from "./wade.js";

/** Each kind: how long (seconds), how many bubbles, from how low to how high they ring (Hz), how loud the rush under them is, how dull, how quickly it comes, over how much of it the bubbles lie, how many there are to choose from. */
export const KINDS = Object.freeze({
  step: { long: 0.42, bubbles: 26, low: 520, high: 2600, rush: 0.5, dull: 0.30, comes: 0.008, over: 0.55, many: 5 }, slosh: { long: 0.85, bubbles: 46, low: 260, high: 1500, rush: 0.55, dull: 0.13, comes: 0.10, over: 0.8, many: 5 },
  stroke: { long: 1.0, bubbles: 40, low: 300, high: 1400, rush: 0.42, dull: 0.10, comes: 0.18, over: 0.8, many: 4 }, hand: { long: 0.5, bubbles: 34, low: 420, high: 2300, rush: 0.6, dull: 0.26, comes: 0.006, over: 0.7, many: 4 },
  plunge: { long: 1.9, bubbles: 190, low: 130, high: 1500, rush: 1, dull: 0.22, comes: 0.006, over: 0.75, many: 2 }, drip: { long: 0.16, bubbles: 2, low: 900, high: 2300, rush: 0, dull: 0.3, comes: 0.002, over: 0.3, many: 5 }, laps: { long: 5, bubbles: 90, low: 280, high: 1100, rush: 0.10, dull: 0.05, comes: 0.5, over: 1, many: 1 },
});
/** One of a kind as it is heard: numbers from -1 to 1. */
export const water = (kind, rate, dice = Math.random) => {
  const { long, bubbles, low, high, rush, dull, comes, over } = KINDS[kind], n = Math.round(long * rate), out = new Float32Array(n); let a = 0, b = 0; const tail = kind === "laps" ? () => 0.7 : (t) => Math.exp(-t * (4.2 / long)) * (1 - t / long);
  if (rush) for (let k = 0; k < n; k += 1) { const t = k / rate, closes = dull * (0.35 + 0.65 * Math.exp(-t * (3 / long))), rise = Math.min(1, t / comes); a += ((dice() * 2 - 1) - a) * closes; b += (a - b) * 0.02; out[k] += (a - b) * rush * rise * rise * tail(t) * 1.5; }
  for (let m = 0; m < bubbles; m += 1) { const from = (kind === "laps" ? dice() : dice() ** 1.7) * long * over, f = mix(low, high, dice() ** 1.8), lasts = (5 + 7 * dice()) / f, loud = (0.05 + 0.20 * dice() ** 2) * Math.sqrt(low / f) * (kind === "laps" ? 0.35 : tail(from) + 0.15) * (kind === "drip" ? 2.5 : 1), first = Math.round(from * rate), last = Math.min(n, first + Math.round(lasts * 5 * rate)); let turn = 0; for (let k = first; k < last; k += 1) { const t = (k - first) / rate; turn += (2 * Math.PI * f * (1 + 0.10 * (t / lasts))) / rate; out[k] += Math.sin(turn) * loud * Math.exp(-t / lasts) * Math.min(1, t * f * 0.7); } }
  let most = 1e-6; for (const v of out) most = Math.max(most, Math.abs(v)); const edge = Math.min(n, Math.round(rate * 0.012)); for (let k = 0; k < n; k += 1) out[k] *= 0.9 / most; if (kind !== "laps") for (let k = 0; k < edge; k += 1) out[n - 1 - k] *= k / edge; else { /* (It goes round and round: its end runs over into its beginning.) */ const seam = Math.round(rate * 0.5); for (let k = 0; k < seam; k += 1) { const t = k / seam; out[k] = out[k] * t + out[n - seam + k] * (1 - t); } return out.slice(0, n - seam); } return out;
};
export const createWaterSounds = ({ volume = effectsVolume } = {}) => {
  let ctx = null, out = null, bed = null, gone = false, looked = -9; const has = {}, before = {};
  const makes = async () => { for (const [kind, { many }] of Object.entries(KINDS)) { has[kind] = []; for (let n = 0; n < many; n += 1) { const list = water(kind, 32000); if (gone) return; const buffer = ctx.createBuffer(1, list.length, 32000); buffer.copyToChannel(list, 0); has[kind].push(buffer); await new Promise((go) => { setTimeout(go, 0); }); } } };
  return {
    /** Browsers let nothing be heard before something was pressed. */ wake() { if (gone) return; if (ctx) { ctx.resume?.(); return; } const Audio_ = globalThis.AudioContext; if (!Audio_) return; ctx = new Audio_(); out = ctx.createGain(); const press = ctx.createDynamicsCompressor(); press.threshold.value = -12; out.connect(press); press.connect(ctx.destination); void makes(); },
    /** `loud` 0 to 1; `pan` -1 left to 1 right; `far` in metres; `pitch` below 1: something larger. */
    play(kind, { loud = 1, pan = 0, far = 0, pitch = 1 } = {}) {
      const all = has[kind]; if (ctx?.state !== "running" || !all?.length) return; if (ctx.currentTime - looked > 0.5) { looked = ctx.currentTime; out.gain.value = volume(); } let n = Math.floor(Math.random() * all.length); if (all.length > 1 && n === before[kind]) n = (n + 1) % all.length; before[kind] = n; const s = ctx.createBufferSource(), v = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = all[n]; s.playbackRate.value = pitch * (0.92 + Math.random() * 0.16); v.gain.value = loud / (1 + far * 0.08); p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(v); v.connect(p); p.connect(out); s.start();
    },
    /** The water round his ears while he is in it, 0 to 1. */ laps(much) { if (ctx?.state !== "running" || !has.laps?.length) return; if (!bed) { if (much <= 0) return; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = has.laps[0]; s.loop = true; v.gain.value = 0; s.connect(v); v.connect(out); s.start(); bed = { s, v }; } bed.v.gain.setTargetAtTime(much * 0.30, ctx.currentTime, 0.4); },
    dispose() { gone = true; ctx?.close?.(); ctx = null; },
  };
};
