// HazePURPLEx's Fate: London game 4 (2026-12-16): "I appointed a CEO but it does not seem to work until I asked my
// advisor" (the skip that hired Natalie Massenet filed nothing; the Advisor then filed her at £0: "her own salary"), and
// "she keeps messaging me about stuff, shouldn't the CEO handle the issues?".
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { characterSheetText, characterUpdatesRule, delegateLine, delegatesOf, DELEGATION_RULE, emptyCharacter } from "./character.js";

const sheet = (salary) => ({ ...emptyCharacter(), businesses: [{ name: "Z Corpo Ltd", account: true, directors: [{ name: "him", role: "Owner", salary: 100000 }, { name: "Natalie Massenet", role: "Chief Executive", salary, rating: 5 }] }] });

test("the skip files whoever he hires to run part of a company, with the pay agreed, and nobody he did not", () => {
  const rule = characterUpdatesRule("Zandar");
  assert.match(rule, /Someone he himself hires, promotes or appoints this period to run part of one of his companies, by his own order or plan \(never one the story brings in on its own[\s\S]*business update \| name: <the company> \| director: <who> \| role: <CEO, CMO, CFO, CTO, COO, or Director> \| salary: <a year: the pay agreed; where the story named no figure, what such a hire was paid then; 0 only for one who works unpaid>/);
});

test("a paid role director runs her part, and the story is told so; an unpaid one is not yet", () => {
  assert.deepEqual(delegatesOf(sheet(0)), []);
  assert.deepEqual(delegatesOf(sheet(1500000)), [{ name: "Natalie Massenet", role: "Chief Executive", company: "Z Corpo Ltd" }]);
  const text = characterSheetText(sheet(1500000));
  assert.match(text, /Run for him: Natalie Massenet, Chief Executive of Z Corpo Ltd\. A director he pays to run part of one of his companies[\s\S]*His companies' staff take its problems to whoever runs that part of it, not to him\. Where the terms agreed with her say what she must bring him, those terms stand/);
  assert.ok(!characterSheetText(sheet(0)).includes("Run for him"));
  assert.match(delegateLine(sheet(1500000), "Natalie Massenet"), /^Natalie Massenet is Chief Executive of Z Corpo Ltd\. /);
  assert.equal(delegateLine(sheet(1500000), "Tomasz Wierzbicki"), "");
  assert.match(DELEGATION_RULE, /only for what its owner must decide/);
});

test("whoever texts him is told who runs his companies", () => {
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /const runs = author \? delegateLine\(world\.character, author, him\) : "";/);
  assert.match(gameplay, /plansWithBlock\(world, author, normalizeString\(bundle\.game\?\.gameDate\), \{ leader: him \}\), runs \|\| delegated\]/);
});
