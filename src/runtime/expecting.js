/*! Open Historia — a pregnancy lived, and the child after © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Pregnancy system could use improvement", and "with pregnancies, he could make … married ones [pregnant] too so consider
// that" (HazePURPLEx, 2026-12-24). Between the line that said a woman was pregnant and the day the child was born there was
// nothing at all. Now, from the records alone and with no AI:
//
//   settleExpecting   a skip's days, one by one: a night that came to something (his setting, household.settings.begins), her
//                     telling him, the scans, the kick, the last weeks, the birth, and each child's own days after
//   actExpecting      his say, as buttons: be there, keep quiet, pay, a test, say the child is his, keep out of it, names
//   expectingOf       what the screen shows (GameUI/expecting.jsx); familyDays, his phone's Calendar; familyChanged, the page
//                     at the end of a skip
//
// A woman with a husband or partner of her own: whose everybody takes it to be, what he works out and what he does then, by
// what her affair's record says he knows (household.js partnerKnows), which is moved on with it. What she and he decide is
// theirs. Nothing here costs him anything but what he offers to pay.
//
// NOTHING IS ROLLED HERE. Whatever is uncertain is worked out from the record's own seed (expectingRecords.js rollOf) and each
// day is gone through once, so a long skip and the same days in short ones come to the same. A pregnancy never ends here
// but in a birth: one the story or he says has ended is taken off the records and nothing more is said of it.
// The lines are his to read and never the AI's (household.js asTold). Pure, and runs in bare node.
import { ageNow, ageNumber, ageOn } from "./ages.js";
import { summaryLabelsOf } from "./bedroom.js";
import { withMoneyOut } from "./character.js";
import { findPerson, normalizeCircle, plainName } from "./circle.js";
import {
  TERM, areTwins, babiesOf, beginsOf, birthdayOf, chanceOn, herName, normalizeLife, pickOf, rollOf, saidSex, seedOf, septemberAfter, stepDate, stepDays, termOf, weekOf,
} from "./expectingRecords.js";
import { addGameDays, diffGameDays, formatGameDate, formatGameDateReadable, gameDateDayNumber, gameDateFromDayNumber, isGameDate } from "./gameDates.js";
import { FROM_SKIP, HOUSEHOLD_MOST, applyOps, arrangementCounts, birthsDue, foldName, normalizeHousehold, onlyControl, withHouseholdSettings, withRecord } from "./household.js";
import { riskPct } from "./nightSums.js";
import { hisFinishes, nightByLabel } from "./scene.js";
import { keepsPerson } from "./person.js";
import { sceneGate } from "./sceneGate.js";
import { hearsHim } from "./space/age/earthWaits.js";
import { findForm } from "./threeFormsRecords.js";

export const GROWN = 18;
const list = (value) => (Array.isArray(value) ? value : []);
const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);
const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);
// ("Eva" of Lady Eva Marsh; "Miss Vale" is all there is of hers.)
const first = (name) => { const words = plainName(name).split(/\s+/); return words.length > 1 || words[0] === String(name ?? "").trim() ? words[0] : String(name ?? "").trim(); };
const and = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "");
const dayAt = (number) => formatGameDate(gameDateFromDayNumber(number));

// --- Who she is to him ------------------------------------------------------------------------------
const partnerSaid = (name) => String(name ?? "").replace(/\s*\(.*\)\s*$/, "").trim();
const GONE = ["left", "parted"];
// { home: with him, lover: her affair's record, partner: her own husband or partner's name, "" for none, late: his name where he
// has died, and is nobody to work anything out or do anything }.
const relationOf = (world, h, mother, record = null) => {
  const lover = h.lovers.find((row) => same(row.name, mother)) || null;
  // (A girlfriend can be another man's wife: her affair's record says so, and it is that she is.)
  const home = h.brides.some((row) => same(row.name, mother)) || (h.girlfriends.some((row) => same(row.name, mother)) && !lover?.cheatingOn);
  const gone = GONE.includes(record?.life?.does);
  // As the records have it today, so what the story or he changes there is followed; a child's only where another man has it as his.
  const secret = record?.kind === "secret" || record?.secret === true;
  const theirs = home || gone ? "" : (record?.born ? "" : partnerSaid(lover?.cheatingOn)) || (secret ? partnerSaid(record.raisedBy) || record.life?.partner || "her partner" : "");
  const late = theirs && isDead(world, theirs) ? theirs : "";
  return { home, lover, partner: late ? "" : theirs, late };
};
// Where a child lives: with him, with its mother, or with her and whoever is bringing it up as his own.
const placeOf = (world, h, child) => {
  const kept = child.life?.lives || (child.secret ? "them" : "");
  // (With him once she is, though another man had brought it up till then.)
  return relationOf(world, h, child.mother, child).home ? "you" : kept || "her";
};
// The same for whoever asks from outside: "you", "her" or "them".
export const livesWith = (world, household, child) => placeOf(world, household, child);
// Whether it is kept from the child, or from whoever thinks it his, that it is not: told of him as a friend of its mother's.
const isKept = (child, place) => place === "them" || (child.secret === true && place !== "you");
// Whose they take it to be, as the affair's record leaves it: he can only wonder, till he is told.
const thoughtFrom = (life, lover) => {
  const knows = lover?.partnerKnows || "nothing";
  if (life?.thought && life.thought !== "partner") return life.thought;
  return knows === "nothing" ? "partner" : "unsure";
};
// Everybody's card by name, read once for a circle (a year of days asks after the same few hundred times).
const READ = new WeakMap();
const cardOf = (world, name) => {
  const circle = world?.circle;
  if (!circle || typeof circle !== "object") return null;
  if (!READ.has(circle)) READ.set(circle, new Map(normalizeCircle(circle).people.map((person) => [foldName(person.name), person])));
  const cards = READ.get(circle), key = foldName(name);
  if (key && !cards.has(key)) cards.set(key, findPerson(circle, name, { loose: false }));
  return cards.get(key) || null;
};
// The records without their long lists, for what reads all of them again to answer one question about a person.
const short = (h) => ({ ...h, log: { columns: [], rows: [], nights: [] }, chronicle: [], arrangements: [] });
// Whether the game knows she was 18 or over on a date, him too, and is nobody of his family: the scene's own check (sceneGate.js),
// given her records alone.
const gateOf = (world, h, name, date) => {
  const card = cardOf(world, name);
  const hers = (row) => same(row.name, name) || same(row.name, card?.name);
  const only = Object.fromEntries(["brides", "girlfriends", "profiles", "lovers", "contacts", "order", "mirrors"].map((key) => [key, h[key].filter(hers)]));
  const children = h.children.filter((row) => hers(row) || same(row.mother, name) || (row.born && row.born === card?.born) || same(first(row.name), first(name)));
  const pregnancies = h.pregnancies.filter((row) => same(row.mother, name));
  const cults = h.cults.map((cult) => ({ ...cult, members: cult.members.filter(hers) }));
  return sceneGate({ ...world, circle: { people: card ? [card] : [] }, household: { ...only, children, family: list(h.family).filter((row) => hers(row) || (row.born && row.born === card?.born) || same(first(row.name), first(name))), pregnancies, cults, log: { rows: list(h.log?.rows).filter(hers) } } }, [name], { date, ageOnly: true, family: true });
};
const isAdult = (world, h, name, date) => gateOf(world, h, name, date).ok;
// The day a record of his began: a child's, the day its mother was with him.
const beganOn = (record) => (record.born ? addGameDays(record.born, -TERM) : termOf(record)?.from) || "";
// Whether the days of a pregnancy or a child are lived here: only of a mother the game knows was 18 or over as it began. Under 18,
// or of an age nobody has written down, nothing is: her record stays as it was put, and is born as one always was. (An age
// written with no date says nothing of years ago, so of a child from before this it is not enough.)
const mayLive = (world, h, record, today = "") => Boolean(record.mother) && !(record.born && !record.life?.seed && !cardOf(world, record.mother)?.born)
  && isAdult(world, h, record.mother, beganOn(record) || today);
const isDead = (world, name) => Boolean(name) && (cardOf(world, name)?.status === "dead" || list(world?.household?.children).some((row) => row?.died && same(row.name, name)));

// --- What a night came to -----------------------------------------------------------------------------
// The night's record keeps it as the scene ends. By exact records alone: what he set on the screen, and where he finished (scene.js `how.where`): nothing can
// come of it but where it was inside her. A finish that says no place (a scene from before they did) goes by whether there was any sex at all, where the
// Bedroom's labels have one called that. One he was asked about and never placed (`how.ask`) is no child: nothing is guessed.
const SEX = "sex";
// The women he finished inside in a scene, each once: `whom` of those beats, or the only one there.
export const finishedInside = (scene) => {
  const names = list(scene?.with).map((one) => (typeof one === "string" ? one : one?.name)).filter(Boolean);
  const inside = list(scene?.beats).filter((beat) => list(beat.came).includes("Him") && beat.how?.where === "inside");
  return names.filter((name) => inside.some((beat) => (names.length === 1 ? true : same(beat.how.whom, name))));
};
// `name`: of several, what it came to with that one of them.
export const cameOf = (scene, household, name = "") => {
  if (scene?.protection === "used") return "safe";
  if (!hisFinishes(scene)) return "no";
  const finishes = list(scene.beats).filter((beat) => list(beat.came).includes("Him"));
  if (finishes.every((beat) => beat.how?.where || beat.how?.ask)) { const inside = finishedInside(scene); return (name ? inside.some((who) => same(who, name)) : inside.length) ? "open" : "no"; }
  const labelled = nightByLabel(scene, household).find((entry) => foldName(entry.label) === SEX);
  return labelled && !labelled.count ? "no" : "open";
};
// `ends`: how it ended for each of them (sceneNight.js nightEnds, worked out before the night was filed, as the screen showed it): how full of him it left her is
// kept on her night, which its chance goes by, what was left of last night's in it too; and that she is older, for a night that counts as two towards his next stage.
export const withNightCame = (world, scene, { ends = null } = {}) => {
  const nights = list(world?.household?.log?.nights);
  if (!scene?.id || !nights.some((night) => night.sceneId === scene.id)) return world;
  const more = (night) => {
    const said = cameOf(scene, world.household, night.name), end = Object.entries(ends?.women || {}).find(([name]) => same(name, night.name))?.[1];
    if (!end) return { came: said };
    const fill = ends.condom ? 0 : end.fill;
    return { came: said === "safe" ? said : fill > 0 ? "open" : "no", fill, ...(end.older ? { older: true } : {}) };
  };
  return { ...world, household: { ...world.household, log: { ...world.household.log, nights: nights.map((night) => (night.sceneId === scene.id ? { ...night, ...more(night) } : night)) } } };
};
const isOpen = (h, night) => {
  if (night.came) return night.came === "open";
  if (!night.arrangement || night.arrangement === FROM_SKIP) return true;
  const counts = arrangementCounts(h.arrangements.find((entry) => entry.id === night.arrangement)?.acts);
  return !Object.keys(counts).length || counts[SEX] > 0 || !summaryLabelsOf(h.bedroom).some((label) => foldName(label) === SEX);
};
export const onBirthControl = (household, name) => list(household?.profiles).find((profile) => same(profile.name, name))?.control === "yes";
export const isTrying = (household, name) => findForm(household?.forms, "trying", name)?.status === "trying";
const LAST_AGE = 50;
const AFTER_BIRTH = 90;
const TRYING_MORE = 1.3;
// The chance of a child from a night with her on a day, by his setting, her birth control, her age and where she is in her
// month; 0 where the game would not begin one. `than`: nothing is asked of her age where the night's roll is over it anyway.
export const chanceWith = (world, h, name, date, than = 0) => {
  const begins = beginsOf(h.settings);
  const trying = isTrying(h, name);
  if (begins === "never" || (begins === "trying" && !trying) || onBirthControl(h, name)) return 0;
  if ([...h.pregnancies, ...list(h.expecting)].some((entry) => same(entry.mother, name))) return 0;
  if (h.children.some((child) => same(child.mother, name) && child.born && Math.abs(diffGameDays(child.born, date)) < AFTER_BIRTH)) return 0;
  const chance = Math.min(0.4, chanceOn(name, date) * (trying ? TRYING_MORE : 1));
  if (chance <= than) return 0;
  const age = ageOn(cardOf(world, name)?.born, date) ?? ageNumber([...h.brides, ...h.girlfriends, ...h.profiles].find((row) => row.age && same(row.name, name))?.age);
  if ((age !== null && age > LAST_AGE) || isDead(world, name)) return 0;
  return isAdult(world, h, name, date) ? chance : 0;
};

// The chance from a night by how full of him it left her, 0 to 100 (nightSums.js riskPct): the very percent the screen showed beside her bar. A night that says
// nothing of it (one a time skip tells of) is the day's own chance, as it always was.
export const chanceFrom = (world, h, night, date, than = 0) => (Number.isFinite(night.fill) ? riskPct(chanceWith(world, h, night.name, date), night.fill) / 100 : chanceWith(world, h, night.name, date, than));

// --- What is written --------------------------------------------------------------------------------------
// A way or two to say each, one of them hers for good. {M} is her name, {P} her partner's.
const SAID = {
  late: [
    "{M} is late. She says it is probably nothing, and keeps looking at the calendar.",
    "{M} is a few days late. She told you while the kettle boiled, as if it were nothing.",
    "{M} is late, and neither of you is saying the word yet.",
  ],
  tellsHome: [
    "{M} took a test and came to find you with it in her hand. You are going to be a father{again}.",
    "{M} is pregnant. She told you in the kitchen, laughing and crying at once.",
    "{M} put the test on the table in front of you and waited. It says yes. She is pregnant.",
  ],
  tellsLover: [
    "{M} asked to see you, and told you straight out: she is pregnant, and it is yours.",
    "{M} is pregnant. She took three tests before she rang you.",
  ],
  tellsLater: [
    "{M} is pregnant. She has known for weeks, and wanted to be sure of herself before she told you.",
    "{M} told you something she has been carrying about for a while: she is pregnant, and it is yours.",
  ],
  tellsKept: [
    "{M} kept it to herself until it showed. She is pregnant, and it is yours.",
  ],
  test: [
    "{M} took a test. It is certain now.",
    "{M} has been to the doctor. It is certain now: she is having a baby.",
  ],
  scanHome: [
    "The first scan. {M} held your hand, and there it was: a small, quick heartbeat.",
    "The first scan. You and {M} looked at the same grey picture for a long time, and both saw a baby in it.",
  ],
  scanAway: [
    "{M} sent you the picture from the first scan. A small, quick heartbeat, she says.",
  ],
  scanTaken: [
    "{M} showed you the picture from the first scan, and put it back in her bag.",
  ],
  twins: [
    "The first scan. {M} stopped talking halfway through a sentence. There are two of them.",
    "The first scan. {M} says the nurse counted twice. There are two of them.",
  ],
  shows: [
    "It shows now. People have started giving {M} their seats.",
    "It shows now. {M} has given up on every pair of jeans she owns.",
  ],
  showsPartner: [
    "It shows now. {P} is telling everybody he meets, and {M} lets him.",
  ],
  showsUnsure: [
    "It shows now. {P} is proud of {M} in company, and quiet at home.",
  ],
  showsYou: [
    "It shows now. {M} has stopped pretending, and so has {P}.",
  ],
  kickHome: [
    "{M} took your hand and put it on her stomach. {one} kicked.",
    "{M} sat up in the middle of the night and woke you. {one} had kicked for the first time.",
  ],
  kickAway: [
    "{M} rang you in the middle of the day. She had felt {one} kick for the first time.",
  ],
  second: [
    "The second scan. All is well. {M} knows whether it is a boy or a girl, and will tell you when you want to know.",
  ],
  secondTwins: [
    "The second scan. Both are well. {M} knows what they are, and will tell you when you want to know.",
  ],
  secondWait: [
    "The second scan. All is well. {M} looked away when they told her to, as the two of you want to wait.",
  ],
  secondTold: [
    "The second scan. All is well. {M} asked for the both of you: {what}.",
  ],
  name: [
    "{M} has a list of names on the fridge, and wants to know yours.",
    "{M} reads names out loud to see how they sound, and looks at you after each one.",
  ],
  nameHers: [
    "{M} has settled on a name, and is enjoying not telling you.",
  ],
  nameChosen: [
    "{M} has started talking to the baby by name: {name}.",
  ],
  nameKnown: [
    "{M} asked what you would call the baby. She wrote it down, and folded the paper twice.",
  ],
  nameTaken: [
    "{M} and {P} are talking about names. She asked what you would have called the baby.",
  ],
  readyHome: [
    "The small room is ready. {M} stands in the doorway and looks at it.",
    "You put the cot together. One screw was left over, and {M} is choosing to trust you.",
  ],
  readyAway: [
    "{M} has a pram in the hall and a list on the door.",
  ],
  readyTaken: [
    "{P} has painted the small room. {M} sent you a picture of it.",
  ],
  last: [
    "{M} is tired, and her feet hurt, and she is ready. Not long now.",
    "{M} has started counting in days.",
  ],
  bag: [
    "{M}'s bag is packed and by the door.",
  ],
  // Her partner. What he works out, then what is done about it.
  wonders: [
    "{P} has been counting the weeks. He hasn't asked {M} anything yet.",
  ],
  asks: [
    "{P} asked {M} straight out whose baby it is. She told him.",
  ],
  hears: [
    "{M} told {P} the baby is yours. He said he had thought so.",
  ],
  raises: [
    "{P} says he will bring the {child} up as his own. He asked {M} for one thing: no more lies.",
  ],
  left: [
    "{P} has moved out. {M} says the house is quiet, and that she can do this.",
  ],
  parted: [
    "{M} has left {P}. She has taken a small flat with a lot of light in it, and says she did it for herself.",
  ],
};
const say = (key, { seed, mother, partner = "", ...more }) => {
  const words = { M: mother, P: partner, again: "", child: "baby", one: "the baby", ...more };
  return cap(pickOf(seed, key, SAID[key]).replace(/\{(\w+)\}/g, (_, word) => words[word] ?? "")).replace(/([.:!?] )(\p{Ll})/gu, (whole, stop, letter) => (stop === ": " ? whole : stop + letter.toUpperCase()));
};
// A line on the chronicle: the game's own, for him. `own`: how much it matters.
const withLine = (h, date, own, text) => ({ ...h, chronicle: [...h.chronicle, { id: "", date, text, own }] });
const withRow = (h, collection, id, change) => ({ ...h, [collection]: h[collection].map((row) => (row.id === id ? change(row) : row)) });
const withLife = (h, collection, id, more) => withRow(h, collection, id, (row) => ({ ...row, life: normalizeLife({ ...row.life, ...more }) }));

export const weightSaid = (grams) => {
  const ounces = Math.round(grams / 28.3495);
  return `${Math.floor(ounces / 16)} lb ${ounces % 16} oz`;
};
export const hourSaid = (hour) => {
  const [h, m] = String(hour).split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 5 ? "at night" : h < 12 ? "in the morning" : h < 18 ? "in the afternoon" : "in the evening"}`;
};
const birthSaid = (world) => (birth) => {
  const [one] = birth.children;
  const { lives, stance, partner } = one.life;
  const named = birth.children.map((child) => child.name).filter(Boolean);
  const twins = birth.children.length > 1;
  const told = birth.children.map((child) => `${saidSex(child.life.sex, "a girl", "a boy", "a baby")} at ${hourSaid(child.life.hour)}, ${weightSaid(child.life.grams)}`);
  const them = lives === "them", gone = isDead(world, birth.mother);
  return [
    // (The day it was due, where its mother has died: said of the child, and nothing of her.)
    gone ? `${birth.mother}'s ${twins ? "twins were" : "baby was"} born: ${told.join(", and ")}.` : `${birth.mother} had ${twins ? `twins: ${told.join(", and ")}` : told[0]}.`,
    gone ? "" : lives === "you" ? "You were there." : stance === "there" ? "She rang you before anybody else." : them && stance !== "letgo" ? `${cap(birth.raisedBy || partner || "her partner")} was with her.` : "",
    named.length === birth.children.length ? `${them ? "They have" : gone || one.life.lives === "you" ? "You have" : "She has"} called ${twins ? "them" : saidSex(one.life.sex, "her", "him", "the baby")} ${and(named)}.` : `${twins ? "They have" : saidSex(one.life.sex, "She has", "He has", "The baby has")} no name yet.`,
  ].filter(Boolean).join(" ");
};

// --- A pregnancy's days ---------------------------------------------------------------------------------
const MONTH = 28;
// Lived from here on: its seed kept, and where she has a partner, whose he takes it to be.
const begun = (world, h, id, date) => {
  const p = h.pregnancies.find((row) => row.id === id);
  const { lover, partner } = relationOf(world, h, p.mother, p);
  const thought = partner ? thoughtFrom(p.life, lover) : "";
  const life = { ...p.life, seed: seedOf(p), ...(partner ? { partner, thought, thoughtOn: p.life?.thought === thought ? p.life.thoughtOn : date } : {}) };
  return withLife(h, "pregnancies", id, life);
};
// What he knows, moved on both records at once.
const knowsNow = (h, collection, record, thought, date) => {
  const next = withLife(h, collection, record.id, { thought, thoughtOn: date });
  const partnerKnows = thought === "you" ? "knows" : "suspects";
  return { ...next, lovers: next.lovers.map((lover) => (same(lover.name, record.mother) && lover.cheatingOn && lover.partnerKnows !== "knows" ? { ...lover, partnerKnows } : lover)) };
};
// The Architect's families are his plan, and hold unless he undoes it himself (affairs.js shadowLedgerOf).
const holds = (lover, life) => lover?.voice === "architect" && !life?.claimed;
// Half way along, what her partner comes to by himself. The line, or null where nothing changed.
const wonders = (world, h, p, date) => {
  const { lover, partner } = relationOf(world, h, p.mother, p);
  const { thought, stance } = p.life;
  if (!partner || thought === "you") return null;
  const knows = lover?.partnerKnows || "nothing";
  const roll = rollOf(p.life.seed, "wonders") * (holds(lover, p.life) ? 4 : 1);
  const quiet = stance === "quiet";
  if (knows === "knows") return roll < 0.75 ? [knowsNow(h, "pregnancies", p, "you", date), "hears"] : null;
  if (knows === "suspects") return roll < (quiet ? 0.25 : 0.5) ? [knowsNow(h, "pregnancies", p, "you", date), "asks"] : null;
  return roll < (quiet ? 0.1 : 0.3) ? [knowsNow(h, "pregnancies", p, "unsure", date), "wonders"] : null;
};
// What is done once he knows: he stays and brings the child up, he goes, or she does. Hers and his to decide; what he offered her
// weighs with her, and is no promise. The affair goes on as it stood, and where the partner has gone she has none.
const decides = (world, h, collection, record, date) => {
  const { lover, partner } = relationOf(world, h, record.mother, record);
  // (Nobody is there to do anything: the story has parted them since, or he has died.)
  if (!partner) return withLife(h, collection, record.id, { partner: "" });
  const [stays, goes] = holds(lover, record.life) ? [1, 1] : { there: [0.3, 0.5], quiet: [0.6, 0.85], letgo: [0.8, 0.95] }[record.life.stance] || [0.45, 0.75];
  const roll = rollOf(record.life.seed, "decides");
  const does = roll < stays ? "raises" : roll < goes ? "left" : "parted";
  // (On a pregnancy it is what that month has to tell.)
  let next = withLife(h, collection, record.id, { does, doesOn: date, partner, ...(collection === "pregnancies" ? { told: [...list(record.life.told), { k: "decides", on: date }] } : {}) });
  const raisedBy = does === "raises" ? record.raisedBy || partner : record.mother;
  next = withRow(next, collection, record.id, (row) => ({ ...row, raisedBy, ...(does === "raises" ? {} : collection === "children" ? { secret: false, suspicion: 0, life: { ...row.life, lives: "her", knows: row.life.knows || date } } : { kind: "lover" }) }));
  // (The others of hers he has at home with him live with her too from then on, whosever he takes them to be: he has gone, or she has.)
  if (does !== "raises") next = { ...next, children: next.children.map((child) => (child.id !== record.id && same(child.mother, record.mother) && (child.life?.lives === "them" || (!child.life && child.secret)) ? { ...child, life: normalizeLife({ ...child.life, lives: "her" }) } : child)) };
  if (does !== "raises") next = { ...next, lovers: next.lovers.map((row) => (same(row.name, record.mother) && row.cheatingOn ? { ...row, cheatingOn: "", partnerRole: "" } : row)) };
  return withLine(next, date, "news", say(does, { seed: record.life.seed, mother: record.mother, partner, child: collection === "children" ? "child" : "baby" }));
};
export const DECIDE_AFTER = 14;
const decideDay = (record, ready) => (record.life?.thought === "you" && !record.life.does && record.life.partner && record.life.stance !== "letgo" ? Math.max(ready, (gameDateDayNumber(record.life.thoughtOn) ?? ready) + DECIDE_AFTER) : Infinity);

const expectedSaid = (sexes) => (sexes.length > 1 ? (sexes[0] === sexes[1] ? `two ${sexes[0]}s` : "one of each") : `it's a ${sexes[0]}`);
// The name he chose, where he knows which it is for.
const chosenName = (p) => {
  const { sexes, names, twins } = p.life || {};
  return twins || !names ? "" : (sexes?.length ? names[sexes[0]]?.[0] : "") || names.any || "";
};
// One step of it, on its day.
const stepOn = (world, given, id, step, date) => {
  let h = begun(world, given, id, date);
  let p = h.pregnancies.find((row) => row.id === id);
  if (step === "scan" && areTwins(p)) h = withLife(h, "pregnancies", id, { twins: true });
  if (step === "second" && p.life.want === "yes" && !p.life.sexes) h = withLife(h, "pregnancies", id, { sexes: babiesOf(p) });
  p = h.pregnancies.find((row) => row.id === id);
  const { home, partner } = relationOf(world, h, p.mother, p);
  const { life } = p;
  const told = list(life.told);
  const lastTold = told.at(-1)?.on;
  // Once a month at most, till the last one; and nothing where he has said he will keep out of it, or she has died.
  const soon = diffGameDays(date, p.due) < MONTH;
  if (life.stance === "letgo" || isDead(world, p.mother) || told.some((row) => row.k === step) || (lastTold && !soon && diffGameDays(lastTold, date) < MONTH)) return h;
  const taken = Boolean(partner) && !home;
  let line = "";
  let own = "day";
  const chosen = chosenName(p);
  if (step === "test") line = told.some((row) => row.k === "tells") ? "" : "test";
  else if (step === "scan") { line = life.twins ? "twins" : home ? "scanHome" : taken ? "scanTaken" : "scanAway"; own = life.twins ? "news" : "day"; }
  else if (step === "shows") line = taken ? { partner: "showsPartner", unsure: "showsUnsure", you: "showsYou" }[life.thought] : "shows";
  else if (step === "kick") line = home ? "kickHome" : "kickAway";
  else if (step === "second") {
    const moved = taken ? wonders(world, h, p, date) : null;
    if (moved) { [h, line] = moved; own = "news"; } else line = life.want === "yes" ? "secondTold" : life.want === "no" ? "secondWait" : life.twins ? "secondTwins" : "second";
  } else if (step === "name") line = taken ? (life.thought === "you" ? "nameKnown" : "nameTaken") : chosen && life.sexes?.length ? "nameChosen" : life.names?.her ? "nameHers" : "name";
  else if (step === "ready") line = home ? "readyHome" : taken ? "readyTaken" : "readyAway";
  else line = step;
  if (!line) return h;
  h = withLife(h, "pregnancies", id, { told: [...told, { k: step, on: date }] });
  return withLine(h, date, own, say(line, { seed: life.seed, mother: p.mother, partner, name: chosen, one: life.twins ? "one of them" : "the baby", what: life.sexes?.length ? expectedSaid(life.sexes) : "" }));
};

// --- One nobody has been told of --------------------------------------------------------------------------
// The day she tells him, by who she is to him: at once where they are together; a lover soon, or once she is sure of herself;
// a woman with a partner when she has decided what she wants, and now and then not until it shows.
const tellStep = (seed, { home, partner }) => {
  const roll = rollOf(seed, "tells");
  return home ? "test" : partner ? (roll < 0.35 ? "test" : roll < 0.75 ? "scan" : "shows") : roll < 0.7 ? "test" : "scan";
};
const waitingOf = (h, entry) => ({ mother: entry.mother, conceived: entry.conceived, due: addGameDays(entry.conceived, h.settings.pregnancyDays), life: { seed: `${foldName(entry.mother)}|${entry.conceived}` } });
const waitingOn = (world, h, entry, number, date) => {
  const without = { ...h, expecting: h.expecting.filter((row) => row !== entry) };
  if (h.pregnancies.some((row) => same(row.mother, entry.mother)) || isDead(world, entry.mother)) return without;
  const waiting = waitingOf(h, entry);
  const days = stepDays(waiting);
  const seed = waiting.life.seed;
  const relation = relationOf(world, h, entry.mother);
  const step = tellStep(seed, relation);
  if (number >= days[step]) {
    if (!isAdult(world, h, entry.mother, entry.conceived)) return without;
    const { pregnancies } = applyOps(short(without), [{ kind: "pregnancy", op: "add", resolved: true, fields: { mother: entry.mother, conceived: entry.conceived } }], { date }).household;
    let next = { ...without, pregnancies };
    const { id } = next.pregnancies.find((row) => same(row.mother, entry.mother));
    next = withLife(next, "pregnancies", id, { seed });
    next = begun(world, next, id, date);
    // (The first scan has been by then, where she waited so long.)
    const twins = number >= days.scan && areTwins(waiting);
    next = withLife(next, "pregnancies", id, { told: [{ k: "tells", on: date }, { k: step, on: date }], ...(twins ? { twins: true } : {}) });
    const p = next.pregnancies.find((row) => row.id === id);
    const line = say(relation.home ? "tellsHome" : step === "shows" ? "tellsKept" : step === "scan" ? "tellsLater" : "tellsLover", { seed, mother: entry.mother, again: h.children.length ? " again" : "" });
    const about = !p.life.partner ? "" : p.life.thought === "partner" ? ` ${cap(p.life.partner)} thinks it is his.` : relation.lover?.partnerKnows === "knows" ? ` ${cap(p.life.partner)} knows about the two of you, and nobody has said whose it is.` : ` ${cap(p.life.partner)} has begun to ask questions.`;
    return withLine(next, date, "news", `${line}${twins ? " There are two of them." : ""}${about}`);
  }
  if (number === days.late && relation.home && !entry.late) {
    const next = { ...h, expecting: h.expecting.map((row) => (row === entry ? { ...row, late: true } : row)) };
    return withLine(next, date, "day", say("late", { seed, mother: entry.mother }));
  }
  return h;
};

// --- A child's days ---------------------------------------------------------------------------------------
// How long he has to choose a name before she puts one on the form.
const NAME_BY = 40;
const childSteps = (world, h, child) => {
  if (!isGameDate(child.born) || isDead(world, child.name)) return [];
  const seed = seedOf(child);
  const letgo = child.life?.stance === "letgo";
  const them = isKept(child, placeOf(world, h, child));
  const at = (days) => addGameDays(child.born, days);
  const years = Array.from({ length: GROWN }, (_, index) => index + 1).filter((age) => (letgo ? [1, 5, 10, 18] : them ? [1, 2, 5, 8, 10, 13, 16, 18] : [age]).includes(age));
  return [
    ...(child.name || !child.life?.sex ? [] : [["name", at(NAME_BY)]]),
    ...(them || letgo ? [] : [["smile", at(42 + Math.floor(rollOf(seed, "smile") * 14))], ["word", at(290 + Math.floor(rollOf(seed, "word") * 25))]]),
    ...(letgo ? [] : [["steps", at(397 + Math.floor(rollOf(seed, "steps") * 50))], ["school", septemberAfter(child.born, 4)], ["big school", septemberAfter(child.born, 11)]]),
    ...years.map((age) => [age, birthdayOf(child.born, age)]),
    // Whether one brought up by somebody else is ever told: some are, when they are old enough to ask; one he has said is his, early.
    ...(them && child.life?.seed && !child.life.knows && !letgo && (child.life.claimed || rollOf(seed, "told") < 0.5)
      ? [["knows", addGameDays(birthdayOf(child.born, child.life.claimed ? 5 : 9 + Math.floor(rollOf(seed, "told at") * 8)), 100)]] : []),
  ].map(([k, date]) => ({ k, n: gameDateDayNumber(date) }));
};
const BIRTHDAYS = [
  [1, ["{N} is one today. More cake went on the floor than in anybody.", "{N} is one today, and slept through most of it."]],
  [4, ["{N} is {age} today, and has told everybody.", "{N} is {age} today. There was a cake, and a great deal of paper."]],
  [9, ["{N} is {age} today. The house was full of other people's children.", "{N} is {age} today, and was up before anybody."]],
  [12, ["{N} is {age} today, and too old for a party, and had one.", "{N} is {age} today."]],
  [17, ["{N} is {age} today, and let you make a fuss for about a minute.", "{N} is {age} today, and nearly as tall as you."]],
  [18, ["{N} is eighteen today. You are not sure when that happened."]],
];
const AGES = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen".split(" ");
const childStep = (world, h, id, step, date) => {
  const child = h.children.find((row) => row.id === id);
  if (!child) return h;
  const seed = seedOf(child);
  const place = placeOf(world, h, child);
  // Hers to be told of, where she is there to tell it.
  const gone = isDead(world, child.mother);
  const older = typeof step === "number" ? step > 1 : /school|knows/.test(step);
  const ours = saidSex(child.life?.sex, older ? "girl" : "little girl", older ? "boy" : "little boy", older ? "child" : "baby");
  const N = child.name ? (isKept(child, place) ? child.name : first(child.name)) : `${child.mother}'s ${ours}`;
  const M = child.mother, m = first(M);
  const home = place === "you", them = isKept(child, place);
  const its = child.name ? N : `her ${ours}`;
  // (Twins nobody has named are told of once.)
  const put = (text, own = "day") => (h.chronicle.some((entry) => entry.own && entry.date === date && entry.text === cap(text)) ? h : withLine(h, date, own, cap(text)));
  if (step === "name") {
    if (child.name || gone) return h;
    const name = herName(seed, child.life.sex, h.children.map((row) => row.name));
    return withLine(withRow(h, "children", id, (row) => ({ ...row, name })), date, "news", `${M} has put a name on the form, as the six weeks were nearly up: ${name}. You can still change it.`);
  }
  if (gone && (step === "knows" || (!home && ["smile", "word", "steps"].includes(step)))) return h;
  if (step === "smile") return put(home ? `${N} smiled at you today, and meant it.` : `${m} sent you a film of ${its} smiling.`);
  if (step === "word") return put(home ? (gone ? `${N} said a first word. It was "more".` : `${N} said a first word. ${m} says it was "more".`) : `${N} said a first word, and ${m} rang you so that you could hear it.`);
  if (step === "steps") return put(home ? (gone ? `${N} walked four steps to you, and sat down very surprised.` : `${N} walked from ${m} to you, four steps, and sat down very surprised.`) : them ? `${m} sent you one photo with no message: ${its}'s first steps.` : `${N} is walking. ${m} rang you before anybody else.`);
  if (step === "school") return put(gone ? `${N} started school today.` : home ? `${N} started school today. ${m} managed not to cry until the gate.` : `${N} started school today. ${m} sent you the picture at the front door.`);
  if (step === "big school") return put(`${N} went up to the big school today, in a blazer with room to grow.`);
  if (step === "knows") return withLine(withLife(h, "children", id, { knows: date }), date, "news", cap(`${N} knows now that you are ${saidSex(child.life?.sex, "her", "his", "their")} father. ${M} told ${saidSex(child.life?.sex, "her", "him", "them")} on a long walk, and there were a great many questions, most of them about you.`));
  const age = AGES[step - 1];
  if (them || (!home && step < 4)) return put(gone ? `${N} is ${age} today.` : `${N} is ${age} today. ${m} sent you a picture.`);
  if (!home && step < GROWN) return put(`${N} is ${age} today, and rang you to say so.`);
  return put(pickOf(seed, `birthday ${step}`, BIRTHDAYS.find(([most]) => step <= most)[1]).replace("{N}", N).replace("{age}", age));
};

// --- The days of a skip -------------------------------------------------------------------------------------
// The chronicle is his own to fill: the game's lines on it are the latest of them, and fewer where his leave less room.
const OWN_MOST = 200, OWN_LEAST = 40;
export const trimmed = (h) => {
  const own = h.chronicle.filter((entry) => entry.own).length;
  let over = own - Math.max(OWN_LEAST, Math.min(OWN_MOST, HOUSEHOLD_MOST.chronicle - (h.chronicle.length - own)));
  return over > 0 ? { ...h, chronicle: h.chronicle.filter((entry) => !entry.own || (over -= 1) < 0) } : h;
};
// The world after the days from `from` to `to`, and the births in them: { world, births } as birthsDue gives them. A night is
// looked at on the morning after it, so each is once, however the days are skipped. `of(mother)`: only of those, the others' days are left for another call.
export const settleExpecting = (world, from, to, { of = () => true } = {}) => {
  let h = normalizeHousehold(world?.household);
  const end = gameDateDayNumber(to);
  const nothing = { world, births: [] };
  const looks = beginsOf(h.settings) !== "never";
  if (end === null || (!looks && !h.pregnancies.length && !h.children.length && !h.expecting)) return nothing;
  const start = Math.min(gameDateDayNumber(from) ?? end, end);
  const births = [];
  const before = h;
  const nights = new Map();
  if (looks) for (const night of h.log.nights) {
    const day = gameDateDayNumber(night.date);
    if (day !== null && day >= start && day < end && of(night.name) && isOpen(h, night)) nights.set(day, [...(nights.get(day) || []), night]);
  }
  // What each has ahead of it: read again only where the records changed.
  let rows = null, kids = null, planned = null;
  const asked = new Map();
  const lives = (record) => { const key = `${record.id}|${record.mother}|${record.conceived || record.born}`; if (!asked.has(key)) asked.set(key, mayLive(world, before, record, dayAt(start))); return asked.get(key); };
  const plans = () => {
    if (planned === h.pregnancies) return rows;
    planned = h.pregnancies;
    rows = h.pregnancies.flatMap((p) => { const days = of(p.mother) && stepDays(p); return days ? [{ id: p.id, days, lived: lives(p), steps: new Map(Object.entries(days).filter(([step]) => step !== "due" && step !== "late").map(([step, day]) => [day, step])), decide: decideDay(p, days.ready) }] : []; });
    return rows;
  };
  let raised = null;
  const children = () => {
    if (raised === h.children) return kids;
    raised = h.children;
    kids = h.children.filter((child) => of(child.mother)).map((child) => ({ id: child.id, steps: childSteps(world, h, child).filter((step) => step.n > start && step.n <= end), decide: decideDay(child, start), child })).filter((kid) => (kid.steps.length || kid.decide < Infinity) && lives(kid.child));
    return kids;
  };
  // Those due by a day that has already been are born on the first day there is.
  for (let day = Math.min(start + 1, end); day <= end; day += 1) {
    let date = "";
    const today = () => (date ||= dayAt(day));
    if (day > start) {
      for (const one of nights.get(day - 1) || []) {
        const { name } = one, night = dayAt(day - 1);
        const roll = rollOf(`${foldName(name)}|${night}`, "night");
        if (roll < chanceFrom(world, h, one, night, roll)) h = { ...h, expecting: [...list(h.expecting), { mother: name, conceived: night }] };
      }
      for (const entry of list(h.expecting)) if (of(entry.mother)) h = waitingOn(world, h, entry, day, today());
      for (const { id, steps, days, decide, lived } of plans()) {
        // (One due today is born today, and nothing else is said of it.)
        if (day >= days.due || !lived) continue;
        if (day >= decide) h = decides(world, h, "pregnancies", h.pregnancies.find((row) => row.id === id), today());
        if (steps.has(day)) h = stepOn(world, h, id, steps.get(day), today());
      }
    }
    if (plans().some(({ days }) => days.due <= day)) {
      for (const { id, days, lived } of plans()) if (days.due <= day) {
        // (One not lived is born as it always was, whatever has been written on it.)
        if (!lived) { h = withRow(h, "pregnancies", id, ({ life: _life, ...row }) => row); continue; }
        h = begun(world, h, id, today());
        const p = h.pregnancies.find((row) => row.id === id);
        // (One who has left her own partner for him since is no secret of anybody's.)
        const { home, late } = relationOf(world, h, p.mother, p);
        // (Nor of a man who has died.)
        if (late && p.kind === "secret") h = withRow(h, "pregnancies", id, (row) => ({ ...row, kind: "lover", raisedBy: "" }));
        if (home) h = withLife(p.kind === "secret" ? withRow(h, "pregnancies", id, (row) => ({ ...row, kind: h.brides.some((bride) => same(bride.name, p.mother)) ? "Bride" : "lover", raisedBy: "" })) : h, "pregnancies", id, { lives: "you" });
      }
      const others = h.pregnancies.filter((p) => !of(p.mother)), born = birthsDue(trimmed(others.length ? { ...h, pregnancies: h.pregnancies.filter((p) => of(p.mother)) } : h), today(), { say: birthSaid(world) });
      births.push(...born.births);
      h = others.length ? { ...born.household, pregnancies: [...others, ...born.household.pregnancies] } : born.household;
    }
    if (day > start) for (const { id, steps, decide } of children()) {
      if (day >= decide) h = decides(world, h, "children", h.children.find((row) => row.id === id), today());
      for (const step of steps) if (step.n === day) h = childStep(world, h, id, step.k, today());
    }
  }
  if (h === before) return nothing;
  return { world: { ...world, household: normalizeHousehold(trimmed(h)) }, births };
};

// --- His say --------------------------------------------------------------------------------------------------
export const TEST_FROM_WEEK = 9;
const recordOf = (h, id) => { const p = h.pregnancies.find((row) => row.id === id); return p ? ["pregnancies", p] : ["children", h.children.find((row) => row.id === id) || null]; };
// What he can do now about a pregnancy or a child: [{ do, label, on }].
export const choicesOf = (household, record, date, world = null) => {
  const h = household;
  const unborn = !record.born;
  const life = record.life || {};
  const { home, partner } = relationOf(world, h, record.mother, record);
  if (home || (!unborn && (ageOn(record.born, date) ?? 0) >= GROWN)) return [];
  const theirs = Boolean(partner);
  const early = unborn && (weekOf(record, date) ?? 0) < TEST_FROM_WEEK;
  return [
    { do: "there", label: "Offer to be there", on: life.stance === "there" },
    ...(theirs ? [{ do: "quiet", label: "Keep quiet about it", on: life.stance === "quiet" }] : []),
    { do: "letgo", label: "Keep out of it", on: life.stance === "letgo" },
    { do: "pay", label: unborn ? "Pay for it" : "Send money", on: false },
    ...(theirs && !life.tested && !early ? [{ do: "test", label: "Have a test done", on: false }] : []),
    ...(theirs && life.thought !== "you" ? [{ do: "claim", label: "Say the child is yours", on: false }] : []),
  ];
};
// One of them done, or a name, or whether he wants to know: { world, problem }. What she answers is hers, and kept.
export const actExpecting = (world, { id = "", do: what = "", value = null } = {}, { date = "", player = "" } = {}) => {
  let h = normalizeHousehold(world?.household);
  const [collection, record] = recordOf(h, id);
  if (!record || !isGameDate(date) || !mayLive(world, h, record, date)) return { world, problem: "Check the record again." };
  if (collection === "pregnancies") h = begun(world, h, id, date);
  else if (!record.life?.seed) h = withLife(h, collection, id, { seed: seedOf(record), lives: placeOf(world, h, record) });
  let row = h[collection].find((entry) => entry.id === id);
  const { life } = row;
  const { lover, partner } = relationOf(world, h, row.mother, row);
  const mother = row.mother;
  const done = (next) => ({ world: { ...world, household: normalizeHousehold(next) }, problem: "" });
  // (Once a day, however often it is pressed.)
  const written = (next, text) => (next.chronicle.some((entry) => entry.own && entry.date === date && entry.text === text) ? next : withLine(next, date, "day", text));
  const told = (next, text) => done(written(next, cap(text)));
  if (what === "want") {
    const want = value === "yes" ? "yes" : "no";
    const now = want === "yes" && !life.sexes && diffGameDays(stepDate(row, "second"), date) >= 0;
    h = withLife(h, collection, id, { want, ...(now ? { sexes: babiesOf(row) } : {}) });
    return now ? told(h, `You asked ${mother}, and she told you: ${expectedSaid(babiesOf(row))}.`) : done(h);
  }
  if (what === "names") return done(withLife(h, collection, id, { names: value?.her === true ? { her: true } : { girl: value?.girl, boy: value?.boy } }));
  if (what === "call") {
    const name = String(value ?? "").trim().slice(0, 80);
    return name ? done(withRow(h, collection, id, (entry) => ({ ...entry, name }))) : { world, problem: "Write the name first." };
  }
  if (!choicesOf(h, row, date, world).some((choice) => choice.do === what)) return { world, problem: "There is nothing to do about that now." };
  if (["there", "quiet", "letgo"].includes(what)) {
    if (life.stance === what) return done(withLife(h, collection, id, { stance: "", answer: "" }));
    const answer = what === "there" ? (rollOf(life.seed, "answer") < (partner ? 0.55 : 0.85) ? "yes" : "wait") : "";
    h = withLife(h, collection, id, { stance: what, answer });
    return told(h, what === "there" ? (answer === "yes" ? `You told ${mother} you will be there. She said she would like that.` : `You told ${mother} you will be there if she wants you. She said: not yet.`)
      : what === "quiet" ? `You and ${mother} agreed to say nothing to anybody.` : `You told ${mother} you will keep out of it. She said she understood.`);
  }
  if (what === "pay") {
    const amount = Math.round((Number(value) || 0) * 100) / 100;
    if (!(amount > 0)) return { world, problem: "Say how much." };
    // i18n-ignore: a line of his statement, with her name in it.
    const out = withMoneyOut(world, player, { amount, text: `For ${mother} and the ${collection === "children" ? "child" : "baby"}`, date });
    if (!(out.paid >= amount)) return { world, problem: "You don't have that much." };
    h = written(withLife(h, collection, id, { paid: (life.paid || 0) + out.paid }), `You paid for what ${mother} and the ${collection === "children" ? "child" : "baby"} need.`);
    return { world: { ...out.world, household: normalizeHousehold(h) }, problem: "" };
  }
  if (what === "test") return told(withLife(h, collection, id, { tested: date }), `The test came back. The child is yours. You and ${mother} are the only ones who have seen it.`);
  // What her partner does about it is his and hers, in the days after (decides).
  row = { ...row, mother };
  h = withLife(knowsNow(h, collection, row, "you", date), collection, id, { claimed: date });
  return told(h, `You told ${partner} the child is yours. ${lover?.partnerKnows === "knows" ? "He said nothing for a long time." : "He sat down before he answered."}`);
};
// When the game may begin one, as he chooses. One that nobody has been told of and that he would not have had begin is not to be.
export const withBegins = (household, begins) => {
  const h = withHouseholdSettings(household, { begins });
  return h.expecting ? normalizeHousehold({ ...h, expecting: h.expecting.filter((entry) => begins === "let" || (begins === "trying" && isTrying(h, entry.mother))) }) : h;
};
export const withBirthControl = (household, name, on) => {
  const h = normalizeHousehold(household);
  const own = h.profiles.find((profile) => same(profile.name, name));
  // (A profile that held nothing but this goes with it.)
  if (!on && own && onlyControl(own)) return normalizeHousehold({ ...h, profiles: h.profiles.filter((profile) => profile !== own) });
  return withRecord(h, "profiles", { ...(own || { name }), control: on ? "yes" : "no" });
};

// --- What is shown ------------------------------------------------------------------------------------------------
const STAGES = [[13, "The first three months"], [27, "The middle months"], [37, "The last three months"], [Infinity, "Any day now"]];
const thoughtSaid = (record, partner) => {
  const thought = record.life?.thought || (record.suspicion >= 50 ? "unsure" : "partner");
  return thought === "you" ? `${cap(partner)} knows it is yours.` : thought === "unsure" ? "Nobody is sure whose it is." : `Everybody thinks it is ${partner}'s.`;
};
const standsSaid = (world, h, record) => {
  const life = record.life || {};
  const { home, partner, late } = relationOf(world, h, record.mother, record);
  const m = first(record.mother);
  const his = partner || life.partner || "her partner";
  return [
    home ? "" : partner ? thoughtSaid(record, partner) : late && record.born && life.thought !== "you" ? `Everybody thinks ${late} was the father.` : "Yours, and nobody says otherwise.",
    life.does === "raises" ? (partner ? `${cap(his)} is bringing the child up as his own.` : "") : life.does === "left" ? `${cap(his)} has left her.` : life.does === "parted" ? `She has left ${his}.` : "",
    life.stance === "there" ? (life.answer === "yes" ? `You said you will be there, and ${m} is glad.` : `You said you will be there. ${m} said: not yet.`) : life.stance === "quiet" ? "You are both saying nothing." : life.stance === "letgo" ? "You are keeping out of it." : "",
    life.tested ? "A test says the child is yours." : "",
  ].filter(Boolean);
};
// How many names there are to choose of each: both, until he knows.
export const namesWanted = (pregnancy) => {
  const { sexes = [], twins = false } = pregnancy?.life || {};
  return Object.fromEntries(["girl", "boy"].map((sex) => [sex, sexes.length ? sexes.filter((one) => one === sex).length : twins ? 2 : 1]));
};
// { begins, trying: [names], control: [names], women: [names], ages: [names], mine, pregnancies, children }, as GameUI/expecting.jsx
// draws them. `mother`: only hers.
export const expectingOf = (world, date, { mother = "" } = {}) => {
  const h = normalizeHousehold(world?.household);
  const hers = (row) => !mother || same(row.mother, mother);
  const lived = (record) => mayLive(world, h, record, date);
  // Those whose age is all that is missing, asked for on the screen.
  const unknown = (record) => {
    if (!record.mother || lived(record) || (record.born && (ageOn(record.born, date) ?? GROWN) >= GROWN)) return false;
    const gate = gateOf(world, h, record.mother, beganOn(record) || date);
    return gate.ok || gate.needsAge.length > 0;
  };
  return {
    begins: beginsOf(h.settings),
    trying: h.forms.filter((form) => form.kind === "trying" && form.status === "trying").map((form) => form.name),
    control: h.profiles.filter((profile) => profile.control === "yes").map((profile) => profile.name),
    // (His wives, girlfriends and lovers, each of whom the game asked the age of before they were.)
    women: [...new Map([...h.brides, ...h.girlfriends, ...h.lovers].map((row) => [foldName(row.name), row.name]))].map(([, name]) => name).filter((name) => !mother && !isDead(world, name) && isAdult(world, h, name, date)).sort((a, b) => a.localeCompare(b)),
    // (His own, where that is what is missing.)
    mine: h.pregnancies.some(hers) && keepsPerson(world) && ageOn(world.character?.born, date) === null,
    ages: [...new Set([...h.pregnancies, ...h.children].filter((row) => hers(row) && unknown(row)).map((row) => row.mother))],
    pregnancies: h.pregnancies.filter((p) => hers(p) && lived(p) && !isDead(world, p.mother)).map((p) => {
      // (With the Earth stopped for him, hers stands as he left it, unless she is with him.)
      const on = hearsHim(world, date, [p.mother]) ? date : world.hisSpace.age.stopped.since, term = termOf(p), week = weekOf(p, on), days = term && isGameDate(on) ? diffGameDays(on, term.due) : null;
      const sexes = p.life?.sexes || [];
      return {
        id: p.id, mother: p.mother, week, part: week === null ? 0 : Math.min(100, Math.round((week / 40) * 100)),
        stage: week === null ? "" : STAGES.find(([below]) => week < below)[1], due: p.due, days,
        expecting: sexes.length ? cap(expectedSaid(sexes).replace("it's ", "")) : p.life?.twins ? "Twins" : "",
        mayAsk: !sexes.length, want: p.life?.want || "", names: p.life?.names || {}, wanted: namesWanted(p), paid: p.life?.paid || 0,
        stands: standsSaid(world, h, p), choices: choicesOf(h, p, date, world), theirs: Boolean(relationOf(world, h, p.mother, p).partner),
      };
    }),
    children: h.children.filter((child) => hers(child) && lived(child)).map((child) => {
      const life = child.life || {};
      const age = isDead(world, child.name) ? null : ageNow(child, date);
      const { partner, late } = relationOf(world, h, child.mother, child);
      const place = placeOf(world, h, child), them = place === "them", gone = isDead(world, child.mother), died = isDead(world, child.name);
      const by = partnerSaid(child.raisedBy) || partner;
      return {
        id: child.id, name: child.name, mother: child.mother, born: child.born, age, sex: life.sex || "", twin: life.twin === true,
        arrived: life.hour && life.grams ? `${hourSaid(life.hour)}, ${weightSaid(life.grams)}` : "", paid: life.paid || 0,
        lives: died ? "" : place === "you" ? "With you" : them && by && !late ? `With ${gone ? by : `${first(child.mother)} and ${by}`}` : gone ? "" : `With ${first(child.mother)}`,
        knows: isKept(child, place) && !died ? (life.knows ? "Knows you are the father" : "Does not know you are the father") : "",
        // (A name can still be changed in the first year, as the line that tells him she has chosen one says.)
        mayName: !child.name && !them, mayRename: Boolean(child.name) && !them && !died && age === 0, stands: place === "you" || died ? [] : standsSaid(world, h, child), choices: child.born && !died && !gone ? choicesOf(h, child, date, world) : [],
      };
    }),
  };
};
// Who lives with him: those his home lists (`residents`), then each child under 18 kept as with him, and its mother where she is
// his wife. A baby is told as with him the day it is born, whether or not anybody wrote it down at his home. [name], as shown.
export const livingWith = (world, date, residents = []) => {
  const names = new Map(list(residents).map((name) => [foldName(name), name]));
  const add = (name) => { if (name && !names.has(foldName(name))) names.set(foldName(name), name); };
  const wives = normalizeHousehold(world?.household).brides;
  for (const child of expectingOf(world, date).children) {
    if (child.lives !== "With you" || !(child.age < GROWN)) continue;
    if (!isDead(world, child.mother) && wives.some((wife) => same(wife.name, child.mother))) add(child.mother);
    add(child.name || `${child.mother}'s child`);
  }
  return [...names.values()];
};
// What of his family falls in the `days` from `today`, for the phone's Calendar: [{ date, title, sub }].
// i18n-ignore: with the names of his family in them, shown as they are.
export const familyDays = (world, today, days = 14) => {
  if (!world?.household || !isGameDate(today)) return [];
  const h = normalizeHousehold(world.household);
  // (Those with a card of their own have their birthday from it: by name, or by the day they were born under a longer one.)
  const people = normalizeCircle(world.circle).people.filter((person) => person.born);
  const cards = new Set(people.map((person) => foldName(person.name)));
  const carded = (child) => cards.has(foldName(child.name)) || people.some((person) => person.born === child.born && same(first(person.name), first(child.name)));
  const near = (date) => isGameDate(date) && diffGameDays(today, date) >= 0 && diffGameDays(today, date) < days;
  const on = [];
  for (const p of h.pregnancies) {
    if (isDead(world, p.mother) || !mayLive(world, h, p, today)) continue;
    const { home, partner } = relationOf(world, h, p.mother, p);
    const stance = p.life?.stance;
    if (stance === "letgo") continue;
    if (!partner || p.life?.answer === "yes") for (const [step, what] of [["scan", "first scan"], ["second", "second scan"]]) on.push({ date: stepDate(p, step), title: `${p.mother}'s ${what}`, sub: home ? "You are going with her" : "" });
    on.push({ date: p.due, title: `${p.mother}'s ${p.life?.twins ? "twins are" : "baby is"} due`, sub: "" });
  }
  for (const child of h.children) {
    if (!child.name || carded(child) || child.life?.stance === "letgo" || isDead(world, child.name) || !mayLive(world, h, child, today)) continue;
    const age = ageOn(child.born, today);
    if (age === null) continue;
    for (const turns of [age, age + 1]) if (turns > 0) on.push({ date: birthdayOf(child.born, turns), title: `${child.name}'s birthday`, sub: `Turns ${turns}` });
  }
  return on.filter((entry) => near(entry.date)).sort((a, b) => diffGameDays(b.date, a.date));
};
// The skip's page (whatChanged.js): the family's lines of its days, what matters most first.
const RANK = { birth: 0, news: 1, day: 2 };
export const familyChanged = (before, after, { from = "", to = "" } = {}) => {
  const had = new Set(list(before?.household?.chronicle).map((entry) => `${entry.date}|${entry.text}`));
  return list(after?.household?.chronicle).filter((entry) => entry.own && !had.has(`${entry.date}|${entry.text}`) && diffGameDays(from, entry.date) >= 0 && diffGameDays(entry.date, to) >= 0)
    .map((entry, index) => ({ entry, index })).sort((a, b) => RANK[a.entry.own] - RANK[b.entry.own] || a.index - b.index)
    .map(({ entry }) => `${formatGameDateReadable(entry.date, "D MMM")}: ${entry.text}`);
};
