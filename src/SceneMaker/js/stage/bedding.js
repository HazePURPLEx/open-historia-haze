// The covers of a scene (covers.js), as the maker and the player have them: over whoever lies in the bed, wherever the bed stands. Nothing is worked out while nothing moves.
//   const bedding = createBedding({ stage, base, people: () => [person …] })   people: everybody who is there now
//   bedding.set({ up } | null)      up: 0 at their waists .. 1 over their heads. Null: none (they come back as they were)
//   bedding.tick() -> true while they still move ; bedding.now(): laid at once, for a picture ; bedding.bed -> is there a bed? ; bedding.dispose()
import { Group, Matrix4, RepeatWrapping, TextureLoader, Vector3 } from "three"; import { createCovers } from "./covers.js"; import { BED, edgeOf } from "./bed-covers.js";
const MOVED = 4e-4, FAR = .15, AWAKE = 1.1, STEPS = 170;   // (metres they may move before the cloth is woken, or is laid afresh; seconds it goes on after; steps to lay it)
export const createBedding = ({ stage, base = "assets/", people }) => {
  let want = null, cloth = null, over = "", awake = 0, left = 0, map = null, asked = false, gone = false, busy = false, spare = 0, laidAt = 0, again = 0, last = 0; const holder = new Group(), into = new Matrix4(), out = new Matrix4(), home = new Matrix4().makeTranslation(0, 0, BED.z), v = new Vector3(); holder.matrixAutoUpdate = false; stage.scene.add(holder);
  const bed = () => { try { return (stage.furniture() || []).find((t) => t.id === "bed" && !t.away) || null; } catch { return null; } };
  const weave = () => { if (asked) return; asked = true; new TextureLoader().load(`${base}cloth-n.webp`, (t) => { if (gone) { t.dispose(); return; } t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; map = t; if (cloth) { cloth.mesh.material.normalMap = t; cloth.mesh.material.needsUpdate = true; } }, undefined, () => {}); };
  const drop = () => { cloth?.dispose(); cloth = null; over = ""; left = 0; awake = 0; }, inBed = (p) => { const b = p.bones.root || p.bones.spine05; if (!b) return false; p.root.updateMatrixWorld(true); v.setFromMatrixPosition(b.matrixWorld).applyMatrix4(into); return Math.abs(v.x) < 1.15 && v.z > -2.6 && v.z < .05 && v.y < 1.6; };
  // Who lies there and where the bed is; new cloth when that isn't what it was.
  const look_ = () => { const b = want && bed(); if (!b) return false; out.makeRotationY(b.yaw * Math.PI / 180).setPosition(b.x, 0, b.z); holder.matrix.copy(home).invert().premultiply(out); holder.matrixWorldNeedsUpdate = true; into.copy(holder.matrix).invert(); return true; };
  const look = () => {
    if (!look_()) { holder.visible = false; return false; } holder.visible = true;
    const who = people().filter(inBed), now = who.map((p) => (p.beddingId ||= `p${(spare += 1)}`) + p.version).join() + (want.arms === false ? "-" : ""); if (cloth && now === over) return true;
    cloth?.dispose(); weave(); cloth = createCovers({ people: who, bed: BED, edge: edgeOf(want.up), normalMap: map, into, heads: true, arms: want.arms !== false }); holder.add(cloth.mesh); over = now; begin(); return true;
  };
  const begin = () => { cloth.lay(); left = STEPS; again = 0; laidAt = want.up; if (!cloth.drawn) cloth.mesh.visible = false; }, laid = () => { left = 0; cloth.show(); cloth.mesh.visible = true; awake = .3; };
  return {
    get bed() { return Boolean(bed()); }, get mesh() { return cloth?.mesh || null; }, get resting() { return !left && awake <= 0; },
    set(next) { const was = want; want = next || null; if (!want) { holder.visible = false; return; } if (cloth && was?.up !== want.up) { cloth.pull(edgeOf(want.up)); awake = AWAKE; again = Math.abs(want.up - laidAt) > .08 ? .3 : 0; } },   // (pulled a good way it goes along at once, and is laid afresh when he lets it rest: it can't be dragged through a head)
    // (The first time all at once, so that nobody is seen lying there without; after that a little at a time, with what was there still showing.)
    // (By its own clock: where pictures come slowly it does more for each.)
    tick() {
      if (!want && !cloth) return false; if (busy) return true; const t = performance.now(), dt = Math.min(.5, (t - last) / 1000); last = t; if (!look()) return false; const [far, mid] = cloth.moved(); if ((mid > FAR || (again > 0 && (again -= dt) <= 0)) && !left) begin();
      if (left) { const most = cloth.drawn ? Math.max(9, dt * 350) : 1e9; while (left > 0 && performance.now() - t < most) { cloth.step(left > STEPS * .3 ? .97 : .85); left -= 1; } if (left <= 0) laid(); return true; }
      if (far > MOVED) awake = AWAKE; if (awake <= 0) return false; awake -= dt; for (let i = Math.min(4, Math.round(dt * 30)); i > 1; i -= 1) cloth.step(.80, 8); cloth.update(dt); return true;
    },
    // (The same as `now`, with `moment()` waited for between the steps: for where nobody sees it yet.)
    async lay(moment) {
      if (!look()) return; if (cloth.moved()[1] > FAR || again > 0) begin(); if (!left) { this.now(); return; }
      const mine = cloth; busy = true; try { let last = performance.now(); while (left > 0) { mine.step(left > STEPS * .3 ? .97 : .85); left -= 1; if (performance.now() - last > 8) { await moment(); last = performance.now(); if (gone || cloth !== mine || !busy) return; } } laid(); } finally { busy = false; }
    },
    now() { busy = false; if (!look()) return; if (cloth.moved()[1] > FAR || again > 0) begin(); if (left) { while (left > 0) { cloth.step(left > STEPS * .3 ? .97 : .85); left -= 1; } laid(); } else { for (let i = 0; i < 24; i += 1) cloth.step(.80, 8); cloth.show(); } },
    // From where two under the covers are seen best, over the foot of the bed and down on their faces: [point, how far, yaw, pitch], as the stage's lookAt takes it. Null where nobody lies there covered.
    view() { if (!want || !bed()) return null; look_(); const who = people().filter(inBed); if (!who.length) return null; const mid = new Vector3(), at = who.map((p) => new Vector3().setFromMatrixPosition(p.bones.head.matrixWorld)); for (const h of at) mid.add(h); mid.divideScalar(at.length); const wide = Math.max(0, ...at.map((h) => h.distanceTo(mid))); v.copy(mid).applyMatrix4(into); if (v.z > -1.2) return null; v.z += .22; v.y -= .05; return [v.applyMatrix4(holder.matrix).toArray(), 2.1 + wide * 1.6, bed().yaw + 16, 44]; },
    dispose() { gone = true; drop(); map?.dispose(); holder.removeFromParent(); },
  };
};
