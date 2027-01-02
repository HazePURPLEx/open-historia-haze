/*! Open Historia — across the open sea of the Liss in a boat, while the place it goes to is being made © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The islands lie thousands of kilometres apart, so nobody steers all the way: the boat rises on its blades and rushes along a road of rings of light, much faster than anywhere else, until the other place is ready.
// It is a small world of its own (made/worlds/liss-sea.js) with a canvas of its own, and it is drawn beside the page (crossingWorker.js): so nothing that is made meanwhile can stop it. Where that can't be, the page draws it.
import { createFigures } from "../made/crowd/figures.js";
import { readPack } from "../made/crowd/pack.js";
import { BOAT } from "../made/kitBoats.js";
import { createMade } from "../made/scene.js";
import { ROW } from "../made/spread.js";
import { DAY_MS } from "../../Live/liveClock.js";
import say, { ROAD } from "../made/worlds/liss-sea.js";
import { createBoatLooks, spotOf } from "./looks.js";
import { createWake } from "./wake.js";
import { waveAt } from "./waters.js";

const FAST = 118, SLOWEST = 46, SIDE = 9, EVERY = 430, WIDE = 2.3, AHEAD = 7, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), road = (z) => ROAD.bend * Math.sin(z / ROAD.long), way = (z) => Math.atan((-ROAD.bend / ROAD.long) * Math.cos(z / ROAD.long));

export const createCrossing = ({ canvas, base = "/", hour = "day", graphics = "medium", calm = false, worker, /** What o'clock it is: then the light goes on by itself. */ time = null }) => {
  const made = createMade({ canvas, say, hour, time, base, workers: 2, ...(worker ? { worker } : {}) }); made.graphics(graphics); const { all, camera } = made, looks = createBoatLooks(made, 1), wake = createWake({ all, scene: made.scene, most: 1 }), rings = made.moving("seagate"), rows = new Float32Array(AHEAD * ROW);
  const it = { x: 0, y: 0.5, z: 0, turn: 0, lean: 0, nose: 0, level: 0, ahead: SLOWEST, spin: 0, lift: 1, knock: 0 }, boat = { fold: 0, steer: 0, wet: 0.6, luck: 0.31, glow: 0.75, beam: 1 }; let off = 0, slides = 0, wheel = 0, passed = 0, surge = 0, ending = false, over = false, gone = false, riders = null, pack = null, driver = null, eyeTurn = 0;
  const ringZ = (n) => -EVERY * (n + 0.6), looksOn = () => {
    const back = 8.8 + 1.6 * surge, s = Math.sin(eyeTurn), c = Math.cos(eyeTurn), t = all.seconds.value; camera.position.set(it.x - s * back, 2.9 + 0.08 * Math.sin(t * 1.7) * (calm ? 0 : 1), it.z + c * back); camera.lookAt(it.x + s * 9, 1.5, it.z - c * 9); camera.rotateZ(-it.lean * (calm ? 0 : 0.22)); camera.fov = calm ? 68 : 70 + 12 * clamp((it.ahead - SLOWEST) / (FAST - SLOWEST), 0, 1) + 6 * surge; camera.updateProjectionMatrix();
  };
  return {
    made, it, get over() { return over; }, /** Which ring of the road is next. */ get passed() { return passed; },
    size(w, h, ratio) { made.size(w, h, ratio); },
    async ready() {
      looksOn(); await Promise.all([made.ready({ card: false }), fetch(`${base}space-age/made/boat-riders.bin`).then((got) => (got.ok ? got.arrayBuffer() : null)).then(async (got) => { if (!got || gone) return; pack = await readPack(got); riders = createFigures({ made, pack, most: 2 }); const look = pack.looks[1]; driver = { which: 1, clip: look.moves.clips.steers, tall: look.tall, x: 0, y: 0, z: 0, turn: 0, look: 0, rowA: 0, rowB: 0, mix: 0, own: 0, name: "steers", away: false }; }).catch(() => {})]); if (gone) return;
      this.step(0.001, {}); this.draw(0.016); for (const mesh of [...wake.meshes, looks.dome]) mesh.visible = true; riders?.all(true); await made.prepare(() => {}); if (!gone) this.draw(0.016);
    },
    /** `held`: { left, right }: he goes from one side of the road to the other. */
    step(dt, held = {}) {
      if (gone || dt <= 0) return; all.seconds.value += dt; if (made.time !== null) made.time += (dt * 24000) / DAY_MS.slow; it.ahead += (FAST - it.ahead) * (1 - Math.exp(-dt * 0.55)); const to = (held.right ? 1 : 0) - (held.left ? 1 : 0), was = slides, v = it.ahead * (1 + 0.45 * surge); wheel += (to - wheel) * (1 - Math.exp(-dt * 4)); slides += ((to * 15 - slides) - (Math.abs(off) > SIDE - 2.5 && Math.sign(off) === Math.sign(slides) ? slides * 4 : 0)) * (1 - Math.exp(-dt * 2.4)); if (!to) slides -= off * dt * 0.8; off = clamp(off + slides * dt, -SIDE, SIDE); surge *= Math.exp(-dt * 0.9);
      const steps = Math.max(1, Math.ceil((v * dt) / 3)); for (let n = 0; n < steps; n += 1) { const z = it.z - (Math.cos(it.turn) * v * dt) / steps, x = road(z) + off, turn = way(z) + Math.atan2(slides, v) * 0.9; it.spin = (turn - it.turn) / (dt / steps); it.turn = turn; it.x = x; it.z = z; wake.drive(dt / steps, it, 1); }
      const t = all.seconds.value, swell = Math.sin(t * 2.3) * 0.5 + Math.sin(t * 3.7 + 1) * 0.3, lean = clamp(-(slides - was) / dt * 0.010 - slides * 0.018 + 0.42 * Math.sin(it.z / ROAD.long) * Math.min(1, v / FAST), -0.5, 0.5); it.lean += (lean - it.lean) * (1 - Math.exp(-dt * 5)); it.nose = 0.045 + 0.02 * swell + 0.03 * surge; it.y = 0.52 + 0.12 * swell * (calm ? 0.3 : 1) + 0.5 * waveAt(it.x, it.z, t);
      eyeTurn += Math.atan2(Math.sin(it.turn - eyeTurn), Math.cos(it.turn - eyeTurn)) * (1 - Math.exp(-dt * 3.2)); if (it.z < ringZ(passed)) { passed += 1; surge = 1; wake.burst(it.x, 0, it.z - 6, 40, 5); if (ending) over = true; } boat.steer = wheel; looksOn();
    },
    draw(dt = 0.016) {
      Object.assign(boat, { x: it.x, y: it.y, z: it.z, turn: it.turn, lean: it.lean, nose: it.nose, level: 0, speed: it.ahead }); looks.show([boat]); wake.boats([boat]); for (let n = 0; n < AHEAD; n += 1) { const z = ringZ(Math.max(0, passed - 1) + n); rows.set([road(z), 0, z, way(z), WIDE, WIDE, 0, 0, 1, 2.5], n * ROW); } rings(rows, AHEAD);
      if (riders) { const [x, y, z] = spotOf(boat, BOAT.seat.x, BOAT.deck - 0.02, -BOAT.seat.z); Object.assign(driver, { x, y, z, turn: boat.turn, look: wheel * 0.35 }); driver.rowA = driver.clip.from + (clamp(wheel, -1, 1) * 0.5 + 0.5) * driver.clip.many; riders.show([driver], dt, 1); }
      made.render(); wake.sent();
    },
    /** The other place is ready: the next ring is the last. (On a slow graphics card it may be long until then: so no later than after a few seconds.) */ ends() { ending = true; setTimeout(() => { over = true; }, 5200); },
    dispose() { gone = true; looks.dispose(); wake.dispose(); riders?.dispose(); pack?.dispose(); made.dispose(); },
  };
};
