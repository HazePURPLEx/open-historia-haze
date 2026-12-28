/*! Open Historia — a place to shoot: steel plates that swing, fall and slide © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { Group, InstancedMesh, Matrix4, Mesh } from "three";
import { builder, createArmStuff, oblong, soft } from "./kit.js";

const WHITE = { color: "#c9c5bb", rough: 0.6, metal: 0.1, kind: 0, wear: 0.9 }, ORANGE = { color: "#c25a1c", rough: 0.6, metal: 0.1, kind: 0, wear: 0.8 }, POST = { color: "#4a4d50", rough: 0.6, metal: 0.6, kind: 0, wear: 0.7 }, round = (r, many = 28) => Array.from({ length: many }, (_, n) => [Math.cos((n / many) * 6.2832) * r, Math.sin((n / many) * 6.2832) * r]);
const TORSO = soft([[-110, -390], [110, -390], [150, -300], [230, 60], [215, 180], [90, 215], [82, 260], [98, 330], [70, 400], [-70, 400], [-98, 330], [-82, 260], [-90, 215], [-215, 180], [-230, 60], [-150, -300]], 24), MARKS = 160;
/** `rows`: [{ kind: "plate" | "torso" | "fall" | "slide", x, z, r }] in metres; `face`: which way they look, in radians (0: south, to somebody who looks north). */
export const createRange = (scene, all, { rows, face = 0, ground }) => {
  const stuff = createArmStuff(all, { size: 6, far: true }), shapes = [], shape = (work) => { const b = builder(); work(b); const made = b.done(); shapes.push(made); return made; }, group = new Group(); scene.add(group);
  const disc = shape((b) => b.of(WHITE).along(round(200), -8, 8, { b: 3 }).of(ORANGE).along(round(70), -9.2, 9.2, { b: 0.6 })), torso = shape((b) => b.of(WHITE).along(TORSO, -8, 8, { b: 3 }).of(ORANGE).along(round(75, 24).map(([x, y]) => [x, y + 40]), -9.2, 9.2, { b: 0.6 }).along(round(48, 20).map(([x, y]) => [x, y + 325]), -9.2, 9.2, { b: 0.6 })), small = shape((b) => b.of(ORANGE).along(round(110, 24).map(([x, y]) => [x, y + 118]), -7, 7, { b: 2.5 }).block(-24, 24, 0, 40, -7, 7, 2));
  const frame = (wide, high) => shape((b) => { b.of(POST); for (const s of [-1, 1]) b.along(oblong(s * wide - 26, s * wide + 26, -200, high, 6), -26, 26, { b: 3 }).along(oblong(s * wide - 60, s * wide + 60, -10, 14, 3), -260, 260, { b: 3 }); b.along(oblong(-wide - 26, wide + 26, high - 52, high, 6), -26, 26, { b: 3 }); for (const s of [-1, 1]) for (let n = 0; n < 5; n += 1) b.along(soft(oblong(s * 105 - 9, s * 105 + 9, high - 88 - n * 30, high - 50 - n * 30), 8), n % 2 ? -4 : -9, n % 2 ? 4 : 9, { b: 2 }); }), bench = shape((b) => { b.of(POST).block(-1500, 1500, 820, 860, -70, 70, 4); for (const x of [-1400, 0, 1400]) b.block(x - 35, x + 35, -200, 820, -35, 35, 4).block(x - 45, x + 45, -10, 14, -300, 300, 4); }), rail = shape((b) => { b.of(POST).block(-6200, 6200, 60, 120, -40, 40, 5); for (let x = -6000; x <= 6000; x += 2000) b.block(x - 50, x + 50, -200, 60, -50, 50, 4); }), cart = shape((b) => b.of("dark").block(-220, 220, 122, 190, -110, 110, 8).of(POST).block(-28, 28, 190, 900, -20, 20, 3));
  const wide = frame(330, 1950), things = [], hang = (made, parent, x, y, z) => { const mesh = new Mesh(made, stuff); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh; };
  const nick = shape((b) => b.of("dark").along(round(17, 12), -0.6, 0.6, { b: 0 }).of("steel").along(round(11, 12), -0.9, 0.9, { b: 0 })), marks = new InstancedMesh(nick, stuff, MARKS), kept = []; marks.count = 0; marks.frustumCulled = false; group.add(marks); let nextMark = 0; const put = new Matrix4();
  for (const row of rows) {
    const y = ground(row.x, row.z), base = new Group(); base.position.set(row.x, y, row.z); base.rotation.y = -face; group.add(base); const add = (made, more) => things.push({ kind: row.kind, base, swing: 0, speed: 0, fallen: 0, slide: 0, hits: 0, ...more, mesh: made });
    if (row.kind === "fall") { hang(bench, base, 0, 0, 0); for (let n = 0; n < 6; n += 1) { const x = -1.25 + n * 0.5; add(hang(small, base, x, 0.86, 0), { r: 0.11, high: 0.118, x }); } }
    else if (row.kind === "slide") { hang(rail, base, 0, 0, 0); const c = hang(cart, base, 0, 0, 0), t = hang(torso, base, 0, 1.28, 0); add(t, { cart: c, torso: true, high: 0, luck: row.x }); }
    else { hang(wide, base, 0, 0, 0); add(hang(row.kind === "torso" ? torso : disc, base, 0, row.kind === "torso" ? 1.33 : 1.52, 0), { torso: row.kind === "torso", r: 0.2, high: 0, hung: row.kind === "torso" ? 0.52 : 0.34 }); }
  }
  let seconds = 0; const back = new Matrix4();
  return {
    group, things,
    /** The first steel a shot meets: { far, thing, x, y, at, n } or null. */
    hit(from, way) {
      let best = null;
      for (const one of things) { if (one.fallen > 0.5) continue; back.copy(one.mesh.matrixWorld).invert(); const e = back.elements, p = [0, 1, 2].map((k) => e[k] * from[0] + e[k + 4] * from[1] + e[k + 8] * from[2] + e[k + 12]), d = [0, 1, 2].map((k) => e[k] * way[0] + e[k + 4] * way[1] + e[k + 8] * way[2]); if (Math.abs(d[2]) < 1e-4) continue; const front = p[2] > 0 ? 0.0095 : -0.0095, far = (front - p[2]) / d[2]; if (far <= 0 || (best && far >= best.far)) continue; const x = p[0] + d[0] * far, y = p[1] + d[1] * far; if (one.torso ? !inside(x * 1000, y * 1000) : Math.hypot(x, y - one.high) > one.r) continue; const m = one.mesh.matrixWorld.elements, s = Math.sign(front); best = { far, thing: one, x, y, z: front, at: from.map((v, k) => v + way[k] * far), n: [m[8] * s, m[9] * s, m[10] * s] }; }
      return best;
    },
    /** What the shot does to it. `push`: 1 for a rifle. */
    struck({ thing, x, y, z }, push = 1) { thing.hits += 1; if (thing.kind === "fall") { thing.speed = 5; thing.down = seconds; } else { thing.speed += (z > 0 ? 1 : -1) * Math.min(7, 2.4 * push) * (1 + Math.max(0, -y)); } kept[nextMark] = { thing, x, y, z }; nextMark = (nextMark + 1) % MARKS; },
    /** What a burst there does to all of it within `wide` metres. */
    blown(at, wide) { for (const one of things) { const p = one.mesh.matrixWorld.elements, far = Math.hypot(p[12] - at[0], p[13] - at[1], p[14] - at[2]); if (far > wide || one.fallen > 0.5) continue; one.hits += 1; if (one.kind === "fall") { one.speed = 7; one.down = seconds; } else one.speed += ((p[12] - at[0]) * p[8] + (p[14] - at[2]) * p[10] < 0 ? 1 : -1) * 9 * (1 - far / wide); } },
    step(dt) {
      seconds += dt; const falls = things.filter((one) => one.kind === "fall"), up = falls.length > 0 && falls.every((one) => one.fallen >= 1 && seconds - one.down > 1.6);
      for (const one of things) {
        if (one.kind === "fall") { if (up) one.rising = true; if (one.rising) { one.fallen = Math.max(0, one.fallen - dt * 1.6); if (!one.fallen) { one.rising = false; one.speed = 0; } } else if (one.speed) one.fallen = Math.min(1, one.fallen + dt * one.speed); one.mesh.rotation.x = -one.fallen * one.fallen * 1.5; }
        else { one.speed += (-one.swing * 34 - one.speed * 1.5) * dt; one.swing = Math.max(-1.2, Math.min(1.2, one.swing + one.speed * dt)); if (one.kind === "slide") { one.slide = Math.sin(seconds * 0.55 + one.luck) * 5.6; one.mesh.position.x = one.cart.position.x = one.slide; one.mesh.rotation.x = -one.swing * 0.35; } else { one.mesh.rotation.x = -one.swing; one.mesh.position.y = (one.torso ? 1.33 : 1.52) + one.hung * (1 - Math.cos(one.swing)); one.mesh.position.z = -Math.sin(one.swing) * one.hung; } }
      }
      group.updateMatrixWorld(true); marks.count = kept.length; kept.forEach((one, n) => marks.setMatrixAt(n, put.makeTranslation(one.x, one.y, one.z).premultiply(one.thing.mesh.matrixWorld))); marks.instanceMatrix.needsUpdate = true;
    },
    clear() { kept.length = 0; nextMark = 0; for (const one of things) Object.assign(one, { swing: 0, speed: 0, fallen: 0, hits: 0, rising: false }); },
    dispose() { group.removeFromParent(); for (const one of shapes) one.dispose(); marks.dispose(); stuff.dispose(); },
  };
};
const inside = (x, y) => { let is = false; for (let n = 0, m = TORSO.length - 1; n < TORSO.length; m = n, n += 1) { const [ax, ay] = TORSO[n], [bx, by] = TORSO[m]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) is = !is; } return is; };
