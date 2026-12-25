// node simp.mjs in.bin out.bin  — fewer triangles, keeping hems, seams and folds. in: [u32 nv, u32 ni, u32 nattr, u32 targets, targets...][pos f32][attr f32][lock u8 padded][idx u32]
import fs from "node:fs"; import { MeshoptSimplifier as S } from "../../node_modules/three/examples/jsm/libs/meshopt_simplifier.module.js"; await S.ready;
const b = fs.readFileSync(process.argv[2]), u = new Uint32Array(b.buffer, b.byteOffset, 4), [nv, ni, na, nt] = u; let o = 16;
const cp = (T, n) => { const a = new T(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n * T.BYTES_PER_ELEMENT)); o += n * T.BYTES_PER_ELEMENT; o += (4 - o % 4) % 4; return a; };
const tg = cp(Uint32Array, nt), W = cp(Float32Array, na), pos = cp(Float32Array, nv * 3), at = cp(Float32Array, nv * na), lock = cp(Uint8Array, nv), idx = cp(Uint32Array, ni); const out = [];
let cur = idx;
for (const t of tg) { const [r, e] = S.simplifyWithAttributes(cur, pos, 3, at, na, Array.from(W), lock, t, 1, ["Permissive"].slice(1)); console.log("wanted", t / 3, "got", r.length / 3, "off by", (e * S.getScale(pos, 3) * 1000).toFixed(2), "mm"); out.push(r); }
fs.writeFileSync(process.argv[3], Buffer.concat([Buffer.from(new Uint32Array(out.map((r) => r.length)).buffer), ...out.map((r) => Buffer.from(new Uint32Array(r).buffer))]));
