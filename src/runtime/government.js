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

import { lineBody, taggedLine, wordLine } from "./recordLine.js";
export const INSTITUTION_KINDS = Object.freeze(["charter", "court", "register", "treasury", "foreign office", "legislature", "ministry", "agency", "council", "other"]);
export const INSTITUTION_STATUSES = Object.freeze(["planned", "active", "suspended", "abolished"]);
export const GOVERNMENT_MOST = Object.freeze({ institutions: 40, deeds: 30 });
export const GOVERNMENT_SKIP_ADDS_MOST = 2;
const FIELD_MOST = Object.freeze({ name: 80, head: 80, officials: 600, powers: 1500, needs: 800, rules: 3000, notes: 600 });
const TEXT_FIELDS = Object.freeze(["head", "officials", "powers", "needs", "rules", "notes"]);

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const block = (value, most) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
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
export const keepsGovernment = (world) => normalizeGovernment(world?.government).institutions.length > 0;
export const findInstitution = (government, name) => {
  const wanted = fold(name);
  return wanted ? normalizeGovernment(government).institutions.find((entry) => fold(entry.name) === wanted) || null : null;
};

// --- The panel's own edits ---------------------------------------------------------------------------

export const withInstitution = (government, values) => {
  const g = normalizeGovernment(government);
  const made = normalizeInstitution(values);
  if (!made) return g;
  const at = g.institutions.findIndex((entry) => (values?.id && entry.id === values.id) || fold(entry.name) === fold(made.name));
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
const OPS = new Set(["add", "update", "remove", "deed"]);
const KEY_OF = { leader: "head", chief: "head", members: "officials", judges: "officials", staff: "officials", power: "powers", may: "powers", needsyou: "needs", needshim: "needs", text: "rules", procedure: "rules", type: "kind", did: "deed", deeds: "deed", date: "date", note: "notes", onitsown: "alone", actsalone: "alone", actsonitsown: "alone", own: "alone" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_OF[flat] || flat;
};
const readLine = (body) => {
  const [head, ...parts] = String(body).replace(/[`*_]+\s*$/, "").split("|");
  const words = head.trim().split(/\s+/).filter(Boolean);
  let op = OPS.has(fold(words[0])) ? fold(words.shift()) : "";
  const fields = {};
  const bare = [];
  for (const part of parts) {
    const colon = part.indexOf(":");
    if (colon < 0) {
      if (part.trim()) bare.push(part.trim());
      continue;
    }
    const key = keyOf(part.slice(0, colon));
    if (key) fields[key] = part.slice(colon + 1).trim();
  }
  while (bare.length && OPS.has(fold(bare[0]))) op = op || fold(bare.shift());
  if (!fields.name) fields.name = words.join(" ").replace(/^:\s*/, "").trim() || bare.shift() || "";
  return { op: op || "update", fields };
};
export const readGovernmentLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(tagged ? TAGGED : SKIP_LINE);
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
export const applyGovernmentOps = (government, ops, { date = "", skip = false } = {}) => {
  let g = normalizeGovernment(government);
  const notes = [];
  let added = 0;
  for (const { op, fields } of list(ops)) {
    const found = findInstitution(g, fields.name);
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
    if (!found && skip && added >= GOVERNMENT_SKIP_ADDS_MOST) continue;
    const next = found ? { ...found } : { name: fields.name, status: "active", founded: date, deeds: [] };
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
  return { government: g, changed: notes.length > 0, notes };
};
export const fileGovernmentReply = (world, reply, { date = "" } = {}) => {
  const ops = readGovernmentLines(reply, { tagged: true });
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const applied = applyGovernmentOps(world?.government, ops, { date });
  const changed = JSON.stringify(applied.government) !== JSON.stringify(normalizeGovernment(world?.government));
  return { world: changed ? { ...world, government: applied.government } : world, changed, notes: applied.notes, reply: withoutGovernmentLines(reply) };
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
// What the news calls one besides its whole name: without "The", without its owner ("The Protector's Council of
// State": "Council of State") and without the player's state ("The Cabinet of New Republica": "Cabinet"). In game 22
// (HazePURPLEx, 2026-12-10) the week's news said "the Cabinet" and the period was filed as no word from it.
const shortNamesOf = (name, polity = "") => {
  const out = new Set();
  const add = (value) => {
    const v = oneLine(value, 120).replace(/^the\s+/i, "");
    if (v.length >= 4 && fold(v) !== fold(name)) out.add(v);
  };
  const place = oneLine(polity, 80);
  const unplaced = (value) => (place ? value.replace(new RegExp(`\\s+(?:of|for)\\s+(?:the\\s+)?${place.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"), "") : value);
  const bare = oneLine(name, 120).replace(/^the\s+/i, "");
  const unowned = bare.replace(/^\S+['’]s\s+/, "");
  // And without a note in brackets: "The Shield (Republic Intelligence)" is "the Shield" in the news.
  const unbracketed = (value) => value.replace(/\s*\([^)]*\)\s*$/, "");
  for (const value of [bare, unowned, unplaced(bare), unplaced(unowned)]) { add(value); add(unbracketed(value)); }
  return [...out];
};
// Does the event name it? Its whole name anywhere; a short name only in an event about the player, since every state
// has a cabinet ("Modi's Cabinet Approves...").
const namedIn = (event, entry, polity = "") => {
  const text = `${event?.title ?? ""}\n${event?.description ?? ""}`;
  if (wholeName(text, entry.name)) return true;
  const ours = event?.playerRelated === true || (polity && wholeName(text, polity));
  return Boolean(ours) && shortNamesOf(entry.name, polity).some((short) => wholeName(text, short));
};
// Who leads it, as the news names people: "ATLAS, head of government" is ATLAS; "Larry Page and Sergey Brin" are two.
const leadersOf = (entry) => oneLine(entry.head, 120).split(/,|;|\(/)[0].split(/\s+and\s+|\s*&\s*/).map((name) => name.trim()).filter((name) => name.length >= 3);
// The news tells the week's work by who did it ("Musk's energy directorate", "Sable swore in the cohort"). Its
// leader named in an event about the player is the institution heard, where that leader leads no other one: the
// whole name, or the surname with its capital ("Musk", never "gates").
const ledIn = (event, entry, leaders, polity = "") => {
  const ours = event?.playerRelated === true || (polity && wholeName(`${event?.title ?? ""}\n${event?.description ?? ""}`, polity));
  if (!ours || !leaders.length) return false;
  const text = `${event?.title ?? ""}\n${event?.description ?? ""}`;
  return leaders.some((name) => {
    if (wholeName(text, name)) return true;
    const last = name.split(/\s+/).at(-1);
    return last !== name && last.length >= 4 && /^\p{Lu}/u.test(last)
      && new RegExp(`(?<![\\p{L}\\p{N}])${last.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u").test(text);
  });
};
const NEWS_MOST = 90;
const headline = (value) => {
  const text = oneLine(value, 400);
  if (text.length <= NEWS_MOST) return text;
  const cut = text.slice(0, NEWS_MOST - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 40 ? cut.lastIndexOf(" ") : cut.length).replace(/[\s,;:]+$/, "")}…`;
};
// After a skip, of the cards as the period found them (`before`): the skip's lines filed; every planned one made real
// (founded on `date`, "they become real overnight"); and each active one the period left without a word (no line of
// its own, no event naming it) marked quiet, to be named first to the next skip. { world, notes, heard, quiet, founded }
export const settleGovernment = (world, { before = world?.government, lines = [], events = [], date = "", polity = "" } = {}) => {
  const filed = applyGovernmentOps(world?.government, readGovernmentLines(list(lines).map(String).join("\n"), { tagged: false }), { date, skip: true });
  let g = filed.government;
  const was = normalizeGovernment(before).institutions;
  if (!g.institutions.length) return { world, notes: filed.notes, heard: [], quiet: [], founded: [] };
  const named = new Set(readGovernmentLines(list(lines).map(String).join("\n"), { tagged: false }).map((op) => fold(op.fields.name)));
  const heard = [];
  const quiet = [];
  const founded = [];
  // Each leader of one institution only (government.js ledIn).
  const leading = new Map();
  for (const entry of g.institutions.filter(works)) for (const name of leadersOf(entry)) leading.set(fold(name), (leading.get(fold(name)) || 0) + 1);
  const soleLeaders = (entry) => leadersOf(entry).filter((name) => leading.get(fold(name)) === 1);
  g = normalizeGovernment({ institutions: g.institutions.map((entry) => {
    const old = was.find((other) => other.id === entry.id || fold(other.name) === fold(entry.name));
    if (entry.status === "planned") {
      founded.push(entry.name);
      return { ...entry, status: "active", founded: entry.founded || date, quiet: "", deeds: entry.deeds.some((deed) => /^set up|^founded/i.test(deed.text)) ? entry.deeds : [...entry.deeds, { date, text: "Set up" }] };
    }
    if (!old || !works(old) || !works(entry)) return entry;
    const lined = named.has(fold(entry.name));
    const news = lined ? null : list(events).find((event) => namedIn(event, entry, polity))
      || list(events).find((event) => ledIn(event, entry, soleLeaders(entry), polity));
    const spoken = lined || Boolean(news);
    // One that acts only on his order owes nothing: never marked quiet, though what the news shows of it is kept.
    const owes = acts(old) && acts(entry);
    if (spoken) heard.push(entry.name);
    else if (owes) quiet.push(entry.name);
    // Heard only in the news, with no line of its own: the event goes on its card, so its record shows what it did.
    const title = news ? headline(news.title) : "";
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
const cardLines = (entry, { full = true, deeds = 2 } = {}) => [
  `- ${entry.name} (${KIND_LABEL[entry.kind]}${entry.status !== "active" ? `, ${entry.status.toUpperCase()}` : ""}${entry.founded ? `, since ${entry.founded}` : ""})${entry.head ? `, led by ${entry.head}` : ""}${entry.officials ? `; ${entry.officials}` : ""}.`,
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

export const advisorGovernmentBlock = (government, { player = "" } = {}) => {
  const g = normalizeGovernment(government);
  return [
    `[${player ? `${player}'s` : "His"} Government: Its Own Bodies, Kept by the Game]`,
    // In game 22 (HazePURPLEx, 2026-12-10), asked to make his advisors "valid institutions", the Advisor wrote charters
    // for the international Institutions workspace and told him to found them there by hand.
    "These are his state's own bodies at home (a cabinet, a council, courts, a treasury, a legislature...), kept on his Government screen. They are not the international institutions (alliances, unions, blocs between powers): when he asks to set up, turn something into, or change one of his own state's bodies, write the [GOVERNMENT] line yourself, in the same reply; never send him to found it by hand.",
    g.institutions.length ? g.institutions.flatMap((entry) => cardLines(entry)).join("\n") : "None set up yet.",
    ADVISOR_GRAMMAR,
  ].join("\n\n");
};

// The skip's view: what each institution is and may do (shortened), which owe an outcome this period (the quiet
// first), which are being set up, and its lines.
// `polity`: the player's state, whose news the institutions' work goes into: one event a period, not one each ("can you
// make it so its all part of 1 event, any republica news?", HazePURPLEx, 2026-12-10).
export const skipGovernmentBlock = (government, { player = "", polity = "" } = {}) => {
  const g = normalizeGovernment(government);
  const live = g.institutions.filter((entry) => entry.status !== "abolished");
  if (!live.length) return "";
  const who = player || "the player";
  const state = polity || `${who}'s state`;
  const working = live.filter(acts).sort((a, b) => Number(Boolean(b.quiet)) - Number(Boolean(a.quiet)));
  const planned = live.filter((entry) => entry.status === "planned");
  return [
    `[${who}'s Government: Its Institutions]`,
    live.flatMap((entry) => cardLines(entry, { full: false, deeds: 1 })).join("\n"),
    working.length ? `AT WORK THIS PERIOD: ${working.length === live.length ? "every one above" : working.map((entry) => entry.name).join("; ")}. Each works on its own within its powers, and every one gets an outcome or a step forward this period (a ruling, a vote, a budget, a reply to a power, a register opened…); anything its card says needs ${who}'s word waits for it. ${working.filter((entry) => entry.quiet).map((entry) => `${entry.name}: nothing came of it last period, answer it first.`).join(" ")}`.trim() : "",
    planned.length ? `BEING SET UP: ${planned.map((entry) => entry.name).join("; ")}: each is founded this period.` : "",
    working.length || planned.length ? `ONE EVENT FOR ALL OF IT: everything these institutions do this period, foundings included, goes into ONE event of ${state}'s news for the period, titled by its biggest story (like "Senate Passes the Grain Act", never a bare "${state} This Week"), the most important first and one sentence for each, every institution named exactly as above, carrying every consequence of what they did. Never an event of its own for each; only something that shakes the world (a ruling that topples a minister, a vote against ${who}) may stand as its own event.` : "",
    `When an event of this period has one of them act, change head or members, or be suspended, write a characterUpdates line for it, using its name exactly as above: government update | name: <name> | deed: <what it did, a few words> | status: <active, suspended or abolished> | head: <who leads it now>. Give only what changed. When an event has ${who} set up a new institution by name, add it: government add | name: <name> | kind: <${INSTITUTION_KINDS.join(", ")}> | head: <who leads it>. At most ${GOVERNMENT_SKIP_ADDS_MOST} a period, never one already listed. Never remove one.`,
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
export const isGovernmentNews = (government, event, { polity = "" } = {}) => {
  const live = normalizeGovernment(government).institutions.filter((entry) => entry.status !== "abolished");
  if (!live.length || !event) return false;
  const named = live.filter((entry) => namedIn(event, entry, polity)).length;
  return named >= Math.min(2, live.length);
};

// The institutions the period's events name (namedIn: whole name anywhere, a short one in news about him), for the
// circle: whoever leads or sits in one of them was at work in it (runtime/circle.js settleCircleWork).
export const institutionsNamedIn = (government, events, { polity = "" } = {}) =>
  normalizeGovernment(government).institutions.filter((entry) => entry.status === "active" && list(events).some((event) => namedIn(event, entry, polity)));
