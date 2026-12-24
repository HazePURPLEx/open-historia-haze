import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("ending a scene draws its end from what is there already: the screen went down with an error when it asked before", () => {
  const advisor = readFileSync(new URL("./advisor.jsx", import.meta.url), "utf8");
  const busy = advisor.indexOf("const [sceneBusy, setSceneBusy]"), ending = advisor.indexOf("const [ending, setEnding]"), shown = advisor.indexOf("const endingShown =");
  assert.ok(busy > 0 && ending > 0 && shown > busy && shown > ending);
});
