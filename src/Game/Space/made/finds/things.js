/*! Open Historia — draws the finds of an empty planet in a picture of made/scene.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each thing is a net of its own in matter.js's stuff, finer the nearer one is; the world's sun throws its shadow with the rest. What is solid of it, the engine knows from the same shapes.
import { Group, Mesh } from "three";
import { matterLook } from "./matter.js";

const FINE = [1, 0.5, 0.22];
/** `made`: { scene, all: { eye }, fit(material): puts it into the light and the air there }; `shapes`: shapes.js's; `matter`: loadMatter's; `dust`: the ground's colour. Gives { put(name, rows), glow, parts, dispose }. `rows`: [{ x, y, z, turn, size, lit }]: how each stands now (`lit`: how bright what shines in it is, 0 to 1). */
export const createThings = ({ made, shapes, matter, dust }) => {
  const group = new Group(), nets = {}, kept = {}, looks = new Map(), eye = made.all.eye.value, held = []; made.scene.add(group);
  // (One program for all; a look of its own for each brightness asked for at once.)
  const lookFor = (key) => { if (!looks.has(key)) { const look = matterLook(matter, { glow: { value: 1 }, dust }); made.fit(look); held.push(look); looks.set(key, look); } return looks.get(key); };
  const netsOf = (name) => (nets[name] ||= shapes[name][1].map((far, n) => { const g = shapes[name][0](FINE[n]); held.push(g); return [far, g]; }));
  const parts = {
    put(name, rows) {
      const list = (kept[name] ||= []), levels = netsOf(name), most = levels.at(-1)[0];
      rows.forEach((row, n) => { const { x, y, z, turn = 0, size = 1, lit = 1 } = row, key = `${name}${n}`, it = (list[n] ||= (() => { const m = new Mesh(levels[0][1], lookFor(key)); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = true; group.add(m); return m; })()), off = Math.hypot(x - eye.x, y - eye.y, z - eye.z); it.position.set(x, y, z); it.rotation.y = -turn; it.scale.setScalar(size); it.material.userData.glow.value = lit; it.visible = off < most; const at = levels.find(([far]) => off < far); if (at) [, it.geometry] = at; });
      for (let n = rows.length; n < list.length; n += 1) list[n].visible = false;
    },
    group, /** Makes the nets of all shapes, one a step: together they take a second. */ *work() { for (const name of Object.keys(shapes)) { netsOf(name); yield; } },
    dispose() { group.removeFromParent(); for (const one of held) one.dispose(); },
  }; return parts;
};
