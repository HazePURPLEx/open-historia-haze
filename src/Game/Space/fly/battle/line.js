/*! Open Historia: how large fleets stand in a battle, what each sets out to do, and how the small ships keep together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For battle.js: sums only. The large ships of a side stand in a wall with wide gaps and fight from afar; the small ones fight between the two walls. Numbers: battleKinds.js LINE and PLANS.
import * as THREE from "three";
import { LINE, PLANS, SHIELD } from "../../../../runtime/space/battleKinds.js";

import { broken, sideAt } from "./shields.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V();
/** How a wall of so many ships is laid out: { cells: [{ x, y }] } from its middle outwards, each row half a place aside from the one under it. */
export const wallOf = (many) => {
  const wide = Math.max(1, Math.ceil(Math.sqrt(many * 2.2))), rows = Math.max(1, Math.ceil(many / wide)), cells = [];
  for (let row = 0; row < rows + 2; row += 1) for (let n = -wide; n <= wide; n += 1) { const up = Math.ceil(row / 2) * (row % 2 ? 1 : -1); cells.push({ x: (n + (row % 2) * 0.5) * LINE.wide, y: up * LINE.high }); }
  const far = ({ x, y }) => Math.hypot(x / LINE.wide, (y / LINE.high) * (wide / rows) * 0.9) + x * 1e-7; return cells.sort((one, other) => far(one) - far(other)).slice(0, many);
};
export const cellOf = (n, wall) => wall[n];

const lined = (state, n) => state.ships.filter((one) => one.side === n && one.cell !== undefined);
/** What a side sets out to do: "" where it has no line to speak of, or nobody large to fight. Those who go round the others' side are marked with the side they go (`flank`: 1 or -1). */
export const planOf = (state, n) => {
  const line = lined(state, n), foes = state.sides[n].against.some((k) => lined(state, k).length); if (line.length < state.rules.plans || !foes) return "";
  const can = ["hold", "flank", "focus", ...(state.ships.some((one) => one.side === n && one.k.bays) ? ["screen"] : [])], plan = can[Math.floor(state.dice() * can.length)];
  if (plan === "flank") { const to = state.dice() < 0.5 ? 1 : -1, across = a.copy(state.sides[n].face).cross(state.frame.up), lead = state.sides[n].lead; line.filter((one) => one.kind !== lead).sort((x, y) => to * (y.at.dot(across) - x.at.dot(across))).slice(0, Math.max(1, Math.round(line.length * PLANS.flank))).forEach((one, k) => { one.flank = to; one.flankAt = k; }); state.sides[n].round = to; }
  if (plan === "screen") for (const one of state.ships) if (one.side === n && one.squad !== undefined && one.squad % 2) one.role = "guard";
  return plan;
};

/** Which squadron of the others one's own goes for, or -1. All of it keep to that until nobody of them flies any more, or some seconds have gone by. */
export const squadGoal = (state, one, there, isFoe) => {
  const key = `${one.side}:${one.squad}`, all = (state.squads ||= new Map()), had = all.get(key), flying = (it) => it.squad !== undefined && there(it) && !it.aboard && state.seconds >= it.comes && isFoe(state, one.side, it.side);
  if (had && state.seconds < had.until && state.ships.some((it) => it.squad === had.squad && flying(it))) return had.squad;
  const taken = new Map(); for (const [who, { squad }] of all) if (who !== key && who.startsWith(`${one.side}:`)) taken.set(squad, (taken.get(squad) || 0) + 1);
  let squad = -1, least = Infinity; for (const it of state.ships) if (flying(it)) { const off = (it.at.distanceTo(one.at) + 150) * (1 + 0.6 * (taken.get(it.squad) || 0)); if (off < least) { least = off; squad = it.squad; } }
  all.set(key, { squad, until: state.seconds + 9 }); return squad;
};

const goal_ = (state, got, one) => { const goal = got(state, one.goal); return Boolean(goal?.k.big) && broken(one, goal.at); };
/** Moves the places of the large ships, slowly: where he sends them, round the others' side, or nearer where they have nobody in reach. Two places never come close to each other. */
export const keepLine = (state, { dt, there, isFoe, orderOf, got }) => {
  const { you, frame, seconds: now, sides } = state, { up } = frame, large = state.large.filter((one) => one.station && there(one));
  for (const [n, side] of sides.entries()) if (side.plan === "focus" && !got(state, side.focus)) { const mine = large.find((one) => one.side === n && !one.k.bays); side.focus = mine ? large.filter((it) => isFoe(state, n, it.side) && !it.k.bays).sort((x, y) => x.at.distanceTo(mine.at) - x.k.half[2] * 4 - y.at.distanceTo(mine.at) + y.k.half[2] * 4)[0]?.id || 0 : 0; }
  for (const one of large) {
    const side = sides[one.side], order = orderOf(state, one), to = a.copy(one.station); let quick = LINE.slides;
    if (order.do === "go") to.copy(order.at).add(one.off || b.set(0, 0, 0)); else if (order.do === "back") to.copy(one.slot).addScaledVector(side.face, -LINE.behind * 0.6); else if (order.do === "guard" && you && there(you)) to.copy(you.at).addScaledVector(side.face, -LINE.wide).add(one.off || b.set(0, 0, 0));
    else if (order.do !== "hold" && (!one.k.bays || !large.some((it) => it.side === one.side && !it.k.bays))) {
      // (A fleet carrier comes forward only once nobody of its line is left.)
      // (With the shield gone towards whom it fights it falls back behind its own line until that has grown again, once.)
      if (!one.rests && goal_(state, got, one) && one.hull > one.k.hull * SHIELD.stays) { one.rests = now + SHIELD.rests; one.bareSide = sideAt(one, got(state, one.goal).at); state.events.push({ kind: "falls", ship: one }); }
      const resting = one.rests > now && one.sides && one.sides[one.bareSide] < 0.5, goal = got(state, one.goal), off = goal ? (goal.station || goal.at).distanceTo(one.station) : 0, keeps = goal?.k.big ? LINE.reachOf(one.k) * LINE.near : 320;
      if (resting) { const back = (one.restAt ||= one.station.clone().addScaledVector(side.face, -SHIELD.falls)); to.copy(back); quick *= 1.6; } else if (one.flank && now > PLANS.begins && now < PLANS.begins + 75 && order.do === "free") {
        // (Round their side: wide of the last of their line, and as far forward as it stands.)
        const across = b.copy(side.face).cross(up).multiplyScalar(one.flank); let edge = -Infinity; for (const it of large) if (isFoe(state, one.side, it.side) && !it.k.bays) edge = Math.max(edge, it.station.dot(across)); if (edge > -Infinity) { const wide = edge + PLANS.round - to.dot(across); to.addScaledVector(across, wide); const ahead = wide > PLANS.round * 0.5 ? to.dot(side.face) : frame.at.dot(side.face) + LINE.apart / 2 - 250 - (one.flankAt % 4) * LINE.wide; to.addScaledVector(side.face, ahead - to.dot(side.face)).addScaledVector(up, Math.floor(one.flankAt / 4) * LINE.high * 0.5); } quick *= 1.3;
      } else if (goal && off > keeps) to.lerp(goal.station || goal.at, (off - keeps) / off);
    }
    const way = to.sub(one.station), far = way.length(); if (far > 1) one.station.addScaledVector(way, Math.min(1, (quick * dt) / far));
    for (const ball of state.balls) { b.copy(one.station).sub(ball.at); const high = b.length(), low = ball.r + Math.min(ball.low, 200) + LINE.round + LINE.straight / 2 + one.k.half[2]; if (high < low && high > 1) one.station.addScaledVector(b.divideScalar(high), low - high); }
    for (const it of large) { if (it === one) continue; b.copy(one.station).sub(it.station); const near = b.length(), room = it.side === one.side ? LINE.high * 0.95 : LINE.apart * 0.6; if (near < room) one.station.addScaledVector(near > 1 ? b.divideScalar(near) : b.copy(up), Math.min(room - near, quick * 1.2 * dt)); }
  }
};
