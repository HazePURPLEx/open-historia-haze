/*! Open Historia — a crowd: a people's light doubles in one file © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/crowd/pack.mjs <folder of bake.mjs> <file.bin> <kind> [names of found bodies]
// The file: how long the head is, the head (JSON), then rows of numbers. src/Game/Space/made/crowd/pack.js reads it.
import fs from "node:fs";
import path from "node:path";

const [, , dir, out, kind, ...found] = process.argv, read = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")), parts = []; let long = 0;
const put = (a) => { while (long % 4) { parts.push(Buffer.from([0])); long += 1; } const from = long, b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); parts.push(b); long += b.length; return from; }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** A corner: where (three numbers, a 8,192nd of a metre), how much it goes with the head, which way it faces, where in the picture (none: 65535), its colour, and the four bones that carry it: 28 bytes. */
const shapeOf = (level, heads, scale) => {
  const many = level.reduce((n, s) => n + s.at.length / 3, 0), b = new DataView(new ArrayBuffer(many * 28)), order = []; let o = 0;
  for (const s of level) {
    const from = o; for (const n of s.order) order.push(n + from);
    for (let n = 0; n < s.at.length / 3; n += 1, o += 1) {
      const t = o * 28; let head = 0, most = 0; for (let k = 0; k < 4; k += 1) { if (heads[s.si[n * 4 + k]]) head += heads[s.si[n * 4 + k]] * s.sw[n * 4 + k]; if (s.sw[n * 4 + k] > s.sw[n * 4 + most]) most = k; }
      for (let k = 0; k < 3; k += 1) { b.setInt16(t + k * 2, clamp(Math.round(s.at[n * 3 + k] * scale * 8192), -32768, 32767), true); b.setInt8(t + 8 + k, clamp(Math.round(s.nor[n * 3 + k] * 127), -127, 127)); b.setUint8(t + 16 + k, clamp(Math.round(255 * Math.sqrt(clamp(s.rgb[n * 3 + k], 0, 1))), 0, 255)); } b.setInt16(t + 6, Math.round(clamp(head, 0, 1) * 32767), true); b.setUint8(t + 19, 255);
      const on = s.uv[n * 2] >= 0; for (let k = 0; k < 2; k += 1) b.setUint16(t + 12 + k * 2, on ? clamp(Math.round(s.uv[n * 2 + k] * 65534), 0, 65534) : 65535, true);
      const w = [0, 1, 2, 3].map((k) => Math.round(s.sw[n * 4 + k] * 255)); w[most] += 255 - w.reduce((a, c) => a + c, 0); const by = [0, 1, 2, 3].sort((p, q) => w[q] - w[p]); by.forEach((k, i) => { b.setUint8(t + 20 + i, s.si[n * 4 + k]); b.setUint8(t + 24 + i, clamp(w[k], 0, 255)); });
    }
  }
  const ix = Uint16Array.from(order); if (many > 65535) throw new Error("too many corners"); return { many, at: put(new Uint8Array(b.buffer)), count: ix.length, order: put(ix) };
};
/** What the bones do: a turn (four numbers) and a way (three, a 4,096th of a metre). */
const clipsOf = (clips, bones, scale) => { const rows = [], said = {}; for (const [key, clip] of Object.entries(clips)) { const { rows: own, ...more } = clip; said[key] = { ...more, ...(more.stride ? { stride: more.stride * scale, speed: more.speed * scale } : {}), from: rows.length, many: own.length - 1 }; rows.push(...own); } const a = new Int16Array(rows.length * bones * 7); rows.forEach((row, n) => row.forEach((v, k) => { a[n * bones * 7 + k] = clamp(Math.round(v * (k % 7 < 4 ? 32767 : 4096 * scale)), -32768, 32767); })); return { bones, many: rows.length, at: put(a), clips: said }; };
const picture = (url) => { const b = Buffer.from(url.split(",")[1], "base64"); return { at: put(new Uint8Array(b)), long: b.length }; };
const headsOf = (names, share) => names.map((n) => share[n] || 0);

const moves = {}, looks = [], stand = {};
for (const drawn of ["her", "him"]) { const m = read(`${kind}-moves-${drawn}.json`); stand[drawn] = m; moves[drawn] = { ...clipsOf(m.clips, m.bones.length, 1), neck: m.neck, chest: m.bones.indexOf("spine01"), hands: [m.bones.indexOf("wrist.L"), m.bones.indexOf("wrist.R")], wrist: m.wrist }; }
const own = fs.readdirSync(dir).map((f) => new RegExp(`^${kind}-(\\d+)\\.json$`).exec(f)).filter(Boolean).map((m) => Number(m[1])).sort((a, b) => a - b);
for (const n of own) { const one = read(`${kind}-${n}.json`), m = stand[one.drawn], scale = m.stand / one.stand, heads = headsOf(m.bones, { neck02: 0.35, neck03: 0.7, head: 1 }); looks.push({ name: `${kind}-${n}`, kind, nth: n, drawn: one.drawn, tall: 1 / scale, top: one.top, moves: one.drawn, picture: picture(one.picture), levels: one.levels.map((l) => shapeOf(l, heads, scale)) }); }
for (const name of found) { const one = read(`found-${name}.json`); moves[name] = { ...clipsOf(one.clips, one.bones.length, 1), neck: one.neck, chest: one.bones.indexOf("chest"), hands: one.clips.rifle && one.wrists ? [one.bones.indexOf("handL"), one.bones.indexOf("handR")] : null, wrists: one.wrists }; looks.push({ name, kind: "found", drawn: "", tall: 1, top: one.top, moves: name, picture: picture(one.picture), levels: one.levels.map((l) => shapeOf(l, headsOf(one.bones, { neck: 0.4, head: 1 }), 1)) }); }
const head = Buffer.from(JSON.stringify({ moves, looks })), pad = (4 - (head.length % 4)) % 4, size = Buffer.alloc(4); size.writeUInt32LE(head.length + pad); fs.writeFileSync(out, Buffer.concat([size, head, Buffer.alloc(pad, 32), ...parts])); console.log(out, looks.length, "looks", (fs.statSync(out).size / 1e6).toFixed(1), "MB", looks.map((l) => l.levels.map((s) => s.count / 3).join("/")).at(-1));
