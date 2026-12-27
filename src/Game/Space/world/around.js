/*! Open Historia — what goes round a world that is being made green, and where its sea is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Drawn over the ball, from its middle, on a plain canvas: by the world from space (WorldView.jsx) and by the planets (skyScene.js).
// Where the first sea is, for its name: the northern lowland of Mars; elsewhere the middle of the lowest ground.
const SEA_AT = new Map([["mars", { lng: -35, lat: 52 }]]);
export const seaSpot = (place, maps) => { if (!SEA_AT.has(place)) { const { w, h, data } = maps.heights; let best = 0, low = 1e9; for (let y = Math.floor(h * 0.2); y < h * 0.8; y += 4) for (let x = 0; x < w; x += 4) { const at = (y * w + x) * 4, one = data[at] * 16 + data[at + 1] / 17; if (one < low) { low = one; best = y * w + x; } } SEA_AT.set(place, { lng: ((best % w) / w) * 360 - 180, lat: 90 - (Math.floor(best / w) / h) * 180 }); } return SEA_AT.get(place); };
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const MIRRORS = 22, COMET_S = 7;

// The mirrors: a ring of small bright points, dimmer behind and gone where the world hides them.
export const drawMirrors = (g, R, t, dots) => {
  for (let n = 0; n < MIRRORS; n += 1) {
    const a = (n / MIRRORS) * Math.PI * 2 + t * 0.06, x = Math.cos(a) * 1.24, z = Math.sin(a) * 1.24, y = z * -0.36 + x * 0.16; if (z < 0 && Math.hypot(x, y) < 1.005) continue;
    const bright = 0.3 + 0.7 * Math.max(0, Math.sin(a * 2 + n)) ** 2, s = dots * (z < 0 ? 1.5 : 2.4);
    g.globalAlpha = bright * (z < 0 ? 0.55 : 1); g.fillStyle = "#fff3d2"; g.beginPath(); g.moveTo(x * R + s * 1.8, y * R); g.lineTo(x * R, y * R + s * 0.7); g.lineTo(x * R - s * 1.8, y * R); g.lineTo(x * R, y * R - s * 0.7); g.fill();
  }
  g.globalAlpha = 1;
};
// A comet: it comes in along a bend, brightens, and leaves a cloud where it came down. Never a flash.
export const drawComet = (g, R, t, dots) => {
  const turn = Math.floor(t / COMET_S), part = (t % COMET_S) / COMET_S, a = hash(turn) * Math.PI * 2, d = 0.25 + hash(turn + 0.5) * 0.45, to = [Math.cos(a) * d, Math.sin(a) * d], from = [Math.cos(a - 0.9) * 2.1, Math.sin(a - 0.9) * 2.1], bend = [Math.cos(a - 0.35) * 1.35, Math.sin(a - 0.35) * 1.35];
  const at = (u) => [0, 1].map((n) => ((1 - u) ** 2 * from[n] + 2 * u * (1 - u) * bend[n] + u * u * to[n]) * R);
  if (part < 0.62) {
    const head = (part / 0.62) ** 1.6; g.lineCap = "round";
    for (let n = 16; n > 0; n -= 1) { const u = head - n * 0.011; if (u < 0) continue; const [x, y] = at(u), [x2, y2] = at(u + 0.012); g.globalAlpha = (1 - n / 17) ** 2 * 0.8; g.strokeStyle = "#dff0ff"; g.lineWidth = dots * 2.6 * (1 - n / 18); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); }
    const [x, y] = at(head); g.globalAlpha = 0.95; g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, dots * 1.7, 0, 7); g.fill();
  } else {
    const gone = (part - 0.62) / 0.38; g.fillStyle = "#f3f7fb";
    for (let n = 0; n < 7; n += 1) { const b = hash(turn * 9 + n) * 6.28, far = hash(turn * 9 + n + 0.3) * R * 0.05 * gone; g.globalAlpha = 0.3 * Math.min(1, gone * 6) * (1 - gone) ** 1.3; g.beginPath(); g.arc(to[0] * R + Math.cos(b) * far, to[1] * R + Math.sin(b) * far * 0.7, R * (0.012 + 0.035 * gone), 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
};
