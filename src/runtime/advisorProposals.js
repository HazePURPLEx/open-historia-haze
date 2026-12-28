/*! Open Historia — what the Advisor's model proposes, checked before anything changes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Validate AI-proposed actions before execution. Ensure unsupported instructions cannot silently change game state or
// produce invented records" (the owner's direction for the Advisor, 2026-12-19). The model may write record lines in
// a reply. Before they are filed (Game/AI/householdFiling.js), they are checked against what the player actually said:
//
//   asked        what the Advisor marks as only asked about ([ONLY ASKED]), and what would last (start, buy, sell, move
//                money, build, hire) where all he sent is questions: held, not filed, and kept as a proposal he can
//                confirm with "do it" (advisorCommands.js).
//   done         everything else: what he says he does is filed, whatever words it is said in. An [ORDER] line is read by
//                the game's own parser (advisorLife.js and advisorCommands.js) and done only if it is something the game
//                can do, else reported as not done.
//   repeats      the same line twice in one reply, or a line already filed for the same message, is filed once.
// Pure, and runs in bare node.
import { readCharacterLines } from "./character.js";
import { lineBody, taggedLine } from "./recordLine.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 400) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
export const PROPOSALS_MOST = 30;

// What kind of message the player sent: "order" | "discussion" | "question" | "chat". By its words, so only for the
// order executor of a game that keeps no records of him (advisorActions.js), never for what a reply files.
const HYPOTHETICAL = /\b(imagine|pretend|suppose|hypothetically|what if|would it|could i|should i|shall i|would you|could you see|thinking (?:about|of)|considering|wondering|maybe|perhaps|in theory|daydream|fantasi[sz]e|role[ -]?play)\b/i;
const IMPERATIVE = /^(?:(?:please|ok(?:ay)?|right|jax|chief|advisor|now|go ahead and|i want you to|i'd like you to|i need you to)[, ]+)*(?:buy|sell|fund|invest|transfer|move|launch|schedule|book|appoint|hire|recruit|offer|sign|delegate|assign|replace|cancel|revoke|float|put|keep|protect|coordinate|arrange|organi[sz]e|plan|let|have|continue|develop|build|upgrade|establish|start|found|set|create|form|invite|remind|reschedule|approve|make|give|pause|resume|stop|open|close|pay|send|get|find|research|study|train|register|file|add|record|log|note)\b/i;
export const classifyRequest = (text) => {
  // A message that is all one quotation, with nobody named as saying it, is his own words pasted in with their quotation
  // marks ("“I launch a satellite.”", HazePURPLEx, 2026-12-22, BUGS.md B-35).
  const said = oneLine(text, 2000).replace(/^[“"]([^“”"]+)[”"]$/, "$1").trim();
  if (!said) return "chat";
  // Quoted or bracketed text is someone else's words, not his order.
  const own = said.replace(/[“"][^”"]*[”"]/g, " ").replace(/\[[^\]]*\]/g, " ").trim();
  // A later imperative in a roleplay or a withdrawn message cannot authorise a model write.
  if (/\b(?:role[ -]?play|simulate|pretend|hypothetically|just testing|do not|don['’]t|cancel that|disregard|unless|if|example|maybe|perhaps)\b/i.test(own)) return "discussion";
  const sentences = own.split(/(?<=[.!?])\s+/).map((part) => part.trim()).filter(Boolean);
  const orders = sentences.filter((part) => IMPERATIVE.test(part) && !HYPOTHETICAL.test(part) && !/\?$/.test(part));
  if (orders.length) return "order";
  if (sentences.some((part) => HYPOTHETICAL.test(part))) return "discussion";
  if (sentences.some((part) => /\?$/.test(part) || /^(?:how|what|why|when|where|who|which|is|are|do|does|did|can|could|would|should)\b/i.test(part))) return "question";
  // Someone else's words told, with no order of his own: what they said is discussed, not done ("My friend said
  // "buy the winter coat"", the politics QA, 2026-12-20). By its quotation marks, not its words, and not by the brackets
  // of a record line he typed himself (Astra 1's retest: his own watch, held for "do it" and bought twice).
  if (said.replace(/[“"][^”"]*[”"]/g, " ").trim() !== said.trim()) return "discussion";
  return "chat";
};

// A record line that makes something lasting of his: starts, buys, sells, moves money, builds, hires, founds.
// Any case: the filing reads "[character]" as "[CHARACTER]", so the vetting must too (Astra 1's retest, 2026-12-20).
const TAG = /^[ \t>*_`"'•-]*(?:\d{1,3}[.)][ \t]+)?[ \t>*_`"'•-]*\[([A-Z][A-Z _-]{1,24})\]/i;
const LASTING_TAGS = new Set(["CHARACTER", "VENTURE", "VENTURES", "AI", "DEAL", "DEALS", "INVESTOR", "INVESTORS", "SCIENCE", "ORDER", "GOVERNMENT"]);
const LASTING_WORDS = /\b(add|buy|bought|purchase|sell|sold|launch|found|founded|start|started|transfer|pay|paid|money|fortune|invest|float|hire|hired|build|built|open|opened|create|research|business|company|property|stake|sign|signed|accept|agree)\b/i;
export const recordTagOf = (line) => (TAG.exec(String(line ?? ""))?.[1] || "").replace(/\s+/g, " ").trim().toUpperCase();
// Money and things of his that a sheet line moves, by what the line is: it need use none of the words above ("[CHARACTER]
// spend | amount: 20000 | on: Mini"). Without this, asking whether to buy a car paid for it and held the car (B-35).
const MOVES_MONEY = new Set(["spend", "earn", "cash", "regular"]);
const movesHis = (line) => readCharacterLines(line).some(({ kind, op }) => MOVES_MONEY.has(kind) || (kind === "item" && op === "remove"));
export const isLastingLine = (line) => {
  const tag = recordTagOf(line);
  if (tag === "CHARACTER" && movesHis(line)) return true;
  // These record types can change company state with just an ID and a value.
  // Never let a quality update or a refusal bypass a held proposal.
  if (["VENTURE", "VENTURES", "DEAL", "DEALS", "INVESTOR", "INVESTORS"].includes(tag)) return true;
  return Boolean(tag) && LASTING_TAGS.has(tag) && (tag === "ORDER" || LASTING_WORDS.test(String(line)));
};

// Where a line has him live from now on, by its form: "[SCHEDULE] home set | where: <place>", a property of his made the
// one he lives in ("[CHARACTER] item update | name: <it> | home: yes") or "[HOME] <country> | in: <town>". Each place it
// names, or none for any other line.
export const homeOfLine = (line) => {
  const tag = recordTagOf(line);
  const [head, ...parts] = lineBody(String(line ?? "").replace(TAG, "").replace(/^[*_`"']+/, "")).split("|").map((part) => part.trim());
  const field = (name) => parts.map((part) => part.match(/^([\p{L} ]+?)\s*:\s*(.+)$/u)).find((pair) => pair?.[1].toLowerCase() === name)?.[2].trim() || "";
  if (tag === "HOME") return [head, field("in")].filter(Boolean);
  if (tag === "SCHEDULE") return /^home(?: set)?$/i.test(head) ? [field("where") || parts[0] || ""].filter(Boolean) : [];
  if (tag === "CHARACTER") return /^item (?:add|update|set)$/i.test(head) && /^(?:yes|true)$/i.test(field("home")) ? [field("name")].filter(Boolean) : [];
  return [];
};
const wordsIn = (text) => String(text ?? "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// What he only asked about, as the Advisor marks it: the record lines after this line, or the one it stands in front of
// (household.js FILING_CHECKLIST). Whether he did a thing or only asked is the Advisor's to read. The game went by words
// before: "I buy the watch, I don't haggle" waited for his "do it" for its "don't" (HazePURPLEx, 2026-12-22, BUGS.md B-41).
export const ASKED_MARK = "[ONLY ASKED]";
const ASKED = taggedLine("ONLY ASKED");
// A record line, by its own tag: after the mark another line in square brackets ("[RECORDS]", "[JAX] Good luck.") is no
// change of anything, and is left where it is.
const RECORD = taggedLine("(?:AI|HOUSEHOLD|CHARACTER|SCIENCE|SCHEDULE|CIRCLE|VENTURES?|DEALS?|DECISIONS?|PRESS|INVESTORS?|GOVERNMENT|STORYLINES?|PUSH|COUNTRY|STAND|LAW|ARMY|NET|RELIGION|LEDGER|MIRROR|WAR|WARLORD'?S? LEDGER|SHADOW LEDGER|PARAGON'?S? LEDGER|HOME|STATS?|YOU(?=\\][^\\n]*\\|)|ORDER)");
// A message that is nothing but questions orders nothing, whatever the Advisor wrote for it: by its question marks alone.
// A word or two before one ("Hey JAX. Should I…?") is only how he starts.
const onlyQuestions = (text) => {
  const sentences = oneLine(text, 4000).split(/(?<=[.!?…][”"’')\]]*)\s+/).filter((sentence) => /[\p{L}\p{N}]/u.test(sentence));
  const asks = (sentence) => /\?[”"’')\]]*$/.test(sentence);
  return sentences.some(asks) && sentences.every((sentence) => asks(sentence) || wordsIn(sentence).length <= 2);
};

const ORDER_TAG = taggedLine("ORDER");
// The [ORDER] lines of a reply: the model's proposal in plain words, for the game's parser. [{ line, text }].
export const orderLinesIn = (reply) => String(reply ?? "").split("\n").map((line) => ({ line, text: lineBody(ORDER_TAG.exec(line)?.[1]) })).filter((row) => row.text);

// Checks a reply's lines against what he asked. { reply (what is filed), held: [lines], repeats: [lines] }.
// `filed`: lines already filed for the same message (a retried or rechecked reply), never filed again.
// The record lines of a text, in order.
export const recordLinesOf = (text) => String(text ?? "").split("\n").filter((line) => recordTagOf(line));
// One record, whatever its details: its tag, what it does and the name it does it to ("[CHARACTER] item add | name:
// Watch | price: 900" and the same with "| wearing: yes" are one watch bought). By the line's own fields, not its words.
const recordOf = (line) => {
  const name = /\|\s*name\s*:\s*([^|]+)/i.exec(String(line))?.[1];
  if (!name) return "";
  const does = oneLine(String(line).replace(TAG, "").split("|")[0]).toLowerCase();
  return `${recordTagOf(line)}\u0001${does}\u0001${oneLine(name).toLowerCase()}`;
};
// `filed`: lines already filed for this message (his own typed record lines): the reply's copy of one, or another line
// for the same record, is a repeat, never held for "do it" and never filed again (Astra 1's watch charged twice, the
// politics QA, 2026-12-20).
export const vetAdvisorReply = (reply, { asked = null, filed = [] } = {}) => {
  const asks = asked !== null && asked !== undefined && onlyQuestions(asked);
  const seen = new Set(list(filed).map((line) => oneLine(line).toLowerCase()));
  const records = new Set(list(filed).map(recordOf).filter(Boolean));
  const kept = [];
  const held = [];
  const repeats = [];
  let marked = false;
  for (const written of String(reply ?? "").split("\n")) {
    const mark = ASKED.exec(written);
    // The mark in front of a record line is for that one; on a line with none, a colon or a few words after it or not
    // ("[ONLY ASKED]: these wait"), for every record line after it.
    const line = mark ? mark[1].trim() : written;
    if (mark && !RECORD.test(line)) { marked = true; continue; }
    const waits = (marked || mark) && RECORD.test(line);
    if (!waits && !recordTagOf(line)) { kept.push(line); continue; }
    const key = oneLine(line).toLowerCase();
    if (seen.has(key) || records.has(recordOf(line))) { repeats.push(line); continue; }
    seen.add(key);
    // Held: what the Advisor says he only asked about, and what would last where all he sent is questions. Everything
    // else is his doing, and is filed: the Advisor records his actions (HazePURPLEx, 2026-12-20).
    if (waits || (asks && (homeOfLine(line).length || isLastingLine(line)))) { held.push(line); continue; }
    kept.push(line);
  }
  return { reply: kept.join("\n"), held, repeats };
};
// Whether a reply marks anything as only asked, and the reply without what it marks (for the check of what it missed).
export const marksAsked = (reply) => String(reply ?? "").split("\n").some((line) => ASKED.test(line));
export const withoutAsked = (reply) => {
  let marked = false;
  return String(reply ?? "").split("\n").filter((line) => {
    const mark = ASKED.exec(line);
    if (mark) { marked ||= !RECORD.test(mark[1].trim()); return false; }
    return !(marked && RECORD.test(line));
  }).join("\n");
};

// The proposals held for him, newest last: { id, player, date, lines, status: "held" | "confirmed" | "dropped" }.
export const proposalsOf = (world, player) => list(world?.advisorOrders?.proposals).filter((row) => row?.player === player);
export const withProposal = (world, { id, player, date, lines }) => {
  if (!list(lines).length || !id) return world;
  const others = list(world?.advisorOrders?.proposals).filter((row) => row?.id !== id);
  // A newer proposal replaces the older held ones: "do it" means the last thing discussed.
  const aged = others.map((row) => (row.player === player && row.status === "held" ? { ...row, status: "dropped" } : row));
  return { ...world, advisorOrders: { ...(world?.advisorOrders || {}), proposals: [...aged, { id, player, date, lines: list(lines).map((line) => oneLine(line)), status: "held" }].slice(-PROPOSALS_MOST) } };
};
// The held proposal "do it" confirms (the newest), once: { world, lines } or { world, lines: [] } when there is none.
export const confirmProposal = (world, player, { date = "" } = {}) => {
  const held = proposalsOf(world, player).filter((row) => row.status === "held").at(-1);
  if (!held) return { world, lines: [] };
  const proposals = list(world.advisorOrders.proposals).map((row) => (row.id === held.id ? { ...row, status: "confirmed", confirmed: date } : row));
  return { world: { ...world, advisorOrders: { ...world.advisorOrders, proposals } }, lines: held.lines, id: held.id };
};
// What he is told under the reply about what was held.
export const heldNote = (held) => (list(held).length ? `Not done yet — you were only discussing it: ${list(held).length === 1 ? "one change is" : `${list(held).length} changes are`} waiting. Say "do it" to go ahead.` : "");
export const CONFIRM = /^(?:(?:ok(?:ay)?|yes|yeah|yep|right|great|perfect|sounds good|good)[,.! ]+)*(?:do it|go ahead|do that|make it so|proceed|confirm(?: it)?|yes,? do (?:it|that)|let'?s do (?:it|that))[.! ]*$/i;
