/*! Open Historia — the test page for the Liss' world from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. globe.mjs opens it.
import { createGlobe } from "../../../src/Game/Space/world/globeGl.js";
import { loadMaps } from "../../../src/Game/Space/world/worldMaps.js";
import { worldLook } from "../../../src/Game/Space/world/worldLook.js";
import { HOME_LOOKS } from "../../../src/Game/Space/world/exotic.js";

const canvas = document.getElementById("c"), WORLD = "p:r165-3:3", look = HOME_LOOKS.liss, [air, warmth, water, life] = look.air; let globe = null;
// `at`: [lng, lat] in the middle; `R`: half the ball's width in points; `sun`: from where the light comes, as the picture is seen.
window.shoot = async ({ at = [0, 0], w = 900, h = 900, R = 400, sun, drift = 0, marks = [] }) => {
  canvas.width = w; canvas.height = h; if (!globe) { globe = createGlobe(canvas); globe.wear(await loadMaps(WORLD)); }
  const lon = (at[0] * Math.PI) / 180, tilt = (at[1] * Math.PI) / 180, bars = { air: air / 100, warmth: warmth / 100, water: water / 100, life: life / 100, frost: 0 }, all = { ...worldLook(WORLD, bars), odd: look.odd, seaTint: look.sea, R, x: w / 2, y: h / 2, lon, tilt, drift, ...(sun ? { sun: sun.map((v) => v / Math.hypot(...sun)) } : {}) };
  const from = performance.now(); globe.draw(all); const over = document.createElement("canvas"); over.width = w; over.height = h; const g = over.getContext("2d"); g.fillStyle = "#04060a"; g.fillRect(0, 0, w, h); g.drawImage(canvas, 0, 0); g.font = "600 15px sans-serif"; g.textBaseline = "middle";
  for (const [name, lng, lat] of marks) { const a = ((lng - at[0]) * Math.PI) / 180, b = (lat * Math.PI) / 180, x = Math.sin(a) * Math.cos(b), y0 = Math.sin(b), z0 = Math.cos(a) * Math.cos(b), y = y0 * Math.cos(tilt) - z0 * Math.sin(tilt), z = y0 * Math.sin(tilt) + z0 * Math.cos(tilt); if (z < 0.05) continue; const X = w / 2 + x * R, Y = h / 2 - y * R; g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.arc(X, Y, 7, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.8)"; g.strokeText(name, X + 12, Y); g.fillStyle = "#fff"; g.fillText(name, X + 12, Y); }
  return { url: over.toDataURL("image/jpeg", 0.93), said: { ms: Math.round(performance.now() - from) } };
};
window.ready = true;
