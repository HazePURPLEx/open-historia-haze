/*! Open Historia — the boats of the Liss: makes the small file of those who sit in them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-boats/riders.mjs     out of public/space-age/made/crowd-liss.bin (their light doubles, scripts/space-age/crowd) six of them, sitting, and at the wheel: public/space-age/made/boat-riders.bin.
// So a place where nobody lives yet needn't fetch a whole people for the one who drives. Again after crowd-liss.bin is made anew.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const WHO = [0, 3, 10, 7, 20, 15], KEEP = ["sits", "sitsTalk", "eases"], root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.."), made = path.join(root, "public/space-age/made"), from = fs.readFileSync(path.join(made, "crowd-liss.bin")), long = from.readUInt32LE(0), head = JSON.parse(from.subarray(4, 4 + long)), body = from.subarray(4 + long), parts = [], clamp = (v) => Math.max(-32768, Math.min(32767, Math.round(v))); let at = 0;
const put = (bytes) => { const here = at, pad = (4 - (bytes.length % 4)) % 4; parts.push(bytes, Buffer.alloc(pad)); at += bytes.length + pad; return here; };
const tmp = fs.mkdtempSync("/tmp/riders-"), { server, url } = await serve(tmp, "../liss-boats/riders.js"), browser = await browse(), page = await watched(browser, url), moves = {};
for (const drawn of ["her", "him"]) {
  const got = await page.evaluate((one) => window.steers(one), { drawn, nth: drawn === "her" ? 0 : 1 }), one = head.moves[drawn], wide = one.bones * 14, clips = {}, rows = []; if (got.bones.length !== one.bones) throw new Error("Another row of bones than in the crowd's file"); let many = 0;
  for (const name of KEEP) { const clip = one.clips[name]; clips[name] = { ...clip, from: many }; rows.push(body.subarray(one.at + clip.from * wide, one.at + (clip.from + clip.many + 1) * wide)); many += clip.many + 1; }
  clips.steers = { from: many, many: got.rows.length - 1 }; for (const row of got.rows) { const a = new Int16Array(row.length); row.forEach((v, k) => { a[k] = clamp(v * (k % 7 < 4 ? 32767 : 4096)); }); rows.push(Buffer.from(a.buffer)); many += 1; }
  moves[drawn] = { ...one, clips, many, at: put(Buffer.concat(rows)) };
}
const looks = WHO.map((n) => { const one = head.looks[n]; return { ...one, picture: { ...one.picture, at: put(body.subarray(one.picture.at, one.picture.at + one.picture.long)) }, levels: one.levels.map((level) => ({ ...level, at: put(body.subarray(level.at, level.at + level.many * 28)), order: put(body.subarray(level.order, level.order + level.count * 2)) })) }; });
const said = Buffer.from(JSON.stringify({ moves, looks })), pad = (4 - (said.length % 4)) % 4, size = Buffer.alloc(4); size.writeUInt32LE(said.length + pad); const out = path.join(made, "boat-riders.bin"); fs.writeFileSync(out, Buffer.concat([size, said, Buffer.alloc(pad, 32), ...parts])); console.log(out, `${(fs.statSync(out).size / 1e6).toFixed(1)} MB`); await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
