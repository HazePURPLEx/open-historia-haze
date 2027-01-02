/*! Open Historia — the player's character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In a game where the player is one person (a player, 2026-12-07: "allow his wealth to be tracked: his businesses,
// his clothes, his cars, his powers or health, his body type"), the game keeps what that person has and is
// (world.character): the businesses he owns, his possessions by category and where they are, his body as the player
// wrote it, his powers, and his health with the injuries he is carrying.
//
// The game does the sums, never a model: each time skip pays every business's income for the period, at his stake,
// into his Fortune stat (incomeFor), an item or business bought with a price takes it out, and one sold with a price
// puts it back. The Advisor is shown the whole sheet and changes it with [CHARACTER] lines (readCharacterLines); a time
// skip is shown what the world could know (secret items left out) and writes the same lines as characterUpdates. An
// injury heals when a skip passes its date. Pure, and runs in bare node.

import { keptOf, mostOf, noneTooMany, ruleHolds, ruleNumber } from "./rules/numbers.js";
import { cardsRead } from "./lifeCards/kept.js";
import { daysRun, debtRows, debtsPaid, IN_CASH, monthRows, monthsOf, monthSums, nextPayday, owedIn, PAID_IN, PAID_OUT, paydayIn, TAXED, withDays, withDebt } from "./payday.js";
import { ageNow, hasStopped } from "./ages.js";
import { appearanceText, applyLookLine, normalizeAppearance } from "./appearance.js";
import { keepLive } from "./keepLive.js";
import { normalizeIdentityWomen } from "./identityWomen.js";
import { withNamesFollowed } from "./companyNames.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { scheduleOf } from "./paySchedule.js";
import { countSaid, parseAmount, scoreSaid, sumEvery, sumPer, timesAYear, yearlySum } from "./amounts.js";
import { normalizeRival, normalizeTurf } from "./warlordsLedgerRecords.js";
import { normalizeGift, normalizeMovement } from "./paragonsLedgerRecords.js";
import { addGameDays, addGameMonths, compareGameDates, daysSaid, diffGameDays, formatGameDateReadable, isGameDate, normalizeGameDate } from "./gameDates.js";
import { parseLooseDate } from "./household.js";
import { dayAfter, saidMonth, saidWhen } from "./saidDay.js";
import { personStatRow, personStatValue, withPersonStat } from "./person.js";
import { taxOfCountry } from "./countryLife.js";
import { powerEffectsOf } from "./powerEffects.js";
import { techAtWork } from "./techAtWork.js";
import { interestBy } from "./moneyDoors.js";
import { atWorkshop, statsAtWork } from "./yourStats.js";
import { withScheduleHome } from "./schedule.js";
import { asDone, beginBuild, buildTitle, buildsText, countOf, isDone, itemOfBuild, keepBuilds, normalizeBuild, sizeOf as buildSizeOf } from "./workshopRecords.js";
import { WORKER_OPS, WORKERS_GRAMMAR, WORKERS_SKIP_RULE, applyWorkerOp, canBuild, isWorker, withWorkerItem, workersOf, workersText } from "./workers.js";
import { suitsOf, suitsText, suitWorn } from "./suits.js";
import { settleAppointments, payrollAgent, payrollReport } from "./advisorEmployment.js";
import { followersPay } from "./religions/says.js";
import { seatPayFor } from "./seatPay.js";
import { aisMadeOf, aisOf, aisText, mindsSettled } from "./ais.js";
import { belongingFields, normalizeOutfits, outfitNamed, outfitsLine, needsSlot, seenHeld, seenOn, settledThings, slotOf, staysWhenUsed, withItemInside, withItemState, withSlot, withOutfitOn, withOutfitSaved } from "./belongings.js";
import { offeredTo } from "./mayOffer.js";
import { amountLeft, takesOf, takingFields, usedUp, withTaken } from "./taking.js";
import { armFields } from "./carriedArms.js";
import { mapLook } from "./mapLook.js";
import { homeFits, homeKindSaid, HOME_KINDS, NEEDS_HOME } from "./homeRise.js";
import { grownValue, isProperty, monthlyPayment, owedAfter, residentsOf } from "./property.js";
import { companyVentures, companyWorth, hisOwnBusinesses, directorEffect, directorJob, helpsOf, ratingOf } from "./ventures.js";
import { keepFor, keepPart } from "./units.js";
import { centresWorth } from "./net/kept.js";
import { ENGINE_FIELDS, engineOf, engineRunOf, isEngineRun } from "./engineRun.js";
import { settledRows } from "./settledRows.js";
import { POWER_SPACE } from "./powerSpace.js";

export const CHARACTER_MOST = Object.freeze({ get businesses() { return keptOf("m-businesses"); }, get possessions() { return keptOf("m-possessions"); }, get powers() { return keptOf("m-powers"); }, injuries: 40, ledger: 300, body: 3000, get identities() { return keptOf("m-identities"); }, get studies() { return keptOf("m-studies"); }, get jobs() { return keptOf("m-jobs"); }, get rivals() { return keptOf("m-rivals"); }, get turf() { return keptOf("m-turf"); }, gifts: 80, movements: 20, places: 80, regular: 30 });
// Each no longer than that, what is over (`done`) the first to go: a new job is never refused for the ones he has left.
const upTo = (key, rows, done) => keepLive(rows, CHARACTER_MOST[key], (row) => (done(row) ? 1 : 0)).slice(0, CHARACTER_MOST[key]);
export const DEFAULT_CATEGORIES = Object.freeze(["Wardrobe", "Vehicles", "Properties", "Weapons", "Gear", "Artifacts", "Documents", "Other"]);
// "setting up": bought or founded and not open yet, so earning nothing ("the business seem to have a income before
// started", HazePURPLEx, 2026-12-14); it pays from the skip that opens it (status running).
// The lines a company's account keeps.
export const COMPANY_BOOKS_MOST = 40;
// The most directors a company keeps, and what else there can only be so many of, as the scenario has it (rules/numbers.js).
const COUNTED = Object.freeze(Object.fromEntries(["businesses", "possessions", "powers", "identities", "studies", "jobs", "rivals", "turf"].map((key) => [key, `m-${key}`])));
// A director's name, "him" for the player however a line or the panel names him: by his own name too (`player`), as the
// Advisor wrote it ("director: Zandar Zandarian", whose salary left the company for nobody: HazePURPLEx, 2026-12-15).
const directorName = (value, player = "") => {
  const name = oneLine(value, 100);
  return /^(him|me|himself|myself|he|the player|you|yourself)$/i.test(name) || (player && fold(name) === fold(player)) ? "him" : name;
};
// The player, as a company's director: "him", or his own name in a record filed before it was read so.
const isHim = (director, player = "") => director?.name === "him" || (Boolean(player) && same(director?.name, player));
// A registered company, by its name or kind: one made by a line keeps its own account.
const REGISTERED = /\b(company|companies|holding|holdings|ltd|limited|plc|inc|corp|corpo|corporation|group|llc)\b/i;
export const BUSINESS_STATUSES = Object.freeze(["setting up", "running", "growing", "struggling", "closed", "sold"]);
const TRADES_AT_ONCE = /\b(trading|trader|investments?|investing|fund|portfolio|account|stocks?|shares|crypto|forex|holding|holdings)\b/;
const SETTING_UP = /^(setting up|set up|setup|planned|planning|opening|opening soon|not open|not open yet|not yet open|pre-?launch|prelaunch|in development|development|building|being built|under construction|starting|starting up|start-?up|launching|fitting out|fit-?out|refurbishing|renovating|pending)$/;
const PAYING = new Set(["running", "growing", "struggling"]);

// (A single space is left alone, not put back as itself: it is most of any text.)
const text = (value, most = 300) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]{2,}|\t/g, " ").trim().slice(0, most).trim();
// One line, cut at a clause or a word when too long, never mid-word ("mornings kept for", the Oxford game's job hours,
// 2026-12-14). A value with no space in reach (an id) is cut where it must be.
const oneLine = (value, most = 300) => {
  const whole = text(value, Math.max(most * 4, 400)).replace(/\s*\n\s*/g, " ");
  if (whole.length <= most) return whole;
  const cut = whole.slice(0, most + 1);
  const clause = Math.max(cut.lastIndexOf("; "), cut.lastIndexOf(", "), cut.lastIndexOf(". "));
  const at = clause >= most / 3 ? clause : cut.lastIndexOf(" ");
  return (at > 0 ? cut.slice(0, at) : whole.slice(0, most)).replace(/[\s,;:–—-]+$/, "");
};
const fold = (value) => oneLine(value, 120).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const list = (value) => (Array.isArray(value) ? value : []);
const dateOf = (value) => { const said = oneLine(value, 20); return isGameDate(said) ? normalizeGameDate(said) : ""; };
const yes = (value) => value === true || /^(y|yes|true|1|secret|wearing|on)$/i.test(oneLine(value, 10));
// (Past £90 trillion a number can't hold its pence any more: whole pounds from there, HazePURPLEx's space age.)
const cents = (value) => (Math.abs(value) >= 9e13 ? Math.round(value) : Math.round(value * 100) / 100);

// How an amount is read is amounts.js: "1.2m", "£2,500 a month".
export { parseAmount };
// A stake as written: "51", "51%", "51 percent", "51% (controlling)", "majority" (51), "half", "full" → a percent; NaN
// where it gives none (review, 2026-12-10: all but the first two read as 0, and the business paid him nothing).
const STAKE_WORDS = { majority: 51, controlling: 51, half: 50, full: 100, whole: 100, wholly: 100, sole: 100, all: 100, entire: 100, outright: 100 };
export const parseStake = (value) => {
  if (typeof value === "number") return value;
  const said = oneLine(value, 60).toLowerCase();
  const number = said.match(/-?\d+(?:[.,]\d+)?/);
  if (number) return Number(number[0].replace(",", "."));
  const word = said.split(/[^a-z]+/).find((entry) => STAKE_WORDS[entry] !== undefined);
  return word ? STAKE_WORDS[word] : Number.NaN;
};
const amount = (value) => {
  const parsed = parseAmount(value);
  return Number.isFinite(parsed) && parsed >= 0 ? cents(parsed) : 0;
};

// His secret identities ("a Secret Identities list on the Character sheet", HazePURPLEx, 2026-12-11): the name he
// goes by, its cover story, who knows it is him, how exposed it is, and whether it is in use. Only he and the Advisor
// know they are him: a time skip sees one only as its own public person, never linked to him.
// "I want to create a secret identity that actually works like one" (HazePURPLEx, 2026-12-12): each is a man of its
// own, with a look and a voice the people he meets see and hear while he wears it (character.wearing), its own fame
// (0-100), its own money (`fortune`, kept apart from his), the people who have met it, and what it holds (an item or
// business whose `heldBy` is its name: on its card, paid for and paid into its account, never his).
export const IDENTITY_STATUSES = Object.freeze(["active", "dormant", "burned"]);
// ("40/100", as the Advisor is shown it, was a fame of 100.)
const fameOf = (value) => Math.trunc(scoreSaid(value, 100) ?? 0);
const normalizeIdentity = (raw) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const said = oneLine(raw.status, 20).toLowerCase();
  const status = IDENTITY_STATUSES.find((entry) => entry === said)
    || (/^(retired|unused|shelved|inactive|paused)$/.test(said) ? "dormant" : /^(blown|exposed|compromised|dead)$/.test(said) ? "burned" : "active");
  const fortune = Number(raw.fortune);
  return { id: oneLine(raw.id, 60), name, cover: oneLine(raw.cover, 600), knownBy: oneLine(raw.knownBy, 300), exposure: oneLine(raw.exposure, 80), status, notes: oneLine(raw.notes, 400),
    look: oneLine(raw.look, 300), voice: oneLine(raw.voice, 200), fame: fameOf(raw.fame), fortune: Number.isFinite(fortune) ? cents(fortune) : amount(raw.fortune), cash: cents(Math.max(0, Number(raw.cash) || 0)), people: oneLine(raw.people, 600),
    // The women who have had him as this man (identityWomen.js).
    ...(list(raw.women).length ? { women: normalizeIdentityWomen(raw.women) } : {}) };
};
// A company's social media manager's settings ("is there anyway to add a social media manager as a position that posts on
// say selectable accounts for you", HazePURPLEx, 2026-12-18; runtime/socialManager.js): the accounts they run by name
// ("him" for his own), how often (quiet, regular, busy) and their tone. Kept on whichever director has them.
export const MANAGER_OFTEN = Object.freeze({ quiet: 2, regular: 4, busy: 8 });
export const MANAGER_TONES = Object.freeze(["professional", "bold", "funny", "warm"]);
const MANAGER_HIM = /^(him|his own|me|you|personal|his|my own|your own|himself)$/i;
export const managerFields = (raw) => {
  const posts = [...new Set((Array.isArray(raw?.posts) ? raw.posts : String(raw?.posts ?? "").split(/[,;]/)).map((name) => (MANAGER_HIM.test(oneLine(name, 40)) ? "him" : oneLine(name, 100))).filter(Boolean))].slice(0, 12);
  const often = oneLine(raw?.often, 20).toLowerCase();
  const tone = oneLine(raw?.tone, 20).toLowerCase();
  return { ...(posts.length ? { posts } : {}), ...(Object.hasOwn(MANAGER_OFTEN, often) ? { often } : {}), ...(MANAGER_TONES.includes(tone) ? { tone } : {}) };
};
const normalizeBusiness = (raw) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const statusSaid = oneLine(raw.status, 24).toLowerCase();
  const status = BUSINESS_STATUSES.find((entry) => entry === statusSaid) || (SETTING_UP.test(statusSaid) ? "setting up" : "running");
  // A stake that gives no percent is his whole: never 0 for a word the reading did not know.
  const said = parseStake(raw.stake);
  const stake = Number.isFinite(said) ? Math.max(0, Math.min(100, said)) : 100;
  return { id: oneLine(raw.id, 60), name, kind: oneLine(raw.kind, 160), stake: raw.stake === undefined || raw.stake === "" ? 100 : stake, value: amount(raw.value), income: amount(raw.income), status, notes: oneLine(raw.notes, 300), secret: yes(raw.secret),
    // Where it is based, so the map can show it (runtime/lifeOnMap.js), its own spot where he put it there (placeProperty.js), and its icon (mapLook.js).
    ...(spotOf(raw) || {}), ...(mapLook(raw.icon) ? { icon: mapLook(raw.icon) } : {}),
    ...(oneLine(raw.location, 120) ? { location: oneLine(raw.location, 120) } : {}),
    ...(oneLine(raw.heldBy, 100) ? { heldBy: oneLine(raw.heldBy, 100) } : {}),
    // The company of his it sits under, for his Corporation page's tree (corporation.js): how it shows, not who is paid.
    ...(oneLine(raw.parent, 100) ? { parent: oneLine(raw.parent, 100) } : {}),
    // Its tax (settleTaxes): its trading profit since it was last taxed (`taxable`, may be a loss), losses carried to
    // set against later profit (`taxLoss`), and tax it could not pay (`taxOwed`).
    ...(Number(raw.taxable) ? { taxable: cents(Number(raw.taxable)) } : {}),
    ...(Number(raw.taxLoss) > 0 ? { taxLoss: cents(Number(raw.taxLoss)) } : {}),
    ...(Number(raw.taxOwed) > 0 ? { taxOwed: cents(Number(raw.taxOwed)) } : {}),
    // Paid in cash, not into the bank: a dealing operation, a cash-only club, his turf's take.
    ...(yes(raw.cash) ? { cash: true } : {}),
    // Its own business account ("Add a business bank account too", HazePURPLEx, 2026-12-14): what its ventures and its
    // own income pay into, and their costs come out of, apart from his Fortune; its balance and its last lines.
    // Its directors ("add a director option … we could even add friends", HazePURPLEx, 2026-12-14): him ("him") or anyone
    // else, each with a role and a salary a year, paid from its own account every time skip (salariesFor).
    ...(list(raw.directors).length ? { directors: list(raw.directors).map((d) => ({ name: directorName(d?.name), role: oneLine(d?.role, 60) || "Director", salary: amount(d?.salary), ...(oneLine(d?.executiveDeal, 60) ? { executiveDeal: oneLine(d.executiveDeal, 60) } : {}), ...(d?.rating !== undefined && d?.rating !== null && d?.rating !== "" ? { rating: ratingOf(d.rating) } : {}), ...(helpsOf(d?.helps) ? { helps: helpsOf(d.helps) } : {}), ...(isGameDate(d?.since) ? {since:d.since} : {}), ...(oneLine(d?.recruited,80) ? {recruited:oneLine(d.recruited,80)} : {}), ...managerFields(d) })).filter((d) => d.name).slice(0, keptOf("m-directors")) } : {}),
    // One whose account he turned off keeps what was in it (never lost), to pay out only.
    ...(yes(raw.account) || Number(raw.bank) > 0 ? { ...(yes(raw.account) ? { account: true } : {}), bank: cents(Math.max(0, Number(raw.bank) || 0)), books: list(raw.books).map((line) => ({ date: oneLine(line?.date, 20), text: oneLine(line?.text, 160), amount: cents(Number(line?.amount) || 0) })).filter((line) => line.text).slice(-COMPANY_BOOKS_MOST) } : {}),
    // The worth the game last gave it from its ventures' profits (withCompanyWorths): one that still reads so is the
    // game's to move.
    ...(Number(raw.worthAuto) > 0 ? { worthAuto: amount(raw.worthAuto) } : {}),
    // What of its `value` is its share of the companies under it (withHoldingWorths): the rest is its own.
    ...(Number(raw.held) > 0 ? { held: amount(raw.held) } : {}),
    // Whether anyone has given its income (a line with an income field, the panel's form): a time skip is asked for
    // one only while nobody has, so one that truly earns nothing is not asked again every skip.
    incomeSet: yes(raw.incomeSet) || amount(raw.income) > 0 };
};
// His studies and his jobs ("A whole tab or screen where it can show what schools im attending / What work place i
// work at", HazePURPLEx, 2026-12-12): where he studies (a school, a college, a university, a course, an apprenticeship),
// what, which year, from and until when, and how it stands; and where he works, as what, for what pay a year. A job he
// is working pays its wages into his Fortune each time skip (wagesFor), as a business pays its income. `name` is the
// place: the school or the employer.
export const STUDY_KINDS = Object.freeze(["school", "college", "university", "course", "apprenticeship"]);
export const STUDY_STATUSES = Object.freeze(["attending", "finished", "dropped out", "paused"]);
export const JOB_STATUSES = Object.freeze(["working", "left", "fired", "on leave"]);
const pick = (value, choices, fallback) => {
  const said = oneLine(value, 30).toLowerCase();
  return choices.find((choice) => choice === said) || choices.find((choice) => said && (choice.startsWith(said) || said.startsWith(choice.split(" ")[0]))) || fallback;
};
// The same states in other words, each as the field's whole value ("status: graduated"), as an identity's are read.
const STATUS_WORDS = Object.freeze({
  business: { closed: ["bankrupt", "insolvent", "liquidated", "dissolved", "wound up", "shut", "shut down", "closed down", "ceased trading"], running: ["open", "active", "trading", "operating", "stable", "steady"], growing: ["thriving", "booming", "expanding"], struggling: ["failing", "declining"] },
  study: { finished: ["graduated", "completed", "complete", "passed", "done"], attending: ["enrolled", "studying", "active", "started"], "dropped out": ["left", "quit", "withdrew", "withdrawn", "expelled"], paused: ["on hold", "deferred", "suspended"] },
  job: { left: ["resigned", "quit", "retired"], fired: ["sacked", "dismissed", "made redundant", "redundant", "laid off"], working: ["employed", "active", "hired", "started"] },
});
const STATUSES = { business: BUSINESS_STATUSES, study: STUDY_STATUSES, job: JOB_STATUSES };
// The state a line's word means, or "" for one the game doesn't know.
const statusMeant = (kind, value) => {
  const said = oneLine(value, 30).toLowerCase();
  return (kind === "business" ? STATUSES[kind].find((entry) => said === entry || said.startsWith(`${entry} `)) || (SETTING_UP.test(said) ? "setting up" : "") : pick(said, STATUSES[kind], ""))
    || Object.keys(STATUS_WORDS[kind]).find((status) => STATUS_WORDS[kind][status].includes(said)) || "";
};
const normalizeStudy = (raw) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, kind: pick(raw.kind, STUDY_KINDS, "course"), subject: oneLine(raw.subject, 120), year: oneLine(raw.year, 40),
    started: dateOf(raw.started), ends: dateOf(raw.ends), status: pick(raw.status, STUDY_STATUSES, "attending"), notes: oneLine(raw.notes, 300) };
};
// His regular money ("money doesnt seem to show", HazePURPLEx's save, 2026-12-13: nine months of a student's life cost
// him nothing, as nothing was ever set to): what comes in and goes out on its own, the game paying and charging it every
// time skip as it pays wages. { id, name, kind: income or cost, amount (each time), every: week, month, term or year, or a count of them ("3 months"),
// from, until, notes, secret }.
export const REGULAR_KINDS = Object.freeze(["income", "cost"]);
export const REGULAR_EVERY = Object.freeze(["week", "month", "term", "year"]);
export const TIMES_A_YEAR = Object.freeze({ week: 52, month: 12, term: 3, year: 1 });
// The kinds and how often, as the Advisor writes them: exact words only.
const REGULAR_KIND_WORDS = { income: "income", in: "income", earning: "income", earnings: "income", allowance: "income", loan: "income", grant: "income", stipend: "income", pension: "income", cost: "cost", out: "cost", expense: "cost", expenses: "cost", bill: "cost", bills: "cost", rent: "cost", spending: "cost" };
// How often, as it is kept: a unit, or a count of them ("month", "3 months"). One nobody gave is a month; one it cannot
// read is held, paid nothing until he says (it was taken for a month: "every 3 months" came in three times too often,
// BUGS.md B-24).
export const REGULAR_CHOICES = Object.freeze(["week", "2 weeks", "month", "3 months", "6 months", "term", "year"]);
const REGULAR_HELD = "unclear";
const regularEvery = (value) => {
  if (!oneLine(value, 40)) return "month";
  const found = scheduleOf(value);
  if (!found) return REGULAR_HELD;
  const [unit, count] = found.every === "quarter" ? ["month", found.count * 3] : [found.every, found.count];
  return count > 1 ? `${count} ${unit}s` : unit;
};
// How many times a year that is (0 for one held), and how it is said ("a month", "every 3 months").
export const regularTimes = (every) => { const found = scheduleOf(every); return found ? (TIMES_A_YEAR[found.every] || 0) / found.count : 0; };
export const regularSaid = (every) => (every === REGULAR_HELD ? "(how often not yet said)" : /^\d/.test(every) ? `every ${every}` : `a ${every}`);
const normalizeRegular = (raw) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const said = (value) => oneLine(value, 20).toLowerCase();
  // Its kind as written, else which field the sum came in: income in, a price or upkeep out.
  const kind = REGULAR_KIND_WORDS[said(raw.kind)] || (raw.income !== undefined && raw.income !== "" ? "income" : raw.price !== undefined || raw.upkeep !== undefined ? "cost" : "cost");
  const sum = amount(raw.amount ?? raw.income ?? raw.price ?? raw.upkeep);
  return {
    id: oneLine(raw.id, 60), name, kind, amount: sum, every: regularEvery(raw.every),
    // ("until" and "start" are read as a study's "ends" and "started")
    from: dateOf(raw.from ?? raw.started), until: dateOf(raw.until ?? raw.ends), notes: oneLine(raw.notes, 300), secret: yes(raw.secret),
  };
};
const normalizeJob = (raw) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, role: oneLine(raw.role, 120), pay: amount(raw.pay), hours: oneLine(raw.hours, 160),
    started: dateOf(raw.started), ...(dateOf(raw.ended) ? { ended: dateOf(raw.ended) } : {}), status: pick(raw.status, JOB_STATUSES, "working"), notes: oneLine(raw.notes, 300) };
};
// The category an item belongs in. The Advisor and the time skip write a category in their own words ("Vehicle",
// "Jewellery", "Property", or none), and only the sheet's exact names used to count: every other item landed in the
// last category, Other, never on the tab it belonged to (HazePURPLEx, 2026-12-09: "items in the advisor chat are never
// registered to the correct screen"). Read in order: the name itself; one or many ("Weapon" for Weapons, "Property"
// for Properties); a word that means one of the sheet's own categories ("Jewellery", "Car", "Gun", "Deed"); then,
// with no category or one that says nothing, a word of the item's name ("Silk suit", "Rolex watch"); else the last.
const stem = (value) => fold(value).split(" ").map((word) => word.replace(/ies$/, "y").replace(/(ss|us)$/, "$1").replace(/([^s])s$/, "$1")).join(" ");
const CATEGORY_WORDS = Object.freeze({
  wardrobe: "clothing clothe clothes outfit attire apparel wear garment fashion jewellery jewelry jewel accessory watch ring necklace bracelet earring shoe boot suit dress coat jacket shirt gown robe tie cufflink hat crown cloak uniform lingerie rolex cartier omega patek tiffany gucci prada chanel armani",
  vehicles: "vehicle car transport aircraft plane jet helicopter yacht boat ship motorbike motorcycle bike limousine limo truck lamborghini ferrari bugatti rolls royce bentley porsche tesla",
  properties: "property real estate house home residence villa mansion apartment penthouse flat land building palace estate chateau island ranch tower",
  weapons: "weapon arm armament firearm gun pistol rifle blade sword knife dagger spear bow",
  gear: "equipment tool device tech technology gadget kit electronic phone laptop computer drone armour armor",
  artifacts: "artifact artefact relic treasure art artwork painting sculpture collectible antique",
  documents: "document paper deed passport record contract letter certificate title licence license",
});
const WORD_CATEGORY = new Map(Object.entries(CATEGORY_WORDS).flatMap(([category, words]) => words.split(" ").map((word) => [word, category])));
const categoryOf = (said, categories, name = "") => {
  const exact = categories.find((entry) => same(entry, said));
  if (exact) return exact;
  const one = stem(said);
  const many = one && categories.find((entry) => stem(entry) === one);
  if (many) return many;
  const meant = (words) => {
    for (const word of stem(words).split(" ")) {
      const category = WORD_CATEGORY.get(word);
      const found = category && categories.find((entry) => stem(entry) === stem(category));
      if (found) return found;
    }
    return "";
  };
  return meant(said) || meant(name) || categories.at(-1) || "Other";
};
const normalizePossession = (raw, categories) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const category = categoryOf(raw.category, categories, name);
  const quantity = Math.max(1, Math.min(1e6, Math.trunc(Number(raw.quantity)) || 1));
  // What owning it costs him a year (rent, bills, insurance, fuel, staff), paid from his Fortune as time passes
  // (settleCharacterPeriod): a home's living costs were never paid ("living costs at every time skip", 2026-12-11).
  const upkeep = amount(raw.upkeep);
  return { id: oneLine(raw.id, 60), name, category, location: oneLine(raw.location, 120), value: amount(raw.value), quantity, ...belongingFields(raw, { category, wearing: yes(raw.wearing), carried: yes(raw.carried), date: dateOf }), notes: oneLine(raw.notes, 300), secret: yes(raw.secret), ...(upkeep ? { upkeep } : {}),
    ...(oneLine(raw.heldBy, 100) ? { heldBy: oneLine(raw.heldBy, 100) } : {}), ...propertyFields(raw), ...takingFields(raw), ...armFields(raw),
    // Which icon it has on the map, where that isn't its category's (mapLook.js).
    ...(mapLook(raw.icon) ? { icon: mapLook(raw.icon) } : {}) };
};
// A home's and a property's own (runtime/property.js; "How can we improve buildings and ownership of homes?",
// HazePURPLEx, 2026-12-15): `home` the one he lives in, with `residents`; `boughtFor` what it cost him in all; `growth`
// its own percent a year where it differs from the scenario's; `let` the rent a year he is paid for it, `tenant`; a
// mortgage's `owed`, `rate` (a year), `years` left, `payment` (a month, worked out from those) and `arrears` (months
// behind); `features` what work done on it added. Only what is set is kept.
// How many months behind, as it is said.
export const monthsBehind = (item) => Math.max(0.1, Math.round((Number(item?.arrears) || 0) * 10) / 10);
const percentOf = (value, low, high) => {
  const number = Number(String(value ?? "").replace(/[%\s,]/g, ""));
  return value === undefined || value === null || value === "" || !Number.isFinite(number) ? null : Math.max(low, Math.min(high, number));
};
// Where he put it on the map (placeProperty.js): its spot, and the town it is off where that is at sea; or, for a home he
// moved into before placing it, where he lived until then (`stay`), as his marker waits there (lifeOnMap.js).
const spotOf = (raw) => {
  const lng = coordinate(raw?.lng, 180);
  const lat = coordinate(raw?.lat, 90);
  return lng === null || lat === null ? null : { lng, lat };
};
const spotFields = (raw) => {
  const spot = spotOf(raw);
  if (spot) return { ...spot, ...(oneLine(raw.near, 120) ? { near: oneLine(raw.near, 120) } : {}) };
  const stay = yes(raw.home) ? spotOf(raw.stay) : null;
  return stay ? { stay } : {};
};
// What only he sets, by clicking the map: a line that gives them has them left out.
const HIS_SPOT = ["lng", "lat", "near", "stay"];
const propertyFields = (raw) => {
  const owed = amount(raw.owed);
  const rate = owed ? percentOf(raw.rate, 0, 30) ?? 0 : 0;
  const years = owed ? percentOf(raw.years, 0, 50) ?? 25 : 0;
  const payment = owed ? amount(raw.payment) || cents(monthlyPayment(owed, rate, years)) : 0;
  const growth = percentOf(raw.growth, -50, 100);
  const rent = amount(raw.let);
  const features = [...new Set((Array.isArray(raw.features) ? raw.features : String(raw.features ?? "").split(/[,;\n]/)).map((entry) => oneLine(entry, 80)).filter(Boolean))].slice(0, 20);
  return {
    ...(yes(raw.home) ? { home: true } : {}),
    ...spotFields(raw),
    // What kind of place it is, for what living there lets him do (homeRise.js).
    ...(homeKindSaid(raw.homeKind) ? { homeKind: homeKindSaid(raw.homeKind) } : {}),
    ...(oneLine(raw.residents, 300) ? { residents: oneLine(raw.residents, 300) } : {}),
    ...(amount(raw.boughtFor) ? { boughtFor: amount(raw.boughtFor) } : {}),
    ...(growth !== null ? { growth } : {}),
    ...(rent ? { let: rent, ...(oneLine(raw.tenant, 100) ? { tenant: oneLine(raw.tenant, 100) } : {}) } : {}),
    ...(owed ? { owed, rate, years, payment, ...(Number(raw.arrears) > 0 ? { arrears: Math.round(Number(raw.arrears) * 1000) / 1000 } : {}) } : {}),
    ...(features.length ? { features } : {}),
    // A business of his based here ("add business properties or a head office in the properties tab which you can
    // label a HQ or a cafe", HazePURPLEx, 2026-12-16): who uses it (a company or a venture, by name), as what, and the
    // company that pays its way (withPremisesPayers: the company itself, or the one owning the venture).
    ...(oneLine(raw.usedBy, 100) ? { usedBy: oneLine(raw.usedBy, 100), ...(oneLine(raw.use, 60) ? { use: oneLine(raw.use, 60) } : {}), ...(oneLine(raw.paidBy, 100) ? { paidBy: oneLine(raw.paidBy, 100) } : {}) } : {}),
  };
};
// What a property can be used as (any other label is kept as written).
export const PROPERTY_USES = Object.freeze(["Head office", "Office", "Café", "Shop", "Restaurant", "Bar", "Warehouse", "Workshop", "Studio", "Factory"]);
// A power keeps the last time he used it and what he did ("powers keep a record of use", HazePURPLEx, 2026-12-09), who has
// seen it, and the day a secret one became known. Its limits are the player's words ("once a day", "three times a week;
// leaves him drained"): a frequency in them is counted by the game (powerReadiness), so only such a power keeps more than
// its last use. Every one kept its last thirty, the always-on ones too ("after a year couldn't it just be a MASSIVE list
// of used powers?", HazePURPLEx, 2026-12-17), and forgot who had seen it once thirty more had passed.
const POWER_USES_MOST = 30;
const normalizePowerUse = (raw) => {
  const date = dateOf(raw?.date);
  const note = oneLine(raw?.note, 200);
  return date || note ? { date, note } : null;
};
// Who has seen a power, by name: they know of it from then on (powersInPlay.js seenText). Once each, and kept for good.
const SEEN_MOST = 60;
const namesSeen = (said) => oneLine(said, 300).split(/\s*[,;]\s*|\s+and\s+/i).map((name) => oneLine(name, 80)).filter((name) => name && !/^(nobody|no one|none|no)$/i.test(name));
const powerSeenBy = (raw) => {
  const names = new Map();
  for (const name of [...list(raw.seenBy).map((entry) => oneLine(entry, 80)).filter(Boolean), ...list(raw.uses).flatMap((use) => namesSeen(use?.seen))]) if (!names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
  return [...names.values()].slice(0, SEEN_MOST);
};
// What a power does, at most: a scenario's own (a voice's power moved out of the Bedroom's rules, "can you move dicks
// power into powers", HazePURPLEx, 2026-12-10) runs to some 1,200 characters; 500 cut it off.
export const POWER_DOES_MOST = 1500;
// What the game itself does when he uses one (powersInPlay.js applyPowerUse): moves him, heals, gives him an identity's
// face, opens the workshop (workshopRecords.js), or goes back to earlier today (rewind.js). "" for one the story tells.
export const POWER_ACTS = Object.freeze({ "": "Nothing more", go: "Moves you there", heal: "Heals", face: "Changes your face", build: "Builds in your workshop", back: "Goes back in time" });
const normalizePower = (raw) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const every = list(raw.uses).map(normalizePowerUse).filter(Boolean);
  const uses = powerAllowance(raw.limits) ? every.slice(-POWER_USES_MOST) : yes(raw.always) ? [] : every.slice(-1);
  const seenBy = powerSeenBy(raw);
  const lastUsed = dateOf(raw.lastUsed) || every.map((use) => use.date).filter(Boolean).sort(compareGameDates).at(-1) || "";
  // What it does to the game's own sums, in the player's words ("stress rises ×0.5; learning ×2", runtime/powerEffects.js).
  const effects = oneLine(raw.effects, 300);
  return { id: oneLine(raw.id, 60), name, level: oneLine(raw.level, 40), does: oneLine(raw.does, POWER_DOES_MOST), limits: oneLine(raw.limits, 300), notes: oneLine(raw.notes, 300), secret: yes(raw.secret), lastUsed, uses, ...(seenBy.length ? { seenBy } : {}), revealed: dateOf(raw.revealed), ...(effects ? { effects } : {}), ...powerSetting(raw),
    // When it comes into things, in his words; whether it is always at work without his asking, and how many days it may go
    // without mattering before the story is reminded of it.
    ...(oneLine(raw.when, 300) ? { when: oneLine(raw.when, 300) } : {}),
    ...(yes(raw.always) ? { always: true } : {}),
    // One only for a scene on the scene screen: the Advisor and a time skip are told in a line what it is, no more
    // (powersInPlay.js scenePowersMeant).
    ...(yes(raw.scene) ? { scene: true } : {}),
    ...(raw.act && Object.hasOwn(POWER_ACTS, raw.act) ? { act: raw.act } : {}),
    // What it does up in space, where that was picked (powerSpace.js). Told to nobody.
    ...(raw.space && Object.hasOwn(POWER_SPACE, raw.space) ? { space: raw.space } : {}),
    ...(Math.trunc(Number(raw.every)) > 0 ? { every: Math.min(365, Math.trunc(Number(raw.every))) } : {}),
  };
};
// What a power can be set to, in the player's words ("Off, Low, Full"), and what it is set to now ("can we improve how
// the creamer works like it's a toggle", HazePURPLEx, 2026-12-16): picked on the scene screen or the Powers tab, told to
// everything that is told of the power. One of them called Off is off. {} for a power with none.
export const settingsOf = (power) => {
  const distinct = [];
  for (const word of oneLine(power?.settings, 200).split(/[,;]/).map(word => oneLine(word, 30)).filter(Boolean)) {
    if (!distinct.some(existing => same(existing, word))) distinct.push(word);
  }
  return distinct.slice(0, 8);
};
const powerSetting = (raw) => {
  const words = settingsOf(raw);
  return words.length > 1 || (words.length === 1 && same(words[0], "off")) ? { settings: words.join(", "), setting: words.find((word) => same(word, raw.setting)) || words[0] } : {};
};
// The one power that is about how he draws people, by its own name.
export const isMagnetism = (power) => same(power?.name, "Magnetism");
export const powerIsOff = (power) => Boolean(power?.settings) && same(power.setting, "off");
export const withPowerSetting = (character, id, setting) => {
  const c = normalizeCharacter(character);
  return normalizeCharacter({ ...c, powers: c.powers.map(power => {
    if (power.id !== id) return power;
    const chosen = settingsOf(power).find(word => same(word, setting));
    return chosen ? { ...power, setting: chosen } : power;
  }) });
};
const settingText = (power) => (!power?.settings ? "" : powerIsOff(power) ? "switched OFF now: it does nothing at all, whatever else says it does" : `set to ${power.setting}`);
// How good-looking he is, out of 10, set by him ("we stated he's super attractive, it barely ever takes effect",
// HazePURPLEx, 2026-12-16): the words are the ones he rates other people in (GameUI/circleKit.jsx).
export const LOOKS_LABEL = Object.freeze({ 1: "Average", 2: "Average", 3: "Average", 4: "Average", 5: "Average", 6: "Cute", 7: "Hot", 8: "Gorgeous", 9: "Breathtaking", 10: "One of a kind" });
const looksRating = (value) => { const n = Math.trunc(Number(value)); return n >= 1 && n <= 10 ? n : 0; };
// The Advisor and skips already get the full reaction rules from powersInPlay
// when powers are told separately. Keep a short cue for standalone descriptions.
const looksText = (c, { separateReactions = false } = {}) => {
  if (!c.looks) return "";
  const rating = `How good-looking he is: ${c.looks} out of 10 (${LOOKS_LABEL[c.looks]}).`;
  if (c.looks >= 8) return separateReactions ? rating
    : `${rating} His looks can sway decisions, but each person chooses how to respond.`;
  return c.looks >= 6 ? `${rating} Some people notice.` : rating;
};
// How often a power may be used, from its limits: { count, days } or null. "once a day", "twice a night", "3 times a
// week", "two per month", "every 3 days", "once a year".
const WORD_COUNT = { once: 1, one: 1, twice: 2, two: 2, thrice: 3, three: 3, four: 4, five: 5 };
const PERIOD_DAYS = { day: 1, night: 1, week: 7, month: 30, year: 365 };
export const powerAllowance = (limits) => {
  const said = String(limits ?? "").toLowerCase();
  const every = said.match(/\bevery\s+(\d+|two|three|four|five)\s+(day|night|week|month)s?\b/);
  if (every) {
    const days = (Number(every[1]) || WORD_COUNT[every[1]]) * PERIOD_DAYS[every[2]];
    return Number.isSafeInteger(days) && days > 0 ? { count: 1, days } : null;
  }
  const match = said.match(/\b(once|twice|thrice|one|two|three|four|five|\d+)(?:\s*(?:times?|x|uses?))?\s+(?:a|an|per|each|every)\s+(day|night|week|month|year)\b/);
  if (!match) return null;
  const count = Number(match[1]) || WORD_COUNT[match[1]];
  return count > 0 ? { count, days: PERIOD_DAYS[match[2]] } : null;
};
// Whether he can use it on `date`: its uses in the window its limits set. { ready, used, count, days, from } or null
// where its limits set no frequency.
export const powerReadiness = (power, date) => {
  const allowance = powerAllowance(power?.limits);
  if (!allowance || !isGameDate(date)) return null;
  const inWindow = list(power?.uses).filter(use => {
    if (!isGameDate(use?.date)) return false;
    const age = diffGameDays(use.date, date);
    return Number.isFinite(age) && age >= 0 && age < allowance.days;
  });
  const ready = inWindow.length < allowance.count;
  // By the calendar, not as text: "-0218-…" sorts before "-0300-…" as text (review, 2026-12-10).
  const oldest = inWindow.map((use) => use.date).sort(compareGameDates)[0];
  return { ready, used: inWindow.length, ...allowance, from: !ready && oldest ? addDays(oldest, allowance.days) : "" };
};
const addDays = (date, days) => {
  try { return addGameDays(date, days); } catch { return ""; }
};
const readinessText = (power, date) => {
  const r = powerReadiness(power, date);
  if (!r) return "";
  const per = r.days === 1 ? "a day" : r.days === 7 ? "a week" : r.days === 30 ? "a month" : r.days === 365 ? "a year" : `every ${r.days} days`;
  return r.ready ? `ready (${r.used} of ${r.count} ${per} used)` : `NOT READY: used ${r.used} of ${r.count} ${per}${r.from ? `, ready again ${r.from}` : ""}`;
};
const normalizeInjury = (raw) => {
  const what = oneLine(raw?.what, 200);
  if (!what) return null;
  return { id: oneLine(raw.id, 60), what, since: dateOf(raw.since), heals: dateOf(raw.heals), notes: oneLine(raw.notes, 300) };
};
const normalizeLedgerLine = (raw) => {
  const said = oneLine(raw?.text, 200);
  if (!said) return null;
  const sum = Number(raw.amount);
  // Cash in or out of a wallet (his or an identity's), never his bank: its amount stays 0, so a sum of the ledger is
  // still what moved his Fortune ("Create a difference in cash and bank account", HazePURPLEx, 2026-12-14).
  const cash = Number(raw.cash);
  return { date: dateOf(raw.date), text: said, amount: Number.isFinite(sum) ? cents(sum) : 0, ...(Number.isFinite(cash) && cash ? { cash: cents(cash) } : {}),
    // What one of his identities took in, and which (its id), for "Your week" (recap.js): never his own, and none of it moved his Fortune.
    ...(Number(raw.theirs) > 0 && oneLine(raw.of, 60) ? { theirs: cents(Number(raw.theirs)), of: oneLine(raw.of, 60) } : {}),
    // (And what one paid out: a business of that man's, its wages and its new places.)
    ...(Number(raw.gave) > 0 && oneLine(raw.of, 60) ? { gave: cents(Number(raw.gave)), of: oneLine(raw.of, 60) } : {}),
    // (A whole month of long ago in one line: tidyLife.js.)
    ...(/^\d{4}-\d{2}$/.test(String(raw.month ?? "")) ? { month: raw.month } : {}) };
};

// (`from`: how far the numbers have gone already, for what is still known by its id once it is gone.)
const withIds = (records, prefix, from = 0) => {
  const taken = new Set();
  let index = from;
  return records.map((record) => {
    if (record.id && !taken.has(record.id)) {
      taken.add(record.id);
      return record;
    }
    let id;
    do id = `${prefix}-${(index += 1)}`; while (taken.has(id));
    taken.add(id);
    return { ...record, id };
  });
};

// His money's lines as they are read: the newest day first, the last written first within a day. (A skip writes a business's week, on its own day, beside
// what fell due at the skip's end.)
export const newestFirst = (ledger) => [...list(ledger)].reverse().sort((a, b) => (isGameDate(a?.date) && isGameDate(b?.date) ? compareGameDates(b.date, a.date) : 0));

// --- His date of birth ------------------------------------------------------------------------
//
// "we set his age but how would game handle DOB?" / "On this tab perhaps we could add a option to enter your custom
// dob as captured from form or manually by player" (HazePURPLEx, 2026-12-12): his age was only a line of the start
// form's message, so it never grew older and was gone once the message left the chat. He keeps a date of birth
// (`born`), set by the player on the Body tab, by the form, or by the Advisor when it first gives his age, and his age
// is worked out from it on every game date.
const bornDate = (value) => {
  const raw = oneLine(value, 40);
  if (!raw) return "";
  const exact = raw.match(/^-?\d{4}-\d{2}-\d{2}$/);
  return exact && isGameDate(raw) ? normalizeGameDate(raw) : "";
};
const ymd = (date) => {
  const found = String(date || "").match(/^(-?\d+)-(\d{2})-(\d{2})$/);
  return found ? { year: Number(found[1]), month: Number(found[2]), day: Number(found[3]) } : null;
};
// His age in whole years on `date`, or null.
export const ageOn = (born, date) => {
  const b = ymd(bornDate(born));
  const d = ymd(isGameDate(date) ? normalizeGameDate(date) : "");
  if (!b || !d) return null;
  const age = d.year - b.year - (d.month < b.month || (d.month === b.month && d.day < b.day) ? 1 : 0);
  return age >= 0 ? age : null;
};
// His next birthday after `date` (29 February falls on 1 March in other years), and the age he turns.
export const nextBirthday = (born, date) => {
  const b = ymd(bornDate(born));
  const age = ageOn(born, date);
  if (!b || age === null) return null;
  const on = (year) => {
    const made = `${year}-${String(b.month).padStart(2, "0")}-${String(b.day).padStart(2, "0")}`;
    return isGameDate(made) ? normalizeGameDate(made) : `${year}-03-01`;
  };
  return { date: on(b.year + age + 1), turns: age + 1 };
};
// A date of birth as said: a date ("1989-03-03", "3 March 1989", "03/03/1989"), or an age ("27", "age: 27", "27 years
// old"), from which one is made: `today` less that many years and half a year, so he is that age now and his birthday
// is months off rather than tomorrow. "" where neither.
export const bornFrom = (said, today) => {
  const raw = oneLine(said, 80);
  if (!raw) return "";
  const exact = bornDate(raw.match(/-?\d{4}-\d{2}-\d{2}/)?.[0]);
  if (exact) return exact;
  const slashed = raw.match(/\b(\d{1,2})[/.](\d{1,2})[/.](\d{4})\b/);
  if (slashed) {
    const made = bornDate(`${slashed[3]}-${slashed[2].padStart(2, "0")}-${slashed[1].padStart(2, "0")}`);
    if (made) return made;
  }
  const loose = /\d{4}/.test(raw) ? parseLooseDate(raw, today, { direction: "past" }) : "";
  if (loose) return loose;
  const age = Number(raw.match(/^(?:age\s*:?\s*)?(\d{1,3})(?:\s*(?:years?|yrs?)(?:\s*old)?)?$/i)?.[1]);
  if (!Number.isFinite(age) || age > 130 || !isGameDate(today)) return "";
  return bornDate(addGameDays(addGameMonths(normalizeGameDate(today), -12 * age), -182));
};
// "Born 3 March 1989; 27 years old on 1 January 2016, turning 28 on 3 March 2016."
// `person`: the sheet it is on, where he may have stopped growing older.
export const bornText = (born, date, person = null) => {
  const when = bornDate(born);
  if (!when) return "";
  const still = hasStopped(person, date), age = still ? ageNow(person, date) : ageOn(when, date);
  const next = nextBirthday(when, date);
  // His age first and the only age named: "turning 20 on 19 March 2017" was read as his age, and a nineteen-year-old
  // was written as "a twenty-year-old" (HazePURPLEx, 2026-12-15).
  // And in words, with a word on the day of the month where it is near his age: "18, born 19 March 1997" was read as
  // nineteen, in print and in the chat ("i SUSPECT because it says 18 born 19 March 1997 the AI confuses him for 19",
  // HazePURPLEx, 2026-12-18).
  const day = Number(String(when).slice(8, 10));
  const near = age !== null && Math.abs(day - age) <= 3 && day !== age;
  return age === null
    ? `Born ${formatGameDateReadable(when)}.`
    : `He is ${age} (${ageWords(age)}) years old (born ${formatGameDateReadable(when)}), and stays ${ageWords(age)} ${still ? "for good" : `until his next birthday, ${formatGameDateReadable(next?.date || when)}`}: never write him as any other age.${near ? ` The ${day} in those dates is the day of the month, never his age.` : ""}`;
};
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
// An age in words, as the prompts give it beside the figure.
export const ageWords = (age) => {
  const n = Math.trunc(Number(age));
  if (!(n >= 0 && n < 120)) return String(age);
  if (n < 20) return ONES[n];
  if (n < 100) return `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ""}`;
  return `one hundred${n % 100 ? ` and ${ageWords(n % 100)}` : ""}`;
};

// A place of his the map could not find by its name ("the Malibu house", "Rosehaven"), pinned by the Advisor to the
// nearest town the map knows, and to where it is ("1 and 3 sound good", HazePURPLEx, 2026-12-13: him and his things on
// the map, runtime/lifeOnMap.js): { name, near, lat, lng }, lat and lng null where not given.
const coordinate = (value, most) => {
  const number = Number(String(value ?? "").trim());
  return String(value ?? "").trim() !== "" && Number.isFinite(number) && Math.abs(number) <= most ? number : null;
};
const normalizePlace = (raw) => {
  // Without quote marks round it: the Advisor was once asked to copy names "as quoted", and copied the quotes too.
  const name = oneLine(raw?.name, 120).replace(/^["'“”‘’]+|["'“”‘’]+$/g, "").trim();
  if (!name) return null;
  // "at: 34.03, -118.78": latitude first, as a map app gives it.
  const [atLat, atLng] = String(raw.at ?? "").split(",").map((part) => part.trim());
  const lat = coordinate(raw.lat ?? atLat, 90);
  const lng = coordinate(raw.lng ?? atLng, 180);
  return { id: oneLine(raw.id, 60), name, near: oneLine(raw.near, 120), lat: lat !== null && lng !== null ? lat : null, lng: lat !== null && lng !== null ? lng : null };
};
// What he built, and how many there have ever been (`buildsMade`): a robot's conversation and its part in a war go by its id
// (robotPeople.js, hisPart.js), so the next one built never gets the id of one that is gone.
const buildsKept = (source) => {
  const kept = keepBuilds(list(source.builds).map(normalizeBuild).filter(Boolean)), far = Math.max(0, Math.trunc(Number(source.buildsMade)) || 0, ...kept.map((build) => Number(/^build-(\d+)$/.exec(build.id)?.[1]) || 0)), builds = withIds(kept, "build", far);
  const made = Math.max(far, ...builds.map((build) => Number(/^build-(\d+)$/.exec(build.id)?.[1]) || 0));
  return { ...(builds.length ? { builds } : {}), ...(made ? { buildsMade: made } : {}) };
};
// One part of his sheet, tidied as the whole is (normalizeCharacter below): for a question about his companies or his identities alone, which are
// asked many times on every day of a skip.
const sourceOf = (raw) => (raw && typeof raw === "object" ? raw : {});
// A row of his that is in order already is given back as it stands (settledRows.js); his things by the categories he sorts them in.
const asIs = {
  business: settledRows(normalizeBusiness), identity: settledRows(normalizeIdentity), power: settledRows(normalizePower), study: settledRows(normalizeStudy), job: settledRows(normalizeJob), rival: settledRows(normalizeRival), turf: settledRows(normalizeTurf), gift: settledRows(normalizeGift), movement: settledRows(normalizeMovement), place: settledRows(normalizePlace), regular: settledRows(normalizeRegular), injury: settledRows(normalizeInjury), ledgerLine: settledRows(normalizeLedgerLine), look: settledRows((raw) => normalizeAppearance(raw)),
  possession: settledRows((raw, sorts) => normalizePossession(raw, sorts.split("\n"))),
};
const businessesIn = (raw) => withIds(upTo("businesses", list(sourceOf(raw).businesses).map(asIs.business).filter(Boolean), (firm) => ["closed", "sold"].includes(firm.status)), "biz");
const identitiesIn = (raw) => withIds(upTo("identities", list(sourceOf(raw).identities).map(asIs.identity).filter(Boolean), (one) => one.status === "burned"), "identity");
const fortuneStatIn = (raw) => { const { settings } = sourceOf(raw); return settings?.fortuneStat === undefined ? "fortune" : oneLine(settings.fortuneStat, 60); };
export const normalizeCharacter = (raw) => {
  const source = sourceOf(raw);
  const given = list(source.settings?.categories).map((entry) => oneLine(entry, 40)).filter(Boolean);
  const categories = [...new Set(given.length ? given : DEFAULT_CATEGORIES)].slice(0, 20);
  const sorts = categories.join("\n");
  const possessions = settledThings(withIds(list(source.possessions).map((entry) => asIs.possession(entry, sorts)).filter(Boolean).slice(0, CHARACTER_MOST.possessions), "item"));
  const outfits = normalizeOutfits(source.outfits, possessions), look = asIs.look(source.appearance);
  return {
    businesses: businessesIn(source),
    possessions,
    // Clothes he has saved to put on together (runtime/belongings.js).
    ...(outfits.length ? { outfits } : {}),
    body: text(source.body, CHARACTER_MOST.body),
    ...(looksRating(source.looks) ? { looks: looksRating(source.looks) } : {}),
    // How he looks, field by field (appearance.js).
    ...(look ? { appearance: look } : {}),
    born: bornDate(source.born),
    // The day he stopped growing older (ages.js ageNow), only where he has.
    ...(bornDate(source.stopped) ? { stopped: bornDate(source.stopped) } : {}),
    // What he has built in his workshop (workshopRecords.js), in a game where he builds.
    ...buildsKept(source),
    // His suits, a Workshop build in each slot, and the one he wears (suits.js).
    ...(suitsOf(source).length ? { suits: suitsOf(source), suitOn: suitWorn(source)?.id || "" } : {}),
    // The AIs he built and the job each does (ais.js).
    ...(mindsSettled(aisOf(source), source.builds).length ? { ais: mindsSettled(aisOf(source), source.builds) } : {}),
    ...(Number(source.aisMade) > 0 || mindsSettled(aisOf(source), source.builds).length < aisOf(source).length ? { aisMade: aisMadeOf(source) } : {}),
    powers: withIds(list(source.powers).map(asIs.power).filter(Boolean).slice(0, CHARACTER_MOST.powers), "power"),
    identities: identitiesIn(source),
    // Who gets him out when the police have him, by name: one of his people (standoff.js). None: an ordinary lawyer.
    ...(oneLine(source.lawyer, 100) ? { lawyer: oneLine(source.lawyer, 100) } : {}),
    // The identity he is wearing now (its id), or "" for himself.
    wearing: oneLine(source.wearing, 60),
    // The cash he has on him, apart from his bank (his Fortune): never below nothing.
    cash: cents(Math.max(0, Number(source.cash) || 0)),
    studies: withIds(upTo("studies", list(source.studies).map(asIs.study).filter(Boolean), (study) => ["finished", "dropped out"].includes(study.status)), "study"),
    jobs: withIds(upTo("jobs", list(source.jobs).map(asIs.job).filter(Boolean), (job) => ["left", "fired"].includes(job.status)), "job"),
    // The Warlord's Ledger (runtime/warlordsLedgerRecords.js): the Blood Roll of his enemies, and the turf he holds.
    rivals: withIds(upTo("rivals", list(source.rivals).map(asIs.rival).filter(Boolean), (rival) => ["broken", "bowed", "ended"].includes(rival.status)), "rival"),
    turf: withIds(upTo("turf", list(source.turf).map(asIs.turf).filter(Boolean), (one) => one.status === "lost"), "turf"),
    // The Paragon's Ledger (runtime/paragonsLedgerRecords.js): what he brings to the world, and his movements.
    gifts: withIds(list(source.gifts).map(asIs.gift).filter(Boolean).slice(0, CHARACTER_MOST.gifts), "gift"),
    movements: withIds(list(source.movements).map(asIs.movement).filter(Boolean).slice(0, CHARACTER_MOST.movements), "movement"),
    places: withIds(list(source.places).map(asIs.place).filter(Boolean).slice(-CHARACTER_MOST.places), "place"),
    regular: withIds(list(source.regular).map(asIs.regular).filter(Boolean).slice(0, CHARACTER_MOST.regular), "regular"),
    health: {
      condition: oneLine(source.health?.condition, 300),
      injuries: withIds(list(source.health?.injuries).map(asIs.injury).filter(Boolean).slice(0, CHARACTER_MOST.injuries), "injury"),
    },
    ledger: list(source.ledger).map(asIs.ledgerLine).filter(Boolean).slice(-CHARACTER_MOST.ledger),
    // What he has earned that is taxed and not yet taxed (settleTaxes).
    ...(Number(source.taxable) > 0 ? { taxable: cents(Number(source.taxable)) } : {}),
    // His month so far, waiting for the 1st, what he couldn't pay and the tax he couldn't pay (payday.js).
    ...(monthRows(source.month).length ? { month: monthRows(source.month) } : {}),
    ...(debtRows(source.debts).length ? { debts: debtRows(source.debts) } : {}),
    ...(Number(source.taxOwed) > 0 ? { taxOwed: cents(Number(source.taxOwed)) } : {}),
    ...(source.owing === true ? { owing: true } : {}),
    settings: {
      fortuneStat: fortuneStatIn(source),
      // No hangover the day after he was very drunk (taking.js hungover).
      ...(source.settings?.noHangover === true ? { noHangover: true } : {}),
      categories,
      // How much his properties' values grow a year, a percent (runtime/property.js): the scenario's, 0 by default.
      ...(Number.isFinite(Number(source.settings?.propertyGrowth)) && Number(source.settings?.propertyGrowth) !== 0 ? { propertyGrowth: Math.max(-50, Math.min(100, Number(source.settings.propertyGrowth))) } : {}),
      // The country he lives in, where he has moved (person.js withHome): whose tax he pays, and whose people his apps find.
      ...(oneLine(source.settings?.country, 120) ? { country: oneLine(source.settings.country, 120) } : {}),
      // Tax, percent (his country's where unset, countryLife.js; 0 for none): on his companies' profits, and on what he earns.
      ...(source.settings?.taxCompany !== undefined && source.settings?.taxCompany !== "" && Number.isFinite(Number(source.settings.taxCompany)) ? { taxCompany: Math.max(0, Math.min(90, Number(source.settings.taxCompany))) } : {}),
      ...(source.settings?.taxPersonal !== undefined && source.settings?.taxPersonal !== "" && Number.isFinite(Number(source.settings.taxPersonal)) ? { taxPersonal: Math.max(0, Math.min(90, Number(source.settings.taxPersonal))) } : {}),
    },
  };
};
export const emptyCharacter = () => normalizeCharacter({});
// The identity he is wearing, or null: only one of his, and never a burned one.
export const wornIdentity = (character) => {
  const c = normalizeCharacter(character);
  return c.wearing ? c.identities.find((identity) => identity.id === c.wearing && identity.status !== "burned") || null : null;
};
// Whose a business he buys or starts now is ("The Emperor pays and owns it", HazePURPLEx, 2026-12-27): whoever is named, himself where that is
// him ("him": ""), and where nobody is, the identity he is wearing, whose bank then pays.
const HIMSELF = /^(him|himself|he|his|his own|me|myself|mine|the player)$/i;
export const businessOwner = (character, owner = "") => {
  const said = String(owner ?? "").trim();
  return HIMSELF.test(said) ? "" : said && !/^(none|-)$/i.test(said) ? said : wornIdentity(character)?.name || "";
};
// The identity a record is held by (its heldBy names one of his), or null: then it is the identity's, not his.
export const holderOf = (character, record) => {
  const held = oneLine(record?.heldBy, 100);
  if (!held) return null;
  return identitiesIn(character).find((identity) => same(identity.name, held)) || null;
};
const his = (c, record) => !holderOf(c, record);
// What an identity holds and earns: { businesses, possessions, income, upkeep } (a year), its own.
export const identityHoldings = (character, identity) => {
  const c = normalizeCharacter(character);
  const mine = (record) => same(record.heldBy, identity?.name);
  const businesses = c.businesses.filter(mine);
  const possessions = c.possessions.filter(mine);
  return {
    businesses,
    possessions,
    income: cents(businesses.filter((business) => PAYING.has(business.status) && !business.account).reduce((sum, business) => sum + (business.income * business.stake) / 100, 0)),
    upkeep: cents(possessions.reduce((sum, item) => sum + (Number(item.upkeep) || 0), 0)),
  };
};
// The character with `name`'s account moved by `delta` (never below nothing), and a ledger line. { character, moved }. `line.own`: money of his own moved
// into it, which it hasn't earned.
const withIdentityMoney = (c, name, delta, line) => {
  const identity = c.identities.find((entry) => same(entry.name, name));
  if (!identity || !delta) return { character: c, moved: 0 };
  const after = cents(Math.max(0, identity.fortune + delta));
  const moved = cents(after - identity.fortune);
  if (!moved) return { character: c, moved: 0 };
  const identities = c.identities.map((entry) => (entry === identity ? { ...entry, fortune: after } : entry));
  return { character: withLedger({ ...c, identities }, { date: line.date, text: `${identity.name}: ${line.text}`, amount: 0, ...(moved > 0 && !line.own ? { theirs: moved, of: identity.id } : moved < 0 && !line.own ? { gave: cents(-moved), of: identity.id } : {}) }), moved };
};
// A company of his by its name, its ending however written ("Ltd", "Limited"): one keeping its own account.
const firmOf = (value) => fold(value).replace(/[.,]/g, "").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g, "").replace(/\s+/g, " ").trim();
export const companyAccountOf = (character, name) => { const wanted = firmOf(name); return businessesIn(character).find((b) => b.account && firmOf(b.name) && firmOf(b.name) === wanted) || null; };
// The character with a company's account moved by `delta` (never below nothing), a line in its books. { character, moved }.
const withCompanyMoney = (c, name, delta, line) => {
  const company = c.businesses.find((b) => (b.account || (delta < 0 && b.bank > 0)) && firmOf(b.name) === firmOf(name));
  if (!company || !delta) return { character: c, moved: 0 };
  const after = cents(Math.max(0, company.bank + delta));
  const moved = cents(after - company.bank);
  if (!moved) return { character: c, moved: 0 };
  const books = [...(company.books || []), { date: line.date || "", text: oneLine(line.text, 160), amount: moved }].slice(-COMPANY_BOOKS_MOST);
  // Its trading (line.taxable: takings, costs, salaries, upkeep, rent) counts to its taxed profit (settleTaxes); money
  // between it and him, buying, selling and mortgages do not.
  const taxable = line.taxable ? { taxable: cents((company.taxable || 0) + moved) } : {};
  return { character: { ...c, businesses: c.businesses.map((b) => (b === company ? { ...b, bank: after, books, ...taxable } : b)) }, moved };
};
// Whether the dock shows the sheet: a game that keeps one, or whose player has a Fortune stat to keep it with.
export const showsCharacter = (world) => {
  if (keepsCharacter(world)) return true;
  const key = normalizeCharacter(world?.character).settings.fortuneStat;
  return Boolean(key) && Object.values(world?.countryStats || {}).some((stats) => stats?.customStats && key in stats.customStats);
};
export const keepsCharacter = (world) => {
  const c = normalizeCharacter(world?.character);
  return Boolean(c.businesses.length || c.possessions.length || c.studies.length || c.jobs.length || c.regular.length || c.body || c.born || c.powers.length || c.identities.length || c.rivals.length || c.turf.length || c.gifts.length || c.movements.length || c.health.condition || c.health.injuries.length);
};

// --- Money ------------------------------------------------------------------------------------

// His yearly take from his businesses: each paying business's income at his stake.
// What he is worth, all told ("total wealth on the Wealth tab", HazePURPLEx, 2026-12-09): his Fortune, his share of
// every business still his (its value at his stake), and what his possessions are worth (each item's value times how
// many he has). { fortune, businesses, possessions, total }; fortune 0 where the game keeps none.
// Which company of his each sits under, among `businesses`: Map(record -> record or null). Only one in the same name
// counts (one held by a secret identity is never part of a company in his own), and a loop is no parent.
export const parentsAmong = (businesses) => {
  const named = (child) => (firmOf(child.parent) ? businesses.find((b) => b !== child && firmOf(b.name) === firmOf(child.parent) && firmOf(b.heldBy) === firmOf(child.heldBy)) : null) || null;
  return new Map(businesses.map((b) => {
    const seen = new Set([b]);
    for (let up = named(b); up; up = named(up)) {
      if (seen.has(up)) return [b, null];
      seen.add(up);
    }
    return [b, named(b)];
  }));
};
// The holder's own share of each of them, 0 to 1, through the companies above it: 90% of a company that is all his
// holding's, which is 80% his, is 72%. Map(record -> share).
export const sharesAmong = (businesses) => {
  const parentOf = parentsAmong(businesses);
  return new Map(businesses.map((b) => { let share = b.stake / 100; for (let up = parentOf.get(b); up; up = parentOf.get(up)) share *= up.stake / 100; return [b, share]; }));
};
// Who sells or buys shares in a company of his, where another of his holds it and keeps an account: that one; null: him.
export const holderFirmOf = (character, name) => {
  const live = normalizeCharacter(character).businesses.filter((b) => !["sold", "closed"].includes(b.status));
  const firm = live.find((b) => firmOf(b.name) === firmOf(name));
  const up = firm ? parentsAmong(live).get(firm) : null;
  return up?.account ? up : null;
};
// What companies are worth to whoever holds them: the top ones, each worth what it owns (withHoldingWorths), so one
// under another is never added again.
export const worthAmong = (businesses) => { const parentOf = parentsAmong(businesses); return cents(businesses.reduce((sum, b) => sum + (parentOf.get(b) ? 0 : (b.value * b.stake) / 100), 0)); };
export const netWorthOf = (character, fortune = null) => {
  const c = withHoldingWorths(character);
  const firms = c.businesses.filter((b) => his(c, b) && b.status !== "sold" && b.status !== "closed");
  const businesses = worthAmong(firms);
  const shares = sharesAmong(firms);
  // A property counts at what it is worth less what is still owed on it (runtime/property.js); a company's is its own.
  const possessions = cents(c.possessions.filter((item) => his(c, item) && !companyHolderOf(c, item)).reduce((sum, item) => sum + item.value * item.quantity - (item.owed || 0), 0));
  const bank = Number.isFinite(Number(fortune)) && fortune !== null ? Number(fortune) : 0;
  // His companies' accounts, at his stake.
  const accounts = cents(firms.filter((b) => b.bank > 0).reduce((sum, b) => sum + b.bank * shares.get(b), 0));
  return { fortune: cents(bank), cash: c.cash, businesses, accounts, possessions, total: cents(bank + c.cash + businesses + accounts + possessions) };
};
// The same with the businesses he owns himself, which are on no sheet: what he is worth in all.
export const worthWith = (worth, own) => (own > 0 ? { ...worth, businesses: cents(worth.businesses + own), total: cents(worth.total + own) } : worth);
// (His data centres with it: net/kept.js. What the AI is told he is worth, below, leaves them out, as it is told nothing of the Net yet.)
export const withCentres = (worth, centres) => (centres > 0 ? { ...worth, centres, total: cents(worth.total + centres) } : worth);
export const worthOf = (world, player = "", { date = "", fortune = fortuneOf(world, player) } = {}) => withCentres(worthWith(netWorthOf(world?.character, fortune), hisOwnBusinesses(world, player, { date }).worth), centresWorth(world));
// (Each sum below is worked out on a sheet tidied once: `…In`. By itself, on whatever it is given.)
export const yearlyIncome = (character) => incomeIn(normalizeCharacter(character));
const incomeIn = (c) => cents(c.businesses
  .filter((business) => PAYING.has(business.status) && !business.cash && !business.account && his(c, business))
  .reduce((sum, business) => sum + (business.income * business.stake) / 100, 0));
// Who runs what for him ("she keeps messaging me about stuff, shouldn't the CEO handle the issues?", HazePURPLEx,
// 2026-12-16): a paid director in one of the roles (ventures.js DIRECTOR_ROLES) of a company with its own account runs
// that part of it herself. Each, as the story is told them; [] for none.
export const delegatesOf = (character, player = "") => normalizeCharacter(character).businesses
  .filter((b) => b.account && !["closed", "sold"].includes(b.status))
  .flatMap((b) => list(b.directors).filter((d) => !isHim(d, player) && d.salary > 0 && directorJob(d)).map((d) => ({ name: d.name, role: d.role, company: b.name })));
// His companies' staff take its problems to whoever runs it; terms agreed with her stand.
export const DELEGATES_STAFF_RULE = "His companies' staff take its problems to whoever runs that part of it, not to him. Where the terms agreed with her say what she must bring him, those terms stand, and he can change them.";
export const DELEGATION_RULE = "A director he pays to run part of one of his companies (its CEO, or its CMO, CFO, CTO or COO for theirs) handles it herself, day to day: its staff, customers, suppliers, problems and press. She makes those calls and they are told as done by her. She texts, calls or comes to him only for what its owner must decide (selling it or a stake in it, money beyond what its account holds, a crisis that could close it or reach him personally), when he asks, or for her own reasons as a person; never to report in, ask permission for her own job, or hand him its everyday problems.";
// Her line, for what someone texting or speaking as her is told: "" unless she runs part of one of his companies.
export const delegateLine = (character, name, player = "") => {
  const runs = delegatesOf(character, player).filter((d) => same(d.name, name));
  return runs.length ? `${runs.map((d) => `${d.name} is ${d.role} of ${d.company}`).join("; ")}. ${DELEGATION_RULE}` : "";
};
// What his companies pay him a year as their director (from their own accounts).
// What comes in and goes out a year, all of it: his businesses, jobs, regular money and salaries in; upkeep and regular
// costs out (the phone's Bank app counted neither rent nor salary: HazePURPLEx, 2026-12-15). `press`: his press officer's
// salary, kept with his deals (press.js), who left before he was warned (BUGS.md B-21). `units`: what the units he made cost to keep
// (units.js keepAYear). `seats`: what his seats pay him (seatPay.js). `own`: what the businesses he owns himself bring and take (ventures.js hisOwnBusinesses), which the Overview and
// the Bank left out, so that he was broke within a month on one screen and rich on the next (BUGS.md B-64). `given`: what those who follow a religion of his
// give, untaxed (religions/religions.js). { in, out }
// `trading`: what his trading AIs earn him (ais.js aiTakings), taxed like the rest. `date`: the day it is asked on. A job not begun yet, and regular money not begun or over, are left out, as the skips leave them out (GitHub report 228).
export const yearlyMoney = (character, player = "", { press = 0, units = 0, own = null, space = null, seats = 0, given = 0, trading = 0, date = "" } = {}) => {
  const c = normalizeCharacter(character), regular = regularIn(c, date), made = (own?.in || 0) + (space?.in || 0), lost = (own?.out || 0) + (space?.out || 0);
  const income = incomeIn(c), pay = payIn(c, date), salary = salaryIn(c, player) + seats + trading, lettings = lettingsIn(c), tax = taxOn(c, income + pay + salary + lettings, (own?.in || 0) - (own?.out || 0), (space?.in || 0) - (space?.out || 0));
  return { in: income + pay + regular.in + salary + lettings + given + made, out: upkeepIn(c) + regular.out + mortgagesIn(c) + tax + press + units + lost, tax };
};
// His income tax a year, as the skips take it (settleTaxes): on his businesses, jobs, salaries and rent with what the businesses he owns himself
// make or lose (`own`), and on what space leaves him after its costs, which is taxed by itself (`space`: a loss there takes nothing off the rest).
const taxOn = (c, earned, own = 0, space = 0) => {
  const rate = ratesIn(c.settings).personal;
  return rate > 0 ? cents(((Math.max(0, earned + own) + Math.max(0, space)) * rate) / 100) : 0;
};
export const yearlySalary = (character, player = "") => salaryIn(normalizeCharacter(character), player);
const salaryIn = (c, player) => cents(c.businesses
  .filter((b) => b.account && !["closed", "sold"].includes(b.status) && !b.heldBy)
  .reduce((sum, b) => sum + list(b.directors).filter((d) => isHim(d, player)).reduce((total, d) => total + (d.salary || 0), 0), 0));
// What his cash businesses pay him a year (business.cash), in cash: his own, or one identity's (`identity`).
export const yearlyCashIncome = (character, identity = null) => {
  const c = normalizeCharacter(character);
  return cents(c.businesses.filter((business) => PAYING.has(business.status) && business.cash && (identity ? same(business.heldBy, identity.name) : his(c, business)))
    .reduce((sum, business) => sum + (business.income * business.stake) / 100, 0));
};
// What his possessions cost him a year to keep (their upkeep).
export const yearlyUpkeep = (character) => upkeepIn(normalizeCharacter(character));
const upkeepIn = (c) => {
  return cents(c.possessions.filter((item) => his(c, item) && !companyHolderOf(c, item) && !premisesPayerOf(c, item)).reduce((sum, item) => sum + (Number(item.upkeep) || 0), 0));
};
// The company of his that holds an item on its own account ("held by: Halden Holdings Ltd"), or null.
export const companyHolderOf = (character, item) => (item?.heldBy && !holderOf(character, item) ? companyAccountOf(character, item.heldBy) : null);
// The company of his that pays a property's way as its premises (usedBy, paidBy): its upkeep, and its rent to him where
// it is let; none where an identity or a company holds it (they pay its way already), or none with an account uses it.
export const premisesPayerOf = (character, item) => {
  if (!item?.usedBy || holderOf(character, item) || companyHolderOf(character, item)) return null;
  return companyAccountOf(character, item.paidBy || item.usedBy);
};
// Each property's paying company worked out again (paidBy): the company that uses it, or the company that owns the
// venture that uses it (`ventures`, the world's ventures record), so it follows a venture sold to another company.
export const withPremisesPayers = (character, ventures = null) => {
  const c = normalizeCharacter(character);
  const owned = new Map(list(ventures?.ventures).map((venture) => [fold(venture?.name), oneLine(venture?.owner, 100)]));
  let changed = false;
  const possessions = c.possessions.map((item) => {
    if (!item.usedBy) return item;
    const company = companyAccountOf(c, item.usedBy) || (owned.get(fold(item.usedBy)) ? companyAccountOf(c, owned.get(fold(item.usedBy))) : null);
    const paidBy = company?.name || "";
    if ((item.paidBy || "") === paidBy) return item;
    changed = true;
    const { paidBy: _was, ...rest } = item;
    return paidBy ? { ...rest, paidBy } : rest;
  });
  return changed ? normalizeCharacter({ ...c, possessions }) : c;
};
// The rent he is paid a year for the properties he holds himself (runtime/property.js).
export const yearlyLettings = (character) => lettingsIn(normalizeCharacter(character));
const lettingsIn = (c) => {
  return cents(c.possessions.filter((item) => item.let && his(c, item) && !companyHolderOf(c, item)).reduce((sum, item) => sum + item.let, 0));
};
// What his own mortgages take a year, at their monthly payments.
export const yearlyMortgages = (character) => mortgagesIn(normalizeCharacter(character));
const mortgagesIn = (c) => {
  return cents(c.possessions.filter((item) => item.owed && item.payment && his(c, item) && !companyHolderOf(c, item)).reduce((sum, item) => sum + item.payment * 12, 0));
};
// The home he lives in himself (not one of his identities'), or null.
export const livingHomeOf = (character) => {
  const c = normalizeCharacter(character);
  return c.possessions.find((item) => item.home && !holderOf(c, item)) || null;
};
// The world with his Schedule's home moved to his new home, where his sheet's home changed from `before` to `after`.
export const withHomeFollowed = (world, before, after) => {
  const home = livingHomeOf(after);
  const was = livingHomeOf(before);
  // One out at sea goes by its own name: "lives in Haze Island", not "in Off Cork" (placeProperty.js).
  const called = (item) => (item?.near ? item.name : item?.location || item?.name);
  // Sold, given away or lost, a home out at sea leaves its name in his diary, which no map knows: he and "Find me" were
  // gone (BUGS.md B-39). He is back where he lived when his country was last set (person.js `at`), so losing an island
  // moves him to no other country; else in the country he lives in, or at the town it was off.
  if (!home && was?.near && same(world?.schedule?.settings?.home, was.name)) {
    const at = oneLine(world.person?.at, 120);
    return { ...world, schedule: withScheduleHome(world.schedule, at && !same(at, was.name) ? at : oneLine(world.person?.home, 120) || was.near) };
  }
  if (!home || (was?.id === home.id && called(was) === called(home)) || (!world?.schedule && !world?.person)) return world;
  // (And his person told where he lived till now, for the country he moves to: person.js withHome. A game a few days old
  // keeps no schedule yet.)
  const lived = world.schedule?.settings?.home || was?.location || world.person?.home || "";
  return { ...world, schedule: withScheduleHome(world.schedule, called(home)), ...(world.person && !world.person.at && lived ? { person: { ...world.person, at: lived } } : {}) };
};
// His sheet with where he lived till now kept on a new home he has not put on the map yet: his marker stays there until he
// does ("your icon stays where it was", HazePURPLEx's plan, 2026-12-22).
export const withStay = (before, after) => {
  const home = livingHomeOf(after);
  const was = livingHomeOf(before);
  if (!home || home.stay || spotOf(home) || !was || was.id === home.id) return after;
  const pinned = list(before?.places).find((place) => same(place.name, was.name));
  const stay = spotOf(was) || spotOf(pinned) || spotOf(was.stay);
  return stay ? { ...after, possessions: after.possessions.map((item) => (item.id === home.id ? { ...item, stay } : item)) } : after;
};
// What was in a property he no longer has goes with him: a thing that says no place is at his home, wherever that is (HazePURPLEx, 2026-12-25;
// BUGS.md B-177). A thing is in it where its place is the property's own name, or says nothing its name and town don't ("His room in Hackney" of
// the "Rented room in a shared house in Hackney") and more than the town, and names no other property of his.
export const withThingsAlong = (before, after) => {
  const kept = new Set(list(after?.possessions).map((item) => item.id)), gone = list(before?.possessions).filter((item) => isProperty(item) && !item.heldBy && !kept.has(item.id));
  if (!gone.length) return after;
  const words = (text) => fold(text).split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 3), left = after.possessions.filter(isProperty);
  const inIt = (home, place) => { const name = new Set(words(home.name)), town = new Set(words(home.location)), said = words(place); return same(place, home.name) || (said.length > 0 && said.every((word) => name.has(word) || town.has(word)) && said.some((word) => name.has(word) && !town.has(word))); };
  return { ...after, possessions: after.possessions.map((item) => (item.location && !isProperty(item) && !left.some((home) => same(item.location, home.name)) && gone.some((home) => inIt(home, item.location)) ? { ...item, location: "" } : item)) };
};
// And the other way: his Schedule's home set to a property of his by its name ("[SCHEDULE] home set | where: Hackney
// flat") makes it the one he lives in on his sheet too, or the two would name different homes (BUGS.md B-27). `was`: his
// Schedule's home before the line. A place that is no property of his, or two of one name, changes nothing here.
export const withHomeNamed = (world, was) => {
  const place = world?.schedule?.settings?.home;
  if (!place || same(place, was) || !world?.character) return world;
  const c = normalizeCharacter(world.character);
  const named = c.possessions.filter((item) => isProperty(item) && !item.heldBy && same(item.name, place));
  if (named.length !== 1 || named[0].home) return world;
  return { ...world, character: withStay(c, normalizeCharacter({ ...c, possessions: c.possessions.map((item) => (item === named[0] ? { ...item, home: true } : item.home && !holderOf(c, item) ? { ...item, home: false } : item)) })) };
};
// A property saved from its card on the Properties tab: its mortgage's monthly payment worked out again when what is
// owed, the rate or the years changed; one home at a time, as a line keeps it (applyCharacterOps).
export const withPropertyEdit = (character, values, initial = {}) => {
  const mortgage = ["owed", "rate", "years"].some((key) => String(values?.[key] ?? "") !== String(initial?.[key] ?? ""));
  const record = { ...values, ...(mortgage ? { payment: undefined } : {}) };
  let c = withCharacterRecord(character, "possessions", record);
  if (yes(record.home)) {
    const saved = c.possessions.find((item) => (record.id ? item.id === record.id : same(item.name, record.name)));
    if (saved) c = normalizeCharacter({ ...c, possessions: c.possessions.map((item) => (item !== saved && item.home ? { ...item, home: false } : item)) });
  }
  // Somebody lives in one place: taken off any other property of his.
  const here = c.possessions.find((item) => (record.id ? item.id === record.id : same(item.name, record.name)));
  const live = new Set(residentsOf(here).map(fold));
  if (live.size) c = normalizeCharacter({ ...c, possessions: c.possessions.map((item) => (item === here || !item.residents ? item : { ...item, residents: residentsOf(item).filter((name) => !live.has(fold(name))).join(", ") })) });
  return withStay(normalizeCharacter(character), c);
};
// A finished project of his that was work on one of his properties ("Work done on a property", HazePURPLEx, 2026-12-15):
// the property it names (`property`), or the one of his whose name its own name holds ("Fabrication bay at the Hackney
// flat"), gains it among its features and its value goes up by what it adds (`adds`, else what was spent on it). Once:
// a feature it already has is left alone, as a property he no longer has is. { character, note }.
export const withProjectOnProperty = (character, project) => {
  const c = normalizeCharacter(character);
  const name = oneLine(project?.name, 120);
  if (!name) return { character: c, note: "" };
  const said = fold(project?.property || "");
  const words = (text) => ` ${fold(text).replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  const item = (said ? c.possessions.find((entry) => fold(entry.name) === said) : null)
    || c.possessions.filter((entry) => isProperty(entry) && fold(entry.name).length >= 4 && words(name).includes(words(entry.name))).sort((a, b) => b.name.length - a.name.length)[0];
  if (!item || list(item.features).some((feature) => fold(feature) === fold(name))) return { character: c, note: "" };
  const adds = Math.max(0, Math.round(Number(project?.adds) || Number(project?.spent) || 0));
  const possessions = c.possessions.map((entry) => (entry === item ? normalizePossession({ ...entry, features: [...list(entry.features), name], value: cents(entry.value + adds) }, c.settings.categories) : entry));
  return { character: normalizeCharacter({ ...c, possessions }), note: `${item.name} gains ${name}${adds ? ` (worth ${money(adds)} more)` : ""}` };
};
// What a mortgage stands at after `days` of it, `due` and `made` of it paid: its fields that moved. (Years and months behind to a day's worth: to the
// hundredth and the tenth, a single day's skip rounded both away, and he was never behind.)
const mortgageAfter = (item, { days, due, made, interest }) => {
  const owed = owedAfter(item.owed, item.rate * interest, days, made);
  return owed <= 1 ? { owed: 0, rate: undefined, years: undefined, payment: undefined, arrears: undefined }
    : { owed, years: Math.max(0, Math.round((item.years - days / 365) * 1e5) / 1e5), arrears: due > made ? Math.round(((due - made) / item.payment) * 1000) / 1000 : undefined };
};
// A time skip's property, apart from his own rent in and his own mortgages, which wait for the payday (monthClosed): an identity's or a
// company's mortgage from its account, interest added and what was paid taken off, months short kept as arrears; its letting rent paid into
// its account, and a company's upkeep out of it; and every property's value grown by its rate (runtime/property.js). { character, changed }.
// `interest`: what part of it he is charged, the more he is trusted (yourStats.js): the payment stays, and he is done with it sooner.
// (Of each: less where a woman of his in money is, moneyDoors.js.)
const settleProperties = (character, { days, to, interest = () => 1 }) => {
  let c = character;
  if (!days) return { character: c, changed: false };
  const scenarioGrowth = Number(c.settings.propertyGrowth) || 0;
  const updates = new Map();
  const start = c;
  for (const item of c.possessions) {
    const identity = holderOf(c, item);
    const company = identity ? null : companyHolderOf(c, item);
    const next = {};
    if (item.let && (identity || company)) {
      const rent = cents((item.let * days) / 365);
      c = identity ? withIdentityMoney(c, identity.name, rent, { date: to, text: `rent from ${item.name}, ${daysSaid(days)}` }).character
        : withCompanyMoney(c, company.name, rent, { date: to, text: `Rent from ${item.name}, ${daysSaid(days)}`, taxable: true }).character;
    }
    if (company && item.upkeep) c = withCompanyMoney(c, company.name, -cents((item.upkeep * days) / 365), { date: to, text: `Upkeep: ${item.name}, ${daysSaid(days)}`, taxable: true }).character;
    // A business's premises: its company pays the upkeep, and the rent to him where it is let (he is paid it as his
    // own letting, yearlyLettings).
    const premises = premisesPayerOf(c, item);
    if (premises && item.upkeep) c = withCompanyMoney(c, premises.name, -cents((item.upkeep * days) / 365), { date: to, text: `Upkeep: ${item.name}, ${daysSaid(days)}`, taxable: true }).character;
    if (premises && item.let) c = withCompanyMoney(c, premises.name, -cents((item.let * days) / 365), { date: to, text: `Rent from the company for ${item.name}, ${daysSaid(days)}`, taxable: true }).character;
    if (item.owed && item.payment && (identity || company)) {
      const due = cents((item.payment * 12 * days) / 365 + (item.arrears || 0) * item.payment);
      const done = identity ? withIdentityMoney(c, identity.name, -due, { date: to, text: `mortgage on ${item.name}, ${daysSaid(days)}` })
        : withCompanyMoney(c, company.name, -due, { date: to, text: `Mortgage on ${item.name}, ${daysSaid(days)}` });
      c = done.character;
      Object.assign(next, mortgageAfter(item, { days, due, made: cents(-done.moved), interest: interest(item) }));
    }
    if (isProperty(item) && item.value > 0) {
      const value = grownValue(item.value, item.growth ?? scenarioGrowth, days);
      if (value !== item.value) next.value = value;
    }
    if (Object.keys(next).length) updates.set(item.id || item.name, next);
  }
  if (!updates.size) return { character: c, changed: c !== start };
  c = { ...c, possessions: c.possessions.map((item) => (updates.has(item.id || item.name) ? normalizePossession({ ...item, ...updates.get(item.id || item.name) }, c.settings.categories) : item)) };
  return { character: c, changed: true };
};
// What the businesses pay him from one date to another: { amount, days }.
export const incomeFor = (character, from, to) => {
  if (!isGameDate(from) || !isGameDate(to)) return { amount: 0, days: 0 };
  const days = Math.max(0, diffGameDays(from, to));
  return { amount: cents((yearlyIncome(character) * days) / 365), days };
};
// What his jobs pay a year (the ones he is working), and their wages for the days from `from` to `to`, a job counted
// from the day he started it: { amount, days, jobs: [{ name, amount, days }] }.
export const yearlyPay = (character, date = "") => payIn(normalizeCharacter(character), date);
// Whether what runs from one day until another (either may be unknown) runs on `date`; with no `date` asked for, always.
const runsOn = (date, from, until = "") => !isGameDate(date) || !((isGameDate(from) && diffGameDays(date, from) > 0) || (isGameDate(until) && diffGameDays(date, until) <= 0));
// A job of his that is begun by that day, and pays.
export const jobBegun = (job, date = "") => job?.status === "working" && runsOn(date, job.started);
const payIn = (c, date = "") => cents(c.jobs.filter((job) => jobBegun(job, date)).reduce((sum, job) => sum + (Number(job.pay) || 0), 0));
export const wagesFor = (character, from, to) => {
  if (!isGameDate(from) || !isGameDate(to)) return { amount: 0, days: 0, jobs: [] };
  const span = Math.max(0, diffGameDays(from, to));
  const jobs = normalizeCharacter(character).jobs.filter((job) => job.status === "working" && job.pay > 0).map((job) => {
    const begun = job.started && diffGameDays(from, job.started) > 0 ? job.started : from;
    const days = Math.max(0, Math.min(span, diffGameDays(begun, to)));
    return { name: job.name, amount: cents((job.pay * days) / 365), days };
  }).filter((job) => job.amount > 0);
  return { amount: cents(jobs.reduce((sum, job) => sum + job.amount, 0)), days: span, jobs };
};
// His regular money a year: { in, out }.
export const yearlyRegular = (character, date = "") => regularIn(normalizeCharacter(character), date);
const regularIn = (c, date = "") => {
  const sum = (kind) => cents(c.regular.filter((entry) => entry.kind === kind && entry.amount > 0 && runsOn(date, entry.from, entry.until)).reduce((total, entry) => total + entry.amount * regularTimes(entry.every), 0));
  return { in: sum("income"), out: sum("cost") };
};
// What his regular money comes to from one date to another, each entry over the days it ran: { lines: [{ name, kind,
// amount (signed), days }], in, out }.
export const regularFor = (character, from, to) => {
  if (!isGameDate(from) || !isGameDate(to) || !(diffGameDays(from, to) > 0)) return { lines: [], in: 0, out: 0 };
  const lines = normalizeCharacter(character).regular.filter((entry) => entry.amount > 0).map((entry) => {
    const start = entry.from && diffGameDays(from, entry.from) > 0 ? entry.from : from;
    const end = entry.until && diffGameDays(entry.until, to) > 0 ? entry.until : to;
    const days = Math.max(0, diffGameDays(start, end));
    const sum = cents((entry.amount * regularTimes(entry.every) * days) / 365);
    return { name: entry.name, kind: entry.kind, amount: entry.kind === "income" ? sum : -sum, days };
  }).filter((line) => line.amount);
  return { lines, in: cents(lines.filter((line) => line.amount > 0).reduce((total, line) => total + line.amount, 0)), out: cents(lines.filter((line) => line.amount < 0).reduce((total, line) => total - line.amount, 0)) };
};
// The world with `delta` added to the player's Fortune stat (where the scenario has it): { world, fortune }.
export const withFortune = (world, player, delta, fortuneStat = "fortune") => {
  // The person the player plays keeps his Fortune in his own record where it has that stat (runtime/person.js).
  if (fortuneStat && personStatRow(world?.person, fortuneStat)) {
    const now = personStatValue(world, fortuneStat) ?? 0;
    if (!delta) return { world, fortune: now };
    const done = withPersonStat(world, fortuneStat, cents(now + delta));
    return { world: done.world, fortune: done.after };
  }
  const stats = world?.countryStats?.[player];
  if (!fortuneStat || !stats?.customStats || !(fortuneStat in stats.customStats) || !delta) return { world, fortune: stats?.customStats?.[fortuneStat] ?? null };
  const fortune = cents((Number(stats.customStats[fortuneStat]) || 0) + delta);
  return { world: { ...world, countryStats: { ...world.countryStats, [player]: { ...stats, customStats: { ...stats.customStats, [fortuneStat]: fortune } } } }, fortune };
};
export const fortuneOf = (world, player) => {
  const key = fortuneStatIn(world?.character);
  if (key && personStatRow(world?.person, key)) return personStatValue(world, key) ?? 0;
  const value = world?.countryStats?.[player]?.customStats?.[key];
  return Number.isFinite(Number(value)) ? Number(value) : null;
};
// Whose money he spends now: his own, or while he is one of his identities that man's (identityTab.jsx: "What you buy, spend and earn now is his").
// { name: "" for himself, bank (null where the game keeps none), cash }. `name` is what withMoneyOut and withMoneyIn take as `from` and `to`.
export const purseOf = (world, player) => {
  const worn = wornIdentity(world?.character);
  return worn ? { name: worn.name, bank: worn.fortune, cash: worn.cash || 0 } : { name: "", bank: fortuneOf(world, player), cash: normalizeCharacter(world?.character).cash };
};
const withLedger = (character, line) => ({ ...character, ledger: [...character.ledger, line].slice(-CHARACTER_MOST.ledger) });

// --- Changes ------------------------------------------------------------------------------------
//
//   [CHARACTER] item add | name: Black Charger | category: Vehicles | location: Rosehaven garage | value: 750000 | price: 750000
//   [CHARACTER] business update | name: Rose Media | income: 40m | status: growing
//   [CHARACTER] injury add | what: cracked rib | heals: 2016-02-10
//   [CHARACTER] health set | condition: tired but whole
//   [CHARACTER] power add | name: Heart Sight | does: reads what a person wants from him
//   [CHARACTER] body set | text: ...
//
// `price` on an add (a purchase) is paid from Fortune, on a remove (a sale) is paid into it. { character, delta, notes }

const KEY_ALIASES = { cost: "price", paid: "price", sold: "price", sale: "price", for: "price", what: "what", type: "kind", does: "does", heal: "heals", healsby: "heals", owned: "stake", share: "stake", qty: "quantity", worn: "wearing",
  // Where a thing is worn, whether he has it on him, and who gave it to him (runtime/belongings.js).
  wornas: "slot", wornon: "slot", onhim: "carried", withhim: "carried", giftfrom: "from", givenby: "from",
  // A business's income as the Advisor heads it (review, 2026-12-10).
  incomeayear: "income", incomeperyear: "income", yearlyincome: "income", annualincome: "income",
  // What a thing costs him to keep, a year.
  // A secret identity's.
  knownby: "knownBy", whoknows: "knownBy", coverstory: "cover", legend: "cover", risk: "exposure",
  disguise: "look", appearance: "look", looks: "look", accent: "voice", sounds: "voice", profile: "fame", publicprofile: "fame", metby: "people", whohasmet: "people",
  // Whose a thing is: one of his identities' ("held by: Nightshade").
  heldby: "heldBy", inthenameof: "heldBy", undername: "heldBy", owner: "heldBy", ownedby: "heldBy",
  // The company of his a company sits under ("part of: Zandarian").
  partof: "parent", parentcompany: "parent", subsidiaryof: "parent", sitsunder: "parent",
  // A property a business of his uses ("used by: Z Corpo Ltd | used as: Head office").
  usedby: "usedBy", basedhere: "usedBy", premisesof: "usedBy", usedas: "use", useas: "use", use: "use",
  // A study's and a job's (the place is its name).
  school: "name", college: "name", university: "name", employer: "name", company: "name", workplace: "name",
  course: "subject", degree: "subject", studying: "subject", grade: "year", yearofstudy: "year", salary: "pay", wage: "pay", wages: "pay", payayear: "pay",
  start: "started", began: "started", starts: "started", until: "ends", end: "ends", finishes: "ends", graduates: "ends", position: "role", title: "role", job: "role",
  // A place's ("near: Malibu | at: 34.03, -118.78").
  nearest: "near", nearesttown: "near", town: "near", nearto: "near", coordinates: "at", coords: "at", latlng: "at", latitude: "lat", longitude: "lng", lon: "lng", long: "lng",
  upkeepayear: "upkeep", runningcost: "upkeep", runningcosts: "upkeep", costs: "upkeep", costsayear: "upkeep", livingcosts: "upkeep", bills: "upkeep", rent: "upkeep", rentayear: "upkeep",
  // A property's: the rent he is paid for it, its mortgage, what it cost him in all (runtime/property.js).
  letfor: "let", letat: "let", rentedout: "let", rentin: "let", lettingrent: "let", mortgage: "owed", loan: "owed", stillowed: "owed", interest: "rate", interestrate: "rate", term: "years", boughtfor: "boughtFor", livingthere: "residents", liveswith: "residents", homekind: "homeKind", kindofhome: "homeKind", kindofplace: "homeKind" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_ALIASES[flat] || flat;
};
// "spend" and "earn": money out of or into his Fortune with nothing bought or sold ("the pints i bought didnt spend
// money", HazePURPLEx, 2026-12-14: a pint, a taxi, a meal, a bet won), a ledger line each.
const KINDS = new Set(["business", "item", "power", "injury", "health", "body", "identity", "born", "study", "job", "place", "regular", "spend", "earn", "cash", "outfit", "build", "worker", "look"]);
const COLLECTION = { business: "businesses", item: "possessions", power: "powers", identity: "identities", study: "studies", job: "jobs", place: "places", regular: "regular" };
const NORMALIZE = { business: normalizeBusiness, power: normalizePower, identity: normalizeIdentity, study: normalizeStudy, job: normalizeJob, place: normalizePlace, regular: normalizeRegular };

// What the sheet keeps by the year.
const A_YEAR_KEYS = Object.freeze({ job: ["pay"], business: ["income"], item: ["upkeep", "let"] });
// A regular money line's sum and how often, however it names them ("cost: £500", "amount: £1,500 a month", "amount: 500 | per: week"). A sum with
// one time in it that is paid by another ("£18,000 a year | every: month") is that much of it each time. (A "cost" was a price: £500 was
// taken from him once, as for a thing he bought, and the rent itself was kept as nothing.)
const regularFields = (said) => {
  const { price, income, upkeep, per, ...fields } = said || {};
  const sum = fields.amount ?? income ?? price ?? upkeep, timed = sumEvery(sum);
  if (sum !== undefined && sum !== "") fields.amount = sum;
  if (fields.every === undefined && per) fields.every = per;
  if (!fields.kind && income !== undefined && income !== "") fields.kind = "income";
  if (!timed) return fields;
  const every = scheduleOf(fields.every);
  if (!fields.every) fields.every = timed.count > 1 ? `${timed.count} ${timed.every}s` : timed.every;
  fields.amount = String(every ? sumPer(sum, every) : parseAmount(timed.sum));
  return fields;
};

// A tagged line, however the Advisor set it off: quoted, bulleted, bold or in backticks.
const TAGGED = taggedLine("CHARACTER");
// Any record line's tag, however set off ("- [CIRCLE] …", "1. [SCHEDULE] …"): where a body or health line's own lines end.
const ANY_TAG = taggedLine("[A-Z][A-Z ]*");
// A line's bullet, number or emphasis before its first word ("- item add …", "1. item add …", "**item add** | …").
const LEAD = wordLine("");
// The kinds as the Advisor also writes them: "items", "possession", "businesses".
const KIND_OF = { possession: "item", possessions: "item", items: "item", businesses: "business", powers: "power", injuries: "injury", identities: "identity", alias: "identity", aliases: "identity", dob: "born", birth: "born", birthday: "born", birthdate: "born", dateofbirth: "born", age: "born",
  places: "place", spot: "place", outfits: "outfit", looks: "look", appearance: "look",
  regularmoney: "regular", money: "regular", budget: "regular",
  workers: "worker", robot: "worker", robots: "worker", squad: "worker",
  wallet: "cash", cashinhand: "cash", spent: "spend", spends: "spend", spending: "spend", expense: "spend", earned: "earn", earns: "earn", won: "earn", win: "earn", winnings: "earn", received: "earn",
  studies: "study", education: "study", school: "study", college: "study", university: "study", course: "study", jobs: "job", work: "job", employment: "job", career: "job" };
// Giving an item away, using it up and losing it all take it off the sheet, one at a time unless a quantity says how
// many ("I don't just mean cards, I mean everything": HazePURPLEx, 2026-12-09). Read as a remove, the verb kept as `how`.
// Selling is one too, its price paid into his Fortune: "item sell" was read as an add, and charged him for a second
// one (review, 2026-12-10).
const VERB_OF = Object.fromEntries([
  ["give", "give gives gave given gift gifts gifted hand hands handed"],
  ["use", "use uses used consume consumes consumed spend spends spent eat eats ate drink drinks drank smoke smokes smoked"],
  ["lose", "lose loses lost destroy destroys destroyed break breaks broke broken wreck wrecks wrecked"],
  ["sell", "sell sells sold sale selling"],
].flatMap(([verb, words]) => words.split(" ").map((word) => [word, verb])));
const HOW = { give: "given", use: "used", lose: "lost", sell: "sold" };
// How many, as a figure ("1,200", "2 bottles", "a dozen" were all read as one). "all" stays as it is.
const withCount = (fields) => {
  const count = fields?.quantity === undefined ? Number.NaN : countSaid(fields.quantity);
  return Number.isFinite(count) ? { ...fields, quantity: String(count) } : fields;
};
// A thing sold, or none of it left, told as an update ("item update | name: Rolex | status: sold | price: 6500",
// "quantity: 0"): the sale it is. (The money was lost and the watch his still; none left kept one.)
const itemGone = (kind, op, fields) => {
  if (kind !== "item" || op !== "update") return null;
  if (amount(fields?.price) && VERB_OF[fold(fields.status)] === "sell") return { ...fields, how: "sell" };
  return /^(0|none)$/i.test(oneLine(fields?.quantity, 10)) ? { ...fields, quantity: "all" } : null;
};
// Buying is an add; an injury healed is a remove ("injury heal" was read as a new injury).
const BUY = ["buy", "buys", "bought", "purchase", "purchases", "purchased", "acquire", "acquires", "acquired"];
const HEAL = ["heal", "heals", "healed", "recover", "recovers", "recovered", "cure", "cures", "cured"];
// "power seen | name: <it> | by: <who>": somebody saw it, and it is no other use of it.
const SEEN = ["seen", "saw", "witnessed"];
const REVEAL = ["reveal", "reveals", "revealed", "expose", "exposed", "known", "discovered"];
// Dressing him: "item wear | name: Silk suit" puts it on, "item unwear" (or take off) takes it off, so what he is
// seen in is what he has on ("items the Advisor wears", HazePURPLEx, 2026-12-09).
const WEAR = ["wear", "wears", "wore", "worn", "don", "dons", "puts on", "dress"];
const UNWEAR = ["unwear", "unwears", "doff", "doffs", "undress", "takeoff", "take off", "takes off", "took off"];
// Taken with him, in a pocket or a bag, and put down or left behind ("item carry | name: Passport", "item leave | name:
// Laptop | at: the office"; HazePURPLEx, 2026-12-16).
const CARRY = ["carry", "carries", "carried", "take", "takes", "took", "pack", "packs", "packed", "pocket", "pockets", "pocketed"];
const LEAVE = ["leave", "leaves", "left", "stow", "stows", "stowed", "store", "stores", "stored"];
const SAVE = ["save", "saves", "saved"];
// An identity put on ("identity become | name: Nightshade") and taken off ("identity drop"), and money moved into or out of
// its account ("identity money | name: Nightshade | amount: 50000 | from: him").
const BECOME = ["become", "becomes", "became", "as"];
const DROP = ["drop", "drops", "dropped", "shed", "sheds"];
const MONEY = ["money", "transfer", "transfers", "move", "moves", "moved", "pay", "pays", "paid", "deposit", "withdraw", "dividend", "dividends", "salary", "invest", "invests", "invested"];
const OPS = ["add", "update", "remove", "set", ...Object.keys(VERB_OF), ...BUY, ...HEAL, ...REVEAL, ...SEEN, ...WEAR, ...UNWEAR, ...CARRY, ...LEAVE, ...SAVE, ...BECOME, ...DROP, ...MONEY];
// A word of the head, without the emphasis or colon around it ("**item add**", "add:").
const wordOf = (value) => String(value || "").toLowerCase().replace(/[*_`]+/g, "").replace(/:$/, "");
// A name without the emphasis or backticks around it ("**Rolex**").
const bareName = (value) => String(value ?? "").trim().replace(/^[*_`]+|[*_`]+$/g, "").trim();
// The reply's [CHARACTER] lines read: { ops, taken }, `taken` the lines they were written on (a body or health line's
// own lines after it included), for withoutCharacterLines to take out exactly what was read.
const scanCharacterLines = (reply) => {
  const ops = [];
  const taken = new Set();
  const lines = String(reply ?? "").replace(/\r/g, "").split("\n");
  for (let at = 0; at < lines.length; at += 1) {
    const match = lines[at].match(TAGGED);
    if (!match) continue;
    taken.add(at);
    const [head, ...parts] = lineBody(match[1]).split("|");
    // "body set: Tall and…" and "body set | Tall and…" are as good as "body set | text: Tall and…"; "add item" as good
    // as "item add".
    // "take off" and "put on", written as one word, so they read as the change they are.
    const words = head.trim().replace(/\b(take|takes|took|put|puts)\s+(off|on)\b/gi, (_, verb, way) => `${verb}${way}`).split(/\s+/).map((word) => ({ puton: "wear", putson: "wear", takeoff: "unwear", takesoff: "unwear", tookoff: "unwear" }[wordOf(word)] || word));
    const swapped = OPS.includes(wordOf(words[0])) && KINDS.has(KIND_OF[wordOf(words[1])] || wordOf(words[1]));
    const [kindWord, opWord] = swapped ? [wordOf(words[1]), wordOf(words[0])] : [wordOf(words[0]), wordOf(words[1])];
    const kind = KIND_OF[kindWord] || kindWord;
    if (!KINDS.has(kind)) continue;
    // A robot's own changes (workers.js). One built, bettered or taken apart is a build's: "robot add | name: Atlas".
    if (kind === "worker" && WORKER_OPS.includes(opWord)) {
      const said = Object.fromEntries(parts.filter((part) => part.includes(":")).map((part) => [part.slice(0, part.indexOf(":")).toLowerCase().replace(/[^a-z]/g, ""), part.slice(part.indexOf(":") + 1).trim()]).filter(([key]) => key));
      const plain = parts.filter((part) => part.trim() && !part.includes(":")).map(bareName);
      ops.push({ kind, op: opWord, fields: { ...said, name: bareName(said.name || words.slice(2).join(" ").replace(/^:\s*/, "") || plain[0] || "") } });
      continue;
    }
    let op = OPS.includes(opWord) ? opWord : "";
    const verbOf = (word) => (VERB_OF[word] ? "remove" : word);
    // What follows the kind and the change on the head: "item add Rolex Daytona", "item add: Rolex Daytona".
    const headRest = bareName(words.slice(OPS.includes(opWord) ? 2 : 1).join(" ").replace(/^:\s*/, ""));
    const fields = {};
    const bare = [];
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon < 0) {
        if (part.trim()) bare.push(bareName(part));
        continue;
      }
      const written = part.slice(0, colon), key = keyOf(written), value = part.slice(colon + 1).trim();
      // A job with both its name and its employer ("name: Tutor | employer: Birkbeck") is that role there: the second took the first's place.
      if (kind === "job" && key === "name" && fields.name && fold(fields.name) !== fold(value)) {
        const named = /^\W*name\W*$/i.test(written);
        fields.role ??= named ? value : fields.name;
        if (named) continue;
      }
      if (key) fields[key] = value;
    }
    // A name written without its "name:" ("item add | Rolex Daytona | category: Wardrobe") is still its name: the
    // item was dropped, and its line taken out of the reply, so it was never anywhere.
    // "item | add | Rolex": the change set off on its own.
    while (bare.length && OPS.includes(wordOf(bare[0]))) op = op || wordOf(bare.shift());
    const nameKey = kind === "injury" ? "what" : "name";
    if (fields[nameKey]) fields[nameKey] = bareName(fields[nameKey]);
    // A change the sheet does not know ("item auction | name: X | price: 5"), with a price: never read as a purchase,
    // which charged him for what he was getting rid of. Told instead (review, 2026-12-10).
    if (!op && opWord && fields.price !== undefined && !["body", "health"].includes(kind) && (fields[nameKey] || fields.name)) {
      ops.push({ kind, op: "unknown", word: opWord, fields });
      continue;
    }
    op = op || "add";
    // (Eaten, drunk, spent: used up, where "use" alone may be a drive in his car.)
    const eaten = kind === "item" && VERB_OF[op] === "use" && !/^use[sd]?$/.test(op);
    // A power is used, not used up: "power use | name: Heart Sight | note: read the envoy" is a use of it, kept on its
    // record, and "power reveal" a secret one become known.
    if (kind === "power" && SEEN.includes(op)) op = "seen";
    else if (kind === "power" && VERB_OF[op] === "use") op = "use";
    else if (kind === "power" && REVEAL.includes(op)) op = "reveal";
    else if (kind === "item" && (WEAR.includes(op) || UNWEAR.includes(op))) {
      fields.wearing = WEAR.includes(op) ? "yes" : "no";
      op = "wear";
    }
    else if (kind === "item" && CARRY.includes(op)) op = "carry";
    else if (kind === "item" && LEAVE.includes(op)) op = "leave";
    else if (kind === "outfit") op = SAVE.includes(op) || op === "add" || op === "update" ? "save" : "wear";
    else if (kind === "identity" && (BECOME.includes(op) || WEAR.includes(op))) op = "become";
    else if (kind === "identity" && (DROP.includes(op) || UNWEAR.includes(op))) op = "drop";
    else if (kind === "identity" && MONEY.includes(op)) op = "money";
    // A company's money: "business invest" is his money put in, "business dividend" or "salary" paid out to him, where
    // the line does not say which way.
    else if (kind === "business" && MONEY.includes(op)) {
      if (/^invest/.test(op) && !fields.from && !fields.to) fields.from = "him";
      if (/^(dividends?|salary)$/.test(op) && !fields.from && !fields.to) fields.to = "him";
      op = "money";
    }
    else if (BUY.includes(op)) op = "add";
    else if (HEAL.includes(op)) op = kind === "injury" ? "remove" : "update";
    else {
      if (VERB_OF[op] && !fields.how) fields.how = VERB_OF[op];
      op = verbOf(op);
    }
    if (!["body", "health", "look"].includes(kind) && !fields[nameKey] && !(kind === "injury" && fields.name)) {
      const named = headRest || bare[0] || "";
      if (named) fields[nameKey] = named;
    }
    if (kind === "body" || kind === "health") {
      // A description is free text: everything after the head, and the lines that follow it up to a blank line or any
      // tagged line, however it is set off ("- [CIRCLE] …" was taken into his body, and so never filed: review,
      // 2026-12-10). Only where the line gave no text field of its own, and for his health only where the line gave
      // nothing at all: a condition is one line, and the story after it was glued on.
      const key = kind === "body" ? "text" : "condition";
      if (!fields[key]) {
        const own = [headRest, ...parts].map((part) => part.trim()).filter(Boolean).join(" | ").replace(/^(text|condition)\s*:\s*/i, "");
        const more = [];
        if (kind === "body" || !own) {
          for (let next = at + 1; next < lines.length && lines[next].trim() && !ANY_TAG.test(lines[next]); next += 1) {
            more.push(lines[next].trim());
            taken.add(next);
          }
        }
        fields[key] = [own, ...more].filter(Boolean).join("\n");
      }
    }
    // His date of birth, or his age to make one from: "born set | 1989-03-03", "born set | date: 3 March 1989",
    // "born set | age: 27", "dob set | 27".
    if (kind === "born") fields.said = fields.date || fields.dob || fields.born || (fields.age ? `age ${fields.age}` : "") || [headRest, ...bare].filter(Boolean).join(" ");
    ops.push({ kind, op, fields, ...(eaten ? { usedUp: true } : {}) });
  }
  return { ops, taken, lines };
};
export const readCharacterLines = (reply) => scanCharacterLines(reply).ops;
export const withoutCharacterLines = (reply) => {
  const { taken, lines } = scanCharacterLines(reply);
  return lines.filter((_, at) => !taken.has(at)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
};

// The record of `records` a line names (`name`): its own name (case and spacing aside), one or many ("Black card" for
// his "Black cards"), else, but for an add, the one record whose name's words hold all the line's or the other way
// about ("Rolex" for his "Rolex Daytona": review, 2026-12-10); none where two would.
const wordsOf = (value) => stem(value).split(" ").filter(Boolean);
const oneByWords = (records, name, nameOf = (record) => record.name) => {
  const said = wordsOf(name);
  if (!said.length) return null;
  const hits = records.filter((record) => {
    const own = wordsOf(nameOf(record));
    return own.length > 0 && (said.every((word) => own.includes(word)) || own.every((word) => said.includes(word)));
  });
  return hits.length === 1 ? hits[0] : null;
};
const findRecord = (records, name, op, nameOf = (record) => record.name) => records.find((record) => same(nameOf(record), name))
  || records.find((record) => stem(nameOf(record)) === stem(name))
  || (op === "add" ? null : oneByWords(records, name, nameOf));
// "heals: in six weeks", "in 10 days", "a couple of months": from `today` (review, 2026-12-10: read as no date, and
// the injury never healed).
const dateFrom = (value, today) => saidWhen(value, today) || dayAfter(value, today);
// The day something began or begins: "4 January" told on the 9th is five days ago, not next year.
const startFrom = (value, today) => {
  const next = dateFrom(value, today), last = parseLooseDate(value, today, { direction: "past" }) || saidMonth(value, today, { past: true });
  return last && next && diffGameDays(last, today) < diffGameDays(today, next) ? last : next;
};

// `public`: the ops come from a time skip, which knows nothing secret and cannot change his body or powers.
// `engineRun` (engineRun.js engineRunOf): the businesses an engine runs, whose status and income a story never sets.
export const applyCharacterOps = (character, ops, { date = "", public: fromWorld = false, player = "", engineRun = { ids: new Set(), names: new Set() }, engineWorld = null, sharedWith = () => "" } = {}) => {
  let c = normalizeCharacter(character);
  let delta = 0;
  const notes = [];
  // What he gave, and to whom ("item give | name: Rolex | to: Mia"): the household keeps it on her record.
  const gifts = [];
  // What he drank, smoked or took, each on its own day (taking.js): filed on the world beside the character.
  const took = [], tookOn = (fields) => (isGameDate(fields.date) && date && compareGameDates(fields.date, date) <= 0 ? fields.date : date);
  // What could not be read as written: told even where nothing changed.
  const warnings = [];
  const warn = (note) => { notes.push(note); warnings.push(note); };
  for (const { kind, op: asked, fields: told, word, usedUp: gone } of list(ops)) {
    const left = itemGone(kind, asked, told), said = withCount(left || told);
    let op = left ? "remove" : asked;
    if (!KINDS.has(kind)) continue;
    // A power's effects are the player's to set (runtime/powerEffects.js), never a line's: they change the game's sums.
    const { effects: _effects, ...unset } = kind === "power" ? (said || {}) : {};
    const fields = kind === "power" ? unset : kind === "regular" ? regularFields(said) : said;
    // Whose money a line moves: the identity it names, else the one he is wearing ("i want basically you to switch to
    // it", HazePURPLEx, 2026-12-14), else his own. "held by: him" is always his own.
    const ownLine = /^(him|me|himself|his own|his|myself|mine|the player)$/i.test(String(fields?.heldBy ?? "").trim());
    const worn = ownLine ? null : wornIdentity(c);
    const holderOfLine = () => (ownLine ? null : holderOf(c, { heldBy: fields?.heldBy }) || worn);
    // Paid or paid in cash ("with: cash", "in: cash"), not through the bank.
    const inCash = /\bcash\b/i.test(`${fields?.with ?? ""} ${fields?.in ?? ""} ${fields?.method ?? ""} ${fields?.paidwith ?? ""} ${fields?.payment ?? ""} ${fields?.by ?? ""}`);
    const walletOf = (holder) => (holder ? c.identities.find((entry) => entry.id === holder.id)?.cash || 0 : c.cash);
    const withWallet = (holder, change, line) => {
      c = holder
        ? { ...c, identities: c.identities.map((entry) => (entry.id === holder.id ? { ...entry, cash: cents(Math.max(0, entry.cash + change)) } : entry)) }
        : { ...c, cash: cents(Math.max(0, c.cash + change)) };
      c = withLedger(c, { date, text: holder ? `${holder.name}: ${line}` : line, amount: 0, cash: cents(change) });
    };
    // Cash out of a wallet, never below nothing: { taken, short }.
    const takeCash = (holder, sum, line) => {
      const taken = cents(Math.min(walletOf(holder), sum));
      if (taken) withWallet(holder, -taken, line);
      return { taken, short: cents(sum - taken) };
    };
    // A company's own account named to pay or be paid ("account: Zandarian Corpo", "paid by: …"): never below nothing,
    // what it lacks from his own Fortune. (On a business itself "account: yes" is whether it keeps one.)
    // An item held by one of his companies ("held by: Halden Holdings Ltd") is paid for from its account too.
    const heldCompany = kind === "item" && fields?.heldBy && !holderOf(c, { heldBy: fields.heldBy }) ? companyAccountOf(c, fields.heldBy) : null;
    const companyNamed = oneLine(fields?.paidby || (kind !== "business" ? fields?.account : "") || heldCompany?.name, 100);
    const payingCompany = companyNamed && !/^(yes|no|true|false|on|off|him|his|me)$/i.test(companyNamed) ? c.businesses.find((b) => b.account && firmOf(b.name) === firmOf(companyNamed)) || null : null;
    // Money through the bank: his Fortune (by the reply's delta), the identity's account or the company's.
    const throughBank = (holder, change, line) => {
      if (payingCompany) {
        const done = withCompanyMoney(c, payingCompany.name, change, { date, text: line });
        c = done.character;
        const rest = cents(change - done.moved);
        if (rest) { delta += rest; c = withLedger(c, { date, text: `${line} (${payingCompany.name}'s account short)`, amount: rest }); }
        return;
      }
      if (holder) c = withIdentityMoney(c, holder.name, change, { date, text: `${line}, ${money(Math.abs(change))}` }).character;
      else { delta += change; c = withLedger(c, { date, text: line, amount: change }); }
    };
    // A change the sheet does not know, with a price: told, never bought (readCharacterLines).
    if (op === "unknown") {
      if (!fromWorld) warn(`${oneLine(fields.name || fields.what, 100)}: "${word}" is not a change the sheet knows (add, remove, sell, give, use, lose…), so nothing was bought or sold`);
      continue;
    }
    // A time skip may tell of him using a power the world can see, never change one (or his body).
    if (fromWorld && (kind === "body" || kind === "born" || (kind === "power" && op !== "use"))) continue;
    // A time skip sees an identity only as its own public person: it may move its fame and the people who know it, and
    // pay what it earned into its account, never make, end, wear or rename one.
    if (fromWorld && kind === "identity") {
      if (op === "money") { if (/\b(him|me|his)\b/i.test(`${fields.from || ""} ${fields.to || ""}`)) continue; }
      else if (op !== "update") continue;
      else for (const key of Object.keys(fields)) if (!["name", "fame", "people", "notes"].includes(key)) delete fields[key];
    }
    // A date always stands (a correction); an age makes one only while he has none, so an Advisor giving his age again
    // never moves his birthday.
    if (kind === "born") {
      const said = oneLine(fields.said, 80);
      const made = bornFrom(said, date);
      if (!made) { warn(`date of birth not understood: "${said}" (a date such as 1989-03-03, or an age)`); continue; }
      if ((/\d{4}/.test(said) || !c.born) && made !== c.born) { c = { ...c, born: made }; notes.push(`date of birth ${made}`); }
      continue;
    }
    // His hair, beard, clothes and marks as the story has them, and from the Advisor anything of how he looks (appearance.js); never his mark out of ten.
    if (kind === "look") {
      const done = applyLookLine(c, fields, { date, story: fromWorld });
      if (done.notes.length) { c = normalizeCharacter(done.character); notes.push(`how he looks: ${done.notes.join("; ")}`); }
      continue;
    }
    if (kind === "body") {
      const said = text(fields.text, CHARACTER_MOST.body);
      if (said && said !== c.body) { c = { ...c, body: said }; notes.push("body"); }
      continue;
    }
    if (kind === "spend" || kind === "earn") {
      const amount = parseAmount(fields.amount ?? fields.price ?? fields.cost ?? fields.paid ?? fields.value ?? fields.name);
      const what = oneLine(fields.on || fields.for || fields.what || fields.from || fields.name || fields.notes || fields.why, 120);
      if (!Number.isFinite(amount) || !(Math.abs(amount) > 0)) { warn(`${kind}: no amount${what ? ` for ${what}` : ""}, so nothing was moved`); continue; }
      const sum = cents(Math.abs(amount));
      const holder = holderOfLine();
      const line = what ? `${kind === "spend" ? "Spent on" : "Earned from"} ${what}` : kind === "spend" ? "Spent" : "Earned";
      let byCard = false;
      if (kind === "earn") {
        if (inCash) withWallet(holder, sum, line); else throughBank(holder, sum, line);
      } else if (inCash) {
        // Cash he does not have is paid by card: never a wallet below nothing.
        const { short } = takeCash(holder, sum, line);
        if (short) { throughBank(holder, -short, short < sum ? `${line} (the rest by card)` : line); notes.push(short < sum ? `only ${money(cents(sum - short))} in cash: the rest by card` : "no cash on him: paid by card"); }
        byCard = short === sum;
      } else throughBank(holder, -sum, line);
      notes.push(`${holder ? `${holder.name} ` : ""}${kind === "spend" ? "spent" : "earned"} ${money(sum)}${inCash && !byCard ? " in cash" : ""}${what ? ` (${what})` : ""}`);
      // ("spend | amount: 20 | on: four pints | drinks: 4": drunk where they were bought.)
      const drinks = kind === "spend" ? Math.trunc(countSaid(fields.drinks)) || 0 : 0;
      if (drinks > 0) { took.push({ what: "drink", amount: drinks, date: tookOn(fields) }); notes.push(`${drinks} ${drinks === 1 ? "drink" : "drinks"}`); }
      continue;
    }
    // Cash: "cash withdraw | amount: 200" from the bank into his wallet, "cash deposit" back, "cash lose | amount: 50 |
    // how: mugged" (lost, stolen or seized), and "cash set | amount: 60" only while he has none and nothing has moved.
    if (kind === "cash") {
      const amount = parseAmount(fields.amount ?? fields.value ?? fields.cash ?? fields.name);
      const how = oneLine(fields.how || fields.why || fields.notes || fields.on || fields.what, 120);
      const holder = holderOfLine();
      const verb = /^(set)$/.test(op) ? "set" : /^(withdraw|take|takes|took|draw|out)$/.test(op) ? "withdraw" : /^(deposit|bank|pay|pays|paid|in)$/.test(op) ? "deposit"
        : /^(lose|lost|remove|stolen|steal|seize|seized|use|spend)$/.test(op) || /^(lost|stolen|seized|taken)$/i.test(String(fields.how ?? "")) ? "lose" : "add";
      if (!Number.isFinite(amount) || !(amount > 0)) { warn(`cash: no amount, so nothing was moved`); continue; }
      const sum = cents(amount);
      if (verb === "withdraw") { throughBank(holder, -sum, "Cash withdrawn"); withWallet(holder, sum, "Cash from the bank"); }
      else if (verb === "deposit") { const { taken } = takeCash(holder, sum, "Paid into the bank"); if (taken) throughBank(holder, taken, "Cash paid in"); if (taken < sum) notes.push(`only ${money(taken)} in cash to pay in`); }
      else if (verb === "lose") { const { taken } = takeCash(holder, sum, how ? `Lost: ${how}` : "Cash lost"); if (!taken) { warn("cash: none on you to lose"); continue; } }
      else if (verb === "set") {
        if (walletOf(holder) || (!holder && c.ledger.some((entry) => entry.cash))) { warn("cash is moved by what you spend and earn, never set"); continue; }
        withWallet(holder, sum, "Cash on you");
      } else withWallet(holder, sum, how ? `Cash: ${how}` : "Cash in hand");
      notes.push(`${holder ? `${holder.name}'s ` : ""}cash: ${verb} ${money(sum)}`);
      continue;
    }
    if (kind === "worker" && WORKER_OPS.includes(op)) {
      const done = applyWorkerOp(c, op, fields, { date, fromWorld });
      if (done.note) { c = normalizeCharacter(done.character); notes.push(done.note); }
      else if (done.problem) warn(done.problem);
      continue;
    }
    if (kind === "build" || kind === "worker") {
      if (fromWorld) continue;
      const name = oneLine(fields.name, 80);
      if (op === "remove") {
        if (list(c.builds).some((build) => same(build.name, name))) { c = { ...c, builds: c.builds.filter((build) => !same(build.name, name)) }; notes.push(`${name}: taken apart`); }
        continue;
      }
      // One he finishes ("ready: yes": an Action of his that says it is done, hisActionLines.js) is done that day, its
      // parts paid for once, wherever he lives.
      const finished = yes(fields.ready);
      const making = finished ? list(c.builds).find((build) => same(build.name, name) && build.status === "building") : null;
      if (making) {
        c = withBuildsDone({ ...c, builds: c.builds.map((build) => (build === making ? { ...build, ready: date } : build)) }, date);
        notes.push(`${buildTitle(making)} finished`);
        continue;
      }
      // Something too big for where he lives (homeRise.js).
      const big = buildSizeOf(list(c.builds).find((build) => same(build.name, name))?.size || fields.size);
      if (!finished && !homeFits(c, big)) { warn(`${name}: too big to build where you live. It needs ${HOME_KINDS[NEEDS_HOME[big]].label.toLowerCase()}`); continue; }
      const known = atWorkshop(engineWorld), begun = beginBuild(list(c.builds), { name, does: oneLine(fields.does || fields.notes, 400), size: fields.size || (kind === "worker" ? "robot" : ""), arm: fields.arm, quantity: op === "add" ? fields.quantity : 0, workshop: known.workshop, parts: known.parts }, date);
      if (!begun) { if (name) warn(`${name} is still being built`); continue; }
      if (finished) begun.build = begun.more ? { ...begun.build, coming: { ...begun.build.coming, ready: date } } : { ...begun.build, ready: date };
      const holder = holderOfLine(), many = begun.more || countOf(begun.build);
      throughBank(holder, -begun.cost, `Parts for ${many > 1 ? `${many}× ` : ""}${buildTitle(begun.build)}`);
      c = { ...c, builds: [...list(c.builds).filter((build) => !same(build.name, begun.build.name)), begun.build] };
      const readyOn = begun.more ? begun.build.coming?.ready : begun.build.ready;
      notes.push(`${begun.next ? "improving" : "building"} ${begun.more ? `${many} more ` : many > 1 ? `${many}× ` : ""}${buildTitle(begun.build)}, parts ${money(begun.cost)}${readyOn && readyOn !== date ? `, ready ${readyOn}` : ""}`);
      c = withBuildsDone(c, date);
      continue;
    }
    if (kind === "health") {
      const condition = oneLine(fields.condition || fields.text, 300);
      if (condition && condition !== c.health.condition) { c = { ...c, health: { ...c.health, condition } }; notes.push(`health: ${condition}`); }
      continue;
    }
    if (kind === "injury") {
      const what = oneLine(fields.what || fields.name, 200);
      if (!what) continue;
      // "rib" for his "cracked rib", but for an add (findRecord).
      const target = findRecord(c.health.injuries, what, op, (injury) => injury.what);
      if (op === "remove") {
        if (target) { c = { ...c, health: { ...c.health, injuries: c.health.injuries.filter((injury) => injury !== target) } }; notes.push(`${target.what} healed`); }
        continue;
      }
      const record = { what, since: parseLooseDate(fields.since, date) || date, heals: "", notes: oneLine(fields.notes, 300) };
      // (The day the game gave for it, written back to it, is that day: worked out again each time, it healed twice over.)
      const heals = dateFrom(fields.heals, date);
      record.heals = target?.heals && heals === target.heals ? heals : healedBy(c, heals, record.since, techAtWork(engineWorld).healing * statsAtWork(engineWorld).healing, statsAtWork(engineWorld).powers);
      const at = target ? c.health.injuries.indexOf(target) : -1;
      const injuries = at < 0 ? [...c.health.injuries, record] : c.health.injuries.map((injury, index) => (index === at ? { ...injury, ...Object.fromEntries(Object.entries(record).filter(([key, value]) => value && key !== "since" && key !== "what")) } : injury));
      c = { ...c, health: { ...c.health, injuries } };
      notes.push(at < 0 ? `injured: ${what}` : `${what} updated`);
      continue;
    }
    // Taking an identity off needs no name: whatever he wears comes off.
    if (kind === "identity" && op === "drop" && !oneLine(fields.name, 100)) {
      if (c.wearing) { notes.push("back to himself"); c = { ...c, wearing: "" }; }
      continue;
    }
    // A saved outfit put on whole, or what he has on saved as one (runtime/belongings.js).
    if (kind === "outfit") {
      const said = oneLine(fields.name, 40);
      const outfit = outfitNamed(c, said);
      if (op === "wear" && !outfit) { if (said) notes.push(`${said}: not one of his outfits, so he did not change`); continue; }
      const before = JSON.stringify(c.possessions);
      c = normalizeCharacter(op === "wear" ? withOutfitOn(c, said, { date }) : withOutfitSaved(c, said));
      if (op !== "wear" && outfitNamed(c, said)) notes.push(`outfit saved: ${outfitNamed(c, said).name}`);
      else if (op === "wear" && JSON.stringify(c.possessions) !== before) notes.push(`changed into his ${outfit.name} outfit`);
      continue;
    }
    const collection = COLLECTION[kind];
    const name = oneLine(fields.name, 100);
    if (!name) continue;
    const records = c[collection];
    // "Black card" for his "Black cards": the same thing, one or many; "Rolex" for his only Rolex but on an add.
    const found = findRecord(records, name, op);
    // A skip knows his secret powers (skipCharacterBlock) and may record their use, never change or reveal them.
    if (fromWorld && ((found?.secret && !(kind === "power" && op === "use")) || ((kind === "power" || kind === "identity") && !found))) continue;
    const price = amount(fields.price);
    // A share of a company bought or sold, told as the share he has now and what was paid ("business update | name: Orion
    // Ltd | stake: 50 | price: 24000000"), or all of it ("status: sold | price: …"). (The share changed and the money went nowhere.)
    const paidShare = kind === "business" && op === "update" && found && price > 0 && found.status !== "sold";
    const share = !paidShare ? Number.NaN : statusMeant(kind, fields.status) === "sold" ? 0 : parseStake(fields.stake);
    const partSold = share >= 0 && share < found.stake ? Math.round((found.stake - share) * 100) / 100 : 0;
    if (share > found?.stake) op = "add";
    if (kind === "identity" && (op === "become" || op === "drop" || op === "money")) {
      // "identity drop" with no name, or naming himself: whatever he wears comes off.
      if (op === "drop") {
        if (c.wearing) { notes.push(`back to himself${found ? ` (was ${found.name})` : ""}`); c = { ...c, wearing: "" }; }
        continue;
      }
      if (!found) { warn(`${name}: not one of your identities${op === "become" ? ", so you are still yourself" : ", so no money moved"}`); continue; }
      if (op === "become") {
        if (found.status === "burned") { warn(`${found.name} is burned, so you cannot become it`); continue; }
        if (c.wearing !== found.id) { c = { ...c, wearing: found.id }; notes.push(`now as ${found.name}`); }
        continue;
      }
      // Into its account from his Fortune (from: him), out of it to his Fortune (to: him), or earned by it (from anyone
      // else, or nobody said): his Fortune moves only for the first two.
      const sum = amount(fields.amount || fields.price || fields.value);
      if (!sum) { warn(`${found.name}: no amount given, so no money moved`); continue; }
      const mine = (said) => /^\s*(him|me|his|himself|his fortune|fortune|my|mine)\b/i.test(String(said || ""));
      if (mine(fields.to)) {
        const done = withIdentityMoney(c, found.name, -sum, { date, text: `${money(Math.min(sum, found.fortune))} moved to his Fortune` });
        c = done.character;
        // (Its line above is in the identity's own name, and counts nothing: his bank has one of its own, as with a company of his.)
        if (done.moved) c = withLedger(c, { date, text: `From ${found.name}`, amount: -done.moved });
        delta += -done.moved;
        if (done.moved > -sum) warn(`${found.name} held only ${money(-done.moved)}, so that is what moved`);
        notes.push(`${money(-done.moved)} from ${found.name} to his Fortune`);
      } else {
        const fromHim = mine(fields.from);
        const done = withIdentityMoney(c, found.name, sum, { date, text: fromHim ? `${money(sum)} from your Fortune` : `${money(sum)} earned${fields.from ? ` from ${oneLine(fields.from, 60)}` : ""}`, own: fromHim });
        c = done.character;
        if (fromHim && done.moved) { delta -= done.moved; c = withLedger(c, { date, text: `Into ${found.name}`, amount: -done.moved }); }
        notes.push(`${money(done.moved)} into ${found.name}'s account${fromHim ? " from his Fortune" : ""}`);
      }
      continue;
    }
    // Money between a company's own account and him ("Pay yourself", "Put money in"): "business money | name: … |
    // amount: … | to: him" pays him (or the identity that holds it), "from: him" puts his money in, from anyone else it
    // earned it.
    if (kind === "business" && op === "money") {
      if (!found) { warn(`${name}: not one of your businesses, so no money moved`); continue; }
      const closedWithMoney = !found.account && found.bank > 0;
      if (!found.account && !closedWithMoney) { warn(`${found.name} keeps no business account of its own (account: yes gives it one), so no money moved`); continue; }
      const sum = amount(fields.amount || fields.price || fields.value);
      if (!sum) { warn(`${found.name}: no amount given, so no money moved`); continue; }
      const mine = (said) => /^\s*(him|me|his|himself|his fortune|fortune|my|mine|owner|the owner)\b/i.test(String(said || ""));
      const owner = holderOf(c, found);
      if (mine(fields.to)) {
        const done = withCompanyMoney(c, found.name, -sum, { date, text: `Paid to ${owner ? owner.name : "him"}` });
        c = done.character;
        const moved = cents(-done.moved);
        if (owner) c = withIdentityMoney(c, owner.name, moved, { date, text: `${money(moved)} from ${found.name}` }).character;
        else if (moved) { delta += moved; c = withLedger(c, { date, text: `From ${found.name}`, amount: moved }); c = withTaxable(c, moved); }
        if (moved < sum) warn(`${found.name} held only ${money(moved)}, so that is what moved`);
        notes.push(`${money(moved)} from ${found.name} to ${owner ? owner.name : "his Fortune"}`);
      } else if (closedWithMoney) {
        warn(`${found.name}'s account is closed: it only pays out what is left in it`);
      } else {
        const fromHim = mine(fields.from);
        const done = withCompanyMoney(c, found.name, sum, { date, text: fromHim ? "Put in by you" : `Earned${fields.from ? ` from ${oneLine(fields.from, 60)}` : ""}`, taxable: !fromHim });
        c = done.character;
        if (fromHim) { delta -= done.moved; c = withLedger(c, { date, text: `Into ${found.name}`, amount: -done.moved }); }
        notes.push(`${money(done.moved)} into ${found.name}'s account${fromHim ? " from his Fortune" : ""}`);
      }
      continue;
    }
    if (op === "wear") {
      // Only what he owns: dressing him in what is not on his sheet is told, never made.
      if (!found) {
        notes.push(`${name}: not in his possessions, so not worn`);
        continue;
      }
      const wearing = yes(fields.wearing);
      // (Where it is worn, said on the line: it goes there, and is kept as going there.)
      if (wearing && slotOf(fields.slot) && found.slot !== slotOf(fields.slot)) {
        c = normalizeCharacter(withSlot(c, found.id, fields.slot));
        if (found.wearing) notes.push(`${found.name}: ${slotOf(fields.slot)}`);
      }
      if (found.wearing !== wearing) {
        c = normalizeCharacter(withItemState(c, found.id, wearing ? "worn" : "away", { date }));
        notes.push(`${wearing ? "wearing" : "took off"} ${found.name}`);
      }
      continue;
    }
    // Taken with him, or left at home or somewhere else (runtime/belongings.js).
    if (kind === "item" && (op === "carry" || op === "leave")) {
      if (!found) { notes.push(`${name}: not in his possessions, so it is not with him`); continue; }
      const at = op === "leave" ? oneLine(fields.at || fields.location || fields.where, 120) : "";
      const where = op === "leave" ? (/^(his |at )*home$/i.test(at) ? "" : at) : undefined;
      const before = JSON.stringify(found);
      // ("hand: right" is held in it; "in: Black backpack" is in that bag or holster of his, and otherwise only on him, said.)
      const into = op === "carry" ? oneLine(fields.in || fields.inside, 120) : "", place = op === "carry" ? slotOf(/^(right|left)$/i.test(String(fields.hand ?? "").trim()) ? `${fields.hand} hand` : fields.hand) || slotOf(into.replace(/^(his|my|the) /i, "")) : "";
      const bag = into && !place ? findRecord(c.possessions, into.replace(/^(his|my|the|a) /i, ""), "carry") : null, inBag = bag && bag !== found ? normalizeCharacter(withItemInside(c, found.id, bag.id, { date })) : null;
      if (inBag && inBag.possessions.find((item) => item.id === found.id)?.inside === bag.id) c = inBag;
      else {
        if (into && !place) warn(`${found.name}: you have no ${into} to put it in, so it is on you`);
        c = normalizeCharacter(withItemState(c, found.id, op === "carry" ? "carried" : "away", { date, where, place }));
      }
      const now = c.possessions.find((item) => item.id === found.id);
      if (JSON.stringify(now) !== before) notes.push(op === "carry" ? `${found.name}: ${now.inside ? `in ${bag.name}` : /hand$/.test(now.place || "") ? `in his ${now.place.replace("-", " ")}` : "with him now"}` : `${found.name}: left ${where ? `at ${where}` : "at home"}`);
      continue;
    }
    if (kind === "power" && (op === "use" || op === "reveal" || op === "seen")) {
      if (!found) {
        if (!fromWorld) notes.push(`${name}: not one of his powers, so nothing was recorded`);
        continue;
      }
      const on = parseLooseDate(fields.date, date) || date;
      const note = oneLine(fields.note || fields.notes || fields.what || fields.text, 200);
      if (op === "seen") {
        const by = namesSeen(fields.by || fields.seenby || fields.who || fields.seen);
        const next = by.length ? normalizePower({ ...found, seenBy: [...list(found.seenBy), ...by] }) : found;
        const fresh = list(next.seenBy).slice(list(found.seenBy).length);
        if (!fresh.length) continue;
        c = { ...c, powers: records.map((record) => (record === found ? next : record)) };
        notes.push(`${found.name} seen by ${fresh.join(", ")}`);
        continue;
      }
      if (op === "reveal") {
        if (!found.secret) continue;
        c = { ...c, powers: records.map((record) => (record === found ? { ...record, secret: false, revealed: on, ...(note ? { notes: oneLine([record.notes, `revealed: ${note}`].filter(Boolean).join("; "), 300) } : {}) } : record)) };
        notes.push(`${found.name} revealed`);
        continue;
      }
      // Used past what its limits allow: kept, and said, so the Advisor and the player see it.
      const readiness = powerReadiness(found, on);
      const over = readiness && !readiness.ready;
      const use = { date: on, note: oneLine([note, over ? "beyond its limit" : ""].filter(Boolean).join("; "), 200), ...(oneLine(fields.seenby || fields.seen, 200) && !/^(nobody|no one|none|no)$/i.test(oneLine(fields.seenby || fields.seen, 200)) ? { seen: oneLine(fields.seenby || fields.seen, 200) } : {}) };
      c = { ...c, powers: records.map((record) => (record === found ? { ...record, uses: [...record.uses, use].slice(-POWER_USES_MOST), lastUsed: [record.lastUsed, on].filter(Boolean).sort(compareGameDates).at(-1) || on } : record)) };
      if (!found.always) notes.push(`${found.name} used${over ? " beyond its limit" : ""}`);
      continue;
    }
    if (op === "remove") {
      // Given, used or sold what he does not have: told, so the player can add it or let it go.
      if (!found) {
        if (kind === "item") notes.push(`${name}: not in his possessions, so nothing was taken off`);
        continue;
      }
      // Part of a company sold ("business sell | name: Orion Ltd | stake: 10 | price: 20000"): it is his still, with that much less of it. (The whole
      // company went, and all that was in its bank, for the price of a tenth.)
      const part = kind === "business" && fields.how === "sell" ? parseStake(fields.stake) : Number.NaN;
      if (part > 0 && part < found.stake) {
        const left = Math.round((found.stake - part) * 100) / 100, seller = holderOf(c, found), line = `Sold ${part}% of ${found.name}`;
        c = { ...c, businesses: records.map((record) => (record === found ? normalizeBusiness({ ...record, stake: left }) : record)) };
        if (price && seller) c = withIdentityMoney(c, seller.name, price, { date, text: `${line}, ${money(price)}` }).character;
        else if (price) { delta += price; c = withLedger(c, { date, text: line, amount: price }); }
        else warn(`${found.name}: ${part}% sold with no price given, so your Fortune is unchanged`);
        notes.push(`${part}% of ${found.name} sold, ${left}% still his`);
        continue;
      }
      // One at a time: an item given, used or sold comes off its stack one by one unless a quantity says how many, and
      // "quantity: all" takes the stack. (A remove with no quantity used to take the whole stack: ten black cards gone
      // for the one he gave.)
      const all = /^\s*(all|every|everything|the lot)\s*$/i.test(String(fields.quantity ?? ""));
      // Drunk, smoked or taken: a glass from the bottle and not the bottle (taking.js). `quantity` is glasses then.
      // (What it is and how many a full one holds is said on the line the first time, for a thing that hasn't been told: "takes: drink | per: 20".)
      const told = kind === "item" && fields.how === "use" ? (takesOf(found) ? found : { ...found, ...takingFields(fields) }) : null, takes = told ? takesOf(told) : "";
      if (takes) {
        // ("with: Mia Stone": she has the same, where she can be offered it (mayOffer.js) and the story had her say yes.)
        const friends = [];
        for (const said of String(fields.with ?? "").split(/,|&|;|\band\b/i).map((one) => one.trim()).filter(Boolean)) {
          const who = sharedWith(said);
          if (!who) warn(`${said} isn't known to be 18 or over, so none of ${found.name} went to them`); else if (!friends.includes(who)) friends.push(who);
        }
        const each = all ? Math.max(1, Math.floor(amountLeft(told) / (friends.length + 1))) : Math.max(1, Math.trunc(Number(fields.quantity)) || 1);
        let { item: rest, used } = usedUp(told, all && !friends.length ? amountLeft(told) : each);
        for (const who of friends) if (rest) { const hers = usedUp(rest, each); rest = hers.item; took.push({ who, what: takes, amount: hers.used, date: tookOn(fields) }); notes.push(`${who} had ${hers.used}`); }
        c = { ...c, possessions: records.flatMap((record) => (record === found ? [rest].filter(Boolean) : [record])) };
        took.push({ what: takes, amount: used, date: tookOn(fields) });
        notes.push(`${found.name}${used > 1 || told.per > 1 ? `: ${used}` : ""} ${takes === "drink" ? "drunk" : takes === "smoke" ? "smoked" : takes === "food" ? "eaten" : "taken"}${rest && told.per > 1 ? `, ${told.unit || "servings"} left: ${amountLeft(rest)}` : ""}`);
        continue;
      }
      // Driven, lived in, worn or picked up, and not used up: it is his still (B-467). His robots too.
      if (kind === "item" && fields.how === "use" && !gone && !price && (staysWhenUsed(found, { all }) || workersOf(c).some((one) => fold(one.name) === fold(found.name)))) { notes.push(`${found.name} used, and still his`); continue; }
      const quantity = all ? found.quantity : Math.max(1, Math.trunc(Number(fields.quantity)) || 1);
      const remaining = kind === "item" && !all && found.quantity > quantity ? found.quantity - quantity : 0;
      c = { ...c, [collection]: remaining ? records.map((record) => (record === found ? { ...record, quantity: remaining } : record)) : records.filter((record) => record !== found) };
      // (One that is a robot of his is one fewer among them too.)
      if (kind === "item") c = withWorkerItem(c, found.name, remaining);
      const sellerIdentity = holderOf(c, found);
      // A mortgaged property sold pays off what is owed first; the rest is his (runtime/property.js).
      const owing = kind === "item" && price && found.owed ? Math.min(found.owed, price) : 0;
      if (owing) notes.push(`${found.name}: ${money(owing)} of the sale paid off its mortgage${found.owed > price ? `, and ${money(cents(found.owed - price))} of it was not covered` : ""}`);
      const proceeds = cents(price - owing);
      const sellerCompany = kind === "item" && !sellerIdentity && found.heldBy ? companyAccountOf(c, found.heldBy) : null;
      if (proceeds && sellerIdentity) c = withIdentityMoney(c, sellerIdentity.name, proceeds, { date, text: `sold ${found.name} for ${money(price)}` }).character;
      else if (proceeds && sellerCompany) c = withCompanyMoney(c, sellerCompany.name, proceeds, { date, text: `Sold ${found.name}` }).character;
      else if (proceeds) { delta += proceeds; c = withLedger(c, { date, text: `Sold ${found.name}${owing ? " (after its mortgage)" : ""}`, amount: proceeds }); }
      else if (fields.how === "sell") warn(`${found.name}: sold with no price given, so your Fortune is unchanged`);
      const how = price ? "sold" : HOW[fields.how] || "gone";
      const to = fields.how === "give" && oneLine(fields.to || fields.with, 80);
      // The gift as the line named it where one was given ("a Black card", not his "Black cards").
      const handed = found.quantity - remaining || quantity;
      if (to && kind === "item" && !price) gifts.push({ item: handed === 1 && found.quantity > 1 ? name : found.name, to, quantity: handed, date });
      notes.push(`${kind === "item" && found.quantity > 1 ? `${found.quantity - remaining}× ` : ""}${found.name} ${how}${to ? ` to ${to}` : ""}`);
      continue;
    }
    // (A company's balance and its books move only by money lines: "bank: 1000000" on a line would be money from nothing.)
    const given = Object.fromEntries(Object.entries(fields).filter(([key, value]) => key !== "price" && key !== "name" && value !== "" && !(kind === "business" && (key === "bank" || key === "books"))));
    // What he gets while he is one of his identities is that identity's: its gear, its property, its business.
    if (["item", "business"].includes(kind) && op === "add" && !found && !given.heldBy && worn) given.heldBy = worn.name;
    if (ownLine) delete given.heldBy;
    if (kind === "item" || kind === "business") for (const key of HIS_SPOT) delete given[key];
    for (const key of ["with", "in", "method", "paidwith", "payment", "by"]) delete given[key];
    // A company's director ("director: him | role: Managing director | salary: 40000", "remove director: Clem"): kept on
    // its list after the rest of the line, never merged into the company as fields.
    const director = kind === "business" && (fields.director !== undefined || fields.removedirector !== undefined)
      ? { name: directorName(fields.director ?? fields.removedirector, player), leaves: fields.removedirector !== undefined, role: oneLine(fields.role, 60), salary: fields.pay ?? fields.salary, rating: fields.rating, helps: fields.helps, posts: fields.postson ?? fields.posts ?? fields.accounts, often: fields.often, tone: fields.tone }
      : null;
    if (director) for (const key of ["director", "removedirector", "role", "pay", "salary", "rating", "helps", "postson", "posts", "accounts", "often", "tone"]) delete given[key];
    // Money with its time in it ("salary: £2,000 a month", "rent: £300 a week"), by the time the sheet keeps it.
    const times = kind === "job" ? scheduleOf(given.per ?? given.every) : null;
    if (times && given.pay !== undefined && !sumEvery(given.pay) && Number.isFinite(parseAmount(given.pay))) given.pay = String(cents(parseAmount(given.pay) * timesAYear(times)));
    for (const key of A_YEAR_KEYS[kind] || []) if (given[key] !== undefined && sumEvery(given[key])) given[key] = String(yearlySum(given[key]));
    if (kind === "item" && given.payment !== undefined && sumEvery(given.payment)) given.payment = String(sumPer(given.payment, { every: "month" }));
    // An amount or a stake the reading cannot make out leaves what the sheet had, and is told: an income read as 0 was
    // marked set, and never asked for again (review, 2026-12-10).
    for (const key of kind === "regular" ? ["amount"] : ["income", "value", "upkeep", "let"]) {
      if (given[key] !== undefined && !Number.isFinite(parseAmount(given[key]))) { warn(`${name}: ${key} "${oneLine(given[key], 40)}" is not an amount, so it was left as it was`); delete given[key]; }
    }
    if (kind === "item" && found && given.quantity !== undefined && !Number.isFinite(countSaid(given.quantity))) { warn(`${name}: quantity "${oneLine(given.quantity, 40)}" is not a number, so it was left as it was`); delete given.quantity; }
    if (kind === "business" && given.stake !== undefined && !Number.isFinite(parseStake(given.stake))) { warn(`${name}: stake "${oneLine(given.stake, 40)}" is not a percent, so it was left as it was`); delete given.stake; }
    if (fields.price !== undefined && fields.price !== "" && !Number.isFinite(parseAmount(fields.price))) warn(`${name}: price "${oneLine(fields.price, 40)}" is not an amount, so nothing was paid`);
    if (kind === "business" && fromWorld && found && isEngineRun(engineRun, found)) {
      for (const key of ENGINE_FIELDS) if (given[key] !== undefined) { warn(`${name}: its ${key} is set by ${engineOf(engineWorld, found)}, never by the story, so it was left as it was`); delete given[key]; }
    }
    if (STATUSES[kind] && given.status !== undefined) {
      const status = statusMeant(kind, given.status);
      if (status) given.status = status;
      else if (found) { warn(`${name}: "${oneLine(given.status, 40)}" is not a state the game knows, so it was left as it was`); delete given.status; }
    }
    if (kind === "business" && partSold && !share) given.status = "sold";
    if (kind === "business" && given.income !== undefined) given.incomeSet = true;
    // "started: September 2016", "ends: in three years": read as the days they are, from the game's date.
    // (Regular money keeps them as its from and until, which it had read once and never again: "until: 2016-06-01" ended nothing already on the sheet.)
    if (kind === "regular") for (const [key, said] of [["from", fields.started ?? fields.from], ["until", fields.ends]]) if (said) given[key] = /^(none|never|no end)$/i.test(said.trim()) ? "" : (key === "from" ? startFrom : dateFrom)(said, date) || dateOf(found?.[key]);
    if (kind === "study" || kind === "job") for (const key of ["started", "ends"]) if (given[key]) given[key] = (key === "started" ? startFrom : dateFrom)(given[key], date) || given[key];
    if (kind === "job" && given.pay !== undefined && !Number.isFinite(parseAmount(given.pay))) { warn(`${name}: pay "${oneLine(given.pay, 40)}" is not an amount, so it was left as it was`); delete given.pay; }
    const make = (base) => (kind === "item" ? normalizePossession(base, c.settings.categories) : NORMALIZE[kind](base));
    if (found) {
      // A second one only when it is paid for: an Advisor restating what he has ("item add | name: X | wearing: yes")
      // was counted as buying another.
      // Bought with a quantity, that many more: the stack was replaced by the line's quantity (review, 2026-12-10).
      const quantity = kind === "item" && op === "add" && price ? found.quantity + Math.max(1, Math.trunc(Number(fields.quantity)) || 1) : undefined;
      // Work done on a property adds to what it has ("features: a new kitchen"), never replacing what earlier work added.
      if (kind === "item" && given.features !== undefined) given.features = [...list(found.features), ...String(given.features ?? "").split(/[,;\n]/)];
      // A mortgage changed by the line has its payment worked out again, unless the line gives one.
      const fresh = kind === "item" && ["owed", "rate", "years"].some((key) => given[key] !== undefined) && given.payment === undefined;
      c = { ...c, [collection]: records.map((record) => (record === found ? make({ ...record, ...(fresh ? { payment: undefined } : {}), ...given, ...(quantity ? { quantity } : {}), ...(fields.newname ? { name: fields.newname } : {}) }) : record)) };
    } else {
      if (fromWorld && yes(given.secret)) continue;
      // A business he founds (none bought, so not a going concern) is setting up until the story opens it: it earns
      // nothing before then, though its income may be set ahead. Money work trades from its first day (a trading
      // account JAX runs, a fund, shares): running.
      if (kind === "business" && op === "add" && !price && given.status === undefined && !TRADES_AT_ONCE.test(oneLine(given.kind, 160).toLowerCase())) given.status = "setting up";
      // A registered company (a Ltd, a holding company, a group) keeps its own business account unless the line says
      // not, as one made on the panel does.
      if (kind === "business" && op === "add" && given.account === undefined && REGISTERED.test(`${name} ${oneLine(given.kind, 160)}`)) given.account = "yes";
      // What it cost him in all: the price, and the mortgage taken out with it (runtime/property.js).
      if (kind === "item" && op === "add" && price && given.boughtFor === undefined) given.boughtFor = String(cents(price + (amount(given.owed) || 0)));
      // (And it is worth that, where the line gives no worth of its own: a car bought for £28,000 was worth nothing from the day he had it.)
      if (kind === "item" && op === "add" && price && given.value === undefined) given.value = String(cents(amount(given.boughtFor) / Math.max(1, Math.trunc(Number(given.quantity)) || 1)));
      if (kind === "item" && op === "add" && given.got === undefined) given.got = date;
      const made = make({ name, ...given });
      if (!made) continue;
      c = { ...c, [collection]: [...records, made] };
    }
    // Bought in an identity's name: paid from its account, and what it lacks from his Fortune.
    const buyer = price && op === "add" ? holderOf(c, { heldBy: given.heldBy || (found && found.heldBy) }) : null;
    // Paid in cash: from the buyer's wallet, what it lacks by card.
    const cashPaid = price && op === "add" && inCash ? takeCash(buyer, price, `Bought ${name}`) : null;
    if (cashPaid) {
      if (cashPaid.short) throughBank(buyer, -cashPaid.short, `Bought ${name} (the rest by card)`);
    } else if (payingCompany && price && op === "add") {
      throughBank(null, -price, `Bought ${name}`);
    } else if (buyer) {
      const done = withIdentityMoney(c, buyer.name, -price, { date, text: `bought ${name} for ${money(price)}` });
      c = done.character;
      const rest = cents(price + done.moved);
      if (rest > 0) { delta -= rest; c = withLedger(c, { date, text: `Bought ${name} (for ${buyer.name}: its account short)`, amount: -rest }); }
    } else if (price && op === "add") { delta -= price; c = withLedger(c, { date, text: `Bought ${name}`, amount: -price }); }
    if (partSold) {
      const seller = holderOf(c, found), line = share ? `Sold ${partSold}% of ${found.name}` : `Sold ${found.name}`;
      if (seller) c = withIdentityMoney(c, seller.name, price, { date, text: `${line}, ${money(price)}` }).character;
      else { delta += price; c = withLedger(c, { date, text: line, amount: price }); }
    }
    if (director?.name) {
      const company = c.businesses.find((b) => same(b.name, found?.name || name));
      const now = list(company?.directors);
      const had = now.find((d) => same(d.name, director.name));
      const salary = director.salary === undefined ? had?.salary ?? 0 : yearlySum(director.salary);
      // How good a hire is, 1 to 5 (ventures.js DIRECTOR_ROLES): as the line says; else as it was.
      const rated = director.rating !== undefined && String(director.rating).trim() !== "";
      const directors = director.leaves
        ? now.filter((d) => d !== had)
        : had ? now.map((d) => (d === had ? { ...d, role: director.role || d.role, salary: Number.isFinite(salary) ? salary : d.salary, ...(rated ? { rating: ratingOf(director.rating) } : {}), ...(director.helps !== undefined ? { helps: helpsOf(director.helps) } : {}), ...managerFields({ posts: director.posts ?? d.posts, often: director.often ?? d.often, tone: director.tone ?? d.tone }) } : d))
          : [...now, { name: director.name, role: director.role || "Director", salary: Number.isFinite(salary) ? salary : 0, ...(rated ? { rating: ratingOf(director.rating) } : {}), helps: helpsOf(director.helps), ...managerFields(director) }];
      if (company) {
        c = { ...c, businesses: c.businesses.map((b) => (b === company ? normalizeBusiness({ ...b, directors }) : b)) };
        notes.push(director.leaves ? `${director.name === "him" ? "he" : director.name} no longer a director of ${company.name}` : `${director.name === "him" ? "he" : director.name} ${had ? "now" : "made"} ${director.role || had?.role || "Director"} of ${company.name}${Number.isFinite(salary) && salary ? `, ${money(salary)} a year` : ""}`);
        if (!director.leaves && Number.isFinite(salary) && salary > 0 && !company.account) warn(`${company.name} keeps no business account of its own, so nothing is paid until it has one (account: yes)`);
      }
      // (A line that only names a director has said all it had to.)
      if (found && !Object.keys(given).length) continue;
    }
    // Put on as it is got or changed: what it replaces comes off.
    if (kind === "item" && (yes(given.wearing) || given.slot)) {
      const now = normalizeCharacter(c).possessions.find((entry) => same(entry.name, fields.newname || found?.name || name));
      if (now?.wearing) c = withItemState(normalizeCharacter(c), now.id, "worn", { date });
    }
    // (Said to be on him: out of a bag that is somewhere else.)
    else if (kind === "item" && yes(given.carried)) {
      const now = normalizeCharacter(c).possessions.find((entry) => same(entry.name, fields.newname || found?.name || name));
      if (now?.inside && !now.carried) c = withItemState(normalizeCharacter(c), now.id, "carried", { date });
    }
    // He lives in one home at a time: the one the line makes his home takes it from the rest.
    if (kind === "item" && yes(given.home)) {
      const now = c.possessions.find((entry) => same(entry.name, fields.newname || found?.name || name));
      if (now) c = { ...c, possessions: c.possessions.map((entry) => (entry !== now && entry.home ? { ...entry, home: false } : entry)) };
    }
    if (partSold) notes.push(share ? `${partSold}% of ${found.name} sold, ${share}% still his` : `${found.name} sold`);
    else notes.push(found ? `${name} updated` : `${name} ${price ? "bought" : "added"}`);
    if (kind === "business" && found && given.status === "sold" && found.status !== "sold" && !price) warn(`${found.name}: sold with no price given, so your Fortune is unchanged`);
  }
  return { character: noneTooMany(COUNTED, normalizeCharacter(character), normalizeCharacter(c)), delta: cents(delta), notes, gifts, warnings, took };
};

// The world with a reply's (or a time skip's) [CHARACTER] changes applied, Fortune moved by what was paid:
// { world, changed, notes, reply (without the lines) }.
// The uses of his powers an Advisor reply tells by name and files no line for ("Regeneration Protocol burning it off"):
// one use each, noted by the sentence that names it. In 65 replies of a Fate game one use was filed, by the records
// check ("review how powers link to the advisor", HazePURPLEx, 2026-12-13). Its numbered choices, its header and its
// other record lines are not the story, and a power only named by its leading "The" ("Living Library") counts too.
const POWER_USES_NAMED_MOST = 3;
const NOT_STORY = /^\s*(?:\d+[.)]\s|\[[^\]]*\]\s*$|\[[A-Z]+\])/;
const escaped = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const powerUsesNamed = (character, text, ops = []) => {
  const c = normalizeCharacter(character);
  const story = String(text ?? "").split("\n").filter((line) => !NOT_STORY.test(line)).join("\n");
  if (!story.trim() || !c.powers.length) return [];
  const logged = new Set(list(ops).filter((op) => op.kind === "power" && op.op === "use").map((op) => stem(op.fields?.name)));
  const sentences = story.split(/(?<=[.!?])\s+|\n+/);
  const named = [];
  for (const power of c.powers) {
    const bare = power.name.replace(/^the\s+/i, "").trim();
    if (bare.length < 4 || logged.has(stem(power.name))) continue;
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escaped(bare)}(?![\\p{L}\\p{N}])`, "iu");
    const sentence = sentences.find((entry) => pattern.test(entry));
    if (!sentence) continue;
    named.push({ kind: "power", op: "use", fields: { name: power.name, note: oneLine(sentence.replace(/[*_"“”]/g, ""), 200) } });
  }
  // More than three named at once is a list of what he can do (JAX running through them), not what he did.
  return named.length > POWER_USES_NAMED_MOST ? [] : named;
};

// One thing bought and told twice in a reply, as money spent on it and as the thing itself with its price ("spend |
// amount: 20000 | on: Mini" and "item add | name: Mini hatchback | price: 20000"), is paid for once (BUGS.md B-35): the
// same sum, by the same payer, for one name's words among the other's. How the spend line says it was paid is kept.
// (Short words say nothing of a thing where there is a longer one: "the Mini" is the "Mini Cooper".)
const PAID_HOW = ["with", "in", "method", "paidwith", "payment", "by"];
const paidOnce = (ops) => {
  const telling = (text) => { const all = wordsOf(text); const long = all.filter((word) => word.length > 3); return long.length ? long : all; };
  const doubled = new Set();
  const payerOf = (fields) => fold(`${fields?.heldBy || ""} ${fields?.account || fields?.paidby || ""}`);
  const sumOf = (fields) => parseAmount(fields?.amount ?? fields?.price ?? fields?.cost ?? fields?.value);
  const kept = ops.map((op) => {
    if (!["item", "business"].includes(op.kind) || op.op !== "add") return op;
    const price = parseAmount(op.fields?.price);
    if (!(price > 0)) return op;
    const thing = telling(op.fields.name);
    const spend = ops.find((other) => {
      if (other.kind !== "spend" || doubled.has(other) || sumOf(other.fields) !== price) return false;
      if (payerOf(other.fields) !== payerOf(op.fields)) return false;
      const on = telling(other.fields.on || other.fields.for || other.fields.what || other.fields.name);
      return thing.length > 0 && on.length > 0 && (on.every((word) => thing.includes(word)) || thing.every((word) => on.includes(word)));
    });
    if (!spend) return op;
    doubled.add(spend);
    const how = Object.fromEntries(PAID_HOW.filter((key) => spend.fields[key] && !op.fields[key] && (key === "with" || /\bcash\b/i.test(spend.fields[key]))).map((key) => [key, spend.fields[key]]));
    return { ...op, fields: { ...op.fields, ...how } };
  });
  return kept.filter((op) => !doubled.has(op));
};
export const fileCharacterReply = (world, reply, { player = "", date = "", public: fromWorld = false } = {}) => {
  // A time skip's rows, tagged here: without the bullet, number or emphasis it set one off with ("- item add …" read as
  // a kind "-", and was dropped: review, 2026-12-10).
  const asTagged = (row) => {
    const said = String(row);
    if (TAGGED.test(said)) return said;
    const lead = said.match(LEAD);
    return `[CHARACTER] ${lead ? lead[1] : said}`;
  };
  const written = paidOnce(Array.isArray(reply) ? readCharacterLines(reply.map(asTagged).join("\n")) : readCharacterLines(reply));
  const shown = Array.isArray(reply) ? "" : withoutCharacterLines(reply);
  // The Advisor's story names a power he used without its line: the game records the use itself (powerUsesNamed).
  const ops = Array.isArray(reply) || fromWorld ? written : [...written, ...powerUsesNamed(world?.character, shown, written)];
  if (!ops.length) return { world, changed: false, notes: [], gifts: [], reply: shown };
  const before = normalizeCharacter(world?.character);
  // The businesses an engine runs (engineRun.js): a story's line never sets their status or income.
  const engineRun = engineRunOf(world);
  const applied = applyCharacterOps(before, ops, { date, public: fromWorld, player, engineRun, engineWorld: world, sharedWith: (name) => offeredTo(world, name, date) });
  const done = { ...applied, character: withPremisesPayers(applied.character, world?.ventures) };
  const changed = JSON.stringify(done.character) !== JSON.stringify(before) || done.delta !== 0 || done.took.length > 0;
  if (!changed) return { world, changed: false, notes: done.warnings, warnings: done.warnings, gifts: [], reply: shown };
  // A new home of his moves where his Schedule says he is on a day with nothing planned (runtime/property.js).
  done.character = withThingsAlong(before, done.character);
  const homed = withHomeFollowed(world, before, done.character);
  const moved = withFortune({ ...homed, character: withStay(before, done.character) }, player, done.delta, done.character.settings.fortuneStat);
  // Bought past what he had: kept, as the story told it, and said (review, 2026-12-10: Fortune went below zero unsaid).
  const notes = done.delta < 0 && moved.fortune !== null && Number(moved.fortune) < 0
    ? [...done.notes, `Fortune below zero (-${money(-Number(moved.fortune))}): he has spent more than he had`]
    : done.notes;
  return { world: done.took.reduce((next, one) => withTaken(next, one.who || "", one.what, one.amount, one.date), withNamesFollowed(world, moved.world)), changed: true, notes, warnings: done.warnings, gifts: done.gifts, reply: shown };
};

// His black cards on the sheet, by the household's record of whom he gave one (runtime/household.js): a woman newly
// holding one takes one off the card item he keeps (a possession named as a card, the black one first), and one whose
// card he took back puts one back. `already` cards the same reply took off itself (an item give line) are not taken
// again. Nothing is made where he keeps no card item. { character, taken, note }.
const isCard = (item) => stem(item.name).split(" ").includes("card");
const cardItemOf = (c) => {
  const cards = c.possessions.filter(isCard);
  return cards.find((entry) => stem(entry.name).split(" ").includes("black")) || (cards.length === 1 ? cards[0] : null);
};
export const withCardsHandedOut = (character, handed, { already = 0 } = {}) => {
  const c = normalizeCharacter(character);
  const given = Math.trunc(Number(handed) || 0);
  // Handed out: less what the reply took off itself, never below none. Taken back: put back.
  const count = given > 0 ? Math.max(0, given - Math.max(0, Math.trunc(Number(already) || 0))) : given;
  const item = cardItemOf(c);
  if (!item || !count) return { character: c, taken: 0, note: "" };
  const left = item.quantity - count;
  const possessions = left > 0 ? c.possessions.map((entry) => (entry === item ? { ...entry, quantity: left } : entry)) : c.possessions.filter((entry) => entry !== item);
  return {
    character: normalizeCharacter({ ...c, possessions }),
    taken: count,
    note: count > 0 ? `${Math.min(count, item.quantity)}× ${item.name} handed out` : `${-count}× ${item.name} back`,
  };
};

// The cards a reply took off his sheet itself (an "item give | name: Black card" line), so that the same card handed
// over is not taken twice when the household's record of it is filed too. Only cards given (a lost or used one is no
// woman's), and, given `character` (the sheet before the reply), only lines that name the card item withCardsHandedOut
// takes from: every remove naming a card counted, a card not on the sheet too (review, 2026-12-10).
export const cardsTakenIn = (reply, character = null) => {
  const c = character ? normalizeCharacter(character) : null;
  const card = c ? cardItemOf(c) : null;
  return readCharacterLines(reply)
    .filter((entry) => entry.kind === "item" && entry.op === "remove" && entry.fields.how === "give")
    .filter((entry) => (c ? Boolean(card) && findRecord(c.possessions, oneLine(entry.fields.name, 100), "remove") === card : isCard({ name: entry.fields.name })))
    .reduce((sum, entry) => sum + (/^\s*all\s*$/i.test(String(entry.fields.quantity ?? "")) ? 1e6 : Math.max(1, Math.trunc(countSaid(entry.fields.quantity)) || 1)), 0);
};

// --- A time skip's period -------------------------------------------------------------------------

// The world after a period from `from` to `to`: the businesses' income paid into Fortune (a ledger line), and the
// injuries whose date has come healed. { world, income, healed }.
// His studies whose end date the period reached, still attending: the game finishes them ("Courses don't seem to end
// of there time", HazePURPLEx's save, 2026-12-13: a degree and its courses ending in June still "attending" in October).
export const studiesEnding = (character, to) => normalizeCharacter(character).studies
  .filter((study) => study.status === "attending" && study.ends && isGameDate(to) && diffGameDays(study.ends, to) >= 0);
// The year of a course he is in goes up each year on the day he began it ("Law, year 1" was still year 1 three years on, unless a skip happened to
// say otherwise). Never past the years since he began, so where the story has put him in his next year already it is let be. (Not a school's: "Year
// 11" counts from another day.)
const fullYears = (from, to) => Number(to.slice(0, 4)) - Number(from.slice(0, 4)) - (to.slice(5) < from.slice(5) ? 1 : 0);
const studyMovedOn = (study, from, to) => {
  if (study.status !== "attending" || study.kind === "school" || !/^\d$/.test(study.year) || ![study.started, from, to].every((day) => /^\d{4}-\d\d-\d\d$/.test(day))) return study;
  const since = fullYears(study.started, to), year = Math.min(since + 1, Number(study.year) + since - Math.max(0, fullYears(study.started, from)));
  return year > Number(study.year) ? { ...study, year: String(year) } : study;
};
// What ran for him over some days, at the rates of those days (payday.js): his businesses, jobs, regular money, rent in, seats, mortgages and upkeep.
const ownThing = (item) => Boolean(item.home) || isProperty(item);
// (Rented: what homesNear.js calls so. Its upkeep is its rent.)
const isRented = (item) => isProperty(item) && !item.value && !item.owed && !item.boughtFor;
const daysOfMonth = (world, c, from, to) => {
  const days = diffGameDays(from, to), row = (kind, key, of, rate, ran = days) => ({ kind, key, of, rate, days: ran });
  const firms = c.businesses.filter((b) => PAYING.has(b.status) && !b.account && b.income > 0 && his(c, b));
  const things = c.possessions.filter((item) => his(c, item)), kept = things.filter((item) => item.upkeep && !companyHolderOf(c, item) && !premisesPayerOf(c, item));
  const small = kept.filter((item) => !ownThing(item)).reduce((sum, item) => sum + item.upkeep, 0);
  return [
    ...firms.map((b) => row(b.cash ? IN_CASH : "firm", b.id, b.name, (b.income * b.stake) / 100)),
    ...seatPayFor(world, from, to).map((seat) => ({ kind: "salary", key: `seat:${seat.title}`, of: `Pay as ${seat.title}`, sum: seat.amount, days: seat.days })),
    ...c.jobs.filter((job) => job.status === "working" && job.pay > 0).map((job) => row("wages", job.id, job.name, job.pay, daysRun(from, to, job.started))),
    ...c.regular.filter((one) => one.amount > 0).map((one) => row(one.kind, one.id, one.name, one.amount * regularTimes(one.every), daysRun(from, to, one.from, one.until))),
    ...things.filter((item) => item.let && !companyHolderOf(c, item)).map((item) => row("rent", item.id, item.name, item.let)),
    ...keepFor(world?.hisUnits, from, to, keepPart(world)).map((one) => ({ kind: "units", key: one.name, of: one.name, sum: one.amount, days: one.days })),
    ...things.filter((item) => item.owed && item.payment && !companyHolderOf(c, item)).map((item) => ({ ...row("mortgage", item.id, item.name, item.payment * 12), interest: (item.owed * (item.rate || 0)) / 100 })),
    ...kept.filter(ownThing).map((item) => row(isRented(item) ? "tenancy" : "upkeep", item.id, item.name, item.upkeep)),
    row("upkeep", "things", "", small),
  ];
};
const LINE_OF = { wages: (of) => `Wages from ${of}`, rent: () => "Rent from tenants", firm: () => "Business income", cash: () => "Cash takings", mortgage: (of) => `Mortgage on ${of}`, units: (of) => `${of}: keeping them`, tenancy: (of) => `Rent: ${of}`, upkeep: (of) => (of ? `Living costs and upkeep: ${of}` : "Living costs and upkeep") };
const lineOf = (row) => (LINE_OF[row.kind] ? LINE_OF[row.kind](row.of) : row.of);
// What a payday leaves him while he owes something, bills or tax, out of what he has. `owing`: he owed something as the payday began, which is kept for
// the tax that is taken last, when his bills may be paid already.
const owesAny = (c) => owedIn(c?.debts || []) > 0 || Number(c?.taxOwed) > 0 || c?.owing === true;
const leftToLive = (world, c, has) => (owesAny(c) ? Math.min(Math.max(0, has), ruleNumber(world, "pay-living")) : 0);
// The 1st: what his month came to paid in, then his debts, the oldest first, and the month's bills paid out of his bank and after it his cash. What is
// short stays owed, each bill for itself; a mortgage keeps its own arrears, and the units he made are paid whole or not at all. `say` is given each line
// of his ledger. { world, income, upkeep, regular, mortgages, unpaid, due }.
const monthClosed = (given, player, date, { interest, say }) => {
  let world = given, { month = [], debts = [], owing: _, ...c } = normalizeCharacter(given.character);
  const owed = owesAny({ ...c, debts });
  if (owed) c = { ...c, owing: true };
  const sums = monthSums(month), of = (...kinds) => sums.filter((row) => kinds.includes(row.kind)), sumOf = (rows) => cents(rows.reduce((sum, row) => sum + row.amount, 0));
  const income = sumOf(of(...PAID_IN)), takings = sumOf(of(IN_CASH)), owes = ruleHolds(world, "pay-owed");
  // (His regular money in, an allowance or a gift, is never taxed.)
  c = withTaxable(c, sumOf(of(...TAXED)));
  for (const row of of(...PAID_IN)) say({ what: lineOf(row), days: row.days, amount: row.amount, short: row.short && "its account" });
  if (takings) { c = { ...c, cash: cents(c.cash + takings) }; for (const row of of(IN_CASH)) say({ what: lineOf(row), days: row.days, cash: row.amount }); }
  const has = fortuneOf({ ...world, character: c }, player), bank = Number.isFinite(has) && has !== null ? Math.max(0, cents(has + income)) : Infinity, can = bank === Infinity ? bank : cents(bank + c.cash);
  let left = bank === Infinity ? can : cents(can - leftToLive(world, c, can)), spent = 0;
  // (Once: "Without this, it is forgotten", and what stood owed is forgotten with it.)
  const old = debtsPaid(owes ? debts : [], left);
  debts = old.debts;
  for (const one of old.paid) { left = cents(left - one.amount); spent = cents(spent + one.amount); say({ what: `What you owed: ${one.to}`, amount: -one.amount }); }
  // (An army he wrote himself never leaves him with nothing, and nobody of it leaves him either. Out of the bank alone, never his cash.)
  const keep = sumOf(of("units")), kept = keep > 0 && keep <= Math.min(left, bank - spent) - sumOf(of("cost"));
  let unpaid = 0, due = 0;
  const paidOf = { cost: 0, units: 0, mortgage: 0, tenancy: 0, upkeep: 0 }, moved = new Map();
  for (const row of [...of("cost"), ...(kept ? of("units") : []), ...of("mortgage"), ...of("tenancy"), ...of("upkeep")]) {
    const item = row.kind === "mortgage" ? c.possessions.find((one) => one.id === row.key && one.owed && one.payment) : null, gone = row.kind === "mortgage" && !item;
    // (Of a mortgage paid off or sold with its home, only the interest of those days.)
    const sum = gone ? row.interest : item ? cents(row.amount + (item.arrears || 0) * item.payment) : row.amount, paid = cents(Math.min(sum, left)), short = cents(sum - paid), name = lineOf(row);
    if (!(sum > 0)) continue;
    left = cents(left - paid); spent = cents(spent + paid); due = cents(due + sum); unpaid = cents(unpaid + short); paidOf[row.kind] = cents(paidOf[row.kind] + paid);
    if (paid) say({ what: name, days: row.days, amount: -paid, short: short > 0 && "the money" });
    if (item) moved.set(item.id, mortgageAfter(item, { days: row.days, due: sum, made: paid, interest: interest(item) }));
    else if (short && owes) debts = withDebt(debts, { of: `${row.kind}:${row.key}`, to: row.kind === "upkeep" && !row.of ? "Upkeep of your things" : gone ? name : row.of, sum: short }, date);
  }
  if (moved.size) c = { ...c, possessions: c.possessions.map((item) => (moved.has(item.id) ? normalizePossession({ ...item, ...moved.get(item.id) }, c.settings.categories) : item)) };
  const fromCash = spent > bank ? Math.min(c.cash, cents(spent - bank)) : 0;
  if (fromCash) { c = { ...c, cash: cents(c.cash - fromCash) }; say({ what: "Cash paid in, for the bills the bank couldn't cover", amount: fromCash, cash: -fromCash }); }
  world = withFortune({ ...world, character: normalizeCharacter({ ...c, debts }) }, player, cents(income + fromCash - spent), c.settings.fortuneStat).world;
  return { world, income, upkeep: cents(paidOf.tenancy + paidOf.upkeep), regular: cents(paidOf.cost + paidOf.units), mortgages: paidOf.mortgage, unpaid, due };
};
// His ledger with a line for each thing paid in these days, however many paydays there were.
const withLinesSaid = (world, said) => {
  const lines = new Map();
  for (const line of said) { const had = lines.get(line.what); lines.set(line.what, had ? { ...line, days: (had.days || 0) + (line.days || 0), amount: cents((had.amount || 0) + (line.amount || 0)), cash: cents((had.cash || 0) + (line.cash || 0)), short: had.short || line.short } : line); }
  const c = [...lines.values()].reduce((now, { what, days, amount = 0, cash = 0, short, date }) => withLedger(now, { date, text: `${what}${days ? `, ${daysSaid(days)}` : ""}${short ? ` (not all of it: ${short} ran out)` : ""}`, amount, ...(cash ? { cash } : {}) }), normalizeCharacter(world.character));
  return { ...world, character: normalizeCharacter(c) };
};
// The days cut at his paydays; where the rule is taken out, he is paid at the end of them, as he once was.
const paydaysOf = (world, from, to) => (ruleHolds(world, "pay-day") ? monthsOf(from, to) : [{ from, to, closes: true }]);
// Money a card promised him, on its day (lifeCards/deal.js): before the month it belongs to is closed.
const withPromisesPaid = (world, player, upTo) => {
  if (!list(world?.lifeCards?.pays).length) return world;
  const { pays } = cardsRead(world.lifeCards), due = pays.filter((one) => compareGameDates(one.on, upTo) <= 0);
  return due.reduce((now, one) => withMoneyIn(now, player, { amount: one.amount, text: one.text, date: one.on }).world, due.length ? { ...world, lifeCards: { ...world.lifeCards, pays: pays.filter((one) => !due.includes(one)) } } : world);
};
// The days from `from` to `to` of his own life: studies end, injuries heal, what he built is done, his companies and identities earn and pay, and his
// own month goes on, paid in and out on each 1st (payday.js). { world, income, upkeep, regular, mortgages, unpaid (of these days' bills), behind (the
// same in months of bills), unpaidOn (the last payday it was so), healed, finished }.
// `open`: the month is only counted up, and nothing of it is paid (paydayAhead).
export const settleCharacterPeriod = (given, player, from, to, { open = false } = {}) => {
  const days = isGameDate(from) && isGameDate(to) ? Math.max(0, diffGameDays(from, to)) : 0;
  const { world: current, service } = days ? settleAppointments(given, player, from, to, normalizeCharacter, mostOf("m-directors")) : { world: given, service: new Map() };
  let world = current;
  let c = withPremisesPayers(world?.character, world?.ventures);
  const ending = studiesEnding(c, to).map((study) => study.id || study.name);
  if (ending.length) c = { ...c, studies: c.studies.map((study) => (ending.includes(study.id || study.name) ? { ...study, status: "finished" } : study)) };
  const finished = c.studies.filter((study) => ending.includes(study.id || study.name)).map((study) => study.name);
  const studies = c.studies.map((study) => studyMovedOn(study, from, to)), yearsUp = studies.some((study, index) => study !== c.studies[index]);
  if (yearsUp) c = { ...c, studies };
  // Salaries: each company keeping its own account pays its directors for the days, out of that account and never more
  // than it holds; his own waits for the payday (or goes into the account of the identity holding the company), an
  // identity's into its account, anyone else's to them.
  // (Whoever runs one for him takes nothing for it, once his Leadership is among the best: yourStats.js.)
  const self = statsAtWork(world), forNothing = (director) => { const job = directorJob(director); return self.freeManager && !isHim(director, player) && job?.role === "ceo" && job.part === 1; };
  const salaries = [];
  let moved = Boolean(finished.length || yearsUp);
  if (days) {
    for (const [index, company] of c.businesses.entries()) {
      if (!company.account || ["closed", "sold"].includes(company.status)) continue;
      let payrollDue = 0, payrollPaid = 0;
      const periods = service.get(index) || list(company.directors).filter(d => d.salary > 0).map(director => ({ director, days }));
      for (const { director, days: paidDays } of periods) {
        if (!paidDays || forNothing(director)) continue;
        const handler = payrollAgent(world, c, player, company, to);
        const due = cents((director.salary * paidDays) / 365);
        const him = isHim(director, player);
        const done = withCompanyMoney(c, company.name, -due, { date: to, text: `Salary: ${him ? "him" : director.name}, ${daysSaid(paidDays)}${handler ? " via " + handler : ""}`, taxable: true });
        c = done.character;
        const paid = cents(-done.moved);
        payrollDue += Math.round(due * 100);
        payrollPaid += Math.round(paid * 100);
        if (!paid) continue;
        moved = true;
        const holder = him ? holderOf(c, company) : c.identities.find((entry) => same(entry.name, director.name)) || null;
        if (holder) c = withIdentityMoney(c, holder.name, paid, { date: to, text: `${money(paid)} salary from ${company.name}, ${daysSaid(paidDays)}` }).character;
        else if (him) salaries.push({ kind: "salary", key: `firm:${company.name}`, of: `Salary from ${company.name}`, sum: paid, short: paid < due });
      }
      if (payrollDue) world = payrollReport(world, c, player, company, to, payrollDue, payrollPaid);
    }
  }
  // What those who follow a religion he founded give him by the month, a gift and so untaxed (religions/religions.js).
  const gifts = days ? followersPay(world, from, to).map((line) => ({ kind: "gift", key: line.text, of: line.text, sum: line.amount })) : [];
  const interest = (item) => self.interest * interestBy(world, item);
  const property = settleProperties(c, { days, to, interest });
  c = property.character;
  moved ||= property.changed;
  // What he was building and is done by now stands among his things.
  const built = withBuildsDone(c, to);
  moved ||= built !== c;
  c = built;
  const healed = c.health.injuries.filter((injury) => injury.heals && isGameDate(to) && diffGameDays(injury.heals, to) >= 0);
  if (healed.length) { moved = true; c = { ...c, health: { ...c.health, injuries: c.health.injuries.filter((injury) => !healed.includes(injury)) } }; }
  // Each identity's own: what its businesses earn goes into its account or its wallet, and what its things cost comes out of it.
  if (days) {
    for (const identity of c.identities) {
      const take = cents((yearlyCashIncome(c, identity) * days) / 365);
      if (!take) continue;
      c = { ...c, identities: c.identities.map((entry) => (entry.id === identity.id ? { ...entry, cash: cents(entry.cash + take) } : entry)) };
      c = withLedger(c, { date: to, text: `${identity.name}: cash takings, ${daysSaid(days)}`, amount: 0, cash: take, theirs: take, of: identity.id });
      moved = true;
    }
    // A company keeping its own account is paid its income there, never into his Fortune. Never one an engine runs: its
    // engine pays it what it made (engineRun.js), and a set income would pay it twice.
    const run = engineRunOf(world);
    for (const company of c.businesses.filter((b) => b.account && !b.cash && PAYING.has(b.status) && b.income > 0 && !isEngineRun(run, b))) {
      const done = withCompanyMoney(c, company.name, cents((company.income * days) / 365), { date: to, text: `Income, ${daysSaid(days)}`, taxable: true });
      if (done.moved) { c = done.character; moved = true; }
    }
    for (const identity of c.identities) {
      const held = identityHoldings(c, identity);
      const earned = cents(((held.income - yearlyCashIncome(c, identity)) * days) / 365);
      const owes = cents((held.upkeep * days) / 365);
      const net = cents(earned - owes);
      if (!net) continue;
      const done = withIdentityMoney(c, identity.name, net, { date: to, text: `${net > 0 ? `earned ${money(net)}` : `paid ${money(-net)} in upkeep`}, ${daysSaid(days)}` });
      if (done.moved) { c = done.character; moved = true; }
    }
  }
  // His own month.
  const parts = days ? paydaysOf(world, from, to) : [], last = parts.findLastIndex((part) => part.closes), said = [], sum = { income: 0, upkeep: 0, regular: 0, mortgages: 0, unpaid: 0, behind: 0, unpaidOn: "" };
  world = { ...world, character: normalizeCharacter(c) };
  let gone = 0;
  for (const [at, part] of parts.entries()) {
    const ran = diffGameDays(part.from, part.to), share = (row) => cents(cents((row.sum * (gone + ran)) / days) - cents((row.sum * gone) / days));
    const rows = monthRows([...daysOfMonth(world, world.character, part.from, part.to), ...salaries.map((row) => ({ ...row, sum: share(row), days: ran })), ...(at === last ? gifts.map((row) => ({ ...row, days: ran })) : [])]);
    gone += ran;
    if (rows.length) { moved = true; world = { ...world, character: normalizeCharacter({ ...world.character, month: withDays(world.character.month || [], rows) }) }; }
    if (!part.closes || open) continue;
    world = withPromisesPaid(world, player, ruleHolds(world, "pay-day") ? addGameDays(part.to, -1) : part.to);
    const say = (line) => said.push({ ...line, date: part.to });
    if (world.character.month || world.character.debts) {
      const done = monthClosed(world, player, part.to, { interest, say });
      world = done.world; moved = true;
      for (const key of ["income", "upkeep", "regular", "mortgages", "unpaid"]) sum[key] = cents(sum[key] + done[key]);
      if (done.unpaid) { sum.behind += done.unpaid / done.due; sum.unpaidOn = part.to; }
    }
    // (The tax of the last of them waits for what else these days bring: settleTaxes.)
    if (at < last && (world.character.taxable || world.character.taxOwed)) { world = withTaxPaid(world, player, { date: part.to, say }).world; moved = true; }
  }
  if (said.length) world = withLinesSaid(world, said);
  const promised = days && !open ? withPromisesPaid(world, player, to) : world;
  if (promised !== world) { world = promised; moved = true; }
  return { world: moved ? world : current, ...sum, healed: healed.map((injury) => injury.what), finished };
};
/**
 * The next payday as it looks from today, as if nothing changed until then: { date, comes: [{ what, amount }], due: [{ what, amount }], in, out, left, owed, stays },
 * `left` what would stand in his bank and on him after it, `owed` what he couldn't pay of it and `stays` whether that stays owed. What he owes already is among `due`. Cash work comes in with the
 * rest. Nothing is changed by asking. null where there is no payday (the rule taken out) or the game keeps no Fortune of his.
 */
export const paydayAhead = (world, player, date) => {
  const has = fortuneOf(world, player);
  if (!isGameDate(date) || !ruleHolds(world, "pay-day") || !Number.isFinite(has) || has === null) return null;
  const on = nextPayday(date), c = normalizeCharacter(settleCharacterPeriod(world, player, date, on, { open: true }).world.character), sums = monthSums(c.month || []);
  const sumOf = (rows) => cents(rows.reduce((sum, row) => sum + row.amount, 0)), thing = (row) => c.possessions.find((item) => item.id === row.key);
  const comes = [...sums.filter((row) => PAID_IN.includes(row.kind) || row.kind === IN_CASH).map((row) => ({ what: lineOf(row), amount: row.amount })),
    ...cardsRead(world.lifeCards).pays.filter((one) => compareGameDates(one.on, on) < 0).map((one) => ({ what: one.text, amount: one.amount }))];
  const bills = sums.filter((row) => PAID_OUT.includes(row.kind)).map((row) => ({ what: lineOf(row), amount: row.kind === "mortgage" ? cents(row.amount + (thing(row)?.arrears || 0) * (thing(row)?.payment || 0)) : row.amount }));
  const tax = cents((c.taxOwed || 0) + ((c.taxable || 0) + sumOf(sums.filter((row) => TAXED.includes(row.kind)))) * taxRates(c).personal / 100);
  const due = [...(c.debts || []).map((one) => ({ what: `Still owed: ${one.to}`, amount: one.sum })), ...bills, ...(tax > 0 ? [{ what: "Income tax", amount: tax }] : [])], all = { in: sumOf(comes), out: sumOf(due) };
  const can = Math.max(0, cents(has + c.cash + all.in)), living = leftToLive(world, { debts: c.debts, taxOwed: c.taxOwed }, can), met = Math.min(cents(all.out - Math.max(0, tax)), cents(can - living));
  // (His tax comes out of the bank alone, never his cash.)
  const bank = Math.max(0, cents(can - c.cash - sumOf(sums.filter((row) => row.kind === IN_CASH)) - met)), paid = cents(met + Math.min(Math.max(0, tax), Math.max(0, cents(bank - Math.max(0, cents(living - (can - met - bank)))))));
  return { date: on, comes, due, ...all, left: cents(can - paid), owed: cents(all.out - paid), stays: ruleHolds(world, "pay-owed") };
};

// Tax ("No tax", review, 2026-12-16; "lets do a simple version, keep cash untaxed", HazePURPLEx): a flat percent of
// his companies' profits (their trading, withCompanyMoney's taxable lines; losses carried to later profit) and of what
// he earns (salary, wages, his businesses' takings, rent, what he pays himself from a company), his with his payday;
// cash and money into his identities untaxed. 0 in his settings for none.
export const TAX_DEFAULTS = Object.freeze({ company: 20, personal: 30 });
export const taxRates = (character) => ratesIn(normalizeCharacter(character).settings);
const ratesIn = (settings) => {
  const usual = taxOfCountry(settings.country) || TAX_DEFAULTS;
  return { company: settings.taxCompany ?? usual.company, personal: settings.taxPersonal ?? usual.personal };
};
const withTaxable = (c, earned) => (earned > 0 ? { ...c, taxable: cents((Number(c.taxable) || 0) + earned) } : c);
// The world with this skip's tax paid: his on what he earned, from his Fortune (never below nothing: what he cannot
// pay is still owed, kept taxable); each company's on its profit less the losses it carries, from its account (what it
// cannot pay owed, `taxOwed`, paid first next time). { world, paid: { him, companies: { name: amount } }, notes }.
// Each of his companies' worth, brought up to what its ventures make it, at the end of a time skip: a company making
// £18,000 a month read "worth £100", its share capital (HazePURPLEx's Z-Corpo, 2026-12-16). The game's own figure goes
// down as well as up; one he or the story set higher stays. { world, notes }
// `deals(company)`: what his signed deals add to it (deals.js dealsWorth).
// A holding company is worth what it owns ("Does a holding company correctly value based on its subsidiaries", "Yes do
// it", HazePURPLEx, 2026-12-21): its own worth and, for each company of his under it (its `parent`), its share of that
// one's whole worth, that company's `stake` being the holding's share of it. Worked from the bottom of the tree up, so a
// company under a company under it counts through both; `held` keeps the part that came from below, so the next time
// its own is `value - held` and nothing is counted twice. A loop of parents counts as no parent. Pure.
export const withHoldingWorths = (character) => {
  const c = normalizeCharacter(character);
  const live = c.businesses.filter((b) => !["sold", "closed"].includes(b.status));
  const parentOf = parentsAmong(live);
  const depth = (b) => { let n = 0; for (let up = parentOf.get(b); up; up = parentOf.get(up)) n += 1; return n; };
  const total = new Map();
  for (const b of [...live].sort((a, z) => depth(z) - depth(a))) {
    // (Its own part may read below nothing: a worth he set, or the market's, under what it holds.)
    const own = (Number(b.value) || 0) - (Number(b.held) || 0);
    const held = Math.round(live.filter((one) => parentOf.get(one) === b).reduce((sum, one) => sum + ((total.get(one)?.value || 0) * (Number(one.stake) || 0)) / 100, 0));
    total.set(b, held || b.held ? { held, value: Math.max(0, Math.round(own + held)) } : { held: 0, value: b.value });
  }
  let changed = false;
  const businesses = c.businesses.map((b) => {
    const worked = total.get(b);
    if (!worked || (worked.value === b.value && worked.held === (b.held || 0))) return b;
    changed = true;
    const { held: _held, ...rest } = b;
    return { ...rest, value: worked.value, ...(worked.held > 0 ? { held: worked.held } : {}) };
  });
  return changed ? { ...c, businesses } : c;
};
// The same for the world, where a share of a company moved or its worth did: a holding on the stock market keeps its
// market figure in step (its `base` and `marked`, investors.js), so what it holds is never taken for a price move.
export const withGroupWorths = (world) => {
  if (!world?.character) return world;
  const before = normalizeCharacter(world.character);
  const after = withHoldingWorths(before);
  const moved = new Map(after.businesses.flatMap((b, at) => (b.value === before.businesses[at].value ? [] : [[firmOf(b.name), { was: before.businesses[at].value, now: b.value }]])));
  if (after === before || (!moved.size && JSON.stringify(after.businesses) === JSON.stringify(before.businesses))) return world;
  const floats = list(world.deals?.floats).map((one) => { const by = moved.get(firmOf(one?.company)); return by && one.marked === by.was ? { ...one, base: Math.max(0, one.base + by.now - by.was), marked: by.now } : one; });
  return { ...world, character: after, ...(list(world.deals?.floats).length ? { deals: { ...world.deals, floats } } : {}) };
};
export const withCompanyWorths = (world, { date = "", deals = () => 0 } = {}) => {
  if (!world?.character) return { world, notes: [] };
  const c = normalizeCharacter(world.character);
  const notes = [];
  const priced = list(world.ventures?.ventures).length || list(world.deals?.deals).length;
  // One on the stock market is worked from what it is worth by its profits (`base`), never from last time's price.
  const unmarked = (b) => {
    const one = list(world.deals?.floats).find((entry) => firmOf(entry?.company) === firmOf(b.name));
    if (!one || one.marked !== b.value || !(b.held > 0)) return b;
    return { ...b, value: one.base, ...(b.worthAuto === one.marked && one.base > b.held ? { worthAuto: one.base - b.held } : {}) };
  };
  const businesses = c.businesses.map(unmarked).map((b) => {
    const signed = priced ? deals(b.name) : 0;
    if (!priced || ["sold", "closed"].includes(b.status) || (!signed && !companyVentures(world.ventures, b.name).length)) return b;
    // Its own worth, apart from its share of the companies under it (`held`: withHoldingWorths adds that back).
    const own = (Number(b.value) || 0) - (Number(b.held) || 0);
    const worth = Math.max(0, Number((companyWorth(world.ventures, b.name, { directors: b.directors, account: Boolean(b.account), date }) + signed).toPrecision(3)));
    const games = b.worthAuto > 0 && own === b.worthAuto;
    if (worth === own || (!games && worth <= own)) return b;
    // One that makes nothing now has no figure of the game's: the last stands.
    if (!worth) return b;
    return { ...b, value: worth + (Number(b.held) || 0), worthAuto: worth };
  });
  const grouped = withHoldingWorths({ ...c, businesses });
  for (const b of grouped.businesses) {
    const was = c.businesses.find((one) => one.id === b.id && one.name === b.name);
    if (was && was.value !== b.value) notes.push(`${b.name} worth ${was.value} -> ${b.value}`);
  }
  return notes.length ? { world: { ...world, character: grouped }, notes } : { world, notes };
};
// His own income tax, on all he has earned since it was last paid, from his Fortune and never below nothing. What he can't pay is owed as a sum, at the
// rate it was earned at. `say` is given the line of his ledger; without it the line is written. { world, paid, owed }.
const withTaxPaid = (world, player, { date, say = null }) => {
  const { taxable = 0, taxOwed = 0, owing = false, ...c } = normalizeCharacter(world?.character), { personal } = taxRates(c), due = cents(taxOwed + (personal > 0 ? (taxable * personal) / 100 : 0)), next = { ...world, character: normalizeCharacter(c) };
  // (Where he keeps no Fortune the game moves, nothing is taken, and nothing is written as paid: as withMoneyOut.)
  const has = fortuneOf(next, player);
  if (!(due > 0) || !Number.isFinite(has) || has === null) return { world: next, paid: 0, owed: 0 };
  const room = Math.max(0, cents(has - Math.max(0, leftToLive(next, { debts: c.debts, taxOwed, owing }, cents(Math.max(0, has) + c.cash)) - c.cash))), paid = Math.min(due, room), owed = cents(due - paid), line = { what: personal > 0 ? `Income tax, ${personal}% of earnings` : "Income tax", amount: -paid };
  if (paid > 0 && say) say(line);
  const kept = { ...next.character, ...(owed > 0 ? { taxOwed: owed } : {}) }, told = paid > 0 && !say ? withLedger(kept, { date, text: line.what, amount: line.amount }) : kept;
  return { world: withFortune({ ...next, character: normalizeCharacter(told) }, player, -paid, c.settings.fortuneStat).world, paid, owed };
};
// What he owes paid out of what has come in since the month was closed (what space and his businesses brought him in the same days).
const withDebtsPaid = (world, player, date) => {
  const c = normalizeCharacter(world?.character), has = fortuneOf(world, player);
  if (!c.debts || !Number.isFinite(has) || has === null) return world;
  const bank = Math.max(0, cents(has)), can = cents(bank + c.cash), done = debtsPaid(c.debts, cents(can - leftToLive(world, c, can))), spent = cents(done.paid.reduce((sum, one) => sum + one.amount, 0));
  if (!spent) return world;
  const fromCash = spent > bank ? cents(spent - bank) : 0;
  const told = [...done.paid.map((one) => ({ text: `What you owed: ${one.to}`, amount: -one.amount })), ...(fromCash ? [{ text: "Cash paid in, for the bills the bank couldn't cover", amount: fromCash, cash: -fromCash }] : [])].reduce((now, line) => withLedger(now, { date, ...line }), { ...c, debts: done.debts, cash: cents(c.cash - fromCash) });
  return withFortune({ ...world, character: normalizeCharacter(told) }, player, cents(fromCash - spent), c.settings.fortuneStat).world;
};
// `from`: the day these days began. His own tax is due with his payday, so without one among them it waits; `own` false leaves it for later in the same
// days, so that what comes in between is taxed with the rest, in one sum. With no `from` it is due now.
export const settleTaxes = (world, player, { date = "", from = "", own = true } = {}) => {
  // Nothing to tax (no taxed money gathered, no company with an account): the world as it was, never a character
  // sheet written into a game that keeps none.
  const sheet = world?.character && typeof world.character === "object" ? world.character : null;
  const mine = own && (!from || !ruleHolds(world, "pay-day") || paydayIn(from, date)) && (Number(sheet?.taxable) > 0 || Number(sheet?.taxOwed) > 0 || list(sheet?.debts).length > 0), firms = list(sheet?.businesses).some((b) => Number(b?.taxable) || Number(b?.taxOwed) > 0);
  if (!sheet || (!mine && !firms)) return { world, paid: { him: 0, companies: {} }, notes: [] };
  let c = normalizeCharacter(world?.character);
  const rates = taxRates(c);
  const notes = [];
  const companies = {};
  for (const company of c.businesses.filter((b) => b.account)) {
    const profit = cents(Number(company.taxable) || 0);
    const loss = cents(Number(company.taxLoss) || 0);
    const base = cents(profit - loss);
    const due = rates.company > 0 && base > 0 ? cents((base * rates.company) / 100) : 0;
    const owed = cents((Number(company.taxOwed) || 0) + due);
    c = { ...c, businesses: c.businesses.map((b) => {
      if (b.id !== company.id || b.name !== company.name) return b;
      const { taxable: _t, taxLoss: _l, taxOwed: _o, ...rest } = b;
      return { ...rest, ...(base < 0 ? { taxLoss: cents(-base) } : {}) };
    }) };
    if (owed > 0) {
      const done = withCompanyMoney(c, company.name, -owed, { date, text: `Corporation tax, ${rates.company}% of the profit` });
      c = done.character;
      const paid = cents(-done.moved);
      if (paid < owed) c = { ...c, businesses: c.businesses.map((b) => (b.id === company.id && b.name === company.name ? { ...b, taxOwed: cents(owed - paid) } : b)) };
      if (paid) companies[company.name] = paid;
      notes.push(`${company.name}: ${money(paid)} corporation tax${paid < owed ? ` (${money(owed - paid)} still owed)` : ""}`);
    }
  }
  const next = { ...world, character: normalizeCharacter(c) };
  if (!mine) return { world: next, paid: { him: 0, companies }, notes };
  const done = withTaxPaid(from ? withDebtsPaid(next, player, date) : next, player, { date });
  if (done.paid || done.owed) notes.push(`income tax ${money(done.paid)}${done.owed ? ` (${money(done.owed)} still owed)` : ""}`);
  return { world: done.world, paid: { him: done.paid, companies }, notes };
};

// The world with money paid in to him from outside (what a woman gives him: runtime/affairs.js allowancesFor): into his
// Fortune with a ledger line, or into one of his identities' accounts where `to` names one. { world, paid, into }.
// `cash`: paid in cash, into his wallet or the identity's (his turf's take, a cash business): never through a bank.
export const withMoneyIn = (world, player, { amount: sum = 0, text: what = "", date = "", to = "", cash = false, company = "", taxable = false } = {}) => {
  const paid = cents(Number(sum) || 0);
  if (!(paid > 0)) return { world, paid: 0, into: "" };
  let c = normalizeCharacter(world?.character);
  // Into a company's own business account (`company`), where it keeps one: never through his Fortune.
  const firm = !cash && company ? c.businesses.find((b) => b.account && firmOf(b.name) === firmOf(company)) : null;
  if (firm) {
    const done = withCompanyMoney(c, firm.name, paid, { date, text: what, taxable });
    // Takings in: it trades. One still "setting up" is running from its first ("No trade yet" on a company whose app paid
    // it £12,000: HazePURPLEx, 2026-12-15).
    const trading = done.moved > 0 && firm.status === "setting up"
      ? { ...done.character, businesses: done.character.businesses.map((b) => (b.id === firm.id ? { ...b, status: "running" } : b)) }
      : done.character;
    return { world: { ...world, character: normalizeCharacter(trading) }, paid: done.moved, into: firm.name, company: true };
  }
  const identity = to ? c.identities.find((entry) => same(entry.name, to)) : null;
  if (cash) {
    c = identity
      ? { ...c, identities: c.identities.map((entry) => (entry === identity ? { ...entry, cash: cents(entry.cash + paid) } : entry)) }
      : { ...c, cash: cents(c.cash + paid) };
    c = withLedger(c, { date, text: identity ? `${identity.name}: ${what}` : what, amount: 0, cash: paid, ...(identity ? { theirs: paid, of: identity.id } : {}) });
    return { world: { ...world, character: normalizeCharacter(c) }, paid, into: identity ? identity.name : "", cash: true };
  }
  if (identity) {
    const done = withIdentityMoney(c, identity.name, paid, { date, text: `${what}, ${money(paid)} in` });
    return { world: { ...world, character: normalizeCharacter(done.character) }, paid: done.moved, into: identity.name };
  }
  c = withLedger(c, { date, text: what, amount: paid });
  // (Earnings, `taxable`: taxed at the next settleTaxes. Cash above, and an identity's, are not.)
  if (taxable) c = withTaxable(c, paid);
  const moved = withFortune({ ...world, character: normalizeCharacter(c) }, player, paid, c.settings.fortuneStat);
  return { world: moved.world, paid, into: "" };
};

// What he has to pay his own way with: his bank and the cash on him, or null where the game keeps no Fortune of his.
export const ownFunds = (world, player) => { const has = fortuneOf(world, player); return Number.isFinite(has) && has !== null ? cents(Math.max(0, has) + (Number(world?.character?.cash) || 0)) : null; };

// The world with money he pays out (a venture's running costs: runtime/ventures.js) taken from his Fortune, a ledger
// line for it; never more than his Fortune holds. `from`: one of his identities, whose own account pays instead (never
// below nothing either). `cash`: out of his wallet or the identity's instead. `company`: out of that company's own
// business account instead. { world, paid, from }.
export const withMoneyOut = (world, player, { amount: sum = 0, text: what = "", date = "", from = "", cash = false, company = "", taxable = false } = {}) => {
  const owed = cents(Number(sum) || 0);
  if (!(owed > 0)) return { world, paid: 0, from: "" };
  let c = normalizeCharacter(world?.character);
  // Out of a company's own business account, never below nothing: what it cannot pay goes unpaid.
  const firm = !cash && company ? c.businesses.find((b) => b.account && firmOf(b.name) === firmOf(company)) : null;
  if (firm) {
    const done = withCompanyMoney(c, firm.name, -owed, { date, text: what, taxable });
    return { world: { ...world, character: normalizeCharacter(done.character) }, paid: cents(-done.moved), from: firm.name, company: true };
  }
  const identity = from ? c.identities.find((entry) => same(entry.name, from)) : null;
  // Paid in cash (a cash business's riders and stock): out of his wallet or the identity's, never below nothing.
  if (cash) {
    const has = identity ? identity.cash : c.cash;
    const paid = cents(Math.min(owed, Math.max(0, has)));
    if (!(paid > 0)) return { world, paid: 0, from: identity ? identity.name : "", cash: true };
    c = identity
      ? { ...c, identities: c.identities.map((entry) => (entry === identity ? { ...entry, cash: cents(entry.cash - paid) } : entry)) }
      : { ...c, cash: cents(c.cash - paid) };
    c = withLedger(c, { date, text: identity ? `${identity.name}: ${what}` : what, amount: 0, cash: -paid });
    // (His own business's costs that his bank couldn't pay come off what he is taxed on all the same.)
    if (taxable && !identity) c = { ...c, taxable: Math.max(0, cents((Number(c.taxable) || 0) - paid)) };
    return { world: { ...world, character: normalizeCharacter(c) }, paid, from: identity ? identity.name : "", cash: true };
  }
  if (identity) {
    const done = withIdentityMoney(c, identity.name, -owed, { date, text: `${what}, ${money(Math.min(owed, identity.fortune))} out` });
    return { world: { ...world, character: normalizeCharacter(done.character) }, paid: cents(-done.moved), from: identity.name };
  }
  const has = fortuneOf(world, player);
  const paid = Number.isFinite(has) && has !== null ? Math.min(owed, Math.max(0, cents(has))) : owed;
  if (!(paid > 0)) return { world, paid: 0 };
  // Where he keeps no Fortune the game can move, nothing is taken, and the ledger does not say it was.
  const moved = withFortune(world, player, -paid, c.settings.fortuneStat);
  if (moved.world === world) return { world, paid: 0 };
  c = withLedger(c, { date, text: what, amount: -paid });
  // (A business of his own's costs, `taxable`: off what he is taxed on, never below nothing.)
  if (taxable) c = { ...c, taxable: Math.max(0, cents((Number(c.taxable) || 0) - paid)) };
  return { world: { ...moved.world, character: normalizeCharacter(c) }, paid };
};

// The world with what his projects were paid over a period taken out of his Fortune, a ledger line for it: the person
// the player plays pays his ventures from his own money (runtime/personFunds.js). { world, fortune }; the world as it
// was for nothing paid, or where the scenario keeps no Fortune stat.
export const chargeProjectSpending = (world, player, amount, date) => {
  const paid = cents(Number(amount) || 0);
  if (!(paid > 0)) return { world, fortune: null };
  const c = normalizeCharacter(world?.character);
  const moved = withFortune(world, player, -paid, c.settings.fortuneStat);
  if (moved.world === world) return { world, fortune: null };
  const ledger = withLedger(c, { date, text: "Paid to projects", amount: -paid });
  return { world: { ...moved.world, character: normalizeCharacter(ledger) }, fortune: moved.fortune };
};

// The world with a ledger line for what his research cost over a period: science.js settleResearch has already taken it
// from his own record, and nothing told him where it went ("Why are the prices so weird", HazePURPLEx, 2026-12-11: a
// month's Fortune fell by twice his rent, and the Wealth tab showed only the rent). The world as it was for nothing.
export const noteResearchPaid = (world, amount, date, days = 0) => {
  const paid = cents(Number(amount) || 0);
  if (!(paid > 0)) return world;
  const c = normalizeCharacter(world?.character);
  const line = withLedger(c, { date, text: `Research${days > 0 ? `, ${days} day${days === 1 ? "" : "s"}` : ""}`, amount: -paid });
  return { ...world, character: normalizeCharacter(line) };
};

// --- As the readings are told it ------------------------------------------------------------------

// His powers, one a line, grouped by their level as the sheet gives it ("Always on", "The First Ring: active"), the
// groups in the order the sheet first has them: one line of sixteen powers parted by "|" was skimmed ("review how
// powers link to the advisor", HazePURPLEx, 2026-12-13).
export const powerLine = (p, { date = "", mark = () => "" } = {}) => `- ${p.name}${p.does ? `: ${p.does}` : ""}${p.when ? `; when: ${p.when}` : ""}${p.limits ? `; limits: ${p.limits}` : ""}${p.effects ? `; the game applies: ${p.effects}` : ""}${settingText(p) ? `; ${settingText(p)}` : ""}${p.lastUsed && !p.always ? `; last used ${p.lastUsed}` : ""}${readinessText(p, date) ? `; ${readinessText(p, date)}` : ""}${mark(p)}`;
export const powersToldLast = (character) => list(character?.powers).some((power) => power.always || power.when);
const powersText = (powers, options = {}) => {
  const groups = new Map();
  for (const power of powers) groups.set(power.level, [...(groups.get(power.level) || []), power]);
  return [...groups].map(([level, here]) => `Powers${level ? ` (${level})` : ""}:\n${here.map((p) => powerLine(p, options)).join("\n")}`).join("\n");
};

const money = (value) => (value >= 1e9 ? `${cents(value / 1e9)}bn` : value >= 1e6 ? `${cents(value / 1e6)}m` : value >= 1e3 ? `${cents(value / 1e3)}k` : String(cents(value)));

// The sheet in a few lines. `secrets`: the Advisor's view, everything; otherwise what the world could know.
// A property's own, on the sheet the AI reads: worth, mortgage, letting, features, holder.
const propertyText = (c, item) => {
  const bits = [
    item.home ? "his home" : "",
    item.home && item.homeKind ? `what it is: ${HOME_KINDS[item.homeKind].label.toLowerCase().replace("your own", "his own")}` : "",
    item.value && item.boughtFor && item.boughtFor !== item.value ? `bought for ${money(item.boughtFor)}, worth ${money(item.value)} now` : "",
    item.owed ? `mortgage: ${money(item.owed)} owed, ${money(item.payment)} a month (paid by the game)${item.arrears ? `, ${monthsBehind(item)} months behind` : ""}` : "",
    item.usedBy ? `${item.use || "premises"} of ${item.usedBy}${premisesPayerOf(c, item) ? ` (its upkeep${item.let ? " and its rent to him" : ""} paid from ${premisesPayerOf(c, item).name}'s account)` : ""}` : "",
    item.let ? `let${item.usedBy ? ` to ${item.usedBy}` : item.tenant ? ` to ${item.tenant}` : ""} for ${money(item.let)} a year (paid in by the game)` : "",
    item.features?.length ? `has ${item.features.join(", ")}` : "",
    // (Who lives with him at home is said below: "He lives at …, with …".)
    item.residents && !item.home ? `living there: ${item.residents}` : "",
    companyHolderOf(c, item) ? `held by ${companyHolderOf(c, item).name}` : "",
  ].filter(Boolean);
  return bits.length ? ` [${bits.join("; ")}]` : "";
};
// Where a thing on him is, and what is left of an open one: " (wearing, head)", " (wearing one, head)" where he has more of it (GitHub report 162), " (on him, right hand)", " (on him, in Black backpack)", ", 12 glasses left".
const onHimText = (item, items) => {
  const bag = item.inside ? items.find((one) => one.id === item.inside) : null, at = bag ? `in ${bag.name}` : item.wearing || /hand$/.test(item.place || "") ? String(item.place === "on" ? "" : item.place || "").replace("-", " ") : "";
  return `${item.left ? `, ${item.left} ${item.unit || "servings"} left in the open one` : ""}${item.wearing ? ` (wearing${item.quantity > 1 ? " one" : ""}${at ? `, ${at}` : ""})` : item.carried ? ` (on him${at ? `, ${at}` : ""})` : bag ? ` (${at})` : ""}`;
};
// The very words his Advisor is told of what is on him, for him to read on his Things page.
export const onHimTold = (character) => {
  const c = normalizeCharacter(character);
  return c.possessions.filter((item) => item.wearing || item.carried).map((item) => `${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.name}${onHimText(item, c.possessions)}${item.secret ? " [secret]" : ""}${holderOf(c, item) ? ` [held by ${holderOf(c, item).name}]` : ""}`);
};
// When the game pays and charges what it does by itself: on his payday (payday.js), or every time skip where the scenario's Rules & AI page took
// that rule out. The words the owner agreed to, 2 January 2027. And what he still owes, each with its sum.
const whenPaid = (payday) => (payday ? "on the 1st of each month" : "every time skip");
const owedSaid = (c) => [...list(c.debts).map((one) => `${one.to} ${money(one.sum)}`), ...(c.taxOwed > 0 ? [`income tax ${money(c.taxOwed)}`] : [])];
export const characterSheetText = (character, { secrets = false, fortune = null, date = "", own = 0, payday = false } = {}) => {
  const c = normalizeCharacter(character), monthly = payday && fortune !== null, when = whenPaid(monthly);
  // An identity's things are its own: the Advisor sees them marked so, the world never sees them as his.
  const shown = (record) => secrets || (!record.secret && his(c, record));
  const mark = (record) => `${secrets && record.secret ? " [secret]" : ""}${secrets && holderOf(c, record) ? ` [held by ${holderOf(c, record).name}]` : ""}`;
  const businesses = c.businesses.filter(shown);
  // (His robots are told of by themselves: workers.js.)
  const robots = new Set(workersOf(c).map((build) => fold(build.name)));
  const items = c.possessions.filter((item) => shown(item) && !robots.has(fold(item.name)));
  // (Powers that say when they matter are told on their own, read last: powersInPlay.js.)
  const powers = powersToldLast(c) ? [] : c.powers.filter(shown);
  const lines = [];
  if (c.born) lines.push(bornText(c.born, date, c));
  // His bank (his Fortune) and the cash on him, apart: crime and cash work pay the wallet, the rest the bank.
  if (fortune !== null) lines.push(`Fortune (his bank): ${money(fortune)}; cash on him: ${money(c.cash)}${yearlyCashIncome(c) ? ` (his cash businesses pay ${money(yearlyCashIncome(c))} a year into it)` : ""}${businesses.length ? `; business income ${money(yearlyIncome({ ...c, businesses }))} a year` : ""};${yearlyPay(c) ? ` job pay ${money(yearlyPay(c))} a year;` : ""} living costs and upkeep ${money(yearlyUpkeep(c))} a year (paid by the game as time passes).`);
  if (monthly) lines.push("Payday: the game pays in the player's income and takes rent, bills, mortgage and income tax once a month, on the 1st. What is spent or earned in the story moves at once.");
  if (monthly && owedSaid(c).length) lines.push(`Bills the player couldn't pay and still owes: ${owedSaid(c).join("; ")}. The game takes them first on the next payday.`);
  // Tax, so the story knows it is paid (settleTaxes).
  { const rates = taxRates(c); if (rates.company || rates.personal) lines.push(monthly ? `Tax (paid by the game, his companies' every time skip and his own on the 1st of each month): ${rates.company}% of his companies' profits, ${rates.personal}% of what he earns; cash is never taxed.` : `Tax (paid by the game every time skip): ${rates.company}% of his companies' profits, ${rates.personal}% of what he earns; cash is never taxed.`); }
  if (secrets) {
    const worth = worthWith(netWorthOf(c, fortune), own);
    if (worth.businesses || worth.possessions) lines.push(`Worth in all: ${money(worth.total)} (bank ${money(worth.fortune)}, cash ${money(worth.cash)}, businesses ${money(worth.businesses)}${worth.accounts ? `, business accounts ${money(worth.accounts)}` : ""}, possessions ${money(worth.possessions)}).`);
  }
  // Where each is based: the properties it uses (its head office, its café).
  const basedAt = (b) => {
    const places = c.possessions.filter((item) => item.usedBy && firmOf(item.usedBy) === firmOf(b.name));
    return places.length ? `, based at ${places.map((item) => `${item.name}${item.location ? `, ${item.location}` : ""} (${item.use || "premises"})`).join(" and ")}` : "";
  };
  if (businesses.length) lines.push(`Businesses: ${businesses.map((b) => `${b.name}${b.kind ? ` (${b.kind})` : ""}${b.location ? ` @ ${b.location}` : ""}${basedAt(b)}, ${b.stake}% owned, worth ${money(b.value)}, income ${money(b.income)}/yr${b.cash ? " in cash" : ""}${b.account ? `, its own business account holds ${money(b.bank)}` : ""}${list(b.directors).length ? `, directors: ${b.directors.map((d) => `${d.name} (${d.role}${d.salary ? `, ${money(d.salary)} a year` : ""}${directorJob(d) && d.name !== "him" ? `, rated ${ratingOf(d.rating)}/5${d.salary > 0 && b.account ? `: ${directorEffect(d).text} for what it owns` : ": unpaid, so it does nothing yet"}` : ""})`).join(", ")}` : ""}, ${b.status}${mark(b)}`).join("; ")}`);
  // Who runs what for him, and that they handle it (delegatesOf, DELEGATION_RULE).
  if (delegatesOf(c).length) lines.push(`Run for him: ${delegatesOf(c).map((d) => `${d.name}, ${d.role} of ${d.company}`).join("; ")}. ${DELEGATION_RULE} ${DELEGATES_STAFF_RULE}`);
  if (c.studies.length) lines.push(`Studies: ${c.studies.map((st) => `${st.name} (${st.kind}${st.subject ? `, ${st.subject}` : ""}${st.year ? `, ${st.year}` : ""}), ${st.status}${st.started ? `, since ${st.started}` : ""}${st.ends ? `, until ${st.ends}` : ""}${st.notes ? `; ${st.notes}` : ""}`).join("; ")}`);
  if (c.jobs.length) lines.push(`Jobs: ${c.jobs.map((job) => `${job.role ? `${job.role} at ` : ""}${job.name}, ${job.status}${job.pay ? `, pay ${money(job.pay)} a year` : ""}${job.hours ? `, ${job.hours}` : ""}${job.started ? `, since ${job.started}` : ""}${job.notes ? `; ${job.notes}` : ""}`).join("; ")}`);
  // His regular money, paid and charged by the game every time skip (regularFor).
  const regular = c.regular.filter((entry) => secrets || !entry.secret);
  if (regular.length) lines.push(`Regular money (the game pays and charges it ${when}): ${regular.map((entry) => `${entry.name}${mark(entry)}: ${entry.kind === "income" ? "+" : "-"}${money(entry.amount)} ${regularSaid(entry.every)}${entry.from ? `, from ${entry.from}` : ""}${entry.until ? `, until ${entry.until}` : ""}`).join("; ")}`);
  for (const category of c.settings.categories) {
    const here = items.filter((item) => item.category === category);
    if (here.length) lines.push(`${category}: ${here.map((item) => `${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.name}${onHimText(item, items)}${item.location && !item.wearing && !item.carried ? ` @ ${item.location}` : ""}${secrets && needsSlot(item) ? " [slot?]" : ""}${secrets && item.from ? ` (from ${item.from}${item.got ? `, ${item.got}` : ""})` : ""}${secrets && !item.wearing && item.lastWorn ? ` (last worn ${item.lastWorn})` : ""}${item.upkeep ? ` (costs ${money(item.upkeep)} a year)` : ""}${propertyText(c, item)}${mark(item)}`).join("; ")}`);
  }
  // What is with him and what is not (runtime/belongings.js).
  if (items.some((item) => item.wearing || item.carried)) lines.push(`With him are only the things marked (wearing) or (on him), and his everyday keys and wallet. Anything else is where it says, or at his home: he has no use of it until he goes for it or has it brought. If he needs something he left behind, the story says so.`);
  if (secrets && outfitsLine(c)) lines.push(outfitsLine(c));
  // Where he lives, and with whom (runtime/property.js), and a mortgage he is behind on, for the story to bring to him.
  const home = items.find((item) => item.home);
  if (home) lines.push(`He lives at ${home.name}${home.location ? `, ${home.location}` : ""}${home.residents ? `, with ${home.residents}` : ""}.`);
  for (const item of items.filter((entry) => entry.arrears && monthsBehind(entry) >= 3)) lines.push(`Behind on the mortgage of ${item.name}: ${monthsBehind(item)} months unpaid. The lender is chasing it, and at this point can move to take the property back.`);
  // (The time skip's too: it was never told what he looks like, so no event of his days ever showed it. HazePURPLEx,
  // 2026-12-16.)
  if (appearanceText(c)) lines.push(`How he looks: ${appearanceText(c)}`);
  if (c.body) lines.push(`Body: ${c.body.replace(/\s*\n\s*/g, " ")}`);
  if (c.looks) lines.push(looksText(c, { separateReactions: powersToldLast(c) }));
  if (powers.length) lines.push(powersText(powers, { date, mark }));
  { const things = list(c.builds).filter((build) => !isWorker(build)); if (things.length) lines.push(buildsText(things)); }
  if (workersText(c)) lines.push(workersText(c));
  if (suitsText(c)) lines.push(suitsText(c));
  if (aisText(c)) lines.push(aisText(c));
  if (secrets && c.identities.length) lines.push(`Secret identities: ${c.identities.map((i) => {
    const held = identityHoldings(c, i);
    return `${i.name} (${i.status}${c.wearing === i.id ? ", WORN NOW" : ""}${i.exposure ? `, exposure ${i.exposure}` : ""}, fame ${i.fame}, bank ${money(i.fortune)}, cash ${money(i.cash)})${i.cover ? `: ${i.cover}` : ""}${i.look ? `; looks: ${i.look}` : ""}${i.voice ? `; sounds: ${i.voice}` : ""}${i.knownBy ? `; known by ${i.knownBy}` : ""}${i.people ? `; people who know this man: ${i.people}` : ""}${held.businesses.length || held.possessions.length ? `; holds ${[...held.businesses, ...held.possessions].map((r) => r.name).join(", ")}` : ""}${i.notes ? `; ${i.notes}` : ""}`;
  }).join(" | ")}`);
  if (!secrets) {
    const burned = c.identities.filter((i) => i.status === "burned");
    if (burned.length) lines.push(`Known to have gone by: ${burned.map((i) => i.name).join(", ")}`);
  }
  if (c.health.condition || c.health.injuries.length) lines.push(`Health: ${c.health.condition || "well"}${c.health.injuries.length ? `; injuries: ${c.health.injuries.map((i) => `${i.what}${i.heals ? ` (heals ${i.heals})` : ""}`).join(", ")}` : ""}`);
  return lines.join("\n");
};

const grammarOf = (when) => [
  "To change it, add one line per change at the end of the reply, each on its own line (the game files them, takes them out of what is shown, and does all the money sums itself):",
  "[CHARACTER] <business|item|power|injury|health|body|identity> <add|update|remove|sell|give|use|lose|reveal|set> | field: value | field: value",
  "A secret identity he takes on (a false name, a cover) is identity add | name: <the name> | cover: <the story> | look: <how he looks as this man> | voice: <how he sounds> | known by: <who knows it is him, or nobody> | status: <active, dormant or burned>; update it as its story goes (fame: 0-100 as the identity becomes known, people: who has met this man and what they make of him). JAX makes its papers: write them as items with held by: <the name> (a passport, a licence, a bank card in that name, category Documents). When he puts one on, identity become | name: <it>; when he takes it off, identity drop. Its money is its own: identity money | name: <it> | amount: <n> | from: him moves his money into it, | to: him moves it out to his Fortune, and | from: <who paid> is money the identity earned. A thing bought or run in its name takes held by: <the name> and is paid from and into its account. Only you and he know it is him.",
  `Fields: business (name, kind, location: the town or city it is based in, stake as a percent, value, income a year, part of: <another company of his it sits under, where he says so>, status: setting up (bought or founded but not open or trading yet: it earns nothing until it is running), running, growing, struggling, closed or sold, notes, secret: yes); item (name, category, location, value, quantity, wearing: yes or no, slot: where it is worn, one of head, eyes, ears, neck, under, top, suit (a dress too), coat, back, waist, holster, right or left wrist, fingers, legs, feet or scent, carried: yes where he has it on him and not on show, from: <who gave it to him, by full name>, notes, secret: yes; a property also home: yes, residents, let, tenant, owed, rate, years, features, held by); power (name, level, does, limits, notes, secret: yes; never effects, which only he sets); injury (what, since, heals: the date it will have healed); health set (condition); body set (text, only when the story changes his body for good); look set (only what changed of hair, hair colour, beard, dress, or mark: <what>, <where>, unmark: <what>); study (name: the school, college or university, kind: school, college, university, course or apprenticeship, subject, year, started, ends, status: attending, finished, dropped out or paused, notes); job (name: the employer, role, pay a year, hours, started, status: working, left, fired or on leave, notes: a job he is working is paid into his Fortune by the game ${when}, so never pay wages yourself; when he leaves or is fired, update its status rather than removing it); born set (date: YYYY-MM-DD, or age: <years> when only his age is known: the game works out his age); regular (name, kind: income or cost, amount: each time, every: week, month, term or year, from, until, notes: money that comes in or goes out on its own, like an allowance, rent, bills or a subscription; the game pays and charges it ${when}, so never move his Fortune for it yourself; when it stops, set until or remove it).`,
  "Whenever he calls on one of his powers in the story (one that is always at work needs no line), write power use | name: <it> | note: <what it did>: the game counts it against its limits. A power marked NOT READY has been used as often as its limits allow: he cannot use it again until the date given, so the story has it fail or wait. When the world learns of a secret power, write power reveal | name: <it> | note: <how it came out>.",
  "Something he builds himself (a robot, a drone, a device; only where his powers let him build) is build add | name: <what he calls it> | does: <what it can do> | quantity: <how many, where more than one> | size: <gadget, robot, machine, giant (as big as a house: only where he lives in a warehouse, a tower or on his island) or colossus (only on his island)>: the game charges the parts (no price, no item line) and says when it is ready (a gadget the same evening, a robot in two days, a big machine in a week, a giant in three, a colossus in two months). Making one he has better is build improve | name: <it> | does: <what it can do now>. Until it is ready he cannot use it.",
  `Property (a home, a flat, a building, land): the one he lives in is home: yes, with residents: <who lives there with him> and, where it is one, kind of place: <warehouse, tower or island>; moving in elsewhere is home: yes on that one. Bought with a mortgage, price is the deposit he pays, value the full price, owed what he borrows, with rate (a percent a year) and years: the game charges the monthly payment ${when} and pays it off. Let to a tenant: let: <rent a year> | tenant: <name>, which the game pays in ${when} (let: 0 when it ends). Held by one of his companies: held by: <the company>, paid for and paid through its account. A business of his based there (its head office, its café, its shop): used by: <the company or business> | used as: <Head office, Office, Café, Shop, Restaurant, Warehouse, Workshop, Studio…>; that business's company then pays its upkeep, and its rent to him where he lets it to the business (let: <rent a year>). Set it when the story moves a business in, and tell the story there. Sold, the game pays off what is owed first. Its value grows with the market by itself: never write a new value for that, only for real work done on it. Work done on it (a new kitchen, a gym, an extension, a security fit-out) is an update with value: <what it is worth now> | features: <what the work added>, which the game adds to the list of what work has added (never repeat earlier work).`,
  "What he owns goes on with item wear | name: <it> and comes off with item unwear | name: <it>. The game takes off what it replaces. A whole saved outfit goes on with outfit wear | name: <it>: write it when he dresses for a plan that names one. What he takes with him is item carry | name: <it>, with hand: <right or left> where he holds it or in: <his bag or holster>; what he puts down is item leave | name: <it> | at: <where, or home>. Dress him only in what is on this sheet.",
  "People he meets notice only what shows: what he wears and what is in his hands. They see nothing that is only on him (in a pocket or a bag) and nothing marked [secret]. They may remark on it as themselves where it fits, and someone who gave him a thing he has on may notice it. A thing marked [slot?] has no slot yet: set it once with item update | name: <it> | slot: <where it is worn>, in your next reply.",
  "Whenever he gives something away, uses it up or loses it (a card handed over, a gift, a car wrecked), write it: item give | name: <it> | to: <who>, item use | name: <it>, or item lose | name: <it>. Each takes one off its stack; add quantity: <how many> for more, or quantity: all for the lot. A drink, a smoke or a drug he takes is item use too, its quantity the glasses, cigarettes or pills, and the first time takes: <drink or smoke> | per: <how many in a full one>, with: <who has the same, only if they say yes>; drinks bought and drunk out are drinks: <how many> on the spend. Nothing else takes it off his sheet.",
  `A purchase is an add with price: <what he paid>, a sale a remove with price: <what he got>: the game moves his Fortune by exactly that. Money spent or earned with nothing kept or sold (a pint, a round, a taxi, a meal, a ticket, a bet, a tip, winnings) is spend | amount: <n> | on: <what>, or earn | amount: <n> | from: <what>: write one for every such payment in the story, however small. His Fortune is his bank, and he has cash on him apart from it: add with: cash to a spend or a purchase paid in notes (and in: cash to an earning paid in notes). Crime, cash-in-hand work, tips and winnings in person are paid in cash; wages, his businesses and transfers through the bank; he pays by card unless the thing is naturally cash (a dealer, a bribe, a tip, a stall) or he says so, and never with cash he does not have. Card payments leave a trail (where, when, his name) and cash none. Cash moves with cash withdraw | amount: <n> (from the bank), cash deposit | amount: <n> (into it) and cash lose | amount: <n> | how: <lost, stolen or seized>. A business paid in cash (a dealing operation, a cash-only club) takes cash: yes, and its income goes into the wallet. While he wears an identity, every purchase, spend and earning is that identity's (its bank, its cash, its gear) unless the line says held by: him. Never change his Fortune any other way: the game pays each business's income into it ${when}. A business that sells to customers (an app, a game, a shop, a café, a service) is kept on his Ventures as a business, which the game pays from its sales: never here with an income. A business here (a company that holds things, a trading account, one he bought) has its income a year as a field like any other: set it when he starts or buys one, and change it when its fortunes change; one he founds is setting up until it opens (then status: running), and earns nothing before. Prices and values are what such a thing really costs at that place and time and at its size: a market stall, a van or a student's side business is thousands, a small café or shop tens of thousands, a going business a few times its yearly profit, a new one little more than was spent on it. A thing's value is what it would fetch if sold, rarely more than he paid. Never inflate them. Dates as YYYY-MM-DD; amounts as plain numbers (2500000) or with k, m or bn.`,
  "What a company is worth is worked out by the game every time skip, from the profit its ventures make and how long they have been out (a new one is worth little until it has traded a year): never write its value for how it is doing, only where the story sets a price on it.",
  "A company of his can keep its own business account (business add or update with account: yes; a registered company, a Ltd or holding company, has one unless account: no): what its ventures and its own income make goes into it, and their costs, staff and promo come out of it, never his Fortune. Money between it and him: business money | name: <the company> | amount: <n> | to: him (he pays himself a salary or a dividend) or from: him (he puts money in). The company pays for something with account: <the company> on a purchase, a spend or an earn. Its directors: business update | name: <the company> | director: <him, or who> | role: <Director, Managing director…> | salary: <a year: the pay agreed; where the story named no figure, what such a hire was paid then; 0 only for one who works unpaid, who then helps nothing> | rating: <1-5, how good they are at the job, 3 a solid hire> (paid from its account every time skip; him into his Fortune); remove director: <who> takes one off. A paid director in one of five roles helps every business the company owns, by their rating: CEO (growth), CMO (growth from marketing), CFO (running costs down), CTO (the boost from releases and updates), COO (orders served). Any other title may help too, at half of that, with helps: <growth, marketing, costs, releases or orders> on its line (a Head of Security: none, unless he says what it does for the business). When he hires one, rate them by who they are: a junior or an unknown 1-2, a solid hire 3, a proven name 4-5; change the rating when the story shows them shine or fail. A social media manager is a director with role: Social media manager, and posts on: <the accounts they run, by name: him for his own, his companies, his products; never an identity of his> | often: <quiet, regular or busy> | tone: <professional, bold, funny or warm>, as he says; paid, they post for him after every time skip.",
].join("\n");

// While he wears an identity: who everyone sees, and where what he does is filed.
export const wearingBlock = (character) => {
  const identity = wornIdentity(character);
  if (!identity) return "";
  return [
    `[He Is ${identity.name} Right Now]`,
    `Everyone he meets sees and hears ${identity.name}, never him: ${identity.look || "the look this identity has"}${identity.voice ? `; ${identity.voice}` : ""}. They call him ${identity.name} and know only what they know of that man${identity.people ? ` (${identity.people})` : ""}. Nobody links ${identity.name} to him unless he reveals it himself or plainly gives himself away. What he does now is ${identity.name}'s: its fame, its money (identity money lines) and the people it meets go on its record, and anything bought now takes held by: ${identity.name}. When he takes it off: identity drop.`,
    // His life as that man (the Identities tab): its money and its gear are what he has now, and everything he gets
    // or pays is its own.
    (() => {
      const c = normalizeCharacter(character);
      const gear = identityHoldings(c, identity).possessions;
      return `As ${identity.name} he has ${money(identity.fortune)} in that man's bank and ${money(identity.cash)} in cash on him${gear.length ? `, and ${identity.name}'s gear: ${gear.map((item) => `${item.name}${item.wearing ? " (wearing)" : ""}`).join(", ")}` : ""}. What he buys, starts, spends and earns now is ${identity.name}'s: give its lines no held by or owner (or ${identity.name}), and him only for his own.`;
    })(),
  ].join("\n");
};

// `own`: what the businesses he owns himself are worth (ventures.js hisOwnBusinesses).
export const advisorCharacterBlock = (character, { fortune = null, player = "", date = "", own = 0, payday = false } = {}) => {
  const sheet = characterSheetText(character, { secrets: true, fortune, date, own, payday });
  const worn = wearingBlock(character);
  return [
    ...(worn ? [worn] : []),
    `[${player || "The player"}'s Character Sheet, Kept by the Game]`,
    sheet || "Nothing recorded yet.",
    ...(normalizeCharacter(character).born ? [] : ["His date of birth is not on the sheet yet: the first time the story gives his age or birthday, write [CHARACTER] born set | date: YYYY-MM-DD (or age: <years>)."]),
    ...(normalizeCharacter(character).regular.length ? [] : [NO_REGULAR_MONEY]),
    "This is what he owns, is and can do, as it stands: describe him, dress him and spend his money by it, and never invent a possession or a business he does not have. The powers, gifts and body the scenario's rules give him stand too, whether or not they are listed here; a power the rules give him that is missing from the sheet may be added with a power line when he asks. Items marked [secret] are known to him and to you alone.",
    grammarOf(whenPaid(payday && fortune !== null)),
    ...(canBuild(character) ? [WORKERS_GRAMMAR] : []),
  ].join("\n\n");
};

// Told while he has no regular money at all (a student, a worker or anyone with rent: none had ever been set, and nine
// months of his life cost him nothing, HazePURPLEx's save, 2026-12-13): set what his life plainly has.
export const NO_REGULAR_MONEY = "He has no regular money on his sheet yet, so nothing comes in or goes out between time skips. Where his life plainly has some (a student loan or grant, an allowance, wages not from a job on his sheet, rent, bills, living costs), set it once, realistic for where and how he lives: [CHARACTER] regular add | name: <it> | kind: income or cost | amount: <each time> | every: week, month, term or year. Never set money he would not have.";

// What anyone he talks to is shown of him (AI/main.jsx's diplomacy prompt): his body, his powers, his health and
// what he is wearing, so a scenario can keep these on the sheet instead of in its rules. Read-only: the sheet is
// changed through the Advisor and the time skip. Secret powers are there for the narration, not for the speaker.
// Told to the people the player talks to (one-to-one and group chats), so it holds nothing they must not know: a power
// kept secret is left out altogether, as a secret possession is ("fix 2 please", HazePURPLEx, 2026-12-07: the review
// found secret powers sent to the models playing other leaders, marked [secret] and trusted not to let slip what they
// had read). The Advisor alone is told them (advisorCharacterBlock). One he uses in a scene is shown by the scene.
// Of what he has on, only what shows (belongings.js seenOn): his bank card and a hidden ring were told to everyone
// (HazePURPLEx, 2026-12-16). `to`: who is reading this alone, so a thing they gave him is known to them, and to nobody else.
// Him, for a scene on the scene screen (AI/gameplay.js sceneVariables): his body and health, what he has on, and what his
// powers do, the secret ones too. Not his money, his things or how to file them: they were half of what every beat was
// sent, and a beat files nothing (the review of the scene screen, 2026-12-16).
export const sceneCharacterBlock = (character, { player = "", date = "" } = {}) => {
  const c = normalizeCharacter(character);
  // (With their limits, which no scene was ever told: "only he can grant it" was his to know and the model's to break.
  // Those with a setting are told with tonight, scenePowersText.)
  const secret = c.powers.filter((power) => power.secret && !power.settings);
  return [
    presenceCharacterBlock(c, { player, date }),
    secret.length ? `What he can do that she does not know of:\n${secret.map((power) => powerLine(power, { date })).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
};
// Those of the ready-made ones that no sum of a scene reads: left off the scene screen and out of what a beat is told ("can you also remove any powers show here that
// are irrelevent to the scenes screen?", and his yes to the text, 2026-12-27). By their exact names alone, and never one marked for scenes; one he made
// himself is always there. They stay on his own page, set as he left them.
export const NOT_FOR_SCENES = Object.freeze(["Teleportation", "Bio-Adaptive Camouflage", "Shield", "Plasma Swords", "Lightning", "X-ray Vision", "Null-Gravity Aura", "New Face", "Rewind", "Past Lives", "Kinetic Engine", "Fortune Thread"]);
export const scenePowers = (character) => normalizeCharacter(character).powers.filter((power) => power.settings && (power.scene || !NOT_FOR_SCENES.some((name) => same(name, power.name))));
// His powers with a setting, as a scene's next beat is told them: those on, with what they do and their limits, those
// off, and what he has changed since the last beat (`before`: its settings, powersNow).
export const powersNow = (character) => scenePowers(character).map((power) => `${power.name}: ${power.setting}`);
export const scenePowersText = (character, { date = "", before = null } = {}) => {
  const powers = scenePowers(character);
  const on = powers.filter((power) => !powerIsOff(power));
  const off = powers.filter(powerIsOff);
  const was = new Map((before || []).map((line) => [line.slice(0, line.lastIndexOf(": ")), line.slice(line.lastIndexOf(": ") + 2)]));
  const changed = powers.filter((power) => was.has(power.name) && !same(was.get(power.name), power.setting));
  return [
    on.length ? `On tonight. Each changes what happens in this beat, at the setting given, shown by what they feel and do and never by its name${on.some((power) => power.secret) ? "; she knows nothing of a secret one and takes it for something natural, unless it says otherwise" : ""}:\n${on.map((power) => powerLine(power, { date, mark: (p) => (p.secret ? " [secret]" : "") })).join("\n")}` : "",
    off.length ? `Switched off by him: ${off.map((power) => power.name).join(", ")}. Leave ${off.length > 1 ? "these" : "it"} out entirely, even where the Bedroom's rules say ${off.length > 1 ? "they are" : "it is"} part of every scene.` : "",
    changed.length ? `Just changed, so this beat shows the difference: ${changed.map((power) => `${power.name}, from ${was.get(power.name)} to ${power.setting}`).join("; ")}.` : "",
  ].filter(Boolean).join("\n");
};
// The powers on in a scene that has ended, on their record (`used`: the settings its beats were played with).
export const withPowersUsed = (character, used, { date = "", note = "" } = {}) => {
  const c = normalizeCharacter(character);
  const on = new Set((used || []).filter((line) => !/: off$/i.test(line)).map((line) => line.slice(0, line.lastIndexOf(": ")).toLowerCase()));
  if (!on.size) return c;
  return normalizeCharacter({ ...c, powers: c.powers.map((power) => (on.has(power.name.toLowerCase()) ? { ...power, uses: [...power.uses, { date, note }], lastUsed: "" } : power)) });
};
export const presenceCharacterBlock = (character, { player = "", date = "", to = "" } = {}) => {
  const c = normalizeCharacter(character);
  const who = player || "The Player's Leader";
  const lines = [];
  if (c.born && ageOn(c.born, date) !== null) lines.push(`Age: ${ageNow(c, date)}`);
  if (appearanceText(c)) lines.push(`How he looks: ${appearanceText(c)}`);
  if (c.body) lines.push(`Body:\n${c.body.trim()}`);
  if (c.looks) lines.push(looksText(c));
  const powers = c.powers.filter((power) => !power.secret);
  if (powers.length) lines.push(`Powers:\n${powers.map((p) => `- ${p.name}${p.level ? ` (${p.level})` : ""}${p.does ? `: ${p.does}` : ""}${p.limits ? `; limits: ${p.limits}` : ""}${p.notes ? ` (${p.notes})` : ""}`).join("\n")}`);
  const worn = c.possessions.filter((item) => seenOn(item, c.possessions) && item.slot !== "scent").map((item) => `${item.name}${to && item.from && same(item.from, to) ? " (you gave him this)" : ""}`);
  if (worn.length) lines.push(`Wearing: ${worn.join(", ")}`);
  const held = seenHeld(c.possessions);
  if (held.length) lines.push(`In his hands: ${held.map((item) => item.name).join(", ")}`);
  const scent = c.possessions.filter((item) => seenOn(item, c.possessions) && item.slot === "scent").map((item) => item.name);
  if (scent.length) lines.push(`Scent, noticed only up close: ${scent.join(", ")}`);
  // In an identity, he is that man to whoever he meets.
  const as = wornIdentity(c);
  if (as) lines.push(`Right now he presents as ${as.name}${as.look ? `: ${as.look}` : ""}${as.voice ? `; ${as.voice}` : ""}. Whoever meets him now meets ${as.name}, and knows only what they know of that man.`);
  if (c.health.condition || c.health.injuries.length) lines.push(`Health: ${c.health.condition || "well"}${c.health.injuries.length ? `; injuries: ${c.health.injuries.map((i) => i.what).join(", ")}` : ""}`);
  if (!lines.length) return "";
  return [
    `[${who} in Person, as the Game Keeps Him]`,
    "His body, powers and health as they stand: they work exactly as written here, in every scene.",
    ...lines,
  ].join("\n");
};

// The people the game keeps for the world beside him: his identities still in use, each as a person of its own, never
// linked to him. Only one the world could know of (fame, holdings or people who have met it).
// `plans`: his plans of the period (the Week Planner) and `routines`: his standing schedule entries. One that names an
// identity (its whole name, in its words) is done as that identity ("is the secret identity strong enough to have a
// batman style playthrough", HazePURPLEx, 2026-12-14): in its look and name, its deeds its own, linked to him only by
// evidence, so a night's patrol is never told as him.
const namesIdentity = (text, identity) => {
  const name = oneLine(identity?.name, 100).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return Boolean(name) && new RegExp(`(?<![\\p{L}\\p{N}])${name}(?![\\p{L}\\p{N}])`, "u").test(String(text ?? "").toLowerCase());
};
export const skipIdentitiesBlock = (character, { plans = [], routines = [] } = {}) => {
  const c = normalizeCharacter(character);
  const as = (identity) => [
    ...(Array.isArray(plans) ? plans : []).filter((plan) => plan?.status !== "missed" && namesIdentity(`${plan?.what ?? ""} ${plan?.with ?? ""} ${plan?.where ?? ""}`, identity))
      .map((plan) => `${plan.date}${plan.time || plan.part ? ` ${plan.time || plan.part}` : ""}: ${oneLine(plan.what, 120)}${plan.where ? ` (${oneLine(plan.where, 60)})` : ""}`),
    ...(Array.isArray(routines) ? routines : []).filter((entry) => entry?.active !== false && namesIdentity(`${entry?.what ?? ""} ${entry?.where ?? ""}`, identity))
      .map((entry) => `${oneLine(entry.every, 40) || "regularly"}: ${oneLine(entry.what, 120)}${entry.where ? ` (${oneLine(entry.where, 60)})` : ""}`),
  ];
  const seen = c.identities.filter((i) => i.status !== "burned").map((i) => ({ i, held: identityHoldings(c, i), doing: i.status === "active" ? as(i) : [] }))
    .filter(({ i, held, doing }) => i.fame > 0 || i.people || held.businesses.length || held.possessions.length || doing.length);
  if (!seen.length) return "";
  const doing = seen.filter((entry) => entry.doing.length);
  return [
    "[Other People the Game Keeps]",
    ...seen.map(({ i, held }) => `- ${i.name}: fame ${i.fame}/100${held.businesses.length ? `; runs ${held.businesses.filter((b) => !b.secret).map((b) => b.name).join(", ")}` : ""}${i.people ? `; known to ${i.people}` : ""}.`),
    "Each is a person of their own in the world. When an event of this period moves one's fame, or one earns money, write a characterUpdates line: identity update | name: <them> | fame: <0-100>, or identity money | name: <them> | amount: <n> | from: <who paid>.",
    ...(doing.length ? [
      `Done as them this period, by his plans: ${doing.map(({ i, doing: list }) => `${i.name} (${list.join("; ")})`).join(". ")}.`,
      "Tell each of those as that person, in that look and under that name, never as him: what happens there is theirs (their deeds, their fame, the enemies they make), and nothing in it links to him except evidence the event itself shows (he is seen unmasked, a voice, his build, a car or a trail back to him).",
    ] : []),
  ].join("\n");
};

// The time skip's view (secret items left out) and the rule for its characterUpdates.
export const CHARACTER_UPDATES_FIELD = "characterUpdates";
// `engineRun` (engineRun.js engineRunOf): businesses an engine runs, which the skip is never asked to open or pay.
export const skipCharacterBlock = (character, { fortune = null, player = "", date = "", to = "", engineRun = null, payday = false } = {}) => {
  const sheet = characterSheetText(character, { secrets: false, fortune, date, payday });
  if (!sheet && !normalizeCharacter(character).powers.some((power) => power.secret)) return "";
  // Fork: a business with no income set earns nothing, ever: the purchase records its price and worth, and nothing
  // else gave it a yearly figure (a player's agency bought for 60m earned 0 skip after skip, 2026-12-09). This skip is
  // told which, by the records' own numbers, and sets one for each.
  const own = normalizeCharacter(character);
  const unpaid = own.businesses
    .filter((business) => !business.secret && his(own, business) && business.income <= 0 && !business.incomeSet && !["closed", "sold"].includes(business.status) && !(engineRun && isEngineRun(engineRun, business)));
  const owed = unpaid.length
    ? `\nNo income set yet: ${unpaid.map((business) => business.name).join("; ")}. Write a characterUpdates line for each giving its income a year (business update | name: <it> | income: <a year>), realistic for its kind, its worth and how it has done so far; a business just started or struggling may earn little, and one that truly earns nothing yet takes income: 0 with a note why.`
    : "";
  // Those setting up: the period says when each opens, and only then does it earn.
  const opening = own.businesses.filter((business) => his(own, business) && business.status === "setting up" && !(engineRun && isEngineRun(engineRun, business)));
  const opens = opening.length
    ? `\nSetting up, not open yet (earning nothing): ${opening.map((business) => business.name).join("; ")}. Where this period's events open one (premises ready, licence granted, first customers served), write business update | name: <it> | status: running, and it earns from then on.`
    : "";
  // His studies and jobs are a life for the period's events to happen in: lectures and exams, deadlines, a boss, colleagues and
  // classmates (HazePURPLEx, 2026-12-12).
  const c = normalizeCharacter(character);
  const life = c.studies.some((st) => st.status === "attending") || c.jobs.some((job) => job.status === "working")
    ? `\nWhere he studies and works is part of his days: let this period's events happen there (lectures, exams, deadlines, a boss, colleagues, classmates, a pay rise or a warning), in proportion. His jobs' wages are paid by the game; never pay them. When an event changes one (he finishes a year, graduates, is promoted, given a raise, leaves or is fired), write a characterUpdates line: study update | name: <the place> | year: … | status: …, or job update | name: <the employer> | role: … | pay: <a year> | status: ….`
    : "";
  // What he finishes this period: the game marks each finished on its end date; the period says how it went.
  const ends = isGameDate(to) ? studiesEnding(c, to) : [];
  const ending = ends.length
    ? `\nHis studies that end by the end of this period (some may have ended already): ${ends.map((study) => `${study.name}${study.kind === "course" ? " (a course)" : ""}, ending ${study.ends}`).join("; ")}. The game marks each finished. Let the period's events show the end (exams, results, a graduation, leaving) and write how it went: study update | name: <it> | status: finished | notes: <the result, in a few words>. Where a routine or work of his was only for it (lectures, revision for its exams), end it on that day: routine update | what: <it, as his schedule has it> | until: <the day>, or work update | what: <it> | until: <the day>.`
    : "";
  // No regular money yet: the skip sets what his life plainly has, as a characterUpdates line (without its tag).
  const regular = c.regular.length ? "" : `\n${NO_REGULAR_MONEY.replace("[CHARACTER] regular add", "a characterUpdates line: regular add")}`;
  // His secret powers: a skip that never knew them played him as an ordinary man (no Living Library in a week of
  // revision, no Regeneration after a fight; "review how powers link to the advisor", HazePURPLEx, 2026-12-13). They
  // shape what he does and how it goes for him, and stay his secret: the world never sees or reports them.
  const secret = powersToldLast(c) ? [] : c.powers.filter((power) => power.secret);
  const powers = secret.length
    ? `\n${powersText(secret, { date })}\nThose powers are secret: known to him alone. They work in full this period and shape what he does and how it goes for him (his studies, his work, a fight, an injury, his luck), as each says. They never appear in the news, in what anyone else sees or knows, or in any event's public account, unless he uses one openly before witnesses.`
    : "";
  const looksChange = appearanceText(c) ? "\nWhere an event changes his hair, beard, how he dresses or leaves a lasting mark: look set | hair: <style> | mark: <what>, <where> (only what changed; also hair colour, beard, dress, unmark)." : "";
  const robots = workersOf(c).length ? `\n${WORKERS_SKIP_RULE}` : "";
  return `[${player}'s Holdings and Health]\nWhat ${player} owns and how he is, as the game keeps it. His businesses earn on their own; events that touch them change their value, income or status.\n${[sheet, `${owed}${opens}${life}${ending}${regular}${looksChange}${robots}${powers}`.trim()].filter(Boolean).join("\n")}`;
};
export const characterUpdatesRule = (player = "the player") => [
  // Retitled (review, 2026-12-10): the inner circle's, government's and schedule's lines go in the same field, and
  // "Empty if none" here told the skip to leave it empty when only those applied.
  "[His Record Lines (characterUpdates)]",
  `When an event has ${player} himself buy, sell, receive, give away, use up, lose or wreck something, gain or lose a business, see a business boom or fail, or be hurt or heal, write a characterUpdates line for it, one line a change:`,
  "<business|item|injury|health|study|job|regular> <add|update|remove|sell|give|use|lose|set> | field: value | field: value",
  "- A power of his (only those listed above) that an event has him call on (one always at work needs no line): power use | name: <it> | date: <the day> | note: <what he did>. One marked NOT READY cannot be used before the date given.",
  "- What he is seen wearing, of what he owns: item wear | name: <it>, and item unwear | name: <it> when he takes it off; outfit wear | name: <it> for a saved outfit a plan of his names; item carry | name: <it> for what he takes with him, item leave | name: <it> | at: <where> for what he leaves.",
  // ("I appointed a CEO but it does not seem to work until I asked my advisor", HazePURPLEx, 2026-12-16: a hire the
  // period told of was never filed, so the company had no CEO.) His own hire only: a skip made a stranger a director on
  // 35k a year, paid from his company, with no word from him ("who the fark is Eleanora Vickery", 2026-12-18).
  "- Someone he himself hires, promotes or appoints to run part of one of his companies, by his own order or plan (never one the story brings in on its own: nobody is made a director of his and paid from his company unless he said so), or a director of his who leaves: business update | name: <the company> | director: <who> | role: <CEO, CMO, CFO, CTO, COO, or Director> | salary: <a year: the pay agreed, else what such a hire was paid then; 0 only for one who works unpaid> | rating: <1-5: a junior 1-2, a solid hire 3, a proven name 4-5>, or business update | name: <the company> | remove director: <who>. Their rating may move when the period shows them shine or fail.",
  "- An item he gives away, uses up or loses: item give | name: <it> | to: <who>, item use or item lose. Each takes one off its stack; quantity: <how many> for more (of a drink, a smoke or a drug: glasses, cigarettes, pills). Drinks bought and drunk out: drinks: <how many> on the spend.",
  "- business: name, kind, location, stake (a percent), value, income (a year), status (running, growing, struggling, closed or sold). item: name, category, location, value, quantity (a property also let, tenant, residents, home: yes). injury: what, heals (the date it will have healed). health set: condition. A purchase is an add with price: what he paid, a sale a remove with price: what he got; the game moves his Fortune by exactly that and pays each business's income itself, so never move his Fortune any other way. A business's income (a year) is yours to set and change as its story goes.",
  "Leave characterUpdates empty only when no line applies, here or elsewhere.",
].join("\n");

// --- The panel's own edits -------------------------------------------------------------------------

export const CHARACTER_COLLECTIONS = Object.freeze(["businesses", "possessions", "powers", "injuries", "identities", "studies", "jobs", "rivals", "turf", "gifts", "movements", "regular"]);
export const withCharacterRecord = (character, collection, record) => {
  const c = normalizeCharacter(character);
  if (!CHARACTER_COLLECTIONS.includes(collection) || !record) return c;
  const current = collection === "injuries" ? c.health.injuries : c[collection];
  const at = record.id ? current.findIndex((entry) => entry.id === record.id) : -1;
  const next = at < 0 ? [...current, { ...record, id: record.id || "" }] : current.map((entry, index) => (index === at ? { ...entry, ...record, ...(collection === "possessions" && record.slot !== undefined && slotOf(record.slot) !== (entry.slot || "") ? { place: "" } : {}) } : entry));   // (said to go somewhere else, it is there)
  return noneTooMany(COUNTED, c, normalizeCharacter(collection === "injuries" ? { ...c, health: { ...c.health, injuries: next } } : { ...c, [collection]: next }));
};
export const withoutCharacterRecord = (character, collection, id) => {
  const c = normalizeCharacter(character);
  if (collection === "injuries") return normalizeCharacter({ ...c, health: { ...c.health, injuries: c.health.injuries.filter((entry) => entry.id !== id) } });
  if (!CHARACTER_COLLECTIONS.includes(collection)) return c;
  return normalizeCharacter({ ...c, [collection]: c[collection].filter((entry) => entry.id !== id) });
};
// A healing power of his ("healing ×20", powerEffects.js): an injury gone that many times sooner, at least a day; one
// with no date given, in two days.
const healedBy = (c, heals, since, found = 1, stronger = 1) => {
  const power = powerEffectsOf(c, { stronger }).healing, faster = power * found;
  if (!(faster > 1) || !isGameDate(since) || (!isGameDate(heals) && !(power > 1))) return heals;
  const days = isGameDate(heals) ? Math.max(1, Math.ceil(diffGameDays(since, heals) / faster)) : 2;
  return addDays(since, days) || heals;
};
// His builds that are done by `date`, each among his possessions: a new mark takes the place of the one before it.
export const withBuildsDone = (character, date) => {
  const done = list(character?.builds).filter((build) => isDone(build, date));
  if (!done.length) return character;
  let { possessions } = character;
  for (const was of done) {
    const build = asDone(was, date), item = itemOfBuild(build);
    const had = possessions.find((entry) => same(entry.name, build.name));
    possessions = had ? possessions.map((entry) => (entry === had ? { ...entry, notes: item.notes, value: Math.max(entry.value || 0, item.value), ...(isWorker(build) || item.arm ? { quantity: item.quantity } : {}) } : entry)) : [...possessions, { ...item, id: "", location: "" }];
  }
  return normalizeCharacter({ ...character, possessions, builds: character.builds.map((build) => (done.includes(build) ? asDone(build, date) : build)) });
};
export const withCharacterFields = (character, fields) => normalizeCharacter({ ...normalizeCharacter(character), ...fields });
