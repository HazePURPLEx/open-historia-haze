/*! Open Historia — a life sim's Advisor prompt © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lifeAdvisorTemplate } from "./lifeAdvisor.js";
import { rulesForTurn } from "../../runtime/ruleSections.js";
import { bedroomBlock } from "../../runtime/bedroom.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the stock template loses the strategy game and none of its data", () => {
  const stock = JSON.parse(read("./defaultPrompts.json")).advisor;
  const life = lifeAdvisorTemplate(stock);
  const keys = (text) => new Set([...text.matchAll(/\$\{([^}]+)\}/g)].map((match) => match[1]));
  const lost = [...keys(stock)].filter((key) => !keys(life).has(key));
  assert.deepEqual(lost, ["ALL_FORCES_POSTURE", "NON_CONSOLIDATED_ROUNDS_WITH_DATES"]);
  for (const gone of [/leads their polity/, /EVERY power's forces/, /not written with you as the intended reader/, /engaged in diplomacy/, /Here is the running history/]) assert.doesNotMatch(life, gone);
  assert.ok(stock.length - life.length > 3000, String(stock.length - life.length));
  assert.equal(lifeAdvisorTemplate("A scenario's own prompt."), "A scenario's own prompt.");
});

test("a section named by the message is told apart, and the rules before it stay the same", () => {
  const rules = ["1.1 Always", "- Kept.", "3.2 JAX [WHEN NAMED: JAX]", "In short: a machine.", "- It speaks dryly.", "3.3 Start [START ONLY]", "- Begin."].join("\n");
  const standing = rulesForTurn(rules, { started: true, about: "" });
  assert.match(standing, /In short: a machine/);
  assert.doesNotMatch(standing, /speaks dryly/);
  assert.equal(rulesForTurn(rules, { started: true, about: "ask JAX", apart: true }), "3.2 JAX\nIn short: a machine.\n- It speaks dryly.");
  assert.equal(rulesForTurn(rules, { started: true, about: "lunch", apart: true }), "");
  assert.equal(rulesForTurn("No markers.", { apart: true }), "");
});

test("his body and the practices go to the scene screen, not to the chat", () => {
  const bedroom = { rules: "Everyone can say no.", scenes: "Beat by beat.", body: "Tall, with a scar.", practices: [{ name: "Dancing" }] };
  const chat = bedroomBlock(bedroom, { for: "advisor", scene: false });
  assert.match(chat, /Everyone can say no/);
  assert.match(chat, /never describe or measure it here/);
  assert.doesNotMatch(chat, /scar|Dancing|Beat by beat/);
  const screen = bedroomBlock(bedroom, { for: "advisor", scene: true, screen: true });
  for (const kept of [/scar/, /Dancing/, /Beat by beat/]) assert.match(screen, kept);
});

test("in a life sim what stays the same goes ahead of what changes", () => {
  const main = read("./main.jsx");
  assert.match(main, /\[\.\.\.standing, \.\.\.directives, identity,/);
  assert.match(main, /const stays = \(text\) => \{ if \(!lifeView\) return text;/);
});
