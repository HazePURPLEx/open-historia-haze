/*! Open Historia — made worlds: the great portal and the works of the Liss on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As planet/ring/onMap.js, for all their worlds: the map draws a world flat on a canvas of its own (world/globeGl.js), and this lays what hangs round it over that, the very same things as in the flight, looked at from so far off that nothing gets smaller with distance.
import { LinearSRGBColorSpace, Matrix4, Vector3, WebGLRenderer } from "three";
import { onBall } from "../../world/worldLook.js";
import { hungRound } from "./hung.js";

const AWAY = 1e5;
/** One for the whole map: `wear(place)` fetches what hangs round a world, then `draw` lays it over that. */
export const createWorksOn = (canvas, { light = false } = {}) => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" }), whole = new Matrix4(), eye = new Vector3(), sun = new Vector3(); let place = "", since = 0, hung = null, clean = true, gone = false, had = ""; renderer.outputColorSpace = LinearSRGBColorSpace; renderer.setClearColor(0, 0); renderer.setPixelRatio(1); renderer.autoClear = false;
  const clear = () => { if (!clean) { renderer.clear(); clean = true; } };
  return {
    get place() { return place; }, /** When it was there to be drawn. */ get since() { return since; }, clear,
    wear(next) { if (next === place) return; place = next; since = 0; hung?.dispose(); hung = null; clear(); hungRound(next).then((make) => { if (gone || place !== next) return; hung = make({ size: 1000, light }); since = performance.now(); }).catch((error) => console.warn("[map] what the Liss built isn't drawn", error)); },
    /** As globeGl.js draw() has it: `R` half the world's width in points of the canvas, `x`, `y` (up) its middle, `lon`, `tilt`, `sun` on the picture. */
    draw({ R, x, y, lon, tilt, sun: lit, seconds }) {
      if (!hung) return; const { width: W, height: H } = canvas, k = R / 1000, [a, b, c] = [[90, 0], [0, 90], [0, 0]].map(([lng, lat]) => onBall(lng, lat, lon, tilt)), deep = 1 / 6000, px = (2 * k) / W, py = (2 * k) / H; if (had !== `${W} ${H}`) { had = `${W} ${H}`; renderer.setSize(W, H, false); }
      whole.set(a.x * px, b.x * px, c.x * px, (2 * x) / W - 1, a.y * py, b.y * py, c.y * py, (2 * y) / H - 1, -a.z * deep, -b.z * deep, -c.z * deep, 0, 0, 0, 0, 1); eye.set(a.z, b.z, c.z).multiplyScalar(AWAY); sun.set(a.x * lit[0] + a.y * lit[1] + a.z * lit[2], b.x * lit[0] + b.y * lit[1] + b.z * lit[2], c.x * lit[0] + c.y * lit[1] + c.z * lit[2]).normalize();
      hung.set({ renderer, sun, seconds, flat: { whole, eye, point: 1 / k / AWAY } }); renderer.clear(); renderer.render(hung.group, hung.all[0].still); clean = false;
    },
    dispose() { gone = true; hung?.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
