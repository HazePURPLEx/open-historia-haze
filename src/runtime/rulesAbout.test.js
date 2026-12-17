import test from "node:test";
import assert from "node:assert/strict";
import { namesOf, ownRules, rulesAbout, rulesBlocks } from "./rulesAbout.js";

const RULES = [
  "2.1 The Game",
  "- Narrate in the second person.",
  "- The first JAX scene is a big scene.",
  "3.2 JAX",
  "- What it is: a quantum intelligence.",
  "- Voice: calm and dry.",
  "3.5 The Women",
  "How they work",
  "- Each must be convinced by him; JAX can help prove who he is.",
  "- Their looks never change.",
  "KATYA VORONOVA (\"Kate Vaughn\" on paper), 29",
  "- Job: private security.",
  "SOPHIE STERLING, 26",
  "- Job: an NGO.",
].join("\n");

test("the rules are split at their numbered sections, bracketed and capital-letter headings, and short subheadings", () => {
  const headings = rulesBlocks(RULES).map((block) => block.heading);
  assert.deepEqual(headings, ["2.1 The Game", "3.2 JAX", "3.5 The Women", "How they work", "KATYA VORONOVA (\"Kate Vaughn\" on paper), 29", "SOPHIE STERLING, 26"]);
});

test("about one person: their own block whole, other lines that name them, each under its section, nothing else", () => {
  const jax = rulesAbout(RULES, namesOf("JAX"));
  assert.match(jax, /^2\.1 The Game\n- The first JAX scene is a big scene\.\n3\.2 JAX\n- What it is: a quantum intelligence\.\n- Voice: calm and dry\.\n3\.5 The Women\nHow they work\n- Each must be convinced by him; JAX can help prove who he is\.$/);
  assert.doesNotMatch(jax, /second person|Their looks|NGO|private security/);
  const katya = rulesAbout(RULES, namesOf("Katya Voronova", ["Kate Vaughn"]));
  assert.match(katya, /3\.5 The Women\nKATYA VORONOVA .*\n- Job: private security\./);
  assert.doesNotMatch(katya, /SOPHIE|JAX/);
  assert.equal(rulesAbout(RULES, namesOf("Margaret Hale")), "", "nobody the rules name: nothing");
  assert.equal(rulesAbout("", ["JAX"]), "");
  // A whole word only: "Jaxon" is not JAX.
  assert.equal(rulesAbout("1.1 Notes\n- Jaxon is a barman.", ["JAX"]), "");
});

test("within its cap, a person's own block comes before lines that only mention them", () => {
  const long = `${"1.1 Notes\n" + "- JAX is mentioned here at length. ".repeat(40)}\n3.2 JAX\n- Its own rule.`;
  const kept = rulesAbout(long, ["JAX"], { most: 200 });
  assert.match(kept, /3\.2 JAX\n- Its own rule\./);
  assert.ok(kept.length <= 200);
});

// A scene with Seraphina was told her first name and her age, and nothing of who she is (HazePURPLEx, 2026-12-17).
test("a person's own entry: theirs alone, by the whole name given, with no secret of another section", () => {
  const rules = ["2.1 The GM", "- Narrate in the second person. Seraphina is worth 10.", "3.5 The Women", "Seraphina and Sophie remember him.", "How they work", "- Seraphina was his wife.", "- They age as anyone does.",
    "SERAPHINA GASKELL, the first, born 14 August 1988", "- Look: tall, with platinum hair.", "SOPHIE STERLING, the second, born 21 June 1989", "- She is closest to Seraphina.", "MIRA DRAGOVIĆ (\"Tišina\"), born 5 March 1985", "- Quiet.", "3.6 Secrets", "- Seraphina erased them all."].join("\n");
  const hers = ["Seraphina and Sophie remember him.", "- Seraphina was his wife.", "SERAPHINA GASKELL, the first, born 14 August 1988", "- Look: tall, with platinum hair."].join("\n");
  assert.equal(ownRules(rules, "Seraphina Gaskell"), hers);
  assert.equal(ownRules(rules, "Seraphina"), hers);
  assert.equal(ownRules(rules, "Sophie Turner"), "", "another Sophie is not her");
  assert.match(ownRules(rules, "Mira Dragovic"), /Quiet/);
  assert.equal(ownRules(rules, "Clemency Ashworth"), "", "nobody's entry is nothing");
});
