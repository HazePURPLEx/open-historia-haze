/*! Open Historia — her fill bar, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It rises towards what he has left in her, and no further; with nothing new it stays where it is. The swimmers are in it from the first of it, more as it
// fills. The picture is the owner's (24 December 2026: "her fill bar").
//   const bar = openFill(canvas, { still });  bar.set(0..1);  bar.dispose()
import { BACK, CREAM, EDGE, EMPTY, SHADE, barCanvas, clamp, ease, light } from "./barCanvas.js";

const TOP = 3, TALL = 104, MOST = 26, LUMP = "#EBD3C8", RIM = "#B98C7C", HEAD = "#FFFDFB";

export const openFill = (canvas, { still = false } = {}) => {
  const swimmers = Array.from({ length: MOST }, (_, i) => ({ x: 0, v: 0.12 + 0.76 * ((i * 0.618) % 1), z: 0.55 + 0.25 * ((i * 0.377) % 1), d: 1, t: i * 1.7, a: 0, s: 0.7 + 0.6 * ((i * 0.271) % 1) }));
  let full = 0, goal = 0, kick = 0, turn = 0, flow = 0.12, roll = 0, strings = [], wait = 0;
  const surge = () => Math.sin(turn * Math.PI * 2) * flow;
  // Where the front of it is, at height v (0 the top, 1 the bottom).
  const front = (v, w) => {
    const k = ease(0.1, 0.55, full), run = (1 - k) * w * 0.3 * (v ** 2.2 - 0.45), lobe = k * w * 0.03 * (Math.sin(v * 6.3 + 0.8 + roll * 0.6) + 0.55 * Math.sin(v * 12.5 + 2 - roll * 0.4));
    return 1 + w * (0.05 + 1.08 * full) - w * 0.36 * (1 - ease(0, 0.08, full)) + run + lobe + surge() * w * 0.014 * (1 + v);
  };
  const draw = (x, width) => {
    const w = width - 2, k = ease(0.1, 0.6, full), box = () => { x.beginPath(); x.roundRect(1, TOP, w, TALL, 10); };
    box(); x.fillStyle = EMPTY; x.fill(); x.save(); box(); x.clip();
    if (full > 0) {
      for (const back of [true, false]) for (const one of strings) {
        if (one.back !== back) continue;
        const a = front(one.v, w) - 7, q = one.x - a; if (q < 8) continue;
        const y1 = TOP + TALL * one.v, y2 = TOP - 3, th = (1 + one.r * (0.45 + 0.75 * k)) * clamp(one.age * 2.5) * clamp(1.35 - q / (w * 0.26)), mx = a + q * 0.62 + Math.sin(roll * 2 + one.r * 3) * 3, my = y1 + 6 + q * 0.1; if (th < 0.4) continue;
        const left = [], right = [];
        for (let i = 0; i <= 24; i++) {
          const t = i / 24, o = 1 - t, px = o * o * a + 2 * o * t * mx + t * t * one.x, py = o * o * y1 + 2 * o * t * my + t * t * y2, tx = 2 * o * (mx - a) + 2 * t * (one.x - mx), ty = 2 * o * (my - y1) + 2 * t * (y2 - my), n = Math.hypot(tx, ty) || 1, wd = th * (1 + 2.2 * Math.abs(2 * t - 1) ** 5);
          left.push([px - ty / n * wd, py + tx / n * wd]); right.unshift([px + ty / n * wd, py - tx / n * wd]);
        }
        const shape = (by, colour) => { x.fillStyle = colour; x.beginPath(); [...left, ...right].forEach((p, i) => (i ? x.lineTo(p[0] + by, p[1] + by) : x.moveTo(p[0] + by, p[1] + by))); x.fill(); };
        if (!back) shape(1.6, SHADE);
        shape(0, back ? BACK : CREAM);
      }
      const body = (by) => { x.beginPath(); x.moveTo(-8, TOP - 9); for (let i = 0; i <= 50; i++) x.lineTo(front(i / 50, w) + by, TOP + TALL * i / 50); x.lineTo(-8, TOP + TALL + 9); x.closePath(); };
      body(4); x.fillStyle = SHADE; x.fill(); body(0); x.fillStyle = CREAM; x.fill(); x.save(); body(0); x.clip(); x.lineCap = "round";
      for (let i = 0; i < 13; i++) {
        const span = w * 1.25, px = ((i * 0.0917 * span * 1.7 + roll * w * 0.05) % span) - w * 0.1, py = TOP + TALL * (0.12 + 0.76 * ((i * 0.382) % 1)), rx = w * (0.045 + 0.03 * ((i * 0.617) % 1)), ry = TALL * (0.1 + 0.07 * ((i * 0.271) % 1)) * (1 + 0.12 * surge());
        const oval = (dx, dy, a, b, turned, colour) => { x.fillStyle = colour; x.beginPath(); x.ellipse(px + dx, py + dy, a, b, turned, 0, 7); x.fill(); };
        x.globalAlpha = 0.35 + 0.45 * k; oval(3, 5, rx, ry, -0.12, LUMP); oval(0, 0, rx, ry, -0.12, "#F9EBE4"); x.globalAlpha = 0.8 * k; oval(-rx * 0.35, -ry * 0.45, rx * 0.22, ry * 0.13, -0.2, "#fff");
      }
      for (const [i, one] of swimmers.entries()) {
        if (!one.a) continue; const z = one.z;
        x.save(); x.globalAlpha = one.a; x.translate(one.x, TOP + TALL * (one.v + 0.05 * Math.sin(one.t * 0.9 + i))); x.scale(one.d, 1); x.rotate(0.15 * Math.cos(one.t * 0.9 + i));
        for (const [thick, colour] of [[4.6 * z, RIM], [2.4 * z, HEAD]]) { x.strokeStyle = colour; x.lineWidth = thick; x.beginPath(); for (let q = 0; q <= 16; q++) { const u = q / 16, tx = -6 * z - u * 34 * z, ty = Math.sin(u * 7 - one.t * 7) * 6 * z * u; if (q) x.lineTo(tx, ty); else x.moveTo(tx, ty); } x.stroke(); }
        x.fillStyle = HEAD; x.strokeStyle = RIM; x.lineWidth = 1.2 * z; x.beginPath(); x.ellipse(0, 0, 9 * z, 6 * z, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = LUMP; x.beginPath(); x.ellipse(2.5 * z, z, 3.4 * z, 2.6 * z, 0, 0, 7); x.fill(); x.restore();
      }
      x.restore(); x.globalAlpha = 1;
    }
    light(x, TOP, TALL, w, "45,20,25"); x.restore(); box(); x.strokeStyle = EDGE; x.lineWidth = 2; x.stroke();
  };
  const step = (dt, width) => {
    const w = width - 2; kick = Math.max(0, kick - dt / 2.6); flow += (0.12 + 0.85 * kick - flow) * Math.min(1, dt * 3); turn = (turn + (0.3 + 1.1 * flow) * dt) % 1; roll += dt * (0.15 + flow * 0.9);
    full += Math.min(goal - full, dt * 0.115); wait -= goal > full ? dt * 2.6 : 0;
    if (wait < 0 && strings.length < 9 && full < 0.93) { wait = 0.5 + Math.random() * 0.6; const v = 0.18 + Math.random() * 0.6; strings.push({ v, x: Math.max(front(v, w), front(0, w)) + 14 + Math.random() * w * (0.03 + 0.13 * flow), r: 1.5 + Math.random() * 3.5, back: Math.random() < 0.4, age: 0 }); }
    for (const one of strings) one.age += dt;
    strings = strings.filter((one) => one.x > front(0, w) - 14);
    const speed = 0.35 + flow * 1.5, here = Math.round(MOST * full);
    for (const [i, one] of swimmers.entries()) {
      if (i >= here) { one.a = 0; continue; }
      const far = Math.min(front(one.v, w) - 16, w - 12); if (!one.a) one.x = Math.random() * Math.max(10, far);
      one.a = Math.min(1, one.a + dt * 1.2); one.t += dt * speed * 1.3; one.x += one.d * one.s * speed * dt * 48; if (one.x > far) { one.d = -1; one.x = far; } else if (one.x < 18) one.d = 1;
    }
  };
  // Still: as full as it is, the swimmers each in a place of their own.
  const settle = (width) => { full = goal; strings = []; const here = Math.round(MOST * full); for (const [i, one] of swimmers.entries()) { one.a = i < here ? 1 : 0; one.x = 18 + ((i * 0.618 + 0.31) % 1) * Math.max(0, Math.min(front(one.v, width - 2) - 34, width - 40)); } };
  const bar = barCanvas(canvas, { tall: TALL + 6, still, step, draw, settle }); let first = true;
  return { set(next) { const to = clamp(Number(next) || 0); if (first) { first = false; full = to; } else if (to > goal) kick = 1; else if (to < goal) strings = []; goal = to; bar.wake(); }, dispose: bar.dispose };
};
