/*! Open Historia — what stands round a ship on the ground, for its windows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same ground and sky he lands on and lifts off from (land/), drawn once in all six directions from where the ship stands, without the ship itself. Nothing passes while he is
// aboard, so the windows look into these pictures (outside.js) and all else of it is given back before the ship is drawn.
import { createDown } from "../land/inGame.js";
import { createFly } from "../fly/scene.js";

const FULL = Object.freeze({ air: 1, warmth: 0.75, water: 0.45, life: 1, frost: 0 });
/** The Earth's own land, as land/ takes a world's. `spot`: where the ship stands on it. */
export const onEarth = (place, { lng, lat, turn = 0 }) => ({ ...place, world: { maps: place.earth.maps, look: { bars: FULL, sea: 0, veil: 0, veilColour: [0, 0, 0], roof: 0 }, airless: false, seaTint: [1, 1, 1] }, stands: { lng, lat, turn }, turns: true });

const LONGEST = 45000, rest = () => new Promise((go) => { window.setTimeout(go); });
/** `place`: fly/places.js placeToFly's, with a ship that `stands` there; `craft`: the ship; `city(mark)` and `hour()`: as createDown's; `size`: how many points each picture has across; `stops()`: he has left.
    Gives [{ turn, picture (a canvas) }] as the ship lies, or null where there is no ground to draw. */
export const groundRound = async ({ place, craft, city, hour, calm = false, size = 1400, stops = () => false }) => {
  const canvas = document.createElement("canvas"), down = createDown({ canvas, calm, city, hour }), dressed = down.dress(place); let fly = null;
  try {
    if (!dressed.first) return null; fly = createFly(canvas, { place, calm, craft }); down.arrive(fly, craft, dressed); fly.size(64, 64, 1); down.size(64, 64, 1);
    const until = performance.now() + LONGEST; let told = down.frame(0, {}, { x: 0, y: 0 });
    while (told.waits) { if (stops() || performance.now() > until) return null; await rest(); told = down.frame(0, {}, { x: 0, y: 0 }); }
    if (!told.down) return null; fly.size(size, size, 1); down.size(size, size, 1);
    return down.landing.round((turn) => { const picture = document.createElement("canvas"); picture.width = picture.height = size; picture.getContext("2d").drawImage(canvas, 0, 0); return { turn, picture }; });
  } finally { down.dispose(); fly?.dispose(); }
};
