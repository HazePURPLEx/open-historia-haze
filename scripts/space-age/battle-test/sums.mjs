/*! Open Historia: many battles by script, to see how hard they are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/battle-test/sums.mjs [folder of the source, this one by default] [battles of each kind]
// Flies each kind of fight many times without a picture, by a pilot of fixed habits who aims about as well as a person: he turns to the nearest, shoots when he is about on it, and dodges only if told to.
// Says how often he wins, how long it takes and how much of his hull is left. Compare two versions of the game by giving it another copy of the source.
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(process.argv[2] || path.join(import.meta.dirname, "../../..")), many = Number(process.argv[3]) || 40, take = (file) => import(pathToFileURL(path.join(root, "src", file)).href);
const [B, F, THREE] = await Promise.all([take("Game/Space/fly/battle/battle.js"), take("Game/Space/fly/flight.js"), take("../node_modules/three/build/three.module.js")]);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), DT = 1 / 30;
const FIGHTS = {
  "alone, 8 raiders": { theirs: { raider: 8 }, lead: "raider" },
  "alone, 1 gunboat 2 raiders": { theirs: { gunboat: 1, raider: 2 }, lead: "gunboat" },
  "alone, 1 warship 8 raiders": { theirs: { warship: 1, raider: 8 }, lead: "warship" },
  "1 Cruiser 3 fighters, 1 warship 1 gunboat 10 raiders": { ours: { cruiser: 1, fighter: 3 }, theirs: { warship: 1, gunboat: 1, raider: 10 }, lead: "warship" },
};
const run = (fight, ship, seed, dodges) => {
  const state = B.createBattle({ seed, frame: { at: [0, 0, 3000], up: [0, 0, 1], ahead: [1, 0, 0] }, balls: [{ at: V(), r: 1000, low: 28, km: 6 }], sides: [{ party: "you", name: "", ships: fight.ours || {}, mends: true }, { party: "p", name: "Pirates", ships: fight.theirs, lead: fight.lead }], you: { side: 0, craft: { key: ship, row: F.SHIPS[ship] } } });
  const { you } = state, off = V(), to = V(), from = V(), way = V(); let hand = { x: 0, y: 0 }, seen = 0, of = 0, wobble = 0, last = 0, side = 1;
  while (!state.over && state.seconds < 420) {
    const goal = state.ships.filter((one) => one.side === 1 && B.there(one) && state.seconds > one.comes).sort((a, b) => a.at.distanceTo(you.at) - b.at.distanceTo(you.at))[0], input = { x: 0, y: 0, ahead: true, fire: false, aim: null, muzzles: [V(0.5, 0, -1), V(-0.5, 0, -1)] };
    const turn = you.turn.clone().invert(); from.copy(V(0, 1.4, 6).applyQuaternion(you.turn).add(you.at));
    if (goal) {
      of += 1; if (state.ships.some((one) => one.side === 1 && B.there(one) && to.copy(one.at).sub(you.at).applyQuaternion(turn).length() < 420 && -to.z > 0.82 * to.length())) seen += 1;
      to.copy(goal.at).sub(you.at).applyQuaternion(turn); const far = to.length(), front = -to.z / far, x = to.x / far, y = to.y / far;
      if (front > 0) hand = { x: clamp(x * 2.2, -1, 1), y: clamp(y * 2.6, -1, 1) }; else hand = { x: x > 0 ? 1 : -1, y: clamp(y * 1.5, -1, 1) };
      // (His hand is never quite still.)
      if (state.seconds - last > 0.25) { last = state.seconds; wobble = (state.dice() + state.dice() - 1) * 0.03; }
      way.copy(goal.at).sub(from).normalize(); off.copy(way).cross(V(0, 1, 0).applyQuaternion(you.turn)); way.addScaledVector(off, wobble).normalize(); input.fire = front > 0.8 && far < 620; if (far < (goal.k.big ? 120 : 30)) input.ahead = false; input.boost = far > 420 && front > 0.9;
      // (Under fire he goes from side to side, as people do.)
      if (state.seconds - you.hitAt < 1.6) { if (Math.floor(state.seconds / 0.9) % 2) input.left = true; else input.right = true; if (dodges && B.dodge) { side = -side; B.dodge(state, side); } }
    } else way.set(0, 0, -1).applyQuaternion(you.turn);
    input.x = hand.x; input.y = hand.y; input.aim = { from: from.clone(), way: way.clone() }; B.stepBattle(state, input, DT); state.events.length = 0;
  }
  state.seen = seen / Math.max(1, of); return state;
};
const mean = (all) => all.reduce((sum, one) => sum + one, 0) / Math.max(1, all.length);
console.log(root);
for (const [name, fight] of Object.entries(FIGHTS)) for (const dodges of B.dodge ? [false, true] : [false]) {
  const all = Array.from({ length: many }, (_, n) => run(fight, "kestrel", n + 1, dodges)), won = all.filter((one) => one.over?.won === "you");
  console.log(`${name}${dodges ? ", he dodges" : ""}: won ${Math.round((100 * won.length) / many)}%, ${Math.round(mean(all.map(({ seconds }) => seconds)))} s, hull left when he won ${Math.round((100 * mean(won.map(({ you }) => you.hull))) / all[0].you.k.hull)}%, by his own hand ${mean(all.map((one) => one.down.his)).toFixed(1)}, somebody before him ${Math.round(100 * mean(all.map((one) => one.seen)))}% of the time, not over ${all.filter((one) => !one.over).length}`);
}
