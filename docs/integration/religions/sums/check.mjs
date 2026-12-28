import { provinceTable } from "../../../../src/runtime/regions/provinces.js";
import { table, KEYS } from "./table.mjs";
const t = table(), ppl = {}; for (const p of provinceTable()) ppl[p.from] = (ppl[p.from] || 0) + p.people;
console.log("missing", Object.keys(ppl).filter((c) => !t[c]), "extra", Object.keys(t).filter((c) => !ppl[c]));
console.log("low sums", Object.entries(t).filter(([, o]) => o.sum < 93 || o.sum > 101).map(([c, o]) => c + " " + o.sum.toFixed(1)).join(", "));
const tot = {}; let all = 0; for (const [c, n] of Object.entries(ppl)) if (t[c]) { all += n; for (const [k, v] of Object.entries(t[c].shares)) tot[k] = (tot[k] || 0) + (n * v) / 100; }
console.log(all / 1e9, Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${KEYS[k]} ${(n / 1e6).toFixed(1)}M ${((100 * n) / all).toFixed(2)}%`));
const first = {}; for (const [c, o] of Object.entries(t)) { const k = Object.entries(o.shares).sort((a, b) => b[1] - a[1])[0][0]; (first[k] ??= []).push(c); } console.log(Object.entries(first).map(([k, v]) => `${KEYS[k]}: ${v.length}${v.length < 25 ? " " + v.join(", ") : ""}`));
