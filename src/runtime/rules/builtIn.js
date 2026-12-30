/*! Open Historia — the rules built into the game, and what a scenario makes of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "you can't put secret rules in my game … i want them written rules into the senario … that includes every rule" (HazePURPLEx, 2026-12-27).
// Everything the game's own code tells the AI is listed in catalog.js, collected from the code itself (scripts/rules/build.mjs; rules.test.js keeps it
// complete), and stands in the Guidance column of the Scenario Designer's Rules & AI page (GameUI/BuiltInRules.jsx). What he changes there is kept in the
// scenario, and in a game made from it, as `world.builtInRules`: a text, {"<id of a rule>":"<his words>"}, with "" for one he deleted. Whatever he leaves
// alone isn't in it, so the game's own words can still get better. With nothing changed, what is sent is the same to the byte, but for the four that are always on (alwaysOn.js).
//
// His words take the place of the game's where every request goes out (AI/main.jsx callAI), so no way of building one can go round them. Pure.
import { ADULTS_ONLY } from "../bedroom.js";
import { ALWAYS_ON, alwaysAsTold } from "./alwaysOn.js";

export const RULE = Object.freeze({ id: 0, heading: 1, text: 2, fixed: 3 });

const readChanges = (kept) => {
  let read = kept;
  if (typeof kept === "string") { try { read = JSON.parse(kept); } catch { return {}; } }
  if (!read || typeof read !== "object" || Array.isArray(read)) return {};
  return Object.fromEntries(Object.entries(read).filter(([id, text]) => /^[\w-]{1,40}$/.test(id) && (typeof text === "string" || typeof text === "number")).map(([id, text]) => [id, String(text).replace(/\r\n?/g, "\n")]));
};
// (Asked for again and again of the same world: the last text is read once.)
let last = { kept: "", changes: {} };
export const changesOf = (world) => {
  const kept = world?.builtInRules || "";
  if (typeof kept !== "string") return readChanges(kept);
  if (last.kept !== kept) last = { kept, changes: readChanges(kept) };
  return last.changes;
};
// In one order always, so that the same changes are the same text.
export const changesText = (changes) => { const ids = Object.keys(changes || {}).sort(); return ids.length ? JSON.stringify(Object.fromEntries(ids.map((id) => [id, changes[id]]))) : ""; };
export const normalizeBuiltInRules = (value) => changesText(changesOf({ builtInRules: value }));
// `text` null: back to the game's own words.
export const withRule = (world, id, text) => { const next = { ...changesOf(world) }; if (text === null) delete next[id]; else next[id] = text; return changesText(next); };
// A rule as it stands on the page, with its number in it. `number`: that of numbers.js, for a rule that has one; `his`: what he wrote, "" for one he deleted.
export const asShown = ([, , text, fixed, number], his) => {
  const usual = number ? String(number.usual) : text, own = typeof his === "string" ? his.trim() : "", changed = Boolean(own) && own !== usual;
  return number ? text.replace("{n}", changed ? own : usual) : fixed ? alwaysAsTold(text) : changed ? his : text;
};
export const isDeleted = (world, id) => changesOf(world)[id]?.trim() === "";

const HOLE = /\{([^{}\n]*)\}/g;
const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A rule as it stands in a request: whatever the game puts into it (a name, a sum) is taken along, and stands in his words under the same name.
const patternOf = (text) => {
  const names = [], parts = text.split(HOLE);
  let source = "";
  parts.forEach((part, i) => { if (i % 2) { names.push(part); source += parts[i + 1] || i === parts.length - 2 ? "([^\\n]*?)" : "()"; } else source += literal(part); });
  // (A rule that begins with what is put into it: from the start of its line, and looked for there alone. Tried from every letter of a long request, it
  // never came to an end; and of two put in side by side, the second takes all of it. One that ends in it: to the end of its line.)
  return { names, pattern: new RegExp(`${/^\{[^{}\n]*\}/.test(text) ? "(?<![^\\n])" : ""}${source}${/\{[^{}\n]*\}$/.test(text) ? "(?=\\n|$)" : ""}`, "g") };
};
const BULLET = /^[ \t]*(?:[-•*]|\d+[.)])?[ \t]*$/;
// Where the words of those that are always on stand, when a rule of his would be found inside one.
const keptIn = (text, kept) => kept.flatMap((rule) => [...text.matchAll(patternOf(rule).pattern)].map((found) => [found.index, found.index + found[0].length]));
const applyOne = (text, rule, his, kept = []) => {
  const first = rule.split(HOLE).filter((_, i) => i % 2 === 0).sort((a, b) => b.length - a.length)[0];
  if (!first || !text.includes(first)) return text;
  const { names, pattern } = patternOf(rule), words = his.trim(), always = keptIn(text, kept);
  let out = "", from = 0;
  for (const found of text.matchAll(pattern)) {
    let start = found.index, end = start + found[0].length;
    if (always.some(([a, b]) => start < b && end > a)) continue;
    const said = words.replace(HOLE, (hole, name) => { const at = names.indexOf(name); return at < 0 ? hole : found[at + 1]; });
    if (!said) {
      // Deleted, and nothing else in its line: the line goes with it.
      const line = text.lastIndexOf("\n", start - 1) + 1, close = text.indexOf("\n", end), stop = close < 0 ? text.length : close;
      if (line >= from && BULLET.test(text.slice(line, start)) && !text.slice(end, stop).trim()) { start = line; end = close < 0 ? stop : stop + 1; }
      else if (text[end] === " " && (start === 0 || /\s/.test(text[start - 1]))) end += 1;
    }
    out += text.slice(from, start) + said;
    from = end;
  }
  return out + text.slice(from);
};

// `rules`: catalog.js's. The longest first, so that a rule inside another is his own to change as well.
export const ruleChanges = (world, rules) => {
  const his = changesOf(world), always = (rules || []).filter((rule) => rule[RULE.fixed]).map((rule) => rule[RULE.text]).concat(ALWAYS_ON.split("\n").filter(Boolean));
  const inside = (text) => always.filter((one) => patternOf(text).pattern.test(one));
  return (rules || []).filter((rule) => !rule[RULE.fixed] && Object.hasOwn(his, rule[RULE.id]) && his[rule[RULE.id]].trim() !== rule[RULE.text]).map((rule) => [rule[RULE.text], his[rule[RULE.id]], inside(rule[RULE.text])]).sort((a, b) => b[0].length - a[0].length);
};
export const withRuleChanges = (text, changes) => {
  if (!changes.length || typeof text !== "string" || !text) return text;
  return changes.reduce((now, [rule, his, kept]) => applyOne(now, rule, his, kept), text);
};
// The words in the form of an answer, or of a look-up: what its fields are said to be.
const wordsOf = (value, changes) => (typeof value === "string" ? withRuleChanges(value, changes) : Array.isArray(value) ? value.map((one) => wordsOf(one, changes)) : value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype ? Object.fromEntries(Object.entries(value).map(([key, one]) => [key, key === "description" || (one && typeof one === "object") ? wordsOf(one, changes) : one])) : value);
// The whole of a request: its text, the part of it a provider may keep between calls, and the form its answer is asked in.
export const applyRules = ({ systemPrompt = "", staticPrefixEnd = null, sharedPrefixEnd = null, tool = undefined }, changes) => {
  if (!changes.length) return { systemPrompt, staticPrefixEnd, sharedPrefixEnd, tool };
  const text = String(systemPrompt ?? ""), marks = [staticPrefixEnd, sharedPrefixEnd].map((mark) => (mark != null && Number.isFinite(Number(mark)) ? Math.min(text.length, Math.max(0, Number(mark))) : null));
  const cuts = [...new Set([0, ...marks.filter((mark) => mark !== null), text.length])].sort((a, b) => a - b), moved = new Map([[0, 0]]);
  let out = "";
  for (let i = 1; i < cuts.length; i += 1) { out += withRuleChanges(text.slice(cuts[i - 1], cuts[i]), changes); moved.set(cuts[i], out.length); }
  return { systemPrompt: out, staticPrefixEnd: marks[0] === null ? staticPrefixEnd : moved.get(marks[0]), sharedPrefixEnd: marks[1] === null ? sharedPrefixEnd : moved.get(marks[1]), tool: tool ? wordsOf(tool, changes) : tool };
};

// What goes with a request beside its prompt: what the game says in the conversation (never an answer of the AI's own), and the look-ups it may ask for.
export const applyToTalk = (history, changes) => (!changes.length || !Array.isArray(history) ? history : history.map((turn) => (turn?.role !== "user" || !Array.isArray(turn.parts) ? turn : { ...turn, parts: turn.parts.map((part) => (typeof part?.text === "string" ? { ...part, text: withRuleChanges(part.text, changes) } : part)) })));
export const applyToLookups = (lookups, changes) => (!changes.length || !Array.isArray(lookups?.tools) ? lookups : { ...lookups, tools: lookups.tools.map((tool) => wordsOf(tool, changes)) });

// What is added as a request leaves for a provider (how the answer has to be laid out) is his to change too: the changes of the last call are kept for it.
let atHand = [];
export const asHeSays = (text) => withRuleChanges(text, atHand);
// The scenario open in the Scenario Designer, while it is: what the AI is asked for there goes by its rules, not by the last game's.
let designed = null;
export const designing = (form) => { designed = form || null; };

let catalog = null;
// The list is as long as a book, so it is only fetched where a scenario has changed something, or where he reads it.
export const loadCatalog = async () => (catalog ??= (await import("./catalog.js")).default);
// The four that are always on, in place of the two bedroom.js has. (First back to those two, so that a text that comes by twice has them once.)
export const ALWAYS_CHANGES = Object.freeze([[ALWAYS_ON, ADULTS_ONLY, []], [ADULTS_ONLY, ALWAYS_ON, []]]);
export const rulesOfWorld = async (last) => {
  const world = designed || last;
  const changes = Object.keys(changesOf(world)).length ? ruleChanges(world, (await loadCatalog()).rules) : [];
  // (Last, so that nothing else is changed in them.)
  return (atHand = [...changes, ...ALWAYS_CHANGES]);
};
