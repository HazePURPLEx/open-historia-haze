import {standingWatch} from "./standingWatch.js";
/*! Open Historia — what his three forms keep of his women: filing it, what comes of it, telling the AI © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The records are household.forms (threeFormsRecords.js). Here: the Advisor's and a time skip's lines, what each ledger
// works out from his other records (the Warlord's conquests, the Architect's roster, what the Paragon does after what he
// has said), his cults' devotion over a period (devotion.js), and what the AI is told.
//
// Everyone in it is an adult whose age the game knows (sceneGate.js), and every answer is hers. Pure.
import { advancePaths, pathsOf } from "./pathOrders.js";
import { devotionAfter, devotionOf, devotionWord } from "./devotion.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { applyOps, cultsOf, normalizeHousehold, readHouseholdLines, togetherWith } from "./household.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { sceneGate } from "./sceneGate.js";
import { FORM_OF, SHOTS, SHOT_LABEL, SKILLS, SKILL_LABEL, SKILL_MEANS, doneOf, findForm, formsOf, normalizeForms, skillWord, statusOfForm, withForm, withoutForm } from "./threeFormsRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 240) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);

// --- Lines ----------------------------------------------------------------------------------------
const TAGGED = taggedLine("(?:LEDGER|WARLORD'?S? LEDGER|SHADOW LEDGER|PARAGON'?S? LEDGER)");
const KIND_WORDS = {
  order: "order", orders: "order", photo: "photo", photos: "photo", picture: "photo", pic: "photo", nude: "photo", video: "video", videos: "video", recording: "video", tape: "video", film: "video",
  tattoo: "tattoo", tattoos: "tattoo", ink: "tattoo", piercing: "piercing", piercings: "piercing", terms: "terms", deal: "terms", trying: "trying", roster: "trying",
  training: "training", train: "training", fantasy: "fantasy", fantasies: "fantasy", says: "says", said: "says", promise: "says", told: "says",
};
const OP_WORDS = { add: "set", new: "set", set: "set", update: "set", change: "set", remove: "remove", delete: "remove", drop: "remove" };
const KEY_WORDS = {
  name: "name", who: "name", her: "name", woman: "name", what: "what", order: "what", text: "what", terms: "what", shot: "what", kind: "what", type: "what", tattoo: "what", piercing: "what", where: "where", words: "what", design: "what",
  status: "status", answer: "status", stands: "status", said: "said", "she said": "said", "her answer": "said", reply: "said", why: "said", place: "place", skill: "skill", trains: "skill", times: "times", nights: "times", date: "date",
};
const readLine = (body) => {
  const [head, ...parts] = lineBody(body).split("|");
  const words = oneLine(head, 60).toLowerCase().replace(/[*_`]/g, "").split(/\s+/);
  const kind = KIND_WORDS[words[0]] || KIND_WORDS[words[1]];
  if (!kind) return null;
  const fields = {};
  for (const part of parts) {
    const at = part.indexOf(":");
    if (at < 0) continue;
    const key = KEY_WORDS[part.slice(0, at).trim().toLowerCase()];
    const said = part.slice(at + 1).trim().replace(/^["“”*_]+|["“”*_]+$/g, "");
    if (key && said) fields[key] = said;
  }
  return fields.name ? { kind, op: OP_WORDS[words[KIND_WORDS[words[0]] ? 1 : 0]] || "set", fields } : null;
};
const skillOf = (value) => { const said = fold(value); return SKILLS.find((skill) => said === skill || said.startsWith(skill) || (skill === "deep" && /throat/.test(said)) || (skill === "control" && /hold|edge|edging/.test(said)) || (skill === "stamina" && /endur|round/.test(said))) || ""; };

// `skip`: a time skip moves what is already there, and adds nothing. { world, changed, notes }.
const applyLines = (world, entries, { date = "", skip = false } = {}) => {
  const original = normalizeHousehold(world?.household);
  let household = original;
  const notes = [];
  for (const { kind, op, fields } of entries) {
    const gate = sceneGate(world, [fields.name], { date });
    if (!gate.ok) { notes.push(`${fields.name}: not kept (${gate.needsAge.length ? "her age is on no record" : gate.problem.replace(/\.$/, "").toLowerCase()})`); continue; }
    const what = fields.what || fields.where || "";
    const was = findForm(household.forms, kind, fields.name, kind === "training" ? "" : what);
    if (op === "remove") {
      if (!skip && was) { household = { ...household, forms: withoutForm(household.forms, was.id) }; notes.push(`${fields.name}: ${kind} removed`); }
      continue;
    }
    if (skip && !was) continue;
    const status = fields.status ? statusOfForm(kind, fields.status) : "";
    const next = { ...(was || { kind, name: fields.name, what, date }), ...(status ? { status } : {}), ...(fields.said ? { said: fields.said } : {}), ...(fields.place ? { place: fields.place } : {}) };
    // A tattoo or a piercing says what and where together ("a rose, left hip").
    if (!was && fields.where && fields.what) next.what = `${fields.what}, ${fields.where}`;
    if (!skip && was && fields.what && kind === "terms") next.what = fields.what;
    if (status && status !== was?.status && isGameDate(date)) next.date = date;
    if (kind === "training" && !skip) {
      const skill = skillOf(fields.skill || what);
      const times = Math.max(0, Math.min(5, Math.trunc(Number(String(fields.times ?? "").replace(/[^\d-]/g, "")) || (skill ? 1 : 0))));
      if (skill && (!status || status === "agreed")) { next.skills = { ...(was?.skills || {}), [skill]: (was?.skills?.[skill] || 0) + times }; next.status = "agreed"; }
    }
    const forms = withForm(household.forms, next);
    if (JSON.stringify(forms) === JSON.stringify(normalizeForms(household.forms))) continue;
    household = { ...household, forms };
    const now = findForm(forms, kind, fields.name, kind === "training" ? "" : next.what);
    notes.push(`${fields.name}: ${sayForm(now || next)}`);
  }
  return { world: household !== original ? { ...world, household: normalizeHousehold(household) } : world, changed: household !== original, notes };
};
// The Advisor's [LEDGER] lines of these kinds, filed and taken out of the reply: { world, changed, notes, reply }.
export const fileFormsReply = (world, reply, { date = "" } = {}) => {
  const kept = [];
  const entries = [];
  for (const line of String(reply ?? "").split("\n")) {
    const match = line.match(TAGGED);
    const entry = match ? readLine(match[1]) : null;
    if (entry) entries.push(entry); else kept.push(line);
  }
  if (!entries.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  return { ...applyLines(world, entries, { date }), reply: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
};
const SKIP_LINE = wordLine("(?:\\[LEDGER\\]\\s*)?(?:order|photo|video|tattoo|piercing|terms|trying)");
const MEMBER_LINE = wordLine("(?:\\[HOUSEHOLD\\]\\s*)?member");
export const fileFormsSkipLines = (world, lines, { date = "" } = {}) => {
  const entries = list(lines).map(String).filter((line) => SKIP_LINE.test(line)).map((line) => readLine(line.replace(/^[^a-z[]*/i, "").replace(/^\[LEDGER\]\s*/i, ""))).filter(Boolean);
  if (!world?.household) return { world, changed: false, notes: [] };
  const filed = entries.length ? applyLines(world, entries, { date, skip: true }) : { world, changed: false, notes: [] };
  // And how one of his cults' members feels, or that she has left it: only someone already in it.
  const h = normalizeHousehold(filed.world.household);
  const members = readHouseholdLines(list(lines).map(String).filter((line) => MEMBER_LINE.test(line)).map((line) => `[HOUSEHOLD] ${line.replace(/^[^a-z[]*/i, "").replace(/^\[HOUSEHOLD\]\s*/i, "")}`).join("\n"))
    .filter((op) => op.kind === "member" && cultsOf(h, op.fields.name).length)
    .map((op) => (op.op === "remove" ? op : { ...op, op: "update", fields: { name: op.fields.name, cult: op.fields.cult, devotion: op.fields.devotion, betrayed: op.fields.betrayed, __labels: {} } }));
  if (!members.length) return filed;
  const done = applyOps(h, members, { date });
  return { world: { ...filed.world, household: done.household }, changed: filed.changed || done.notes.length > 0, notes: [...filed.notes, ...done.notes] };
};

// --- What the ledgers work out --------------------------------------------------------------------
// One entry in words: 'order "wear the red dress" (done)'.
export const sayForm = (entry) => {
  const tail = entry.said ? `; she said "${entry.said}"` : "";
  if (entry.kind === "photo") return `photo, ${SHOT_LABEL[entry.what].toLowerCase()} (${entry.status})${tail}`;
  if (entry.kind === "training") return `training: ${entry.status === "refused" ? "refused" : SKILLS.filter((key) => entry.skills[key]).map((key) => `${SKILL_LABEL[key]} ${skillWord(entry.skills[key])}`).join(", ") || entry.status}${tail}`;
  if (entry.kind === "trying") return `trying for a child (${entry.status}${entry.date ? ` since ${entry.date}` : ""})${tail}`;
  if (entry.kind === "fantasy") return entry.status === "done" ? `he gave her what she had been wanting: ${entry.what}` : `she has been wanting to try with him: ${entry.what}`;
  if (entry.kind === "says") return `he told her "${entry.what}"${entry.date ? ` (${entry.date})` : ""}`;
  return `${entry.kind === "terms" ? "arrangement" : entry.kind}${entry.what ? ` "${entry.what}"` : ""} (${entry.status})${tail}`;
};
// Every woman he has had, the latest first: { name, nights, first, last, most, photos: [shots taken], orders }.
export const conquestsOf = (world) => {
  const h = normalizeHousehold(world?.household);
  const names = [...new Map([...h.log.rows, ...h.lovers.filter((lover) => lover.firstNight)].map((row) => [fold(row.name), row.name])).values()];
  return names.map((name) => {
    const together = togetherWith(h, name);
    const forms = formsOf(h.forms, name);
    return { name, nights: together?.nights || 0, first: together?.first || "", last: together?.last || "", most: together?.acts?.[0]?.name || "", photos: SHOTS.filter((shot) => forms.some((entry) => entry.kind === "photo" && entry.what === shot && entry.status === "taken")), orders: forms.filter((entry) => entry.kind === "order" && entry.status === "done").length };
  }).filter((row) => row.nights > 0).sort((a, b) => String(b.last).localeCompare(String(a.last)));
};
// The Architect's roster: every woman he is trying with, and every one carrying or raising his child.
export const rosterOf = (world) => {
  const h = normalizeHousehold(world?.household);
  const rows = new Map();
  const at = (name) => { if (!rows.has(fold(name))) rows.set(fold(name), { name, trying: null, pregnancy: null, children: [], training: null, terms: [] }); return rows.get(fold(name)); };
  for (const entry of h.forms) if (entry.kind === "trying") at(entry.name).trying = entry;
  for (const one of h.pregnancies) at(one.mother).pregnancy = one;
  for (const child of h.children) if (child.mother) at(child.mother).children.push(child);
  for (const entry of h.forms) { const row = rows.get(fold(entry.name)); if (row && entry.kind === "training") row.training = entry; if (row && entry.kind === "terms") row.terms.push(entry); }
  return [...rows.values()];
};
// What the Paragon said, and what he has done since: each thing he told a woman, with his nights with others after it.
export const doubleLifeOf = (world) => {
  const h = normalizeHousehold(world?.household);
  return h.forms.filter((entry) => entry.kind === "says").map((entry) => {
    const others = new Map();
    for (const night of h.log.nights) {
      if (!isGameDate(entry.date) || !isGameDate(night.date) || diffGameDays(entry.date, night.date) < 0 || same(night.name, entry.name)) continue;
      others.set(night.name, (others.get(night.name) || 0) + 1);
    }
    return { ...entry, since: [...others].map(([name, nights]) => ({ name, nights })).sort((a, b) => b.nights - a.nights) };
  }).sort((a, b) => String(b.date).localeCompare(String(a.date)));
};

// --- His cults over a period ----------------------------------------------------------------------
// Each member's devotion moved by what he did from `from` to `to`; one whose devotion is gone walks out. `head`: him.
export const settleCults = (world, from, to) => {
  if (isGameDate(from) && isGameDate(to) && diffGameDays(from, to) > 0) world = advancePaths(standingWatch(world,from,to), to);
  const h = normalizeHousehold(world?.household);
  if (!h.cults.length || !isGameDate(from) || !isGameDate(to) || diffGameDays(from, to) <= 0) return { world, notes: [] };
  // A retried provider window must not give credit for the same contact twice.
  const through = world.paths?.devotionThrough;
  if (isGameDate(through) && diffGameDays(from, through) > 0) from = through;
  if (diffGameDays(from, to) <= 0) return { world, notes: [] };
  const notes = [];
  const inPeriod = (date) => isGameDate(date) && diffGameDays(from, date) > 0 && diffGameDays(date, to) >= 0;
  const cults = h.cults.map((cult) => ({
    ...cult,
    members: cult.members.flatMap((member) => {
      if (same(member.name, cult.head) || member.betrayed) return [member];
      const contact = h.contacts.find((one) => same(one.name, member.name));
      const gifts = list(h.profiles.find((one) => same(one.name, member.name))?.gifts).filter((gift) => inPeriod(gift.date)).length;
      const mine = h.log.nights.filter((night) => same(night.name, member.name) || list(night.with).some((name) => same(name, member.name)));
      const nights = new Set(mine.filter((night) => inPeriod(night.date)).map((night) => night.date)).size;
      const after = devotionAfter(member.devotion, { nights, gifts, spoke: inPeriod(contact?.lastSpoke) });
      if (after.devotion <= 0) { notes.push(`${member.name} walked out of ${cult.name}${after.why ? ` (${after.why})` : ""}`); return []; }
      return [{ ...member, devotion: after.devotion }];
    }),
  }));
  if (JSON.stringify(cults) === JSON.stringify(h.cults)) return { world, notes };
  const chronicle = notes.map((text) => ({ date: to, text: `${text}.` }));
  return { world: { ...world, paths: { ...pathsOf(world), devotionThrough: to }, household: normalizeHousehold({ ...h, cults, chronicle: [...h.chronicle, ...chronicle] }) }, notes };
};

// --- What the AI is told --------------------------------------------------------------------------
// i18n-ignore: the model's instructions, never shown.
export const FORMS_GRAMMAR = [
  "What his three forms keep of his women, filed with [LEDGER] lines, for a woman of the story who is 18 or over and whose age is on her card:",
  "[LEDGER] order | name: <her> | what: <what he tells her to do, in his words> | status: asked, agreed, refused or done | said: <her answer>   (the Warlord: loud, crude, wants them all. Likewise tattoo, what: <the ink and where, as he asks for it>; video; and photo, shot: nude, during or claim, the only three he keeps of each, status taken once there is one)",
  "[LEDGER] terms | name: <her> | what: <what he offers and what it asks of her> | status: asked, agreed, refused or ended   (the Architect: calculating, building a base that is loyal to him. Likewise trying, status trying, once she has agreed to try for his child, knowing and wanting it; and training | skill: deep, control or stamina, one line each night they worked on it, which the game counts)",
  "[LEDGER] says | name: <her> | what: <what he told her of them, her being the only one above all>   (the Paragon: says he is a one-woman man and is as bad as the other two, so the worst of the three. Likewise piercing, what: <where>, which is his to ask for)",
  "Whatever he asks, she answers as herself: yes, no, not yet, or on terms of her own. Her answer is the status; never file a yes she has not given, and a no stands until she changes it herself. Photos and videos are kept by JAX: none ever leaks, is found, stolen or seen by anyone else.",
  "[LEDGER] fantasy | name: <her> | what: <something she tells him or lets slip that she has been wanting to do with him, in a few words> | status: wanted or done",
].join("\n");
const byWoman = (forms) => {
  const women = new Map();
  for (const entry of forms) { if (!women.has(fold(entry.name))) women.set(fold(entry.name), { name: entry.name, entries: [] }); women.get(fold(entry.name)).entries.push(entry); }
  return [...women.values()];
};
// Each woman's line. An order carried out or anything refused long ago is left to the ledger: the latest six stand.
const TOLD = 24;
export const formsBlock = (world, { skip = false } = {}) => {
  const h = normalizeHousehold(world?.household);
  const women = byWoman(h.forms);
  const cults = h.cults.filter((cult) => cult.members.length && (!skip || !cult.secret));
  const feeling = cults.flatMap((cult) => cult.members.filter((member) => !same(member.name, cult.head)).map((member) => `- ${member.name}, ${cult.name}: ${member.betrayed ? "has betrayed it" : `${devotionWord(member.devotion)} (${devotionOf(member.devotion)}/100)`}`));
  if (!women.length && !feeling.length) return "";
  const lives = new Map(doubleLifeOf(world).map((entry) => [entry.id, entry.since]));
  return [
    women.length ? "[What His Three Forms Keep of His Women]" : "",
    ...women.slice(-TOLD).map(({ name, entries }) => `- ${name}: ${entries.slice(-8).map((entry) => `${sayForm(entry)}${lives.get(entry.id)?.length ? `; since then with ${lives.get(entry.id).slice(0, 4).map((other) => `${other.name} (${other.nights})`).join(", ")}, which she does not know unless the story has told her` : ""}`).join("; ")}.`),
    feeling.length ? `[How Devoted His Cults' Members Are]\nHow each feels about it and him, from how he has treated her; never an order she has to follow. Do not invent defections or penalise absence. The game moves it by his nights, gifts and words with her; for anything else the story does to it, ${skip ? "member update | cult: <it> | name: <her> | devotion: +N or -N | why: <what>" : "[HOUSEHOLD] member update | cult: <it> | name: <her> | devotion: +N or -N | why: <what>"} (betrayed: yes where she turns on it; member remove where she leaves).\n${feeling.slice(0, 40).join("\n")}` : "",
    skip && women.length ? "What is asked and not yet answered or done may come about in the period, as she would: order, photo, video, tattoo, piercing, terms or trying update | name: <her> | what: <as written> | status: <agreed, refused, done, taken or ended> | said: <a few words>. Photos and videos never leak." : "",
  ].filter(Boolean).join("\n");
};
// What she knows of it herself, for a scene or her own chat: never what he has told or had from anyone else.
export const herFormsBlock = (world, name) => {
  const h = normalizeHousehold(world?.household);
  const mine = formsOf(h.forms, name);
  const cults = h.cults.flatMap((cult) => cult.members.filter((member) => same(member.name, name) && !same(name, cult.head)).map((member) => `${cult.name}: she is ${member.betrayed ? "turned against it" : devotionWord(member.devotion)}`));
  return [...mine.map((entry) => `- ${sayForm(entry)}`), ...cults.map((line) => `- ${line}`)].join("\n");
};
export const TRAINING_SAID = SKILLS.map((key) => `${SKILL_LABEL[key]}: ${SKILL_MEANS[key]}`).join("; ");
export { FORM_OF, doneOf };
