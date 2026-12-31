/*! Open Historia — the test page for how a world looks from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. globe.mjs opens it: the ball of the game's own map (zoom/zoomView.js), with the maps the game makes for it.
import { placeAt } from "../../../src/runtime/space/places.js";
import { createGlobe } from "../../../src/Game/Space/world/globeGl.js";
import { barsNow, worldLook } from "../../../src/Game/Space/world/worldLook.js";
import { loadMaps } from "../../../src/Game/Space/world/worldMaps.js";
import { finished } from "../../../src/Game/Space/world/moltenMaps.js";
import { typeOf } from "../../../src/Game/Space/world/worldTypes.js";
import { madeMaps } from "../../../src/Game/Space/zoom/madeMaps.js";

const canvas = document.getElementById("c");
window.globe = async (place, { lng = 0, lat = 0, sun = [-0.62, 0.34, 0.71], size = 540, across = 0.84 } = {}) => {
  const world = placeAt(place), type = typeOf(world), work = madeMaps(world); let now = work.next(); while (!now.done) now = work.next(); const maps = { ...(await finished(place, now.value)), clouds: (await loadMaps("mars")).clouds };
  canvas.width = canvas.height = size; const it = createGlobe(canvas), l = Math.hypot(...sun); it.wear(maps);
  it.draw({ ...worldLook(place, barsNow(world.bars)), roof: 0, seaTint: type.sea, odd: type.odd || 0, grain: 1, R: (size / 2) * across, x: size / 2, y: size / 2, lon: (lng * Math.PI) / 180, tilt: (lat * Math.PI) / 180, drift: 0, sun: sun.map((v) => v / l) });
  const flat = document.createElement("canvas"); flat.width = flat.height = size; const c = flat.getContext("2d"); c.fillStyle = "#000"; c.fillRect(0, 0, size, size); c.drawImage(canvas, 0, 0); it.destroy(); return flat.toDataURL("image/png");
};
window.ready = true;
