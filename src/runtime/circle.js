/*! Open Historia — the player's inner circle and friends © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we don't have a advisor screen, like for people like these 3" (three psionic commanders), "can you also add a
// friends colym? i don't want it super complex" (HazePURPLEx, 2026-12-10).
//
// world.circle: the people around the player, in three groups: his inner circle (advisors, commanders, spies, anyone who
// serves him), his friends, and his secret agents (anyone or anything that works for him under a secret deal nobody
// else knows of: "i want to create secret agents that no one know", HazePURPLEx, 2026-12-10). One card each:
//   { id, name, group: "circle" | "friend" | "secret", title, role, species, powers, deal, where, orders, status,
//     loyalty, notes,
//     deeds: [{ date, text }], quiet }
// `where` is their assignment (where they are and what they are doing), `orders` what they do without being asked,
// `deeds` what they have done, newest last. `quiet`: the date of the last time skip that left one of them at work
// with nothing to show for it (settleCircleWork), "" once they are heard from again.
//
// The Advisor changes it with [CIRCLE] lines, filed from its reply (AI/householdFiling.js) and taken out of what is
// shown; a time skip with untagged "circle update | …" lines among its characterUpdates, about those listed only. A
// person is found by their name as the cards have it (case, emphasis and a title aside: "General Storm" is Storm), or
// else the one person whose name's words hold the line's or the other way about; never by a guess between two.
//
// Pure, and runs in bare node.

import { keptOf, noneTooMany } from "./rules/numbers.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { CARD_WORDS, GROWN, ageNow, ageNumber, ageOn, bornFromAge, childByCard, isAgeless, normalizeBorn, saysUnder } from "./ages.js";
import { normalizeFigure } from "./firstLook.js";
import { ADVISOR_WANTS, WANTS_ASKED, WANTS_ROOM, WANTS_TOLD, byLatest, fitting, ownWantText, skipWantsText, wantBits, wantOf, withWantLine } from "./wants.js";
import { statsAtWork } from "./yourStats.js";
import { settledRows } from "./settledRows.js";
import { relativesIn, relativesTold } from "./family/relatives.js";
import { facesOnJoining, soundFaces } from "../SceneMaker/js/people/joined.js";
export const CIRCLE_GROUPS = Object.freeze(["circle", "friend", "secret", "people"]);
// "if theres is a women / a teacher / a boss we want to keep track of theres no real system for this" (HazePURPLEx,
// 2026-12-13): the People column, everyone else in his life (a teacher, a boss, a colleague, a neighbour, a rival),
// people he does not command who live their own lives, each with how they get on with him and why.
// What someone is to him, the one answer every list follows ("the systems were developed seperate so they dont really
// work well togather", HazePURPLEx, 2026-12-16): her card's `stage`, apart from what she does for him (`group`), so
// one may be his secret agent and his girlfriend both. "": someone he has not met. runtime/people.js keeps the
// household's Brides (wife) and girlfriends the same as it. `stages`: each she has been, and the day, oldest first.
// "known": someone he knows who is in his life but not in touch with him ("there is no option in between met and
// talking. There should be an option for people I know that I may not be talking to", HazePURPLEx, 2026-12-21).
export const STAGES = Object.freeze(["met", "known", "talking", "dating", "girlfriend", "wife", "ex", "friend", "family"]);
export const ROMANTIC_STAGES = Object.freeze(["talking", "dating", "girlfriend", "wife", "ex"]);
// Only his own word makes these two: the Advisor writes them when he says so, a time skip never does.
const HIS_WORD_STAGES = Object.freeze(["girlfriend", "wife"]);
const STAGES_MOST = 12;
export const STANDINGS = Object.freeze(["hostile", "cold", "neutral", "warm", "close"]);
export const CIRCLE_STATUSES = Object.freeze(["active", "wounded", "missing", "captured", "exposed", "retired", "dead"]);
// `told`: how many of them the AI is told of. (There were 120 cards and no more, all of them told: with up to three new people a skip a life of some years filled them,
// and whoever he met after that had no card.)
// (And 400 cards till the Architect's web: the women on it have cards, and must not use up everybody else's room. docs/integration/the-architect/web.md.)
export const CIRCLE_MOST = Object.freeze({ get people() { return keptOf("m-people"); }, told: 120, deeds: 40 });
// What a card's fields hold at most.
// (`met`, where and how he met them, and `relationship`, how things are between them in a word or two: kept here for
// everyone, the one record of a person that the household's contacts and profiles share: runtime/people.js.)
const FIELD_MOST = Object.freeze({ name: 60, title: 120, role: 200, species: 60, powers: 400, deal: 400, where: 240, orders: 400, loyalty: 60, feels: 240, notes: 800, met: 240, relationship: 60, partner: 160, parents: 160, talent: 300 });
// `talent`: what he sees in them that others miss (a power of his that reads people: their real gift, what drives them,
// how far their loyalty goes), in the Advisor's words; his to know, never theirs.
// `partner`: who they are with, by name, and how it stands ("Hugo Carrington, on-off boyfriend"; HazePURPLEx,
// 2026-12-16); never what is between them and him, which is `relationship`.
// `parents`: their mother and father, by name, with a comma between (family/tree.js).
export const parentsOf = (person) => String(person?.parents ?? "").split(",").map((name) => name.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 2);
export const CIRCLE_FIELDS = Object.freeze(Object.keys(FIELD_MOST));

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most);
// A card's text cut to fit at a clause or a word, never mid-word ("…Oxford University Athl", the Oxford game's Ines
// Duarte, HazePURPLEx, 2026-12-13).
const fitLine = (value, most) => {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= most) return text;
  const cut = text.slice(0, most + 1);
  const clause = Math.max(cut.lastIndexOf("; "), cut.lastIndexOf(", "), cut.lastIndexOf(". "));
  const at = clause >= most / 3 ? clause : cut.lastIndexOf(" ");
  return (at > 0 ? cut.slice(0, at) : text.slice(0, most)).replace(/[\s,;:–—-]+$/, "");
};
const fold = (value) => oneLine(value, 120).toLowerCase();
// A game date, BC years and long years included (a YYYY-MM-DD pattern lost them: review, 2026-12-10).
const dateOf = (value) => { const said = oneLine(value, 20); return isGameDate(said) ? normalizeGameDate(said) : ""; };
// Marked quiet by a skip that had no date to give.
const UNDATED = "undated";

const normalizeDeed = (raw) => {
  const text = oneLine(raw?.text ?? raw, 300);
  if (!text) return null;
  return { date: dateOf(raw?.date), text };
};

// A group as the Advisor or a skip writes it: "friends", "secret agent", "agents".
const GROUP_WORDS = { circle: "circle", inner: "circle", innercircle: "circle", friend: "friend", friends: "friend", secret: "secret", secrets: "secret", agent: "secret", agents: "secret", secretagent: "secret", secretagents: "secret",
  people: "people", person: "people", acquaintance: "people", acquaintances: "people", others: "people", other: "people", peopleinhislife: "people", life: "people",
  // (Review, 2026-12-10.)
  spy: "secret", spies: "secret", covert: "secret", hidden: "secret", undercover: "secret", mole: "secret", sleeper: "secret", hiddenagent: "secret", covertagent: "secret" };
const groupOf = (value) => GROUP_WORDS[String(value ?? "").toLowerCase().replace(/[^a-z]/g, "")] || "";
// A status as the Advisor or a skip writes it: "killed", "KIA", "dead (executed)", "injured" (review, 2026-12-10: all
// but the cards' own words were dropped, and the dead went on working).
const STATUS_WORDS = Object.fromEntries(Object.entries({
  active: "active alive working well fine healthy recovered free freed rescued returned",
  wounded: "wounded injured hurt",
  missing: "missing mia lost disappeared vanished",
  captured: "captured imprisoned prisoner detained arrested caught taken jailed",
  exposed: "exposed revealed burned burnt blown compromised outed",
  retired: "retired dismissed resigned discharged",
  dead: "dead killed kia deceased slain executed murdered fallen died assassinated",
}).flatMap(([status, words]) => words.split(" ").map((word) => [word, status])));
const statusOf = (value) => {
  const said = fold(value);
  if (CIRCLE_STATUSES.includes(said)) return said;
  const first = said.replace(/\(.*?\)/g, " ").split(/[^a-z]+/).find(Boolean);
  return STATUS_WORDS[first] || "";
};

const STANDING_WORDS = {
  hostile: "hostile", hates: "hostile", hate: "hostile", enemy: "hostile", furious: "hostile", angry: "hostile", despises: "hostile",
  cold: "cold", cool: "cold", wary: "cold", distrustful: "cold", annoyed: "cold", disappointed: "cold", unfriendly: "cold", dislikes: "cold",
  neutral: "neutral", indifferent: "neutral", professional: "neutral", polite: "neutral", fine: "neutral", unsure: "neutral",
  warm: "warm", friendly: "warm", likes: "warm", fond: "warm", impressed: "warm", respects: "warm", good: "warm",
  close: "close", trusts: "close", loyal: "close", devoted: "close", adores: "close", "best": "close",
};
const standingOf = (value) => {
  const said = fold(value);
  if (STANDINGS.includes(said)) return said;
  return STANDING_WORDS[said.split(/[^a-z]+/).find(Boolean)] || "";
};
const ORDERS_ENDED = /^\s*(done|none|no orders|nothing|complete[d]?|carried out|accomplished|failed|abandoned|cancell?ed|called off|over|-|—)\.?\s*$/i;
// A stage as the Advisor or a skip writes it, the whole value: "his girlfriend", "talking to", "broken up".
const STAGE_WORDS = { met: "met", known: "known", acquaintance: "known", talking: "talking", "talking to": "talking", flirting: "talking", texting: "talking", dating: "dating", seeing: "dating", "seeing each other": "dating",
  girlfriend: "girlfriend", wife: "wife", bride: "wife", married: "wife", ex: "ex", "ex-girlfriend": "ex", "ex-wife": "ex", "broken up": "ex", friend: "friend", friends: "friend", family: "family" };
export const stageNamed = (value) => STAGE_WORDS[fold(value).replace(/^his /, "").replace(/[.!]+$/, "")] || "";
// Whether how things stand between them ("dating") only says the stage again.
export const saysStage = (person) => Boolean(person?.stage) && fold(person?.relationship) === person.stage;
const normalizeStages = (raw, stage) => {
  const kept = list(raw).map((entry) => ({ stage: STAGES.includes(entry?.stage) ? entry.stage : "", date: dateOf(entry?.date) })).filter((entry) => entry.stage);
  if (stage && kept.at(-1)?.stage !== stage) kept.push({ stage, date: "" });
  return kept.slice(-STAGES_MOST);
};
// Someone moved to a stage on a day, the stage before kept. The same stage again changes nothing.
export const withStage = (person, stage, date = "") => {
  if (!person || (stage && !STAGES.includes(stage)) || (person.stage || "") === stage) return person;
  return { ...person, stage, stages: stage ? [...list(person.stages), { stage, date: dateOf(date) }].slice(-STAGES_MOST) : list(person.stages) };
};
// The day they came to the stage they are at; "" where it is not known.
export const stageSince = (person) => {
  const last = list(person?.stages).at(-1);
  return last && last.stage === person?.stage ? last.date : "";
};
// Whether he commands them: his inner circle and his secret agents, whatever else they are to him.
export const worksForHim = (person) => person?.group === "circle" || person?.group === "secret";
const underAge = (person, date) => { const age = ageOn(person?.born, dateOf(date)); return childByCard(person) || (age !== null && age < 18); };
// Whether he knows somebody well enough to know how old they are (marks.js): they are talking, seeing each other, friends or family, or were; they work
// for him; or he has met them and they get on. Till then he sees Adult, Child or Ageless.
const TOLD_AGE = new Set(["talking", "dating", "girlfriend", "wife", "ex", "friend", "family"]);
export const knowsAge = (person) => Boolean(person) && (worksForHim(person) || TOLD_AGE.has(person.stage) || (!neverMet(person) && ["warm", "close"].includes(person.standing)));
// Whether `stage` may be someone's on `date`: nothing romantic for one known to be under 18.
export const stageAllowed = (person, stage, date = "") => !ROMANTIC_STAGES.includes(stage) || !underAge(person, date);

export const normalizePerson = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const name = oneLine(raw.name, FIELD_MOST.name);
  if (!name) return null;
  const person = { id: oneLine(raw.id, 60), name, group: groupOf(raw.group) || "circle" };
  for (const key of CIRCLE_FIELDS) if (key !== "name") person[key] = fitLine(raw[key], FIELD_MOST[key]);
  person.status = statusOf(raw.status) || "active";
  // The day they died, where it is known.
  if (person.status === "dead" && dateOf(raw.died)) person.died = dateOf(raw.died);
  // How someone gets on with him (People above all): one of STANDINGS, said as the AI may say it ("friendly", "hates
  // him"), and when he last saw them.
  person.standing = standingOf(raw.standing);
  person.lastSeen = dateOf(raw.lastSeen);
  // The day they died, where it is known.
  const died = person.status === "dead" ? dateOf(raw.died) : ""; if (died) person.died = died;
  // Since when he has known them.
  person.since = dateOf(raw.since);
  // What they are to him, and what they have been. One of his friends (an old save's) is a friend; of those he does not
  // command, friends and family stand together and everyone else with the People.
  person.stage = STAGES.includes(raw.stage) ? raw.stage : person.group === "friend" ? "friend" : "";
  person.stages = normalizeStages(raw.stages, person.stage);
  if (!worksForHim(person) && person.stage) person.group = ["friend", "family"].includes(person.stage) ? "friend" : "people";
  // A girlfriend kept secret (her household record says so, runtime/people.js).
  if (raw.hush === true && person.stage === "girlfriend") person.hush = true;
  // When they were born, a date or a year (runtime/ages.js): their age is worked out from it, never kept.
  person.born = normalizeBorn(raw.born);
  // The day they stopped growing older (ages.js ageNow), where he gave them that: only where it is so.
  const stopped = dateOf(raw.stopped); if (stopped) person.stopped = stopped;
  // Not human and ageless, and whether they are an adult or a child in form and mind (ages.js): facts, only where they are said.
  if (isAgeless(raw)) Object.assign(person, { human: false, ageless: true });
  if (GROWN.includes(raw.grown)) person.grown = raw.grown;
  // What the game itself had them down as while they were an adult by a written age (ageRight.js): { name, born }.
  const adultBorn = normalizeBorn(raw.adultBefore?.born), adultName = oneLine(raw.adultBefore?.name, FIELD_MOST.name); if (adultBorn && adultName) person.adultBefore = { name: adultName, born: adultBorn };
  // Somebody with no birth date whose card says in words that they are under 18 is marked a child from then on: no line, form or new words lift it.
  if (!person.born && childByCard(person)) person.grown = "child";
  // Their family, where their scenario names it (family/relatives.js): only where there is any.
  const relatives = relativesIn(raw); if (relatives.length) person.relatives = relatives;
  // The country their family is from (his yes, 2026-12-25), for how somebody he has made no look for looks (sceneMoves.js agesIn): only where it is said.
  const origin = oneLine(raw.origin, 60); if (origin) person.origin = origin;
  // How they are described, as choices of his (firstLook.js): for how they are drawn, and never told to the AI.
  const figure = normalizeFigure(raw.figure); if (figure) person.figure = figure;
  // Whether they are drawn as a woman ("her") or a man ("him"), where the player was asked (lookAlone.js withDrawn): for how they are drawn too, and never told to the AI.
  if (raw.drawn === "her" || raw.drawn === "him") person.drawn = raw.drawn;
  // How many faces there were when they came into the game (SceneMaker/js/people/joined.js), so that they keep theirs when more are added: for how they are drawn too, and never told to the AI.
  if (soundFaces(raw.faces)) person.faces = soundFaces(raw.faces);
  person.deeds = list(raw.deeds).map(normalizeDeed).filter(Boolean).slice(-CIRCLE_MOST.deeds);
  person.quiet = dateOf(raw.quiet) || (oneLine(raw.quiet, 20) === UNDATED || oneLine(raw.quiet, 20) === "0000-01-01" ? UNDATED : "");
  // Orders carried out or given up end them: "orders: done" is no orders (the skip's way to close a task).
  if (ORDERS_ENDED.test(person.orders)) person.orders = "";
  // How many time skips the orders have stood unsettled (settleCircleWork); none without orders.
  const periods = Math.trunc(Number(raw.ordersPeriods));
  person.ordersPeriods = person.orders && periods > 0 ? Math.min(periods, 99) : 0;
  // What they are after for themselves, how it stands, and what they owe him (wants.js): only what the card has of it.
  return { ...person, ...wantOf(raw) };
};

const personAsIs = settledRows(normalizePerson);
export const normalizeCircle = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const taken = new Set();
  const names = new Set();
  const people = [];
  for (const entry of list(source.people)) {
    const person = personAsIs(entry);
    // One card a name.
    if (!person || names.has(fold(person.name))) continue;
    names.add(fold(person.name));
    let id = person.id;
    let index = people.length;
    while (!id || taken.has(id)) id = `person-${(index += 1)}`;
    taken.add(id);
    people.push(person.id === id ? person : { ...person, id });
    if (people.length >= CIRCLE_MOST.people) break;
  }
  // What each person's shared fields said the last time the lists were brought into line (runtime/people.js
  // syncPeople), by their name folded: what changed since is told apart from what was only copied.
  const synced = {};
  for (const [key, row] of Object.entries(source.synced && typeof source.synced === "object" && !Array.isArray(source.synced) ? source.synced : {}).slice(0, CIRCLE_MOST.people * 2)) {
    if (!key || !row || typeof row !== "object") continue;
    // `in`: the lists they were on (c card, k contact, p profile); `gone`: he removed their card.
    synced[oneLine(key, 80)] = { notes: oneLine(row.notes, FIELD_MOST.notes), relationship: oneLine(row.relationship, FIELD_MOST.relationship), met: oneLine(row.met, FIELD_MOST.met), in: String(row.in ?? "").replace(/[^ckp]/g, "").slice(0, 3),
      // Their stage, what the household had them as, and whether texting already made them someone he is talking to.
      ...(row.stage === "" || STAGES.includes(row.stage) ? { stage: row.stage } : {}), ...(HIS_WORD_STAGES.includes(row.record) ? { record: row.record } : {}), ...(row.talked === true ? { talked: true } : {}), ...(row.gone === true ? { gone: true } : {}),
      // The ambition he typed on their private page, once it is on the card (people.js).
      ...(oneLine(row.goal, 160) ? { goal: oneLine(row.goal, 160) } : {}) };
  }
  return { people, ...(Object.keys(synced).length ? { synced } : {}) };
};

// A game keeps the circle once anyone is on it.
export const keepsCircle = (world) => normalizeCircle(world?.circle).people.length > 0;

// A name without emphasis or the titles before it: "**Ronin**", "General Storm", "Agent Ronin", "Dr. Vex".
const TITLE = /^(?:general|gen|agent|special agent|dr|doctor|lady|lord|sir|dame|captain|capt|commander|cmdr|colonel|col|major|minister|admiral|lieutenant|lt|sergeant|sgt|professor|prof|mr|mrs|ms|miss|madam|director|chancellor|ambassador|senator|governor|marshal|field marshal|chief|prince|princess|duke|duchess|count|countess|baron|baroness|father|brother|sister|master)\.?\s+/i;
export const plainName = (value) => {
  let name = oneLine(value, 120).replace(/[*_`"“”]+/g, "").trim();
  for (let step = 0; step < 3 && TITLE.test(name); step += 1) name = name.replace(TITLE, "").trim();
  return name;
};
const tokens = (value) => fold(value).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// The person a line names. Exactly, else without emphasis and titles; then (`loose`, for all but an add) the one person
// whose name's words hold all of the line's, or the other way about. "General Storm", "Agent Ronin" and "**Ronin**"
// found nobody, and the skip's lines for them were dropped (review, 2026-12-10).
const resolvePerson = (people, name, { loose = true } = {}) => {
  const wanted = fold(name);
  if (!wanted) return null;
  const exact = people.find((person) => fold(person.name) === wanted);
  if (exact) return exact;
  const plain = fold(plainName(name));
  const titled = plain ? people.filter((person) => fold(plainName(person.name)) === plain) : [];
  if (titled.length === 1) return titled[0];
  if (!loose || !plain) return null;
  const said = tokens(plain);
  const hits = people.filter((person) => {
    const own = tokens(plainName(person.name));
    return own.length > 0 && (said.every((word) => own.includes(word)) || own.every((word) => said.includes(word)));
  });
  return hits.length === 1 ? hits[0] : null;
};
// (The map asks for one after another of the same circle: its people are read through once.)
let lastAsked = { given: [], people: [] };
const peopleOf = (circle) => {
  const given = list(circle?.people);
  if (!given.length || given.length !== lastAsked.given.length || given.some((one, index) => one !== lastAsked.given[index])) lastAsked = { given: [...given], people: normalizeCircle(circle).people };
  return lastAsked.people;
};
export const findPerson = (circle, name, options) => resolvePerson(peopleOf(circle), name, options);
// Whether a name is a person's of that name, said as findPerson lets it be: one name asked of one other, with no card to read.
export const isNamed = (own, name) => { const named = oneLine(own, FIELD_MOST.name); return Boolean(named && resolvePerson([{ name: named }], name)); };
// Whether a card saved from the panel would take a name another card has.
export const nameTaken = (circle, person) => {
  const name = fold(person?.name);
  return Boolean(name) && normalizeCircle(circle).people.some((p) => p.id !== person?.id && fold(p.name) === name);
};

// --- The panel's own edits ---------------------------------------------------------------------------

const factsOf = (person) => Object.fromEntries(["stopped", "human", "ageless", "grown", "adultBefore", "relatives"].filter((key) => person[key] !== undefined).map((key) => [key, person[key]]));
export const withPerson = (circle, person) => {
  const c = normalizeCircle(circle);
  const read = normalizePerson(person);
  if (!read) return c;
  // (The day somebody stopped growing older is never set by what is said of them: only ageless.js gives it, and their card keeps it.)
  // (Nor is it ever made up here that somebody is ageless, or grown: those facts stay as their card has them, and a new card has none.)
  const { stopped: _said, human: _human, ageless: _ageless, grown: _grown, adultBefore: _before, relatives: _family, ...next } = read;
  // By its id first: a card renamed onto another's name overwrote that one. Such a rename is refused (nameTaken).
  const byId = next.id ? c.people.findIndex((p) => p.id === next.id) : -1;
  if (byId >= 0 && nameTaken(c, next)) return c;
  const at = byId >= 0 ? byId : c.people.findIndex((p) => fold(p.name) === fold(next.name));
  const people = at < 0 ? [...c.people, next] : c.people.map((p, i) => (i === at ? { ...next, ...factsOf(p), ...(p.faces ? { faces: p.faces } : {}), id: p.id, ...(p.orders !== next.orders ? { ordersPeriods: 0 } : {}) } : p));
  // The rest of the circle is kept: its sync marks (people.js) say which cards he removed, and without them a card
  // removed by hand came back from the phone (the Oxford game's "Nan", removed three times, HazePURPLEx, 2026-12-13).
  return noneTooMany({ people: "m-people" }, c, normalizeCircle({ ...c, people }));
};
// Somebody said to be an adult or a child, where no age says it: the one way that fact gets on a card, by his own hand or a line. A child is never made an
// adult by it; nor is anybody ageless, whose scenario says it or he gives them an age when asked. An adult by this mark alone can still be told to be a child.
export const withGrown = (circle, name, grown) => {
  const c = normalizeCircle(circle), person = resolvePerson(c.people, name, { loose: false });
  if (!person || !GROWN.includes(grown) || person.born || person.grown === grown || (grown === "adult" && (person.grown || isAgeless(person)))) return c;
  return { ...c, people: c.people.map((one) => (one === person ? { ...one, grown } : one)) };
};
// The age of somebody marked a child, written down: under 18 it takes the mark's place, so that they grow up by it. (18 or over it is not theirs.)
const withChildsAge = (circle, name, born, date) => {
  const person = resolvePerson(circle.people, name, { loose: false }), age = ageOn(born, date);
  if (person?.grown !== "child" || isAgeless(person) || age === null || age >= 18) return circle;
  const { grown: _grown, ...rest } = person;
  return { ...circle, people: circle.people.map((one) => (one === person ? { ...rest, born: normalizeBorn(born) } : one)) };
};
// An age he types on their card. Nobody who is a child there is made 18 or older by it, nor has it rubbed out: { circle, problem }.
export const withBornTyped = (circle, id, born, date) => {
  const c = normalizeCircle(circle), person = c.people.find((one) => one.id === id), day = dateOf(date), typed = normalizeBorn(born);
  if (!person || typed === person.born) return { circle: c, problem: "" };
  if (underAge(person, day)) {
    if (!typed && !person.born) return { circle: c, problem: "" };
    if (typed && person.grown !== "child" && (ageOn(typed, day) ?? 99) >= 18 && (ageOn(person.born, day) ?? 0) >= 18) return { circle: c, problem: `What is written on ${person.name}'s card says they are under 18. If that is of somebody else, change those words first.` };
    if (!typed || (ageOn(typed, day) ?? 99) >= 18) return { circle: c, problem: `${person.name} is a child on their card. They become an adult on their 18th birthday, and not by hand.` };
    if (person.grown === "child") return { circle: withChildsAge(c, person.name, typed, day), problem: "" };
  }
  return { circle: { ...c, people: c.people.map((one) => (one === person ? { ...one, born: typed } : one)) }, problem: "" };
};
// Who they are, in one line: their title and role said once where one holds the other ("Junior writer" and "Junior
// writer at a London culture magazine").
export const doesOf = (person) => {
  const [title, role] = [oneLine(person?.title, 200), oneLine(person?.role, 200)];
  if (!title || !role) return title || role;
  return fold(role).includes(fold(title)) ? role : fold(title).includes(fold(role)) ? title : `${title}. ${role}`;
};
export const withoutPerson = (circle, id) => {
  const c = normalizeCircle(circle);
  return normalizeCircle({ ...c, people: c.people.filter((p) => p.id !== id) });
};

// --- Lines from the Advisor and the time skip --------------------------------------------------------
//
//   [CIRCLE] add | name: Ronin | group: circle | title: The Mind Melter | role: psionic commander | powers: …
//   [CIRCLE] update | name: Storm | where: over the Siberian front | status: wounded | deed: broke the siege at Omsk
//   [CIRCLE] remove | name: Caster
// A time skip writes the same without the tag, starting "circle": "circle update | name: Storm | deed: …".

const TAGGED = taggedLine("CIRCLE");
const SKIP_LINE = wordLine("circle");
const OPS = new Set(["add", "update", "remove", "deed"]);
const KEY_OF = { tohim: "stage", assignment: "where", location: "where", at: "where", order: "orders", power: "powers", deeds: "deed", did: "deed", type: "group", kind: "group", boyfriend: "partner", girlfriend: "partner", husband: "partner", wife: "partner",
  want: "wants", sofar: "soFar", owe: "owes", oweshim: "owes", ask: "asks", asked: "asks" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_OF[flat] || flat;
};

const readLine = (body) => {
  const [head, ...parts] = String(body).replace(/[`*_]+\s*$/, "").split("|");
  // "add: Caster" and "**add** Caster" as good as "add Caster" (review, 2026-12-10).
  const words = head.trim().replace(/^([*_`]*[A-Za-z]+[*_`]*):/, "$1 ").split(/\s+/).filter(Boolean);
  const opOf = (word) => fold(word).replace(/[*_`]+/g, "").replace(/:$/, "");
  let op = OPS.has(opOf(words[0])) ? opOf(words.shift()) : "";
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
  fields.name = fields.name.replace(/[*_`]+/g, "").trim();
  return { op: op || "update", fields };
};

// The ops in a reply (`tagged`: the Advisor's [CIRCLE] lines) or in a time skip's lines (untagged, "circle …", or
// tagged as the Advisor writes them: a skip's "[CIRCLE] update | …" was dropped, review 2026-12-10).
export const readCircleLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(TAGGED) || (tagged ? null : line.match(SKIP_LINE));
    if (!match) continue;
    const op = readLine(lineBody(match[1]));
    if (op.fields.name) ops.push(op);
  }
  return ops;
};
export const withoutCircleLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n")
  .filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// `skip`: the ops come from a time skip, which changes those already on the cards (their assignment, status and
// deeds) and removes nobody; it adds someone new only with an add line (one an event of the period had him appoint,
// recruit, create or befriend by name), as many as there were ("i don't want to manaulyl have to add", HazePURPLEx, 2026-12-10; three a
// skip at most was a rule of ours, out at his word on 2026-12-25). An update for someone not on the cards adds nobody. { circle, changed, notes }
// The stages a skip may write: never the two that are his own word, nor any to change a girlfriend or wife but an end.
const skipMayStage = (person, stage) => (HIS_WORD_STAGES.includes(person?.stage) ? stage === "ex" : !HIS_WORD_STAGES.includes(stage));
// The years between two born values, whatever is known of each: a date, or a year alone.
const ageApart = (one, other) => { const year = (born) => Number(String(born).replace(/-\d\d-\d\d$/, "")); return Math.abs(year(one) - year(other)); };
// How old his household and his phone say somebody is: the youngest, where they don't agree.
const agedIn = (world) => (name) => {
  const ages = ["brides", "girlfriends", "profiles", "lovers", "contacts"].flatMap((key) => list(world?.household?.[key]))
    .filter((record) => fold(record?.name) === fold(name)).map((record) => ageNumber(record.age)).filter((age) => age !== null);
  return ages.length ? String(Math.min(...ages)) : "";
};
const SKIP_FIELDS = Object.freeze(["where", "status", "standing", "feels", "partner"]);
const SKIP_ADD_FIELDS = Object.freeze(["title", "role", "species", "powers", "deal", "where", "orders", "status", "standing", "feels", "partner"]);
// `room`: how many more of them may bring him something that waits for his answer (waiting.js roomIn).
// `robot`: whether a name is a robot's he built and nobody else's (robotPeople.js); no card is made of one.
// `aged`: the age his other records have for a name, "" where they have none (agedIn).
export const applyCircleOps = (circle, ops, { date = "", skip = false, room = 0, robot = null, friendly = false, aged = null } = {}) => {
  let c = normalizeCircle(circle);
  // (Those dead before it began: "feels happy" was filed on Tom Ashby after his funeral, BUGS.md B-79. A skip that has one die may still say how.)
  const dead = new Set(skip ? c.people.filter((person) => person.status === "dead").map((person) => person.id) : []);
  const notes = [], refused = [];
  // (What of an age could not be written as the line had it: said to him under the reply.)
  const refuse = (said) => { notes.push(said); refused.push(said); };
  let places = room;
  for (const { op, fields } of list(ops)) {
    // An add finds only the same person (exactly, or but for a title): "Storm Junior" is no Storm.
    const found = findPerson(c, fields.name, { loose: op !== "add" });
    if (!found && robot?.(fields.name)) continue;
    if (op === "remove") {
      if (skip || !found) continue;
      // (Somebody under 18 is taken off by his own hand alone: off and on again, their age was whatever the next line said. B-518.)
      if (underAge(found, date)) {
        notes.push(`${found.name}: under 18, so their card is taken off by you, on their page`);
        continue;
      }
      c = withoutPerson(c, found.id);
      notes.push(`${found.name} removed`);
      continue;
    }
    // Only an add makes a new card: an update or a deed for a name the cards do not have (the Advisor's "General
    // Storm" for Storm) would make a second card for one already there. Noted instead.
    if (!found && op !== "add") {
      if (!skip) notes.push(`${oneLine(fields.name, 60)}: not on the cards (an add line makes a new card)`);
      continue;
    }
    if (found && dead.has(found.id) && ["", "dead"].includes(statusOf(fields.status) || "")) {
      notes.push(`${found.name} is dead: a line about them was left out`);
      continue;
    }
    const base = found || { name: fields.name, group: "circle", deeds: [], faces: facesOnJoining(fields.name) };
    let next = { ...base };
    const allowed = skip ? (found ? SKIP_FIELDS : SKIP_ADD_FIELDS) : CIRCLE_FIELDS.filter((key) => key !== "name").concat(["status", "standing"]);
    // Where they met, from a skip, only where their card says nothing yet.
    if (skip && oneLine(fields.met, FIELD_MOST.met) && !base.met) next.met = fields.met;
    for (const key of allowed) {
      if (fields[key] === undefined) continue;
      // A status the cards do not know leaves the one they have: "badly hurt" is not "active".
      if (key === "status") {
        if (statusOf(fields[key])) next.status = statusOf(fields[key]);
        // (Said of somebody who was alive till now, it was that day; of somebody new, only where the line says the day.)
        if (next.status === "dead" && !next.died) next.died = dateOf(fields.died) || (found && found.status !== "dead" ? dateOf(fields.date) || dateOf(date) : "");
        continue;
      }
      if (key === "standing") {
        if (standingOf(fields[key])) next.standing = standingOf(fields[key]);
        continue;
      }
      // Words that say they are under 18, beside a birth date, are taken off by his own hand alone, on their page (ages.js childByCard).
      if (base.born && CARD_WORDS.includes(key) && saysUnder(base[key]) && !saysUnder(fields[key])) {
        refuse(`${base.name}: what their card says of an age under 18 is changed by you, on their page`);
        continue;
      }
      // "partner: none" (a break-up) takes it off.
      next[key] = key === "partner" && /^(none|nobody|no one|single|-)$/i.test(String(fields[key]).trim()) ? "" : fields[key];
    }
    // A skip never gives orders, but ends them where they were carried out or failed ("orders: done").
    if (skip && found && fields.orders !== undefined && ORDERS_ENDED.test(String(fields.orders))) next.orders = "";
    const group = (!skip || !found) && fields.group !== undefined ? groupOf(fields.group) : "";
    if (group) next.group = group;
    // Sent somewhere new or given new orders by him: what they were doing before no longer waits for word.
    if (!skip && found && ["where", "orders"].some((key) => fields[key] !== undefined && oneLine(fields[key], 400) !== found[key])) next.quiet = "";
    // New orders, or orders ended, start their count again.
    if (found && fields.orders !== undefined && oneLine(fields.orders, 400) !== found.orders) next.ordersPeriods = 0;
    // When they were born: a date or a year, or an age as of the day it is told ("age: 52").
    // Only where their card says nothing yet (B-518): an age that is there is changed on their card, by his own hand, and no line
    // makes somebody older. What his records already say of their age comes before what the line says.
    const born = normalizeBorn(fields.born) || (fields.age !== undefined ? bornFromAge(fields.age, dateOf(date)) : "");
    // (Somebody ageless is given no age by a line. One that says under 18 is written down all the same: nothing gets round that.)
    const noAge = isAgeless(base) && (ageOn(born, dateOf(date)) ?? 99) > 18;
    // (Nor is somebody marked a child made any older by one: only an age under 18 is taken, below.)
    if (born && base.grown === "child" && (ageOn(born, dateOf(date)) ?? 99) >= 18) refuse(`${base.name} is a child on their card, so that age was left out`);
    if (born && !base.born && !noAge && base.grown !== "child") next.born = bornFromAge(aged?.(next.name), dateOf(date)) || born;
    else if (born && base.born && ageApart(born, base.born) > 1) refuse(`${base.name}: how old they are is on their card already, and is changed there`);
    // Where their family is from: his word or the Advisor's, and from a skip only where the card says nothing yet.
    if (oneLine(fields.origin, 60) && (!skip || !base.origin)) next.origin = fields.origin;
    // What they are to him now: its own field, or how things stand said in one of its words ("relationship: dating").
    const said = fields.stage !== undefined ? stageNamed(fields.stage) : "";
    if (said && stageAllowed(next, said, date) && (!skip || skipMayStage(base, said))) next = withStage(next, said, fields.date || date);
    // Filed as a friend ("group: friend"): that is what they are to him, unless they are more.
    else if (group === "friend" && !worksForHim(next) && ["", "met", "known", undefined].includes(next.stage)) next = withStage(next, "friend", date);
    // A skip adds to the People only somebody its events had him meet: he has met them, whether or not the line said so (they were
    // under "Haven't met", and couldn't be texted: BUGS.md B-479).
    if (skip && !found && next.group === "people" && !next.stage) next = withStage(next, "met", date);
    const deed = oneLine(fields.deed, 300);
    if (deed) next.deeds = [...list(base.deeds), { date: dateOf(fields.date) || date, text: deed }];
    // What they are after, how it stands, and what they owe him.
    const wanted = withWantLine(next, fields, { date, skip, may: mayWant(next), room: places > 0 });
    next = wanted.record;
    // One of the People a line is about has just been part of his story: seen on that day.
    if ((next.group === "people") && dateOf(date)) next.lastSeen = dateOf(fields.seen) || dateOf(date);
    // (Everybody new starts out friendly, once his Charm is among the best: yourStats.js. One said to be cold or hostile is as said.)
    if (friendly && !found && ["", "neutral"].includes(next.standing || "")) next.standing = "warm";
    let after = withPerson(c, next);
    if (born && base.grown === "child") after = withChildsAge(after, next.name, born, dateOf(date));
    // An adult or a child, said as a plain fact where their age isn't clear.
    const grown = fold(fields.grown);
    if (GROWN.includes(grown)) {
      after = withGrown(after, next.name, grown);
      if (grown === "adult" && underAge(base, date)) notes.push(`${base.name} is a child on their card, and stays one till they are 18`);
    }
    if (JSON.stringify(after) === JSON.stringify(c)) continue;
    c = after;
    if (wanted.asked) places -= 1;
    notes.push(found ? `${found.name}${deed ? `: ${deed}` : " updated"}` : `${next.name} added`);
  }
  c = noneTooMany({ people: "m-people" }, normalizeCircle(circle), c);
  return { circle: c, changed: JSON.stringify(c) !== JSON.stringify(normalizeCircle(circle)), notes, refused };
};

// The Advisor's reply: its [CIRCLE] lines filed and taken out. { world, changed, notes, reply }
// `righted`: which of its lines gave an age that has been put right already (ageRight.js agesRightedBy), so that the rest of the line alone is filed.
export const fileCircleReply = (world, reply, { date = "", robot = null, righted = null } = {}) => {
  const ops = readCircleLines(reply, { tagged: true }).map((line, index) => {
    if (!righted?.has(index)) return line;
    const { born: _born, age: _age, grown: _grown, ...fields } = line.fields;
    return { ...line, fields };
  });
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const applied = applyCircleOps(world?.circle, ops, { date, robot, friendly: statsAtWork(world).startsFriendly, aged: agedIn(world) });
  return { world: applied.changed ? { ...world, circle: applied.circle } : world, changed: applied.changed, notes: applied.notes, refused: applied.refused, reply: withoutCircleLines(reply) };
};
// A time skip's lines (its characterUpdates). { world, changed, notes }
export const fileCircleSkipLines = (world, lines, { date = "", room = 0, robot = null } = {}) => {
  const ops = readCircleLines(list(lines).map(String).join("\n"), { tagged: false });
  if (!ops.length) return { world, changed: false, notes: [] };
  const applied = applyCircleOps(world?.circle, ops, { date, skip: true, room, robot, friendly: statsAtWork(world).startsFriendly, aged: agedIn(world) });
  return { world: applied.changed ? { ...world, circle: applied.circle } : world, changed: applied.changed, notes: applied.notes };
};

// --- Their work in a time skip --------------------------------------------------------------------------
//
// "do the people who work as agents actually impact events?" (HazePURPLEx, 2026-12-10): until then a skip was only
// told they carry on, and could leave every one of them out. Now each one at work is named to the skip as owing an
// outcome this period, as the player's orders are; and after it, one the period left without a word (no line of
// theirs, and for one not secret no event naming them) is marked quiet, shown so on the card and named first to the
// next skip.
//
// At work: active, wounded or exposed, and given an assignment or standing orders (a friend only with orders). His
// family only with orders too: a mother's "Now: the family flat" is where she lives, not a post she owes a period's
// work from ("is this normal?", HazePURPLEx, 2026-12-12: his parents marked quiet after every skip).
const WORKING = new Set(["active", "wounded", "exposed"]);
const FAMILY = /\b(mother|father|mum|mom|mam|dad|parent|step-?(mother|father|mum|mom|dad|son|daughter|brother|sister)|brother|sister|sibling|son|daughter|child|wife|husband|spouse|grand(mother|father|ma|pa|mum|dad|son|daughter|child|parent)|nan|nana|gran|granny|aunt|auntie|uncle|cousin|niece|nephew)\b/i;
// (Once a stage says what they are, that is the answer: an agent who is a "Banker's daughter" is no family of his.)
export const isFamily = (person) => (person?.stage ? ["family", "wife"].includes(person.stage) : FAMILY.test(`${person?.title ?? ""} ${person?.role ?? ""}`));
// What someone is of his own family, by what their card gives as who they are to him and nothing else: "blood" ("His mother",
// "His younger sister, a nurse"; his children by marriage and adoption with them), "family" where it is less sure whose or how
// ("Sister", which his order calls its own too, "His mother-in-law", "His stepsister"), or "". A whole title or the whole of
// what is said between them, never a word found inside one: "Banker's daughter" and "Mother of two" are nobody's of his.
const KIN_WORD = "(?:mother|father|mum|mummy|mom|mommy|mam|mama|dad|daddy|papa|parent|sister|brother|sibling|son|daughter|child|grandmother|grandfather|grandma|grandpa|grandad|granddad|gran|granny|nan|nana|grandparent|grandson|granddaughter|grandchild|aunt|auntie|uncle|niece|nephew|cousin)";
const OF_BLOOD = new RegExp(`^(?:(?:older|elder|eldest|oldest|big|younger|youngest|little|baby|twin|half|late|estranged|only|birth|biological|real|own|first|second|great|maternal|paternal)[\\s-]+)*${KIN_WORD}$`);
const CHILD_TOO = /^(?:step|adopted|adoptive|foster)[\s-]?(?:son|daughter|child)$/;
const BY_MARRIAGE = new RegExp(`^(?:(?:step|adoptive|foster|god)[\\s-]?)?${KIN_WORD}(?:[\\s-]in[\\s-]law)?$`);
export const kinOf = (person) => {
  let kin = "";
  for (const field of ["title", "relationship", "role"]) {
    const whole = fold(person?.[field]).replace(/[.!]+$/, "");
    const his = whole.split(/\s*(?:[;,.:()]|\s[–—-]\s)\s*/)[0].match(/^his (.+)$/)?.[1] || "";
    if (his && (OF_BLOOD.test(his) || CHILD_TOO.test(his))) return "blood";
    if ((his && BY_MARRIAGE.test(his)) || (field !== "role" && (OF_BLOOD.test(whole) || BY_MARRIAGE.test(whole)))) kin = "family";
  }
  return kin;
};
// Never one of the People: they live their own lives, and "where" is where he knows them from.
export const atWork = (person) => Boolean(person) && person.group !== "people" && WORKING.has(person.status) && Boolean(person.where || person.orders)
  && ((person.group !== "friend" && !isFamily(person)) || Boolean(person.orders));
export const peopleAtWork = (circle) => normalizeCircle(circle).people.filter(atWork);

const wordIn = (text, name) => {
  const wanted = String(name ?? "").trim();
  if (!wanted) return false;
  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // More than one word, whatever its case ("the general storm"); one word only as written, so "a storm" is not Storm
  // (review, 2026-12-10).
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, /\s/.test(wanted) ? "iu" : "u").test(String(text ?? ""));
};
// After a skip: of those at work in `before` (the cards as the period found them), who the period showed at work.
// Heard from: a line of the skip's names them; or, for one not secret (a secret agent's work never names them), an
// event of the period does, by their name as the card has it. The rest are marked quiet; the heard, unmarked.
// { circle, heard: [names], quiet: [names], changed }
// Not secret, they are also heard by the short name the news uses ("Musk's directorate", "Gates opened the clinics"):
// in news about him (playerRelated, or naming `polity`), their surname or, for one name alone, that name, with its
// capital and only one of them by it; or, leading or sitting in an institution of his government the period's news
// names (`institutions`, runtime/government.js institutionsNamedIn). "This doesn't seem to work with gov or secret
// agents" (HazePURPLEx, 2026-12-10): the government's ministers were written of by surname and marked quiet.
export const settleCircleWork = (circle, { before = circle, lines = [], events = [], date = "", polity = "", institutions = [] } = {}) => {
  const working = peopleAtWork(before);
  let c = normalizeCircle(circle);
  if (!working.length) return { circle: c, heard: [], quiet: [], changed: false };
  // Named by a line of the skip's, found as applyCircleOps finds them ("General Storm" is Storm).
  const lineOps = readCircleLines(list(lines).map(String).join("\n"), { tagged: false });
  const named = new Set(lineOps.flatMap((op) => [fold(op.fields.name), ...[findPerson(before, op.fields.name), findPerson(c, op.fields.name)].filter(Boolean).map((person) => `#${person.id}`)]));
  const told = list(events).map((event) => `${event?.title ?? ""}\n${event?.description ?? ""}`).join("\n");
  const ours = list(events).filter((event) => event?.playerRelated === true || (polity && wordIn(`${event?.title ?? ""}\n${event?.description ?? ""}`, polity)))
    .map((event) => `${event?.title ?? ""}\n${event?.description ?? ""}`).join("\n");
  const shortOf = (name) => String(name).trim().split(/\s+/).at(-1);
  const shorts = new Map();
  for (const person of c.people) shorts.set(shortOf(person.name).toLowerCase(), (shorts.get(shortOf(person.name).toLowerCase()) || 0) + 1);
  const seatedIn = (name) => list(institutions).some((entry) => wordIn(`${entry?.head ?? ""}; ${entry?.officials ?? ""}`, name));
  const byShortName = (name) => {
    const short = shortOf(name);
    return short.length >= 4 && /^\p{Lu}/u.test(short) && shorts.get(short.toLowerCase()) === 1 && wordIn(ours, short);
  };
  const heard = [];
  const quiet = [];
  let changed = false;
  for (const was of working) {
    const now = c.people.find((p) => p.id === was.id || fold(p.name) === fold(was.name));
    if (!now) continue;
    const spoken = named.has(fold(was.name)) || named.has(`#${was.id}`) || (was.group !== "secret" && (wordIn(told, was.name) || byShortName(was.name) || seatedIn(was.name)));
    (spoken ? heard : quiet).push(now.name);
    const mark = spoken ? "" : dateOf(date) || now.quiet || UNDATED;
    // The same orders as the skip was given, still standing after it: one more period they have stood unsettled
    // ("standing order doesnt seem to do anything", HazePURPLEx, 2026-12-11: five weekly skips wrote his usual work).
    const periods = now.orders && now.orders === was.orders ? now.ordersPeriods + 1 : now.ordersPeriods;
    if (mark === now.quiet && periods === now.ordersPeriods) continue;
    // (The rest of the circle kept: its sync marks say which cards he removed.)
    c = { ...c, people: c.people.map((p) => (p.id === now.id ? { ...p, quiet: mark, ordersPeriods: periods } : p)) };
    changed = true;
  }
  return { circle: normalizeCircle(c), heard, quiet, changed };
};

// --- What the AI is told -----------------------------------------------------------------------------

const GROUP_HEADING = { circle: "Inner circle", friend: "Friends", secret: "Secret agents (nobody else knows they work for him)", people: "People in his life (not his to command: each lives their own life and acts as themselves)" };
// What they are to him, as the AI is told it.
const STAGE_TOLD = { met: "someone he has met", talking: "someone he is talking to (in touch, nothing official)", dating: "he is dating them", girlfriend: "his GIRLFRIEND", wife: "his WIFE", ex: "his EX (it is over)", friend: "a friend", family: "family" };
const stageTold = (p) => {
  if (!p.stage) return "";
  const since = stageSince(p);
  const before = list(p.stages).slice(0, -1).map((entry) => entry.stage).filter((stage) => ["dating", "girlfriend", "wife", "ex"].includes(stage));
  return `to him: ${p.hush ? "his SECRET girlfriend (never public)" : STAGE_TOLD[p.stage]}${since ? ` since ${since}` : ""}${p.stage === "ex" && before.length ? `, once his ${before.at(-1) === "dating" ? "date" : before.at(-1)}` : ""}`;
};
const personLine = (p, { deeds = 0, date = "", wants = false, owes = false } = {}) => {
  // Their age today, from when they were born (runtime/ages.js); "about" where only the year is known. The dead grow no older.
  const age = p.status === "dead" ? null : ageNow(p, date), family = relativesTold(p, date);
  const bits = [
    p.title ? `${p.name}, ${p.title}` : p.name,
    p.role,
    // (A child by their mark is told as one, in the place of the age: the story must know it.)
    age === null ? (p.grown === "child" && p.status !== "dead" ? "a child" : "") : `age ${/^-?\d+$/.test(p.born) ? "about " : ""}${age}`,
    p.species ? `species: ${p.species}` : "",
    p.powers ? `powers: ${p.powers}` : "",
    p.deal ? `the deal: ${p.deal}` : "",
    p.where ? `${p.group === "people" ? "he knows them from" : "now"}: ${p.where}` : "",
    p.standing ? `gets on with him: ${p.standing.toUpperCase()}${p.feels ? ` (${p.feels})` : ""}` : p.feels ? `how they see him: ${p.feels}` : "",
    stageTold(p),
    p.met ? `met: ${p.met}` : "",
    p.since ? `known since ${p.since}` : "",
    p.relationship && !saysStage(p) ? `between them: ${p.relationship}` : "",
    p.partner ? `their own relationship: with ${p.partner}` : "",
    family ? `their family: ${family}` : "",
    // (Not of his wife, whom he goes home to.)
    p.lastSeen && p.stage !== "wife" ? `last seen ${p.lastSeen}` : "",
    p.orders ? `standing orders: ${p.orders}` : "",
    p.status !== "active" ? `status: ${p.status.toUpperCase()}` : "",
    p.loyalty ? `loyalty: ${p.loyalty}` : "",
    p.talent ? `what he alone sees in them: ${p.talent}` : "",
    ...(wants || owes ? wantBits(p, { debt: !wants }) : []),
    p.quiet && atWork(p) ? (p.quiet === UNDATED ? "no word from them in the last time skip" : `no word from them in the time skip to ${p.quiet}`) : "",
    p.notes,
  ].filter(Boolean);
  const done = deeds ? p.deeds.slice(-deeds).map((d) => `${d.date ? `${d.date} ` : ""}${d.text}`) : [];
  return `- ${bits.join("; ")}${done.length ? ` (lately: ${done.join("; ")})` : ""}`;
};
// `wanting`: the ids of those whose wants are told with them; `owing`: of those whose debts to him are.
export const circleText = (circle, { deeds = 0, date = "", wanting = [], owing = [] } = {}) => {
  const c = normalizeCircle(circle);
  return CIRCLE_GROUPS.map((group) => {
    const here = c.people.filter((p) => p.group === group);
    return here.length ? `${GROUP_HEADING[group]}:\n${here.map((p) => personLine(p, { deeds, date, wants: wanting.includes(p.id), owes: owing.includes(p.id) })).join("\n")}` : "";
  }).filter(Boolean).join("\n");
};

// Whether someone is after something of their own that the story may give them: anyone he has met or is in touch with, and
// anyone who works for him; never the dead, nor one marked as wanting nothing (HazePURPLEx, 2026-12-22).
export const mayWant = (person) => Boolean(person) && person.status !== "dead" && !person.noWants && (worksForHim(person) || person.stage === "talking" || !neverMet(person));
// Whether `text` names them: by their whole name, or by one word of it that no other card has.
const namedIn = (people, text) => {
  const said = String(text ?? "");
  if (!said.trim()) return () => false;
  const counts = new Map();
  for (const person of people) for (const word of new Set(tokens(plainName(person.name)))) counts.set(word, (counts.get(word) || 0) + 1);
  return (person) => wordIn(said, person.name) || plainName(person.name).split(/\s+/).some((word) => word.length >= 3 && counts.get(fold(word)) === 1 && wordIn(said, word));
};
// The cards the AI is told of: all of them, up to CIRCLE_MOST.told. Of more, everyone who serves him, is with him or is his family or friend, those `about` names, and
// then whoever he has seen or heard of last. The others are only not told of: a line about one of them still finds their card.
const CLOSE = Object.freeze(["talking", "dating", "girlfriend", "wife", "family", "friend"]);
export const toldCircle = (circle, about = "") => {
  const c = normalizeCircle(circle);
  if (c.people.length <= CIRCLE_MOST.told) return circle;
  const close = (person) => person.status !== "dead" && (person.group !== "people" || CLOSE.includes(person.stage));
  const told = new Set([...c.people.filter(close), ...byLatest(c.people.filter((person) => !close(person) && person.status !== "dead"), namedIn(c.people, about)), ...c.people.filter((person) => person.status === "dead")].slice(0, CIRCLE_MOST.told));
  return { ...c, people: c.people.filter((person) => told.has(person)) };
};
// Whose wants are told, and who is still to be given one. `about`: what is being said or done now, whose people come first.
const wantersOf = (circle, about = "", room = WANTS_ROOM.skip) => {
  const people = normalizeCircle(circle).people;
  const ordered = byLatest(people.filter((p) => p.status !== "dead"), namedIn(people, about));
  const wanting = fitting(ordered.filter((p) => p.wants).slice(0, WANTS_TOLD), room);
  const told = wanting.kept;
  return {
    told,
    owing: fitting(ordered.filter((p) => p.owes && !told.includes(p)).slice(0, WANTS_TOLD), Math.max(0, wanting.left), { debt: true }).kept,
    empty: wanting.left < WANTS_ROOM.toAsk || told.length >= WANTS_TOLD ? [] : ordered.filter((p) => !p.wants && mayWant(p)).slice(0, WANTS_ASKED),
  };
};

// Their age goes down with them (the owner's yes, 2026-12-27: "is there no way for age of people to be done automatically"), so that he is not asked for
// it before every scene. A new character's is part of making them up; of anybody else, only what the story shows. The check is not here: sceneGate.js.
// i18n-ignore: the model's instructions, never shown.
// The words that let it say Adult or Child where the years aren't clear: read when they come (withGrown), and asked for since the owner saw them and said yes (2026-12-27).
export const MARKS_ASKED = true;
const AGES_ASKED = "- Their age goes on the add line, always (age: <years>): somebody you bring into the story yourself has one from the start, and of anybody else write what the story says or plainly shows. It is their true age, children and teenagers too, never one chosen so that something can happen. Where it isn't clear, leave it out: the game asks him.";
const MARKS_TOO = "- Their age goes on the add line, always (age: <years>): somebody you bring into the story yourself has one from the start, and of anybody else write what the story says or plainly shows. It is their true age, children and teenagers too, never one chosen so that something can happen. Where the years aren't clear but it is plain which they are, write grown: adult or grown: child instead, just as truly. Where neither is clear, leave both out: the game asks him.";
export const ageRule = (marks = MARKS_ASKED) => (marks ? MARKS_TOO : AGES_ASKED);
export const AGE_RULE = ageRule();
// The same on a skip's own line.
export const skipAgeField = (marks = MARKS_ASKED) => (marks ? "age: <their true age in years, whatever it is; where only that is plain, grown: <adult or child> instead; neither where it isn't clear>" : "age: <their true age in years, whatever it is; left out where it isn't clear>");
const ADVISOR_GRAMMAR = [
  "To change the cards, add one line per change at the end of the reply (the game files them and takes them out of what is shown):",
  "[CIRCLE] <add|update|remove> | name: <name> | field: value | field: value",
  "Fields: group (circle, friend, secret or people), title, role, species, powers, deal (a secret agent's agreement: what they do for him and what he gives them), where (where they are and what they are doing), orders (what they do without being asked), status (active, wounded, missing, captured, exposed, retired or dead), loyalty, standing (how they get on with him: hostile, cold, neutral, warm or close), feels (why, or how they see him, a few words), met (where and how he met them), stage (what they are to him: met, known, talking, dating, girlfriend, wife, ex, friend or family), relationship (only what the stage does not say, in a word or two: cooling off, rivals, client), partner (who they are with other than him, by name, and how it stands: \"Hugo Carrington, on-off boyfriend\"; none when it ends), parents (their mother and father, by name), born (when they were born: YYYY-MM-DD, or the year; or age: <years> as of today, and the game keeps their age from then on), origin (the country their family is from), notes (what is known of them, written whole as it should now read: it replaces what was there, and is the same note as her contact's and profile's, so write it on one of them only; facts about them, never a remark about the filing such as \"unchanged\"), " + ADVISOR_WANTS + ", deed (something they just did, a few words: it is added to their record).",
  "Keep the cards up to date yourself, without being asked; he never has to add anyone by hand:",
  "- Add someone the moment the story makes them his: he appoints, recruits, hires, summons or creates them, they swear themselves to him, or he takes them on as an agent, commander, advisor or guard (group: circle); or he and someone become friends (group: friend); or he makes a secret deal with anyone or anything to work for him unknown to the world, or sends someone in as a hidden agent (group: secret, with the deal). Fill in every field the story has given (title, role, species, powers, where, orders); leave out what it has not.",
  AGE_RULE,
  "- When he says that an age on the cards is wrong, put it right at once, without questions: [CIRCLE] update | name: <name> | age: <the age he says>. Never do it of your own accord. Somebody who has been under 18 since their record began stays so until their 18th birthday: say so, and write no line.",
  "- Write a deed line whenever one of them does something in the story, and an update when they are sent somewhere, given new orders, hurt, lost or killed. Use their names exactly as the cards have them, and never add someone who is already there.",
  "- People: everyone else in his life who will come up again: a teacher, a boss, a colleague, a classmate, a neighbour, a landlord, a doctor, a coach, a rival (group: people). Add one the second time they appear, or the first time if they plainly matter (his new boss, his form tutor), always with met where he has met them (where and how, and the day). role is who they are to him (\"maths teacher at Westbrook Academy\"); where is where he knows them from, his school or job named exactly as his Character sheet has it; standing and feels say how they get on with him and why. Move their standing when the story changes it (he aces her exam: warm; he skips three shifts: cold), with a deed for what happened between them. They are not his to command: they do what they would do.",
  "- Everyone in his life has one card here, the women he courts or sleeps with too: the game gives one to everyone in the household's records and on his phone, and keeps a person's notes, where they met and how things stand (relationship) the same on her card and her contact. Her romance itself (nights, lover, profile) is filed in the household's records; never remove her card when she becomes romantic.",
  "- STAGE is the one answer to what someone is to him, apart from group (what they do for him): a secret agent can be his girlfriend too, with both kept. Move it as the story does: met once they have met, known once he knows them and they are part of his life but not in touch, talking when they are in touch and it could go somewhere, dating once they have been on a date, ex when it ends, and back to met where it was never more than business. girlfriend and wife are his word alone: write them only when he says it or agrees to it in his own message, never because a date went well. The game keeps the household's girlfriends and Brides the same, so write it in one place only.",
  "- Secret agents stay secret: nobody in the story knows they work for him, and nobody but he and the agent is ever told of the deal. Their work shows in the world only as its results, never traced to him, until he reveals one or the story exposes them (then status: exposed).",
].join("\n");

// Short commands he may type to the Advisor for the cards. Each is answered in one or two lines, out of the story,
// with the [CIRCLE] lines that carry it out.
const ADVISOR_COMMANDS = [
  "Commands for the cards (each covers only that message; answer in a line or two and write the [CIRCLE] lines that carry it out):",
  "- RECRUIT > <name>, <title>, <role>: adds them to his inner circle, with anything else he says (species, powers, where, orders).",
  "- FRIEND > <name>, <who they are>: adds them to his friends.",
  "- PERSON > <name>, <who they are>, <how they get on with him>: adds them to the People in his life (group: people), with where he knows them from if he says.",
  "- AGENT > <name>, <what they are>, <the deal>: adds a secret agent (anyone or anything), with their deal, unknown to the world.",
  "- ASSIGN > <name>: <where and what>: sends them there; their card's where changes now, and the work itself is carried out in the next time skip's events, so tell him it is under way, never how it turned out.",
  "- ORDERS > <name>: <standing orders>: what they now do without being asked.",
  "- CONDITION > <name>: <active, wounded, missing, captured, exposed, retired or dead>: changes their status.",
  "- DISMISS > <name>: takes them off the cards.",
  "- BRIEF > <name>: they report to him in their own voice, a few lines: what they have been doing, from their card and what has happened.",
  "- CIRCLE: the cards as a short list, each with their title, where they are and status. Nothing changes.",
].join("\n");

// The People whose card shows no meeting with him: the game takes each for a stranger (runtime/phoneTexts.js
// notMetOnRecord), so a meeting not written down makes someone he knows one (Nell, met at his table and filed with no
// word of it: HazePURPLEx, 2026-12-16).
// No meeting of any kind on their card. Texting alone ("talking") is no meeting.
export const neverMet = (person) => !person?.met && !person?.since && !person?.relationship && ["", "talking", undefined].includes(person?.stage);
// One of the world's he hasn't met, nor so much as texted: nobody whose birthday or number he has, or who is on a list of his (BUGS.md B-549).
export const isStranger = (person) => person?.group === "people" && !person.stage && neverMet(person);
// The people a plan of his with them, kept between two worlds, has had him meet: "See Harriet Penrose", played out in a skip with no word of
// her card, left her under "Haven't met" (BUGS.md B-543). By the name on the plan, and never by what it says. Texting somebody stays as it is, with the
// meeting written down.
export const withMetByPlans = (before, after) => {
  if (!after?.circle || before?.schedule === after?.schedule) return after;
  const had = new Map(list(before?.schedule?.plans).map((plan) => [plan?.id, plan?.status])), met = new Map();
  for (const plan of list(after?.schedule?.plans)) {
    if (plan?.status !== "done" || !plan.with || had.get(plan.id) === "done") continue;
    for (const name of [plan.with, ...String(plan.with).split(/\s*(?:,|&|\band\b)\s*/i)]) { const key = fold(name); if (key && !met.has(key)) met.set(key, plan); }
  }
  let changed = false;
  const people = met.size ? list(after.circle.people).map((person) => {
    const plan = met.get(fold(person?.name));
    if (!plan || person.group !== "people" || person.status === "dead" || !neverMet(person)) return person;
    changed = true;
    const seen = { ...person, lastSeen: dateOf(plan.date) || person.lastSeen };
    return person.stage ? { ...seen, met: oneLine(plan.where ? `${plan.what}, ${plan.where}` : plan.what, 200) } : withStage(seen, "met", plan.date);
  }) : [];
  return changed ? { ...after, circle: { ...after.circle, people } } : after;
};
// Whoever's card has turned "dead" between two worlds died that day, unless the card says which. Asked wherever a change is written down
// (recordChanges.js), so that nobody who writes one has to think of it. Of somebody whose card came as a dead one's, the day isn't known.
export const withDeathDays = (before, after, date) => {
  if (!dateOf(date) || !after?.circle || before?.circle === after.circle) return after;
  const alive = new Set(list(before?.circle?.people).filter((person) => person?.status !== "dead").map((person) => person?.id || fold(person?.name))), dies = (person) => person?.status === "dead" && !person.died && alive.has(person.id || fold(person.name));
  return list(after.circle.people).some(dies) ? { ...after, circle: { ...after.circle, people: after.circle.people.map((person) => (dies(person) ? { ...person, died: dateOf(date) } : person)) } } : after;
};
const notMetYet = (circle) => {
  const names = normalizeCircle(circle).people.filter((p) => p.group === "people" && p.status !== "dead" && neverMet(p)).map((p) => p.name);
  return names.length ? `NO MEETING ON RECORD with: ${names.join(", ")}. The game takes each of them for a stranger to him. The moment he meets one in the story, or where this chat or the events show he already has, write it: [CIRCLE] update | name: <name> | met: <where and how, and the day>.` : "";
};
// `about`: what he has just said, whose people's wants come first.
export const advisorCircleBlock = (whole, { player = "", date = "", about = "" } = {}) => {
  const circle = toldCircle(whole, about);
  const { told, owing } = wantersOf(circle, about, WANTS_ROOM.advisor);
  const text = circleText(circle, { deeds: 2, date, wanting: told.map((p) => p.id), owing: owing.map((p) => p.id) });
  return [
    `[${player || "The player"}'s Inner Circle, Friends, Secret Agents and the People in His Life, Kept by the Game]`,
    text || "Nobody recorded yet.",
    "These are the people around him as they stand: they are where the cards say, do what their orders say, and have the powers written there, no more. A dead, missing or captured one cannot act until the story changes it.",
    notMetYet(circle),
    ADVISOR_GRAMMAR,
    ADVISOR_COMMANDS,
  ].filter(Boolean).join("\n\n");
};

// What a result of theirs does to his stats ("it does not seem to fully effect stats? … other then the ones we used
// before?", HazePURPLEx, 2026-12-11): the skip wrote their deeds and moved no stat for any of them. Shared with his
// government's institutions (runtime/government.js), so both are told alike. Every stat the sheet keeps, the
// scenario's own as much as the standard ones.
// i18n-ignore: the model's instructions, never shown.
export const STAT_EFFECT_RULE = (whose) => `WHAT IT MOVES: a real result of ${whose} work (a source turned, a leak found or plugged, a rival removed or exposed, a law passed, a deal won, an operation blown) moves the stats it touches in the impacts of the event that shows it, by the size of what was done: any stat of the sheet, the scenario's own included (intelligence, stability, security, reputation, sovereignty, or whatever this scenario's sheet keeps), up or down. A failure or an exposure costs as much as a success gains. Where the player is one person, it moves his own stats with a stat line instead. Routine watching and preparing moves nothing.`;

// The skip's list of those owing an outcome, those it last left without a word first.
const workSection = (circle, who) => {
  const working = peopleAtWork(circle).sort((a, b) => Number(Boolean(b.quiet)) - Number(Boolean(a.quiet)));
  if (!working.length) return [];
  return [
    `AT WORK THIS PERIOD: each of these is carrying out an assignment or standing orders for ${who}, and every one gets an outcome or a step forward this period (success, progress, a setback, capture or death), shown in an event and recorded with a circle update line with their deed. One event may carry several. A secret agent's outcome shows as its result only, never naming them or ${who}; their circle line is how the game knows it was theirs.`,
    `Their ORDERS come first: where someone has orders, this period's outcome is of the orders, not of their usual work. Orders that are one task (to find, take, kill, steal, deliver, meet or win someone over) are attempted: a first period may prepare, but orders marked DUE are carried out or fail THIS period, or, where an event above already shows it, the line alone ends them (orders: done). Ongoing orders (guard, watch, run something) carry on.`,
    ...working.map((p) => `- ${p.name}${p.group === "secret" ? " (secret: their circle update line is the only way the game knows what they did)" : ""}: ${[p.orders ? `ORDERS${p.ordersPeriods > 0 ? ` (DUE: standing ${p.ordersPeriods} period${p.ordersPeriods > 1 ? "s" : ""} with no result)` : ""}: ${p.orders}` : "", p.where ? `usual work: ${p.where}` : ""].filter(Boolean).join("; ")}${p.quiet ? " (NOTHING CAME OF THEM LAST PERIOD: answer them first)" : ""}`),
    STAT_EFFECT_RULE("their"),
    `Write a circle update line with a deed for every one listed here, in characterUpdates, before the answer ends.`,
  ];
};

// `from`, `to`: the period; `about`: his Actions, whose people's wants come first; `room`: how many of them may ask
// something of him in it (waiting.js roomIn).
export const skipCircleBlock = (whole, { player = "", date = "", from = date, to = "", about = "", room = 0, steps = undefined, powerful = false } = {}) => {
  const circle = toldCircle(whole, about);
  const { told, empty } = wantersOf(circle, about);
  const text = circleText(circle, { deeds: 1, date, wanting: told.map((p) => p.id) }) || "Nobody yet.";
  const who = player || "the player";
  const end = to || (from ? addGameDays(from, 30) : "");
  return [
    `[${who}'s Inner Circle, Friends, Secret Agents and the People in His Life]`,
    `Each carries on with their assignment and standing orders, with the powers written here; a dead, missing or captured one does nothing.`,
    text,
    ...workSection(circle, who),
    ...skipWantsText({ told: told.length, empty: empty.map((p) => p.name), who, days: diffGameDays(from, end) ?? 30, room, steps, powerful }),
    ...(normalizeCircle(circle).people.some((p) => p.group === "secret") ? [`Secret agents: nobody in the world knows they work for ${who}. Their work shows in this period's events only as its results (a leak, a sudden change of heart, an accident, a vote that turns), never credited to him or named as his, unless an event of this period exposes one: then write it, with status: exposed.`] : []),
    ...(normalizeCircle(circle).people.some((p) => p.group === "people") ? [`The people in ${who}'s life carry on with their own lives this period; one who meets him or hears of what he did may think better or worse of him. When an event changes how one of them gets on with him, write: circle update | name: <name> | standing: <hostile, cold, neutral, warm or close> | feels: <why, a few words> | deed: <what happened between them>, and where it is their first meeting, met: <where and how, and the day>. Where an event changes what one of them is to him, add stage: <met, known, talking, dating, friend, or ex where it plainly ended>; never girlfriend or wife, which only ${who} decides. One with a relationship of their own is with that person until an event changes it: then write circle update | name: <name> | partner: <who, and how it stands; none when it ends>.`] : []),
    "When an event has one of them do something, move, or be hurt, lost or killed, write a characterUpdates line, their name exactly as above: circle update | name: <name> | where: <where they are now> | status: <active, wounded, missing, captured, exposed, retired or dead> | deed: <what they did, a few words> | orders: done (only when their orders were carried out or failed for good). Give only the fields that changed.",
    `When one has ${who} appoint, recruit, summon or create someone by name to serve him, befriend someone, make a secret deal with someone to work for him, or meet someone who will plainly matter in his life (a new boss, a teacher, a neighbour, a rival), add them: circle add | name: <name> | group: <circle, friend, secret or people> | title: <title> | role: <role> | species: <species, if not human> | deal: <for a secret agent, the deal> | where: <where they are, or for people where he knows them from> | standing: <for people, how they get on with him> | origin: <the country their family is from> | ${skipAgeField()}. Only people the events name, and never someone already listed. Never remove anyone.`,
  ].join("\n");
};

// One of them, talking to the player (a diplomacy channel by their name): their own card.
export const speakerCircleBlock = (circle, speaker, { date = "" } = {}) => {
  const person = findPerson(circle, speaker);
  if (!person) return "";
  return [
    `[${person.name}'s Own Card, as the Game Keeps It]`,
    person.group === "people"
      ? `You are someone in his life${person.role ? `: ${person.role}` : ""}, not his to command: you live your own life and speak as yourself. Speak to him as this card says you get on with him${person.standing ? ` (${person.standing}${person.feels ? `: ${person.feels}` : ""})` : ""}, and remember what has happened between you.`
      : `You are ${person.group === "friend" ? "his friend" : person.group === "secret" ? "his secret agent: nobody else knows you work for him, and you keep it that way" : "one of his inner circle"}. Speak and act as this card says: where you are, your orders, your powers${person.group === "secret" ? ", your deal with him" : ""} and what you have done.`,
    // (Not what he sees in them: that is his alone.)
    personLine({ ...person, talent: "" }, { deeds: 5, date }),
    ownWantText(person),
  ].filter(Boolean).join("\n");
};
