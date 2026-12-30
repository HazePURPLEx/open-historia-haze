// Run the tests: node --test src/runtime/recordLine.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { plainLine } from "./recordLine.js";

// Review (2026-12-10): "**[HOUSEHOLD]** …", "1. [CHARACTER] …", "`[HOUSEHOLD] …`" and "_[CHARACTER]_ …" filed nothing,
// "**Mia:**" in a night report was filed as a woman called "**Mia", and a quoted line kept its closing quote mark.
test("every record line is read and taken out of what he reads, however the AI set it off", async () => {
  const root = new URL("./", import.meta.url).href;
  const [h, c, ci, g, s, sc] = await Promise.all(["household", "character", "circle", "government", "schedule", "science"].map((name) => import(`${root}${name}.js`)));
  const variants = (tag, body) => [`[${tag}] ${body}`, `**[${tag}]** ${body}`, `\`[${tag}] ${body}\``, `1. [${tag}] ${body}`, `2) **[${tag}]** ${body}`, `- [${tag}] ${body}`, `[${tag.toLowerCase()}] ${body}`, `* **[${tag}]** ${body}`, `_[${tag}]_ ${body}`, `"[${tag}] ${body}"`, `• [${tag}] ${body}`];
  const cases = [
    ["HOUSEHOLD", "contact add | name: Nadia Rhee | met: the gala", (t) => h.readHouseholdLines(t).map((o) => [o.fields.name, o.fields.met]), [["Nadia Rhee", "the gala"]], h.withoutHouseholdLines],
    ["CHARACTER", "item add | name: Rolex | price: 40k", (t) => c.readCharacterLines(t).map((o) => [o.kind, o.fields.name]), [["item", "Rolex"]], c.withoutCharacterLines],
    ["CIRCLE", "update | name: Sable | deed: swore in", (t) => ci.readCircleLines(t).map((o) => [o.fields.name, o.fields.deed]), [["Sable", "swore in"]], ci.withoutCircleLines],
    ["GOVERNMENT", "update | name: The Treasury | deed: set the budget", (t) => g.readGovernmentLines(t).map((o) => [o.fields.name, o.fields.deed]), [["The Treasury", "set the budget"]], g.withoutGovernmentLines],
    ["SCHEDULE", "work add | what: labs with Musk | every: Monday", (t) => s.readScheduleLines(t).map((o) => [o.kind, o.fields.what]), [["work", "labs with Musk"]], s.withoutScheduleLines],
    ["SCIENCE", "lab add | name: Rose Lab | field: Physics", (t) => sc.readScienceLines(t).map((o) => [o.kind, o.fields.name]), [["lab", "Rose Lab"]], sc.withoutScienceLines],
  ];
  for (const [tag, body, read, expected, without] of cases) {
    for (const line of variants(tag, body)) {
      assert.deepEqual(read(line), expected, line);
      assert.equal(without(`Hello\n${line}\nBye`).replace(/\n+/g, "\n"), "Hello\nBye", line);
    }
  }
  assert.deepEqual(ci.readCircleLines("1. circle update | name: Sable | deed: swore in", { tagged: false }).map((o) => o.fields.name), ["Sable"]);
  const report = ["**[NIGHT LOG]**", "**2016-02-01 | Rosehaven**", "- **Mia:** Bride | single | not first night", "  **Acts:** vaginal 2", "1. **Ava Klein:** lover | single | first night", "   **Acts:** vaginal 1"].join("\n");
  assert.deepEqual(h.readReports(report, { date: "2016-02-01" }).filter((o) => o.kind === "night").map((o) => o.fields.name), ["Mia", "Ava Klein"]);
});

test("a skip's line is the same however it was set off, and what is no such line is left alone", () => {
  const line = "text | from: Ann Bell | says: Are you free on Friday?";
  for (const set of [`- ${line}`, `• ${line}`, `3. ${line}`, `**${line}**`, `\`${line}\``, `| ${line} |`, line.replaceAll("|", "｜"), line.replace("text", "**text**"), `[CHARACTER] ${line}`, `- **text** | from: Ann Bell | says: Are you free on Friday?`]) {
    assert.equal(plainLine(set), line, set);
  }
  for (const same of [line, "[CIRCLE] add | name: Ann Bell", "- Stronger than he looks", "body set | text: *Calm* and quiet", "item give | name: Ring | to: \"Ann\""]) assert.equal(plainLine(same), same);
});
