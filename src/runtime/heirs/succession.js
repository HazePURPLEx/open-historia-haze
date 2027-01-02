/*! Open Historia — somebody of his family goes on in his place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How do we create a CK3 SYSTEM really where your kids could carry on, etc" (HazePURPLEx, 2027-01-01). The player hands over, or has died, and is somebody
// of the family from then on. No AI is asked.
//
// WHO: anybody on the family tree of his blood who is alive and 18 or over by the day they were born, on every record of it. Nobody else, whatever is said.
//
// WHAT GOES ON with the heir is what he owned and led: his money, his cash and his secret names' money, homes and things, companies, regular money, space,
// science, projects and deals, his feuds, and the people of his circle. WHAT WAS HIS ALONE stays with him: his body, powers, secret names, studies, jobs,
// whom he was with, the records of his home, his chats and his plans. That is kept whole under world.succession.before, and nothing of it is told to the AI.
// Offices he held in a country stay his: they stand under his name there.
//
//   world.succession: { sex: "girl" | "boy" | "", before: [{ name, sex, born, stopped, died, until, how: "died" | "handed", was: "father" (what he is to the heir), to, kept: {…} }] }, the last one last
//
// Every relative's card says afterwards what they are to the HEIR, and everybody of the family without a card is among household.family: that is what keeps
// them family wherever it is asked (sceneGate.js). Pure.
import { ageOn, childByCard } from "../ages.js";
import { kinOf, normalizeCircle } from "../circle.js";
import { fortuneOf, normalizeCharacter, withFortune } from "../character.js";
import { rollOf } from "../expectingRecords.js";
import { YOU, familyOf, lineTo, parentsIn, partnersIn } from "../family/tree.js";
import { addGameDays, isGameDate } from "../gameDates.js";
import { foldName, normalizeHousehold, withHouseholdStats } from "../household.js";
import { hasNatures, keptRowOf, natureOf, withNatures } from "../nature/index.js";
import { himOn } from "../space/age/him.js";
import { stoppedOf } from "../space/age/stopped.js";
import { kinBetween } from "./kin.js";

const GROWN = 18, WHOLE_DAY = /-\d\d-\d\d$/;
const list = (value) => (Array.isArray(value) ? value : []);
const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);
const given = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => (Array.isArray(value) ? value.length : value)));
const ROMANCE = new Set(["talking", "dating", "girlfriend", "wife", "ex"]);

const grownUp = (one, date) => {
  const days = [one.record?.born, one.card?.born, one.born].filter(Boolean);
  return days.some((day) => WHOLE_DAY.test(day)) && days.every((day) => (ageOn(day, date) ?? 0) >= GROWN + (WHOLE_DAY.test(day) ? 0 : 1)) && !childByCard(one.card);
};
/** Everybody of his blood who is alive, those who can go on first: [{ key, name, age, kin, ready, near }]. `ready` false: not 18 yet, or nobody knows when they were born. */
export const heirsFor = (world, date, player) => {
  const tree = familyOf(world, date, player);
  return [...tree.people.values()].filter((one) => one.key !== YOU && one.name && !one.dead && !one.coming && !one.kin && !same(one.name, player)).map((one) => {
    const tie = kinBetween(tree, YOU, one.key); if (!tie?.blood) return null;
    const line = lineTo(tree, one.key), after = Boolean(line);
    return { key: one.key, name: one.name, born: one.born, age: one.age ?? ageOn(one.born, date), kin: `Your ${tie.word}`, ready: grownUp(one, date), near: after ? line.length : parentsIn(tree, one.key).some((parent) => parentsIn(tree, YOU).includes(parent)) ? 20 : 30 };
  }).filter(Boolean).sort((a, b) => Number(b.ready) - Number(a.ready) || a.near - b.near || String(a.born || "~").localeCompare(String(b.born || "~")) || a.name.localeCompare(b.name));
};
/** Why nobody can go on in his place just now, or "". */
export const cantHandOver = (world, date) => (stoppedOf(world) ? "The Earth is stopped. Let it go on first." : himOn(world, date) ? "You are in space. Come back to Earth first." : "");

// --- The records of the family, as they stand around the heir ----------------------------------------------------------------------------------------
const lived = (row, one) => given({ stopped: row.stopped, adopted: row.adopted, died: row.died || one.died, job: row.job, due: row.due, together: row.together });
const homeOf = (world, tree, heir, { player, date }) => {
  const was = normalizeHousehold(world.household), { sex } = tree.people.get(heir), children = [], family = [];
  for (const one of tree.people.values()) {
    const { record: row } = one; if (!row || one.key === heir) continue;
    const over = parentsIn(tree, one.key).map((key) => tree.people.get(key)), sexOf = row.sex || row.life?.sex || one.sex;
    const base = given({ id: row.id, born: row.born, notes: row.notes, ...lived(row, one) });
    if (over.some((parent) => parent.key === heir)) {
      const other = over.find((parent) => parent.key !== heir)?.name || "", mine = tree.people.get(heir).name;
      children.push({ ...base, name: one.name, ...(sex === "girl" ? { mother: mine, father: other } : { mother: other }), ...(sexOf ? { life: { ...row.life, sex: sexOf } } : {}) });
    } else {
      const names = over.length ? over.map((parent) => parent.name || player).filter(Boolean) : list(row.parents);
      if (names.length) family.push({ ...base, name: one.name, sex: sexOf, parents: names });
    }
  }
  // (A child of his that is on the way is born on its day, of him and its mother.)
  for (const row of was.pregnancies) { const born = row.due || (isGameDate(row.conceived) ? addGameDays(row.conceived, was.settings.pregnancyDays || 280) : ""); if (born > date) family.push({ id: `kin-${row.id}`, name: "", born, sex: row.life?.sex || (rollOf(`${row.id}|${row.conceived}`, "sex") < 0.5 ? "girl" : "boy"), parents: [player, row.mother] }); }
  const now = partnersIn(tree, heir).find((two) => two.how === "together"), partner = now && tree.people.get(now.with);
  // (Only one of 18 or over by the day they were born: anybody else is left as they are on their card.)
  const girlfriends = partner?.name && grownUp(partner, date) ? [{ name: partner.name, since: now.since }] : [];
  return { household: normalizeHousehold({ settings: was.settings, bedroom: was.bedroom, children, family, girlfriends }), partner: girlfriends.length ? partner : null };
};

// Only the part of a field that says what somebody was to him goes ("His younger sister, a nurse" is "a nurse").
const withoutKin = (words) => { if (!kinOf({ title: words })) return words || ""; const rest = String(words).split(/[;,.:()]|\s[–—-]\s/).slice(1).join(",").trim(); return rest; };
const circleOf = (world, tree, heir, { player, date, how, partner }) => {
  const sheet = world.character || {}, old = tree.people.get(YOU), people = [], mine = new Set([heir]), nameAt = (key) => tree.people.get(key)?.name || "";
  const over = (key) => parentsIn(tree, key).map(nameAt).filter(Boolean).join(", ");
  const kinCard = (one, tie, card) => ({ ...card, name: one.name, group: "friend", stage: "family", stages: [{ stage: "family", date: "" }], title: withoutKin(card.title), role: withoutKin(card.role), relationship: `His ${tie.word}`,
    // (What they felt for him, did with him and what was noted of it was between the two of them.)
    ...(one.sex ? { drawn: one.sex === "girl" ? "her" : "him" } : {}), feels: "", notes: "", deal: "", orders: "", met: "", since: "", lastSeen: "", deeds: [], hush: false, parents: over(one.key) || card.parents || "", ...(one.born ? { born: one.born } : {}) });
  const wife = partnersIn(tree, YOU).find((two) => two.how === "together" && two.wed) || partnersIn(tree, YOU).find((two) => two.how === "together");
  const tie = kinBetween(tree, heir, YOU);
  people.push(kinCard({ key: YOU, name: player, born: sheet.born, sex: old.sex }, tie, { id: "", status: how === "died" ? "dead" : "active", ...(how === "died" ? { died: date } : {}), ...(sheet.stopped ? { stopped: sheet.stopped } : {}), grown: "adult", standing: "close", partner: how === "died" || !wife ? "" : nameAt(wife.with) }));
  mine.add(YOU);
  // (Parents and grandparents always have a card: what they are to the heir stands nowhere else.)
  for (const one of tree.people.values()) {
    if (mine.has(one.key) || one.card || one.record || one.coming || !one.name || one.key === partner?.key) continue;
    const near = kinBetween(tree, heir, one.key); if (!near || (near.blood && !/mother|father|parent/.test(near.word))) continue;
    people.push(kinCard(one, near, { id: "", status: one.dead ? "dead" : "active", died: one.died, grown: "adult" })); mine.add(one.key);
  }
  const others = new Set(tree.also);
  for (const card of normalizeCircle(world.circle).people) {
    const one = [...tree.people.values()].find((each) => each.card?.id === card.id && !mine.has(each.key));
    if ((tree.people.get(heir).card?.id || "") === card.id || people.some((each) => same(each.name, card.name))) continue;
    if (partner && one?.key === partner.key) { people.push({ ...card, group: "people", stage: "girlfriend", stages: [{ stage: "girlfriend", date: "" }], title: withoutKin(card.title), role: withoutKin(card.role), relationship: "", feels: "", notes: "", met: "", lastSeen: "", deeds: [], partner: "", hush: false }); continue; }
    const near = one && kinBetween(tree, heir, one.key);
    if (near) people.push(kinCard(one, near, card));
    // (Of his family, and the tree can't say how: an aunt, a cousin. They stay family.)
    else if ((one && others.has(one.key)) || kinOf(card) || card.stage === "family") people.push(kinCard({ key: one?.key || "", name: card.name, born: card.born }, { word: "relative" }, card));
    else {
      const romance = ROMANCE.has(card.stage);
      people.push({ ...card, met: "", since: "", lastSeen: "", hush: false, ...(romance || (card.group === "people" && card.stage === "met") ? { stage: "known", stages: [{ stage: "known", date: "" }] } : {}), ...(romance ? { relationship: "", feels: "", notes: "", deeds: [], ...(wife && one && wife.with === one.key && how !== "died" ? { partner: player } : {}) } : {}) });
    }
  }
  if (partner && !partner.card) people.push({ id: "", name: partner.name, group: "people", stage: "girlfriend", stages: [{ stage: "girlfriend", date: "" }], status: "active", born: partner.born, grown: "adult", role: partner.does || "", drawn: { girl: "her", boy: "him" }[partner.sex] || "" });
  // (Each needs an id of its own; those there before keep theirs, as what is kept elsewhere of somebody goes by it.)
  const taken = new Set(people.map((one) => one.id).filter(Boolean)); let next = 1;
  const named = people.map((one) => { if (one.id) return one; while (taken.has(`person-${next}`)) next += 1; taken.add(`person-${next}`); return { ...one, id: `person-${next}` }; });
  return { circle: normalizeCircle({ people: named }), oldCard: named[0].id };
};

// --- What is his sheet, and what goes on ---------------------------------------------------------------------------------------------------------------
const OWNED = ["businesses", "possessions", "builds", "suits", "suitOn", "ais", "aisMade", "lawyer", "rivals", "turf", "gifts", "movements", "places", "regular", "ledger", "taxable", "settings"];
const sheetOf = (world, one, { player, date, looks }) => {
  const c = normalizeCharacter(world.character), masks = new Set(c.identities.map((id) => foldName(id.name))), free = (row) => (row.heldBy && masks.has(foldName(row.heldBy)) ? { ...row, heldBy: "" } : row);
  const owned = Object.fromEntries(Object.entries({ ...world.character, ...c }).filter(([key]) => !["body", "looks", "appearance", "born", "stopped", "powers", "identities", "wearing", "studies", "jobs", "health", "outfits", "cash"].includes(key) || OWNED.includes(key)));
  // (On a company's board the heir is there once, in the better of the two places.)
  const board = (row) => (list(row.directors).length ? { ...row, directors: row.directors.some((d) => d.name === "him" || same(d.name, player)) ? row.directors.filter((d) => !same(d.name, one.name)) : row.directors.map((d) => (same(d.name, one.name) ? { ...d, name: "him" } : d)) } : row);
  const job = one.record?.job || "", cash = c.cash + c.identities.reduce((sum, id) => sum + (id.cash || 0), 0);
  return { character: normalizeCharacter({ ...owned, possessions: c.possessions.map(free), businesses: c.businesses.map(free).map(board), born: one.born, ...(one.record?.stopped || one.card?.stopped ? { stopped: one.record?.stopped || one.card.stopped } : {}), ...(looks ? { looks } : {}),
    jobs: job ? [{ id: "", name: job[0].toUpperCase() + job.slice(1), role: job, pay: 0, started: "", status: "working" }] : [], powers: [], identities: [], wearing: "", studies: [], health: {}, body: "", cash, outfits: undefined }), masked: c.identities.reduce((sum, id) => sum + (Number(id.fortune) || 0), 0) };
};
// His own bars begin where the scenario has them begin; his money is the one that goes on.
const personFor = (world, fortuneStat) => {
  const { person } = world; if (!person) return {};
  const began = person.yours?.began || {}, values = Object.fromEntries(list(person.stats).map((stat) => [stat.key, stat.key === fortuneStat ? person.values?.[stat.key] : began[stat.key] ?? (Number.isFinite(person.drift?.[stat.key]?.toward) ? person.drift[stat.key].toward : stat.minimum ?? 0)]).filter(([, value]) => Number.isFinite(value)));
  const { driftFrom: _from, driftFraction: _part, owed: _owed, ...rest } = person;
  return { person: { ...rest, moves: [], values, ...(person.yours ? { yours: { began } } : {}) } };
};
// Everywhere else his name stands whole and alone, it stands for whoever is played. Left as they were: what has happened, and what is his own or a country's.
const KEEP = new Set(["recordChanges", "nativeEvents", "advisorOrders", "promptSnapshot", "promptReference", "simulationHistory", "consolidatedHistory", "historyDocument", "canonFacts", "gmAudit", "gmChanges", "politicalActors", "politicalSimulation", "household", "circle", "character", "person", "nature", "phone", "rostra", "schedule", "socialFeed", "whatChanged", "succession", "storylines", "startForm", "reports", "playerGoals", "privatePast"]);
const renamed = (value, from, to) => (typeof value === "string" ? (value === from ? to : value) : Array.isArray(value) ? value.map((one) => renamed(one, from, to)) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, one]) => [key === from ? to : key, renamed(one, from, to)])) : value);

/**
 * The game with somebody of his family going on in his place: { world, game, actions, chats, colors }, or it throws and says why.
 * `how`: "handed" (he lives on, as one of the heir's family) or "died" (on that day).
 */
export const carriedOn = ({ world, game, actions = [], chats = [], colors = {} }, { heir = "", how = "handed" } = {}) => {
  const player = String(game?.country || ""), date = game?.gameDate, problem = cantHandOver(world, date);
  if (problem) throw new Error(problem);
  const before = withNatures(world, { player }), tree = familyOf(before, date, player); tree.people.get(YOU).sex ||= "boy";
  const one = tree.people.get(heir), who = heirsFor(before, date, player).find((each) => each.key === heir);
  if (!who) throw new Error("Only somebody of your own family who is alive can go on for you.");
  if (!who.ready) throw new Error(`${who.name} can go on for you from the age of 18, and the game has to know the day they were born.`);
  if (Object.keys(before.groups || {}).some((name) => same(name, who.name)) || Object.keys(before.polityOverrides || {}).some((name) => same(name, who.name))) throw new Error(`Somebody or something else in this game is called ${who.name} already.`);

  const diedOn = before.succession?.died || date, was_ = kinBetween(tree, heir, YOU)?.word || "";
  const { household, partner } = homeOf(before, tree, heir, { player, date }), { circle, oldCard } = circleOf(before, tree, heir, { player, date: diedOn, how, partner });
  const looks = natureOf(before, heir, date)?.genes.looks?.n || 0, { character, masked } = sheetOf(before, one, { player, date, looks }), sex = { girl: "girl", boy: "boy" }[one.sex] || "";
  const { fortuneStat } = character.settings, schedule = before.schedule || {}, was = before.succession;
  const kept = { character: Object.fromEntries(["body", "looks", "appearance", "powers", "identities", "studies", "jobs", "health"].map((key) => [key, before.character?.[key]]).filter(([, value]) => value !== undefined)), household: before.household, circle: before.circle, person: before.person?.values, phone: before.phone, rostra: before.rostra, schedule: before.schedule, chats };
  let next = {
    ...Object.fromEntries(Object.entries(before).map(([key, value]) => [key, KEEP.has(key) ? value : renamed(value, player, who.name)])),
    household, circle, character, ...personFor(before, fortuneStat),
    ...(before.phone ? { phone: { threads: [], settings: before.phone.settings, seen: {}, wallpaper: "", brought: {} } } : {}), ...(before.rostra ? { rostra: { follows: [], threads: [] } } : {}),
    ...(before.schedule ? { schedule: { settings: schedule.settings } } : {}),
    succession: { sex, before: [...list(was?.before), { name: player, sex: tree.people.get(YOU).sex, born: before.character?.born || "", ...(before.character?.stopped ? { stopped: before.character.stopped } : {}), ...(how === "died" ? { died: diedOn } : {}), ...(was_ ? { was: was_ } : {}), until: date, how: how === "died" ? "died" : "handed", to: who.name, kept }] },
  };
  // (What was written of him as the game began is not said of the heir.)
  if (next.groups?.[who.name]) next.groups = { ...next.groups, [who.name]: { ...next.groups[who.name], description: "" } };
  if (next.polityOverrides?.[who.name]) next.polityOverrides = { ...next.polityOverrides, [who.name]: { ...next.polityOverrides[who.name], note: "" } };
  if (hasNatures(before)) {
    const old = keptRowOf(before, YOU), new_ = keptRowOf(before, heir), { you: _you, [heir]: _heir, ...rest } = before.nature.people || {};
    next.nature = { ...before.nature, you: who.name, people: { ...rest, ...(new_ ? { you: new_ } : {}), ...(old ? { [`c:${oldCard}`]: old } : {}) } };
  }
  // (What he had under his secret names is his money again.)
  if (masked > 0 && Number.isFinite(fortuneOf(next, who.name))) next = withFortune(next, who.name, masked, fortuneStat).world;
  next = withHouseholdStats(next, who.name);
  return { world: next, game: { ...game, country: who.name }, actions: actions.map((row) => (row?.ownerCode === player ? { ...row, ownerCode: who.name } : row)), chats: [], colors: renamed(colors, player, who.name), name: who.name };
};
