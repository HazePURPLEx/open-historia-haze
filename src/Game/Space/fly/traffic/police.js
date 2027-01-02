/*! Open Historia — those who keep order in a people's sky come over to look at a stranger © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, and only to look at: one of them at a time leaves its round, flies beside him for a while, runs a light over his ship and goes back to where it would have been. It asks nothing of him, stops him from nothing, and whoever is quicker leaves it behind.
import { Matrix4, Quaternion, Vector3 } from "three";

// From how far off one comes, how near it keeps, how long it looks and when its light is on, after how long another comes, how long it follows at most, and how fast and how hard it can fly.
export const SEES = 330, BESIDE = 13, LOOKS = 9, LIGHT = [1.4, 7.6], AGAIN = 100, FOLLOWS = 34, FAST = 104, PULL = 46, FIRST = 13;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ZERO = new Vector3();
export const createPolice = () => {
  const now = { who: -1, does: "", at: new Vector3(), way: new Vector3(), turn: new Quaternion(), light: 0, sweep: 0 }, goal = new Vector3(), want = new Vector3(), up = new Vector3(), side = new Vector3(), nose = new Vector3(), look = new Matrix4(), turn = new Quaternion(); let rests = FIRST, t = 0, on = 1;
  const flies = (dt, much) => { const v = want.length(); if (v > FAST) want.multiplyScalar(FAST / v); want.sub(now.way); const a = want.length(), most = PULL * much * dt; if (a > most) want.multiplyScalar(most / a); now.way.add(want); now.at.addScaledVector(now.way, dt); };
  const turns = (ahead, back, dt, quick) => { if (ahead.lengthSq() < 0.5) return; look.lookAt(ZERO, nose.copy(ahead).normalize(), back); now.turn.slerp(turn.setFromRotationMatrix(look), 1 - Math.exp(-quick * dt)); };
  return {
    now,
    /** `rows`: [{ n, pose }], those on their rounds; `him`: { at, way, turn, busy: whether he is docking }; `apart`: [{ at, r }], what they keep out of. Which of them is off its round is in `now.who`, or -1. */
    step(rows, him, dt, apart = [], floor = 0) {
      if (dt <= 0) return now; t += dt; now.light = 0;
      if (now.who < 0) { rests -= dt; if (rests > 0 || him.busy) return now; let best = SEES, one = null; for (const row of rows) { const d = row.pose.at.distanceTo(him.at); if (d < best) { best = d; one = row; } } if (!one || apart.some(({ at, r }) => him.at.distanceTo(at) < r)) return now; now.who = one.n; now.does = "comes"; t = 0; now.at.copy(one.pose.at); now.way.copy(one.pose.way); now.turn.copy(one.pose.turn); side.set(1, 0, 0).applyQuaternion(him.turn); on = side.dot(want.copy(now.at).sub(him.at)) < 0 ? -1 : 1; }
      const own = rows.find(({ n }) => n === now.who); if (!own) { now.who = -1; rests = AGAIN; return now; } up.copy(now.at).normalize();
      if (now.does !== "goes") {
        side.set(1, 0, 0).applyQuaternion(him.turn); nose.set(0, 0, -1).applyQuaternion(him.turn); goal.copy(him.at).addScaledVector(side, on * BESIDE).addScaledVector(up, 3.5).addScaledVector(nose, 9); const off = goal.distanceTo(now.at); want.copy(goal).sub(now.at).multiplyScalar(clamp(14 / (off + 6), 0.55, 1.6)).add(him.way); flies(dt, 1);
        if (now.does === "comes") { turns(off > 26 ? now.way : him.way.lengthSq() > 9 ? him.way : nose, up, dt, 3); if (off < 7) { now.does = "looks"; t = 0; } else if (t > FOLLOWS) { now.does = "goes"; t = 0; } }
        else { if (him.way.lengthSq() > 9) nose.copy(him.way); turns(nose, up, dt, 2.5); if (t > LIGHT[0] && t < LIGHT[1]) { now.light = Math.min(1, (t - LIGHT[0]) * 2, (LIGHT[1] - t) * 2); now.sweep = Math.sin(((t - LIGHT[0]) / (LIGHT[1] - LIGHT[0])) * Math.PI * 3); } if (t > LOOKS || off > 90) { now.does = "goes"; t = 0; } }
        if (him.busy) { now.does = "goes"; t = 0; }
      } else {
        const off = own.pose.at.distanceTo(now.at); want.copy(own.pose.at).sub(now.at).multiplyScalar(clamp(20 / (off + 6), 0.3, 2.2)).add(own.pose.way); flies(dt, 1.3); turns(off > 12 ? now.way : own.pose.way, up, dt, 3); if (off < 1.2 || (off < 5 && t > 60)) { now.who = -1; now.does = ""; rests = AGAIN; }
      }
      for (const { at, r } of apart) { want.copy(now.at).sub(at); const d = want.length(); if (d < r && d > 1e-3) { now.at.addScaledVector(want, ((r - d) / d) * Math.min(1, dt * 4)); const into = now.way.dot(want) / d; if (into < 0) now.way.addScaledVector(want, (-into / d) * Math.min(1, dt * 6)); } }
      const high = now.at.length(); if (high < floor) now.at.multiplyScalar(1 + (floor / high - 1) * Math.min(1, dt * 5)); return now;
    },
  };
};
