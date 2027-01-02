/*! Open Historia: many battles by script, to see how hard they are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/battle-test/sums.mjs [folder of the source, this one by default] [battles of each kind] [only those whose name has this in it]
// Flies each kind of fight many times without a picture. Four pilots: "nobody" (he isn't there), "plain" (goes for whoever is nearest, and doesn't dodge), "powers" (as the good one, and with his three powers as soon as each is ready and of use), "good" (dodges, and in a fleet battle goes for those
// who strike at his large ships, then for the parts of theirs). Says how often his side wins, how long it takes, and what is left. Compare two versions of the game by giving it another copy of the source.
import path from "node:path";
import { pathToFileURL } from "node:url";
import os from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

const root = path.resolve(process.argv[2] || path.join(import.meta.dirname, "../../..")), many = Number(process.argv[3]) || 40, only = process.argv[4] || "", take = (file) => import(pathToFileURL(path.join(root, "src", file)).href);
const [B, F, K, THREE] = await Promise.all([take("Game/Space/fly/battle/battle.js"), take("Game/Space/fly/flight.js"), take("runtime/space/battleKinds.js"), take("../node_modules/three/build/three.module.js")]), P = await take("Game/Space/fly/battle/parts.js").catch(() => null);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), DT = 1 / 30, MOST = 900;
const ace = (...pilots) => ({ theirs: { ace: pilots.length }, lead: "ace", pilots });
const fleet = (ours, theirs, lead = "warship") => ({ ours, theirs, lead, fleet: true });
const FIGHTS = {
  "duel: hunter": ace("hunter"), "duel: marksman": ace("marksman"), "duel: ambusher": ace("ambusher"), "duel: hunter and marksman": ace("hunter", "marksman"),
  "alone, 1 raider": { theirs: { raider: 1 }, lead: "raider" },
  "alone, 8 raiders": { theirs: { raider: 8 }, lead: "raider" },
  "alone, 1 gunboat 2 raiders": { theirs: { gunboat: 1, raider: 2 }, lead: "gunboat" },
  "alone, 1 warship 8 raiders": { theirs: { warship: 1, raider: 8 }, lead: "warship" },
  "squad: 4 fighters, 5 raiders": { ours: { fighter: 4 }, theirs: { raider: 5 }, lead: "raider" },
  "1 Cruiser 3 fighters, 1 warship 1 gunboat 10 raiders": { ours: { cruiser: 1, fighter: 3 }, theirs: { warship: 1, gunboat: 1, raider: 10 }, lead: "warship" },
  "fleet: equal, 3 warships 12 small": fleet({ warship: 3, raider: 12 }, { warship: 3, raider: 12 }),
  "fleet: equal, 8 warships 40 small": fleet({ warship: 8, raider: 40 }, { warship: 8, raider: 40 }),
  "fleet: equal, 20 warships 80 small": fleet({ warship: 20, raider: 80 }, { warship: 20, raider: 80 }),
  "page: great battle": fleet({ flagship: 1, battleship: 2, carrier: 1, cruiser: 7, fighter: 50 }, { flagship: 1, battleship: 3, carrier: 1, warship: 9, gunboat: 4, raider: 56 }, "flagship"),
  "page: huge battle": fleet({ flagship: 2, battleship: 6, carrier: 3, cruiser: 16, fighter: 110 }, { flagship: 2, battleship: 7, carrier: 3, warship: 21, gunboat: 10, raider: 124 }, "flagship"),
  "fleet: led by a flagship": fleet({ flagship: 1, warship: 5, raider: 30 }, { flagship: 1, warship: 5, raider: 30 }, "flagship"),
};
// The pilot sees what a player sees: a camera behind his ship, through which he moves a pointer. The ship turns towards the pointer and the guns shoot where it is, exactly as in the game (scene.js `frame`).
const TALL = Math.tan((52 * Math.PI) / 360), WIDE = TALL * (16 / 9), soft = (v) => Math.sign(v) * (Math.max(0, Math.abs(v) - 0.07) / 0.93) ** 1.35;
const run = (fight, ship, seed, pilot) => {
  const dodges = pilot === "good" || pilot === "powers", uses = pilot === "powers" && B.power;
  const state = B.createBattle({ seed, frame: { at: [0, 0, 3000], up: [0, 0, 1], ahead: [1, 0, 0] }, balls: [{ at: V(), r: 400, low: 28, km: 6 }], sides: [{ party: "you", name: "", ships: fight.ours || {}, lead: fight.fleet ? fight.lead : "", mends: !fight.fleet }, { party: "p", name: "Pirates", ships: fight.theirs, lead: fight.lead, pilots: fight.pilots }], you: pilot === "nobody" ? null : { side: 0, craft: { key: ship, row: F.SHIPS[ship], ...(uses ? { powers: ["bubble", "leaps", "slows"] } : {}) } } });
  if (pilot === "nobody") { while (!state.over && state.seconds < MOST) { B.stepBattle(state, null, DT); state.events.length = 0; } state.seen = 0; return state; }
  const { you } = state, look = you.turn.clone(), back = look.clone(), from = V(), way = V(), at = V(), { long } = F.SHIPS[ship], hand = { x: 0, y: 0 }, slip = { x: 0, y: 0 }; let seen = 0, of = 0, low = 1, last = 0, held = 0, was = 0, side = 1, had = null;
  const spotOf = (one) => { const part = P && dodges && one.k.big ? ["engines", "shield", "gun"].map((key) => one.parts.find((it) => it.key === key && !it.out)).find(Boolean) : null; return part ? P.partAt(one, part, at) : at.copy(one.at); };
  const inView = (one) => { spotOf(one).sub(from).applyQuaternion(back); return at.z < 0 ? { x: at.x / -at.z / WIDE, y: at.y / -at.z / TALL, far: at.length() } : null; };
  while (!state.over && state.seconds < MOST) {
    look.slerp(you.turn, 1 - Math.exp(-7 * DT)); back.copy(look).invert(); from.copy(V(0, long * 1.1 + 0.3, long * 5 + 2).applyQuaternion(look).add(you.at));
    const foes = state.ships.filter((one) => one.side === 1 && B.there(one) && !one.leaves && state.seconds > one.comes), shown = foes.map((one) => ({ one, p: inView(one) })).filter(({ p }) => p && Math.abs(p.x) < 1 && Math.abs(p.y) < 1), input = { x: 0, y: 0, ahead: true, fire: false, aim: null, muzzles: [V(0.5, 0, -1), V(-0.5, 0, -1)] };
    if (foes.length && state.seconds > 8) { of += 1; if (shown.some(({ p }) => p.far < 300)) seen += 1; }
    // He goes for somebody he sees, the nearest of them, for some seconds; where he sees nobody, for whoever an arrow points to: the one he has chosen, or the nearest where there is no such thing.
    let goal = shown.find(({ one }) => one.id === was && state.seconds < held)?.one; if (!goal && dodges && fight.fleet) { const near = (all) => all.sort((x, y) => x.at.distanceTo(you.at) - y.at.distanceTo(you.at))[0], after = foes.find((one) => one.goal === you.id && one.part === "run" && one.at.distanceTo(you.at) < 160); goal = after || near(foes.filter((one) => one.role === "strike" && one.at.distanceTo(you.at) < 350)) || near(foes.filter((one) => one.k.big)); if (goal) { was = goal.id; held = state.seconds + (goal.k.big ? 9 : 4); } }
    if (!goal) { goal = shown.filter(({ p }) => p.far < 420).sort((x, y) => x.p.far * (1 + Math.hypot(x.p.x, x.p.y)) - y.p.far * (1 + Math.hypot(y.p.x, y.p.y)))[0]?.one || (B.chosenOf && B.chosenOf(state)) || foes.sort((x, y) => x.at.distanceTo(you.at) - y.at.distanceTo(you.at))[0]; if (goal) { was = goal.id; held = state.seconds + 3; } }
    let to = { x: 0, y: 0 }, on = false;
    if (goal) { const p = inView(goal); if (p && Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95) { to = p; on = true; if (had?.id === goal.id) { const lag = 1 / 11 / DT; to = { x: p.x + (p.x - had.x) * lag * 0.8, y: p.y + (p.y - had.y) * lag * 0.8 }; } had = { id: goal.id, x: p.x, y: p.y }; } else { at.copy(goal.at).sub(you.at).applyQuaternion(back); const far = Math.hypot(at.x, at.y) || 1; to = { x: (at.x / far) * 0.9, y: (at.y / far) * 0.9 }; } const far = goal.at.distanceTo(you.at); input.ahead = far > (goal.k.big ? 140 : 45); input.boost = far > 450 && on; }
    // (His hand comes after what he sees, he reckons with how it moves, though not quite enough, and he is never quite still.)
    if (state.seconds - last > 0.2) { last = state.seconds; slip.x = (state.dice() + state.dice() - 1) * 0.035; slip.y = (state.dice() + state.dice() - 1) * 0.06; }
    const comes = 1 - Math.exp(-11 * DT); hand.x += (to.x + slip.x - hand.x) * comes; hand.y += (to.y + slip.y - hand.y) * comes; input.fire = on && goal.at.distanceTo(you.at) < 560 && Math.hypot(hand.x - to.x, hand.y - to.y) < 0.15;
    if (state.seconds - you.hitAt < 1.6) { if (Math.floor(state.seconds / 0.9) % 2) input.left = true; else input.right = true; if (dodges && B.dodge) { side = -side; B.dodge(state, side); } }
    input.x = soft(clamp(hand.x, -1, 1)); input.y = soft(clamp(hand.y, -1, 1)); way.set(hand.x * WIDE, hand.y * TALL, -1).normalize().applyQuaternion(look); input.aim = { from: from.clone(), way: way.clone() }; if (uses) { const close = foes.filter((one) => one.goal === you.id && one.at.distanceTo(you.at) < 300).length; if (you.shield < you.full * 0.25) B.power(state, "bubble"); if (on && goal.at.distanceTo(you.at) < 520) { B.power(state, "leaps"); if (close || goal.k.big) B.power(state, "slows"); } } B.stepBattle(state, input, DT); state.events.length = 0; low = Math.min(low, you.shield / you.full);
  }
  state.low = low; state.seen = seen / Math.max(1, of); return state;
};
const mean = (all) => all.reduce((sum, one) => sum + one, 0) / Math.max(1, all.length), PILOTS = ["nobody", "plain", "good", "powers"];
if (!isMainThread) {
  for (const [name, pilot, seed] of workerData.jobs) { const state = run(FIGHTS[name], "kestrel", seed, pilot), { you } = state, out = (n) => state.ships.filter((one) => one.side === n && !one.you && one.parts?.some((it) => it.out)).length, big = (n) => state.sides[n].ships.warship || 0; parentPort.postMessage([name, pilot, { won: state.over?.won === "you", over: Boolean(state.over), seconds: state.seconds, hull: you ? Math.max(0, you.hull) / you.k.hull : 0, low: Math.max(0, state.low ?? 0), down: Boolean(you?.down), his: state.down.his, parts: out(1), saved: big(0) ? 1 - (state.down.ships[0].warship || 0) / big(0) : 0 }]); }
} else {
  const jobs = []; for (const [name, fight] of Object.entries(FIGHTS)) if (name.includes(only) && (!fight.theirs.ace || K.KINDS.ace)) for (const pilot of PILOTS) if (pilot !== "nobody" || fight.ours) for (let seed = 1; seed <= many; seed += 1) jobs.push([name, pilot, seed]);
  const rows = new Map(), cores = os.availableParallelism(); console.log(root);
  await Promise.all(Array.from({ length: cores }, (_, n) => new Promise((done, failed) => { const one = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { jobs: jobs.filter((_job, k) => k % cores === n) } }); one.on("message", ([name, pilot, row]) => { const key = `${name} | ${pilot}`; rows.set(key, [...(rows.get(key) || []), row]); }); one.on("error", failed); one.on("exit", done); })));
  const share = (v) => `${Math.round(100 * v)}%`.padStart(4); for (const key of [...new Set(jobs.map(([name, pilot]) => `${name} | ${pilot}`))]) {
    const all = rows.get(key), won = all.filter((one) => one.won), long = all.map(({ seconds }) => seconds).sort((x, y) => x - y), at = (v) => Math.round(long[Math.floor(v * (long.length - 1))]);
    console.log(`${key.padEnd(66)} won ${share(won.length / all.length)}  ${String(at(0.5)).padStart(3)} s (${at(0.1)} to ${at(0.9)})  hull left when won ${share(mean(won.map(({ hull }) => hull)))}  shield down to ${share(mean(all.map(({ low }) => low)))}  hull whole ${share(all.filter(({ hull }) => hull >= 0.999).length / all.length)}  his ${mean(all.map(({ his }) => his)).toFixed(1)}  large ones of his side left ${share(mean(all.map(({ saved }) => saved)))}  not over ${all.filter(({ over }) => !over).length}`);
  }
}
