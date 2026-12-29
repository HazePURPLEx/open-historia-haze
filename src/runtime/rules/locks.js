/*! Open Historia — the rules only the admin can change: locked in one scenario, or global © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A rule is open, locked in one scenario, or global (every game and every scenario). Which wins: the global words, then the scenario's locked
// words, then what is changed in the scenario itself (world.builtInRules, builtIn.js).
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

// The four rules that always hold for anything romantic or sexual.
//   name    what the AI is told: alone while the place is empty, with the admin's words behind it once there are any
//   page    what stands over the box on the page, where that isn't the name
//   usual   the owner's own sentence, told while the place is empty (the first two are in bedroom.js)
//   check   the game checks this one itself too, whatever the words say
const [HEADING, ADULTS, FAMILY] = ADULTS_ONLY.split("\n").map((line) => line.replace(/^\d\. /, ""));
export const ALWAYS = Object.freeze([
  { id: "adults", name: "Adults only.", usual: ADULTS, check: true },
  { id: "family", name: "No family.", usual: FAMILY, check: true },
  { id: "people", name: "No real people.", page: "This effects all characters", usual: "No real people. This effects all characters" },
  { id: "no", name: "A no is kept to." },
]);
// What the AI is told for each. None of the four is ever left out.
export const alwaysTold = (now = globalRules()) => ALWAYS.map(({ id, name, usual }) => (now.always[id] ? `${name} ${now.always[id]}` : usual ?? name));
export const alwaysBlock = (now = globalRules()) => [HEADING, ...alwaysTold(now).map((words, i) => `${i + 1}. ${words}`)].join("\n");
// One of the four as the list of built-in rules has it ("3. …"), in the words the AI is told now.
export const alwaysAsTold = (text, now = globalRules()) => alwaysBlock(now).split("\n")[/^([1-4])\. /.exec(text)?.[1]] ?? text;
// A time skip's line for a night together (skipNights.js) has the first two in it already, so the other two are put under it.
export const withLastTwo = (text, now = globalRules()) => (text ? [text, ...alwaysTold(now).slice(2)].join("\n") : text);

// The global rules as this computer has them: { number, date, rules, added: [{ id, words }], always: { adults, family, people, no } }.
export const readGlobalRules = (body) => {
  const read = typeof body === "string" ? parsed(body) : body, always = cleanRules(read?.always);
  return Object.freeze({
    number: Math.max(0, Math.floor(Number(read?.number)) || 0), date: String(read?.date ?? "").slice(0, 10), rules: Object.freeze(cleanRules(read?.rules)),
    added: Object.freeze((Array.isArray(read?.added) ? read.added : []).flatMap((one) => (ID.test(String(one?.id ?? "")) && String(one?.words ?? "").trim() ? [{ id: String(one.id), words: String(one.words).replace(/\r\n?/g, "\n").trim() }] : []))),
    always: Object.freeze(Object.fromEntries(ALWAYS.flatMap(({ id }) => (always[id]?.trim() ? [[id, always[id].trim()]] : [])))),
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
