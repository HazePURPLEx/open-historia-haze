/*! Open Historia — what the page keeps of the scene maker © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const SRC = new URL("../../", import.meta.url), files = readdirSync(SRC, { recursive: true }).filter((name) => /\.jsx?$/.test(name) && !/\.test\.js$/.test(name));

test("a stylesheet that is fetched later is asked for at the top of a file: the page keeps whoever asks, with all that is in reach there", () => {
  const asks = files.flatMap((name) => readFileSync(new URL(name.replaceAll("\\", "/"), SRC), "utf8").split("\n").filter((line) => /\bimport\(\s*["'][^"']+\.css["']/.test(line)).map((line) => ({ name, line })));
  assert.ok(asks.length > 0);
  for (const { name, line } of asks) assert.match(line, /^(export )?const \w+ = \(\) => /, name);
});
