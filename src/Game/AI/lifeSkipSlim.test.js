// "there is something possibly wrong with timeskips, at least token wise" (HazePURPLEx's log, 2026-12-16): a life-sim
// skip of a London life sent ~62k tokens, and each of up to four lookup rounds (Aleppo's regions, Syria's units) sent
// them again. A life-sim skip looks nothing up, and carries no country game's rules, cities abroad or answer fields.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CALM_DROPPED_FIELDS, CALM_DROPPED_IMPACTS, getGameplayToolForStatIndices, LIFE_DROPPED_FIELDS, LIFE_DROPPED_IMPACTS, withoutCountryGame, withoutPolityStats } from "./gameplaySchemas.js";

const gameplay = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
const promptContext = readFileSync(new URL("./promptContext.js", import.meta.url), "utf8");

test("a life-sim skip looks nothing up: one request", () => {
  assert.match(gameplay, /const lookupsOn = spending\.lookups && !state\.life;/);
  assert.match(gameplay, /buildTaskLookups\(segmentBundle, \{ enabled: lookupsOn \}\)/);
  assert.match(gameplay, /audience: SIMULATION_AUDIENCE, enabled: lookupsOn,/);
});

test("its answer has no country game's fields: politics and treaties always, wars and land at peace", () => {
  const tool = withoutPolityStats(getGameplayToolForStatIndices("jumpForward", [], {}));
  const impactsOf = (t) => Object.keys(t.schema.properties.events.items.properties.impacts.properties);
  const life = withoutCountryGame(tool);
  const calm = withoutCountryGame(tool, { calm: true });
  for (const key of LIFE_DROPPED_IMPACTS) assert.ok(!impactsOf(life).includes(key), key);
  for (const key of LIFE_DROPPED_FIELDS) assert.ok(!(key in life.schema.properties), key);
  for (const key of CALM_DROPPED_IMPACTS) assert.ok(impactsOf(life).includes(key) && !impactsOf(calm).includes(key), key);
  for (const key of CALM_DROPPED_FIELDS) assert.ok(key in life.schema.properties && !(key in calm.schema.properties), key);
  for (const key of ["polityChanges", "createdChats", "reports", "actionIds", "statementIds"]) assert.ok(impactsOf(calm).includes(key), key);
  for (const required of [calm.schema.required, calm.schema.properties.events.items.properties.impacts.required].filter(Array.isArray)) {
    for (const key of [...LIFE_DROPPED_IMPACTS, ...CALM_DROPPED_IMPACTS, ...LIFE_DROPPED_FIELDS, ...CALM_DROPPED_FIELDS]) assert.ok(!required.includes(key), key);
  }
  assert.ok(JSON.stringify(calm.schema).length < JSON.stringify(tool.schema).length / 2);
  assert.match(gameplay, /const lived = life \? withoutCountryGame\(withoutPolityStats\(withLifeKinds\(shown, true\)\), \{ calm, orders, elections, shared: hostingSharedGame\(\) \}\)/);
});

test("its rules: no politics machinery, diplomacy ledger, laws or state spying; at peace no units, ground or war ledger", () => {
  // (Lifted only while he has orders this round: lifeOrderLevers.test.js.)
  assert.match(gameplay, /const life = Boolean\(variables\?\.lifeMix\);[\s\S]{0,300}const orders = life && Boolean\(variables\?\.lifeOrders\);[\s\S]{0,200}const elections = life && Boolean\(normalizeString\(variables\?\.electionObligationsContext\)\);\n\s*const calm = Boolean\(variables\?\.lifeCalm\) && !orders;/);
  assert.match(gameplay, /jumpLevers\(\{ calm, life, orders, elections \}\)/);
  assert.match(gameplay, /const LIFE_LEVER_LINES = Object\.freeze\(\["\[Levers\]", "Every change to the map", "• polityChanges", "• officeChanges", "• groupOps", "• actionIds"\]\);/);
  assert.match(gameplay, /variables\?\.foldedSkip \? lifeConsequences\(FOLDED_SKIP_CONSEQUENCES, \{ life, calm \}\) : ""/);
  for (const line of ["calm ? \"\" : unitsOnTheMapBlock(", "calm ? \"\" : `[Military Feasibility]", "calm ? \"\" : TAKING_GROUND_BLOCK", "calm ? \"\" : `${WAR_LEDGER_RULES_HEADING}", "life && !orders ? \"\" : `${DIPLOMATIC_LEDGER_RULES_HEADING}", "life && !orders ? \"\" : `[Reading the Diplomatic Ledger]", "life && !orders ? \"\" : directLawRule(", "espionage && spiedOn && !life ? whoSpiesBlock("]) {
    assert.ok(gameplay.includes(line), line);
  }
  // Every line [Levers] keeps is still there to keep.
  const levers = gameplay.slice(gameplay.indexOf("const JUMP_LEVERS = ["), gameplay.indexOf("].join(\"\\n\");", gameplay.indexOf("const JUMP_LEVERS = [")));
  for (const start of ["\"[Levers]\"", "\"Every change to the map", "\"• polityChanges", "\"• groupOps", "\"• actionIds"]) assert.ok(levers.includes(start), start);
  assert.match(gameplay, /if \(!variables\?\.lifeCalm\) blocks\.push\(`\[Occupied and Contested Regions\]/);
  assert.match(gameplay, /const peace = variables\?\.lifeCalm \? "" : buildPeaceBlock\(/);
});

test("its cities: only those its countries hold", () => {
  // An unresolved home must stop the skip. An empty scope must never fall back to all cities.
  assert.match(promptContext, /lifeAt = requireLifeCountryScope\(lifeCountries\(bundle\.world,/);
  assert.match(promptContext, /const within = Array\.isArray\(lifeAt\) \? new Set\(lifeAt\.map/);
  assert.match(promptContext, /buildCityCatalogText\(bundle\.world, \{ place, within \}\)/);
  assert.match(promptContext, /const kept = \(placed\) => !within \|\| \(Boolean\(placed\?\.owner\) && within\.has\(String\(placed\.owner\)\.toLowerCase\(\)\)\);/);
});
