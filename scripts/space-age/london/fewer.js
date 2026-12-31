/*! Open Historia — London: the opening's people in coarser cuts © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. fewer.mjs opens it.
import { WebGLRenderer } from "three";
import { MeshoptSimplifier } from "meshoptimizer";
import { SHOTS } from "./shots.js";
import { createFolk, shapesOf } from "../../../src/Game/Space/london/folk.js";
import { posed } from "../../../src/Game/Space/london/bridge.js";
import { createShared } from "../../../src/Game/Space/london/look.js";
import { Scene } from "three";
const CUTS = [[.34, .004], [.10, .014], [.03, .05]]; new WebGLRenderer({ canvas: document.getElementById("c") });
/** Everybody of a shot: { table: { name: [{ points, many, cuts: [[at, many]] }] }, index: base64 }. */
window.fewer = async (name) => {
  await MeshoptSimplifier.ready; const shot = SHOTS[name], folk = createFolk({ scene: new Scene(), base: "/scene-maker/assets/", all: createShared() }), table = {}, out = [], said = []; let at = 0;
  await folk.fill([...shot.rows, ...(shot.me ? [shot.me] : [])].map((row) => ({ ...row, pose: posed })));
  for (const view of folk.people) {
    const sum = [0, 0, 0, 0]; table[view.row.name] = shapesOf(view).map((g) => {
      const many = g.index.count, points = g.attributes.position.count; if (many < 900 || g.groups.length > 1) { [0, 1, 2, 3].forEach((k) => { sum[k] += many / 3; }); return null; }
      const p = new Float32Array(points * 3); for (let i = 0; i < points; i += 1) { p[i * 3] = g.attributes.position.getX(i); p[i * 3 + 1] = g.attributes.position.getY(i); p[i * 3 + 2] = g.attributes.position.getZ(i); }
      const n = new Float32Array(points * 3); if (g.attributes.normal) for (let i = 0; i < points; i += 1) { n[i * 3] = g.attributes.normal.getX(i); n[i * 3 + 1] = g.attributes.normal.getY(i); n[i * 3 + 2] = g.attributes.normal.getZ(i); }
      const from = new Uint32Array(g.index.array); sum[0] += many / 3; const cuts = CUTS.map(([share, error], k) => { const [got] = MeshoptSimplifier.simplifyWithAttributes(from, p, 3, n, 3, [.3, .3, .3], null, Math.floor(many * share / 3) * 3, error, ["Prune"]); sum[k + 1] += got.length / 3; const here = at; out.push(got); at += got.length; return [here, got.length]; }); return { points, many, cuts };
    }); said.push(`${view.row.name} ${sum.map(Math.round).join(" ")}`);
  }
  const all = new Uint32Array(at); let to = 0; for (const one of out) { all.set(one, to); to += one.length; } const blob = await new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(new Blob([all])); }); return { table, index: blob.split(",")[1], said };
};
window.ready = true;
