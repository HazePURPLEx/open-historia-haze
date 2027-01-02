/*! Open Historia — everybody in his life, on one list © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we also need one for "random" people we haven't met, people we know etc" (HazePURPLEx, 2026-12-23 21:36; docs/integration/one-look/plan.md).
// Everybody the records know stands in one of three places: his circle (close to him, in power, at work or against him), the people he
// knows, and those he hasn't met. Which, is read from what their card and the household already keep of them, a stage, a standing, whether
// they work for him, and never from the words written about them. Nothing is stored, and nobody is made up. Pure.
import { affairsOf } from "../../../runtime/affairs.js";
import { ageNow, atLeast } from "../../../runtime/ages.js";
import { atWork, doesOf, findPerson, neverMet, normalizeCircle, saysStage, stageSince, worksForHim } from "../../../runtime/circle.js";
import { shortDay } from "../shortDay.js";
import { togetherDays } from "../../../runtime/people.js";
import { canRateLooks, cultsOf, foldName, normalizeHousehold } from "../../../runtime/household.js";
import { COUNTRIES_WITH_A_CAST, castOf } from "../../../runtime/inPower/index.js";
import { seenColour } from "../../../runtime/partyColour.js";
import { plansWith } from "../../../runtime/phoneReplies.js";
import { memoriesIn } from "../../../runtime/phoneLife.js";
import { lifeOf } from "../../../runtime/personalLife.js";
import { whenInDay } from "../../../runtime/schedule.js";
import { thereWithHim } from "../../../runtime/space/age/together.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
// (As the household and his cards know a name: "Zoë Brandt" and "Zoe Brandt" are one person.)
export const fold = foldName;

export const TABS = Object.freeze([["circle", "Your circle"], ["know", "People you know"], ["new", "Haven't met"], ["space", "In space"], ["home", "Home and family"], ["plans", "Plans"], ["followers", "Your followers"], ["memories", "Memories"], ["log", "Lust"], ["bedroom", "The bedroom"], ["scenes", "Make a scene"], ["settings", "Settings"]]);
export const GROUPS = Object.freeze([["close", "Close to you"], ["power", "In power"], ["work", "At work, and against you"]]);
const SEEING = new Set(["dating", "girlfriend", "wife"]);

// The colour at the edge of a card: what they are to him. (Somebody in power has their party's.)
const TONE = Object.freeze({ love: "#c65b6d", friend: "#4c8fbd", family: "#8a8f96", power: "#6f9e58", work: "#b98b45", secret: "#4f9a93", against: "#a85a3c", talking: "#c98f4a", known: "#6f8fae", past: "#7d8790", gift: "#d6a54b" });
const toneOf = (one) => {
  const { card, group, office } = one;
  if (one.gone) return TONE.past;
  if (card?.standing === "hostile" || one.stage === "enemy") return TONE.against;
  if (group === "power" || (one.place === "new" && office)) return office?.colour || TONE.power;
  if (one.stage === "family") return TONE.family;
  if (one.lover || SEEING.has(one.stage) || (!card && group === "close")) return TONE.love;
  if (one.stage === "friend") return TONE.friend;
  if (card?.group === "secret") return TONE.secret;
  if (card && worksForHim(card)) return TONE.work;
  if (one.stage === "talking") return TONE.talking;
  if (one.stage === "ex") return TONE.past;
  if (one.place === "new") return card?.talent ? TONE.gift : TONE.known;
  return card?.standing === "warm" || card?.standing === "close" ? TONE.friend : TONE.known;
};

const AWAY_SAID = Object.freeze({ wounded: "Wounded", missing: "Missing", captured: "Captured", exposed: "Exposed", retired: "Retired" });
// What they are to him, in a word or two. (`relationship` is his own words for it, where he or the story gave any.)
const STAGE_SAID = Object.freeze({ met: "You've met", known: "You know them", talking: "You're talking", dating: "You're dating", girlfriend: "Girlfriend", wife: "Wife", ex: "Ex", friend: "Friend", family: "Family" });
// `lover`: an affair of theirs is going on (runtime/affairs.js), whatever else their card says.
export const tieOf = (card, { lover = false } = {}) => {
  if (!card) return "";
  if (card.status === "dead") return "Passed away";
  const stage = card.stage === "girlfriend" && card.hush ? "Secret girlfriend" : STAGE_SAID[card.stage] || "";
  const own = card.relationship && !saysStage(card) ? card.relationship.replace(/^His\b/, "Your") : "";
  const works = card.group === "secret" ? "Secret agent" : worksForHim(card) ? "Works for you" : "";
  const against = card.standing === "hostile" ? "Against you" : "";
  const away = AWAY_SAID[card.status] || (card.quiet && atWork(card) ? "No word" : "");
  const said = [lover && !SEEING.has(card.stage) ? "Lover" : "", own || (stage && !((works || lover) && ["met", "known"].includes(card.stage)) ? stage : ""), works, against, away].filter(Boolean);
  return (said.length ? said : ["You haven't met"]).join(" · ");
};

// What stands where it is not yet said what somebody is to him ("Not met yet" stood on JAX, who works for him: 2026-12-27).
export const unstaged = (card) => (card?.group === "secret" ? "Your secret agent" : card && worksForHim(card) ? "Works for you" : "Not met yet");

// Who holds an office, by their name: { country, id, role, party, colour }. The people the game writes of (inPower/), and whoever a
// country's own record says heads it.
export const officesOf = (world, date = "") => {
  const offices = new Map(), actors = world?.politicalActors?.byPolity || {};
  for (const country of COUNTRIES_WITH_A_CAST) {
    const parties = list(actors[country]?.parties);
    for (const one of castOf(country, date)) {
      const party = parties.find((each) => [each?.name, each?.shortName].some((name) => fold(name) && fold(name) === fold(one.party)));
      offices.set(fold(one.name), { country, id: one.id, role: one.role, party: party?.name || one.party, colour: seenColour(party?.color) });
    }
  }
  // (A group of his own is no country, nor is somebody the world keeps only to be written to, "JAX", led by JAX: no office is held there.)
  for (const [country, actor] of Object.entries(actors)) {
    if (Object.hasOwn(world?.groups || {}, country)) continue;
    const government = actor?.government || {};
    for (const [holder, role] of [[actor?.leader, "Leader"], [government.headOfGovernment, "Head of government"], [government.headOfState, "Head of state"]]) {
      const name = clean(typeof holder === "string" ? holder : holder?.name);
      if (name && fold(name) !== fold(country) && !offices.has(fold(name))) offices.set(fold(name), { country, id: "", role: clean(holder?.title) || role, party: "", colour: "" });
    }
  }
  return offices;
};

// Which of the three lists somebody is on, and where on it.
const placeOf = (card, office, lover = false) => {
  if (card.status === "dead") return ["know", "gone"];
  if (card.standing === "hostile") return ["circle", "work"];
  if (lover || SEEING.has(card.stage) || card.stage === "family") return ["circle", "close"];
  if (!card.stage && !worksForHim(card)) return ["new", card.talent ? "gift" : "near"];
  if (office) return ["circle", "power"];
  if (card.standing === "close" || (card.stage === "friend" && !["neutral", "cold"].includes(card.standing))) return ["circle", "close"];
  if (worksForHim(card)) return ["circle", "work"];
  return ["know", ""];
};
// Whoever he saw or heard from last, first.
const byLatest = (a, b) => String(b.seen || "").localeCompare(String(a.seen || "")) || a.name.localeCompare(b.name);

// An enemy on his Blood Roll (warlordsLedgerRecords.js), while it isn't over between them.
const ENEMY = Object.freeze({ crossed: "Crossed you", warned: "You've warned them", "at war": "At war with you" });
// How good-looking they are, out of 10, as his records rate a grown-up of any kind (household.js): 0 for nobody rated. "its important to keep
// appreance and attraciivness indicator please" (HazePURPLEx, 2026-12-24 00:42).
const ratingOf = (household, name, age) => { const rating = Number(household.profiles.find((one) => fold(one.name) === fold(name))?.attraction) || 0; return rating && canRateLooks(household, name, age ?? NaN) ? rating : 0; };
// Everybody: [{ name, card, record, stage, place, group, gone, job, tie, age, colour, wants, seen, office }]. `card` is null for one the
// household alone keeps (a card he took off, or past the most a circle holds); `record` is then hers there.
export const everybody = (world, date = "") => {
  const people = normalizeCircle(world?.circle).people, h = normalizeHousehold(world?.household), offices = officesOf(world, date);
  const lovers = new Set(affairsOf(h).filter(({ lover }) => lover.status !== "ended").map(({ lover }) => fold(lover.name)));
  const together = togetherDays(world);
  const rows = people.map((card) => {
    const lover = lovers.has(fold(card.name)), office = offices.get(fold(card.name)) || null, [place, group] = placeOf(card, office, lover);
    const one = { name: card.name, card, stage: card.stage, place, group, gone: card.status === "dead", job: doesOf(card), lover, tie: tieOf(card, { lover }), age: ageNow(card, date), wants: card.status === "dead" ? "" : clean(card.wants), owes: card.status === "dead" ? "" : clean(card.owes), seen: [card.lastSeen, together.get(foldName(card.name)) || ""].sort().at(-1), office, rating: card.status === "dead" ? 0 : ratingOf(h, card.name, atLeast(card, date)) };
    return { ...one, colour: toneOf(one) };
  });
  const has = new Set(rows.map((one) => fold(one.name))), born = new Set([...h.children, ...(h.family || [])].map((child) => fold(child.name)));
  const add = (record, group, tie, stage = "") => {
    if (!clean(record?.name) || has.has(fold(record.name)) || born.has(fold(record.name))) return;
    has.add(fold(record.name));
    const one = { name: clean(record.name), card: null, record, stage, place: group ? "circle" : "know", group, gone: false, job: clean(record.job || h.profiles.find((profile) => fold(profile.name) === fold(record.name))?.job), tie, age: null, wants: "", owes: "", seen: clean(record.lastSpoke || record.lastNight || record.since), office: null };
    rows.push({ ...one, colour: toneOf(one) });
  };
  for (const record of h.brides) add(record, "close", "Wife", "wife");
  for (const record of h.girlfriends) add(record, "close", record.secret ? "Secret girlfriend" : "Girlfriend", "girlfriend");
  for (const record of h.lovers) add(record, "close", "Lover");
  for (const record of list(world?.character?.rivals)) if (ENEMY[record?.status || "crossed"]) add({ name: record?.name, job: record?.who }, "work", ENEMY[record?.status || "crossed"], "enemy");
  for (const record of h.contacts) add(record, "", record.status || "In touch");
  for (const record of [...h.log.rows, ...h.profiles, ...h.pregnancies.map((one) => ({ name: one.mother })), ...h.cults.flatMap((cult) => cult.members)]) add(record, "", "On your records");
  return rows.sort(byLatest);
};

// What a list can be narrowed to, each offered only while somebody is in it. (His black card's holders too: household.js.)
const NARROW = [
  ["works", "Works for you", (one) => Boolean(one.card) && !one.gone && worksForHim(one.card) && one.card.group !== "secret"],
  ["secret", "Secret agents", (one) => one.card?.group === "secret"],
  ["talking", "Talking to", (one) => one.stage === "talking"], ["dating", "Dating", (one) => one.stage === "dating"], ["girlfriend", "Girlfriends", (one) => one.stage === "girlfriend"],
  ["wife", "Wives", (one) => one.stage === "wife"], ["ex", "Exes", (one) => one.stage === "ex"], ["friends", "Friends and family", (one) => one.stage === "friend" || one.stage === "family"],
  ["black", "Have your black card", (one, held) => held.has(fold(one.name))],
];
export const narrowings = (rows, household) => {
  const held = new Set(normalizeHousehold(household).contacts.filter((contact) => contact.card).map((contact) => fold(contact.name)));
  return NARROW.map(([key, label, test]) => ({ key, label, people: rows.filter((one) => test(one, held)) })).filter(({ people }) => people.length);
};

// "Wants a second oven": a want begins as it does in the middle of a line, but for a name or a word all in capitals.
const LITTLE = new Set(["A", "An", "The", "To", "One", "Two", "Three", "More", "Some", "Enough", "Her", "His", "Their", "Somebody", "Someone", "Something", "Not", "No"]);
export const midLine = (said) => { const text = clean(said), word = text.split(" ")[0]; return LITTLE.has(word) ? text[0].toLowerCase() + text.slice(1) : text; };

// --- A person's page --------------------------------------------------------------------------------

// What happened with them, newest first: what the phone's Memories tells (how they met, what they have been to each other, what they did,
// gifts, plans, the chronicle) and the afternoons kept in the household, which it leaves out. [{ date, text }].
// (`rowsOf`: memoriesIn(world), where several are asked about, so that the world is read once.)
export const pastWith = (world, one, rowsOf = null) => {
  const h = normalizeHousehold(world?.household), key = ` ${foldName(one.name)} `;
  const told = one.card ? (rowsOf || memoriesIn(world))(one.name) : h.chronicle.filter((entry) => ` ${foldName(entry.text)} `.includes(key)).map(({ date, text }) => ({ date, text }));
  const kept = one.card ? lifeOf(h, one.card).memories : [];
  return [...told, ...kept.filter((entry) => !told.some((row) => row.text === entry.text)).map(({ date, text }) => ({ date: clean(date), text: clean(text) }))]
    .map((row, index) => ({ ...row, index })).sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.index - a.index).map(({ date, text }) => ({ date, text }));
};

// What they lead to: [{ label, text, to }], `to` a link (window/Link.jsx). Only from what is kept as such: an office, a plan, a name.
export const leadsTo = (world, one, { date = "", at = null } = {}) => {
  const rows = [], h = normalizeHousehold(world?.household), { card, office } = one;
  const put = (label, text, to = null, rest = "") => { if (clean(text)) rows.push({ label, text: clean(text), to, rest }); };
  // (Up there with him, and not where the map of the Earth would have them.)
  const there = date ? thereWithHim(world, date, one.name) : "";
  if (there) put("Is in", `${there}, with you`);
  else if (at) put("Is in", at.where || at.name, { kind: "place", name: at.where, lng: at.lng, lat: at.lat });
  if (office) {
    put("In power in", office.country, { kind: "office", id: office.id, name: one.name, country: office.country }, office.role);
    put("Party", office.party, { kind: "office", id: office.id, name: one.name, country: office.country });
  }
  // (`partner` is a name and how it stands: "Hugo Carrington, on-off boyfriend".)
  const [partner, ...how] = clean(card?.partner).split(","), theirs = partner && findPerson(world?.circle, partner, { loose: false });
  if (partner) put("With", theirs?.name || partner, theirs ? { kind: "person", id: theirs.id, name: theirs.name } : null, how.join(",").trim());
  // Whom else it says that of: a card whose partner is this one.
  for (const other of normalizeCircle(world?.circle).people) if (fold(clean(other.partner).split(",")[0]) === fold(one.name) && fold(other.name) !== fold(partner)) put("With", other.name, { kind: "person", id: other.id, name: other.name });
  for (const business of list(world?.character?.businesses)) for (const director of list(business.directors)) if (fold(director?.name) === fold(one.name)) put("Works at", business.name, { kind: "company", id: business.id, name: business.name }, clean(director.role).toUpperCase());
  for (const deal of list(world?.deals?.deals)) if (fold(deal?.with) === fold(one.name)) put("A deal with you", deal.about || deal.venture || "Your deals", { kind: "deal", id: deal.id });
  for (const { cult } of cultsOf(h, one.name)) put("Follows", cult.name, { kind: "cult", id: cult.id });
  const mirror = list(h.mirrors).find((each) => fold(each.name) === fold(one.name));
  if (mirror?.form) put("Her own page", "The Mirrors", { kind: "mirror", id: mirror.form });
  for (const plan of plansWith(world?.schedule, one.name, date).slice(0, 3)) put("Seeing them", plan.what, { kind: "plan", id: plan.id }, [shortDay(plan.date) || plan.date, whenInDay(plan)].filter(Boolean).join(", "));
  const enemy = list(world?.character?.rivals).find((each) => fold(each?.name) === fold(one.name) && ENEMY[each.status || "crossed"]);
  if (enemy) put("On your Blood Roll", ENEMY[enemy.status || "crossed"], { kind: "enemy", id: enemy.id, name: enemy.name }, clean(enemy.wronged));
  const children = h.children.filter((child) => fold(child.mother) === fold(one.name));
  if (children.length) put("Children with you", children.map((child) => child.name || "Not yet named").join(", "), { kind: "family" });
  return rows;
};

// Since when they are what they are to him, and from whom it is kept.
export const togetherSince = (one, record) => clean(record?.since) || (one.card ? stageSince(one.card) : "");
export const onlyTexted = (one) => Boolean(one.card?.stage) && neverMet(one.card) && !one.gone;
