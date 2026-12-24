/*! Open Historia — a bar drawn on a canvas, kept sharp and let go of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the scene screen's two drawn bars (tensionBar.js, fillBar.js) have in common: the canvas kept as wide as its place and as sharp as the screen,
// drawn only while it can be seen, and everything given back when the screen shuts. Under Reduce motion nothing runs: it is drawn once for each change.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const CREAM = "#F4E1D8", SHADE = "#D9BFB2", BACK = "#A88F84", EMPTY = "#3b1a26", EDGE = "#7a3a50";

// `tall`: its height; `step(dt)`: moved on by dt seconds; `draw(x, width)`; `settle()`: straight to where it is going, for Reduce motion.
export const barCanvas = (canvas, { tall, still = false, step, draw, settle }) => {
  const x = canvas.getContext("2d"); let width = 0, raf = 0, last = 0, seen = true, gone = false;
  const paint = () => { if (gone || !x || !width) return; x.clearRect(0, 0, width, tall); draw(x, width); };
  const size = () => {
    const w = canvas.clientWidth, dots = globalThis.devicePixelRatio || 1; if (!w || !x) return;
    width = w; canvas.width = Math.round(w * dots); canvas.height = Math.round(tall * dots); x.setTransform(dots, 0, 0, dots, 0, 0); paint();
  };
  const tick = (ms) => { raf = 0; if (gone || still || !seen || document.hidden) return; const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; step(dt, width); paint(); raf = requestAnimationFrame(tick); };
  const wake = () => { if (gone) return; if (still) { settle(width); paint(); } else if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const wide = globalThis.ResizeObserver ? new ResizeObserver(size) : null; wide?.observe(canvas);
  const eye = globalThis.IntersectionObserver ? new IntersectionObserver(([one]) => { seen = one.isIntersecting; wake(); }) : null; eye?.observe(canvas);
  document.addEventListener("visibilitychange", wake); size(); wake();
  return { wake, dispose() { gone = true; cancelAnimationFrame(raf); wide?.disconnect(); eye?.disconnect(); document.removeEventListener("visibilitychange", wake); } };
};
// Round light over a bar, as the picture he approved has it: bright along the top, dark underneath, in rows two dots high.
export const light = (x, y, h, w, dark = "44,10,28") => {
  for (let i = 0; i < h / 2; i++) {
    const v = (i + 0.5) / (h / 2), bright = Math.exp(-(((v - 0.2) / 0.12) ** 2)) * 0.13, deep = ease(0.5, 1, v) * 0.42 + ease(0.1, 0, v) * 0.16;
    x.fillStyle = bright > deep ? `rgba(255,255,255,${bright - deep})` : `rgba(${dark},${deep - bright})`; x.fillRect(1, y + i * 2, w, 2);
  }
};
