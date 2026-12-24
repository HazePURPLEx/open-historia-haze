import { test } from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { gunzipSync } from "node:zlib";
import { KINDS } from "./inside.js"; import { MUSCLES } from "./muscles.js";
const head = (n) => { const b = gunzipSync(readFileSync(new URL(`../../assets/${n}.bin`, import.meta.url))); return JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))); };
test("every piece of the X-ray's files has a name and a plain line, and nothing is asked for that isn't there", () => {
  const have = new Set(head("inside").meta.parts.map((p) => p[0])), organs = Object.values(KINDS.human.organs), used = new Set(organs.flatMap((o) => o.parts)); for (const n of used) assert.ok(have.has(n), n); for (const n of have) assert.ok(used.has(n), n);
  for (const [k] of head("muscles").meta.parts) assert.ok(MUSCLES[k], k); for (const o of [...organs, ...Object.values(MUSCLES)]) { assert.ok(o.name && o.says.length < 130 && /[.?!]$/.test(o.says), o.name); assert.doesNotMatch(o.name + o.says, /\u2014/); }
});
test("nothing private is in either file", () => { for (const f of ["inside", "muscles"]) assert.doesNotMatch(JSON.stringify(head(f).meta.parts), /peni|test[ie]s|prostat|ovar|uter[iu]s|vagin|womb|genit|levator|sphinct|nipple/i); });
test("the credit goes with the files", () => { for (const f of ["inside", "muscles"]) assert.match(head(f).meta.from, /Life Science Integrated Database Center/); assert.match(readFileSync(new URL("../../CREDITS.md", import.meta.url), "utf8"), /BodyParts3D, Copyright © 2008 Life Science Integrated Database Center, licensed by CC Attribution-Share Alike 2\.1 Japan/); });
