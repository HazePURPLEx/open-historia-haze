// A life's skip in fewer words, with nothing it does taken away: the page of what an Action may do (lifeOrderWords.js), the
// opening for one person, and the answer's fields a life has no use for.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { POLITICAL_ACTOR_GENERATED_ARG_GUIDANCE, validatePoliticalActorOperationShape } from "../../runtime/politicalActorOps.js";
import { LONG_LINES, saidShort } from "./lifeOrderWords.js";
import { lightLifePrompt } from "./lifeSkipText.js";
import { getGameplayToolForStatIndices, LIFE_DROPPED_POLITICS, withoutCountryGame } from "./gameplaySchemas.js";
import { boardIsEmpty } from "./projectsDirective.js";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const sources = [read("./gameplay.js"), read("../../runtime/politicalActorOps.js")].join("\n").replaceAll("\\\"", "\"");
const forms = [POLITICAL_ACTOR_GENERATED_ARG_GUIDANCE].flat().join("\n");

test("every line said shorter is still a line the skip has", () => {
  for (const start of LONG_LINES) assert.ok(sources.includes(start) || forms.includes(start), start);
});

test("a line that is not known is sent as it stands", () => {
  for (const line of ["", "• somethingNew: a rule of its own.", "- a-new-operation argsJson={}", "• strikes: told another way."]) assert.equal(saidShort(line), line);
});

test("every weapon is still named", () => {
  const long = "• strikes: one line each: side~weapon~from~target~count~shot down. side: who fires. weapon: cruise missile | drone swarm (small drones, many at once, over and over) | a new thing (what it is) | shield dome (long words). from: where it is launched (city: X). target: the place. Example: Spain~cruise missile~~city: Rome~3~";
  const short = saidShort(long);
  assert.match(short, /weapon: cruise missile \| drone swarm \(many small ones\) \| a new thing \(what it is\) \| shield dome \(no attack:/);
  assert.match(short, /Example: Spain~cruise missile~~city: Rome~3~$/);
});

test("every form's example still passes the engine's own check", () => {
  const short = LONG_LINES.filter((start) => start.startsWith("- ")).map((start) => saidShort(start));
  assert.ok(short.length >= 8);
  for (const form of short) {
    const [, op, args] = form.match(/^- (\S+) argsJson=(\{.*?\})(?: - |$)/) ?? [];
    assert.ok(op, form);
    const checked = validatePoliticalActorOperationShape({ op, polityKey: "Spain", ...JSON.parse(args) });
    assert.ok(!checked, `${op}: ${checked}`);
  }
});

const PROMPT = [
  "[PRIORITY]", "First.", "",
  "We are making an A.I.-powered turn-based strategy game, told as a living timeline. The player runs one polity; YOU simulate the rest of the world.", "",
  "[What a Polity Is]", "Polities are the entities that act in the world.", "",
  "[Units and Structures]", "Units.", "",
  "[City Coordinates]", "The map's cities.", "- London (capital): 51.52, -0.12", "",
  "[The Story So Far]", "Nothing yet.",
].join("\n");

test("one person's life opens as one person's, and lists no coordinates", () => {
  const said = lightLifePrompt(PROMPT);
  assert.match(said, /The player lives one person's life; YOU simulate everybody else/);
  assert.doesNotMatch(said, /runs one polity|turn-based strategy|51\.52|Polities are the entities/);
  assert.match(said, /\[What a Polity Is\]\nA polity is a country/);
  assert.match(said, /\[The Story So Far\]\nNothing yet\./);
  // An opening of the player's own words is his.
  assert.match(lightLifePrompt(PROMPT.replace(/We are making.*/, "My own opening.")), /My own opening\./);
});

test("the answer: one way to write to him, no state's inner politics", () => {
  const tool = getGameplayToolForStatIndices("jumpForward", [], {});
  const opsOf = (t) => t.schema.properties.events.items.properties.impacts.properties.politicalActorOps.items.properties.op.enum;
  const calm = withoutCountryGame(tool, { calm: true, orders: true });
  assert.equal(calm.schema.properties.diplomaticOutreach, undefined);
  assert.ok(calm.schema.properties.events.items.properties.impacts.properties.createdChats);
  // At war a peace is offered in it, and a shared game's letters come in it.
  assert.ok(withoutCountryGame(tool, { calm: false }).schema.properties.diplomaticOutreach);
  assert.ok(withoutCountryGame(tool, { calm: true, shared: true }).schema.properties.diplomaticOutreach);
  assert.deepEqual(opsOf(calm), opsOf(tool).filter((op) => !LIFE_DROPPED_POLITICS.includes(op)));
  for (const op of LIFE_DROPPED_POLITICS) assert.ok(opsOf(tool).includes(op), op);
});

test("an empty board is known by its words", () => {
  assert.ok(boardIsEmpty("") && boardIsEmpty(undefined) && boardIsEmpty("No projects on the board."));
  assert.ok(!boardIsEmpty("- Channel Tunnel"));
});
