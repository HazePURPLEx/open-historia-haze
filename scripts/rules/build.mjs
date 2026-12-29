// "no secret rules … that includes every rule" (HazePURPLEx, 2026-12-27). Everything the game's own code tells the AI, collected from the code itself into
// src/runtime/rules/catalog.js, which the Scenario Designer's Rules & AI page lists for him to read, change and delete (GameUI/BuiltInRules.jsx).
//   node scripts/rules/build.mjs           writes the catalogue again (after any change to what the AI is told)
//   node scripts/rules/build.mjs --check   only says whether it is up to date (src/runtime/rules/rules.test.js does the same, so no new rule can stay out of it)
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as acorn from "acorn";
import jsx from "acorn-jsx";
import { ALWAYS, FILES, NOT_SENT, PROMPTS, REFUSED, SHOWN, TOLD, WHOLE } from "./table.mjs";
import { FIXED } from "./fixed.mjs";
import { ADULTS_ONLY } from "../../src/runtime/bedroom.js";
import { AGENT_RULES } from "../../src/runtime/rules/builtIn.js";
import { agentRules } from "../../server/agentFolder.js";
import { agentToolRules } from "../../server/agentMcp.js";
import { buildGuidanceDefaults } from "../../src/Game/AI/promptGuidance.js";

const here = path.dirname(fileURLToPath(import.meta.url)), src = path.join(here, "../../src");
export const CATALOG = path.join(src, "runtime/rules/catalog.js");

// What a value put into a text is called, for him to read: {name}, {money}. Two of the same name in a line are told apart by a number.
const nameOf = (node) => {
  if (!node) return "…";
  if (node.type === "Identifier") return node.name;
  if (node.type === "MemberExpression") return node.computed ? nameOf(node.object) : nameOf(node.property);
  if (node.type === "CallExpression") return nameOf(node.callee) === "join" ? "list" : nameOf(node.arguments[0]) !== "…" ? nameOf(node.arguments[0]) : nameOf(node.callee);
  if (node.type === "ChainExpression") return nameOf(node.expression);
  return "…";
};
const PARTS = (node) => {
  if (node.type === "Literal" && typeof node.value === "string") return [node.value];
  if (node.type === "TemplateLiteral") return node.quasis.flatMap((quasi, i) => (node.expressions[i] ? [quasi.value.cooked, { value: node.expressions[i] }] : [quasi.value.cooked]));
  if (node.type === "BinaryExpression" && node.operator === "+") { const a = PARTS(node.left), b = PARTS(node.right); if (a || b) return [...(a || [{ value: node.left }]), ...(b || [{ value: node.right }])]; }
  return null;
};
const NIGHT = "Where the period's story, his plans or his orders have";
// Never sent: what is thrown, logged or compared, and what a function says to the player.
const CALLS = /^(Error|TypeError|RangeError|RegExp|log\w*|warn|error|info|debug|uiString|assert\w*|fail\w*|no|refuse\w*|reject\w*|querySelector\w*)$/;
const KEYS = /^(error|reason|message|label|hint|title|summary|detail|placeholder|tooltip|empty|aria)$/i;
export const NAMES = /^(apply|file[A-Z]|validate|settle|normali[sz]e|parse|refus|find|check|why|read[A-Z]|split|refresh|rating|log|merge|reconcile|assert|retry|run[A-Z]|submit)|Reply$|_WORDS$|^(NOT_A_NAME|TITLES|CRISES|WORDS)$|Error|Refus|Feedback|Notice/;
const PARSER = acorn.Parser.extend(jsx());
// `refused`: what is thrown too, for the checks whose message the AI is sent back.
export const textsOf = (file, { refused = false } = {}) => {
  const tree = PARSER.parse(fs.readFileSync(path.join(src, file), "utf8"), { ecmaVersion: "latest", sourceType: "module" }), found = [];
  const walk = (node, at) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { for (const one of node) walk(one, at); return; }
    if (!refused && (node.type === "CallExpression" || node.type === "NewExpression") && CALLS.test(nameOf({ ...node.callee }))) return;
    if ((!refused && node.type === "ThrowStatement") || node.type === "ImportDeclaration" || node.type === "JSXElement") return;
    let key = at.key;
    if (node.type === "Property") key = String(node.key?.name ?? node.key?.value ?? "");
    const parts = ["Literal", "TemplateLiteral", "BinaryExpression"].includes(node.type) ? PARTS(node) : null;
    if (parts) {
      found.push({ parts, top: at.top, key });
      for (const part of parts) if (typeof part !== "string") walk(part.value, { ...at, key: "" });
      return;
    }
    for (const field in node) if (field !== "type" && node[field] && typeof node[field] === "object") walk(node[field], { ...at, key });
  };
  for (const statement of tree.body) {
    const made = statement.declaration || statement;
    if (made.type === "VariableDeclaration") for (const one of made.declarations) walk(one, { top: one.id.name || "", key: "" });
    else walk(made, { top: made.id?.name || "", key: "" });
  }
  return found;
};
export const notTold = (file, top) => !TOLD.has(`${file} ${top}`) && (NAMES.test(top) || NOT_SENT.has(top));
const words = (text) => (text.replace(/\{[^{}]*\}/g, " ").match(/[A-Za-z’']{2,}/g) || []).length;
// Headings and short sentences are told as well; names of fields, labels and pieces of a line aren't rules.
const isRule = (line) => words(line) >= 6 ? /[.:;,|?!—…]/.test(line) : /^\[[A-Z][^\[\]{}\n]*\]:?$/.test(line) || (words(line) >= 2 && /^(- |\d+[.)] )?[A-Z][^{}]*[a-z)"][.!?]$/.test(line));
const isMessage = (line) => words(line) >= 2 && !/^[[,;(]/.test(line) && /[.!?:}]$/.test(line);
export const linesOf = (parts, { fits = isRule } = {}) => {
  const lines = [[]];
  for (const part of parts) {
    if (typeof part !== "string") { lines.at(-1).push(part); continue; }
    part.split("\n").forEach((piece, i) => { if (i) lines.push([]); if (piece) lines.at(-1).push(piece); });
  }
  return lines.map((line) => {
    const used = new Map();
    return line.map((part) => {
      if (typeof part === "string") return part;
      const name = nameOf(part.value).replace(/^(\w{25}).*/, "$1"), count = (used.get(name) || 0) + 1;
      used.set(name, count);
      return `{${name}${count > 1 ? ` ${count}` : ""}}`;
    }).join("").trim().replace(/\$\{(\w+)\}/g, "{$1}");
  }).filter((line) => fits(line) && !/^\$\.|^\{path\}|\(\?:|\\b/.test(line));
};

export const buildCatalog = () => {
  const rules = new Map(), headings = [];
  // Always on: what holds in every scenario, however it is put (also where the owner made one of them shorter). 2: a skip's line, which is sent with the two
  // the owner writes behind it. (The block of the four itself is read from the code as the page opens: GameUI/BuiltInRules.jsx.)
  const always = [...FIXED, ...ALWAYS], block = new Set(ADULTS_ONLY.split("\n")), stays = (text) => (always.some((one) => one === text || (words(text) > 20 && one.startsWith(text))) ? (text.startsWith(NIGHT) ? { fixed: 2 } : { fixed: 1 }) : {});
  const add = (section, heading, text) => {
    if (block.has(text) || SHOWN.has(text)) return;
    if (rules.has(text)) return;
    let at = headings.findIndex((one) => one[0] === section && one[1] === heading);
    if (at < 0) at = headings.push([section, heading]) - 1;
    rules.set(text, { id: createHash("sha1").update(text).digest("hex").slice(0, 10), at, text, ...stays(text) });
  };
  for (const file of new Set(FILES.map((row) => row.file))) {
    const rows = FILES.filter((row) => row.file === file);
    for (const { parts, top, key } of textsOf(file)) {
      if ((KEYS.test(key) && !WHOLE.has(file)) || notTold(file, top)) continue;
      const row = rows.find((one) => !one.only || one.only.includes(top));
      if (row) for (const line of linesOf(parts)) add(row.section, row.heading, line);
    }
  }
  for (const { file, only, section, heading } of REFUSED) for (const { parts, top } of textsOf(file, { refused: true })) if (only.test(top)) for (const line of linesOf(parts, { fits: isMessage })) add(section, heading, line);
  for (const text of [...agentRules(), ...agentToolRules()]) add("simulationRules", AGENT_RULES, text);
  const prompts = JSON.parse(fs.readFileSync(path.join(src, "Game/AI/defaultPrompts.json"), "utf8")), passages = buildGuidanceDefaults(prompts);
  for (const { task, section, heading } of PROMPTS) {
    let text = String(prompts[task] ?? prompts.tasks[task] ?? "").replace(/\r\n?/g, "\n");
    for (const passage of Object.values(passages[task] ?? passages.tasks?.[task] ?? {})) text = text.split(String(passage).replace(/\r\n?/g, "\n")).join("\n");
    for (const line of text.split("\n").map((one) => one.trim().replace(/\$\{(\w+)\}/g, (_, name) => `{${name}}`))) if (words(line) >= 5 || ((words(line) >= 2 || /^\[[A-Z]/.test(line)) && !/^[`{]|^\W*[A-Z][\w ]*:$/.test(line))) add(section, heading, line);
  }
  return { headings, rules: [...rules.values()].map(({ id, at, text, fixed }) => (fixed ? [id, at, text, fixed] : [id, at, text])) };
};
export const catalogText = () => { const { headings, rules } = buildCatalog(); return `// Made by scripts/rules/build.mjs: change the rule where the code says it, and run that.\n// i18n-ignore: what the AI is told, word for word, and shown as it is.\nexport default {"headings":${JSON.stringify(headings)},\n"rules":[\n${rules.map((rule) => JSON.stringify(rule)).join(",\n")}\n]}\n`; };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = catalogText(), same = fs.existsSync(CATALOG) && fs.readFileSync(CATALOG, "utf8") === text;
  if (process.argv.includes("--check")) { console.log(same ? "The list of rules is up to date." : "The list of rules is out of date: run node scripts/rules/build.mjs"); process.exitCode = same ? 0 : 1; }
  else if (process.argv.includes("--names")) for (const file of process.argv.slice(3)) { const by = {}; for (const { parts, top, key } of textsOf(file)) if (!KEYS.test(key)) for (const line of linesOf(parts)) (by[top] ??= []).push(line); for (const top in by) console.log(`${NAMES.test(top) || NOT_SENT.has(top) ? "- " : ""}${top} ${by[top].length}: ${by[top][0].slice(0, 90)}`); }
  else { fs.writeFileSync(CATALOG, text); console.log(`${buildCatalog().rules.length} rules, ${Math.round(text.length / 1000)} KB${same ? ", no change" : ""}`); }
}
