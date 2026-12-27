/*! Open Historia — the player's government: its institutions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Can we create an institution system for a government tab?" (HazePURPLEx, 2026-12-10, of the six things his Chief of
// Staff named: a charter, courts, a civil register, a budget, a foreign office and a legislature). The game's own
// institutions (runtime/institutions.js) are alliances between powers; these are the player's own state's, one card
// each, kept as world.government:
//   { institutions: [{ id, name, kind, head, officials, powers, needs, rules, status, founded, notes, deeds, quiet }] }
//   kind      what it is (INSTITUTION_KINDS: charter, court, register, treasury, foreign office, legislature, …)
//   officials who sits in it (judges, members, staff)
//   powers    what it may decide or do alone
//   needs     what waits for the player's own word
//   rules     how it works: its procedure, its rules, its text (a charter's articles)
//   status    planned (it becomes real with the next time skip), active, suspended or abolished
//   deeds     what it has done, newest last; quiet: the date of the last time skip that left it without a word
// The Advisor changes it with [GOVERNMENT] lines (AI/householdFiling.js); a time skip with "government …" lines among
// its characterUpdates (an institution's deed or status, a planned one's founding, at most GOVERNMENT_SKIP_ADDS_MOST
// new ones an event founds by name). At each skip every active institution owes an outcome or a step forward, as the
// player's people at work do (runtime/circle.js), and a planned one becomes real: "you can set them up or they become
// real overnight". Pure, and runs in bare node.

import { countryNow } from "./countryNow.js";
import { directLawCountries } from "./domesticPoliticsContext.js";
import { playerIsPerson } from "./groups.js";
import { STAT_EFFECT_RULE } from "./circle.js";
import { withThe } from "./withThe.js";
import { ruleNumber, usualOf } from "./rules/numbers.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
export const INSTITUTION_KINDS = Object.freeze(["charter", "court", "register", "treasury", "foreign office", "legislature", "ministry", "agency", "council", "other"]);
export const INSTITUTION_STATUSES = Object.freeze(["planned", "active", "suspended", "abolished"]);
export const GOVERNMENT_MOST = Object.freeze({ institutions: 40, deeds: 30 });
export const GOVERNMENT_SKIP_ADDS_MOST = usualOf("n-bodies");
const FIELD_MOST = Object.freeze({ name: 80, head: 80, officials: 600, powers: 1500, needs: 800, rules: 3000, notes: 600 });
const TEXT_FIELDS = Object.freeze(["head", "officials", "powers", "needs", "rules", "notes"]);

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const block = (value, most) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const unThe = (value) => oneLine(value, 120).replace(/^the\s+/i, "");
const DATE = /^-?\d{4}-\d{2}-\d{2}$/;
const dateOf = (value) => (DATE.test(oneLine(value, 12)) ? oneLine(value, 12) : "");
const slug = (value) => fold(value).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40);

const KIND_WORDS = {
  charter: "charter", constitution: "charter", basiclaw: "charter",
  court: "court", courts: "court", judiciary: "court", tribunal: "court",
  register: "register", registry: "register", civilregister: "register", census: "register",
  treasury: "treasury", budget: "treasury", finance: "treasury", tax: "treasury", taxoffice: "treasury",
  foreignoffice: "foreign office", foreignministry: "foreign office", diplomacy: "foreign office", diplomaticservice: "foreign office",
  legislature: "legislature", parliament: "legislature", assembly: "legislature", senate: "legislature", congress: "legislature",
  ministry: "ministry", department: "ministry", agency: "agency", office: "agency", bureau: "agency", council: "council", other: "other",
};
const kindOf = (value) => (INSTITUTION_KINDS.includes(fold(value)) ? fold(value) : KIND_WORDS[fold(value).replace(/[^a-z]/g, "")] || "");

const readAlone = (value) => {
  if (typeof value === "boolean") return value;
  const text = fold(value);
  if (/^(yes|true|on|alone|own|on its own|itself)$/.test(text)) return true;
  if (/^(no|false|off|ordered|when ordered|on order|on his order|only when ordered)$/.test(text)) return false;
  return null;
};
const normalizeDeed = (raw) => {
  const text = oneLine(raw?.text ?? raw, 300);
  return text ? { date: dateOf(raw?.date), text } : null;
};
export const normalizeInstitution = (raw, index = -1) => {
  const name = oneLine(raw?.name, FIELD_MOST.name);
  if (!name) return null;
  const record = { id: oneLine(raw.id, 60) || (index >= 0 ? `inst-${index}-${slug(name)}` : `inst-${Date.now().toString(36)}-${slug(name)}`), name, kind: kindOf(raw.kind) || "other" };
  for (const key of TEXT_FIELDS) record[key] = key === "rules" || key === "powers" ? block(raw[key], FIELD_MOST[key]) : oneLine(raw[key], FIELD_MOST[key]);
  record.status = INSTITUTION_STATUSES.includes(fold(raw.status)) ? fold(raw.status) : "active";
  record.founded = dateOf(raw.founded);
  record.deeds = list(raw.deeds).map(normalizeDeed).filter(Boolean).slice(-GOVERNMENT_MOST.deeds);
  record.quiet = dateOf(raw.quiet);
  // Whether it acts on its own every period (the default), or only when he orders it: an adviser such as a law
  // office, never owed an outcome and never marked quiet ("fix them all", HazePURPLEx, 2026-12-10).
  record.alone = readAlone(raw.alone) ?? true;
  // Whose it is, in a game played as one person, who may lead more than one country, or another one later. (A country's own has none.)
  const country = oneLine(raw.country, 120);
  if (country) record.country = country;
  return record;
};
export const normalizeGovernment = (raw) => {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const seen = new Set();
  const institutions = list(source.institutions).map((entry, index) => normalizeInstitution(entry, index))
    .filter((entry) => entry && !seen.has(fold(entry.name)) && seen.add(fold(entry.name)))
    .slice(0, GOVERNMENT_MOST.institutions);
  return { institutions };
};
// Which bodies are his to found, change and set to work: null where he plays a country, whose all of them are. One person has those of
// the countries he leads by their own record, as he has their laws (directLawCountries), his home's first: { countries, has(entry) }.
// (The owner, 2026-12-27: "Let me found them if I lead a country".) A body with no country on it, a scenario's, is any leader's.
export const governmentHand = (world, player) => {
  if (!playerIsPerson(world, player)) return null;
  const countries = directLawCountries(world, [player]);
  const now = (name) => fold(countryNow(world, unThe(name)) || unThe(name));
  const find = (name) => countries.find((one) => now(one) === now(name)) || "";
  return { countries, find, has: (entry) => countries.length > 0 && (!entry?.country || Boolean(find(entry.country))) };
};
// The government as it is his: only the bodies in his hand.
export const governmentInHand = (world, player, hand = governmentHand(world, player)) => {
  const g = normalizeGovernment(world?.government);
  return hand ? { institutions: g.institutions.filter(hand.has) } : g;
};
// One country's bodies, in a game played as one person. (One with no country on it is the first's he leads, or his home's.)
export const bodiesOf = (world, player, place, hand = governmentHand(world, player)) => {
  const now = (name) => fold(countryNow(world, unThe(name)) || unThe(name));
  const first = hand?.countries[0] || world?.person?.home || "";
  return { institutions: normalizeGovernment(world?.government).institutions.filter((entry) => now(entry.country || first) === now(place)) };
};
export const keepsGovernment = (world) => normalizeGovernment(world?.government).institutions.length > 0;
// The card a name means: its whole name first, then the ONE card a short form of it names, either way round ("Treasury"
// for "The Treasury", "The Treasury" for "The Treasury of New Republica", "RIS" for "Republic Intelligence Service
// (RIS)"). Only the exact name matched, so "update | name: Treasury" was dropped and the card marked quiet, and
// "add | name: Treasury" made a second card (review, 2026-12-10). `polity`: the player's state, whose name a short
// form leaves out.
const formsOf = (name, polity) => new Set([fold(unThe(name)), ...shortNamesOf(name, polity).map(fold)]);
const resolveInstitution = (institutions, name, polity = "") => {
  const wanted = fold(name);
  if (!wanted) return null;
  const exact = institutions.find((entry) => fold(entry.name) === wanted);
  if (exact) return exact;
  const own = fold(unThe(name));
  const mine = formsOf(name, polity);
  const matches = institutions.filter((entry) => formsOf(entry.name, polity).has(own) || mine.has(fold(unThe(entry.name))));
  return matches.length === 1 ? matches[0] : null;
};
export const findInstitution = (government, name, { polity = "" } = {}) => resolveInstitution(normalizeGovernment(government).institutions, name, polity);

// The name a new body of `country` goes by, where another country's has the name already: "The Cabinet of France".
const nameIn = (name, country, taken) => (country && taken?.country && fold(taken.country) !== fold(country) ? `${oneLine(name, 80)} of ${withThe(country)}` : name);

// --- The panel's own edits ---------------------------------------------------------------------------

// The card already on the cards that `values` would be named onto, other than its own (by id): a rename onto another
// card's name overwrote that card (review, 2026-12-10). null where the name is free.
export const institutionNameTaken = (government, values) => {
  const g = normalizeGovernment(government);
  const other = g.institutions.filter((entry) => !(values?.id && entry.id === values.id));
  const own = values?.id ? g.institutions.find((entry) => entry.id === values.id) : null;
  const taken = resolveInstitution(other, values?.name);
  // A new card under a name already there is that card, edited (as before); only a rename is refused.
  return taken && own && fold(own.name) !== fold(values?.name) ? taken : null;
};
export const withInstitution = (government, values) => {
  const g = normalizeGovernment(government);
  const made = normalizeInstitution(values);
  if (!made) return g;
  if (!values?.id) made.name = nameIn(made.name, made.country, g.institutions.find((entry) => fold(entry.name) === fold(made.name)));
  // By its id first; only a card without one is found by its name.
  const byId = values?.id ? g.institutions.findIndex((entry) => entry.id === values.id) : -1;
  if (byId >= 0 && institutionNameTaken(g, values)) return g;
  const at = byId >= 0 ? byId : g.institutions.findIndex((entry) => fold(entry.name) === fold(made.name));
  if (at < 0 && g.institutions.length >= GOVERNMENT_MOST.institutions) return g;
  const institutions = at < 0 ? [...g.institutions, made] : g.institutions.map((entry, index) => (index === at ? { ...made, id: entry.id, deeds: entry.deeds, quiet: made.powers !== entry.powers || made.status !== entry.status || made.alone !== entry.alone ? "" : entry.quiet } : entry));
  return normalizeGovernment({ institutions });
};
export const withoutInstitution = (government, id) => {
  const g = normalizeGovernment(government);
  return { institutions: g.institutions.filter((entry) => entry.id !== id) };
};

// --- Lines from the Advisor and the time skip ---------------------------------------------------------
//
//   [GOVERNMENT] add | name: The High Court | kind: court | head: Judge Ruth Bader | status: active | powers: … | needs: …
//   [GOVERNMENT] update | name: The Treasury | deed: published the 2016 budget | status: active
//   [GOVERNMENT] remove | name: The Old Council
// A time skip writes the same without the tag, starting "government": "government update | name: … | deed: …".

const TAGGED = taggedLine("GOVERNMENT");
const SKIP_LINE = wordLine("government");
// The ops, and the words the AI writes for them ("create", "establish": add) (review, 2026-12-10).
const OP_OF = { add: "add", update: "update", remove: "remove", deed: "deed", create: "add", found: "add", new: "add", establish: "add" };
const opOf = (value) => OP_OF[fold(value).replace(/[^a-z]/g, "")] || "";
// `institution:`, `body:` and `title:` are its name too (review, 2026-12-10).
const KEY_OF = { institution: "name", body: "name", title: "name", leader: "head", chief: "head", members: "officials", judges: "officials", staff: "officials", power: "powers", may: "powers", needsyou: "needs", needshim: "needs", text: "rules", procedure: "rules", state: "country", place: "country", of: "country", type: "kind", did: "deed", deeds: "deed", date: "date", note: "notes", onitsown: "alone", actsalone: "alone", actsonitsown: "alone", own: "alone" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_OF[flat] || flat;
};
// A value without the emphasis around it ("name: **The Treasury**"), and a word value without its full stop
// ("status: Active.") (review, 2026-12-10).
const valueOf = (key, raw) => {
  const value = String(raw).trim().replace(/^[*_`"“]+|[*_`"”]+$/g, "").trim();
  return ["status", "kind", "alone"].includes(key) ? value.replace(/[.;,!]+$/, "").trim() : value;
};
const readLine = (body) => {
  const [head, ...parts] = String(body).replace(/[`*_]+\s*$/, "").split("|");
  // "update: The Treasury | …" is the op and the name (review, 2026-12-10).
  const headed = head.trim().match(/^([A-Za-z]+)\s*:\s*(.*)$/);
  const words = (headed && (opOf(headed[1]) || keyOf(headed[1]) === "name") ? headed[2] : head).trim().split(/\s+/).filter(Boolean);
  let op = headed && opOf(headed[1]) ? opOf(headed[1]) : opOf(words[0]) ? opOf(words.shift()) : "";
  const fields = {};
  const bare = [];
  for (const part of parts) {
    const colon = part.indexOf(":");
    if (colon < 0) {
      if (part.trim()) bare.push(part.trim());
      continue;
    }
    const key = keyOf(part.slice(0, colon));
    if (key) fields[key] = valueOf(key, part.slice(colon + 1));
  }
  while (bare.length && opOf(bare[0])) op = op || opOf(bare.shift());
  if (!fields.name) fields.name = valueOf("name", words.join(" ").replace(/^:\s*/, "").trim() || bare.shift() || "");
  return { op: op || "update", fields };
};
export const readGovernmentLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    // A time skip's line that kept the Advisor's tag ("[GOVERNMENT] update | …") is read too (review, 2026-12-10).
    const match = line.match(tagged ? TAGGED : SKIP_LINE) || (tagged ? null : line.match(TAGGED));
    if (!match) continue;
    const op = readLine(lineBody(match[1]));
    if (op.fields.name) ops.push(op);
  }
  return ops;
};
export const withoutGovernmentLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n")
  .filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// `skip`: a time skip's lines change the deeds, status, head and officials of those on the cards and remove nobody;
// one an event founds by name is added (an add line), at most GOVERNMENT_SKIP_ADDS_MOST a skip. { government, changed, notes }
const SKIP_FIELDS = Object.freeze(["status", "head", "officials"]);
// `hand`: one person's (governmentHand): a body of a country he doesn't lead is neither founded nor changed; `refused` says so.
export const applyGovernmentOps = (government, ops, { date = "", skip = false, polity = "", hand = null, most = GOVERNMENT_SKIP_ADDS_MOST } = {}) => {
  let g = normalizeGovernment(government);
  const notes = [];
  const refused = [];
  let added = 0;
  for (const { op, fields } of list(ops)) {
    // An add for a name a card already goes by is that card (resolveInstitution): never a second one.
    let found = findInstitution(g, fields.name, { polity });
    const country = hand ? (fields.country ? hand.find(fields.country) : hand.countries[0] || "") : "";
    // (Another country's of that name is left as it is: this one is founded beside it.)
    const name = op === "add" && country && (fields.country || !hand.has(found)) ? nameIn(fields.name, country, found) : fields.name;
    if (name !== fields.name) found = g.institutions.find((entry) => fold(entry.name) === fold(name)) || null;
    if (hand && (found ? !hand.has(found) : op === "add" && !country)) {
      refused.push(`${oneLine(fields.name, 60)} was not ${op === "add" && !found ? "set up" : "changed"}: you don't lead ${withThe(found?.country || oneLine(fields.country, 60) || "a country")}.`);
      continue;
    }
    if (op === "remove") {
      if (skip || !found) continue;
      g = withoutInstitution(g, found.id);
      notes.push(`${found.name} removed`);
      continue;
    }
    // Only an add makes a new card: an update for a name the cards do not have would make a second one.
    if (!found && op !== "add") {
      if (!skip) notes.push(`${oneLine(fields.name, 60)}: not on the cards (an add line makes a new one)`);
      continue;
    }
    if (!found && skip && added >= most) continue;
    const next = found ? { ...found } : { name, status: "active", founded: date, deeds: [], ...(country ? { country } : {}) };
    const allowed = skip && found ? SKIP_FIELDS : ["kind", ...TEXT_FIELDS, "status", "founded", "alone"];
    for (const key of allowed) {
      if (fields[key] === undefined) continue;
      if (key === "alone") {
        const alone = readAlone(fields.alone);
        if (alone !== null) next.alone = alone;
        continue;
      }
      if (key === "status" && !INSTITUTION_STATUSES.includes(fold(fields[key]))) continue;
      if (key === "kind" && !kindOf(fields[key])) continue;
      next[key] = fields[key];
    }
    // Planned and made real, or sent new powers: its silence before no longer stands.
    if (found && (next.status !== found.status || next.powers !== found.powers || next.alone !== found.alone)) next.quiet = "";
    if (found && found.status === "planned" && next.status === "active" && !next.founded) next.founded = date;
    // One still being set up has no founding date of its own yet.
    if (next.status === "planned" && fields.founded === undefined) next.founded = "";
    const deed = oneLine(fields.deed, 300);
    if (deed) next.deeds = [...list(next.deeds), { date: dateOf(fields.date) || date, text: deed }];
    const before = JSON.stringify(g);
    g = normalizeGovernment({ institutions: found ? g.institutions.map((entry) => (entry.id === found.id ? { ...next, id: found.id } : entry)) : [...g.institutions, next] });
    if (JSON.stringify(g) === before) continue;
    if (!found) added += 1;
    notes.push(found ? `${found.name}${deed ? `: ${deed}` : " updated"}` : `${next.name} set up`);
  }
  return { government: g, changed: notes.length > 0, notes, refused };
};
export const fileGovernmentReply = (world, reply, { date = "", polity = "" } = {}) => {
  const ops = readGovernmentLines(reply, { tagged: true });
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const hand = governmentHand(world, polity);
  if (hand && !hand.countries.length) {
    return { world, changed: false, notes: [], reply: [withoutGovernmentLines(reply),
      "No institution was changed. You can found a country's institutions once you lead it."].filter(Boolean).join("\n") };
  }
  const applied = applyGovernmentOps(world?.government, ops, { date, polity: hand ? hand.countries[0] : polity, hand });
  const changed = JSON.stringify(applied.government) !== JSON.stringify(normalizeGovernment(world?.government));
  return { world: changed ? { ...world, government: applied.government } : world, changed, notes: applied.notes, reply: [withoutGovernmentLines(reply), ...applied.refused].filter(Boolean).join("\n") };
};

// --- A time skip ----------------------------------------------------------------------------------

// What acts in a period: an active institution, but a charter, which is a text and not a body, and one that acts
// only when he orders it.
const works = (entry) => entry.status === "active" && entry.kind !== "charter";
const acts = (entry) => works(entry) && entry.alone !== false;
// Does `text` name it, as a whole name (never inside another word)?
const wholeName = (text, name) => {
  const wanted = oneLine(name, 120);
  if (wanted.length < 3) return false;
  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "iu").test(String(text ?? ""));
};
// What the news calls one besides its whole name: without "The", without its owner ("The Lord Protector's Council of
// State": "Council of State"), without the player's state, after it or before it ("The Cabinet of New Republica",
// "The New Republica Senate": "Cabinet", "Senate"), without a note in brackets, and by the capitals in that note ("Republic
// Intelligence Service (RIS)": "RIS"). In game 22 (HazePURPLEx, 2026-12-10) the week's news said "the Cabinet" and the
// period was filed as no word from it; the owner of more than one word, the state before the name and the capitals
// were added by the review of 2026-12-10.
const escaped = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
// Capitals alone ("RIS", "MI6"): matched as written, never inside a word ("ris", "Paris").
const ACRONYM = /^\p{Lu}[\p{Lu}\p{N}&]+$/u;
const shortNamesOf = (name, polity = "") => {
  const out = new Set();
  const add = (value) => {
    const v = oneLine(value, 120).replace(/^the\s+/i, "");
    if ((v.length >= 4 || ACRONYM.test(v)) && fold(v) !== fold(name)) out.add(v);
  };
  const place = oneLine(polity, 80);
  const unplaced = (value) => (place
    ? value.replace(new RegExp(`\\s+(?:of|for)\\s+(?:the\\s+)?${escaped(place)}$`, "i"), "").replace(new RegExp(`^(?:the\\s+)?${escaped(place)}(?:['’]s)?\\s+`, "i"), "")
    : value);
  const bare = unThe(name);
  const unowned = bare.replace(/^(?:\S+\s+){0,3}?\S+['’]s\s+/, "");
  const unbracketed = (value) => value.replace(/\s*\([^)]*\)\s*$/, "");
  for (const value of [bare, unowned]) for (const form of [value, unbracketed(value)]) { add(form); add(unplaced(form)); }
  const capitals = bare.match(/\(([^)]*)\)\s*$/)?.[1].replace(/\./g, "").trim() || "";
  if (ACRONYM.test(capitals)) out.add(capitals);
  return [...out];
};
// Does `text` say this short name: capitals as written, any other as a whole name.
const saysShort = (text, short) => (ACRONYM.test(short)
  ? new RegExp(`(?<![\\p{L}\\p{N}])${escaped(short)}(?![\\p{L}\\p{N}])`, "u").test(String(text ?? ""))
  : wholeName(text, short));
const eventText = (event) => `${event?.title ?? ""}\n${event?.description ?? ""}`;
// Is the event about the player: marked so, or naming his state.
const aboutHim = (event, polity = "") => event?.playerRelated === true || Boolean(polity && wholeName(eventText(event), polity));
// Does the event name it, in news about him? Every state has a supreme court and a cabinet ("Modi's Cabinet Approves
// ...", "The Supreme Court of India rules..."): a whole name too counted in any country's news, and marked his heard
// (review, 2026-12-10). A name with his state in it is about him wherever it is said, as the event then names his state.
const namesIt = (text, entry, polity = "") => wholeName(text, entry.name) || shortNamesOf(entry.name, polity).some((short) => saysShort(text, short));
const namedIn = (event, entry, polity = "") => aboutHim(event, polity) && namesIt(eventText(event), entry, polity);
// The titles a head is written with ("President Kim", "Prime Minister Ruth Bader"): the news names the person without
// them, and a head that is only a title ("The President") names nobody (review, 2026-12-10).
const TITLES = /^(?:(?:the|deputy|vice|acting|chief|grand|high|lord|first|prime|foreign|interior|finance|defen[cs]e|home|state|supreme|attorney|surgeon)\s+)*(?:president|prime\s+minister|premier|minister|secretary|chancellor|judge|justice|dr\.?|doctor|prof\.?|professor|general|admiral|colonel|captain|marshal|commander|lady|sir|dame|lord|baron|count|duke|mr\.?|mrs\.?|ms\.?|governor|director|speaker|senator|ambassador|commissioner|protector|king|queen|prince|princess|emperor|empress|chairman|chairwoman|chair|head|leader|mayor|general\s+secretary)\b\.?\s*/i;
const untitled = (name) => {
  let rest = oneLine(name, 120);
  for (let i = 0; i < 3 && TITLES.test(rest); i += 1) rest = rest.replace(TITLES, "").trim();
  return rest;
};
// Who leads it, as the news names people: "ATLAS, head of government" is ATLAS; "Larry Page and Sergey Brin" are two;
// "Prime Minister Ruth Bader" is Ruth Bader. Never the player himself (`player`), who is named in all his news.
const leadersOf = (entry, player = "") => oneLine(entry.head, 120).split(/,|;|\(/)[0].split(/\s+and\s+|\s*&\s*/)
  .map((name) => untitled(name.trim())).filter((name) => name.length >= 3 && !(player && fold(name) === fold(player)));
// The news tells the week's work by who did it ("Musk's energy directorate", "Sable swore in the cohort"). Its
// leader named in an event about the player is the institution heard, where that leader leads no other one: the
// whole name, or the surname with its capital ("Musk", "Lee", never "gates"; three letters were too few before the
// review of 2026-12-10).
const saysLeader = (text, leaders) => leaders.some((name) => {
  if (wholeName(text, name)) return true;
  const last = name.split(/\s+/).at(-1);
  return last !== name && last.length >= 3 && /^\p{Lu}\p{Ll}/u.test(last)
    && new RegExp(`(?<![\\p{L}\\p{N}])${escaped(last)}(?![\\p{L}\\p{N}])`, "u").test(text);
});
const ledIn = (event, entry, leaders, polity = "") => aboutHim(event, polity) && leaders.length > 0 && saysLeader(eventText(event), leaders);
// Each leader of one institution only, among `entries`: entry => its own leaders.
const soleLeadersOf = (entries, player = "") => {
  const leading = new Map();
  for (const entry of entries) for (const name of leadersOf(entry, player)) leading.set(fold(name), (leading.get(fold(name)) || 0) + 1);
  return (entry) => leadersOf(entry, player).filter((name) => leading.get(fold(name)) === 1);
};
const NEWS_MOST = 90;
const headline = (value) => {
  const text = oneLine(value, 400);
  if (text.length <= NEWS_MOST) return text;
  const cut = text.slice(0, NEWS_MOST - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 40 ? cut.lastIndexOf(" ") : cut.length).replace(/[\s,;:]+$/, "")}…`;
};
// The sentence of an event that names it (its title first), or the title where none does alone.
const sentenceNaming = (event, entry, leaders, polity = "") => {
  const sentences = [oneLine(event?.title, 400), ...oneLine(event?.description, 2000).split(/(?<=[.!?])\s+(?=[\p{Lu}"“])/u)].filter(Boolean);
  return sentences.find((sentence) => namesIt(sentence, entry, polity)) || sentences.find((sentence) => saysLeader(sentence, leaders)) || oneLine(event?.title, 400);
};
// After a skip, of the cards as the period found them (`before`): the skip's lines filed; every planned one made real
// (founded on `date`, "they become real overnight"); and each active one the period left without a word (no line of
// its own, no event naming it) marked quiet, to be named first to the next skip. { world, notes, heard, quiet, founded }
// `player`: his own name, which leads nothing in the news (ledIn). `hand`: one person's, whose other bodies stand as they are.
export const settleGovernment = (world, { before = world?.government, lines = [], events = [], date = "", polity = "", player = "", hand = null } = {}) => {
  const ops = readGovernmentLines(list(lines).map(String).join("\n"), { tagged: false });
  const filed = applyGovernmentOps(world?.government, ops, { date, skip: true, polity, hand, most: ruleNumber(world, "n-bodies") });
  let g = filed.government;
  const was = normalizeGovernment(before).institutions;
  if (!g.institutions.length) return { world, notes: filed.notes, heard: [], quiet: [], founded: [] };
  // The cards the lines name, by any name a card goes by (resolveInstitution): "Treasury" is The Treasury's line.
  const named = new Set(ops.map((op) => resolveInstitution(g.institutions, op.fields.name, polity)?.id).filter(Boolean));
  const heard = [];
  const quiet = [];
  const founded = [];
  // Each leader of one institution only (government.js ledIn).
  const soleLeaders = soleLeadersOf(g.institutions.filter(works), player);
  g = normalizeGovernment({ institutions: g.institutions.map((entry) => {
    if (hand && !hand.has(entry)) return entry;
    const old = was.find((other) => other.id === entry.id || fold(other.name) === fold(entry.name));
    if (entry.status === "planned") {
      founded.push(entry.name);
      return { ...entry, status: "active", founded: entry.founded || date, quiet: "", deeds: entry.deeds.some((deed) => /^set up|^founded/i.test(deed.text)) ? entry.deeds : [...entry.deeds, { date, text: "Set up" }] };
    }
    if (!old || !works(old) || !works(entry)) return entry;
    const lined = named.has(entry.id);
    const news = lined ? null : list(events).find((event) => namedIn(event, entry, polity))
      || list(events).find((event) => ledIn(event, entry, soleLeaders(entry), polity));
    const spoken = lined || Boolean(news);
    // One that acts only on his order owes nothing: never marked quiet, though what the news shows of it is kept.
    const owes = acts(old) && acts(entry);
    if (spoken) heard.push(entry.name);
    else if (owes) quiet.push(entry.name);
    // Heard only in the news, with no line of its own: the event goes on its card, so its record shows what it did:
    // the sentence that names it, not the headline of a week that names six (review, 2026-12-10).
    const title = news ? headline(sentenceNaming(news, entry, soleLeaders(entry), polity)) : "";
    const deeds = title && !entry.deeds.some((deed) => deed.text === `In the news: ${title}`)
      ? [...entry.deeds, { date: dateOf(news.date) || date, text: `In the news: ${title}` }].slice(-GOVERNMENT_MOST.deeds)
      : entry.deeds;
    return { ...entry, deeds, quiet: spoken || !owes ? "" : DATE.test(date) ? date : entry.quiet };
  }) });
  const next = { ...world, government: g };
  return { world: JSON.stringify(g) === JSON.stringify(normalizeGovernment(world?.government)) ? world : next, notes: filed.notes, heard, quiet, founded };
};

// --- What the AI is told ----------------------------------------------------------------------------

const KIND_LABEL = { charter: "Charter", court: "Court", register: "Register", treasury: "Treasury", "foreign office": "Foreign office", legislature: "Legislature", ministry: "Ministry", agency: "Agency", council: "Council", other: "Institution" };
const clip = (value, most) => (value.length > most ? `${value.slice(0, most - 1).trimEnd()}…` : value);
const cardLines = (entry, { full = true, deeds = 2, several = false } = {}) => [
  `- ${entry.name} (${KIND_LABEL[entry.kind]}${entry.status !== "active" ? `, ${entry.status.toUpperCase()}` : ""}${entry.founded ? `, since ${entry.founded}` : ""})${entry.head ? `, led by ${entry.head}` : ""}${entry.officials ? `; ${entry.officials}` : ""}.`,
  several && entry.country ? `  A body of ${withThe(entry.country)}.` : "",
  entry.powers ? `  May decide or do alone: ${full ? entry.powers.replace(/\n/g, " ") : clip(entry.powers.replace(/\n/g, " "), 500)}` : "",
  entry.needs ? `  Needs his own word for: ${full ? entry.needs : clip(entry.needs, 300)}` : "",
  entry.rules ? `  How it works: ${full ? entry.rules.replace(/\n/g, "\n  ") : clip(entry.rules.replace(/\n/g, " "), 600)}` : "",
  full && entry.notes ? `  Notes: ${entry.notes}` : "",
  entry.alone === false && entry.status === "active" ? "  Acts only when he orders it: never on its own, and owes no outcome of its own." : "",
  entry.quiet && entry.status === "active" ? `  Nothing came of it in the time skip to ${entry.quiet}.` : "",
  deeds && entry.deeds.length ? `  Lately: ${entry.deeds.slice(-deeds).map((deed) => `${deed.date ? `${deed.date} ` : ""}${deed.text}`).join("; ")}` : "",
].filter(Boolean);

const ADVISOR_GRAMMAR = [
  "To change them, add one line per change at the end of the reply (the game files it and takes it out of what is shown):",
  "[GOVERNMENT] <add|update|remove> | name: <name> | field: value | field: value",
  `Fields: kind (${INSTITUTION_KINDS.join(", ")}), head, officials (who sits in it), powers (what it may decide or do alone), needs (what waits for his own word), rules (how it works: its procedure, or a charter's articles), status (planned, active, suspended or abolished), founded (a date), alone (yes: it acts on its own every period; no: only when he orders it, like a law office that drafts on request), notes, deed (something it just did, a few words).`,
  "Keep the cards up to date yourself, without being asked: when he sets one up, add it (status: active when it exists now, planned when it is to be built: the next time skip makes it real); when one acts in the story, write its deed; when he changes what one may do, update it. Use their names exactly as the cards have them, and never add one that is already there.",
  "Each acts on its own within its powers, never beyond them: what its card says needs his word waits for it.",
].join("\n");

// One person who leads a country (`hand`, governmentHand) and has set up none there: only the way to found the first is told, and
// from then on all of it. Leading none he is told of no line, as fileGovernmentReply refuses it, and of the bodies only
// where the game holds some.
const FIRST_BODY = [
  "When he asks for one, set it up yourself in the same reply, never by sending him to a screen, with a line at the end (the game files it and takes it out of what is shown):",
  `[GOVERNMENT] add | name: <name> | kind: <${INSTITUTION_KINDS.join(", ")}> | status: <active, or planned when it is still to be built> | head: <who> | officials: <who sits in it> | powers: <what it may do alone> | needs: <what waits for his word> | rules: <how it works>`,
].join("\n");
export const advisorGovernmentBlock = (government, { player = "", hand = null } = {}) => {
  const g = normalizeGovernment(government);
  const heading = `[${player ? `${player}'s` : "His"} Government: Its Own Bodies, Kept by the Game]`;
  const mine = hand ? g.institutions.filter(hand.has) : g.institutions, rest = g.institutions.filter((entry) => !mine.includes(entry));
  const others = rest.length ? ["Not his to found or change, as he doesn't lead their country; no line does:", rest.flatMap((entry) => cardLines(entry, { several: true })).join("\n")] : [];
  if (hand && !hand.countries.length) return rest.length ? [heading, ...others].join("\n\n") : "";
  const where = hand ? `${hand.countries.map(withThe).join(", ")}` : "";
  const several = hand?.countries.length > 1 ? `He leads more than one country: a body of any but ${withThe(hand.countries[0])} is added with country: <its full name>.` : "";
  if (hand && !mine.length) return [heading, `The bodies of the state he leads, ${where} (a cabinet, a council, courts, a treasury...), on his Power screen, not the international institutions. He has set up none yet.\n${FIRST_BODY}`, several, ...others].filter(Boolean).join("\n\n");
  return [
    heading,
    // In game 22 (HazePURPLEx, 2026-12-10), asked to make his advisors "valid institutions", the Advisor wrote charters
    // for the international Institutions workspace and told him to found them there by hand.
    `These are his state's own bodies at home (a cabinet, a council, courts, a treasury, a legislature...), kept on his ${hand ? "Power" : "Government"} screen. They are not the international institutions (alliances, unions, blocs between powers): when he asks to set up, turn something into, or change one of his own state's bodies, write the [GOVERNMENT] line yourself, in the same reply; never send him to found it by hand.`,
    mine.length ? mine.flatMap((entry) => cardLines(entry, { several: Boolean(several) })).join("\n") : "None set up yet.",
    ADVISOR_GRAMMAR,
    several,
    ...others,
  ].filter(Boolean).join("\n\n");
};

// The skip's view: what each institution is and may do (shortened), which owe an outcome this period (the quiet
// first), which are being set up, and its lines.
// `polity`: the player's state, whose news the institutions' work goes into: one event a period, not one each ("can you
// make it so its all part of 1 event, any republica news?", HazePURPLEx, 2026-12-10).
// What he changed in his government since the last time skip, by his own hand on the Government tab or through the
// Advisor, as the history of changes keeps it (runtime/recordChanges.js): a head appointed, powers given, one suspended
// or set up. The skip was shown only how the cards stand, never that anything changed, so a change of his made no news
// and moved no stat ("Are we certain the government tab changes effect stats", HazePURPLEx, 2026-12-11). As his laws
// are (laws.js lawOrdersText), these are carried out this period.
const SKIP_SOURCES = /^(time skip|intervene|scene)$/i;
export const governmentChangesSinceSkip = (recordChanges, most = 12) => {
  const entries = Array.isArray(recordChanges) ? recordChanges : [];
  let from = 0;
  entries.forEach((entry, index) => { if (SKIP_SOURCES.test(String(entry?.source ?? "").trim())) from = index + 1; });
  return entries.slice(from)
    .filter((entry) => Array.isArray(entry?.sections) && entry.sections.includes("government"))
    // (What the same reply did to his own sheet is not his government's: recordChanges.js `sheet`.)
    .flatMap((entry) => (Array.isArray(entry.notes) ? entry.notes : []).filter((note) => !(Array.isArray(entry.sheet) && entry.sheet.includes(note))).map((note) => oneLine(note, 200)))
    .filter((note) => note && !/^(fortune|[a-z][\w ]*: -?[\d.,]+ → )/i.test(note) && !/ → /.test(note))
    .slice(-most);
};
export const skipGovernmentBlock = (government, { player = "", polity = "", changes = [], hand = null, orders = false } = {}) => {
  const g = normalizeGovernment(government);
  const live = g.institutions.filter((entry) => entry.status !== "abolished");
  const who = player || "the player";
  // One who leads more than one country says whose a new one is.
  const several = hand?.countries.length > 1;
  const whose = several ? ` | country: <${hand.countries.map(withThe).join(" or ")}>` : "";
  // One person who leads a country and has set up none there: what an Action of his founds is kept all the same.
  if (!live.length) return hand?.countries.length && orders ? [`[${who}'s Government: Its Institutions]`,
    `${who} leads ${hand.countries.map(withThe).join(" and ")} and has set up no body of state there yet (a council, a court, a treasury…). When an Action of his has one set up, write a characterUpdates line for it: government add | name: <name> | kind: <${INSTITUTION_KINDS.join(", ")}> | head: <who leads it>${whose}.`].join("\n") : "";
  const state = (hand ? withThe(hand.countries[0] || "") : polity) || `${who}'s state`;
  const working = live.filter(acts).sort((a, b) => Number(Boolean(b.quiet)) - Number(Boolean(a.quiet)));
  const planned = live.filter((entry) => entry.status === "planned");
  return [
    `[${who}'s Government: Its Institutions]`,
    live.flatMap((entry) => cardLines(entry, { full: false, deeds: 1, several })).join("\n"),
    working.length ? `AT WORK THIS PERIOD: ${working.length === live.length ? "every one above" : working.map((entry) => entry.name).join("; ")}. Each works on its own within its powers, and every one gets an outcome or a step forward this period (a ruling, a vote, a budget, a reply to a power, a register opened…); anything its card says needs ${who}'s word waits for it. ${working.filter((entry) => entry.quiet).map((entry) => `${entry.name}: nothing came of it last period, answer it first.`).join(" ")}`.trim() : "",
    planned.length ? `BEING SET UP: ${planned.map((entry) => entry.name).join("; ")}: each is founded this period.` : "",
    changes.length ? `CHANGED BY ${who.toUpperCase()} SINCE THE LAST PERIOD: ${changes.join("; ")}. Each is his decision, carried out this period: show it taking effect in the government's event, how it is received, and what it changes, the stats it touches included (as below).` : "",
    working.length || changes.length ? STAT_EFFECT_RULE("an institution's") : "",
    working.length || planned.length ? `ONE EVENT FOR ALL OF IT: everything these institutions do this period, foundings included, goes into ONE event of ${state}'s news for the period, titled by its biggest story (like "Senate Passes the Grain Act", never a bare "${state} This Week"), the most important first and one sentence for each, every institution named exactly as above, carrying every consequence of what they did. Never an event of its own for each; only something that shakes the world (a ruling that topples a minister, a vote against ${who}) may stand as its own event.` : "",
    `When an event of this period has one of them act, change head or members, or be suspended, write a characterUpdates line for it, using its name exactly as above: government update | name: <name> | deed: <what it did, a few words> | status: <active, suspended or abolished> | head: <who leads it now>. Give only what changed. When an event has ${who} set up a new institution by name, add it: government add | name: <name> | kind: <${INSTITUTION_KINDS.join(", ")}> | head: <who leads it>${whose}. At most ${GOVERNMENT_SKIP_ADDS_MOST} a period, never one already listed. Never remove one.`,
  ].filter(Boolean).join("\n");
};

// One of them, talking to the player (a channel of its name): its own card.
export const speakerGovernmentBlock = (government, speaker) => {
  const entry = findInstitution(government, speaker);
  if (!entry) return "";
  return [`[${entry.name}: Its Own Card, as the Game Keeps It]`, `You speak for ${entry.name}, as its card says: what it may decide or do alone, and what waits for his word.`, ...cardLines(entry, { deeds: 5 })].join("\n");
};

// Who the time skip's player focus may draw on (AI/playerFocus.js).
export const institutionsAtWork = (government) => normalizeGovernment(government).institutions.filter(acts);


// Is this event his government's news for the period (the one event the skip is told to put all their work in)? It
// names at least two of his institutions (or the only one he has). The timeline's filler gate spares it
// (gameplay.js spareForFocus): a slow week of routine work is still the week's news, and the one event carries every
// institution's consequences, so losing it would lose them all ("what do you think we should do", HazePURPLEx,
// 2026-12-10).
export const isGovernmentNews = (government, event, { polity = "", player = "" } = {}) => {
  // Counted among those the skip is asked to report (at work on their own) and those being set up: a suspended body, a
  // charter or one that acts only on his order is no reason for the event, nor a reason it needs two (review, 2026-12-10).
  const counted = normalizeGovernment(government).institutions.filter((entry) => acts(entry) || entry.status === "planned");
  if (!counted.length || !event) return false;
  // Named, or told by its leader (ledIn).
  const soleLeaders = soleLeadersOf(counted.filter(works), player);
  const named = counted.filter((entry) => namedIn(event, entry, polity) || ledIn(event, entry, soleLeaders(entry), polity)).length;
  return named >= Math.min(2, counted.length);
};

// The institutions the period's events name (namedIn: whole name anywhere, a short one in news about him), for the
// circle: whoever leads or sits in one of them was at work in it (runtime/circle.js settleCircleWork).
export const institutionsNamedIn = (government, events, { polity = "" } = {}) =>
  normalizeGovernment(government).institutions.filter((entry) => entry.status === "active" && list(events).some((event) => namedIn(event, entry, polity)));
