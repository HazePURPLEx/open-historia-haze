// One list of people (HazePURPLEx, 2026-12-13: "merge the circle, household contacts and phone into one record per
// person, with each screen showing its own view. Notes and status are kept once, so the Advisor, the skips and the map
// all see the same person").
//
// Everyone in his life has one card on the People screen (world.circle.people, runtime/circle.js). The household's
// contacts and profiles (runtime/household.js) and the phone's conversations (runtime/phoneTexts.js) keep what is
// theirs alone (her number, her black card, who she is in private, the texts), and share what is the same person's
// with the card, kept once:
//   notes          the card's notes = her contact's notes = her profile's notes
//   relationship   how things stand between them ("flirting"): the card's relationship = her contact's status
//   met            where and how he met them: the card's met = her contact's met
//   since          since when he has known them: the earliest the card and the contact say, on both
//   lastSeen       the last day he saw, spoke to or texted them: the latest of the card, the contact and the phone
// and the phone's line of who each one is (thread.role) is the card's.
//   stage          what they are to him (circle.js STAGES): the card's, and the household's Brides (wife) and
//                  girlfriends are the same people. Whichever was changed is followed by the other; a girlfriend or wife
//                  taken off the household's list is his ex, on the card, with the day. Someone he has met is "met", and
//                  one he texts and who texts him is "talking", once: moved back by anyone, texting does not raise them
//                  again ("the systems were developed seperate", HazePURPLEx, 2026-12-16).
//
// syncPeople runs as the world is read and written (gameState.js normalizeWorldState), so whichever list the
// Advisor, a skip, the records checker or he himself changed, every view has the change by the next read. What the
// shared fields said at the last sync is kept on the circle (circle.synced): a list whose value has changed since is
// the one written to, and its value is copied to the others; a list that is new to the person adds its value to theirs
// rather than replacing it. Nothing anyone wrote is dropped: the first sync of an old save joins what each list said.
// A card he removed is not made again from her contact (circle.synced marks it gone) until a card of that name is
// made again. People are matched by exact name, folded as the household folds them (accents, case and punctuation).
import { settleFound } from "./foundPeople.js";
import { withRobotTexts } from "./robotPeople.js";
import { foldName, normalizeHousehold, withPartings, withPersonRenamed, withStageRecord, withoutAdultRecords } from "./household.js";
import { CIRCLE_MOST, ROMANTIC_STAGES, normalizeCircle, normalizePerson, parentsOf, saysStage, stageAllowed, stageNamed, stageSince, withStage } from "./circle.js";
import { withScheduleRenamed } from "./schedule.js";
import { underAges } from "./sceneGate.js";
import { ageNow, ageNumber, bornFromAge, isAgeless, saysUnder } from "./ages.js";

// What the shared fields hold at most, on every list (circle.js FIELD_MOST, household.js normalizeContact/Profile).
export const PEOPLE_FIELD_MOST = Object.freeze({ notes: 800, relationship: 60, met: 240 });
const SHARED = Object.freeze(["notes", "relationship", "met"]);
// Each list's own name for a shared field (a contact's status is the card's relationship).
const FIELD_ON = Object.freeze({
  card: { notes: "notes", relationship: "relationship", met: "met" },
  contact: { notes: "notes", relationship: "status", met: "met" },
  profile: { notes: "notes" },
});
const LETTER = Object.freeze({ card: "c", contact: "k", profile: "p" });
const GROUP_WORDS = Object.freeze({ friend: "family or friend", circle: "inner circle", secret: "secret", people: "someone in his life" });

const list = (value) => (Array.isArray(value) ? value : []);
const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
// Cut to fit at a clause or a word, never mid-word (a contact's status "…Tuesdays at he", the Oxford game, 2026-12-14).
const fit = (value, most) => {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= most) return text;
  const cut = text.slice(0, most + 1);
  const clause = Math.max(cut.lastIndexOf("; "), cut.lastIndexOf(", "), cut.lastIndexOf(". "));
  const at = clause >= most / 3 ? clause : cut.lastIndexOf(" ");
  return (at > 0 ? cut.slice(0, at) : text.slice(0, most)).replace(/[\s,;:–—-]+$/, "");
};
// "Not met yet" on a card whose person he has met: a contact, a lover, or texts (Clemency's card after their night,
// the Oxford game, 2026-12-14). The clause goes; the rest of where they are stays.
const NOT_MET = /\s*[;,.]?\s*\bnot met (?:yet|him yet)\b\.?/i;
const withoutNotMet = (where) => String(where ?? "").replace(NOT_MET, "").replace(/^[\s;,.]+|[\s;,]+$/g, "");
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value ?? ""));
const earliest = (...dates) => dates.filter(isDate).sort()[0] || "";
const latest = (...dates) => dates.filter(isDate).sort().at(-1) || "";
// { "<name, folded>": the last day he was with them }, of the plans that came off and the nights kept (household.js log).
export const togetherDays = (world) => {
  const days = new Map(), note = (name, date) => { const key = foldName(name); if (key && isDate(date)) days.set(key, latest(days.get(key), date)); };
  for (const plan of list(world?.schedule?.plans)) if (plan?.status === "done" && plan.with) for (const name of String(plan.with).split(/\s*(?:,|&|\band\b)\s*/i)) note(name, plan.date);
  for (const row of list(world?.household?.log?.rows)) note(row?.name, row?.lastNight);
  for (const night of list(world?.household?.log?.nights)) note(night?.name, night?.date);
  return days;
};

// Who a card says someone is to him, as one line: their title, role, how things stand, and which of his lists.
// Never cut mid-word: a part that would not fit is left out.
const STAGE_ROLE = Object.freeze({ dating: "he is dating them", girlfriend: "his girlfriend", wife: "his wife", ex: "his ex", family: "family" });
// (A title its role says again, "Junior writer" and "Junior writer at a London culture magazine", is said once.)
const titleOnce = (person) => (line(person?.role, 200).toLowerCase().includes(line(person?.title, 120).toLowerCase()) ? "" : person?.title);
export const cardRoleOf = (person) => [titleOnce(person), person?.role, person?.hush ? "his secret girlfriend" : STAGE_ROLE[person?.stage], saysStage(person) ? "" : person?.relationship, person?.stage === "family" && person?.group === "friend" ? "" : GROUP_WORDS[person?.group]]
  .map((part) => line(part, 120)).filter(Boolean)
  .reduce((kept, part) => (kept && `${kept}, ${part}`.length > 120 ? kept : kept ? `${kept}, ${part}` : part), "");

// Several lists' values as one, each said once: a value another already holds whole adds nothing.
const joined = (values, most, separator = " ") => {
  const kept = [];
  for (const value of values.map((v) => line(v, most * 2)).filter(Boolean)) {
    const folded = value.toLowerCase();
    if (kept.some((have) => have.toLowerCase().includes(folded))) continue;
    for (let index = kept.length - 1; index >= 0; index -= 1) if (folded.includes(kept[index].toLowerCase())) kept.splice(index, 1);
    kept.push(value);
  }
  if (kept.length < 2) return (kept[0] || "").slice(0, most);
  return kept.map((value) => (/[.!?]$/.test(value) || separator !== " " ? value : `${value}.`)).join(separator).slice(0, most);
};

// One shared field's value for a person, from what each of their lists says now and said at the last sync.
const settle = (field, here, was) => {
  const most = PEOPLE_FIELD_MOST[field];
  const separator = field === "notes" ? " " : "; ";
  const values = here.map(({ source, record }) => ({ source, value: fit(record[FIELD_ON[source][field]], most) }));
  if (!was) return field === "relationship"
    // The first time: how things stand is one word or two, the contact's where the card has none.
    ? (values.find((v) => v.source === "contact" && v.value) || values.find((v) => v.value))?.value || ""
    : joined(values.map((v) => v.value), most, separator);
  const before = fit(was[field], most);
  const had = String(was.in || "");
  // Changed since: a list that had them and now says otherwise (cleared too), or one new to them that says something.
  const edited = values.filter((v) => had.includes(LETTER[v.source]) && v.value !== before);
  const added = values.filter((v) => !had.includes(LETTER[v.source]) && v.value && v.value !== before);
  let value = before;
  if (edited.length === 1) value = edited[0].value;
  // Several lists changed at once: the card's how-things-stand, and for notes and met the fullest of what was written.
  // Joining them piled each reply's notes onto the last (the Oxford game's Joanne, her card, contact and profile each
  // written with a different note every reply, HazePURPLEx, 2026-12-14).
  else if (edited.length > 1) value = field === "relationship" ? (edited.find((v) => v.source === "card") || edited[0]).value : [...edited].sort((a, b) => b.value.length - a.value.length)[0].value;
  if (added.length) value = field === "relationship" ? (value || added[0].value) : joined([value, ...added.map((v) => v.value)], most, separator);
  return value;
};

// What someone is to him now, from his lists: their card's stage, what the household has them as (`record`), and what
// both were at the last sync. `talks`: they text each other, and he does not command them; `met`: his records show he
// has met them. { stage, talked }
const settleStage = ({ card, record, was, relationship, talks, met, kin }) => {
  const now = card.stage || "";
  const first = !was || was.stage === undefined;
  const recordMoved = first ? Boolean(record) : record !== (was.record || "");
  const cardMoved = !first && now !== was.stage;
  let stage = now;
  if (recordMoved && record) stage = record;
  else if (recordMoved && !cardMoved) stage = "ex";
  // How things stand, written as one of a stage's own words ("dating"), moves one not more than that already.
  const said = stageNamed(relationship);
  if (stage === now && !cardMoved && (first || relationship !== was.relationship) && ["talking", "dating", "ex"].includes(said) && ["", "met", "known", "talking", "dating"].includes(stage)) stage = said;
  let talked = was?.talked === true || !["", "met", "known"].includes(stage);
  if (talks && !talked) { stage = "talking"; talked = true; }
  if (!stage && kin) stage = "family";
  if (!stage && met) stage = "met";
  return { stage, talked };
};

// Their ambition as he typed it on their private page (personalRecords.js `goal`) and what their card says they want are one
// answer (wants.js): one typed before the cards had any goes on the card, once, and goes from there when the card's changes.
const settleGoal = (card, goal, was) => {
  const typed = line(goal, 160);
  if (!typed || typed === card.wants) return { goal: typed, wants: card.wants };
  return !card.wants && !card.noWants && was?.goal !== typed ? { goal: typed, wants: typed } : { goal: "", wants: card.wants };
};
const sameRecord = (a, b) => Object.keys(b).every((key) => a[key] === b[key]);

// The world with its people's lists brought into line. The same object where nothing changed. `circle` and
// `household` are already normalised (gameState.js); the phone is read as stored and only its roles are written.
// Family words a phone may give as a name, and what a card says of the one they mean.
const KIN = Object.freeze([
  [["mum", "mom", "mam", "mummy", "mommy", "mother", "ma", "mama"], /\bmother\b|\bmum\b|\bmom\b/i],
  [["dad", "daddy", "father", "pa", "papa", "pops"], /\bfather\b|\bdad\b/i],
  [["nan", "nana", "gran", "granny", "grandma", "grandmother"], /\bgrand(mother|ma)\b|\bgran(ny)?\b|\bnan(a)?\b/i],
  [["grandad", "grandpa", "granddad", "grandfather"], /\bgrand(father|pa|dad)\b/i],
]);
// The one card a family word means ("Mum" → the card that says "His mother"), or -1: none, or more than one.
export const kinCardIndex = (people, name) => {
  const key = foldName(name);
  const kin = KIN.find(([words]) => words.includes(key));
  if (!kin) return -1;
  const matches = list(people).map((person, index) => [index, cardRoleOf(person)]).filter(([, role]) => kin[1].test(String(role || "")));
  return matches.length === 1 ? matches[0][0] : -1;
};
// `date`: the game's day, where the caller knows it, for a stage reached with no day of its own.
// A card whose title is just who they are in his family ("His mother") is family, with nothing to fill in.
const KIN_TITLES = new Set(["mother", "father", "mum", "mom", "dad", "sister", "brother", "son", "daughter", "grandmother", "grandfather", "aunt", "uncle", "cousin"].flatMap((word) => [word, `his ${word}`]));
const withRobotsBack = (threads, all) => {
  const robots = list(all).filter((thread) => thread?.robot), at = (thread) => list(all).findIndex((one) => one?.id === thread?.id);
  return robots.length ? [...threads, ...robots].sort((a, b) => at(a) - at(b)) : threads;
};
export const syncPeople = (given, { date = "" } = {}) => {
  if (!given || typeof given !== "object") return given;
  // (Somebody he found and has met now: foundPeople.js.)
  const world = settleFound(withRobotTexts(given));
  const circle = world.circle && typeof world.circle === "object" ? world.circle : { people: [] };
  const household = world.household && typeof world.household === "object" ? world.household : null;
  const phone = world.phone && typeof world.phone === "object" ? world.phone : null;
  const contacts = list(household?.contacts);
  const profiles = list(household?.profiles);
  // (A conversation with a robot of his is with no person: robotPeople.js.)
  const threads = list(phone?.threads).filter((thread) => !thread?.robot);
  const recordAt = new Map([...list(household?.girlfriends).map((record) => [foldName(record?.name), { stage: "girlfriend", record }]), ...list(household?.brides).map((record) => [foldName(record?.name), { stage: "wife", record }])]);
  if (!list(circle.people).length && !recordAt.size && !contacts.length && !profiles.length && !threads.length && !circle.synced) return world;

  const synced = circle.synced && typeof circle.synced === "object" ? circle.synced : {};
  const people = [...list(circle.people)];
  const cardAt = new Map(people.map((person, index) => [foldName(person?.name), index]));
  const contactAt = new Map(contacts.map((contact, index) => [foldName(contact?.name), index]));
  const profileAt = new Map(profiles.map((profile, index) => [foldName(profile?.name), index]));
  // The phone: each conversation's last day, by author. A conversation with a country (a leader's line) is no person.
  const textedOn = new Map();
  const texters = new Map();
  for (const thread of threads) {
    if (!thread?.author || line(thread.country, 80)) continue;
    const key = foldName(thread.author);
    textedOn.set(key, latest(textedOn.get(key), ...list(thread.messages).map((message) => message?.date)));
    // (A word with a barman or whoever he stopped in a street, `here`, isn't being in touch.)
    texters.set(key, new Set([...(texters.get(key) || []), ...list(thread.messages).filter((message) => !message?.here).map((message) => (message?.from === "player" ? "him" : "them"))]));
  }

  // The last day he and they were together, by the records that say so by themselves: a plan with them that came off, a night of theirs. (Two dinners, a
  // year of Saturdays and a birth he was there for, and her card still said he had last seen her in May 2016: docs/integration/long-life/README.md.)
  const togetherOn = togetherDays(world);

  // A phone that calls her "Mum" is his mother's card, not a new person (the Oxford game's "Mum" card beside Lorraine
  // Zandarian, "His mother", HazePURPLEx, 2026-12-13): a family word for an author with no card of that name goes to
  // the one card whose title, role or relationship says it, where only one does.
  for (const key of [...textedOn.keys()]) {
    if (cardAt.has(key) || contactAt.has(key) || profileAt.has(key)) continue;
    const at = kinCardIndex(people, key);
    if (at < 0) continue;
    const cardKey = foldName(people[at]?.name);
    textedOn.set(cardKey, latest(textedOn.get(cardKey), textedOn.get(key)));
    textedOn.delete(key);
    texters.set(cardKey, new Set([...(texters.get(cardKey) || []), ...(texters.get(key) || [])]));
  }

  // Everyone on any list, in order: the cards, then the household's, then those who only text him.
  const keys = [];
  const seen = new Set();
  const note = (key) => { if (key && !seen.has(key)) { seen.add(key); keys.push(key); } };
  for (const key of cardAt.keys()) note(key);
  for (const key of contactAt.keys()) note(key);
  for (const key of profileAt.keys()) note(key);
  for (const key of recordAt.keys()) note(key);
  for (const key of textedOn.keys()) note(key);

  // What he typed on their private pages, and the one who keeps his records and runs his businesses both (his Advisor's own
  // intelligence, JAX in "Fate"): it is after nothing of its own, unless he gave it something (HazePURPLEx, 2026-12-22).
  const privately = list(household?.personal);
  const typedAt = new Map(privately.map((record, index) => [foldName(record?.name), index]));
  const nextPrivately = [...privately];
  const keeper = foldName(household?.settings?.recordsKeeper);
  const loyal = keeper && keeper === foldName(world.ventures?.settings?.manager) ? keeper : "";
  const nextContacts = [...contacts];
  const nextProfiles = [...profiles];
  const nextSynced = {};
  // The household's girlfriends and Brides to bring to what the cards say: [name, stage, day].
  const moved = [];
  let cardsChanged = false;
  let householdChanged = false;
  for (const key of keys) {
    let was = synced[key] && typeof synced[key] === "object" ? synced[key] : null;
    let cardIndex = cardAt.get(key);
    // Removed, and given a card again: the new card is new to them, and adds to what the other lists say.
    if (cardIndex !== undefined && was?.gone) was = { ...was, gone: false, in: String(was.in || "").replace(LETTER.card, "") };
    // A card he removed stays removed: her contact does not make it again.
    if (cardIndex === undefined && was && (was.gone || String(was.in || "").includes(LETTER.card))) {
      nextSynced[key] = { ...was, gone: true };
      continue;
    }
    const contactIndex = contactAt.get(key);
    const profileIndex = profileAt.get(key);
    if (cardIndex === undefined) {
      if (people.length >= CIRCLE_MOST.people) continue;
      const texted = threads.find((thread) => foldName(thread?.author) === key && !line(thread?.country, 80));
      const name = (contacts[contactIndex] || profiles[profileIndex] || recordAt.get(key)?.record)?.name || texted?.author;
      if (!line(name, 60)) continue;
      // (Who they said they were as they texted, "writes for the council", is what their new card says of them.)
      const saidRole = line(texted?.role, 120);
      people.push(normalizePerson({ name: line(name, 60), group: "people", ...(saidRole && !Object.values(GROUP_WORDS).includes(saidRole) ? { role: saidRole } : {}) }));
      cardIndex = people.length - 1;
      cardAt.set(key, cardIndex);
      cardsChanged = true;
    }
    const here = [
      { source: "card", record: people[cardIndex] },
      ...(contactIndex !== undefined ? [{ source: "contact", record: nextContacts[contactIndex] }] : []),
      ...(profileIndex !== undefined ? [{ source: "profile", record: nextProfiles[profileIndex] }] : []),
    ];
    const settled = {};
    for (const field of SHARED) settled[field] = settle(field, here.filter(({ source }) => FIELD_ON[source][field]), was);
    const contact = contactIndex !== undefined ? nextContacts[contactIndex] : null;
    const card = people[cardIndex];
    const since = earliest(card.since, contact?.since);
    const spoke = latest(card.lastSeen, contact?.lastSpoke, textedOn.get(key));
    // (Only where a day is kept already, which it then brings up to date: the AI is told of it, and is told of no more days than before. Their page
    // has it all the same: GameUI/people/model.js.)
    const lastSeen = spoke && latest(spoke, togetherOn.get(key));

    const metHim = Boolean(contact || lastSeen || list(household?.lovers).some((lover) => foldName(lover?.name) === key));
    // (Or his chat or a skip wrote where they met. Said in her notes as often as in where she is: Rise to Power's own six had it there.)
    const knowsHer = metHim || Boolean(card.met), where = knowsHer && NOT_MET.test(String(card.where ?? "")) ? withoutNotMet(card.where) : card.where;
    if (knowsHer && NOT_MET.test(String(settled.notes ?? ""))) settled.notes = String(settled.notes).replace(NOT_MET, ".");
    // Where they met, from her lover's record when no list says (Clemency's, the Oxford game, 2026-12-14).
    if (!settled.met) settled.met = fit(list(household?.lovers).find((lover) => foldName(lover?.name) === key)?.met, PEOPLE_FIELD_MOST.met);
    // What they are to him, the household's list and the card one answer.
    const listed = recordAt.get(key);
    const record = listed?.stage || "";
    const day = isDate(date) ? date : lastSeen;
    const hisOwn = card.group === "circle" || card.group === "secret";
    const allowed = stageAllowed(card, "girlfriend", day);
    const met = !hisOwn && Boolean(settled.met || since || settled.relationship || contact || list(household?.lovers).some((lover) => foldName(lover?.name) === key));
    const talks = !hisOwn && allowed && !["friend", "family"].includes(card.stage) && card.status !== "dead" && texters.get(key)?.size === 2;
    const kin = KIN_TITLES.has(line(card.title, 40).toLowerCase());
    const at = settleStage({ card, record: allowed ? record : "", was: allowed ? was : null, relationship: settled.relationship, talks: talks && !kin, met, kin });
    let staged = at.stage === (card.stage || "") ? card : withStage(card, at.stage, at.stage === record ? listed.record.since || day : at.stage === "met" ? since : was?.stage === undefined ? "" : day);
    // (The first time a save's people are given a stage, the day they came to it is not known: none is made up.)
    // Together since, as the household has it.
    if (record && at.stage === record && isDate(listed.record.since) && stageSince(staged) !== listed.record.since) staged = { ...staged, stages: [...list(staged.stages).slice(0, -1), { stage: record, date: listed.record.since }] };
    // "dating" said of someone who is now more, or less, than that is out of date.
    if (staged.stage && staged.stage !== (was?.stage ?? (card.stage || "")) && stageNamed(settled.relationship) && stageNamed(settled.relationship) !== staged.stage) settled.relationship = "";
    // What her girlfriend or Bride record noted of her stays on her card when that record goes.
    if (record && at.stage !== record && !["girlfriend", "wife"].includes(at.stage)) settled.notes = joined([settled.notes, listed.record.notes], PEOPLE_FIELD_MOST.notes);
    const wanted = ["girlfriend", "wife"].includes(at.stage) ? at.stage : "";
    if (allowed && wanted !== record) moved.push([card.name, wanted, stageSince(staged) || day]);
    const hush = at.stage === "girlfriend" && listed?.record?.secret === true;
    const fresh = normalizePerson({ ...staged, hush });
    const ofStage = { stage: fresh.stage, stages: JSON.stringify(fresh.stages) === JSON.stringify(list(card.stages)) ? card.stages : fresh.stages, group: fresh.group, hush: fresh.hush };
    const typedIndex = typedAt.get(key);
    const typed = typedIndex === undefined ? null : settleGoal(card, nextPrivately[typedIndex].goal, was);
    if (typed && typed.goal !== (nextPrivately[typedIndex].goal || "")) { nextPrivately[typedIndex] = { ...nextPrivately[typedIndex], goal: typed.goal }; householdChanged = true; }
    // (Nor do words that say they are under 18 go from a card because another list of theirs says something else now: ages.js childByCard.)
    if (card.born) for (const field of ["notes", "relationship"]) if (settled[field] !== card[field] && saysUnder(card[field]) && !saysUnder(settled[field])) settled[field] = card[field];
    const cardWants = { ...ofStage, notes: settled.notes, relationship: settled.relationship, met: settled.met, since, lastSeen, ...(where !== card.where ? { where } : {}),
      ...(typed?.wants ? { wants: typed.wants } : {}), ...(loyal === key && !card.wants && !typed?.wants ? { noWants: true } : {}) };
    if (!sameRecord(card, cardWants)) { people[cardIndex] = { ...card, ...cardWants }; cardsChanged = true; }
    if (contact) {
      const wants = { notes: settled.notes, status: settled.relationship, met: settled.met, since: since || contact.since };
      if (!sameRecord(contact, wants)) { nextContacts[contactIndex] = { ...contact, ...wants }; householdChanged = true; }
    }
    if (profileIndex !== undefined && nextProfiles[profileIndex].notes !== settled.notes) {
      nextProfiles[profileIndex] = { ...nextProfiles[profileIndex], notes: settled.notes };
      householdChanged = true;
    }
    nextSynced[key] = { ...settled, in: here.map(({ source }) => LETTER[source]).join(""), stage: at.stage, ...(wanted ? { record: wanted } : {}), ...(at.talked ? { talked: true } : {}), ...(typed?.goal ? { goal: typed.goal } : {}) };
  }

  // A conversation under a family word ("Mum") is that card's: one conversation under her name, the texts of both
  // in the order they were sent (two threads, "Mum" and "Lorraine Zandarian", on the Oxford game's phone).
  let phoneChanged = false;
  let merged = threads;
  for (const thread of threads) {
    if (!thread?.author || line(thread.country, 80) || cardAt.has(foldName(thread.author))) continue;
    const at = kinCardIndex(people, thread.author);
    if (at < 0) continue;
    const name = people[at].name;
    const other = merged.find((entry) => entry !== thread && foldName(entry?.author) === foldName(name) && !line(entry?.country, 80));
    const unread = (entry) => Math.max(0, list(entry?.messages).length - (Number(entry?.readTo) || 0));
    if (other) {
      const messages = [...list(other.messages), ...list(thread.messages)]
        .map((message, index) => ({ message, index }))
        .sort((a, b) => String(a.message?.date || "").localeCompare(String(b.message?.date || "")) || (Number(a.message?.round) || 0) - (Number(b.message?.round) || 0) || a.index - b.index)
        .map(({ message }) => message);
      const joined = { ...other, messages, readTo: Math.max(0, messages.length - unread(other) - unread(thread)) };
      merged = merged.filter((entry) => entry !== thread).map((entry) => (entry === other ? joined : entry));
    } else {
      merged = merged.map((entry) => (entry === thread ? { ...thread, author: name } : entry));
    }
    phoneChanged = true;
  }
  const nextThreads = merged.map((thread) => {
    const index = thread?.author && !line(thread.country, 80) ? cardAt.get(foldName(thread.author)) : undefined;
    if (index === undefined) return thread;
    const role = cardRoleOf(people[index]);
    if (!role || thread.role === role) return thread;
    phoneChanged = true;
    return { ...thread, role };
  });

  let home = householdChanged ? { ...household, contacts: nextContacts, profiles: nextProfiles, ...(privately.length ? { personal: nextPrivately } : {}) } : household;
  for (const [name, stage, day] of moved) home = withStageRecord(home, name, stage, { date: day });
  if (moved.length) householdChanged = true;

  const syncedChanged = JSON.stringify(nextSynced) !== JSON.stringify(synced);
  if (!cardsChanged && !householdChanged && !phoneChanged && !syncedChanged) return world;
  return {
    ...world,
    // A new card gets its id, and every field a card has, as the circle gives them.
    ...(cardsChanged || syncedChanged ? { circle: cardsChanged ? normalizeCircle({ ...circle, people, synced: nextSynced }) : { ...circle, synced: nextSynced } } : {}),
    ...(householdChanged ? { household: home } : {}),
    ...(phoneChanged ? { phone: { ...phone, threads: withRobotsBack(nextThreads, phone?.threads) } } : {}),
  };
};

// The lists a person is on, for their card: { contact, profile, texts } (her contact, her profile, how many texts).
export const peopleListsOf = (world, name) => {
  const key = foldName(name);
  const household = world?.household && typeof world.household === "object" ? world.household : {};
  const contact = list(household.contacts).find((entry) => foldName(entry?.name) === key) || null;
  const profile = list(household.profiles).find((entry) => foldName(entry?.name) === key) || null;
  const texts = list(world?.phone?.threads).filter((thread) => !line(thread?.country, 80) && foldName(thread?.author) === key)
    .reduce((sum, thread) => sum + list(thread.messages).length, 0);
  return { contact, profile, texts };
};

// Ages kept by the card (runtime/ages.js): a bride's, a girlfriend's or a profile's age, typed once, gives her card the
// year she was born where it has none; from then on the card's is the one kept, and their ages are brought up to `date`
// ("is there anywhere age is kept", HazePURPLEx, 2026-12-14: they stayed as typed, years on). Run where the date is
// known: filing a reply, a time skip, the People screen. The same object where nothing changed.
const AGED = Object.freeze(["brides", "girlfriends", "profiles"]);
export const settleAges = (world, date) => withoutChildrenRated(agesSettled(world, date), date);
// And nobody under 18 keeps a band, a number for how attractive he finds them or his black card, however it came to be on their records. (Where an
// adult's age or mark stands beside the words that say so, only he can tell which is wrong: it is told to nobody meanwhile, and is his to take off.)
const withoutChildrenRated = (world, date) => {
  if (!world?.household || typeof world.household !== "object") return world;
  const under = underAges(world, date), card = (name) => list(world.circle?.people).find((one) => foldName(one?.name) === foldName(name));
  const household = withoutAdultRecords(world.household, (name) => under(name) && !(ageNow(card(name), date) >= 18 || card(name)?.grown === "adult"));
  return household === world.household ? world : { ...world, household };
};
const agesSettled = (world, date) => {
  if (!isDate(date) || !world?.household || typeof world.household !== "object") return world;
  const synced = syncPeople(world, { date });
  const people = [...list(synced?.circle?.people)];
  const at = new Map(people.map((person, index) => [foldName(person?.name), index]));
  let cardsChanged = false;
  let householdChanged = false;
  const household = { ...synced.household };
  for (const key of AGED) {
    const records = list(household[key]);
    const next = records.map((record) => {
      const index = at.get(foldName(record?.name));
      if (index === undefined) return record;
      const card = people[index];
      if (card.status === "dead") return record;
      if (!card.born) {
        // (An age typed of somebody ageless makes them no birthday. It stays on its own record, where the scene's check reads it.)
        // (Nor is a child by their mark made any older by one: under 18 it takes the mark's place, circle.js.)
        if (isAgeless(card)) return record;
        const { grown: _grown, ...unmarked } = card, child = card.grown === "child";
        if (child && !(ageNumber(record.age) < 18)) return record;
        const born = bornFromAge(record.age, date);
        if (!born) return record;
        people[index] = { ...(child ? unmarked : card), born };
        cardsChanged = true;
        return record;
      }
      const age = ageNow(card, date);
      if (age === null || ageNumber(record.age) === age) return record;
      householdChanged = true;
      // The number brought up to date, the rest of what was written kept ("20, looks older" → "21, looks older").
      const said = String(record.age ?? "");
      return { ...record, age: /\b\d{1,3}\b/.test(said) && !/\b(early|mid|late)[-\s]?\d0s\b/i.test(said) ? said.replace(/\b\d{1,3}\b/, String(age)) : String(age) };
    });
    if (next.some((record, index) => record !== records[index])) household[key] = next;
  }
  // And what a death or a parting ends of the household's (withPartings).
  const kept = householdChanged ? household : synced.household;
  const parted = people.flatMap((person) => (person?.status === "dead" ? [{ name: person.name, died: true }] : person?.stage === "ex" ? [{ name: person.name, since: stageSince(person) }] : []));
  const settled = withPartings(kept, parted, { date });
  if (!cardsChanged && !householdChanged && settled === kept) return synced;
  return {
    ...synced,
    ...(cardsChanged ? { circle: { ...synced.circle, people } } : {}),
    ...(householdChanged || settled !== kept ? { household: settled } : {}),
  };
};

// Those a list of women to pick from may offer: of `names`, nobody his cards say is family or dead. ("Put the call through"
// offered his mother: the review, 2026-12-17.)
export const withoutFamily = (names, circle) => {
  const out = new Set(list(circle?.people).filter((person) => person?.stage === "family" || person?.status === "dead").map((person) => foldName(person.name)));
  return [...new Set(list(names).filter(Boolean))].filter((name) => !out.has(foldName(name)));
};
// Who a present may make a household record for: a woman on her card he is seeing, or a Mirror who knows him. Never his
// mother or a friend, who would then stand among his women (the review, 2026-12-17).
export const giftedOnCards = (world) => [
  ...list(world?.circle?.people).filter((person) => ROMANTIC_STAGES.includes(person?.stage) && person.status !== "dead").map((person) => person.name),
  ...list(world?.household?.mirrors).filter((mirror) => mirror?.knows === "yes").map((mirror) => mirror.name),
];

// What is kept by her name between nights, under the new one: never put over what is there already.
const withHerKept = (world, was, now, to) => {
  const has = (keyed) => Boolean(keyed && typeof keyed === "object") && Object.keys(keyed).some((key) => foldName(key) === was) && !Object.keys(keyed).some((key) => foldName(key) === now);
  const moved = (keyed) => (has(keyed) ? Object.fromEntries(Object.entries(keyed).map(([key, value]) => [foldName(key) === was ? to : key, value])) : keyed);
  const keeps = world?.sceneKeeps, drive = world?.sceneDrive, met = (row) => list(row?.with).some((name) => foldName(name) === was) && !list(row.with).some((name) => foldName(name) === now);
  return {
    ...(has(keeps?.women) ? { sceneKeeps: { ...keeps, women: moved(keeps.women) } } : {}),
    ...(has(drive?.baseline) || list(drive?.encounters).some(met) ? { sceneDrive: { ...drive, ...(drive.baseline ? { baseline: moved(drive.baseline) } : {}),
      ...(drive.encounters ? { encounters: drive.encounters.map((row) => (met(row) ? { ...row, with: row.with.map((name) => (foldName(name) === was ? to : name)), people: moved(row.people) } : row)) } : {}) } } : {}),
  };
};
const partnerIs = (person, was) => foldName(String(person?.partner ?? "").split(",")[0]) === was;
// Someone renamed on their card, under the new name everywhere: the household's records, their texts and what the last
// sync kept of them. The card itself is the caller's.
export const withRenamed = (world, from, to) => {
  const [was, now] = [foldName(from), foldName(to)];
  if (!was || !now || was === now) return world;
  const { [was]: mark, ...synced } = world?.circle?.synced && typeof world.circle.synced === "object" ? world.circle.synced : {};
  return {
    ...world,
    ...(world?.circle ? { circle: { ...world.circle, synced: { ...synced, ...(mark && !synced[now] ? { [now]: mark } : {}) },
      // (And as somebody's mother or father, on their cards.)
      ...(list(world.circle.people).some((person) => parentsOf(person).some((name) => foldName(name) === was) || partnerIs(person, was)) ? { people: world.circle.people.map((person) => (person ? { ...person,
        ...(person.parents ? { parents: parentsOf(person).map((name) => (foldName(name) === was ? line(to, 80) : name)).join(", ") } : {}),
        // (And as whom somebody else is with: the name, and how it stands after it.)
        ...(partnerIs(person, was) ? { partner: [line(to, 80), ...String(person.partner).split(",").slice(1).map((part) => part.trim())].filter(Boolean).join(", ") } : {}) } : person)) } : {}) } } : {}),
    ...(world?.household ? { household: withPersonRenamed(world.household, from, to, { born: list(world?.circle?.people).find((person) => foldName(person?.name) === was)?.born || "" }) } : {}),
    // Historical memories are indexed by participant name. A card rename
    // must keep those links and pending correspondence attached to the same
    // person; the historical prose itself is never rewritten.
    ...(list(world?.sceneNights).some(memory => list(memory?.with).some(name => foldName(name) === was) || list(memory?.next).some(entry => foldName(entry?.name) === was))
      ? { sceneNights: world.sceneNights.map(memory => {
        const participants = list(memory?.with);
        if (!memory || (!participants.some(name => foldName(name) === was) && !list(memory.next).some(entry => foldName(entry?.name) === was))) return memory;
        if (participants.some(name => foldName(name) === now)) return memory; // do not merge distinct people
        return {
          ...memory,
          with: participants.map(name => foldName(name) === was ? line(to, 80) : name),
          ...(Array.isArray(memory?.next) ? { next: memory.next.map(entry => foldName(entry?.name) === was ? { ...entry, name: line(to, 80) } : entry) } : {}),
        };
      }) } : {}),
    // (And whoever he has planned to see: schedule.js.)
    ...(world?.schedule ? { schedule: withScheduleRenamed(world.schedule, from, line(to, 80)) } : {}),
    // (And what the last night left her with, and who he was with in one under way or in their meetings: sceneNight.js, sceneDrive.js.)
    ...withHerKept(world, was, now, line(to, 80)),
    // (And among the women who had him as one of his identities: identityWomen.js.)
    ...(list(world?.character?.identities).some((identity) => list(identity?.women).some((woman) => foldName(woman?.name) === was))
      ? { character: { ...world.character, identities: world.character.identities.map((identity) => (list(identity?.women).length ? { ...identity, women: identity.women.map((woman) => (foldName(woman?.name) === was ? { ...woman, name: to } : woman)) } : identity)) } } : {}),
    ...(list(world?.phone?.threads).some((thread) => foldName(thread?.author) === was && !line(thread.country, 80))
      ? { phone: { ...world.phone, threads: world.phone.threads.map((thread) => (foldName(thread?.author) === was && !line(thread.country, 80) ? { ...thread, author: line(to, 60) } : thread)) } } : {}),
  };
};

// A world read straight off its file, its people brought into line as a world the game has read is (gameState.js
// normalizeWorldState): the Advisor and a diplomatic chat read the file itself, and a save opened for the first time
// with stages would have told them of none until something was written.
export const withPeopleInLine = (world) => (world && typeof world === "object" && (world.circle || world.household || world.phone)
  ? syncPeople({ ...world, circle: normalizeCircle(world.circle), ...(world.household ? { household: normalizeHousehold(world.household) } : {}) }) : world);

