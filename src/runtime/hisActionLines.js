/*! Open Historia — the record lines his own Actions make © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A time skip's record lines speak for the world, so most records hold back what only he decides: a girlfriend or wife,
// a deal signed, his money, a power, a child, someone's job. But an Action he queued is his own word and happens
// exactly as he wrote it (HazePURPLEx, 2026-12-21), and its event was told while the record stayed as it was (BUGS.md
// B-2 and B-11 to B-15). So a line may name the Action it comes from: "| action: <its id>". One that names an Action he
// queued for this skip is filed as his Advisor's own lines are (Game/AI/hisActionFiling.js). Every other line keeps the
// limits it had. By the id alone, never by the words of an event, an Action or a line.
import { lineBody, wordLine } from "./recordLine.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fieldOf = (part) => {
  const at = String(part).indexOf(":");
  return at < 0 ? null : { key: part.slice(0, at).toLowerCase().replace(/[^a-z]/g, ""), value: part.slice(at + 1).trim() };
};
const isMark = (part) => ["action", "actionid"].includes(fieldOf(part)?.key);
// Whether an id is one of his Actions', as he was shown it ("a-12", "[a-12]").
const bareId = (said) => String(said ?? "").trim().replace(/[`*"”]+$/g, "").replace(/^[`*"“]+/g, "").replace(/^\[(.*)\]$/, "$1").trim();
export const isHisOrder = (said, orders) => { const id = bareId(said); return Boolean(id) && list(orders).includes(id); };
// The id a line names, whoever's it is; "" for none.
export const namedAction = (line) => bareId(fieldOf(lineBody(String(line ?? "")).split("|").slice(1).find(isMark) ?? "")?.value);
// His queued Actions no event so far carries out: what a later part of a long skip is still to tell (B-16, 2026-12-21).
export const actionsLeft = (actions, events = []) => {
  const done = new Set(list(events).flatMap((event) => list(event?.impacts?.actionIds)));
  return list(actions).filter((action) => action?.status === "planned" && !done.has(action.id));
};
// For a part of a long skip that is not its last: an Action dated later is a later part's to tell. i18n-ignore: the
// model's instructions, never shown.
export const laterPartRule = (until) => `One he dates on or after ${until} belongs to a later part of this round: leave it out here.`;
// The Action a line names, where it is one of his, and the line without the mark.
export const markOf = (line, orders) => {
  const [head, ...parts] = lineBody(String(line ?? "")).split("|");
  const mark = parts.find(isMark);
  if (!mark) return { id: "", line: String(line ?? "") };
  return { id: isHisOrder(fieldOf(mark).value, orders) ? bareId(fieldOf(mark).value) : "", line: [head.trimEnd(), ...parts.filter((part) => !isMark(part)).map((part) => part.trim())].join(" | ") };
};

// The tag his Advisor files each kind of line under, by the line's first word, which is the record's name.
const TAG_OF = Object.freeze({
  CIRCLE: ["circle"], DEAL: ["deal", "deals"], DECISION: ["decision", "decisions"], PRESS: ["press"], INVESTOR: ["investor", "investors"], AI: ["ai"],
  LEDGER: ["ledger", "rival", "enemy", "feud", "turf", "movement"],
  SCIENCE: ["tech", "technology", "research", "lab", "scientist", "discovery", "steal", "share", "unshare", "manifest"],
  HOUSEHOLD: ["household", "bride", "wife", "girlfriend", "lover", "pregnancy", "child", "sister", "member", "cult", "contact", "arrangement"],
  CHARACTER: ["character", "business", "item", "power", "identity", "injury", "health", "body", "study", "job", "regular", "build", "earn", "spend", "cash"],
});
const TAG_BY_WORD = new Map(Object.entries(TAG_OF).flatMap(([tag, words]) => words.map((word) => [word, tag])));
// (A word that only names the tag is not part of the line under it: "circle add" is "[CIRCLE] add".)
const TAG_WORDS = new Set(["circle", "deal", "deals", "decision", "decisions", "press", "investor", "investors", "ai", "ledger", "household", "character"]);
const HEAD = wordLine("([a-z]+)");
const TAGGED = /^[^a-z[]*\[([A-Z' ]+)\]/i;
export const asAdvisorLine = (line, given = "") => {
  if (TAGGED.test(line)) return String(line).replace(/^[^[]*/, "");
  const [, word = "", rest = ""] = String(line).match(HEAD) || [];
  const tag = given || TAG_BY_WORD.get(word.toLowerCase());
  return tag ? `[${tag}] ${TAG_WORDS.has(word.toLowerCase()) ? rest : `${word} ${rest}`}`.trim() : "";
};
const headOf = (line) => { const [, word = ""] = String(line).replace(/^[^[]*\[[^\]]*\]\s*/, "").match(HEAD) || []; return word.toLowerCase(); };
const amountIn = (value) => { const found = String(value ?? "").replace(/[^\d.+-]/g, ""); return Math.abs(Number(found)) || 0; };

// The word after "law" is what is done to it, which laws.js reads (pass, amend, repeal).
const lawOf = (line) => {
  const [head, ...parts] = lineBody(line).split("|");
  const op = head.match(wordLine("laws?"))?.[1].trim().toLowerCase();
  if (op === undefined) return null;
  const fields = Object.fromEntries(parts.map(fieldOf).filter(Boolean).map(({ key, value }) => [key, value]));
  return { op: op || "pass", country: fields.country || "", title: fields.title || fields.name || "", area: fields.area || "", summary: fields.summary || "", text: fields.text || fields.summary || "" };
};

// A skip's lines apart: `his`, those that name one of his Actions, as his Advisor would write them ({ id, date, line }),
// and `rest`, the story's own, without the mark. A venture's stays among the rest with its mark, as the ventures'
// settlement files it with the period's sums (ventures.js applyVentureOps), and so do those a skip already files in
// full (a move, a stat). `waiting`: his Actions no event carried out this skip, which stay queued for the next: their
// lines are `held`, filed nowhere, or they would count now and again then. `events`: a line is dated by the event that tells its Action. `stat`: whether a stat's name is
// his Fortune's: money he wins, is given or loses. `tag`: the one record all these lines are of (the skip's science lines).
export const splitHisLines = (lines, { orders = [], waiting = [], events = [], date = "", tag = "", isFortune = () => false } = {}) => {
  const dates = new Map(list(events).flatMap((event) => list(event?.impacts?.actionIds).map((id) => [id, event.date])));
  const his = [];
  const rest = [];
  const held = [];
  const seen = new Set();
  for (const raw of list(lines).map(String)) {
    // (Filed when the Action is carried out, once: not now and again.)
    if (markOf(raw, waiting).id) { held.push(raw); continue; }
    const { id, line } = markOf(raw, orders);
    // The same line written twice for one Action is one change.
    if (id && seen.has(`${id}|${line}`)) continue;
    if (id) seen.add(`${id}|${line}`);
    if (!id || /^[^a-z[]*(?:\[ventures?\]|ventures?\b)/i.test(line)) { rest.push(id ? raw : line); continue; }
    // A law his Action passes, amends or repeals (B-17): "law pass | country: … | title: … | area: … | summary: …".
    const law = lawOf(line);
    if (law) { his.push({ id, date: dates.get(id) || date, law }); continue; }
    const stat = line.match(wordLine("(?:\\[STATS?\\][ \\t]*)?stats?(?=\\s*\\|)"));
    const [, name = "", amount = "", why = ""] = stat ? line.split("|").map((part) => part.trim()) : [];
    if (stat && isFortune(name)) his.push({ id, date: dates.get(id) || date, fortune: amount, why });
    else if (asAdvisorLine(line, tag)) his.push({ id, date: dates.get(id) || date, line: asAdvisorLine(line, tag) });
    else rest.push(line);
  }
  return { his: withoutPaidTwice(his), rest, held };
};
// Money told twice by one Action: what it bought, sold or signed for moves his Fortune by itself, so a line that only
// moves money is left out where the same Action signs a deal, or gives a price of the same amount.
const withoutPaidTwice = (his) => his.filter((entry) => {
  if (entry.fortune === undefined && !["earn", "spend"].includes(headOf(entry.line))) return true;
  const sum = amountIn(entry.fortune ?? entry.line.split("|").map(fieldOf).find((field) => field?.key === "amount")?.value);
  return !his.some((other) => other !== entry && other.id === entry.id && other.line
    && (/^\[DEAL\]/.test(other.line) || other.line.split("|").map(fieldOf).some((field) => field && (field.key === "price" || (field.key === "amount" && !["earn", "spend"].includes(headOf(other.line)))) && amountIn(field.value) === sum)));
});

// What a skip whose player queued Actions is told of the mark, after the Actions themselves (promptContext.js
// buildHappenedOrdersBlock). "" with none. Paid for by wording taken out of the record rules beside it, so a skip sends
// the AI no more than before (hisActionLines.test.js). i18n-ignore: the model's instructions, never shown.
export const hisRecordsBlock = (actions, { ventures = false } = {}) => (list(actions).some((action) => action?.status === "planned" && action.kind !== "chat") ? [
  "[The Records of His Actions]",
  `End each record line one of his Actions makes with | action: <its id>. It is then his own word, past any limit told elsewhere: stage: girlfriend or wife; a deal's status: accepted; any number of people, a new role${ventures ? "; a venture's price, wage, staff, marketing: light, standard, heavy or national" : ""}. Only so marked: earn or spend | amount | from or on (money no price or deal covers); child add | name | mother; cult add | name | leader; power add | name | note; identity add | name; rival add | name | who; build add | name | does | size | ready: yes; venture add | name | kind | stage | audience; press officer | name | salary; press pitch | outlet; law pass, amend or repeal | country | title | area | summary; in scienceUpdates, discovery add | name | field.`,
].join("\n") : "");
