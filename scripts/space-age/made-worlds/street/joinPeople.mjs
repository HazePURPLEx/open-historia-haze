/*! Open Historia — puts the Liss in the street's flowing clothes into the city's crowd © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node joinPeople.mjs <the city's crowd.bin> <the street's people.bin> <out.bin>
// Both are files of scripts/space-age/crowd/pack.mjs with the same movements, so all of them stay one rig and are drawn together. Those of the street have 100 more to their number, and the two kinds take turns: whoever stands close to him is made as a whole model from the first few.
import fs from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";

const [city, street, out] = process.argv.slice(2), read = (file) => { const as = fs.readFileSync(file), all = as[0] === 0x1f && as[1] === 0x8b ? gunzipSync(as) : as, long = all.readUInt32LE(0); return { head: JSON.parse(all.subarray(4, 4 + long)), body: all.subarray(4 + long) }; }, a = read(city), b = read(street), parts = []; let long = 0;
for (const drawn of ["her", "him"]) { const [p, q] = [a, b].map(({ head, body }) => body.subarray(head.moves[drawn].at, head.moves[drawn].at + head.moves[drawn].many * head.moves[drawn].bones * 14)); if (!p.equals(q)) throw new Error(`${drawn}: their movements differ, bake them anew from the same`); }
const put = (body, at, size) => { while (long % 4) { parts.push(Buffer.alloc(1)); long += 1; } const from = long; parts.push(body.subarray(at, at + size)); long += size; return from; };
const moves = Object.fromEntries(Object.entries(a.head.moves).map(([name, one]) => [name, { ...one, at: put(a.body, one.at, one.many * one.bones * 14) }]));
const taken = ({ body }, one, more = {}) => ({ ...one, ...more, picture: { ...one.picture, at: put(body, one.picture.at, one.picture.long) }, levels: one.levels.map((l) => ({ ...l, at: put(body, l.at, l.many * 28), order: put(body, l.order, l.count * 2) })) });
const robed = [...b.head.looks.map((one) => taken(b, one, { nth: one.nth + 100, name: `liss-${one.nth + 100}` }))], plain = a.head.looks.filter((one) => !(one.kind === "liss" && one.nth >= 100)).map((one) => taken(a, one)), looks = [];
// Two of one kind, two of the other (she and he each time), and in the end those that are left.
while (robed.length || plain.length) looks.push(...robed.splice(0, 2), ...plain.splice(0, 2));
const head = Buffer.from(JSON.stringify({ moves, looks })), pad = (4 - (head.length % 4)) % 4, size = Buffer.alloc(4); size.writeUInt32LE(head.length + pad); fs.writeFileSync(out, gzipSync(Buffer.concat([size, head, Buffer.alloc(pad, 32), ...parts]), { level: 9 })); console.log(out, looks.length, "looks", (fs.statSync(out).size / 1e6).toFixed(1), "MB");
