/*! Open Historia — every picture in Space gives its graphics back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/graphicsGivenBack.test.js
// A browser keeps some sixteen pictures drawn by the graphics card, and takes the oldest one's away for the next: the map's own, so the Atlas
// lost its ground after enough visits to Space (BUGS.md B-598). Whoever makes one here gives it back when it is closed.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

test("whoever makes a renderer in Space gives its graphics back", () => {
  const makers = fs.readdirSync(HERE, { recursive: true }).map(String).filter((file) => /\.jsx?$/.test(file) && !/\.test\./.test(file))
    .map((file) => [file, fs.readFileSync(path.join(HERE, file), "utf8")]).filter(([, text]) => /new (THREE\.)?WebGLRenderer\(/.test(text));
  assert.ok(makers.some(([file]) => file.endsWith(path.join("galaxy", "view.js"))));
  assert.deepEqual(makers.filter(([, text]) => !/renderer\.forceContextLoss\(\)/.test(text)).map(([file]) => file), []);
});
