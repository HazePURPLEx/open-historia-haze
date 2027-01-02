/*! Open Historia — beamed from one place to another: down from a station to a world, and up again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Any two places can use it: it knows nothing of what is under it. A light rises round him until nothing else is seen; behind it the one place goes and the other comes; when that is ready to
// be seen the light falls away. It lasts as long as the other place needs, so there is no page that says "loading". It is drawn on a flat canvas of its own that lies over both, and has the
// graphics card make nothing.
export const RISE = 1.1, LEAST = 0.5, FALL = 1.3;
const soft = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
/** How the light is, so many seconds after it began. `ready`: after how many the other place was ready, or null while it isn't. { full: 0 to 1 how much of the picture is light, down: whether he sees the other place already, done }. */
export const beamAt = (seconds, ready = null) => {
  if (seconds < RISE) return { full: soft(seconds / RISE), down: false, done: false };
  const from = ready === null ? Infinity : Math.max(RISE + LEAST, ready), after = seconds - from; if (after < 0) return { full: 1, down: false, done: false };
  return { full: 1 - soft(after / FALL), down: true, done: after >= FALL };
};
const STREAKS = Array.from({ length: 70 }, (_, n) => { const r = (k) => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; return { x: (n + r(1)) / 70, wide: 0.0015 + 0.008 * r(2) ** 3, long: 0.25 + 0.6 * r(3), fast: 0.5 + 1.1 * r(4), at: r(5), much: 0.25 + 0.75 * r(6) }; });
/** Draws it. `calm`: for those who want less motion: a light that comes and goes, and nothing that runs. */
export const drawBeam = (canvas, { full }, seconds, { colour = "#c9fff0", white = "#ffffff", calm = false } = {}) => {
  const c = canvas.getContext("2d"), { width: w, height: h } = canvas; c.clearRect(0, 0, w, h); if (full <= 0) return; c.globalCompositeOperation = "source-over";
  // (Light from the middle outward: columns of it, each a flat colour, the outer ones later.)
  const bands = calm ? 1 : 24; for (let n = 0; n < bands; n += 1) { const out = Math.abs((n + 0.5) / bands - 0.5) * 2, k = calm ? full : soft(full * 1.9 - out * 0.9); c.globalAlpha = k; c.fillStyle = white; c.fillRect(Math.floor((n / bands) * w), 0, Math.ceil(w / bands) + 1, h); c.globalAlpha = k * 0.55 * (1 - full * 0.75); c.fillStyle = colour; c.fillRect(Math.floor((n / bands) * w), 0, Math.ceil(w / bands) + 1, h); }
  if (!calm) for (const one of STREAKS) { const y = 1 - ((seconds * one.fast + one.at) % (1 + one.long)); c.globalAlpha = one.much * Math.min(1, full * 2.2) * (1 - 0.55 * full); c.fillStyle = one.much > 0.6 ? white : colour; c.fillRect(one.x * w, y * h, Math.max(1, one.wide * w), one.long * h); } c.globalAlpha = 1;
};
/** Beams him over. `made`: a promise of the other place, already begun; `onDark()`: nothing of the first place is seen any more; `onDown(place)`: before the first moment the other is seen; `size()`: the canvas's own. Gives { stop }, and `over`, a promise. */
export const beam = ({ canvas, made, onDark = () => {}, onDown = () => {}, look = {}, now = () => performance.now() / 1000, next = (go) => requestAnimationFrame(go) }) => {
  const from = now(); let ready = null, place = null, dark = false, down = false, stopped = false, wrong = null; const over = new Promise((done, fail) => {
    const turn = () => { if (stopped) { done(null); return; } if (wrong) { fail(wrong); return; } const seconds = now() - from, at = beamAt(seconds, dark ? ready : null); if (at.full >= 1 && !dark) { dark = true; onDark(); Promise.resolve(typeof made === "function" ? made() : made).then((it) => { place = it; ready = now() - from; }, (error) => { wrong = error; }); } if (at.down && !down) { down = true; onDown(place); } drawBeam(canvas, at, seconds, look); if (at.done) { done(place); return; } next(turn); }; turn();
  });
  return { over, stop() { stopped = true; } };
};
