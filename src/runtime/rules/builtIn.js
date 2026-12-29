/*! Open Historia — the rules built into the game, and what a scenario makes of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "you can't put secret rules in my game … i want them written rules into the senario … that includes every rule" (HazePURPLEx, 2026-12-27).
// Everything the game's own code tells the AI is listed in catalog.js, collected from the code itself (scripts/rules/build.mjs; rules.test.js keeps it
// complete), and stands in the Guidance column of the Scenario Designer's Rules & AI page (GameUI/BuiltInRules.jsx). What he changes there is kept in the
// scenario, and in a game made from it, as `world.builtInRules`: a text, {"<id of a rule>":"<his words>"}, with "" for one he deleted. Whatever he leaves
// alone isn't in it, so the game's own words can still get better. With nothing changed, what is sent is the same to the byte.
//
// Over these stand the rules only the admin can change (locks.js): locked in the scenario, and global.
//
// His words take the place of the game's where every request goes out (AI/main.jsx callAI), so no way of building one can go round them. Pure.
import { ADULTS_ONLY } from "../bedroom.js";
import { alwaysBlock, cleanRules, globalRules, globalRulesIn, globalTurn, lockedRulesOf, toWriteLines } from "./locks.js";

export const RULE = Object.freeze({ id: 0, heading: 1, text: 2, fixed: 3 });

// What the scenario itself changes, without what is locked over it.
export const ownChangesOf = (world) => cleanRules(world?.builtInRules);
// What holds: the scenario's own changes, its locked rules over them, and the global rules over all.
let last = { own: null, locked: null, turn: -1, all: null };
export const changesOf = (world) => {
  const own = world?.builtInRules || "", locked = world?.lockedRules || "", turn = globalTurn();
  if (typeof own !== "string") return { ...cleanRules(own), ...lockedRulesOf(world), ...globalRules().rules };
  if (last.own !== own || last.locked !== locked || last.turn !== turn) last = { own, locked, turn, all: { ...cleanRules(own), ...lockedRulesOf(world), ...globalRules().rules } };
  return last.all;
};
// In one order always, so that the same changes are the same text.
export const changesText = (changes) => { const ids = Object.keys(changes || {}).sort(); return ids.length ? JSON.stringify(Object.fromEntries(ids.map((id) => [id, changes[id]]))) : ""; };
export const normalizeBuiltInRules = (value) => changesText(cleanRules(value));
// `text` null: back to the game's own words.
export const withRule = (world, id, text) => { const next = { ...ownChangesOf(world) }; if (text === null) delete next[id]; else next[id] = text; return changesText(next); };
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
  // (And a heading or a few words by themselves: as a line or a sentence of their own; the same words inside another sentence are not theirs.)
  const own = HEADING.test(text) || FEW.test(text);
  return { names, pattern: new RegExp(`${/^\{[^{}\n]*\}/.test(text) ? "(?<![^\\n])" : own ? "(?<=^|\\n|[-•*:.!?)] )" : ""}${source}${own && !HEADING.test(text) ? "(?=\\s|$)" : ""}${/\{[^{}\n]*\}$/.test(text) ? "(?=\\n|$)" : ""}`, "g") };
};
const HEADING = /^\[[^\]\n]*\]:?$/, FEW = /^(?:\S+ ){0,4}\S+$/;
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
  const his = changesOf(world), always = [...(rules || []).filter((rule) => rule[RULE.fixed]).map((rule) => rule[RULE.text]), ...ADULTS_ONLY.split("\n"), ...toWriteLines()];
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
// (A part made of pieces has each of them changed by itself, so that a rule that begins or ends with what is put into it is found in the middle of a line.)
const pieces = new WeakMap();
export const inPieces = (texts) => { const part = { text: texts.join("") }; pieces.set(part, texts); return part; };
const saidIn = (part, changes) => (pieces.has(part) ? pieces.get(part).map((text) => withRuleChanges(text, changes)).join("") : withRuleChanges(part.text, changes));
export const applyToTalk = (history, changes) => (!changes.length || !Array.isArray(history) ? history : history.map((turn) => (turn?.role !== "user" || !Array.isArray(turn.parts) ? turn : { ...turn, parts: turn.parts.map((part) => (typeof part?.text === "string" ? { ...part, text: saidIn(part, changes) } : part)) })));
// What a look-up says itself, beside what it found: that there is no such region, or where to look.
const answerOf = (answer, changes) => (Array.isArray(answer) ? answer.map((one) => answerOf(one, changes)) : !answer || typeof answer !== "object" || Object.getPrototypeOf(answer) !== Object.prototype ? answer : Object.fromEntries(Object.entries(answer).map(([key, one]) => [key, typeof one !== "string" ? answerOf(one, changes) : /^(error|note|hint)$/.test(key) ? withRuleChanges(one, changes) : one])));
export const applyToLookups = (lookups, changes) => (!changes.length || !Array.isArray(lookups?.tools) ? lookups : { ...lookups, tools: lookups.tools.map((tool) => wordsOf(tool, changes)), ...(typeof lookups.execute === "function" ? { execute: async (...asked) => answerOf(await lookups.execute(...asked), changes) } : {}) });

// What is added as a request leaves for a provider (how the answer has to be laid out) is his to change too: the changes of the last call are kept for it.
let atHand = [], forAgent = [];
// What the player's own Agent is told (server/agentFolder.js), under this heading: it goes to the game's server with each request for it.
export const AGENT_RULES = "When your own Agent answers";
export const agentChanges = () => forAgent;
export const asHeSays = (text) => withRuleChanges(text, atHand);
// The scenario open in the Scenario Designer, while it is: what the AI is asked for there goes by its rules, not by the last game's.
let designed = null;
export const designing = (form) => { designed = form || null; };

let catalog = null;
// The list is as long as a book, so it is only fetched where a scenario has changed something, or where he reads it.
export const loadCatalog = async () => (catalog ??= (await import("./catalog.js")).default);
// Those that are always on, as the admin has them now. (First back to how the code says them, so that a text that comes by twice has them once.)
export const alwaysChanges = () => { const always = alwaysBlock(); return [[always, ADULTS_ONLY, []], [ADULTS_ONLY, always, []]]; };
export const rulesOfWorld = async (last) => {
  await globalRulesIn();
  const world = designed || last;
  const list = Object.keys(changesOf(world)).length ? await loadCatalog() : null, changes = list ? ruleChanges(world, list.rules) : [], agents = list ? list.headings.findIndex((one) => one[1] === AGENT_RULES) : -1;
  forAgent = agents < 0 ? [] : ruleChanges(world, list.rules.filter((rule) => rule[RULE.heading] === agents)).map(([usual, his]) => [usual, his]);
  // (Last, so that nothing else is changed in them.)
  return (atHand = [...changes, ...alwaysChanges()]);
};
