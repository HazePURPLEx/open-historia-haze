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
//   { id, country, title, text, status: "in force" | "repealed",
//     enacted: game date, enactedRound, amended?: game date, amendedRound?,
//     repealed?: game date, repealedRound? }
//
// The rules alone moved nothing (a player, 2026-12-07: "the laws seem to have no
// impact to events"): a line among the scenario's rules is read as background. So
// a law proclaimed, amended or repealed this round is also one of the player's
// orders for the round (lawOrdersText, which the time skip lists with them), and
// the laws in force are told as what the world must be seen living under.
//
// Pure, and runs in bare node.

export const LAW_TITLE_MOST = 120;
export const LAW_TEXT_MOST = 1500;
// The most laws the world keeps, and the most in force a country may have.
export const LAWS_MOST = 80;
export const LAWS_IN_FORCE_MOST = 40;
export const LAW_STATUSES = Object.freeze(["in force", "repealed"]);

const clean = (value, most) => String(value ?? "").replace(/[ \t]+/g, " ").replace(/\r/g, "").trim().slice(0, most).trim();
const line = (value, most) => clean(value, most).replace(/\s*\n\s*/g, " ");
const fold = (value) => line(value, 200).toLowerCase();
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
    text,
    status: repealed ? "repealed" : "in force",
    enacted: date(raw.enacted),
    enactedRound: round(raw.enactedRound),
    ...(round(raw.amendedRound) > 0 ? { amended: date(raw.amended), amendedRound: round(raw.amendedRound) } : {}),
    ...(repealed ? { repealed: date(raw.repealed), repealedRound: round(raw.repealedRound) } : {}),
  };
};

// The world's laws, each once, the newest kept where there are too many.
export const normalizeLaws = (value) => {
  const seen = new Set();
  const kept = [];
  for (const raw of Array.isArray(value) ? value : []) {
    const law = normalizeLaw(raw);
    if (!law || seen.has(law.id)) continue;
    seen.add(law.id);
    kept.push(law);
  }
  return kept.slice(-LAWS_MOST);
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
export const withProclaimedLaw = (laws, { country, title, text, enacted = "", enactedRound = 0, now = Date.now() } = {}) => {
  const law = normalizeLaw({ id: newId(laws, now), country, title, text, enacted, enactedRound });
  if (!law) return { error: line(title, 10) ? "A law needs its country." : "Give the law a title." };
  if (lawsInForce(laws, law.country).length >= LAWS_IN_FORCE_MOST) return { error: `A country may have at most ${LAWS_IN_FORCE_MOST} laws in force: repeal one first.` };
  if (lawsInForce(laws, law.country).some((other) => fold(other.title) === fold(law.title))) return { error: "A law of that title is already in force." };
  return { laws: [...normalizeLaws(laws), law].slice(-LAWS_MOST), law };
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

export const withAmendedLaw = (laws, id, { title, text, amended = "", amendedRound = 0 } = {}) => {
  const list = normalizeLaws(laws);
  const law = list.find((entry) => entry.id === id);
  if (!law) return { error: "There is no such law." };
  const changed = (title ?? law.title) !== law.title || (text ?? law.text) !== law.text;
  const next = normalizeLaw({ ...law, title: title ?? law.title, text: text ?? law.text, ...(changed && round(amendedRound) > 0 ? { amended, amendedRound } : {}) });
  if (!next) return { error: "Give the law a title." };
  if (list.some((other) => other.id !== id && other.status === "in force" && fold(other.country) === fold(next.country) && fold(other.title) === fold(next.title))) return { error: "A law of that title is already in force." };
  return { laws: list.map((entry) => (entry.id === id ? next : entry)) };
};

export const withoutLaw = (laws, id) => ({ laws: normalizeLaws(laws).filter((law) => law.id !== id) });

// The laws proclaimed, amended or repealed in `round` (the game's), and not before it.
const changedIn = (list, current) => ({
  fresh: list.filter((law) => law.status === "in force" && current > 0 && law.enactedRound === current),
  amended: list.filter((law) => law.status === "in force" && current > 0 && law.enactedRound !== current && law.amendedRound === current),
  gone: list.filter((law) => law.status === "repealed" && current > 0 && law.repealedRound === current),
});

// What the readings are told of the laws, after the scenario's rules: those in force, country by country, each with
// what it says; and those changed this round (`round`, the game's), which the coming time skip is to let the world
// answer. "" where there are none.
export const lawsBlock = (laws, { round: current = 0 } = {}) => {
  const list = normalizeLaws(laws);
  const inForce = list.filter((law) => law.status === "in force");
  const { fresh, amended, gone } = changedIn(list, current);
  if (inForce.length === 0 && gone.length === 0) return "";
  const lines = [];
  if (inForce.length > 0) {
    lines.push("[Laws in force] Laws a country's government has proclaimed. Each is binding in its own country and shapes what happens there: officials enforce it, institutions are built or changed to carry it out, people obey it, evade it, profit from it or protest it, and its effects on the economy, society, politics and the military show in the events, as real laws do. Other countries know of it and react as their interests say. Where a law and the events of a period meet, the events show the law at work; a law is never silently ignored.");
    const countries = [...new Set(inForce.map((law) => law.country))];
    for (const country of countries) {
      lines.push(`${country}:`);
      for (const law of inForce.filter((entry) => entry.country === country)) {
        lines.push(`- ${law.title}${law.enacted ? ` (since ${law.enacted})` : ""}${law.text ? `: ${law.text.replace(/\s*\n\s*/g, " ")}` : ""}`);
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

// The scenario's rules as the readings are told them, with the laws after them.
export const rulesWithLaws = (rules, laws, options = {}) => {
  const block = lawsBlock(laws, options);
  return block ? `${String(rules ?? "").trim()}\n\n${block}` : String(rules ?? "");
};
