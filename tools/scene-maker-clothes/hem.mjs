// Lets down the lower edge of a garment that is made already, in its file: node hem.mjs her.bra 1.10 .013 .045
// (its file's name; the height over which its edge is meant; by how many metres; over how much of the cloth above the edge that is spread). Once only: each run lets it down again.
import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { gunzipSync, gzipSync } from "node:zlib";
const [name, over, by, far] = process.argv.slice(2), file = fileURLToPath(new URL(`../../public/scene-maker/assets/people/${name}.bin`, import.meta.url)), b = gunzipSync(fs.readFileSync(file)), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), e = head.arrays.find((a) => a.n === "pos"), rows = e.shape[0], count = rows * 3, at = 4 + n + e.o;
const un = (v) => (v >>> 1) ^ -(v & 1), column = (c) => { const out = []; for (let i = 0, v = 0, p = c * rows; i < rows; i++, p++) out.push(v += un(b[at + p] | (b[at + p + count] << 8))); return out; };
const y = column(1).map((v) => v * e.s), low = Math.min(...y.filter((v) => v > +over)), soft = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
for (let i = 0, was = 0, p = rows; i < rows; i++, p++) { const to = y[i] > +over ? y[i] - by * (1 - soft((y[i] - low) / far)) : y[i], v = Math.round(to / e.s), d = v - was, z = (d << 1) ^ (d >> 31); if (z > 65535) throw new Error("a step too long for the file"); was = v; b[at + p] = z & 255; b[at + p + count] = z >> 8; }
fs.writeFileSync(file, gzipSync(b, { level: 9 })); console.log(name, "from", low.toFixed(4), "to", (low - by).toFixed(4));
