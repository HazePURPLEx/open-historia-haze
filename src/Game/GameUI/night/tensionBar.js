/*! Open Historia — the tension between them, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A pink bar that fills with the tension, a coat of cream along its edges and strings of it from one to the other as The Creamer builds. The strings sway,
// gently or quickly as the pace is; the bar itself only ever fills to where it is. The picture is the owner's (24 December 2026: "the tension bar").
//   const bar = openTension(canvas, { still });  bar.set({ tension: 0..1, creamer: 0..1, pace: 0..3, on });  bar.hit();  bar.dispose()
import { BACK, CREAM, EDGE, EMPTY, SHADE, barCanvas, clamp, light } from "./barCanvas.js";

const TOP = 3, TALL = 104, STRINGS = 22;
const PINKS = [[186, 62, 112], [218, 74, 130], [244, 92, 150]];
const HOW = [0.12, 0.35, 0.7, 1], PUSH = [0.35, 0.55, 0.8, 1];
const STRING = Array.from({ length: STRINGS }, (_, j) => ({ x: (j + 0.5) / STRINGS + 0.022 * Math.sin(j * 4.7), at: ((j * 7) % STRINGS) / STRINGS * 0.86, k: 0.45 + 1.05 * ((j * 0.618) % 1), back: j % 3 === 2 }));

export const openTension = (canvas, { still = false } = {}) => {
  let to = { tension: 0.2, creamer: 0, pace: 1, on: false }, tension = null, coat = 0, pace = 0, push = 0, hit = 0, turn = 0, roll = 0;
  const pink = () => { const q = clamp(tension) * 2, i = q < 1 ? 0 : 1; return `rgb(${PINKS[i].map((v, j) => Math.round(v + (PINKS[i + 1][j] - v) * (q - i))).join(",")})`; };
  const thick = (at, top) => (2 + 15 * coat) * (0.66 + 0.26 * Math.sin(at * 0.021 + (top ? 0 : 2.4)) + 0.16 * Math.sin(at * 0.052 + (top ? 1 : 4)));
  const string = (x, one, w) => {
    const end = 1 + w * tension - 16, at = one.x * w, grown = clamp((coat - one.at) * 5) * clamp((end - at) / 14); if (!grown) return;
    const sway = (2 + 13 * pace + 7 * push) * Math.sin(turn * 6.28 + one.x * 7), lean = 46 * Math.sin(one.x * 61 + 1), from = TOP + thick(at, 1) * 0.6, down = TOP + TALL - thick(at, 0) * 0.6;
    const wide = (0.7 + 2.3 * coat * one.k * one.k) * grown * (1 - 0.2 * push), left = [], right = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26, px = at + lean * (t - 0.5) + Math.sin(t * Math.PI) * (3 * Math.sin(roll * 1.2 + one.x * 20) + sway), py = from + (down - from) * t, ends = Math.abs(2 * t - 1), half = wide * (0.5 + 0.5 * ends ** 2 + 4.2 * ends ** 9);
      left.push([px - half, py]); right.unshift([px + half, py]);
    }
    const shape = (by, colour) => { x.fillStyle = colour; x.beginPath(); [...left, ...right].forEach((p, i) => (i ? x.lineTo(p[0] + by, p[1]) : x.moveTo(p[0] + by, p[1]))); x.fill(); };
    if (!one.back) shape(1.8, SHADE);
    shape(0, one.back ? BACK : CREAM);
  };
  const draw = (x, width) => {
    const w = width - 2, box = () => { x.beginPath(); x.roundRect(1, TOP, w, TALL, 10); };
    box(); x.fillStyle = EMPTY; x.fill(); x.save(); box(); x.clip();
    x.save(); x.beginPath(); x.rect(-9, TOP - 9, 10 + w * tension, TALL + 18); x.fillStyle = pink(); x.fill(); x.clip();
    if (coat > 0.02) {
      for (const back of [true, false]) for (const one of STRING) if (one.back === back) string(x, one, w);
      const end = 1 + w * tension + 4;
      for (const top of [1, 0]) for (const [by, colour] of [[1.8, SHADE], [0, CREAM]]) {
        x.fillStyle = colour; x.beginPath(); x.moveTo(-4, top ? TOP - 4 : TOP + TALL + 4);
        for (let at = -4; at <= end; at += 5) { const t = thick(at, top) + by; x.lineTo(at, top ? TOP + t : TOP + TALL - t); }
        x.lineTo(end, top ? TOP - 4 : TOP + TALL + 4); x.fill();
      }
    }
    x.restore(); light(x, TOP, TALL, w); x.restore(); box(); x.strokeStyle = EDGE; x.lineWidth = 2; x.stroke();
  };
  const step = (dt) => {
    const k = Math.min(1, dt * 2.4), at = clamp(Math.round(to.pace), 0, 3);
    tension += (to.tension - tension) * k; coat += (to.creamer - coat) * k; hit = Math.max(0, hit - dt / 1.6);
    push += (hit * PUSH[at] - push) * Math.min(1, dt * 6); pace += ((to.on ? HOW[at] : 0) - pace) * k; turn = (turn + dt * (0.35 + 1.15 * pace)) % 1; roll += dt * (0.35 + push);
  };
  const settle = () => { tension = to.tension; coat = to.creamer; pace = 0; push = 0; };
  tension = to.tension; const bar = barCanvas(canvas, { tall: TALL + 6, still, step, draw, settle }); let first = true;
  return {
    set(next) { to = { ...to, ...next, tension: clamp(next.tension ?? to.tension), creamer: clamp(next.creamer ?? to.creamer) }; if (first) { first = false; tension = to.tension; coat = to.creamer; } bar.wake(); },
    hit() { hit = 1; }, dispose: bar.dispose,
  };
};
