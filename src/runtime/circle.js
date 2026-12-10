/*! Open Historia — the player's inner circle and friends © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we don't have a advisor screen, like for people like these 3" (three psionic commanders), "can you also add a
// friends colym? i don't want it super complex" (HazePURPLEx, 2026-12-10).
//
// world.circle: the people around the player, in two groups: his inner circle (advisors, commanders, spies, anyone who
// serves him) and his friends. One card each:
//   { id, name, group: "circle" | "friend", title, role, species, powers, where, orders, status, loyalty, notes,
//     deeds: [{ date, text }] }
// `where` is their assignment (where they are and what they are doing), `orders` what they do without being asked,
// `deeds` what they have done, newest last.
//
// The Advisor changes it with [CIRCLE] lines, filed from its reply (AI/householdFiling.js) and taken out of what is
// shown; a time skip with untagged "circle update | …" lines among its characterUpdates, about those listed only. A
// person is found by their name exactly as the cards have it (case aside), never by a guess.
//
// Pure, and runs in bare node.

export const CIRCLE_GROUPS = Object.freeze(["circle", "friend"]);
export const CIRCLE_STATUSES = Object.freeze(["active", "wounded", "missing", "captured", "retired", "dead"]);
export const CIRCLE_MOST = Object.freeze({ people: 120, deeds: 40 });
// What a card's fields hold at most.
const FIELD_MOST = Object.freeze({ name: 60, title: 120, role: 80, species: 60, powers: 400, where: 240, orders: 400, loyalty: 60, notes: 800 });
export const CIRCLE_FIELDS = Object.freeze(Object.keys(FIELD_MOST));

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => oneLine(value, 120).toLowerCase();
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const normalizeDeed = (raw) => {
  const text = oneLine(raw?.text ?? raw, 300);
  if (!text) return null;
  const date = oneLine(raw?.date, 10);
  return { date: DATE.test(date) ? date : "", text };
};

export const normalizePerson = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const name = oneLine(raw.name, FIELD_MOST.name);
  if (!name) return null;
  const person = { id: oneLine(raw.id, 60), name, group: CIRCLE_GROUPS.includes(raw.group) ? raw.group : "circle" };
  for (const key of CIRCLE_FIELDS) if (key !== "name") person[key] = oneLine(raw[key], FIELD_MOST[key]);
  const status = fold(raw.status);
  person.status = CIRCLE_STATUSES.includes(status) ? status : "active";
  person.deeds = list(raw.deeds).map(normalizeDeed).filter(Boolean).slice(-CIRCLE_MOST.deeds);
  return person;
};

export const normalizeCircle = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const taken = new Set();
  const names = new Set();
  const people = [];
  for (const entry of list(source.people)) {
    const person = normalizePerson(entry);
    // One card a name.
    if (!person || names.has(fold(person.name))) continue;
    names.add(fold(person.name));
    let id = person.id;
    let index = people.length;
    while (!id || taken.has(id)) id = `person-${(index += 1)}`;
    taken.add(id);
    people.push({ ...person, id });
    if (people.length >= CIRCLE_MOST.people) break;
  }
  return { people };
};

// A game keeps the circle once anyone is on it.
export const keepsCircle = (world) => normalizeCircle(world?.circle).people.length > 0;

export const findPerson = (circle, name) => {
  const wanted = fold(name);
  return wanted ? normalizeCircle(circle).people.find((person) => fold(person.name) === wanted) || null : null;
};

// --- The panel's own edits ---------------------------------------------------------------------------

export const withPerson = (circle, person) => {
  const c = normalizeCircle(circle);
  const next = normalizePerson(person);
  if (!next) return c;
  const at = c.people.findIndex((p) => (next.id && p.id === next.id) || fold(p.name) === fold(next.name));
  const people = at < 0 ? [...c.people, next] : c.people.map((p, i) => (i === at ? { ...next, id: p.id } : p));
  return normalizeCircle({ people });
};
export const withoutPerson = (circle, id) => {
  const c = normalizeCircle(circle);
  return normalizeCircle({ people: c.people.filter((p) => p.id !== id) });
};

// --- Lines from the Advisor and the time skip --------------------------------------------------------
//
//   [CIRCLE] add | name: Ronin | group: circle | title: The Mind Melter | role: psionic commander | powers: …
//   [CIRCLE] update | name: Storm | where: over the Siberian front | status: wounded | deed: broke the siege at Omsk
//   [CIRCLE] remove | name: Caster
// A time skip writes the same without the tag, starting "circle": "circle update | name: Storm | deed: …".

const TAGGED = /^[ \t>*_`"'-]*\[CIRCLE\][ \t]*(.*)$/i;
const SKIP_LINE = /^[ \t>*_`"'-]*circle\b[ \t]*(.*)$/i;
const OPS = new Set(["add", "update", "remove", "deed"]);
const KEY_OF = { assignment: "where", location: "where", at: "where", order: "orders", power: "powers", deeds: "deed", did: "deed" };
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

// The ops in a reply (`tagged`: the Advisor's [CIRCLE] lines) or in a time skip's lines (untagged, "circle …").
export const readCircleLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(tagged ? TAGGED : SKIP_LINE);
    if (!match) continue;
    const op = readLine(match[1]);
    if (op.fields.name) ops.push(op);
  }
  return ops;
};
export const withoutCircleLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n")
  .filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// `skip`: the ops come from a time skip, which changes those already on the cards (their assignment, status and
// deeds) and removes nobody; it adds someone new only with an add line (one an event of the period had him appoint,
// recruit, create or befriend by name), at most SKIP_ADDS_MOST a skip ("i don't want to manaulyl have to add",
// HazePURPLEx, 2026-12-10). An update for someone not on the cards adds nobody. { circle, changed, notes }
export const SKIP_ADDS_MOST = 3;
const SKIP_FIELDS = Object.freeze(["where", "status"]);
const SKIP_ADD_FIELDS = Object.freeze(["title", "role", "species", "powers", "where", "orders", "status"]);
export const applyCircleOps = (circle, ops, { date = "", skip = false } = {}) => {
  let c = normalizeCircle(circle);
  const notes = [];
  let added = 0;
  for (const { op, fields } of list(ops)) {
    const found = findPerson(c, fields.name);
    if (op === "remove") {
      if (skip || !found) continue;
      c = withoutPerson(c, found.id);
      notes.push(`${found.name} removed`);
      continue;
    }
    if (!found && op === "deed") continue;
    if (!found && skip && (op !== "add" || added >= SKIP_ADDS_MOST)) continue;
    const base = found || { name: fields.name, group: "circle", deeds: [] };
    const next = { ...base };
    const allowed = skip ? (found ? SKIP_FIELDS : SKIP_ADD_FIELDS) : CIRCLE_FIELDS.filter((key) => key !== "name").concat(["status"]);
    for (const key of allowed) {
      if (fields[key] === undefined) continue;
      // A status the cards do not know leaves the one they have: "badly hurt" is not "active".
      if (key === "status" && !CIRCLE_STATUSES.includes(fold(fields[key]))) continue;
      next[key] = fields[key];
    }
    if ((!skip || !found) && fields.group !== undefined) {
      const group = fold(fields.group).replace(/s$/, "");
      next.group = CIRCLE_GROUPS.includes(group) ? group : base.group;
    }
    const deed = oneLine(fields.deed, 300);
    if (deed) next.deeds = [...list(base.deeds), { date: DATE.test(oneLine(fields.date, 10)) ? oneLine(fields.date, 10) : date, text: deed }];
    const after = withPerson(c, next);
    if (JSON.stringify(after) === JSON.stringify(c)) continue;
    c = after;
    if (!found) added += 1;
    notes.push(found ? `${found.name}${deed ? `: ${deed}` : " updated"}` : `${next.name} added`);
  }
  return { circle: c, changed: notes.length > 0, notes };
};

// The Advisor's reply: its [CIRCLE] lines filed and taken out. { world, changed, notes, reply }
export const fileCircleReply = (world, reply, { date = "" } = {}) => {
  const ops = readCircleLines(reply, { tagged: true });
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const applied = applyCircleOps(world?.circle, ops, { date });
  return { world: applied.changed ? { ...world, circle: applied.circle } : world, changed: applied.changed, notes: applied.notes, reply: withoutCircleLines(reply) };
};
// A time skip's lines (its characterUpdates). { world, changed, notes }
export const fileCircleSkipLines = (world, lines, { date = "" } = {}) => {
  const ops = readCircleLines(list(lines).map(String).join("\n"), { tagged: false });
  if (!ops.length) return { world, changed: false, notes: [] };
  const applied = applyCircleOps(world?.circle, ops, { date, skip: true });
  return { world: applied.changed ? { ...world, circle: applied.circle } : world, changed: applied.changed, notes: applied.notes };
};

// --- What the AI is told -----------------------------------------------------------------------------

const GROUP_HEADING = { circle: "Inner circle", friend: "Friends" };
const personLine = (p, { deeds = 0 } = {}) => {
  const bits = [
    p.title ? `${p.name}, ${p.title}` : p.name,
    p.role,
    p.species ? `species: ${p.species}` : "",
    p.powers ? `powers: ${p.powers}` : "",
    p.where ? `now: ${p.where}` : "",
    p.orders ? `standing orders: ${p.orders}` : "",
    p.status !== "active" ? `status: ${p.status.toUpperCase()}` : "",
    p.loyalty ? `loyalty: ${p.loyalty}` : "",
    p.notes,
  ].filter(Boolean);
  const done = deeds ? p.deeds.slice(-deeds).map((d) => `${d.date ? `${d.date} ` : ""}${d.text}`) : [];
  return `- ${bits.join("; ")}${done.length ? ` (lately: ${done.join("; ")})` : ""}`;
};
export const circleText = (circle, { deeds = 0 } = {}) => {
  const c = normalizeCircle(circle);
  return CIRCLE_GROUPS.map((group) => {
    const here = c.people.filter((p) => p.group === group);
    return here.length ? `${GROUP_HEADING[group]}:\n${here.map((p) => personLine(p, { deeds })).join("\n")}` : "";
  }).filter(Boolean).join("\n");
};

const ADVISOR_GRAMMAR = [
  "To change the cards, add one line per change at the end of the reply (the game files them and takes them out of what is shown):",
  "[CIRCLE] <add|update|remove> | name: <name> | field: value | field: value",
  "Fields: group (circle or friend), title, role, species, powers, where (where they are and what they are doing), orders (what they do without being asked), status (active, wounded, missing, captured, retired or dead), loyalty, notes, deed (something they just did, a few words: it is added to their record).",
  "Keep the cards up to date yourself, without being asked; he never has to add anyone by hand:",
  "- Add someone the moment the story makes them his: he appoints, recruits, hires, summons or creates them, they swear themselves to him, or he takes them on as an agent, commander, advisor or guard (group: circle); or he and someone become friends (group: friend). Fill in every field the story has given (title, role, species, powers, where, orders); leave out what it has not.",
  "- Write a deed line whenever one of them does something in the story, and an update when they are sent somewhere, given new orders, hurt, lost or killed. Use their names exactly as the cards have them, and never add someone who is already there.",
  "- A woman he is courting or sleeping with belongs to the household's records, not here, unless he also makes her one of his people or a friend.",
].join("\n");

// Short commands he may type to the Advisor for the cards. Each is answered in one or two lines, out of the story,
// with the [CIRCLE] lines that carry it out.
const ADVISOR_COMMANDS = [
  "Commands for the cards (each covers only that message; answer in a line or two and write the [CIRCLE] lines that carry it out):",
  "- RECRUIT > <name>, <title>, <role>: adds them to his inner circle, with anything else he says (species, powers, where, orders).",
  "- FRIEND > <name>, <who they are>: adds them to his friends.",
  "- ASSIGN > <name>: <where and what>: sends them there; their card's where changes, and it happens in the story as ordered.",
  "- ORDERS > <name>: <standing orders>: what they now do without being asked.",
  "- CONDITION > <name>: <active, wounded, missing, captured, retired or dead>: changes their status.",
  "- DISMISS > <name>: takes them off the cards.",
  "- BRIEF > <name>: they report to him in their own voice, a few lines: what they have been doing, from their card and what has happened.",
  "- CIRCLE: the cards as a short list, each with their title, where they are and status. Nothing changes.",
].join("\n");

export const advisorCircleBlock = (circle, { player = "" } = {}) => {
  const text = circleText(circle, { deeds: 2 });
  return [
    `[${player || "The player"}'s Inner Circle and Friends, Kept by the Game]`,
    text || "Nobody recorded yet.",
    "These are the people around him as they stand: they are where the cards say, do what their orders say, and have the powers written there, no more. A dead, missing or captured one cannot act until the story changes it.",
    ADVISOR_GRAMMAR,
    ADVISOR_COMMANDS,
  ].join("\n\n");
};

export const skipCircleBlock = (circle, { player = "" } = {}) => {
  const text = circleText(circle, { deeds: 1 }) || "Nobody yet.";
  const who = player || "the player";
  return [
    `[${who}'s Inner Circle and Friends]`,
    `The people around ${who}, as the game keeps them. Each carries on with their assignment and standing orders through this period, with the powers written here; a dead, missing or captured one does nothing.`,
    text,
    "When an event of this period has one of them do something, move, or be hurt, lost or killed, write a characterUpdates line for it, using their name exactly as above: circle update | name: <name> | where: <where they are now> | status: <active, wounded, missing, captured, retired or dead> | deed: <what they did, a few words>. Give only the fields that changed.",
    `When an event of this period has ${who} appoint, recruit, summon or create someone by name to serve him, or become friends with someone, add them: circle add | name: <name> | group: <circle or friend> | title: <title> | role: <role> | species: <species, if not human> | where: <where they are>. At most ${SKIP_ADDS_MOST} a period, only people the events name, and never someone already listed. Never remove anyone.`,
  ].join("\n");
};

// One of them, talking to the player (a diplomacy channel by their name): their own card.
export const speakerCircleBlock = (circle, speaker) => {
  const person = findPerson(circle, speaker);
  if (!person) return "";
  return [
    `[${person.name}'s Own Card, as the Game Keeps It]`,
    `You are ${person.group === "friend" ? "his friend" : "one of his inner circle"}. Speak and act as this card says: where you are, your orders, your powers and what you have done.`,
    personLine(person, { deeds: 5 }),
  ].join("\n");
};
