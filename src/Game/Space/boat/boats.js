/*! Open Historia — the boats of the Liss in a place: where they lie, who drives them, and he himself at the wheel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Used by made/doings/cityWalk.js for a place that has `boats`:
//   canals  [{ at, x0, z0, x1, z1 }]: water that isn't the sea (waters.js)          berths  [{ at: [x, z], turn, level }]: where a boat lies ready, always; anybody may take it
//   lanes   [{ x, z, many, speed, level }]: where others drive (lane.js)             gates   [{ at: [x, z], turn, level }, the other]: two rings of light; who sails into the one comes out of the other
//   port    { at: [x, z], turn }: where a boat arrives that comes over the sea
// No keys and no words: made/doings/CityWalk.jsx has them. It says what one can do (`offers`), and carries out what is asked.
import { makingFigures } from "../made/crowd/figures.js";
import { inBreaths } from "../../../runtime/quiet.js";
import { readPack } from "../made/crowd/pack.js";
import { BOAT } from "../made/kitBoats.js";
import { createGates } from "./gates.js";
import { createHull } from "./hull.js";
import { createHum } from "./hum.js";
import { createLane } from "./lane.js";
import { createBoatLooks, spotOf } from "./looks.js";
import { createWake } from "./wake.js";
import { createWaterline } from "./waterline.js";
import { createWaters, waveAt } from "./waters.js";

const REACH = 4.2, /* (As far as the map leads him: cityWalk.js, arrived.) */ /* (By a beach he wades out to it.) */ WADES = 6.4, UP = 2.7, GLIDE = 0.95, BACK = 8.6, SLOW = 1.6, FILE = "space-age/made/boat-riders.bin", clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => t * t * (3 - 2 * t), nearer = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
/** How far somebody at x, z is from the side of a boat. */
export const besideBoat = ({ x, z, turn }, px, pz) => { const s = Math.sin(turn), c = Math.cos(turn), dx = px - x, dz = pz - z, on = clamp(dx * s - dz * c, -2.8, 2.6); return Math.hypot(dx - s * on, dz + c * on) - 1.36; };

export const createBoats = ({ made, boats: say, me, base = "/", file = null, calm = false, sound = true }) => {
  const { all, land } = made, solid = made.solid(), /* (An island that has only ships overhead from it isn't one.) */ city = Boolean(made.say.city?.districts?.length), waters = createWaters({ height: land.height, sea: made.sea, canals: say.canals || [] }), seconds = () => all.seconds.value, line = Number.isFinite(made.sea) ? createWaterline({ standing: made.standing, shape: made.shapeOf, level: made.sea }) : null, looks = createBoatLooks(made), wake = createWake({ all, scene: made.scene }), hum = sound ? createHum() : null;
  const berths = (say.berths || []).map((one, n) => ({ ...one, n, x: one.at[0], z: one.at[1], level: one.level ?? made.sea })), lies = (berth) => ({ x: berth.x, z: berth.z, turn: berth.turn, level: berth.level, y: berth.level, lean: 0, nose: 0, fold: 1, steer: 0, luck: (berth.n * 0.37 + 0.2) % 1, glow: 0.5, beam: 0.35, wet: 0, berth });
  const moored = berths.map(lies), lanes = (say.lanes || []).map(createLane), others = lanes.flatMap((lane) => lane.all), gates = say.gates ? createGates({ made, gates: say.gates }) : null;
  let mine = null, canal = null, glide = null, orbit = 0, tilt = 0, still = 9, seen = null, shake = 0, asked = 0, shore = null, riders = null, pack = null, through = 0, white = 0, left = 0, gone = false, moved = null, room = 1, guest = null, tight = 0; const people = [];

  // What stops it: walls and shore, whatever is solid, and other boats, which don't give way.
  const round = { x: 0, z: 0 }, clear = (x, z, r) => {
    round.x = x; round.z = z; for (let n = 0; n < 2; n += 1) {
      const a = waters.clear(canal, round.x, round.z, r); round.x = a.x; round.z = a.z; const b = canal || !line ? solid.clear(round.x, round.z, Math.min(1.5, r), hull.it.level + 0.25, false, false) : line.clear(round.x, round.z, r); round.x = b.x; round.z = b.z;
      for (const list of [moored, others]) for (const one of list) { if (one === mine || Math.abs(one.level - hull.it.level) > 3) continue; const dx = round.x - one.x, dz = round.z - one.z; if (dx * dx + dz * dz > 40) continue; const s = Math.sin(one.turn), c = Math.cos(one.turn), on = clamp(dx * s - dz * c, -2.6, 2.6), ax = dx - s * on, az = dz + c * on, d = Math.hypot(ax, az), least = r + (Math.abs(on) > 2 ? 0.8 : 1.25); if (d >= least || d < 1e-4) continue; round.x += (ax / d) * (least - d); round.z += (az / d) * (least - d); }
    }
    return round;
  };
  const cutAt = { x: 1e9, z: 0 };
  const hull = createHull({ x: 0, z: 0, clear, wave: (x, z) => waters.wave(canal, x, z, seconds()) });
  // Where he can stand who gets out: the nearest spot beside it that carries him, isn't too narrow and not much higher or lower than the boat.
  const carries = (x, z) => { const y = made.ground(x, z, hull.it.level + 1), up = y - hull.it.level; if (up > UP || up < -0.42 || (city && land.besides(x, z) > -0.45)) return null; const to = solid.clear(x, z, 0.32, y); return to.tight || Math.hypot(to.x - x, to.z - z) > 0.02 ? null : { x, z, y }; };
  const ashore = () => { const { it } = hull; for (let far = 1.9; far <= 6.2; far += 0.45) for (const b of [0.6, -0.8, 2.0, -2.2, 3.4, -3.4]) for (const side of [-1, 1]) { const s = Math.sin(it.turn), c = Math.cos(it.turn), got = carries(it.x + s * b + side * c * far, it.z - c * b + side * s * far); if (got) return got; } for (let far = 4.6; far <= 8; far += 0.6) for (const a of [0, 0.3, -0.3, 0.6, -0.6]) { const got = carries(it.x + Math.sin(it.turn + a) * far, it.z - Math.cos(it.turn + a) * far); if (got) return got; } return null; };
  const beside = () => { let best = null; for (const one of moored) { if (Math.abs(me.y - one.level) > UP) continue; const far = besideBoat(one, me.x, me.z); if (far < (one.level === made.sea ? WADES : REACH) && (!best || far < best.far)) best = { one, far }; } return best?.one || null; };
  const seat = (one, [a, c, turn = 0]) => { const [x, y, z] = spotOf(one, a, BOAT.deck - 0.02, -c); return { x, y, z, turn: one.turn + turn }; };

  const person = (which, clip, phase) => { const look = pack.looks[which % pack.looks.length], { clips } = look.moves; return { which: which % pack.looks.length, clip: clips[clip], tall: look.tall, phase, x: 0, y: 0, z: 0, turn: 0, look: 0, rowA: 0, rowB: 0, mix: 0, own: 0, name: clip, away: false }; };
  const settles = (one, boat, place) => Object.assign(one, seat(boat, place)), sits = () => {
    if (!riders) return; let k = 0; const add = (one) => { people[k] = one; k += 1; };
    for (const one of [...others, ...(mine ? [mine] : [])]) {
      if (!one.crew) { const driver = person(one === mine ? 1 : Math.floor(one.luck * 97), "steers", 0), with_ = one === mine ? [] : BOAT.seats.filter((_, n) => ((one.n * 0.73 + n * 0.41) % 1) < 0.55).map((place, n) => [person(Math.floor(one.luck * 53) + n * 2 + 1, n ? "sits" : "sitsTalk", (one.luck * 7 + n * 0.37) % 1), place]); one.crew = [driver, with_]; }
      const [driver, with_] = one.crew; settles(driver, one, [BOAT.seat.x, BOAT.seat.z]); driver.rowA = driver.clip.from + (clamp(one.steer, -1, 1) * 0.5 + 0.5) * driver.clip.many; driver.look = one.steer * 0.35; add(driver);
      for (const [guest, place] of with_) { settles(guest, one, place); const t = (guest.phase + seconds() / guest.clip.seconds) % 1; guest.rowA = guest.clip.from + t * guest.clip.many; add(guest); }
    }
    people.length = k;
  };

  // The camera: behind it and over it, turned by his mouse, and back again by itself while he drives on.
  const eyeOf = () => {
    const { it } = hull, fast = Math.max(0, it.ahead), way = seen.turn + orbit, low = clamp(0.235 + tilt, -0.02, 1.15), back = (BACK + Math.min(3.4, fast * 0.105)) * room, x = it.x - Math.sin(way) * Math.cos(low) * back, z = it.z + Math.cos(way) * Math.cos(low) * back, focus = seen.y + 1.25; let y = Math.max(it.level + 0.55, focus + Math.sin(low) * back);
    if (canal) { /* (Under a bridge it stays as low as the boat is.) */ const cx = clamp(x, canal.x0 + 0.5, canal.x1 - 0.5), high = roof(cx, clamp(z, canal.z0, canal.z1)); if (y > high) y = Math.max(it.level + 0.7, high); }
    else { const h = land.height(x, z) + 0.8; if (h > y) y = h; } return { x, y: y + (shake > 0.002 ? Math.sin(seconds() * 57) * shake : 0), z, tx: it.x + Math.sin(way) * (2.4 + fast * 0.06), ty: focus, tz: it.z - Math.cos(way) * (2.4 + fast * 0.06) };
  };
  const roof = (x, z) => { let high = 99; for (const [z0, half, over] of say.vaults || []) { const off = Math.abs(z - z0); if (off < half + 5) high = Math.min(high, over(x) - 0.45 + Math.max(0, off - half) * 1.6); } return high; };
  const enters = (one) => { mine = one; canal = waters.of(one.x, one.level, one.z); hull.it.level = one.level; hull.put({ x: one.x, z: one.z, turn: one.turn, y: one.y }); one.crew = one.crew || null; one.trails = false; seen = { turn: one.turn, y: one.y }; orbit = tilt = 0; still = 9; wake.lifted(); shore = null; hum?.start(); };
  const show = () => { if (!mine) return; const { it } = hull; Object.assign(mine, { x: it.x, y: it.y, z: it.z, turn: it.turn, lean: it.lean, nose: it.nose, level: it.level, steer: it.wheel, fold: Math.max(tight, clamp(1 - Math.abs(it.ahead) / 3.5, 0, 1) * 0.9 + 0.1 * (1 - it.lift)), wet: clamp(it.ahead / 18, 0, 1), glow: 0.55 + 0.45 * Math.abs(it.power) + 0.5 * it.lift, beam: 1, speed: it.ahead }); Object.assign(me, { x: it.x, z: it.z, y: it.y, turn: it.turn, vx: 0, vz: 0, vy: 0, air: false }); };

  const api = {
    waters, hull, wake, looks, moored, others, get driving() { return Boolean(mine) && !glide?.out; }, get busy() { return Boolean(glide); }, /** Metres a second. */ get speed() { return mine ? hull.it.ahead : 0; }, get onSea() { return Boolean(mine) && !canal; }, get lift() { return hull.it.lift; }, /** 1 while the light of a gate is all he sees, then less. */ get white() { return white; }, get hum() { return hum; },
    /** Everything it needs is there. */
    async ready() { const got = await (file ? file() : fetch(`${base}${FILE}`).then((one) => { if (!one.ok) throw new Error(`${one.status}`); return one.arrayBuffer(); })).catch((error) => { console.warn("[boats] those who sit in them didn't come", error); return null; }); if (!got || gone) return; pack = await readPack(got); if (gone) { pack.dispose(); return; } riders = await inBreaths(makingFigures({ made, pack, most: 40 })); if (gone) { riders.dispose(); riders = null; return; } sits(); },
    /** Once all that stands there has come (made.ready): what a boat could strike is worked out where one begins on the sea. */ lies() { line?.ready([...(say.gates || []), ...(say.port ? [say.port] : []), ...berths].filter((one) => (one.level ?? made.sea) === made.sea).map((one) => one.at)); },
    /** What E does now: { does: "in" }, { does: "out" }, { does: "slow" } (it still goes too fast to get out here), or null. */
    offers() { if (glide) return null; if (!mine) { const one = !me.air && beside(); return one ? { does: "in", one } : null; } return shore ? { does: Math.abs(hull.it.ahead) < SLOW ? "out" : "slow" } : null; },
    /** Does it. Gives what it was. */
    use() {
      const what = this.offers(); if (!what || what.does === "slow") return what?.does || "";
      if (what.does === "in") { const { camera } = made, d = { x: camera.position.x, y: camera.position.y, z: camera.position.z }; glide = { t: 0, from: { ...d, tx: d.x + Math.sin(me.turn) * 6, ty: d.y + Math.sin(me.up) * 6, tz: d.z - Math.cos(me.turn) * 6 } }; enters(what.one); show(); return "in"; }
      const to = shore, { it } = hull; glide = { t: 0, out: true, from: eyeOf(), to: { ...to, turn: Math.atan2(to.x - it.x, it.z - to.z) } }; return "out";
    },
    look(right, up) { if (glide) return; orbit += right; tilt = clamp(tilt - up, -0.26, 0.95); still = 0; },
    /** Whoever walks doesn't walk through a boat. */
    clear(to, r) { if (mine) return; for (const one of moored) { if (Math.abs(me.y - one.level) > 3) continue; const off = besideBoat(one, to.x, to.z); if (off > r) continue; const s = Math.sin(one.turn), c = Math.cos(one.turn), dx = to.x - one.x, dz = to.z - one.z, on = clamp(dx * s - dz * c, -2.8, 2.6), ax = dx - s * on, az = dz + c * on, d = Math.hypot(ax, az) || 1; to.x += (ax / d) * (r - off); to.z += (az / d) * (r - off); } },
    step(dt, held = {}) {
      const near = others.length ? [...(mine ? [hull.it] : []), ...moored.filter((one) => one !== mine && !one.berth)] : null; for (const lane of lanes) lane.step(dt, near, (x, z) => 0.22 * waveAt(x, z, seconds()));
      for (const one of moored) if (one !== mine) { const water = one.canal === undefined ? (one.canal = waters.of(one.x, one.level, one.z)) : one.canal, s = Math.sin(one.turn), c = Math.cos(one.turn), t = seconds(), h0 = waters.wave(water, one.x + s * 2.7, one.z - c * 2.7, t), h1 = waters.wave(water, one.x - s * 2.7, one.z + c * 2.7, t), hr = waters.wave(water, one.x + c, one.z + s, t), hl = waters.wave(water, one.x - c, one.z - s, t); one.y = one.level + (h0 + h1) / 2; one.nose = (h0 - h1) / 5.4; one.lean = (hr - hl) / 2; one.fold += (1 - one.fold) * Math.min(1, dt * 1.5); one.steer *= Math.exp(-dt * 3); one.wet *= Math.exp(-dt * 0.4); one.glow += (0.5 - one.glow) * Math.min(1, dt); one.beam += (0.35 - one.beam) * Math.min(1, dt); }
      // (Where one has been taken away another comes, once nobody sees it.)
      if ((left += dt) > 2) { left = 0; for (const berth of berths) if (!moored.some((one) => Math.hypot(one.x - berth.x, one.z - berth.z) < 9) && Math.hypot(me.x - berth.x, me.z - berth.z) > 160) { const far = moored.filter((one) => one !== mine && !one.berth && Math.hypot(me.x - one.x, me.z - one.z) > 160)[0]; if (far) moored.splice(moored.indexOf(far), 1); moored.push(lies(berth)); } }
      white = Math.max(0, white - dt * 1.25); shake *= Math.exp(-dt * 6);
      if (glide) { glide.t += dt / (calm ? 0.01 : GLIDE); if (glide.t >= 1) { if (glide.out) { Object.assign(me, { x: glide.to.x, z: glide.to.z, y: glide.to.y, turn: glide.to.turn, up: 0, vx: 0, vz: 0, vy: 0, air: false }); const { it } = hull; Object.assign(mine, { y: it.y, crew: null }); mine = null; hum?.stop(); moved?.(false); } glide = null; } }
      if (!mine) { wake.rests(); return; }
      hull.step(dt, glide ? {} : held); const { it } = hull; if (mine.berth && Math.hypot(it.x - mine.berth.x, it.z - mine.berth.z) > 6) mine.berth = null;
      if (it.knock > 0.6) { shake = Math.max(shake, Math.min(0.16, it.knock * 0.018)); hum?.knock(it.knock); } show(); wake.drive(dt, it, canal ? 0.22 : 1); it.knock = 0; hum?.at({ speed: it.ahead, power: Math.abs(it.power), lift: it.lift, turn: Math.abs(it.spin) });
      // (On the open sea: what stands there is cut as he comes near it, and nothing comes between him and the boat.)
      if (line && !canal) { if (Math.hypot(it.x - cutAt.x, it.z - cutAt.z) > 18) { cutAt.x = it.x; cutAt.z = it.z; line.asks(it.x, it.z); } line.step(); const way = seen.turn + orbit, free = line.seen(it.x, it.z, it.x - Math.sin(way) * 12.4, it.z + Math.cos(way) * 12.4), to = free < 1 ? Math.max(0.34, free * 1.4 - 0.08) : 1; room += (Math.min(1, to) - room) * (1 - Math.exp(-dt * (to < room ? 14 : 1.6))); } else room = 1;
      // (Beside a wall or another boat it folds its fins.)
      { const s = Math.sin(it.turn), c = Math.cos(it.turn); let near = 0; for (const side of [-1, 1]) for (const b of [1.4, -0.4, -2.0]) { const px = it.x + s * b + c * side * 2.7, pz = it.z - c * b + s * side * 2.7, at = clear(px, pz, 0.75); if (Math.hypot(at.x - px, at.z - pz) > 0.02) near = 1; } tight += (near - tight) * (1 - Math.exp(-dt * (near ? 11 : 2.5))); }
      if ((asked += dt) > 0.2) { asked = 0; shore = Math.abs(it.ahead) < 5 ? ashore() : null; }
      // A gate: whoever's bow has gone into its light comes out of the other, as fast as before.
      if (gates && (through -= dt) < 0) { const to = gates.into(it); if (to) { through = 1.4; white = 1; const { at, level, turn, off } = to; canal = waters.of(at[0], level, at[1]); it.level = level; const { ahead } = it, c = Math.cos(turn), s = Math.sin(turn); hull.put({ x: at[0] + s * 4.4 + c * off, z: at[1] - c * 4.4 + s * off, turn, ahead: Math.max(4, ahead), power: it.power, rush: it.rush, wheel: it.wheel }); seen = { turn, y: level }; orbit = tilt = 0; wake.lifted(); wake.burst(it.x, level, it.z, 60, 4); hum?.gate(); show(); moved?.("gate"); } }
      still += dt; if (still > 1.4 && Math.abs(it.ahead) > 2) { const k = Math.exp(-dt * 1.7); orbit = Math.atan2(Math.sin(orbit), Math.cos(orbit)) * k; tilt *= k; } const drift = it.ahead > 3 ? clamp(Math.atan2(it.aside, it.ahead) * 0.5, -0.4, 0.4) : 0; seen.turn = nearer(seen.turn, it.turn + drift, 1 - Math.exp(-dt * (glide ? 9 : 3.4))); seen.y += (it.y - seen.y) * (1 - Math.exp(-dt * 7));
    },
    /** Before each picture. */
    draw(dt) {
      const list = [...moored, ...others], eye = made.camera.position, near = list.filter((one) => one === mine || Math.hypot(one.x - eye.x, one.z - eye.z) < 900); looks.show(near); wake.boats(near); sits(); riders?.show(people, dt, 1); gates?.show(dt); },
    /** Puts the camera where it belongs, if he is in a boat. */
    view(camera) {
      if (!mine) return false; const to = glide?.out ? glide.from : eyeOf(); let at = to; if (glide) { const k = ease(clamp(glide.t, 0, 1)), a = glide.from, b = glide.out ? { x: glide.to.x, y: glide.to.y + 1.68, z: glide.to.z, tx: glide.to.x + Math.sin(glide.to.turn) * 6, ty: glide.to.y + 1.68, tz: glide.to.z - Math.cos(glide.to.turn) * 6 } : to; at = {}; for (const key of ["x", "y", "z", "tx", "ty", "tz"]) at[key] = a[key] + (b[key] - a[key]) * k; at.y += Math.sin(k * Math.PI) * 0.5; }
      camera.position.set(at.x, at.y, at.z); camera.lookAt(at.tx, at.ty, at.tz); return true;
    },
    /** After each picture. */ sent() { wake.sent(); },
    /** He comes over the sea, at the wheel. */
    arrives(at = say.port) { if (guest) { if (mine === guest) mine = null; moored.splice(moored.indexOf(guest), 1); } const one = { ...lies({ x: at.at[0], z: at.at[1], turn: at.turn, level: made.sea, n: 3 }), berth: null }; guest = one; moored.push(one); enters(one); seen = { turn: one.turn, y: one.y + 0.5 }; hull.put({ x: one.x, z: one.z, turn: one.turn, ahead: 22, rush: 1, power: 1, lift: true }); show(); },
    /** Out of it at once, wherever it is (he is taken somewhere else). */ leaves() { if (mine) { mine.crew = null; mine = null; hum?.stop(); } glide = null; },
    /** Told when he has got out (false) or gone through a gate ("gate"). */ set onMove(tell) { moved = tell; },
    /** For making everything ready: all of it seen once. */ warm(on) { for (const mesh of [...wake.meshes, looks.dome]) mesh.visible = on || mesh.visible; riders?.all(on); gates?.warm(on); },
    dispose() { gone = true; hum?.dispose(); looks.dispose(); wake.dispose(); riders?.dispose(); pack?.dispose(); gates?.dispose(); },
  };
  return api;
};
