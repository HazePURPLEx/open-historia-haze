/*! Open Historia — tests for the opened files of shops and homes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { openFile } from "./squeezed.js";

const folder = new URL("../../../../../public/space-age/made/inside/liss/", import.meta.url), names = fs.readdirSync(folder).filter((name) => name.endsWith(".bin")), read = (name) => { const file = fs.readFileSync(new URL(name, folder)); return file.buffer.slice(file.byteOffset, file.byteOffset + file.length); };
test("every shop, hall and home opens, squeezed or not, and each face finds its points", async () => {
  assert.ok(names.length > 5); let squeezed = 0;
  for (const name of names) { const { head, body, from } = await openFile(read(name)); squeezed += head.squeezed || 0; for (const [part, [at, many, second, count]] of Object.entries(head.parts)) { assert.ok(many && count % 3 === 0, `${name} ${part}`); const faces = new Uint32Array(body, from + second, count), points = new Int16Array(body, from + at, many * 16); let most = 0, far = 0; for (const n of faces) most = Math.max(most, n); for (let n = 0; n < many; n += 1) far = Math.max(far, Math.abs(points[n * 16 + 1])); assert.ok(most < many, `${name} ${part}`); assert.ok(far > 0 && far < 32767, `${name} ${part}`); } }
  assert.ok(squeezed >= 3);
});
