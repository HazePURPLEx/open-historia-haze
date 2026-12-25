// Run: node --test js/move/sleeve.test.js
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { createMover, blankAnimation } from "./move.js";
const sk = JSON.parse(fs.readFileSync(["../../assets/skeleton.json", "../../../../public/scene-maker/assets/skeleton.json"].map((at) => new URL(at, import.meta.url)).find((at) => fs.existsSync(at))));
test("arm in arm, while it plays the hand is on the arm where it is then, as in the pose itself", () => {
  const m = createMover({ ground: () => 0, places: () => [] }).attach("him", sk.him).attach("her", sk.her); m.pose(null); m.together({ gap: .8 }); m.ready("beside", "her"); m.link("elbow", "her", {}); const p = m.current(), l = p.links.find((x) => x.key === "elbow"), k = /R$/.test(l.part) ? 1 : 0, q = l.side === "R" ? 1 : 0;
  const off = () => { const [O, B] = m.pair.b, at = O.elbow[q].map((v, c) => v + (O.wrist[q][c] - v) * .22); return Math.hypot(...at.map((v, c) => v - B.palmAt[k][c])); };
  const still = off(), clip = m.compile({ ...blankAnimation(), poses: [{ ...p, hold: 3, time: 1 }], loop: false, life: 0 }); clip.prepare(); clip.set(1.5); assert.ok(still < .1, String(still)); assert.ok(Math.abs(off() - still) < .015, `${off()} ${still}`);
});
