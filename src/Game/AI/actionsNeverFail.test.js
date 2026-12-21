// His Actions happen exactly as written, and no rule the skip is sent says otherwise (B-10, 21 December 2026).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import defaultPrompts from "./defaultPrompts.json" with { type: "json" };
import { buildActionOutcomeAssociationPlan } from "./actionOutcomeAssociations.js";
import { MILITARY_FEASIBILITY } from "./militaryFeasibility.js";
import { buildHappenedOrdersBlock } from "./promptContext.js";
import { DIFFICULTY_LEVELS, difficultyDirective, difficultyPriorityBlock } from "../../runtime/difficulty.js";
import { hisDoingBlock } from "../../runtime/hisOwnDoing.js";

test("the skip's own rules say an order happens as written, never that it may fail", () => {
  for (const task of ["jumpForward", "autoJumpForward"]) {
    const text = defaultPrompts.tasks[task];
    assert.match(text, /Every order is the player's author instruction, not an attempt: it happens this period exactly as written/, task);
    assert.doesNotMatch(text, /Every order is an ATTEMPT|partial success|An order that cannot be carried out/, task);
    // What he left open is still the world's, and a war he did not decide still takes its time.
    assert.match(text, /What an order leaves open, the world decides/, task);
    assert.match(text, /Unless the order says how it ends, pace a campaign by the forces/, task);
  }
});

test("reach, the era's science and the difficulty hold everything but his queued Actions", () => {
  assert.match(MILITARY_FEASIBILITY, /The player's queued orders are not tested, only what they leave open/);
  assert.doesNotMatch(MILITARY_FEASIBILITY, /NOT executed as given/);
  for (const { id, priority, description, directives } of DIFFICULTY_LEVELS) {
    assert.match(difficultyPriorityBlock(id), /only the record or a queued Action does/, id);
    assert.match(difficultyDirective(id), /queued Actions are not uncertain: each happens exactly as written/, id);
    for (const text of [priority, description, directives.simulation]) assert.doesNotMatch(text, /\b(Your|Their|Sound|Most|each) orders?\b/i, id);
  }
});

test("the Actions block outranks an older scenario that still calls an order an attempt", () => {
  const block = buildHappenedOrdersBlock([{ id: "a-1", kind: "action", status: "planned", title: "Gym", text: "I open a gym" }]);
  assert.match(block, /not attempts for you to judge, whatever a rule above says of orders/);
  assert.match(hisDoingBlock({ orders: 1, plans: [], routines: [] }), /His orders under \[This Round\], each as he wrote it\./);
  assert.doesNotMatch(readFileSync(new URL("./gameplay.js", import.meta.url), "utf8"), /an order that fails or is put off moves none/);
});

test("an event in which his order fails does not answer it: it stays queued", () => {
  const { prompt } = buildActionOutcomeAssociationPlan({ actions: [{ id: "a-1", kind: "action", status: "planned", title: "Gym", text: "I open a gym" }], events: [{ id: "e-1", title: "A gym opens", description: "It opens.", impacts: {} }] });
  assert.match(prompt, /only when the event actually carries out that exact order as it was written/);
  assert.match(prompt, /An event in which it fails, is refused or is put off does not\./);
});
