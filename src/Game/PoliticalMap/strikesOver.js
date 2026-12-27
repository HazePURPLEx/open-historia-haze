/*! Open Historia — the game's own strikes, flown over the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the only flaw is the animations look very cartoony compared to the animtions we have ingame" (HazePURPLEx, 2026-12-23 03:19). So
// these are the game's: the missiles, bombers, drones and blasts of Map/strikeScene.js, drawn by Map/strikeCustomLayer.js, given this
// map's view as a plain matrix. A canvas of its own over the map, made the first time something flies, and still but while it does.
import { createStrikeLayer } from "../Map/strikeCustomLayer.js";
import { LAUNCH_REACHED_ORBIT_EVENT, planTurnStrikes, ringOf, strikeItemsAt } from "../Map/strikeScene.js";
import { latOf, WORLD_KM as ROUND_KM } from "./geometry.js";

// `view`: the map's own (flatMap.js). `still()`: Reduce motion.
export const createStrikesOver = (canvas, view, { still = () => false } = {}) => {
  let gl = null, layer = null, flying = [], waiting = 0, failed = false;
  const scale = () => Math.cos((latOf(view.y) * Math.PI) / 180) / view.k;
  const frame = () => {
    const now = performance.now(), items = { ribbons: [], points: [], discs: [] };
    flying = flying.filter(({ at, plan }) => (now - at) / 1000 <= plan.lasts);
    if (!flying.length) return null;
    for (const one of flying) {
      const { at, plan } = one;
      if (now < at) continue;
      const seen = strikeItemsAt(plan, (now - at) / 1000, { kmPerPixel: scale() });
      items.ribbons.push(...seen.ribbons); items.points.push(...seen.points);
      for (const disc of seen.discs) items.discs.push({ ...disc, rim: ringOf(disc.centre, disc.km, 1) });
      // (A rocket at the top of its climb: said once, as the other map says it.)
      for (const top of seen.reached ?? []) if (!top.asat && !one.up?.has(top.key)) { (one.up ??= new Set()).add(top.key); window.dispatchEvent(new CustomEvent(LAUNCH_REACHED_ORBIT_EVENT, { detail: { from: top.from, top: top.top, id: plan.id } })); }
    }
    return items;
  };
  const ready = () => {
    if (gl || failed) return Boolean(gl);
    gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) { failed = true; return false; }
    layer = createStrikeLayer({ id: "flat-strikes", frame, onError: (error) => console.warn("[political map] a strike could not be drawn:", error) });
    // (What of the world is on the screen, in degrees: it draws a strike on every turn of it there is.)
    const edge = (side) => ((view.x + (side * view.width) / 2 / view.k) / ROUND_KM) * 360;
    layer.onAdd({ getCanvas: () => canvas, getBounds: () => ({ getWest: () => edge(-1), getEast: () => edge(1) }) }, gl);
    return true;
  };
  const draw = () => {
    waiting = 0;
    const wide = Math.round(view.width * view.ratio), high = Math.round(view.height * view.ratio);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    gl.viewport(0, 0, wide, high); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const across = (view.k * ROUND_KM * 2) / view.width, down = (view.k * ROUND_KM * 2) / view.height;
    layer.render(gl, { modelViewProjectionMatrix: [across, 0, 0, 0, 0, -down, 0, 0, 0, 0, 0, 0, -(view.x / ROUND_KM + 0.5) * across, (view.y / ROUND_KM + 0.5) * down, 0, 1] });
    canvas.hidden = !flying.length;
    if (flying.length) waiting = requestAnimationFrame(draw);
  };
  return {
    // `endsOf(strike)`: its two places, { from, to }, [lng, lat] each. What was set going: [{ plan, after }].
    play: (strikes, endsOf) => {
      if (still() || !ready()) return [];
      const now = performance.now(), plans = planTurnStrikes(strikes, endsOf, { flat: true, kmPerPixel: scale() });
      for (const { plan, after } of plans) { flying = flying.filter((one) => one.plan.id !== plan.id); flying.push({ plan, at: now + after * 1000 }); }
      if (plans.length) { canvas.hidden = false; waiting ||= requestAnimationFrame(draw); }
      return plans;
    },
    destroy: () => { cancelAnimationFrame(waiting); flying = []; if (gl) { layer.onRemove(null, gl); gl.getExtension("WEBGL_lose_context")?.loseContext(); } gl = null; },
  };
};
