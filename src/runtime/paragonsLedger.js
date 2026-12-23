/*! Open Historia — the Paragon's Ledger: filing it, paying royalties, telling the AI © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Paragon keeps a ledger as the Warlord and the Architect keep theirs: what he brings to the world (gifts) and the
// movements his ideas become, up to a party in a country's own politics (HazePURPLEx, 2026-12-12). The records are on
// his sheet (runtime/paragonsLedgerRecords.js); here:
//   - the Advisor's lines, "[LEDGER] gift add | …" and "[LEDGER] movement update | …" (fileParagonReply);
//   - what a patented or licensed gift pays him over a period (giftRoyaltiesFor), paid by the game at a time skip as
//     turf is, into his Fortune or the identity credited with it;
//   - a time skip's lines, which move a gift or a movement already on the ledger (fileParagonSkipLines): a gift taken
//     up by another country, a movement reaching a new one or growing into a party;
//   - where each movement's party stands in a country's politics, read live from there (partyStanding);
//   - what the Advisor, the time skip and the people he talks to are told of it.
//
// Pure, and runs in bare node.

import { normalizeCharacter, parseAmount } from "./character.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { behindIt, movementsNow } from "./movements.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { giftPeriodOf, giftStatusOf, movementStatusOf, withCountries, withParagonStage } from "./paragonsLedgerRecords.js";

const oneLine = (value, most = 300) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const cents = (value) => Math.round(value * 100) / 100;
const DAYS_PER = { week: 7, month: 365 / 12, year: 365 };
const PAYS = new Set(["patented", "licensed"]);
const OUT = new Set(["released", "spreading", "changed the world"]);

// --- Lines ------------------------------------------------------------------------------------

const TAGGED = taggedLine("(?:LEDGER|PARAGON'?S? LEDGER)");
const KIND_OF = { gift: "gift", gifts: "gift", invention: "gift", paper: "gift", cure: "gift", movement: "movement", movements: "movement", cause: "movement" };
const OP_OF = { add: "add", new: "add", update: "update", set: "update", change: "update", edit: "update", remove: "remove", delete: "remove", drop: "remove" };
const KEY_OF = {
  name: "name", kind: "kind", type: "kind", does: "does", what: "does", credit: "credit", credited: "credit", "credited to": "credit", "name on it": "credit", "in the name of": "credit", by: "credit",
  release: "release", released: "release", royalty: "royalty", royalties: "royalty", pays: "royalty", per: "per", every: "per",
  status: "status", stage: "status", stands: "status", why: "why", reason: "why", tier: "tier", ahead: "tier", from: "from", science: "from", technology: "from",
  "adopted by": "adoptedBy", adopted: "adoptedBy", "taken up by": "adoptedBy", adopters: "adoptedBy", reception: "reception", received: "reception", notes: "notes", note: "notes",
  creed: "creed", principles: "creed", face: "face", fronted: "face", "fronted by": "face", in: "in", countries: "in", "active in": "in", spreads: "in", "spread to": "in",
  leaves: "leaves", left: "leaves", "gone from": "leaves", party: "party", leader: "leader", "led by": "leader",
  place: "place", town: "place", "begins in": "place", grew: "grew", size: "grew",
};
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

const COLLECTION = { gift: "gifts", movement: "movements" };
const LABEL = { gift: "Gifts", movement: "Movements" };
const KEYS = { gift: ["kind", "does", "credit", "release", "per", "tier", "from", "reception", "notes"], movement: ["creed", "face", "party", "leader", "notes"] };
// A time skip moves how one stands, where it has reached, how it was received, and who leads a movement.
const SKIP_KEYS = { gift: ["reception", "notes"], movement: ["party", "leader", "notes"] };
const PAY_PERIOD = /\s*(?:(?:\/|\b(?:a|an|per|each|every))\s*(week|month|year|annum)\b|\b(weekly|monthly|yearly|annually))\.?\s*$/i;
const merged = (list, said) => {
  const out = [...list];
  for (const name of String(said ?? "").split(/[,;]/).map((entry) => oneLine(entry, 80)).filter(Boolean)) if (!out.some((entry) => same(entry, name))) out.push(name);
  return out;
};

const applyParagonLines = (character, entries, { date = "", skip = false } = {}) => {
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
    if (skip && !found) continue;
    const base = found || { name: fields.name, stages: [], countries: [], adoptedBy: [] };
    let next = { ...base };
    for (const key of skip ? SKIP_KEYS[kind] : KEYS[kind]) if (fields[key] !== undefined) next[key] = fields[key];
    if (kind === "gift") {
      if (!skip && fields.royalty !== undefined) {
        const period = String(fields.royalty).match(PAY_PERIOD);
        const amount = parseAmount(String(fields.royalty).replace(PAY_PERIOD, ""));
        if (Number.isFinite(amount) && amount >= 0) next.royalty = amount;
        if (period && fields.per === undefined) next.per = giftPeriodOf(period[1] || period[2]);
      }
      if (fields.adoptedBy !== undefined) next.adoptedBy = merged(base.adoptedBy || [], fields.adoptedBy);
    } else {
      if (fields.in !== undefined) next = withCountries(normalizeCharacter({ movements: [next] }).movements[0] || next, fields.in);
      // (Where it begins, and how much something he did won it: movements.js. The story's own lines have neither.)
      const size = oneLine(fields.grew, 20).toLowerCase(), place = oneLine(fields.place, 80);
      if (!skip && (size || place)) {
        const kept = { by: {}, ...next.backers, began: next.backers?.began || date }, gained = ["small", "medium", "large", "huge"].includes(size);
        next.backers = { ...kept, ...(gained ? { gains: [...(kept.gains || []), { size, place, date }] } : { starts: [...(kept.starts || []), { place, date }] }) };
      }
      if (fields.leaves !== undefined) next.countries = (next.countries || []).filter((country) => !String(fields.leaves).split(/[,;]/).some((name) => same(name, country.name)));
    }
    const statusOf = kind === "gift" ? giftStatusOf : movementStatusOf;
    const status = fields.status !== undefined ? statusOf(fields.status) : "";
    if (!found) {
      const record = normalizeCharacter({ [collection]: [{ ...next, status: status || undefined }] })[collection][0];
      if (!record) continue;
      const fresh = { ...record, id: "", stages: [{ date: isGameDate(date) ? date : "", status: record.status, why: oneLine(fields.why, 200) }] };
      c = normalizeCharacter({ ...c, [collection]: [...records, fresh] });
      notes.push(`${LABEL[kind]}: + ${record.name} (${record.status})`);
      continue;
    }
    next = normalizeCharacter({ [collection]: [next] })[collection][0] || found;
    next = { ...next, id: found.id };
    if (status) next = withParagonStage(kind, next, status, { date, why: fields.why });
    if (JSON.stringify(next) === JSON.stringify(found)) continue;
    c = normalizeCharacter({ ...c, [collection]: records.map((record) => (record === found ? next : record)) });
    notes.push(`${LABEL[kind]}: ${found.name}${next.status !== found.status ? ` ${found.status} → ${next.status}` : " updated"}`);
  }
  return { character: c, changed: notes.length > 0, notes };
};

// The Advisor's "[LEDGER] gift …" and "[LEDGER] movement …" lines in `reply` filed on his sheet, and the reply
// without them: { world, changed, notes, reply }. Any other [LEDGER] line is left for the Warlord's (warlordsLedger.js).
export const fileParagonReply = (world, reply, { date = "" } = {}) => {
  const kept = [];
  const entries = [];
  for (const line of String(reply ?? "").split("\n")) {
    const match = line.match(TAGGED);
    const entry = match ? readLine(match[1]) : null;
    if (entry) entries.push(entry);
    else kept.push(line);
  }
  if (!entries.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const done = applyParagonLines(world?.character, entries, { date });
  return { world: done.changed ? movementsNow({ ...world, character: done.character }, date) : world, changed: done.changed, notes: done.notes, reply: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
};

// A time skip's characterUpdates lines ("gift update | …", "movement update | …") that move one already on the
// ledger: { world, notes }.
const SKIP_LINE = wordLine("(?:\\[LEDGER\\]\\s*)?(?:gift|movement)");
export const fileParagonSkipLines = (world, lines, { date = "" } = {}) => {
  const entries = (Array.isArray(lines) ? lines : []).map(String)
    .filter((line) => SKIP_LINE.test(line))
    .map((line) => readLine(line.replace(/^[^a-z[]*/i, "").replace(/^\[LEDGER\]\s*/i, "")))
    .filter(Boolean);
  if (!entries.length || !world?.character) return { world, notes: [] };
  const done = applyParagonLines(world.character, entries, { date, skip: true });
  return { world: done.changed ? { ...world, character: done.character } : world, notes: done.notes };
};

// --- Royalties ----------------------------------------------------------------------------------

const identityNamed = (c, name) => c.identities.find((identity) => same(identity.name, name)) || null;

// What each patented or licensed gift out in the world pays him from `from` to `to`, by the day: [{ name, amount,
// days, to }] (`to`: the identity credited with it, or "" for his own Fortune).
export const giftRoyaltiesFor = (character, from, to) => {
  if (!isGameDate(from) || !isGameDate(to)) return [];
  const days = Math.max(0, diffGameDays(from, to) ?? 0);
  if (!days) return [];
  const c = normalizeCharacter(character);
  return c.gifts.filter((gift) => PAYS.has(gift.release) && OUT.has(gift.status) && gift.royalty > 0)
    .map((gift) => ({ name: gift.name, amount: cents((gift.royalty * days) / DAYS_PER[gift.per]), days, to: identityNamed(c, gift.credit)?.name || "" }))
    .filter((entry) => entry.amount > 0);
};
export const royaltiesMonthly = (character) => cents(normalizeCharacter(character).gifts
  .filter((gift) => PAYS.has(gift.release) && OUT.has(gift.status) && gift.royalty > 0)
  .reduce((sum, gift) => sum + (gift.royalty * DAYS_PER.month) / DAYS_PER[gift.per], 0));

// --- Its parties in the countries' politics -------------------------------------------------------

// Where a movement's party stands in `country`'s politics: { found, support, seats, role, governing } (found false
// where that country's politics has no party by its name yet).
export const partyStanding = (world, country, movement) => {
  const actor = getPoliticalProfile(world, country);
  const named = movement?.party || movement?.name;
  const party = (Array.isArray(actor?.parties) ? actor.parties : []).find((entry) => [entry?.name, entry?.shortName, ...(entry?.aliases || [])].some((name) => same(name, named)));
  if (!party) return { found: false };
  const government = actor?.government || {};
  const governing = [...(government.rulingParties || []), ...(government.coalition || [])].some((name) => same(name, party.name));
  const support = Number(party.support?.percent);
  return { found: true, name: party.name, support: Number.isFinite(support) ? support : null, seats: Number.isFinite(Number(party.seats)) ? Number(party.seats) : null, role: oneLine(party.role, 40), governing };
};
export const standingText = (standing) => (standing.found
  ? [standing.support !== null ? `${standing.support}% support` : "", standing.seats !== null ? `${standing.seats} seats` : "", standing.governing ? "in government" : standing.role].filter(Boolean).join(", ")
  : "");

// --- What the AI is told ------------------------------------------------------------------------

const since = (record) => record.stages.at(-1)?.date || "";
const lastWhy = (record) => record.stages.at(-1)?.why || "";
const ahead = (tier) => (tier >= 9 ? "centuries ahead of its time" : tier >= 6 ? "decades ahead of its time" : tier >= 4 ? "a few years ahead of its time" : tier ? "of its time" : "");
const creditText = (gift, c) => (!gift.credit ? "in his own name"
  : /^anon/i.test(gift.credit) ? "anonymously: nobody knows who made it"
    : identityNamed(c, gift.credit) ? `credited to ${gift.credit} (one of his identities)` : `credited to ${gift.credit}, who fronts it for him`);

const giftText = (gift, c, { skip = false } = {}) => [
  `- ${gift.name} (${gift.kind}${gift.from ? `, from his ${gift.from}` : ""}): ${gift.status}${since(gift) ? ` since ${since(gift)}` : ""}`,
  gift.does ? `; ${gift.does}` : "",
  skip && identityNamed(c, gift.credit) ? "" : `; ${creditText(gift, c)}`,
  `; ${gift.release === "free" ? "given away freely" : gift.release === "government" ? "given to one government" : gift.release}`,
  !skip && gift.royalty && PAYS.has(gift.release) ? `, paying ${gift.royalty} a ${gift.per} (paid by the game)` : "",
  gift.tier ? `; ${ahead(gift.tier)}` : "",
  gift.adoptedBy.length ? `; taken up by ${gift.adoptedBy.join(", ")}` : "",
  gift.reception ? `; received: ${gift.reception}` : "",
  lastWhy(gift) ? `; last: ${lastWhy(gift)}` : "",
].join("");

const movementText = (movement, c, world, { skip = false } = {}) => [
  `- ${movement.name}: ${movement.status}${since(movement) ? ` since ${since(movement)}` : ""}`,
  movement.creed.length ? `; creed: ${movement.creed.join("; ")}` : "",
  skip && identityNamed(c, movement.face) ? "" : movement.face ? `; its face: ${movement.face}${identityNamed(c, movement.face) ? " (one of his identities)" : ""}` : "; its face: himself",
  movement.leader ? `; led by ${movement.leader}` : "",
  movement.countries.length ? `; active in ${movement.countries.map((country) => {
    const standing = partyStanding(world, country.name, movement);
    const { n } = behindIt(world, movement, country.name, world?.regions?.on || "");
    return `${country.name} (${country.strength}${n >= 1000 ? `, ${n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : `${Math.round(n / 1000)} thousand`} behind it` : ""}${standing.found ? `: party ${standing.name}, ${standingText(standing)}` : ""})`;
  }).join(", ")}` : "",
  lastWhy(movement) ? `; last: ${lastWhy(movement)}` : "",
].join("");

// The grammar for its lines.
// i18n-ignore: the model's instructions, never shown.
export const PARAGON_GRAMMAR = "The Paragon's Ledger has two halves, filed with [LEDGER] lines. What he brings to the world: [LEDGER] gift add | name: <it> | kind: invention, paper, cure, book, software or art | does: <what it does> | credit: <one of his identities, someone fronting for him, anonymous, or leave it out for his own name> | release: free, patented, government or licensed | royalty: <an amount, for a patent or licence> | per: week, month or year | tier: <1-10, how far ahead of its time, as his Science tiers> | from: <the technology of his Science tab, if it came from one> | status: made, released, spreading, changed the world, buried, stolen or failed | adopted by: <countries> | reception: <how the world took it>. His movements: [LEDGER] movement add | name: <it> | creed: <up to five principles, split by ;> | face: <one of his identities, one of his people, or leave it out for himself> | status: founded, growing, national, party, in government, banned, split or faded | in: <countries, each with its strength in brackets: seeded, rising, mainstream, party or in government> | party: <the party's name, if not the movement's> | leader: <who leads it> | place: <a town it begins in> | grew: small, medium, large or huge, when what he did won it people (the game counts them) | why: <what happened>. Use update with the name to change one (a status line dates the change), remove to strike one off. The game pays royalties every time skip, into his Fortune or the identity credited: never pay them yourself.";

// i18n-ignore: the model's instructions, never shown.
const SKIP_RULE = (names) => `Carry each on as it stands: a gift is taken up, copied, praised, fought or buried; a movement grows, reaches new countries, splits or is banned. When one changes, write a characterUpdates line: gift update | name: <it> | status: <made, released, spreading, changed the world, buried, stolen or failed> | adopted by: <a country that took it up> | reception: <how it was taken> | why: <what happened>; or movement update | name: <it> | status: <founded, growing, national, party, in government, banned, split or faded> | in: <country (seeded, rising, mainstream, party or in government)> | leader: <who leads it> | why: <what happened>. Where an Action of his won it people, add grew: small, medium, large or huge | action: <id>: the game counts them. Only for those listed; the game dates the change and pays the royalties. Where an event makes a movement a party in a country, also found that party in the country's politics as any new party, by the exact name ${names}, with the support it has won; from then its support, seats and place in government are that country's politics, moved by events like any party's. A gift far ahead of its time makes people ask how its maker knew.`;

// What the Advisor (`skip` false) and the time skip (`skip` true) are told of the ledger, or "". `world` for the
// parties' standing in each country's politics.
// i18n-ignore: the model's instructions, never shown.
export const paragonsLedgerBlock = (character, world = null, { skip = false, most = 15 } = {}) => {
  const c = normalizeCharacter(character);
  if (!c.gifts.length && !c.movements.length) return "";
  // A time skip sees what an identity brings as that man's own, never tied to him (as warlordsLedger.js does turf).
  const masked = (record, key) => skip && identityNamed(c, record[key]);
  const gifts = c.gifts.filter((gift) => !masked(gift, "credit"));
  const movements = c.movements.filter((movement) => !masked(movement, "face"));
  const theirGifts = c.gifts.filter((gift) => masked(gift, "credit"));
  const theirMovements = c.movements.filter((movement) => masked(movement, "face"));
  const monthly = royaltiesMonthly(c);
  const partyNames = c.movements.map((movement) => `"${movement.party || movement.name}"`).join(", ");
  return [
    "[The Paragon's Ledger: What He Brings to the World, Kept by the Game]",
    gifts.length ? "His gifts:" : "",
    ...gifts.slice(0, most).map((gift) => giftText(gift, c, { skip })),
    gifts.length > most ? `And ${gifts.length - most} more (on the Paragon's Ledger tab).` : "",
    movements.length ? "His movements:" : "",
    ...movements.slice(0, most).map((movement) => movementText(movement, c, world, { skip })),
    theirGifts.length || theirMovements.length ? "Brought to the world by other people the game keeps (each that person's own, never tied to him):" : "",
    ...theirGifts.map((gift) => `${giftText(gift, c, { skip })}; by ${gift.credit}`),
    ...theirMovements.map((movement) => `${movementText(movement, c, world, { skip })}; its face ${movement.face}`),
    monthly && !skip ? `His royalties bring him ${monthly} a month, paid by the game.` : "",
    skip
      ? SKIP_RULE(partyNames)
      : "The Paragon keeps this ledger. He notes what the world needs that he could give, who it would help, and where a movement could take root: a voice in his head, never a decision. A gift far ahead of its time makes people ask how its maker knew: when one is released in his own name, his Suspicion rises with it.",
  ].filter(Boolean).join("\n");
};

// What someone the player chats with is told of the ledger as it touches them: a gift that bears their name for him,
// and a movement they are the face of or lead. "" where it does not touch them.
// i18n-ignore: the model's instructions, never shown.
export const speakerParagonBlock = (character, speaker, world = null, { leader = "" } = {}) => {
  const c = normalizeCharacter(character);
  if (!fold(speaker) || identityNamed(c, speaker) || (!c.gifts.length && !c.movements.length)) return "";
  const him = leader || "him";
  const fronts = c.gifts.filter((gift) => same(gift.credit, speaker));
  const leads = c.movements.filter((movement) => same(movement.face, speaker) || same(movement.leader, speaker));
  if (!fronts.length && !leads.length) return "";
  return [
    `[${speaker}'s Part in What ${him} Brings to the World, Kept by the Game]`,
    ...fronts.map((gift) => `- Your name is on ${gift.name} (${gift.kind}), which you front for ${him}: the world credits you with it. It is ${gift.status}${gift.adoptedBy.length ? `, taken up by ${gift.adoptedBy.join(", ")}` : ""}${gift.reception ? `; received: ${gift.reception}` : ""}.`),
    ...leads.map((movement) => `- You are ${same(movement.leader, speaker) ? "the leader" : "the face"} of ${movement.name}, ${him}'s movement: ${movement.status}${movement.creed.length ? `; its creed: ${movement.creed.join("; ")}` : ""}${movement.countries.length ? `; active in ${movement.countries.map((country) => { const standing = partyStanding(world, country.name, movement); return `${country.name} (${country.strength}${standing.found ? `, ${standingText(standing)}` : ""})`; }).join(", ")}` : ""}.`),
    "You know all of it and it is true; act on it as you would.",
  ].join("\n");
};
