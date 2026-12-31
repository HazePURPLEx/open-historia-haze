/*! Open Historia — made worlds: what kinds of places there are to go to in a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same for every people. What a place is called, what it sells and who keeps it is in that people's own list (doings/<people>/doings.js).
//   word    what it is called where it has no name of its own     sign   how it is drawn on the map, on a square 2 wide to each side of its middle: [["line", x, y, x, y, …] or ["round", x, y, r] or ["full", x, y, …]]
//   tint    its colour on the map                                  does   what pressing E there does, in words (a place may have its own: `does`)
const kind = (word, tint, does, sign) => Object.freeze({ word, tint, does, sign });
export const KINDS = Object.freeze({
  arms: kind("Weapons", "#ff9d6b", "See the weapons", [["line", -1.2, -0.5, 1.2, -0.5, 1.2, 0.05, -0.1, 0.05, -0.35, 0.95, -0.95, 0.95, -0.7, 0.05, -1.2, 0.05, -1.2, -0.5]]),
  food: kind("Food", "#ffd27a", "Sit down and eat", [["line", -0.75, -1.1, -0.75, 1.1], ["line", -1.05, -1.1, -1.05, -0.35, -0.45, -0.35, -0.45, -1.1], ["line", 0.7, 1.1, 0.7, -1.1, 0.25, -0.6, 0.25, 0.1, 0.7, 0.1]]),
  grocer: kind("Food shop", "#ffb38a", "See what there is", [["line", -1.05, -0.1, 1.05, -0.1, 0.7, 1.05, -0.7, 1.05, -1.05, -0.1], ["line", -0.7, -0.1, -0.35, -0.95, 0.35, -0.95, 0.7, -0.1]]),
  clothes: kind("Clothes", "#f6c7e0", "See the clothes", [["line", -0.45, -1.0, -1.2, -0.45, -0.8, 0.1, -0.6, -0.05, -0.6, 1.05, 0.6, 1.05, 0.6, -0.05, 0.8, 0.1, 1.2, -0.45, 0.45, -1.0, 0, -0.65, -0.45, -1.0]]),
  club: kind("Dance club", "#ff8fb0", "Go to the bar", [["line", -0.45, 0.75, -0.45, -1.0, 0.95, -1.2, 0.95, 0.5], ["full", -0.8, 0.8, 0.36], ["full", 0.6, 0.55, 0.36]]),
  train: kind("Train", "#8fe9ff", "Wait for the train", [["line", -0.8, -1.05, 0.8, -1.05, 0.8, 0.6, -0.8, 0.6, -0.8, -1.05], ["line", -0.8, -0.25, 0.8, -0.25], ["line", -0.45, 0.6, -0.85, 1.15], ["line", 0.45, 0.6, 0.85, 1.15]]),
  beam: kind("Teleporter", "#a9ffd9", "Step into the light", [["round", 0, 0.75, 0.95, 0.35], ["line", -0.6, 0.4, -0.6, -1.1], ["line", 0, 0.55, 0, -1.25], ["line", 0.6, 0.4, 0.6, -1.1]]),
  market: kind("Market", "#c9f0a2", "Buy and sell by the load", [["line", -1.0, -0.35, 1.0, -0.35, 0.75, 1.0, -0.75, 1.0, -1.0, -0.35], ["line", -0.5, -0.35, -0.2, -1.1, 0.2, -1.1, 0.5, -0.35]]),
  jobs: kind("Work", "#d9e2ff", "Read the job board", [["line", -0.85, -1.05, 0.85, -1.05, 0.85, 1.05, -0.85, 1.05, -0.85, -1.05], ["line", -0.45, -0.45, 0.45, -0.45], ["line", -0.45, 0, 0.45, 0], ["line", -0.45, 0.45, 0.1, 0.45]]),
  home: kind("Home", "#ffe6b8", "Look at the home", [["line", -1.15, 0, 0, -1.1, 1.15, 0], ["line", -0.8, -0.3, -0.8, 1.0, 0.8, 1.0, 0.8, -0.3], ["line", -0.25, 1.0, -0.25, 0.3, 0.25, 0.3, 0.25, 1.0]]),
  boat: kind("Boats", "#9fe0ff", "", [["line", -1.15, 0.25, 1.2, 0.25, 0.7, 0.95, -0.75, 0.95, -1.15, 0.25], ["line", -0.7, 0.25, -0.55, -0.45, 0, -0.75, 0.55, -0.45, 0.75, 0.25]]),
  port: kind("Space port", "#ffffff", "Go back up to the station", [["line", 0, -1.2, 0.5, -0.1, 0.5, 0.6, 1.1, 1.1, -1.1, 1.1, -0.5, 0.6, -0.5, -0.1, 0, -1.2]]),
  cell: kind("Your cell", "#ffe6b8", "Sit down on your bed", [["line", -1.15, 0.9, -1.15, -0.7], ["line", -1.15, 0.45, 1.15, 0.45, 1.15, 0.9], ["line", -1.15, 0.05, 1.15, 0.05, 1.15, 0.45], ["round", -0.7, -0.3, 0.3]]),
  hatch: kind("Hatch", "#a9ffd9", "Go through the hatch", [["line", -0.8, 1.05, -0.8, -0.3, -0.5, -0.9, 0.5, -0.9, 0.8, -0.3, 0.8, 1.05, -0.8, 1.05], ["line", -0.45, 0.1, 0.45, 0.1], ["line", -0.45, 0.55, 0.45, 0.55]]),
  store: kind("Store", "#ff9d6b", "Take back what is yours", [["line", -1.0, -1.05, 1.0, -1.05, 1.0, 1.05, -1.0, 1.05, -1.0, -1.05], ["line", 0, -1.05, 0, 1.05], ["full", -0.3, 0, 0.14], ["full", 0.3, 0, 0.14]]),
  lift: kind("Lift", "#ffffff", "Go up", [["line", -0.95, -1.1, 0.95, -1.1, 0.95, 1.1, -0.95, 1.1, -0.95, -1.1], ["line", -0.45, 0.2, 0, -0.45, 0.45, 0.2], ["line", 0, -0.45, 0, 0.7]]),
  sight: kind("Sight", "#f1e3c0", "", [["line", 0, -1.1, 1.1, -0.3, -1.1, -0.3, 0, -1.1], ["line", -0.7, -0.3, -0.7, 0.8], ["line", 0, -0.3, 0, 0.8], ["line", 0.7, -0.3, 0.7, 0.8], ["line", -1.1, 0.95, 1.1, 0.95]]),
});
/** Draws a place's sign: `s` is half as wide as the whole of it. */
export const drawSign = (c, key, x, y, s, colour) => {
  const { sign } = KINDS[key]; c.save(); c.translate(x, y); c.scale(s / 1.5, s / 1.5); c.lineWidth = 0.26; c.lineJoin = c.lineCap = "round"; c.strokeStyle = c.fillStyle = colour;
  for (const [how, ...p] of sign) { c.beginPath(); if (how === "line") for (let n = 0; n < p.length; n += 2) c[n ? "lineTo" : "moveTo"](p[n], p[n + 1]); else c.ellipse(p[0], p[1], p[2], p[3] ?? p[2], 0, 0, Math.PI * 2); if (how === "full") c.fill(); else c.stroke(); } c.restore();
};
