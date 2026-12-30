/*! Open Historia: many battles by script, to see how hard they are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/battle-test/sums.mjs [folder of the source, this one by default] [battles of each kind]
// Flies each kind of fight many times without a picture, by a pilot of fixed habits who dodges only if told to.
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
// The pilot sees what a player sees: a camera behind his ship, through which he moves a pointer. The ship turns towards the pointer and the guns shoot where it is, exactly as in the game (scene.js `frame`).
const TALL = Math.tan((52 * Math.PI) / 360), WIDE = TALL * (16 / 9), soft = (v) => Math.sign(v) * (Math.max(0, Math.abs(v) - 0.07) / 0.93) ** 1.35;
const run = (fight, ship, seed, dodges) => {
  const state = B.createBattle({ seed, frame: { at: [0, 0, 3000], up: [0, 0, 1], ahead: [1, 0, 0] }, balls: [{ at: V(), r: 1000, low: 28, km: 6 }], sides: [{ party: "you", name: "", ships: fight.ours || {}, mends: true }, { party: "p", name: "Pirates", ships: fight.theirs, lead: fight.lead }], you: { side: 0, craft: { key: ship, row: F.SHIPS[ship] } } });
  const { you } = state, look = you.turn.clone(), back = look.clone(), from = V(), way = V(), at = V(), { long } = F.SHIPS[ship], hand = { x: 0, y: 0 }, slip = { x: 0, y: 0 }; let seen = 0, of = 0, last = 0, held = 0, was = 0, side = 1, had = null;
  const inView = (one) => { at.copy(one.at).sub(from).applyQuaternion(back); return at.z < 0 ? { x: at.x / -at.z / WIDE, y: at.y / -at.z / TALL, far: at.length() } : null; };
  while (!state.over && state.seconds < 420) {
    look.slerp(you.turn, 1 - Math.exp(-7 * DT)); back.copy(look).invert(); from.copy(V(0, long * 0.5 + 0.1, long * 2.1 + 1.2).applyQuaternion(look).add(you.at));
    const foes = state.ships.filter((one) => one.side === 1 && B.there(one) && !one.leaves && state.seconds > one.comes), shown = foes.map((one) => ({ one, p: inView(one) })).filter(({ p }) => p && Math.abs(p.x) < 1 && Math.abs(p.y) < 1), input = { x: 0, y: 0, ahead: true, fire: false, aim: null, muzzles: [V(0.5, 0, -1), V(-0.5, 0, -1)] };
    if (foes.length && state.seconds > 8) { of += 1; if (shown.some(({ p }) => p.far < 300)) seen += 1; }
    // He goes for somebody he sees, the nearest of them, for some seconds; where he sees nobody, for whoever an arrow points to: the one he has chosen, or the nearest where there is no such thing.
    let goal = shown.find(({ one }) => one.id === was && state.seconds < held)?.one; if (!goal) { goal = shown.filter(({ p }) => p.far < 420).sort((x, y) => x.p.far * (1 + Math.hypot(x.p.x, x.p.y)) - y.p.far * (1 + Math.hypot(y.p.x, y.p.y)))[0]?.one || (B.chosenOf && B.chosenOf(state)) || foes.sort((x, y) => x.at.distanceTo(you.at) - y.at.distanceTo(you.at))[0]; if (goal) { was = goal.id; held = state.seconds + 3; } }
    let to = { x: 0, y: 0 }, on = false;
    if (goal) { const p = inView(goal); if (p && Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95) { to = p; on = true; if (had?.id === goal.id) { const lag = 1 / 11 / DT; to = { x: p.x + (p.x - had.x) * lag * 0.8, y: p.y + (p.y - had.y) * lag * 0.8 }; } had = { id: goal.id, x: p.x, y: p.y }; } else { at.copy(goal.at).sub(you.at).applyQuaternion(back); const far = Math.hypot(at.x, at.y) || 1; to = { x: (at.x / far) * 0.9, y: (at.y / far) * 0.9 }; } const far = goal.at.distanceTo(you.at); input.ahead = far > (goal.k.big ? 140 : 45); input.boost = far > 450 && on; }
    // (His hand comes after what he sees, he reckons with how it moves, though not quite enough, and he is never quite still.)
    if (state.seconds - last > 0.2) { last = state.seconds; slip.x = (state.dice() + state.dice() - 1) * 0.035; slip.y = (state.dice() + state.dice() - 1) * 0.06; }
    const comes = 1 - Math.exp(-11 * DT); hand.x += (to.x + slip.x - hand.x) * comes; hand.y += (to.y + slip.y - hand.y) * comes; input.fire = on && goal.at.distanceTo(you.at) < 560 && Math.hypot(hand.x - to.x, hand.y - to.y) < 0.15;
    if (state.seconds - you.hitAt < 1.6) { if (Math.floor(state.seconds / 0.9) % 2) input.left = true; else input.right = true; if (dodges && B.dodge) { side = -side; B.dodge(state, side); } }
    input.x = soft(clamp(hand.x, -1, 1)); input.y = soft(clamp(hand.y, -1, 1)); way.set(hand.x * WIDE, hand.y * TALL, -1).normalize().applyQuaternion(look); input.aim = { from: from.clone(), way: way.clone() }; B.stepBattle(state, input, DT); state.events.length = 0;
  }
  state.seen = seen / Math.max(1, of); return state;
};
const mean = (all) => all.reduce((sum, one) => sum + one, 0) / Math.max(1, all.length);
console.log(root);
for (const [name, fight] of Object.entries(FIGHTS)) for (const dodges of B.dodge ? [false, true] : [false]) {
  const all = Array.from({ length: many }, (_, n) => run(fight, "kestrel", n + 1, dodges)), won = all.filter((one) => one.over?.won === "you");
  console.log(`${name}${dodges ? ", he dodges" : ""}: won ${Math.round((100 * won.length) / many)}%, ${Math.round(mean(all.map(({ seconds }) => seconds)))} s, hull left when he won ${Math.round((100 * mean(won.map(({ you }) => you.hull))) / all[0].you.k.hull)}%, by his own hand ${mean(all.map((one) => one.down.his)).toFixed(1)}, somebody near in his view ${Math.round(100 * mean(all.map((one) => one.seen)))}% of the time, not over ${all.filter((one) => !one.over).length}`);
}
