// Every ready pose and every way of being joined (HELD in scenes.mjs), as numbers, to find the ones that look wrong: node poses.mjs [couples] [only those whose name has this in it]. LAB_DIR: another copy of the game.
// Per person, in cm: `elbow` how far an elbow is above both its shoulder and its hand; `in` how deep the arm is in somebody; `off` a hand that holds somebody, off them; `down` how much lower than their full height
// somebody who stands is; `on` that they stand on a piece of furniture; `bend` a wrist, in degrees, past 50; `miss`: a link that couldn't be had. Only what is worth a look is named.
import { moverFor, blankAnimation } from "./lab.mjs"; import { SCENES, HELD } from "./scenes.mjs"; import { ARM, HX, HZ, LEG, FX, FZ } from "../../src/SceneMaker/js/move/rig.js";
const [pp = "usual,tallshort,shorttall,broad", part = ""] = process.argv.slice(2), cm = (v) => Math.round(v * 100), all = {}; void ARM;
for (const pair of pp.split(",")) for (const name of HELD.filter((k) => k.includes(part))) {
  const S = SCENES[name], m = await moverFor(pair, S.place); m.places_ = () => m.room.places; S.make(m, blankAnimation); const P = m.pair, G = P.ground, said = [], r = m.pose(m.current()); r.links.forEach((l, i) => { if (!l.ok) said.push(`miss ${m.current().links[i]?.key}`); }); let sum = 0;
  for (let b = 0; b < 2; b++) { const B = P.b[b], w = "mf"[b], g = Math.max(...LEG.map((j) => G(B.x[j + FX], B.x[j + FZ]))), tell = (k, v, least, u = 1) => { if (v > least) { said.push(`${w} ${k} ${Math.round(v)}`); sum += (v - least) * u; } }; const stands = m.current()[b ? "her" : "him"].hips.up > .7 && !m.current().links.some((l) => l.key === "carry" || l.key === "lap");
    if (stands && Math.max(g, G(B.H[0], B.H[2])) > .2) tell("on", 99, 0); if (stands) tell("down", cm(B.stand - (B.H[1] - g)), 5, 2);
    for (let k = 0; k < 2; k++) { const s = "LR"[k], held = P.holds[b][k] > .5; tell(`elbow${s}`, cm(B.elbow[k][1] - Math.max(B.sh[k][1], B.wrist[k][1])), 3, 2); tell(`in${s}`, cm(Math.sqrt(P.inside(b, k, P.chosen[b][k]))), 3, 2);
      if (held) { tell(`off${s}`, cm(Math.sqrt(P.lies(b, k) / 120)), 2, 2); const f = [0, 1, 2].map((c) => B.wrist[k][c] - B.elbow[k][c]), l = Math.hypot(...f); tell(`bend${s}`, Math.acos(Math.max(-1, Math.min(1, f.reduce((a, v, c) => a + v / l * B.palmD[k][c], 0)))) * 57.3, 50, .3); } } void HX; void HZ; }
  (all[name] ||= []).push([pair, sum, said]); }
for (const [name, L] of Object.entries(all).map(([k, L]) => [k, L, Math.max(...L.map((x) => x[1]))]).sort((x, y) => y[2] - x[2])) for (const [pair, , said] of L) if (said.length) console.log(name.padEnd(26), pair.padEnd(10), said.join(", "));
process.exit(0);
