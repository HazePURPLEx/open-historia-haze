/*! Open Historia — the laws a country has proclaimed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A laws panel would be amazing" (a player, 2026-12-07).
//
// A player proclaims laws for their country: a title and what the law says. Each
// stands in the world (world.laws) until it is repealed, and every reading that is
// told the scenario's rules is told the laws in force with them (lawsBlock, added
// to the rules where Game/AI/promptContext.js puts them): the time skip, the
// advisor, the diplomats, the Game Master and the war room alike. The time skip
// after a law is proclaimed or repealed is told so, that the world may answer it.
// A law is a law of its country: it binds there, and is news everywhere else.
//
//   { id, country, title, area, summary, text, source: "panel" | "story",
//     status: "in force" | "repealed",
//     enacted: game date, enactedRound, amended?: game date, amendedRound?,
//     repealed?: game date, repealedRound? }
//
// A country has thousands of laws, which the readings know already: the panel holds what changed in play. And what
// the readings are told of it stays short however many there are (lawsBlock): a law's full text only in the round it
// changes, a line (its summary) for a few rounds after, and then only its title, under its area.
//
// A law the story passes (a time skip's lawUpdates: one the player agreed in a chat, with Lex or anyone, or that an
// event has the player's government pass) is filed here too, as the story's (readLawUpdates).
//
// The rules alone moved nothing (a player, 2026-12-07: "the laws seem to have no
// impact to events"): a line among the scenario's rules is read as background. So
// a law proclaimed, amended or repealed this round is also one of the player's
// orders for the round (lawOrdersText, which the time skip lists with them), and
// the laws in force are told as what the world must be seen living under.
//
// Pure, and runs in bare node.

import { keptOf, mostOf } from "./rules/numbers.js";
export const LAW_TITLE_MOST = 120;
export const LAW_TEXT_MOST = 1500;
// The most laws the world keeps, and the most in force a country may have.
export const LAWS_MOST = 80;
export const LAW_SUMMARY_MOST = 200;
export const LAW_STATUSES = Object.freeze(["in force", "repealed"]);
// What a law is about, for the panel's sections and the readings' lines.
export const LAW_AREAS = Object.freeze(["Government", "Economy", "Security", "Military", "Rights", "Press", "Society", "Foreign"]);
// How many rounds after its last change a law is still told by its summary; after that, by its title alone.
export const LAW_RECENT_ROUNDS = 3;

const clean = (value, most) => String(value ?? "").replace(/[ \t]+/g, " ").replace(/\r/g, "").trim().slice(0, most).trim();
const line = (value, most) => clean(value, most).replace(/\s*\n\s*/g, " ");
const fold = (value) => line(value, 200).toLowerCase();
const knownArea = (value) => LAW_AREAS.find((area) => area.toLowerCase() === line(value, 40).toLowerCase()) || "";
const areaOf = (value) => knownArea(value) || "Government";
// A title as it is compared: without a leading "The", a note in brackets, punctuation or case: "The Grain Price Act",
// "Grain Price Act" and "Grain Price Act (2016)" are one law (review, 2026-12-10).
const titleKey = (value) => fold(value).replace(/\([^)]*\)/g, " ").replace(/^\s*the\s+/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const round = (value) => (Number.isFinite(Number(value)) && Number(value) >= 0 ? Math.trunc(Number(value)) : 0);
const date = (value) => line(value, 40);

export const normalizeLaw = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const id = line(raw.id, 60);
  const country = line(raw.country, 120);
  const title = line(raw.title, LAW_TITLE_MOST);
  const text = clean(raw.text, LAW_TEXT_MOST);
  if (!id || !country || !title) return null;
  const repealed = raw.status === "repealed";
  return {
    id,
    country,
    title,
    area: areaOf(raw.area),
    summary: line(raw.summary, LAW_SUMMARY_MOST),
    text,
    source: raw.source === "story" ? "story" : "panel",
    status: repealed ? "repealed" : "in force",
    enacted: date(raw.enacted),
    enactedRound: round(raw.enactedRound),
    ...(round(raw.amendedRound) > 0 ? { amended: date(raw.amended), amendedRound: round(raw.amendedRound) } : {}),
    ...(repealed ? { repealed: date(raw.repealed), repealedRound: round(raw.repealedRound) } : {}),
  };
};

// The world's laws, each once. Where there are too many, the oldest repealed go first, and a law in force only when
// none is repealed: the oldest went whatever it was, a law in force among them (review, 2026-12-10).
const trimmed = (laws) => {
  const kept = laws.slice();
  while (kept.length > Math.max(LAWS_MOST, 2 * keptOf("m-laws"))) {
    const gone = kept.findIndex((law) => law.status === "repealed");
    kept.splice(gone >= 0 ? gone : 0, 1);
  }
  return kept;
};
export const normalizeLaws = (value) => {
  const seen = new Set();
  const kept = [];
  for (const raw of Array.isArray(value) ? value : []) {
    const law = normalizeLaw(raw);
    if (!law || seen.has(law.id)) continue;
    seen.add(law.id);
    kept.push(law);
  }
  return trimmed(kept);
};

export const lawsOf = (laws, country) => normalizeLaws(laws).filter((law) => fold(law.country) === fold(country));
export const lawsInForce = (laws, country = "") => normalizeLaws(laws).filter((law) => law.status === "in force" && (!country || fold(law.country) === fold(country)));

const newId = (laws, now) => {
  const taken = new Set(normalizeLaws(laws).map((law) => law.id));
  let index = 1;
  let id = `law-${now}`;
  while (taken.has(id)) id = `law-${now}-${(index += 1)}`;
  return id;
};

// The world's laws with one proclaimed: { laws, law } or { error }.
export const withProclaimedLaw = (laws, { country, title, text, area, summary, source, enacted = "", enactedRound = 0, now = Date.now() } = {}) => {
  const law = normalizeLaw({ id: newId(laws, now), country, title, text, area, summary, source, enacted, enactedRound });
  if (!law) return { error: line(title, 10) ? "A law needs its country." : "Give the law a title." };
  if (lawsInForce(laws, law.country).length >= mostOf("m-laws")) return { error: `A country may have at most ${mostOf("m-laws")} laws in force: repeal one first.` };
  if (lawsInForce(laws, law.country).some((other) => titleKey(other.title) === titleKey(law.title))) return { error: "A law of that title is already in force." };
  return { laws: trimmed([...normalizeLaws(laws), law]), law };
};

// The world's laws with one repealed (it is kept, as repealed), or amended (its text and title rewritten), or struck
// from the record altogether (a mistake): { laws } or { error }.
export const withRepealedLaw = (laws, id, { repealed = "", repealedRound = 0 } = {}) => {
  const list = normalizeLaws(laws);
  const law = list.find((entry) => entry.id === id);
  if (!law) return { error: "There is no such law." };
  if (law.status === "repealed") return { error: "That law is repealed already." };
  return { laws: list.map((entry) => (entry.id === id ? { ...entry, status: "repealed", repealed: date(repealed), repealedRound: round(repealedRound) } : entry)) };
};

export const withAmendedLaw = (laws, id, { title, text, area, summary, amended = "", amendedRound = 0 } = {}) => {
  const list = normalizeLaws(laws);
  const law = list.find((entry) => entry.id === id);
  if (!law) return { error: "There is no such law." };
  // Its filing (area, summary) is not news; what it says is.
  const changed = (title ?? law.title) !== law.title || (text ?? law.text) !== law.text;
  const next = normalizeLaw({ ...law, title: title ?? law.title, text: text ?? law.text, area: area ?? law.area, summary: summary ?? law.summary, ...(changed && round(amendedRound) > 0 ? { amended, amendedRound } : {}) });
  if (!next) return { error: "Give the law a title." };
  if (list.some((other) => other.id !== id && other.status === "in force" && fold(other.country) === fold(next.country) && titleKey(other.title) === titleKey(next.title))) return { error: "A law of that title is already in force." };
  return { laws: list.map((entry) => (entry.id === id ? next : entry)) };
};

export const withoutLaw = (laws, id) => ({ laws: normalizeLaws(laws).filter((law) => law.id !== id) });

// The laws proclaimed, amended or repealed in `round` (the game's), and not before it.
const changedIn = (list, current) => ({
  fresh: list.filter((law) => law.status === "in force" && current > 0 && law.enactedRound === current),
  amended: list.filter((law) => law.status === "in force" && current > 0 && law.enactedRound !== current && law.amendedRound === current),
  gone: list.filter((law) => law.status === "repealed" && current > 0 && law.repealedRound === current),
});

// One law as the readings are told it: its whole text in the round it changed; its summary (or the start of its text)
// for LAW_RECENT_ROUNDS after; otherwise nothing of its own (null), only its title under its area.
const lastChange = (law) => Math.max(law.enactedRound || 0, law.amendedRound || 0);
const oneLine = (value) => String(value ?? "").replace(/\s*\n\s*/g, " ");
const brief = (law) => law.summary || (law.text.length > 160 ? `${oneLine(law.text).slice(0, 157).trim()}…` : oneLine(law.text));
const toldAs = (law, current) => {
  const since = law.enacted ? ` (since ${law.enacted})` : "";
  if (current > 0 && lastChange(law) === current) return `- ${law.title}${since}${law.text ? `: ${oneLine(law.text)}` : ""}`;
  if (current <= 0 || current - lastChange(law) <= LAW_RECENT_ROUNDS) return `- ${law.title}${since}${brief(law) ? `: ${brief(law)}` : ""}`;
  return null;
};

// What the readings are told of the laws, after the scenario's rules: those in force, country by country and area by
// area (the recent ones a line each, the older by title), and those changed this round (`round`, the game's), which
// the coming time skip is to let the world answer. "" where there are none.
export const lawsBlock = (laws, { round: current = 0 } = {}) => {
  const list = normalizeLaws(laws);
  const inForce = list.filter((law) => law.status === "in force");
  const { fresh, amended, gone } = changedIn(list, current);
  if (inForce.length === 0 && gone.length === 0) return "";
  const lines = [];
  if (inForce.length > 0) {
    lines.push("[Laws in force] Laws changed in play: what a country's government has passed beyond the law it had (which you know). Each is binding in its own country and shapes what happens there: officials enforce it, institutions are built or changed to carry it out, people obey it, evade it, profit from it or protest it, and its effects on the economy, society, politics and the military show in the events, as real laws do. Other countries know of it and react as their interests say. Where a law and the events of a period meet, the events show the law at work; a law is never silently ignored.");
    const countries = [...new Set(inForce.map((law) => law.country))];
    for (const country of countries) {
      // (The Union's are law in each of its members: theUnion.js.)
      lines.push(`${country}${country === "European Union" ? " (law in every member)" : ""}:`);
      const own = inForce.filter((entry) => entry.country === country);
      for (const area of LAW_AREAS) {
        const here = own.filter((law) => law.area === area);
        if (!here.length) continue;
        const told = here.map((law) => toldAs(law, current)).filter(Boolean);
        const older = here.filter((law) => !toldAs(law, current)).map((law) => law.title);
        lines.push(`${area}:${older.length ? ` ${older.join("; ")}` : ""}`);
        lines.push(...told);
      }
    }
  }
  if (fresh.length > 0 || amended.length > 0 || gone.length > 0) {
    lines.push("[Laws changed this turn] Proclaimed, amended or repealed since the last time skip: the coming one shows it happening and how the country and the world take it.");
    for (const law of fresh) lines.push(`- Proclaimed by ${law.country}: ${law.title}`);
    for (const law of amended) lines.push(`- Amended by ${law.country}: ${law.title}`);
    for (const law of gone) lines.push(`- Repealed by ${law.country}: ${law.title} (no longer in force)`);
  }
  return lines.join("\n");
};

// The laws changed this round as orders of their governments, for the time skip's list of the round's orders: each
// one is carried out in the events like any other order. "" where none changed.
export const lawOrdersText = (laws, { round: current = 0 } = {}) => {
  const { fresh, amended, gone } = changedIn(normalizeLaws(laws), current);
  const said = (law) => (law.text ? ` It says: ${law.text.replace(/\s*\n\s*/g, " ")}` : "");
  const lines = [
    ...fresh.map((law) => `- (law, ${law.country}) Proclaim the law "${law.title}".${said(law)} Show it being proclaimed, put into effect and enforced, its first effects, and how the people, the factions and other countries react.`),
    ...amended.map((law) => `- (law, ${law.country}) Amend the law "${law.title}"; it now says: ${law.text.replace(/\s*\n\s*/g, " ") || "(no text)"} Show the change taking effect and how it is received.`),
    ...gone.map((law) => `- (law, ${law.country}) Repeal the law "${law.title}". Show it being repealed, what ends with it, and how the people, the factions and other countries react.`),
  ];
  return lines.join("\n");
};

// The round's orders as the time skip is told them: the player's own, then the laws changed this round.
export const ordersWithLaws = (orders, laws, options = {}) => {
  const text = lawOrdersText(laws, options);
  if (!text) return orders;
  const before = String(orders ?? "").trim();
  return !before || /^No planned actions are currently queued\.?$/.test(before) ? text : `${before}\n${text}`;
};

// --- Laws the story passes ---------------------------------------------------------
//
// A time skip writes lawUpdates, a line a law: op~country~title~area~summary~text, op pass, amend or repeal. Only
// for the countries people play (`countries`): the other countries' laws are the story's to tell, not the panel's
// to keep. A law already proclaimed from the panel this round is not passed again.

export const LAW_UPDATES_FIELD = "lawUpdates";

export const lawUpdatesRule = (players = []) => {
  const who = players.filter(Boolean).join(", ") || "the player's country";
  return [
    "[How Laws Are Recorded]",
    `When an event of this period has the government of ${who} pass, amend or repeal a law (one the player ordered, agreed in a chat with an advisor, an official or anyone, or that the government passes on its own), write a lawUpdates line for it, one line a law:`,
    "op~country~title~area~summary~text",
    `- op: pass, amend or repeal. country: ${who}, exactly as named. title: the law's short name; to amend or repeal one under [Laws in force], its title exactly. area: one of ${LAW_AREAS.join(", ")}. summary: one sentence on what it does. text: what it says, in a few sentences (empty for a repeal).`,
    "- Only real laws, decrees and acts of government, not plans, debates or promises. A law listed under [Laws changed this turn] is recorded already: write no line for it. Other countries' laws are told in the events and need no line. Empty if none.",
  ].join("\n");
};

const LAW_OPS = new Set(["pass", "amend", "repeal"]);
// The words the AI writes for them (review, 2026-12-10).
const OP_WORDS = { enact: "pass", enacts: "pass", enacted: "pass", proclaim: "pass", proclaims: "pass", proclaimed: "pass", adopt: "pass", adopts: "pass", adopted: "pass", passes: "pass", passed: "pass", amends: "amend", amended: "amend", revoke: "repeal", revokes: "repeal", revoked: "repeal", abolish: "repeal", abolishes: "repeal", abolished: "repeal", "strike down": "repeal", "strikes down": "repeal", "struck down": "repeal", repeals: "repeal", repealed: "repeal" };
// Its op, however the line was set off: bulleted ("* pass"), numbered ("1. pass"), bold ("**pass**") or in
// backticks. Only a leading "-" was taken off, and the rest dropped (review, 2026-12-10).
const opOf = (value) => {
  const word = line(value, 40).toLowerCase()
    .replace(/^[\s>*_`"'•-]*(?:\d{1,3}[.)]\s+)?[\s>*_`"'•-]*/, "").replace(/[\s*_`"':.]+$/, "").replace(/\s+/g, " ");
  return LAW_OPS.has(word) ? word : OP_WORDS[word] || "";
};

// A law from before the game, which is on no list here, changed by his own word: a law that changes it ("Actions happen exactly
// as written": it was passed over, for want of a law of that name).
export const ofOldLaw = (op, title, { text = "", summary = "" } = {}) => ({ title: `${op === "repeal" ? "Repeal" : "Amendment"} of ${title}`.slice(0, LAW_TITLE_MOST), text: line(text, 10) ? text : line(summary, 10) ? summary : op === "repeal" ? `${title} is repealed.` : `${title} is amended.` });

// The answer's lawUpdates (text, or a list of lines or records), as the world's laws: { laws, changed } where
// changed counts the laws it passed, amended or repealed. `his`: from an Action of his own.
export const readLawUpdates = (raw, { laws = [], countries = [], date = "", round: current = 0, his = false, now = Date.now() } = {}) => {
  const rows = (Array.isArray(raw) ? raw : String(raw ?? "").split("\n")).map((row) => {
    if (row && typeof row === "object") return row;
    const [op, country, title, area, summary, ...text] = String(row ?? "").split("~");
    return { op, country, title, area, summary, text: text.join("~") };
  });
  const allowed = countries.map(fold).filter(Boolean);
  let list = normalizeLaws(laws);
  let changed = 0;
  let index = 0;
  for (const row of rows) {
    const op = opOf(row?.op);
    const country = countries.find((name) => fold(name) === fold(row?.country)) || "";
    const title = line(row?.title, LAW_TITLE_MOST);
    if (!LAW_OPS.has(op) || !title || !allowed.includes(fold(country))) continue;
    const same = list.find((law) => law.status === "in force" && fold(law.country) === fold(country) && titleKey(law.title) === titleKey(title));
    if (op === "pass" && !same) {
      const done = withProclaimedLaw(list, { country, title, text: row.text, area: row.area, summary: row.summary, source: "story", enacted: date, enactedRound: current, now: `${now}-${(index += 1)}` });
      if (done.laws) { list = done.laws; changed += 1; }
    } else if (op === "amend" && same && !(current > 0 && lastChange(same) === current && same.source === "panel")) {
      // Only an amend changes what a law says. A pass of a law already in force is no change: it went down this path
      // and replaced the player's own text, and an area the AI wrote that is none of LAW_AREAS made it Government
      // (review, 2026-12-10); such an area keeps the law's own.
      const done = withAmendedLaw(list, same.id, { text: line(row.text, 10) ? row.text : same.text, summary: line(row.summary, 10) ? row.summary : same.summary, area: knownArea(row.area) || same.area, amended: date, amendedRound: current });
      // A law the story only restates is no change.
      if (done.laws && JSON.stringify(done.laws) !== JSON.stringify(list)) { list = done.laws; changed += 1; }
    } else if (his && op !== "pass" && !same) {
      const done = withProclaimedLaw(list, { ...ofOldLaw(op, title, row), country, area: row.area, summary: row.summary, source: "story", enacted: date, enactedRound: current, now: `${now}-${(index += 1)}` });
      if (done.laws) { list = done.laws; changed += 1; }
    } else if (op === "repeal" && same) {
      const done = withRepealedLaw(list, same.id, { repealed: date, repealedRound: current });
      if (done.laws) { list = done.laws; changed += 1; }
    }
  }
  return { laws: list, changed };
};

// The scenario's rules as the readings are told them, with the laws after them.
export const rulesWithLaws = (rules, laws, options = {}) => {
  const block = lawsBlock(laws, options);
  return block ? `${String(rules ?? "").trim()}\n\n${block}` : String(rules ?? "");
};
