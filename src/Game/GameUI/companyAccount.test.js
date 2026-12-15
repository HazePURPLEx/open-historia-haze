// The company card as the game builds it, through the React Compiler (vite.config.js): its director form's fields
// are never read while the form is closed. They were, and the Wealth tab crashed ("can't access property \"other\"",
// HazePURPLEx, 2026-12-15): the compiler caches a function by the fields it reads, on every draw.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the company card, compiled as the game is, never reads the closed director form's fields", async () => {
  const { transformAsync } = await import("@babel/core");
  const source = readFileSync(new URL("./companyAccount.jsx", import.meta.url), "utf8");
  const out = await transformAsync(source, { filename: "companyAccount.jsx", babelrc: false, configFile: false, parserOpts: { plugins: ["jsx"] }, plugins: [["babel-plugin-react-compiler"]] });
  assert.match(out.code, /memo_cache_sentinel|_c\(/, "compiled by the React Compiler");
  // A cache check on one of the form's fields (`$[n] !== adding.other`) reads it whatever the form's state.
  assert.deepEqual(out.code.match(/\$\[\d+\] !== adding\.(?:who|other|role|salary)\b/g) ?? [], []);
});
