/*! Open Historia — made worlds: what lies on show in a shop and is bought right there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He looks at something, it comes a little towards him and gets a light frame, and the screen (CityWalk.jsx) puts its name and price beside it. Any shop of any people can say what lies there: a room of
// doings/ in its `wares` (or its `fill`), a shop of inside/ by the city's own `wares`. Only what is really sold is in such a list. What it is and costs: runtime/space/age/cityGoods.js.
import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3 } from "three";

/** How far off he can take something, and how far beside it he may look. */
const REACH = 3.4, BESIDE = 0.1, THIN = 0.012, UP = new Vector3(0, 1, 0);
/** Which of `list`, [{ at: [x, y, z], size: [w, h, d] }], he looks at from `eye` along `look` (one long): the one whose middle his look passes closest, or null. Pure. */
export const looksAt = (list, eye, look, reach = REACH) => {
  let best = null, least = BESIDE; for (const one of list) {
    const x = one.at[0] - eye.x, y = one.at[1] - eye.y, z = one.at[2] - eye.z, on = x * look.x + y * look.y + z * look.z, far = Math.hypot(x, y, z); if (on <= 0.2 || far > reach) continue;
    const off = Math.sqrt(Math.max(0, far * far - on * on)) - Math.min(0.42, Math.max(...one.size) * 0.4); if (off < least) { least = off; best = one; }
  } return best;
};
/** `made`: scene.js's world; `lists()`: [{ place, wares: [{ id, at, size, turn, holder }] }], in the measures of the world; `holder`: the thing itself where it is one (showArms.js), it comes towards him. */
export const createWares = ({ made, lists, tint = "#ffd27a" }) => {
  // (Its frame: three short bars at each corner.)
  const bars = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(1.5), toneMapped: false, fog: false }), 24), m = new Matrix4(), turned = new Quaternion(), mid = new Vector3(), p = new Vector3(), s = new Vector3(), look = new Vector3(); bars.frustumCulled = false; bars.castShadow = bars.receiveShadow = false; bars.visible = false; bars.userData.dry = true; made.scene.add(bars);
  let on = null, out = 0, held = null; const back = () => { if (held) { held.holder.position.copy(held.from); held.holder.scale.setScalar(held.wide); held = null; } };
  return {
    get on() { return on; }, all: (place) => lists().find((one) => one.place === place)?.wares || [],
    /** Before each picture, after the camera stands. `place`: the shop he is in, "" outside or where nothing can be bought now. */
    step(dt, place) {
      const list = place ? this.all(place) : [], eye = made.camera.position, got = list.length ? looksAt(list, eye, made.camera.getWorldDirection(look)) : null;
      if (got !== on) { back(); on = got; out = 0; if (on?.holder) held = { holder: on.holder, from: on.holder.position.clone(), wide: on.holder.scale.x }; } bars.visible = Boolean(on); if (!on) return;
      out += (1 - out) * (1 - Math.exp(-dt * 9)); const k = out * 0.13, dx = eye.x - on.at[0], dz = eye.z - on.at[2], l = Math.hypot(dx, dz) || 1, turn = on.holder ? on.holder.rotation.y - (on.room || 0) : -(on.turn || 0); mid.set(on.at[0], on.at[1], on.at[2]);
      if (held) { const c = Math.cos(on.room || 0), sn = Math.sin(on.room || 0), ax = (dx / l) * k, az = (dz / l) * k; held.holder.position.set(held.from.x + ax * c + az * sn, held.from.y, held.from.z - ax * sn + az * c); held.holder.scale.setScalar(held.wide * (1 + 0.08 * out)); mid.x += ax; mid.z += az; }
      turned.setFromAxisAngle(UP, turn); const grown = 1.04 + 0.08 * out + (1 - out) * 0.25, half = on.size.map((v) => (v / 2) * grown + 0.03), long = half.map((v) => Math.min(0.16, v * 0.55)), low = on.at[1] - on.size[1] / 2 + 0.012; let n = 0; if (!held) mid.y = Math.max(mid.y, low + half[1]); /* (What stands on a counter: its frame isn't sunk into it.) */
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) for (let q = 0; q < 3; q += 1) { p.set(a * (half[0] - (q === 0 ? long[0] / 2 : 0)), b * (half[1] - (q === 1 ? long[1] / 2 : 0)), c * (half[2] - (q === 2 ? long[2] / 2 : 0))).applyQuaternion(turned).add(mid); s.set(q === 0 ? long[0] : THIN, q === 1 ? long[1] : THIN, q === 2 ? long[2] : THIN); bars.setMatrixAt(n, m.compose(p, turned, s)); n += 1; } bars.instanceMatrix.needsUpdate = true;
    },
    /** Where its card belongs on the screen, 0 to 1 from the left and from above: beside it, on the side with more room. */
    seen() { if (!on) return null; const right = made.camera.matrixWorld.elements, wide = Math.min(0.75, Math.max(on.size[0], on.size[2]) * 0.55) + 0.08; p.set(on.at[0] + right[0] * wide, on.at[1], on.at[2] + right[2] * wide).project(made.camera); return [p.x / 2 + 0.5, 0.5 - p.y / 2]; },
    dispose() { back(); bars.geometry.dispose(); bars.material.dispose(); bars.removeFromParent(); },
  };
};
/** What lies in a room that stands at `house`, { at, turn }, in the measures of the world. */
export const waresIn = (wares, { at: [x, z], turn = 0 }) => { const c = Math.cos(turn), s = Math.sin(turn); return wares.map((one) => { const [a, y, b] = one.at; return { ...one, at: [x + a * c - b * s, y, z + a * s + b * c], room: turn, turn: (one.turn || 0) + turn }; }); };
