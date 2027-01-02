import assert from "node:assert/strict";
import { test } from "node:test";
import { pieces } from "../../../../scripts/space-age/liss-planet/pieces.mjs";
import { createWalker } from "../walk/walker.js";
import { createDrawn } from "./drawn.js";
import { KITS, shapesOf } from "./kit.js";
import { HANG } from "./kitTeeth.js";
import { createLand } from "./land.js";
import { createNet, OF } from "./net.js";
import { foundIn, ROW, wildIn } from "./spread.js";
import { createStops } from "./stops.js";
import { LANDING, POSTS, STEPS } from "./worlds/liss-ivory-teeth.js";

const flat = { height: () => 0, besides: () => 1e9, towns: {} }, rowOf = (x, y, z, turn = 0, wide = 1, tall = 1) => new Float32Array([x, y, z, turn, wide, tall, 1, 1, 1, 0]);
const boxed = (w, h, d, of = OF.plain, y = 0) => { const n = createNet(); n.block((a, b, c) => [(a - 0.5) * w, y + b * h, (c - 0.5) * d], [w, h, d], 0.01, () => [1, 1, 1], of); return n.done(); };
const kitOf = (nets) => { const drawn = createDrawn((name) => nets[name]); return createStops(flat, () => 0, { drawn }); };
/** Somebody who walks for so long: where he is then, and how near he came to anything hard that is drawn. */
const goes = (stops, ground, x, z, turn, { seconds = 4, sea = -1e9, fast = true, jump = false, y = null } = {}) => { let hold = null, least = 1; const walker = createWalker({ x, z, turn, solid: { clear: stops.clear, floor: stops.floor, pockets: true }, ground: stops.carries(ground), sea, air: (a, b) => (hold ? hold(a, b) : { x: a, z: b }) }), { me } = walker; if (y !== null) me.y = y; hold = stops.stays(me, ground); for (let t = 0; t < seconds; t += 1 / 60) { walker.step(1 / 60, { ahead: true, fast, jump }); if (t > 0.2 && !me.air) least = Math.min(least, ...stops.seen(me.x, me.z, me.y).map(({ far }) => far)); } return { me, least }; };

test("a wall is solid where it is drawn, a low step carries him, what is higher than a jump stays closed", () => {
  const stops = kitOf({ wall: boxed(4, 2, 0.1), step: boxed(4, 0.3, 4), table: boxed(4, 0.9, 4) }), ground = () => 0; stops.add("a", [["wall", rowOf(0, 0, 0)], ["step", rowOf(20, 0, 0, 0.3)], ["table", rowOf(40, 0, 0)]]);
  const { me } = goes(stops, ground, 0.4, 3, 0); assert.ok(me.z > 0.3, `he stands before the wall, at ${me.z}`); assert.ok(goes(stops, ground, 0.4, -3, Math.PI).me.z < -0.3);
  const up = goes(stops, ground, 20, 4, 0, { seconds: 0.8 }).me; assert.ok(Math.abs(up.y - 0.3) < 0.05, `he stands on the step, ${up.y} high`); assert.ok(goes(stops, ground, 40, 4, 0).me.z > 2.2, "he walks into the table and not onto it"); assert.ok(goes(stops, ground, 40, 4, 0, { seconds: 1.2, jump: true }).me.y > 0.8, "but he can jump onto it");
});
test("grass and light let him through, and nobody steps over a cliff or into something hollow", () => {
  const n = createNet(); n.sheet((u, v) => [(u - 0.5) * 4, v * 2, 0], 2, 2, () => [1, 1, 1], OF.leaf); const stops = kitOf({ leaf: n.done(), lid: boxed(6, 0.2, 6, OF.plain, 4) }); stops.add("a", [["leaf", rowOf(0, 0, 0)], ["lid", rowOf(30, 0, 0)]]);
  assert.ok(goes(stops, () => 0, 0, 3, 0).me.z < -3); const edge = (x, z) => (z > 0 ? 5 : 0); assert.ok(goes(stops, edge, 10, 3, 0).me.z > 0, "five metres down"); const hole = (x, z) => (z > 0 ? 2 : 0); assert.ok(goes(stops, hole, 10, 3, 0).me.z < -3, "two metres down in the open"); assert.ok(goes(stops, hole, 30, 2, 0).me.z > 0, "two metres down under something");
});

/** A place with all that stands in it, about where he arrives. */
const standing = async (id) => {
  const { default: city } = await import(`./doings/liss/${id}.js`), { say, start } = city; pieces(say.laid); const kit = { ...shapesOf(say.dyes), ...KITS[say.kit]() }, land = createLand(say), stops = createStops(land, (name) => kit[name]?.[3] || 0, { drawn: createDrawn((name) => kit[name]?.[0](1) || null) }), sea = say.sea?.at ?? -1e9, all = new Map();
  const add = (key, rows) => { const own = Object.entries(rows).filter(([name]) => kit[name]); stops.add(key, own); for (const [name, list] of own) { if (!all.has(name)) all.set(name, []); for (let n = 0; n < list.length; n += ROW) all.get(name).push(list.subarray(n, n + ROW)); } }; add("finds", foundIn(land));
  for (const [net, size] of [["mid", 64], ["tall", 128]]) { const rows = say.grows.map((one, n) => ({ ...one, id: n })).filter((one) => one.net === net); for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) add(`${net},${a},${b}`, wildIn(land, rows, Math.floor(start.x / size) + a, Math.floor(start.z / size) + b, size)); }
  const ground = (x, z, y = 1e9) => { const h = Math.max(land.height(x, z), land.tread(x, z, y)); return land.besides(x, z) <= 0 && (y > -1.2 || h > -2.5) ? Math.max(0, h) : h; }; return { all, stops, ground, sea };
};
const PLACES = ["seyara", "velisse", "oravel", "neritha", "auralis", "rose-spiral", "drowned-council", "ivory-teeth", "vaelors-heart", "twin-veils", "singing-hollow"];
for (const id of PLACES) test(`${id}: whatever stands there stops him, from whichever side he comes`, async () => {
  const { all, stops, ground, sea } = await standing(id), wrong = []; let walks = 0;
  for (const [name, rows] of all) { let had = 0; for (const [x, y, z, , wide] of rows) { if (had >= 2) break; let some = false; for (let k = 0; k < 8; k += 1) { const a = (k / 8) * Math.PI * 2 + 0.2, r = Math.min(6, 1.5 + 1.5 * wide), px = x + Math.sin(a) * r, pz = z - Math.cos(a) * r, h = ground(px, pz, y + 1); if (h < sea - 0.4 || Math.abs(h - y) > 2) continue; const to = stops.clear(px, pz, 0.32, h); if (to.tight || Math.hypot(to.x - px, to.z - pz) > 0.02 || stops.seen(px, pz, h).some(({ far }) => far < 0.3)) continue; some = true; walks += 1; const { me, least } = goes(stops, ground, px, pz, a + Math.PI, { seconds: 1.6, sea }); if (least < 0.06) wrong.push(`${name} at ${x.toFixed(1)}, ${z.toFixed(1)}: ${least.toFixed(2)} m from it, at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}`); } if (some) had += 1; } }
  // (What was put there on purpose, a wall, a boat, a table, counts most; past a leaf on a slope he brushes now and then.)
  const { default: { say: { finds } } } = await import(`./doings/liss/${id}.js`), put = new Set(finds.map(({ shape }) => shape)), built = wrong.filter((said) => put.has(said.split(" ")[0])); assert.ok(walks > 40, `${walks} walks`); assert.ok(built.length <= walks * 0.01, `${built.length} of ${walks}: ${built.join("; ")}`); assert.ok(wrong.length <= walks * 0.03, `${wrong.length} of ${walks}: ${wrong.join("; ")}`);
});
test("the ropes of the stair round the great needle go from post to post", async () => {
  const { finds } = (await import("./worlds/liss-ivory-teeth.js")).default, posts = finds.filter(({ shape }) => shape === "railpost"), ropes = finds.filter(({ shape }) => shape === "handrope"); assert.equal(posts.length, POSTS.filter(Boolean).length); assert.ok(ropes.length > 40);
  for (const { at: [x, z], y, turn, size, tall } of ropes) for (const [far, up] of [[0, 0], [HANG.long, HANG.up]]) { const a = (turn * Math.PI) / 180, px = x + Math.sin(a) * far * size, pz = z - Math.cos(a) * far * size, end = y + (HANG.heights[0] + up) * size * tall, post = posts.find((one) => Math.hypot(one.at[0] - px, one.at[1] - pz) < 0.05); assert.ok(post, `a rope ends in the air at ${px.toFixed(1)}, ${pz.toFixed(1)}`); assert.ok(end > post.y + 0.7 && end < post.y + 1.12, `it meets the post ${(end - post.y).toFixed(2)} m up`); }
});
test("the great needle is solid: nobody gets into it from its stair, nor into the rocks about the landing", async () => {
  const { all, stops, ground, sea } = await standing("ivory-teeth"), wrong = []; let walks = 0;
  const looks = (x, z, h, turn, what) => { const to = stops.clear(x, z, 0.32, h); if (to.tight || Math.hypot(to.x - x, to.z - z) > 0.3) return; walks += 1; const { me, least } = goes(stops, ground, to.x, to.z, turn, { seconds: 1.6, sea }); if (least < 0.06) wrong.push(`${what} from ${x.toFixed(1)}, ${z.toFixed(1)}: ${least.toFixed(2)} m from it, at ${[me.x, me.z, me.y].map((v) => v.toFixed(1)).join(", ")}`); };
  for (const { at: [x, z], y } of STEPS.filter((_, n) => n < 24)) for (const off of [-0.7, 0, 0.7]) looks(x, z, ground(x, z, y + 0.6), Math.atan2(-x, z) + off, "the needle");
  for (const [name, rows] of all) for (const [x, , z, , wide] of rows) { if (Math.hypot(x - LANDING[0], z - LANDING[1]) > 14 || !stops.seen(x, z, ground(x, z, 6)).some(({ one, far }) => one.name === name && far < 0.6)) continue; for (let k = 0; k < 8; k += 1) { const a = (k / 8) * Math.PI * 2, r = 1.2 + 1.2 * wide, px = x + Math.sin(a) * r, pz = z - Math.cos(a) * r, h = ground(px, pz, 6); if (h > sea - 0.4) looks(px, pz, h, a + Math.PI, name); } }
  assert.ok(walks > 60, `${walks} walks`); assert.deepEqual(wrong.filter((said) => said.startsWith("the needle")), []); /* (On a slope he brushes past a leaf now and then.) */ assert.ok(wrong.length <= walks * 0.04, `${wrong.length} of ${walks}: ${wrong.join("; ")}`);
});
test("whoever goes to a place at once, from the map, stands on firm ground there and can walk off, on every island", async () => {
  const { createFirm } = await import("./doings/firm.js"), { createPlaces } = await import("./doings/places.js"), wrong = [];
  for (const id of PLACES) {
    const { stops, ground, sea } = await standing(id), { default: city } = await import(`./doings/liss/${id}.js`), firm = createFirm({ ground: stops.carries(ground), clear: (x, z, r, y) => stops.clear(x, z, r, y), dry: sea + 0.06 });
    for (const one of createPlaces(city.doings).all) { const { x, z, y = null } = one.stands[0], h = y ?? ground(x, z), spot = firm.near(x, z, h); if (!spot) { wrong.push(`${id}, ${one.name}: no spot`); continue; } const off = Math.hypot(spot.x - x, spot.z - z); let far = 0; for (let k = 0; k < 8 && far < 3; k += 1) { const { me } = goes(stops, ground, spot.x, spot.z, (k * Math.PI) / 4, { seconds: 3, sea, y: spot.y }); far = Math.max(far, Math.hypot(me.x - spot.x, me.z - spot.z)); } if (off > 8 || far < 3 || Math.abs(spot.y - h) > 2) wrong.push(`${id}, ${one.name}: ${off.toFixed(1)} m beside it, gets ${far.toFixed(1)} m away`); }
  }
  assert.deepEqual(wrong, []);
});
