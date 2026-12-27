/*! Open Historia — a planet as it is close up, for the planets' own picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// There is one Mars. The planet he presses among the others (skyScene.js) is drawn by the graphics card from the same maps and the same four numbers as the
// world from space (WorldView.jsx), on a canvas nobody sees, and put where its plain ball was: so its moons, his ships and his bases stay round it.
// Nothing is fetched before he comes near one. Where there is no graphics card, or the maps can't be read, `picture` gives nothing and the plain ball stays.
import { clamp, worldLook } from "./worldLook.js";
import { seaSpot } from "./around.js";
import { loadMaps } from "./worldMaps.js";

// How much more than the ball the picture holds, for the air over it; how fine it is drawn, coarser where the computer is slow.
export const ROOM = 1.15;
const SCALES = [0.4, 0.6, 0.8, 1], SLOW_MS = 30, MOST = 1500;

export const createNearWorld = ({ onReady = () => {} } = {}) => {
  let canvas = null, globe = null, none = false, gone = false, wanted = "", worn = "", sea = null, scale = SCALES.length - 1, times = [];
  const off = (why) => { console.warn("The planets are drawn without the graphics card.", why); none = true; globe = null; worn = ""; };
  const lost = (event) => { event.preventDefault(); off("the graphics card let go of them"); onReady(""); };
  return {
    // Which one he is near: its maps are fetched, and it is ready when onReady is called with its key. "" for none.
    go: async (place) => {
      wanted = place; if (!place || none || worn === place) return;
      try {
        const [maps, { createGlobe }] = await Promise.all([loadMaps(place), import("./globeGl.js")]); if (gone || none || wanted !== place) return;
        if (!globe) { canvas = document.createElement("canvas"); canvas.addEventListener("webglcontextlost", lost); globe = createGlobe(canvas); }
        globe.wear(maps); sea = seaSpot(place, maps); worn = place; onReady(place);
      } catch (error) { if (!gone) off(error); }
    },
    ready: (place) => Boolean(globe) && worn === place,
    seaAt: () => sea,
    // The ball `R` points across from its middle, as a picture to draw: { canvas, side, half }, its first `side` points each way; `half` of that in sizes of the ball. `bars` are 0 to 1.
    picture: (place, bars, R, more) => {
      if (!globe || worn !== place) return null;
      const r = Math.min(MOST, R) * SCALES[scale], side = Math.ceil(r * ROOM * 2) + 2;
      // (Never made smaller while he is near: a new size costs more than the room.)
      if (canvas.width < side) { canvas.width = side; canvas.height = side; }
      globe.draw({ ...worldLook(place, bars), ...more, R: r, x: side / 2, y: canvas.height - side / 2 });
      return { canvas, side, half: side / 2 / r };
    },
    // The time from one picture of the screen to the next, in milliseconds: a step coarser when that is too long to be smooth.
    took: (ms) => { times.push(ms); if (times.length < 8) return; const middle = times.sort((a, b) => a - b)[4]; times = []; if (middle > SLOW_MS && scale > 0) scale = clamp(scale - (middle > 90 ? 2 : 1), 0, SCALES.length - 1); },
    destroy: () => { gone = true; canvas?.removeEventListener("webglcontextlost", lost); globe?.destroy(); globe = null; },
  };
};
