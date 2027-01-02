/*! Open Historia — his family lives on by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The page, and they live on by themselves" (HazePURPLEx, 2026-12-28): his grown children, and those who come after them, find a partner, have
// children, take a job and die of old age as the days pass. No AI is asked, and every number is his, on the Rules & AI page (rules/numbers.js FAMILY).
//
// Everybody has one day in each year of their life on which all of it is asked, worked out from their own record (expectingRecords.js rollOf). So
// nothing is rolled, and one long skip and the same days in short ones come to the same.
//
// WHAT HE OR THE STORY SAYS COMES FIRST. That is on somebody's card: whom they are with (`partner`), what they do (`role`), that they have died. A card
// that says any of it is followed, and never written over. What the game finds for somebody goes on their card only where it says nothing.
// A child the story has on the way (`due`) is born on its day, also where he has switched the rest off.
//
// Pure.
import { ageNow, ageOn, childByCard, hasStopped, isAgeless } from "../ages.js";
import { normalizeCircle } from "../circle.js";
import { BOYS, GIRLS, birthdayOf, pickOf, rollOf, surnameOf } from "../expectingRecords.js";
import { trimmed } from "../expecting.js";
import { addGameDays, addGameMonths, diffGameDays, formatGameDate, gameDateDayNumber, gameDateFromDayNumber, isGameDate } from "../gameDates.js";
import { foldName, normalizeHousehold } from "../household.js";
import { findsSooner, yearsMore } from "../nature/atWork.js";
import { withNatures } from "../nature/index.js";
import { mostOf, ruleHolds, ruleNumber } from "../rules/numbers.js";
import { takenNames } from "../takenNames.js";
import { partnerNow } from "./records.js";
import { isTheirs, partnerSaid } from "./said.js";

// i18n-ignore: names and trades, as the game writes them on a record.
const LAST = Object.freeze("Abbott Adeyemi Ainsworth Akhtar Allen Baker Banerjee Barlow Bennett Bishop Booth Brennan Burke Carter Chandra Chapman Clarke Coleman Cooper Costa Dawson Dixon Doyle Edwards Ellis Evans Farrow Fisher Fletcher Foster Fraser Gallagher Gibson Graham Hale Harris Hayes Holt Hughes Hussain Ibrahim Jackson Kaur Kelly Khan Lawson Lee Lennox Lowe Mackay Mason Mensah Moreau Morgan Murray Nash Newton Novak Okafor Osborne Palmer Park Patel Pearce Price Quinn Rahman Reid Rossi Russell Shah Shaw Silva Sinclair Sutton Tanner Thorne Turner Vaughan Walsh Ward Webb Weston Whitaker Wood Yates Young".split(" "));
// i18n-ignore
const JOBS = Object.freeze(["accountant", "actor", "architect", "artist", "baker", "bookseller", "builder", "carpenter", "chef", "civil servant", "coach", "dentist", "designer", "doctor", "driver", "editor", "electrician", "engineer", "estate agent", "farmer", "film-maker", "firefighter", "florist", "gardener", "hairdresser", "historian", "illustrator", "joiner", "journalist", "judge", "lawyer", "lecturer", "librarian", "mechanic", "midwife", "musician", "nurse", "optician", "paramedic", "pharmacist", "photographer", "physiotherapist", "pilot", "plumber", "police officer", "potter", "programmer", "psychologist", "researcher", "sailor", "scientist", "shopkeeper", "social worker", "soldier", "surgeon", "surveyor", "tailor", "teacher", "translator", "vet", "web designer", "writer"]);
const GROWN = 18, SPREAD = 15, MONTHS_APART = 48, NAME_BY = 40, BETWEEN = 300;

const list = (value) => (Array.isArray(value) ? value : []);
const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);
const first = (name) => String(name ?? "").trim().split(/\s+/)[0];
const dayAt = (number) => formatGameDate(gameDateFromDayNumber(number));
const aJob = (job) => `${/^[aeiou]/i.test(job) ? "an" : "a"} ${job}`;
// How old somebody gets, from the number on the page: most near it, a few up to fifteen years sooner or later.
const endsAt = (seed, about) => about + Math.round((((rollOf(seed, "end 1") + rollOf(seed, "end 2") + rollOf(seed, "end 3")) * 2) / 3 - 1) * SPREAD);

// The world after the days from `from` to `to`. `player`: his own name, for the surnames of his children's children. `of(name)`: only for those, the others' days are left for another call.
// (With what whoever was born in them has from their parents kept: nature/index.js.)
export const settleFamily = (world, from, to, more = {}) => withNatures(livedOn(world, from, to, more), more);
const livedOn = (world, from, to, { player = "", of = () => true } = {}) => {
  const start = gameDateDayNumber(from), end = gameDateDayNumber(to);
  if (!isGameDate(from) || !isGameDate(to) || !(end > start) || !list(world?.household?.children).length && !list(world?.household?.family).length) return world;
  const h = normalizeHousehold(world.household), on = ruleHolds(world, "f-on");
  const rule = Object.fromEntries(["from", "partner", "child", "until", "most", "work", "old"].map((key) => [key, ruleNumber(world, `f-${key}`)]));
  const cards = new Map(normalizeCircle(world.circle).people.map((card) => [foldName(card.name), card])), cardOf = (name, born) => { const card = name && cards.get(foldName(name)); return card && isTheirs(card, born) ? card : null; };
  const told = new Map(), lines = [];
  const tell = ({ name, born }, fields) => { const card = cardOf(name, born); if (!card) return; told.set(card.id, { ...told.get(card.id), ...fields }); cards.set(foldName(name), { ...card, ...fields }); };
  const people = [...h.children.map((row) => ({ row, child: true })), ...list(h.family).map((row) => ({ row, child: false }))].map((one) => ({ ...one, was: one.row }));
  const named = (name) => people.find((one) => same(one.row.name, name)) || null;
  const used = new Set([...takenNames(world), player].map(foldName));
  const change = (one, fields) => { one.row = { ...one.row, ...fields }; };
  const together = (one, fields) => change(one, { together: one.row.together.map((row, at, all) => (at === all.length - 1 ? { ...row, ...fields } : row)) });

  // The records as they stand on the day, for what somebody is like.
  let asNow = null, asWas = [];
  const now_ = () => { const rows = people.map(({ row }) => row); if (!asNow || rows.length !== asWas.length || rows.some((row, at) => row !== asWas[at])) { asWas = rows; asNow = { ...world, nature: world.nature && { ...world.nature, ...(player ? { you: player } : {}) }, household: { ...h, children: people.filter((one) => one.child).map(({ row }) => row), family: people.filter((one) => !one.child).map(({ row }) => row) } }; } return asNow; };
  const seedFor = (one) => `${one.row.id}|${one.row.born || ""}`;
  const isDead = (one) => Boolean(one.row.died) || cardOf(one.row.name, one.row.born)?.status === "dead";
  // What their years are counted by: their own record, and what their card says of ageing.
  const factsOf = (one) => { const card = cardOf(one.row.name, one.row.born); return { ...card, born: one.row.born, stopped: one.row.stopped || card?.stopped || "" }; };
  // Whether somebody is grown on a day by when they were really born, on both their records, and not by how old they look; and no card marks them a child.
  const isGrown = ({ name, born }, date) => { const card = cardOf(name, born); return !childByCard(card) && [born, card?.born].every((day) => !day || (ageOn(day, date) ?? 0) >= GROWN); };
  const sexOf = (one) => one.row.sex || one.row.life?.sex || "";
  // Nothing is said of one he keeps out of the life of, nor of theirs; nor of anybody further from him than a great-grandchild.
  const parentOf = (one) => (one.child ? null : one.row.parents.map(named).find(Boolean) || null);
  const farFrom = (one) => { let far = 1, at = one; for (; at && !at.child; at = parentOf(at)) far += 1; return at ? (at.row.life?.stance === "letgo" ? Infinity : far) : besideFar(one); };
  // (Somebody of his family who doesn't come after him: 1 a brother or a sister, 2 a child of theirs; nobody further is spoken of. heirs/succession.js puts them here.)
  const topOf = (one) => { let at = one; for (let next = parentOf(at); next && next !== at; next = parentOf(at)) at = next; return at; };
  const isBeside = (one) => !topOf(one).child, ofHisParents = (one) => one.row.parents.some((name) => parentsHis().some((his) => same(his, name)));
  const besideFar = (one) => { if (!ofHisParents(topOf(one))) return Infinity; let far = 1; for (let at = one; at !== topOf(one); at = parentOf(at)) far += 1; return far; };
  let hisParents = null; const parentsHis = () => (hisParents ||= [...cards.values()].filter((card) => /^His (?:mother|father|parent)$/.test(card.relationship || "")).map((card) => card.name));
  const say = (date, own, text) => lines.push({ id: "", date, text, own });

  const surname = (one) => {
    if (/\s/.test(String(one.row.name || "").trim())) return String(one.row.name).trim().split(/\s+/).at(-1);
    if (!one.child) { const parent = parentOf(one); return parent && parent !== one ? surname(parent) : surnameOf(one.row.parents[0]); }
    return surnameOf(one.row.secret ? one.row.raisedBy || one.row.mother : player || one.row.mother);
  };
  const newName = (seed, sex, last, near) => {
    const all = sex === "boy" ? BOYS : GIRLS, at = Math.floor(rollOf(seed, "name") * all.length), order = all.map((_, index) => all[(at + index) % all.length]), avoid = new Set(near.map((name) => foldName(first(name))));
    const full = (name) => [name, last].filter(Boolean).join(" "), free = (name) => !used.has(foldName(full(name)));
    // (Where every one of that surname has gone, they get two.)
    const name = full(order.find((one) => !avoid.has(foldName(one)) && free(one)) || order.map((one, index) => `${one} ${order[(index + 7) % order.length]}`).find(free) || order[0]);
    used.add(foldName(name));
    return name;
  };
  const nameFor = (one) => { const near = people.filter((other) => !other.child && other.row.parents.some((name) => one.row.parents.includes(name))).map((other) => other.row.name).filter(Boolean); return newName(seedFor(one), sexOf(one), surname(one), [...near, ...one.row.parents]); };

  // --- One person's day of the year -------------------------------------------------------------------------------------------------------------------
  const queue = new Map(), put = (day, what) => { if (day <= end) queue.set(day, [...(queue.get(day) || []), what]); };
  const nextDay = (one, after) => {
    const { born } = one.row;
    if (!on || !isGameDate(born) || !of(one.row.name)) return;
    for (let age = Math.max(GROWN, ageOn(born, dayAt(after)) ?? 0); ; age += 1) {
      const day = gameDateDayNumber(birthdayOf(born, age)) + Math.floor(rollOf(seedFor(one), `day ${age}`) * 365);
      if (day > after) { put(day, { one, age }); return; }
    }
  };
  const birth = (one, date, { story = false } = {}) => {
    const now = partnerNow(one.row);
    if (!isGrown(one.row, date) || (now && !isGrown(now, date))) return;
    const seed = `${seedFor(one)}|${date}`, sex = rollOf(seed, "child") < 0.5 ? "girl" : "boy";
    const ids = new Set(people.map(({ row }) => row.id)); let id = `kin-${date}`; for (let more = 2; ids.has(id); more += 1) id = `kin-${date}-${more}`;
    const baby = { child: false, row: { id, name: "", sex, born: date, parents: [one.row.name, ...(now ? [now.name] : [])] } };
    // (One the story had on the way may be named by it: named by them after forty days, where it hasn't.)
    if (!story) baby.row.name = nameFor(baby);
    people.push(baby);
    if (story) put(gameDateDayNumber(date) + NAME_BY, { one: baby, name: true }); else nextDay(baby, gameDateDayNumber(date));
    const far = farFrom(baby), kin = isBeside(baby) ? (far === 2 ? (sex === "boy" ? "nephew" : "niece") : "") : saidKin(far, sex);
    if (kin) say(date, "news", `You have a ${kin}${baby.row.name ? `: ${baby.row.name}` : ""}, born to ${one.row.name}${now ? ` and ${now.name}` : ""}.`);
  };
  const find = (one, age, date, years) => {
    if (!isGrown(one.row, date)) return;
    const seed = `${seedFor(one)}|with ${age}`, mine = sexOf(one), sex = mine === "girl" ? "boy" : mine === "boy" ? "girl" : rollOf(seed, "sex") < 0.5 ? "girl" : "boy";
    // (As old as they are to look at: beside somebody who stopped ageing long ago, nobody is found who is a hundred.)
    const like = addGameMonths(one.row.born, ((ageOn(one.row.born, date) ?? years) - years) * 12 + Math.round((rollOf(seed, "apart") * 2 - 1) * MONTHS_APART)), near = addGameDays(like, Math.floor(rollOf(seed, "born") * 28));
    const born = (ageOn(near, date) ?? 0) >= GROWN ? near : addGameMonths(date, -12 * (GROWN + 1));
    const name = newName(seed, sex, pickOf(seed, "last", LAST.filter((last) => last !== surname(one))), [one.row.name]);
    const job = (ageOn(born, date) ?? 0) >= rule.work ? pickOf(seed, "job", JOBS) : "", card = cardOf(one.row.name, one.row.born);
    change(one, { together: [...list(one.row.together), { name, sex, born, since: date, ...(job ? { job } : {}), own: true, ...(card ? { carded: true } : {}) }] });
    tell(one.row, { partner: name });
    if (farFrom(one) <= 2) say(date, "news", `${one.row.name} is together with ${name}${job ? `, ${aJob(job)}` : ""}.`);
  };
  const hasChild = (one, date) => {
    const now = partnerNow(one.row), theirs = people.filter((other) => !other.child && other.row.parents.some((name) => same(name, one.row.name)) && (!now || other.row.parents.some((name) => same(name, now.name)))), last = theirs.map((other) => other.row.born).filter(Boolean).sort().at(-1);
    return theirs.length < rule.most && people.filter((other) => !other.child).length < mostOf("m-family") && (!now.since || diffGameDays(now.since, date) >= BETWEEN) && (!last || diffGameDays(last, date) >= BETWEEN);
  };
  const live = ({ one, age, name, due }, date, day) => {
    if (due) { if (one.row.due && !isDead(one)) { change(one, { due: "" }); birth(one, date, { story: true }); } return; }
    if (name) { if (!one.row.name) { change(one, { name: nameFor(one) }); if (farFrom(one) <= 3) say(date, "news", `${one.row.parents[0]} has named the baby ${one.row.name}.`); } nextDay(one, day); return; }
    const now = partnerNow(one.row), card = now && cardOf(now.name, now.born), hers = now && `${now.name}|${now.born}`;
    // Whoever the game found them grows old too.
    if (now?.own && now.born && !hasStopped({ ...card, born: now.born }, date) && !isAgeless(card) && card?.status !== "dead" && (ageOn(now.born, date) ?? 0) >= Math.max(GROWN, endsAt(hers, rule.old) + yearsMore(now_(), now.name))) {
      together(one, { died: date }); tell(now, { status: "dead", died: date });
      if (!isDead(one)) tell(one.row, { partner: "" });
      if (farFrom(one) <= 2) say(date, "news", `${now.name}, who was with ${one.row.name}, died today, ${ageOn(now.born, date)} years old.`);
    } else if (now && card?.status === "dead") together(one, { died: card.died || date });
    // (Not the two of them on one day.)
    const lost = now && !partnerNow(one.row);
    if (isDead(one)) { if (partnerNow(one.row)?.own) nextDay(one, day); return; }
    const facts = factsOf(one), years = ageNow(facts, date), seed = seedFor(one), own = cardOf(one.row.name, one.row.born);
    if (years !== null) {
      if (!lost && !hasStopped(facts, date) && years >= Math.max(GROWN, endsAt(seed, rule.old) + yearsMore(now_(), `r:${one.row.id}`))) {
        change(one, { died: date }); tell(one.row, { status: "dead", died: date });
        if (farFrom(one) <= 3) say(date, "news", `${one.row.name} died today, ${years} years old.`);
      } else {
        if (!one.row.job && !own?.role && years >= rule.work) { change(one, { job: pickOf(seed, "job", JOBS) }); if (one.child && farFrom(one) === 1 && years - rule.work < 2) say(date, "day", `${one.row.name} has started work as ${aJob(one.row.job)}.`); }
        const alone = !partnerNow(one.row);
        if (alone && !own?.partner && years >= rule.from && rollOf(seed, `alone ${age}`) * 100 < rule.partner * findsSooner(now_(), `r:${one.row.id}`, date)) find(one, age, date, years);
        const with_ = !alone && partnerNow(one.row), theirs = with_ && ageNow({ ...cardOf(with_.name, with_.born), born: with_.born || cardOf(with_.name)?.born }, date);
        if (with_ && !one.row.due && years <= rule.until && (theirs === null || theirs <= rule.until) && rollOf(seed, `child ${age}`) * 100 < rule.child && hasChild(one, date)) birth(one, date);
      }
    }
    nextDay(one, day);
  };

  // --- What the story said since the last time, and then the days ----------------------------------------------------------------------------------------
  for (const one of [...people]) {
    if (!of(one.row.name)) continue;
    const card = cardOf(one.row.name, one.row.born), now = partnerNow(one.row);
    if (card?.status === "dead" && card.died && !one.row.died) change(one, { died: card.died });
    if (card && !isDead(one)) {
      const said = partnerSaid(world, card);
      if (said && !same(said, now?.name)) { if (now) together(one, { until: from }); change(one, { together: [...list(one.row.together), { name: said, carded: true }] }); }
      else if (said && !now.carded) together(one, { carded: true });
      else if (now && !card.partner) { if (now.carded) together(one, { until: from }); else { tell(one.row, { partner: now.name }); together(one, { carded: true }); } }
    }
    if (one.row.due) put(Math.max(start + 1, gameDateDayNumber(one.row.due)), { one, due: true });
    if (!one.child && !one.row.name && one.row.born) put(Math.max(start + 1, gameDateDayNumber(one.row.born) + NAME_BY), { one, name: true });
    else if (one.row.name) nextDay(one, start);
  }
  const place = (one) => people.indexOf(one);
  for (let day = start + 1; day <= end; day += 1) {
    const here = queue.get(day);
    if (!here) continue;
    queue.delete(day);
    for (const what of here.sort((a, b) => place(a.one) - place(b.one))) live(what, dayAt(day), day);
  }
  if (!lines.length && people.length === h.children.length + list(h.family).length && people.every((one) => one.row === one.was)) return world;
  const household = normalizeHousehold(trimmed({ ...h, children: people.filter((one) => one.child).map((one) => one.row), family: people.filter((one) => !one.child).map((one) => one.row), chronicle: [...h.chronicle, ...lines] }));
  return { ...world, household, ...(told.size ? { circle: { ...world.circle, people: list(world.circle?.people).map((card) => (told.has(card.id) ? { ...card, ...told.get(card.id) } : card)) } } : {}) };
};
// What somebody is to him, `far` steps after him: 1 his child, 2 a grandchild; "" from a great-great-grandchild on.
const saidKin = (far, sex) => (far === 2 ? (sex === "boy" ? "grandson" : "granddaughter") : far === 3 ? (sex === "boy" ? "great-grandson" : "great-granddaughter") : "");
