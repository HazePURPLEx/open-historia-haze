/*! Open Historia — the test page for the boats of the Liss: the made worlds' page with boats in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. `node scripts/space-age/liss-boats/shoot.mjs <folder> <shots.json> [names]`: shots as made-worlds/page.js has them, and `boats`: rows as boat/looks.js draws them; `things`: [shape, x, y, z, turn].
import "../made-worlds/page.js";
import { createBoatLooks } from "../../../src/Game/Space/boat/looks.js";
import { ROW } from "../../../src/Game/Space/made/spread.js";

const plain = window.shoot; let of = null, looks = null, puts = {}, now = {};
window.shoot = async (one) => {
  const key = `${one.world},${one.hour},${one.sun}`; if (!window.it() || window.of_ !== key) { console.info(JSON.stringify(await window.open_({ graphics: "high", ...one, kind: "made" }))); window.of_ = key; } const it = window.it(); now = one;
  if (of !== it) { looks = createBoatLooks(it); of = it; puts = {}; const render = it.render; it.render = (...a) => { looks.show(now.boats || []); const by = {}; for (const [shape, x, y, z, turn = 0] of now.things || []) (by[shape] ||= []).push([x, y, z, turn, 1, 1, 0, 0, 1, 2.5]); for (const [shape, rows] of Object.entries(by)) { const list = new Float32Array(rows.length * ROW); rows.forEach((row, n) => list.set(row, n * ROW)); (puts[shape] ||= it.moving(shape))(list, rows.length); } return render(...a); }; it.shadows(); }
  return plain({ graphics: "high", ...one, kind: "made" });
};
