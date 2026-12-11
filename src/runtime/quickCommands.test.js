import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { commandText, normalizeQuickCommands } from "./quickCommands.js";

test("a scenario's quick commands are kept, and a person's name goes into a person button's words", () => {
  const commands = normalizeQuickCommands({
    person: [{ label: "Profile", text: "PROFILE > {name}" }, { label: "", text: "nothing" }, { label: "Trace", text: "trace > {name}" }],
    advisor: [{ label: "Menu on", text: "MENU ON" }],
  });
  assert.deepEqual(commands.person.map((command) => command.label), ["Profile", "Trace"]);
  assert.equal(commandText(commands.person[0], "Mia Stone"), "PROFILE > Mia Stone");
  assert.deepEqual(normalizeQuickCommands(null), { person: [], advisor: [] });
});

test("the panels show them, the world keeps them, and a button only fills the message box", () => {
  for (const file of ["../../server/libraryStore.js", "./web/storeConstants.js", "../multiplayer/host/projection.js"]) {
    assert.match(readFileSync(new URL(file, import.meta.url), "utf8"), /"quickCommands"/);
  }
  assert.match(readFileSync(new URL("../Game/GameUI/household.jsx", import.meta.url), "utf8"), /askAdvisor\(commandText\(command, name\)\)/);
  assert.match(readFileSync(new URL("../Game/GameUI/circle.jsx", import.meta.url), "utf8"), /askAdvisor\(commandText\(command, person\.name\)\)/);
  assert.match(readFileSync(new URL("../Game/GameUI/main.jsx", import.meta.url), "utf8"), /addEventListener\(ADVISOR_PROMPT_EVENT/);
  assert.match(readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8"), /data-oh-advisor-commands/);
});
