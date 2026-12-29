/*! Open Historia — the game's own strikes, flown over the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the only flaw is the animations look very cartoony compared to the animtions we have ingame" (HazePURPLEx, 2026-12-23 03:19). So
// these are the game's: the missiles, bombers, drones and blasts of Map/strikeScene.js, drawn by Map/strikeCustomLayer.js, given this
// map's view as a plain matrix. A canvas of its own over the map, made the first time something flies, and still but while it does.
import { createStrikeLayer } from "../Map/strikeCustomLayer.js";
import { LAUNCH_REACHED_ORBIT_EVENT, planTurnStrikes, ringOf, strikeItemsAt } from "../Map/strikeScene.js";
import { latOf, placeOf, WORLD_KM as ROUND_KM } from "./geometry.js";
import { putOn, viewAt } from "./onBall.js";
import { nearTo } from "./round.js";

// `view`: the map's own (flatMap.js). `still()`: Reduce motion.
export const createStrikesOver = (canvas, view, { still = () => false } = {}) => {
  let gl = null, layer = null, flying = [], waiting = 0, failed = false, only = null;
  const scale = () => Math.cos((latOf(view.y) * Math.PI) / 180) / view.k;
  const frame = () => {
    const now = performance.now(), items = { ribbons: [], points: [], discs: [] };
    flying = flying.filter(({ at, plan }) => (now - at) / 1000 <= plan.lasts);
    if (!flying.length) return null;
    for (const one of only ? [only] : flying) {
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
  // On the Globe one strike is drawn at a time, on a flat view turned and sized so that both its ends are where the ball has them (onBall.js).
  const between = ({ from, to }) => {
    const a = placeOf(from[0], from[1]), b = placeOf(to[0], to[1]); a[0] = nearTo(a[0], view.x); b[0] = nearTo(b[0], a[0]);
    const [p, q] = [putOn(view, ...a), putOn(view, ...b)], hidden = [p, q].map(([x]) => x < -9e4), dx = b[0] - a[0], dy = b[1] - a[1], long = dx * dx + dy * dy;
    if (hidden[0] && hidden[1]) return null;
    if (hidden[0] || hidden[1] || long < 1) { const near = viewAt(view, ...(hidden[0] ? b : a)); return [near.k, 0, view.width / 2 - near.x * near.k, view.height / 2 - near.y * near.k]; }
    const u = q[0] - p[0], v = q[1] - p[1], c = (u * dx + v * dy) / long, s = (v * dx - u * dy) / long;
    return [c, s, p[0] - c * a[0] + s * a[1], p[1] - s * a[0] - c * a[1]];
  };
  const draw = () => {
    waiting = 0;
    const wide = Math.round(view.width * view.ratio), high = Math.round(view.height * view.ratio);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    gl.viewport(0, 0, wide, high); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (view.ball) {
      const now = performance.now();
      flying = flying.filter(({ at, plan }) => (now - at) / 1000 <= plan.lasts);
      const [X, Y] = [2 / view.width, -2 / view.height];
      for (const one of flying) { const by = between(one.plan); if (!by) continue; const [c, s, x, y] = by; only = one; layer.render(gl, { modelViewProjectionMatrix: [c * ROUND_KM * X, s * ROUND_KM * Y, 0, 0, -s * ROUND_KM * X, c * ROUND_KM * Y, 0, 0, 0, 0, 0, 0, (x - (c - s) * ROUND_KM / 2) * X - 1, (y - (s + c) * ROUND_KM / 2) * Y + 1, 0, 1] }); }
      only = null;
      canvas.hidden = !flying.length;
      if (flying.length) waiting = requestAnimationFrame(draw);
      return;
    }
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
