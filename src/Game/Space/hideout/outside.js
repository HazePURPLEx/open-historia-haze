/*! Open Historia — the pirates' asteroid as one flies up to it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same rock as in a battle at their base (fly/battle/lair.js), hung over a world like a station (stations/look.js createStation gives this for one of the size "lair"). Its way in is a harbour.
import { Group, Quaternion, Vector3 } from "three";
import { createLair, loadLair, WIDE } from "../fly/battle/lair.js";
import { createSparks } from "../fly/sparks.js";
import { METRES } from "../../../runtime/space/shipSizes.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), ROUND = 64, HIGH = 32, GROUND = 0.78, MOUTH = 0.075, DEEP = 0.3;
// How far out its ground is, each way from its middle: [round][high], the highest of what is there, as parts of its half width.
let ground = null;
const groundOf = ({ at }) => {
  const far = new Float32Array(ROUND * HIGH); for (let n = 0; n < at.length; n += 3) { const x = at[n] / 32767, y = at[n + 1] / 32767, z = at[n + 2] / 32767, r = Math.hypot(x, y, z), i = Math.floor(((Math.atan2(z, x) / Math.PI + 1) / 2) * ROUND) % ROUND, j = Math.min(HIGH - 1, Math.floor((Math.acos(Math.max(-1, Math.min(1, y / r))) / Math.PI) * HIGH)); far[j * ROUND + i] = Math.max(far[j * ROUND + i], r); }
  return far.map((r) => r || 0.9);
};
/** How far a place is from it, in metres; under 0 inside, but for the way in. As near.js offOf: its way in at -z. */
export const offRock = ({ x, y, z }) => {
  const wide = WIDE * METRES, r = Math.hypot(x, y, z); if (r > wide * 1.6) return r - wide * 0.97;
  // (The rock was made with its way in at +z.)
  let high = 0.9; if (ground && r > 1) { const u = ((Math.atan2(-z, -x) / Math.PI + 1) / 2) * ROUND - 0.5, v = Math.max(0, Math.min(HIGH - 1.001, (Math.acos(y / r) / Math.PI) * HIGH - 0.5)), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, at = (a, b) => ground[b * ROUND + ((a % ROUND) + ROUND) % ROUND]; high = (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t; }
  const hole = Math.max(Math.hypot(x, y) - MOUTH * wide, z + (GROUND - DEEP) * wide); return Math.max(r - high * wide, -hole);
};

/** One to look at, as createStation gives them: { group, set, shade, dispose, wide }. It is there as soon as its shape has come. */
export const createRockLook = () => {
  const group = new Group(), sparks = createSparks(120), lit = { sun: { value: V(1) }, eye: { value: V() }, earth: { value: V(0, -1, 0) }, below: { value: V() }, seconds: { value: 0 } }; let made = null, rock = null, gone = false;
  void loadLair().then((one) => { if (gone || !one) return; made = one; ground ||= groundOf(one); });
  return {
    group, wide: WIDE * 2, shade() {},
    set({ seconds = 0, sun, eye, earth, below }) {
      if (!made || !group.parent) return; if (!rock) { rock = createLair(made, lit, { at: group.position }, null, group.quaternion.clone().multiply(new Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI))); group.parent.add(rock.group, sparks.mesh); }
      lit.sun.value.copy(sun); lit.eye.value.copy(eye); lit.earth.value.copy(earth); lit.below.value.copy(below); lit.seconds.value = seconds; sparks.begin(0); rock.set({ eye, seconds, sparks }); sparks.end();
    },
    dispose() { gone = true; rock?.dispose(); sparks.mesh.removeFromParent(); sparks.dispose(); group.removeFromParent(); },
  };
};
