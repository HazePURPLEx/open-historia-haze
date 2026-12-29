/*! Open Historia — the rules only the admin can change: locked in one scenario, or global © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "What i want is a global system on the rulepage, Only I can edit, NO player can edit it, only me the admin"; "when im creating senarios, i want to play
// in locked code myself" (HazePURPLEx, 2026-12-28). A rule is open, locked in one scenario, or global (every game and every scenario). Which wins: the
// global words, then the scenario's locked words, then what is changed in the scenario itself (world.builtInRules, builtIn.js).
//   world.lockedRules     {"body":"<text>","signature":"…"}: the body is {"scenario":"<its id>","rules":{"<id of a rule>":"<words>"}}, "" for one left out.
//                         While it is being drafted in the Scenario Designer it has no signature yet: the game signs it as the scenario is saved.
//   world.lockedScenario  the same id, so that locks cut out of a file are missed.
// Signing and checking are the game's own server's (server/gameRules.js); what stands here only reads them. The page asks it for the global rules once, as it
// opens (askGlobalRules). Pure but for that.
import { ADULTS_ONLY } from "../bedroom.js";
import { TASKS_WITHOUT_GENERATION } from "../generationLimits.js";

const ID = /^(?!__)[\w-]{1,40}$/;
// Words by the id of a rule, as a scenario, a lock and the global rules all keep them.
export const cleanRules = (value) => {
  let read = value;
  if (typeof value === "string") { if (!value) return {}; try { read = JSON.parse(value); } catch { return {}; } }
  if (!read || typeof read !== "object" || Array.isArray(read)) return {};
  return Object.fromEntries(Object.entries(read).filter(([id, text]) => ID.test(id) && (typeof text === "string" || typeof text === "number")).map(([id, text]) => [id, String(text).replace(/\r\n?/g, "\n")]));
};
const parsed = (text) => { try { const read = JSON.parse(text); return read && typeof read === "object" && !Array.isArray(read) ? read : null; } catch { return null; } };

const NONE = Object.freeze({});
let kept = { text: "", rules: NONE };
export const lockedRulesOf = (world) => {
  const text = typeof world?.lockedRules === "string" ? world.lockedRules : "";
  if (!text) return NONE;
  if (kept.text !== text) kept = { text, rules: Object.freeze(cleanRules(parsed(parsed(text)?.body ?? "")?.rules)) };
  return kept.rules;
};
export const lockedText = (value) => { const read = typeof value === "string" && value ? parsed(value) : null; return typeof read?.body === "string" && read.body ? value : ""; };
export const lockedId = (value) => (/^[\w-]{1,64}$/.test(String(value ?? "")) ? String(value) : "");
// The draft of a scenario's locks with one more, one other or one less (`words` null).
export const withLock = (world, id, words) => {
  const next = { ...lockedRulesOf(world) }; if (words === null) delete next[id]; else next[id] = words;
  const ids = Object.keys(next).sort(); return ids.length || world?.lockedScenario ? JSON.stringify({ body: JSON.stringify({ scenario: lockedId(world?.lockedScenario), rules: Object.fromEntries(ids.map((key) => [key, next[key]])) }) }) : "";
};

// The two that are always on. They can be put in other words, for every game at once, and never left out: the name in front stays, and so do the game's
// own checks of ages and of his family.
export const ALWAYS_ON = Object.freeze([{ id: "adults", name: "Adults only." }, { id: "family", name: "No family." }]);
const usualAlways = ADULTS_ONLY.split("\n").slice(1).map((line) => line.replace(/^\d+\.\s*/, ""));
export const alwaysUsual = (id) => usualAlways[ALWAYS_ON.findIndex((one) => one.id === id)] ?? "";
// Two more that are the admin's to write, on the Global rules page and nowhere else ("i will add them myselfs just create the system for me to do it",
// HazePURPLEx, 2026-12-28 17:48). Until one is written, `until` holds in its place, in the words of the Windows client 0.0.23: empty never means allowed.
// Once it is written, the name and the admin's words stand there instead, as with the two above. `until` stands word for word in the list
// of built-in rules, under Fate scenes (catalog.js).
export const TO_WRITE = Object.freeze([
  { id: "people", name: "No real people.", until: "Never a real person, under their own name or another." },
  { id: "no", name: "A no is kept to.", until: "A no is kept to. Either of them can say no or stop at any time, and no power, drink, drug or order overrides it." },
]);
const reworded = ({ id, name }, now) => (now.always[id]?.trim() ? `${name} ${now.always[id].trim()}` : "");
export const toWriteLines = (now = globalRules()) => TO_WRITE.map((one) => reworded(one, now) || one.until);
export const alwaysBlock = (now = globalRules()) => {
  const lines = ADULTS_ONLY.split("\n").map((line, i) => { const one = ALWAYS_ON[i - 1], his = one && reworded(one, now); return his ? `${i}. ${his}` : line; });
  return [...lines, ...toWriteLines(now).map((line, i) => `${lines.length + i}. ${line}`)].join("\n");
};
// For a time skip, whose line for a night together (skipNights.js) is sent without the block above.
export const withToWrite = (text, now = globalRules()) => (text ? `${text} ${toWriteLines(now).join(" ")}` : text);

// The global rules as this computer has them: { number, date, rules, added: [{ id, words }], always: { adults, family, people, no } }.
export const readGlobalRules = (body) => {
  const read = typeof body === "string" ? parsed(body) : body, always = cleanRules(read?.always);
  return Object.freeze({
    number: Math.max(0, Math.floor(Number(read?.number)) || 0), date: String(read?.date ?? "").slice(0, 10), rules: Object.freeze(cleanRules(read?.rules)),
    added: Object.freeze((Array.isArray(read?.added) ? read.added : []).flatMap((one) => (ID.test(String(one?.id ?? "")) && String(one?.words ?? "").trim() ? [{ id: String(one.id), words: String(one.words).replace(/\r\n?/g, "\n").trim() }] : []))),
    always: Object.freeze(Object.fromEntries([...ALWAYS_ON, ...TO_WRITE].flatMap(({ id }) => (always[id]?.trim() ? [[id, always[id].trim()]] : [])))),
  });
};
const EMPTY = readGlobalRules({});
let globals = EMPTY, turn = 0;
const listeners = new Set();
export const globalRules = () => globals;
// Goes up with every change of them, for what is worked out once and kept.
export const globalTurn = () => turn;
export const onGlobalRules = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const takeGlobalRules = (body) => { globals = body ? readGlobalRules(body) : EMPTY; turn += 1; for (const listener of listeners) listener(); };
let asked = null;
export const askGlobalRules = (ask) => (asked ??= Promise.resolve().then(ask).then((body) => takeGlobalRules(body), () => {}));
export const globalRulesIn = () => asked ?? Promise.resolve();

// Who holds a rule: "global", "scenario", or nobody.
export const lockOf = (world, id) => (Object.hasOwn(globals.rules, id) ? "global" : Object.hasOwn(lockedRulesOf(world), id) ? "scenario" : "");

// A global rule the admin wrote goes in front of the prompt, as what can't be generated does (generationLimits.js), for the same tasks and for the scene maker's Describe
// somebody. With none written, nothing is sent.
export const GLOBAL_HEADING = "[GLOBAL RULES: they hold in every game]";
export const globalBlock = (now = globals) => (now.added.length ? `${GLOBAL_HEADING}\n${now.added.map((one) => `- ${one.words}`).join("\n")}` : "");
export const withGlobalRules = ({ systemPrompt = "", taskKey = "", staticPrefixEnd = null } = {}) => {
  const text = String(systemPrompt ?? ""), key = String(taskKey ?? "").trim(), block = key && (key === "makerPerson" || !TASKS_WITHOUT_GENERATION.has(key)) && !text.includes(GLOBAL_HEADING) ? globalBlock() : "";
  if (!block) return { systemPrompt: text, staticPrefixEnd };
  const lead = `${block}\n\n`, end = Number(staticPrefixEnd);
  return { systemPrompt: lead + text, staticPrefixEnd: staticPrefixEnd != null && Number.isFinite(end) ? end + lead.length : staticPrefixEnd };
};
