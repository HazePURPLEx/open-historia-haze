/*! Open Historia — the Warlord's Ledger: filing it, paying the turf, telling the AI © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Warlord keeps a ledger as the Architect keeps the Shadow Ledger (runtime/affairs.js): the Blood Roll of his
// enemies and the turf he holds ("Do 1 and 2 … just call it warlords ledger", HazePURPLEx, 2026-12-12). The records
// are on his sheet (runtime/warlordsLedgerRecords.js); here:
//   - the Advisor's lines, "[LEDGER] rival add | name: … | status: …" and "[LEDGER] turf update | …" (fileLedgerReply);
//   - what each piece of turf pays him over a period, in cash, into his wallet or the identity's that runs it (turfPaymentsFor),
//     paid by the game at a time skip as wages are, while it is held or contested, never once it is lost;
//   - a time skip's lines, which only move a feud or a piece of turf already on the ledger (fileLedgerSkipLines);
//   - what the Advisor and the time skip are told of it (warlordsLedgerBlock).
//
// Pure, and runs in bare node.

import { normalizeCharacter, parseAmount } from "./character.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { areaNamed } from "./turf/areas.js";
import { periodOf, statusOf, withStage } from "./warlordsLedgerRecords.js";

const oneLine = (value, most = 300) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const cents = (value) => Math.round(value * 100) / 100;
const DAYS_PER = { week: 7, month: 365 / 12, year: 365 };
const PAYING = new Set(["held", "contested"]);

// --- Lines ------------------------------------------------------------------------------------

const TAGGED = taggedLine("(?:LEDGER|WARLORD'?S? LEDGER|WAR)");
const KIND_OF = { rival: "rival", rivals: "rival", enemy: "rival", enemies: "rival", feud: "rival", foe: "rival", turf: "turf", territory: "turf", holding: "turf" };
const OP_OF = { add: "add", new: "add", update: "update", set: "update", change: "update", edit: "update", remove: "remove", delete: "remove", drop: "remove" };
const KEY_OF = {
  name: "name", who: "who", role: "who", is: "who", wronged: "wronged", did: "wronged", "what they did": "wronged", crime: "wronged", offence: "wronged", offense: "wronged",
  status: "status", stage: "status", stands: "status", why: "why", reason: "why", because: "why", taken: "taken", took: "taken", "has taken": "taken",
  allies: "allies", ally: "allies", "backed by": "allies", "stands with": "allies", with: "allies", voice: "voice",
  kind: "kind", type: "kind", what: "kind", where: "where", place: "where", location: "where",
  "run by": "runBy", runby: "runBy", runs: "runBy", "runs it": "runBy", "held by": "runBy", by: "runBy",
  pays: "pays", income: "pays", earns: "pays", brings: "pays", per: "per", every: "per", each: "per",
  "contested by": "contestedBy", contestedby: "contestedBy", contested: "contestedBy", rival: "contestedBy", notes: "notes", note: "notes",
};

// A line's kind, op and fields, or null: "rival update | name: Ray Doyle | status: at war | why: he torched the club".
const readLine = (body) => {
  const [head, ...parts] = lineBody(body).split("|");
  const words = oneLine(head, 60).toLowerCase().split(/\s+/);
  const kind = KIND_OF[words[0]] || KIND_OF[words[1]];
  if (!kind) return null;
  const op = OP_OF[words[KIND_OF[words[0]] ? 1 : 0]] || "update";
  const fields = {};
  for (const part of parts) {
    const at = part.indexOf(":");
    if (at < 0) continue;
    const key = KEY_OF[part.slice(0, at).trim().toLowerCase()];
    if (key) fields[key] = part.slice(at + 1).trim();
  }
  return fields.name ? { kind, op, fields } : null;
};

const COLLECTION = { rival: "rivals", turf: "turf" };
const KEYS = { rival: ["who", "wronged", "taken", "allies", "voice", "notes"], turf: ["kind", "where", "runBy", "contestedBy", "notes"] };
// A time skip moves only how one stands, and what was taken or who contests it.
const SKIP_KEYS = { rival: ["taken", "allies", "notes"], turf: ["contestedBy", "notes"] };
const PAY_PERIOD = /\s*(?:(?:\/|\b(?:a|an|per|each|every))\s*(week|month|year|annum|yr|wk)\b|\b(weekly|monthly|yearly|annually))\.?\s*$/i;
const LABEL = { rival: "Blood Roll", turf: "Turf" };

// The ledger lines applied to the sheet: { character, changed, notes }. `skip`: from a time skip, which only moves a
// record already on the ledger (its status, why, and what was taken or who contests it), never adds one or pays.
const applyLedgerLines = (character, entries, { date = "", skip = false } = {}) => {
  let c = normalizeCharacter(character);
  const notes = [];
  for (const { kind, op, fields } of entries) {
    const collection = COLLECTION[kind];
    const records = c[collection];
    const found = records.find((record) => same(record.name, fields.name));
    if (op === "remove") {
      if (skip || !found) continue;
      c = normalizeCharacter({ ...c, [collection]: records.filter((record) => record !== found) });
      notes.push(`${LABEL[kind]}: ${found.name} removed`);
      continue;
    }
    // (A skip adds nothing but a whole area of a city he took: turf/areas.js.)
    const area = kind === "turf" ? areaNamed(fields.name) : null;
    if (skip && !found && !(area && statusOf(kind, fields.status) === "held")) continue;
    const given = area && !found ? { area: area.id, kind: "streets", where: area.city.name, pays: area.pays, per: "month" } : {};
    for (const key of skip ? SKIP_KEYS[kind] : KEYS[kind]) if (fields[key] !== undefined) given[key] = fields[key];
    if (kind === "turf" && !skip && fields.pays !== undefined) {
      // "4000 a month" says the period with the amount.
      const period = String(fields.pays).match(PAY_PERIOD);
      const amount = parseAmount(String(fields.pays).replace(PAY_PERIOD, ""));
      if (Number.isFinite(amount) && amount >= 0) given.pays = amount;
      if (period && fields.per === undefined) given.per = periodOf(period[1] || period[2]);
    }
    if (kind === "turf" && !skip && fields.per !== undefined && periodOf(fields.per)) given.per = periodOf(fields.per);
    const status = fields.status !== undefined ? statusOf(kind, fields.status) : "";
    if (!found) {
      const record = normalizeCharacter({ [collection]: [{ name: fields.name, ...given, status: status || undefined }] })[collection][0];
      if (!record) continue;
      const fresh = { ...record, id: "", stages: [{ date: isGameDate(date) ? date : "", status: record.status, why: oneLine(fields.why, 200) }] };
      c = normalizeCharacter({ ...c, [collection]: [...records, fresh] });
      notes.push(`${LABEL[kind]}: + ${record.name} (${record.status})`);
      continue;
    }
    let next = { ...found, ...given };
    if (status) next = withStage(kind, next, status, { date, why: fields.why });
    if (JSON.stringify(next) === JSON.stringify(found)) continue;
    c = normalizeCharacter({ ...c, [collection]: records.map((record) => (record === found ? next : record)) });
    notes.push(`${LABEL[kind]}: ${found.name}${next.status !== found.status ? ` ${found.status} → ${next.status}` : " updated"}`);
  }
  return { character: c, changed: notes.length > 0, notes };
};

// The Advisor's "[LEDGER] …" lines in `reply` filed on his sheet, and the reply without them:
// { world, changed, notes, reply }.
export const fileLedgerReply = (world, reply, { date = "" } = {}) => {
  const kept = [];
  const entries = [];
  for (const line of String(reply ?? "").split("\n")) {
    const match = line.match(TAGGED);
    const entry = match ? readLine(match[1]) : null;
    if (entry) entries.push(entry);
    else kept.push(line);
  }
  if (!entries.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const done = applyLedgerLines(world?.character, entries, { date });
  return { world: done.changed ? { ...world, character: done.character } : world, changed: done.changed, notes: done.notes, reply: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
};

// A time skip's characterUpdates lines ("rival update | …", "turf update | …") that move a record already on the
// ledger: { world, notes }.
const SKIP_LINE = wordLine("(?:\\[LEDGER\\]\\s*)?(?:rival|enemy|feud|turf)");
export const fileLedgerSkipLines = (world, lines, { date = "" } = {}) => {
  const entries = (Array.isArray(lines) ? lines : []).map(String)
    .filter((line) => SKIP_LINE.test(line))
    .map((line) => readLine(line.replace(/^[^a-z[]*/i, "").replace(/^\[LEDGER\]\s*/i, "")))
    .filter(Boolean);
  if (!entries.length || !world?.character) return { world, notes: [] };
  const done = applyLedgerLines(world.character, entries, { date, skip: true });
  return { world: done.changed ? { ...world, character: done.character } : world, notes: done.notes };
};

// --- Turf pays ----------------------------------------------------------------------------------

// Whether `name` is one of his identities: the money then goes into its account.
const identityNamed = (c, name) => c.identities.find((identity) => same(identity.name, name)) || null;

// What each piece of turf held or contested pays him from `from` to `to`, by the day: [{ name, amount, days, to }]
// (`to`: the identity that runs it, or "" for his own wallet), paid in cash. Lost turf pays nothing.
export const turfPaymentsFor = (character, from, to) => {
  if (!isGameDate(from) || !isGameDate(to)) return [];
  const days = Math.max(0, diffGameDays(from, to) ?? 0);
  if (!days) return [];
  const c = normalizeCharacter(character);
  return c.turf.filter((piece) => PAYING.has(piece.status) && piece.pays > 0)
    // (A piece that became his in the period pays from that day.)
    .map((piece) => { const { stages } = piece, at = stages.length - 1, fresh = at >= 0 && stages[at].status === "held" && (at === 0 || stages[at - 1].status === "lost") && isGameDate(stages[at].date); return { piece, days: fresh ? Math.min(days, Math.max(0, diffGameDays(stages[at].date, to) ?? days)) : days }; })
    .map(({ piece, days }) => ({ name: piece.name, amount: cents((piece.pays * days) / DAYS_PER[piece.per]), days, to: identityNamed(c, piece.runBy)?.name || "" }))
    .filter((entry) => entry.amount > 0);
};

// What the turf held or contested brings in a month.
export const turfMonthly = (character) => cents(normalizeCharacter(character).turf
  .filter((piece) => PAYING.has(piece.status) && piece.pays > 0)
  .reduce((sum, piece) => sum + (piece.pays * DAYS_PER.month) / DAYS_PER[piece.per], 0));

// --- What the AI is told ------------------------------------------------------------------------

const VOICE_LABEL = { warlord: "Warlord", architect: "Architect", paragon: "Paragon" };
const lastWhy = (record) => record.stages.at(-1)?.why || "";
const since = (record) => record.stages.at(-1)?.date || "";

const rivalText = (rival) => [
  `- ${rival.name}${rival.who ? ` (${rival.who})` : ""}: ${rival.status}${since(rival) ? ` since ${since(rival)}` : ""}`,
  rival.voice !== "warlord" ? ` [${VOICE_LABEL[rival.voice]}]` : "",
  rival.wronged ? `; crossed him by: ${rival.wronged}` : "",
  lastWhy(rival) ? `; last: ${lastWhy(rival)}` : "",
  rival.taken ? `; he has taken: ${rival.taken}` : "",
  rival.allies ? `; with them: ${rival.allies}` : "",
  rival.notes ? `; ${rival.notes}` : "",
].join("");

const turfText = (piece, c) => [
  `- ${piece.name}${piece.kind ? ` (${piece.kind})` : ""}${piece.where ? `, ${piece.where}` : ""}: ${piece.status}${since(piece) ? ` since ${since(piece)}` : ""}`,
  piece.runBy ? `; run for him by ${piece.runBy}${identityNamed(c, piece.runBy) ? " (one of his identities)" : ""}` : "; he runs it himself",
  piece.pays ? `; pays ${piece.pays} a ${piece.per}${piece.status === "lost" ? " (not since it was lost)" : ""}` : "",
  piece.contestedBy ? `; contested by ${piece.contestedBy}` : "",
  lastWhy(piece) ? `; last: ${lastWhy(piece)}` : "",
  piece.notes ? `; ${piece.notes}` : "",
].join("");

// An identity's turf as a time skip sees it: that man's, with no word of him.
const maskedTurfText = (piece) => [
  `- ${piece.name}${piece.kind ? ` (${piece.kind})` : ""}${piece.where ? `, ${piece.where}` : ""}, held by ${piece.runBy}: ${piece.status}${since(piece) ? ` since ${since(piece)}` : ""}`,
  piece.contestedBy ? `; contested by ${piece.contestedBy}` : "",
  lastWhy(piece) ? `; last: ${lastWhy(piece)}` : "",
].join("");

// What someone the player chats with is told of the ledger as it touches them: their own feud with him, the turf they
// run for him, and the turf they contest. "" where it does not touch them. Only their own side: never his voices, nor
// what he holds through his identities.
// i18n-ignore: the model's instructions, never shown.
export const speakerLedgerBlock = (character, speaker, { leader = "" } = {}) => {
  const c = normalizeCharacter(character);
  if (!fold(speaker) || (!c.rivals.length && !c.turf.length)) return "";
  const him = leader || "him";
  const feud = c.rivals.find((rival) => same(rival.name, speaker));
  const runs = c.turf.filter((piece) => same(piece.runBy, speaker) && !identityNamed(c, piece.runBy));
  const presses = c.turf.filter((piece) => same(piece.contestedBy, speaker) && !identityNamed(c, piece.runBy));
  if (!feud && !runs.length && !presses.length) return "";
  const STANDS = { crossed: `you crossed ${him}, and he has not answered yet`, warned: `${him} has warned you`, "at war": `you are at war with ${him}`, broken: `${him} has broken you`, bowed: `you have bowed to ${him}`, ended: `the feud with ${him} is over` };
  return [
    `[${speaker} and ${him}: Where You Stand, Kept by the Game]`,
    feud ? `- Your feud: ${STANDS[feud.status]}${since(feud) ? ` (since ${since(feud)}${lastWhy(feud) ? `: ${lastWhy(feud)}` : ""})` : ""}.` : "",
    feud?.wronged ? `- What you did to him: ${feud.wronged}.` : "",
    feud?.taken ? `- What he has taken from you: ${feud.taken}.` : "",
    feud?.allies ? `- Who stands with you: ${feud.allies}.` : "",
    ...runs.map((piece) => `- You run ${piece.name}${piece.where ? ` (${piece.where})` : ""} for ${him}: it is ${piece.status}${piece.contestedBy ? `, contested by ${piece.contestedBy}` : ""}.`),
    ...presses.map((piece) => `- You are pressing ${him} for ${piece.name}${piece.where ? ` (${piece.where})` : ""}: it is ${piece.status === "lost" ? "lost to him" : piece.status}.`),
    "You remember all of it and it is true; act on it as you would.",
  ].filter(Boolean).join("\n");
};

// The grammar for its lines.
// i18n-ignore: the model's instructions, never shown.
export const LEDGER_GRAMMAR = "The Warlord's Ledger has two halves, filed with [LEDGER] lines. The Blood Roll, his enemies: [LEDGER] rival add | name: <them> | who: <who they are> | wronged: <what they did to him> | status: crossed, warned, at war, broken, bowed or ended | why: <what happened> | taken: <what he has taken from them> | allies: <who stands with them> | voice: warlord, architect or paragon (default warlord). His turf: [LEDGER] turf add | name: <it> | kind: <streets, a club, a port, a contract…> | where: <place> | run by: <one of his identities, one of his people, or leave it out for himself> | pays: <an amount> | per: week, month or year | status: held, contested or lost | contested by: <who> | why: <what happened>. Use update with the name to change one (a status line dates the change on the ledger), remove to strike one off. The game pays turf every time skip while it is held or contested, in cash, into his wallet or the wallet of the identity that runs it: never pay it yourself.";

// What the Advisor (`skip` false) and the time skip (`skip` true) are told of the ledger, or "".
// i18n-ignore: the model's instructions, never shown.
export const warlordsLedgerBlock = (character, { skip = false, most = 15 } = {}) => {
  const c = normalizeCharacter(character);
  if (!c.rivals.length && !c.turf.length) return "";
  // A time skip sees an identity's turf as that man's own, never tied to him (as character.js skipIdentitiesBlock sees
  // the identity itself): told apart, under its own heading, with no word of him.
  const masked = skip ? c.turf.filter((piece) => identityNamed(c, piece.runBy)) : [];
  // Whole areas of a city that are simply his go on one line; each of the rest has its own.
  const plain = c.turf.filter((piece) => !masked.includes(piece) && piece.area && piece.status === "held" && !piece.runBy && !piece.notes);
  const own = c.turf.filter((piece) => !masked.includes(piece) && !plain.includes(piece));
  const live = c.rivals.filter((rival) => rival.status !== "ended");
  const ended = c.rivals.filter((rival) => rival.status === "ended");
  const monthly = turfMonthly(c);
  return [
    "[The Warlord's Ledger: his Enemies and his Turf, Kept by the Game]",
    live.length ? "The Blood Roll:" : "",
    ...live.slice(0, most).map(rivalText),
    live.length > most ? `And ${live.length - most} more (on the Warlord's Ledger tab).` : "",
    ended.length ? `Feuds ended: ${ended.map((rival) => rival.name).join(", ")}.` : "",
    own.length || plain.length ? "His turf:" : "",
    plain.length ? `- The streets of ${plain.map((piece) => piece.name).join(", ")}, held.` : "",
    ...own.slice(0, most).map((piece) => turfText(piece, c)),
    own.length > most ? `And ${own.length - most} more (on the Warlord's Ledger tab).` : "",
    monthly && !skip ? `His turf brings him ${monthly} a month, paid by the game.` : "",
    masked.length ? "Turf held by other people the game keeps (each that person's own in the world, never tied to him):" : "",
    ...masked.slice(0, most).map((piece) => maskedTurfText(piece)),
    skip
      ? "Carry each feud and piece of turf on as it stands: enemies act, strike back, bow or fall, and turf is pressed, defended or lost. When one changes, write a characterUpdates line: rival update | name: <them> | status: crossed, warned, at war, broken, bowed or ended | why: <what happened> | taken: <what he has taken>; or turf update | name: <it> | status: held, contested or lost | contested by: <who> | why: <what happened>. Only for those listed; the game dates the change and pays the turf."
      : "The Warlord keeps this ledger. He notes who has crossed him, which feud is ripe, and which turf is slipping: a voice in his head, never a decision.",
  ].filter(Boolean).join("\n");
};
