/*! Open Historia — made worlds in the game: what lies on the ground round him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a description's `grows` puts down, a square of its flat land at a time, worked out beside the picture (heights.js `things`, asked for through squares.js) and drawn with the shapes of kit.js, each as often as
// it lies there. It stands in for walk/outdoors.js and is used as that is: `meshes`, `from`, `near`, `ahead`, `seen`, `hole`, `clear`, `leaves`, `before`, `dispose`.
import { DataTexture, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, Quaternion, Vector3 } from "three";
import { changed } from "../../open/changed.js";
import { FAR, SKY } from "../../walk/air.js";
import { shapesOf } from "../kit.js";
import { sharedOf, thingLook, thingShade } from "../look.js";
import { ROW } from "../spread.js";
import { squareName } from "./squares.js";
import { madeGrain, madeLeaves, madeSkins } from "./surfaces.js";

// The nets of squares: how wide one is, and how far out they are asked for, in metres, as made/scene.js has them.
const NETS = { low: [32, 62], mid: [64, 200], tall: [128, 1000] }, FINE = [1, 0.5, 0.22], KEEP = 500, STOPS = 90;
// What is as high as this over the ground stops him, in metres.
const HIGH = 0.45;
// (The game makes a picture of the light by itself, in its last steps; and what air there is he looks through is the game's, as for all else there.)
const LAST = "outgoingLight=wetted(outgoingLight,vAt);outgoingLight=shown(hazed(outgoingLight,vAt));";
// (Where one shape of a stone takes the place of a coarser one both are drawn in dots. A stone he stands and looks at would stay dotted, so that is kept to the last twentieth of the way.)
const FADES = 0.95, DOTTED = [["smoothstep(r0_*.80,r0_,d_)", `smoothstep(r0_*${FADES},r0_,d_)`], ["(reach.y<0.?.55:.80)", `(reach.y<0.?.55:${FADES})`]];
const SEEN = `${SKY.replace("toSun,", "").replace("uniform float seconds;", "")}${FAR}`;
const lit = (material, air) => { const own = material.onBeforeCompile, key = material.customProgramCacheKey(); material.onBeforeCompile = (s, renderer) => { own.call(material, s, renderer); s.fragmentShader = changed(s.fragmentShader, [[LAST, air ? "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);" : ""], ...(air ? [["void main() {", `${SEEN}\nvoid main() {`]] : [])]); if (air) for (const [name, one] of Object.entries(air)) s.uniforms[name] ||= one; s.vertexShader = changed(s.vertexShader, DOTTED); }; material.customProgramCacheKey = () => `${key}-game${air ? "-air" : ""}`; return material; };

/** `all`: what the picture of a place shares; `heights`: heights.js madeOver; `radius`: half across the world; `crew`: squares.js shared().things. */
export const createThings = ({ all: game, heights, radius, crew }) => {
  const { made: say, charts } = heights, leaf = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), all = { ...sharedOf(say, madeGrain()), skins: madeSkins(), leaves: { value: say.dyes?.grass || say.dyes?.leaf || say.dyes?.weed ? madeLeaves() : leaf }, art: { value: leaf }, lamps: { value: 0 }, toSun: game.toSun, seconds: game.seconds }, eye = all.eye.value, held = [leaf], shade = thingShade(all), looks = new Map(), rows = {}, meshes = []; leaf.needsUpdate = true; held.push(shade);
  const lookFor = (from, to) => { const key = `${from},${to}`; if (!looks.has(key)) { const m = lit(thingLook(all, { value: { x: from, y: to, isVector2: true } }), say.whole ? game : null); looks.set(key, m); held.push(m); } return looks.get(key); };
  const grow = (it, room) => { const list = new Float32Array(room * ROW); if (it.list) list.set(it.list.subarray(0, it.many * ROW)); it.list = list; it.room = room; it.buffer = new InstancedInterleavedBuffer(list, ROW); it.buffer.setUsage(35048); it.shape.setAttribute("dyeAt", new InterleavedBufferAttribute(it.buffer, 4, 0)); it.shape.setAttribute("sizes", new InterleavedBufferAttribute(it.buffer, 2, 4)); it.shape.setAttribute("dyes", new InterleavedBufferAttribute(it.buffer, 4, 6)); };
  { const kinds = shapesOf(say.dyes), names = new Set(say.grows.flatMap((one) => (one.kinds ? Array.from({ length: one.kinds }, (_, n) => one.shape + n) : [one.shape])));
    for (const name of names) { const [make, far, casts, block] = kinds[name]; rows[name] = { block, nets: far.map((to, n) => { if (!to) return null; const own = make(FINE[n]), shape = new InstancedBufferGeometry(); for (const [key, one] of Object.entries(own.attributes)) shape.setAttribute(key, one); shape.setIndex(own.index); const mesh = new Mesh(shape, lookFor(n ? far[n - 1] : 0, to)); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.receiveShadow = true; mesh.castShadow = casts && n < 2; mesh.customDepthMaterial = shade; mesh.renderOrder = 6; mesh.count = 0; shape.instanceCount = 0; const it = { mesh, shape, from: n ? far[n - 1] * FADES : 0, to, room: 0, many: 0, list: null, buffer: null }; grow(it, 64); held.push(shape); meshes.push(mesh); return it; }).filter(Boolean) }; } }

  let site = null, turn = new Quaternion(), hole = null, keepOff = () => 1e9, squares = new Map(), near = [], last = null, filled = null, count = 0, stops = [], missing = 0; const nets = [...new Set(say.grows.map((one) => one.net))], up = new Vector3(), v = new Vector3(), w = new Vector3();
  // One square as it lies from the place everything is counted from now.
  const set = (it) => {
    const { middle, east, rows: lists } = it.made; v.set(...middle).applyQuaternion(turn); v.y -= radius + site.high; w.set(...east).applyQuaternion(turn); const { x, y, z } = v, spin = Math.atan2(w.z, w.x), m = w.set(0, 0, 0); it.at = { x, y, z }; it.lists = [];
    for (const [name, from] of Object.entries(lists)) { if (!from.length) continue; const to = new Float32Array(from.length); let n = 0; for (let o = 0; o < from.length; o += ROW) { m.set(from[o], from[o + 1], from[o + 2]).applyQuaternion(turn); const px = x + m.x, pz = z + m.z; if (keepOff(px, pz) < 4 + from[o + 4]) continue; to[n] = px; to[n + 1] = y + m.y; to[n + 2] = pz; to[n + 3] = from[o + 3] + spin; for (let k = 4; k < ROW; k += 1) to[n + k] = from[o + k]; n += ROW; } it.lists.push([name, to.subarray(0, n)]); }
  };
  const take = () => { let some = false; for (let one; (one = crew.take());) { const it = squares.get(one.name); if (!it) continue; it.made = one.things; it.lists = null; some = true; } return some; };
  // Which squares are wanted round x, z: in the chart he is in, and in those beside it where their edge is near.
  const around = (x, z) => {
    count += 1; near = []; const want = []; for (const net of nets) {
      const [size, far] = NETS[net], seen = new Set(); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { up.set(x + a * far, radius, z + b * far).applyQuaternion(site.turn).normalize(); const at = charts.at(up.x, up.y, up.z); for (let n = 0; n < at.many; n += 1) seen.add(at.id[n]); }
      up.set(x, radius, z).applyQuaternion(site.turn).normalize(); for (const id of seen) {
        const { m, east, south, x: ax, z: az } = charts.chart(id), l = up.x * m[0] + up.y * m[1] + up.z * m[2], X = ax + ((up.x * east[0] + up.y * east[1] + up.z * east[2]) / l) * radius, Z = az + ((up.x * south[0] + up.y * south[1] + up.z * south[2]) / l) * radius;
        for (let i = Math.floor((X - far) / size); i <= Math.floor((X + far) / size); i += 1) for (let j = Math.floor((Z - far) / size); j <= Math.floor((Z + far) / size); j += 1) { const off = Math.hypot((i + 0.5) * size - X, (j + 0.5) * size - Z); if (off > far + size * 0.7) continue; const name = squareName(net, id, i, j, size); let it = squares.get(name); if (!it) { it = { name, size, net, made: null, lists: null, at: null, used: count }; squares.set(name, it); } it.used = count; it.off = off; near.push(it); if (!it.made) want.push([name, off / 60 + (net === "tall" ? 0 : 1)]); }
      }
    }
    want.sort((a, b) => a[1] - b[1]); missing = want.length; crew.ask(want.map(([name]) => name)); if (squares.size > KEEP + near.length) for (const it of [...squares.values()].sort((a, b) => a.used - b.used).slice(0, squares.size - near.length - KEEP / 2)) if (it.used < count) squares.delete(it.name);
  };
  const cleared = (x, z, wide) => hole && Math.hypot(x - hole.x, z - hole.z) < hole.r + wide;
  const fill = () => {
    for (const { nets: its } of Object.values(rows)) for (const one of its) one.many = 0; stops = [];
    for (const it of near) {
      if (!it.made) continue; if (!it.lists) set(it); const { x, y, z } = it.at, r = it.size * 0.75, flat = Math.hypot(x - eye.x, z - eye.z), least = Math.hypot(Math.max(0, flat - r), Math.max(0, eye.y - y - it.made.high - 8)), most = Math.hypot(flat + r, Math.abs(eye.y - y) + 60);
      for (const [name, list] of it.lists) for (const net of rows[name].nets) {
        if (least > net.to || most < net.from) continue; while (net.room < net.many + list.length / ROW) grow(net, net.room * 2); const a = Math.max(0, net.from - 3) ** 2, b = (net.to + 3) ** 2, to = net.list; let o = net.many * ROW;
        for (let n = 0; n < list.length; n += ROW) { const dx = list[n] - eye.x, dy = list[n + 1] - eye.y, dz = list[n + 2] - eye.z, off = dx * dx + dy * dy + dz * dz; if (off < a || off > b || cleared(list[n], list[n + 2], list[n + 4])) continue; for (let k = 0; k < ROW; k += 1) to[o + k] = list[n + k]; o += ROW; } net.many = o / ROW;
      }
      if (it.net !== "low" && last && Math.hypot(x - last.x, z - last.z) < STOPS + r) for (const [name, list] of it.lists) { const { block } = rows[name]; if (block) for (let n = 0; n < list.length; n += ROW) if (list[n + 5] * 0.7 > HIGH && !cleared(list[n], list[n + 2], list[n + 4]) && Math.hypot(list[n] - last.x, list[n + 2] - last.z) < STOPS) stops.push({ x: list[n], z: list[n + 2], r: list[n + 4] * block }); }
    }
    for (const { nets: its } of Object.values(rows)) for (const one of its) { one.mesh.count = one.shape.instanceCount = one.many; if (one.many) { one.buffer.clearUpdateRanges(); one.buffer.addUpdateRange(0, one.many * ROW); one.buffer.needsUpdate = true; } }
    filled = { x: eye.x, y: eye.y, z: eye.z };
  };
  const against = (x, z, r) => { let hit = null, deep = 1e-9; for (const one of stops) { const by = one.r + r - Math.hypot(x - one.x, z - one.z); if (by > deep) { deep = by; hit = one; } } return hit && { one: hit, deep }; };
  return {
    meshes, /** How many squares round him haven't come yet. */ get missing() { return missing; },
    /** He is counted from another place now. */
    from({ site: to, keepOff: off }) { site = to; turn.copy(to.turn).invert(); keepOff = off; for (const it of squares.values()) it.lists = null; stops = []; last = filled = null; },
    seen() {}, ahead() {}, leaves: () => false,
    hole(where) { if (where === hole || (where && hole && Math.hypot(where.x - hole.x, where.z - hole.z) < 0.01 && where.r === hole.r)) return; hole = where; filled = null; },
    near(x, z) { if (!site) return false; const some = take(); if (some || !last || Math.hypot(x - last.x, z - last.z) > 8) { last = { x, z }; around(x, z); filled = null; return true; } return false; },
    /** Before each picture: what is seen from where he looks on. */
    before(renderer, scene, camera) { eye.copy(camera.position); if (!site || !last || !meshes[0]) return; if (filled && Math.hypot(filled.x - eye.x, filled.y - eye.y, filled.z - eye.z) < 1.5) return; fill(); for (const { mesh } of Object.values(rows).flatMap((one) => one.nets)) mesh.visible = mesh.count > 0; renderer.shadowMap.needsUpdate = true; },
    clear(x, z, r) { let to = { x, z }; for (let n = 0; n < 6; n += 1) { const hit = against(to.x, to.z, r); if (!hit) break; const { one } = hit, dx = to.x - one.x, dz = to.z - one.z, off = Math.hypot(dx, dz), least = one.r + r; to = off > 1e-6 ? { x: one.x + (dx / off) * least, z: one.z + (dz / off) * least } : { x: one.x + least, z: one.z }; } return to; },
    /** Whether somebody at x, z stands so deep in a rock that he couldn't walk out of it: it came where he already was. */
    inside: (x, z, r) => (against(x, z, r)?.deep || 0) > 0.05,
    dispose() { for (const one of held) one.dispose(); squares.clear(); },
  };
};
