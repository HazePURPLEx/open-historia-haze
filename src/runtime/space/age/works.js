/*! Open Historia — the great works: what there is one of in all the galaxy, and he builds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Yes, the great works" (HazePURPLEx, 2026-12-27). There is one of each, and he says where it stands: at a star of his, or in a region of the galaxy. Each does
// ONE thing he sees happen. It costs years of all that space brings him, as that stands on the day he begins it, and takes years to build. He pays a part of it on
// the first of each month; a month he hasn't the money it stands still, and nothing is owed or lost. He may build as many at once as he can pay for.
// What each needs first: so many regions, and so many works finished, as builders learn on one how to build the next.
//
// How it is kept, and what one that stands does for the other parts, is workDone.js. Whoever governs a star or a region can be told to begin them by themselves
// (`works`, governed.js). It all comes about on the first of a month, so a year in one skip and in 365 is the same. Every number is dials.js WORK_DIALS; how many regions each step takes is on the Rules & AI page as well.
// Nothing is told to the AI. Pure.
import { credited } from "../coins.js";
import { devModeOn } from "../../devMode.js";
import { addGameDays } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { spaceHolds, withCreditsPaid } from "./credits.js";
import { WORK_DIALS as DIALS } from "./dials.js";
import { starsIn } from "./farStars.js";
import { withColony } from "./colony.js";
import { aimOf, greatIn, nextFrom, regionsOf, withBegun, withFull, withSpeed } from "./galaxy.js";
import { besideRegion, REGIONS } from "./galaxyShape.js";
import { isGone } from "./gone.js";
import { closedTo, noColony } from "./theirSpace.js";
import { postOf, withPost } from "./governed.js";
import { knows } from "./knows.js";
import { monthOfAge } from "./money.js";
import { NOVA_STAR } from "./novaWorld.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { freeBest } from "./spread.js";
import { coloniesOf } from "./standing.js";
import { regionOfStar, starNamed, starOf, worldsRound } from "./stars.js";
import { techNamed } from "./techs.js";
import { leftWith } from "./theirs.js";
import { withFound } from "./tree.js";
import { regionOfWork, workDone } from "./workDone.js";

// `in`: "region" (he presses a region of his, and it stands at a star of it), "star" (one where people of his live), or "centre" (the galaxy's own middle).
//    says    what it is          brings   what it does, read before he begins          done    what is told on the day it is finished, after its name and where it stands
export const WORKS = Object.freeze([
  { key: "lighthouse", name: "The Lighthouse", in: "region", step: 0, says: "A lamp as tall as a world, beside a star, with a beam that crosses seven regions of the galaxy.", brings: "No pirates ever again in its region, nor in any that touches it.", done: "No pirate comes near it, or near any region that touches it" },
  { key: "ring", name: "The Ring", in: "star", step: 0, says: "A band of land right round a star, a million times as wide as a city, with seas and weather on the inside.", brings: "The largest colony at its star has ten times the room. It makes ten times as much, and needs ten times as much.", done: "There is ten times the room there now" },
  { key: "well", name: "The Star Well", in: "star", step: 0, says: "A shaft of iron rings let down into a star, that draws up fuel and never runs dry.", brings: "Nobody needs to bring fuel any more to its region, nor to any that touches it: ships and worlds there have all they burn.", done: "Every ship and world near it has all the fuel it can burn" },
  { key: "bridge", name: "The Long Bridge", in: "region", step: 1, says: "A chain of doors that never shut, one in each region that touches this one.", brings: "The day it opens, people of yours begin to fill every free region that touches its own. There is no door to pay for.", done: "People are crossing into every free region that touches its own" },
  { key: "cage", name: "The Cage of Light", in: "star", step: 1, says: "Ten thousand plates hung round a star, so that none of its light is lost.", brings: "No world is ever short of power again in its region, nor in any that touches it.", done: "No world near it will be short of power again" },
  { key: "library", name: "The Great Library", in: "star", step: 1, says: "A moon hollowed out for books, and a hundred thousand people who do nothing but read them.", brings: "Each New Year's Day its readers finish one thing you are researching.", done: "Each New Year's Day its readers will finish one thing you are researching" },
  { key: "yard", name: "The Mother Yard", in: "star", step: 2, says: "A shipyard as long as a planet is wide. It builds one ship at a time, and each is a city.", brings: "Every other New Year's Day a Worldship leaves it, and begins a new colony at a star where you have none.", done: "Every other New Year's Day a Worldship will leave it for a new star" },
  { key: "cradle", name: "The Cradle", in: "region", step: 2, says: "Hands of light round a cloud of gas, that press new stars out of it to order.", brings: "Its own region is full the day it is finished, and all your others fill a quarter faster.", done: "Its region is full of new stars, and of people, and all your others fill a quarter faster" },
  { key: "voice", name: "The Voice", in: "star", step: 2, says: "A mast of silver threads, ten times as tall as a star. What you say there is heard everywhere at once.", brings: "In its region, and in any that touches it, nobody stops work or leaves you, and no governor grows unhappy.", done: "Everybody near it hears you now, and nobody there will leave you" },
  { key: "lanterns", name: "The Road of Lanterns", in: "region", step: 3, says: "Lamps from star to star, each a day from the next, laid the way you point your people.", brings: "Each New Year's Day a door opens by itself to one region more, the way your people spread, for nothing.", done: "Each New Year's Day a door will open by itself to one region more" },
  { key: "house", name: "The House of All Worlds", in: "star", step: 3, says: "Your own seat: a palace as large as a moon, with a hall for every world you have.", brings: "Every world sends somebody to it. The galaxy brings you a quarter more, and countries on the Earth need you a quarter more for what they have from space.", done: "Every world has sent somebody to it" },
  { key: "crown", name: "The Crown", in: "centre", step: 4, says: "A ring of light round the heart of the galaxy. It can be seen from every world there is.", brings: "From the day it is finished, each region of yours that fills up sends people on to one region more.", done: "It can be seen from every world there is, and each region that fills up from now on sends people on to one more" },
].map(Object.freeze));
export const workNamed = (key) => WORKS.find((one) => one.key === key) || null;

// The region the middle of the galaxy is in.
let middle = 0;
export const centre = () => (middle ||= REGIONS.find(({ n }) => greatIn(n).some(({ key }) => key === "centre"))?.n || 0);
// (Its name within a sentence: the Lighthouse.)
export const midway = ({ name }) => name.replace(/^The /, "the ");
const first = (date) => `${date.slice(0, -2)}01`, monthAfter = (date) => first(addGameDays(first(date), 32));
const sumSaid = credited((value) => (value >= 1e12 ? `${Number((value / 1e12).toPrecision(2))}tn` : value >= 1e9 ? `${Number((value / 1e9).toPrecision(2))}bn` : `${Number((value / 1e6).toPrecision(2))}m`));
export const starSaid = (key) => (key === "sun" ? "the Sun" : starNamed(key)?.name || key);
const held = (world) => regionsOf(world).filter(({ n }) => !leftWith(world, `r${n}`));
const finished = (world) => Object.values(ageOf(world).works).filter((one) => one.on).length;

// --- What it takes ------------------------------------------------------------------------------------------------------------------------------------------
const regionsFor = (world, step) => ruleNumber(world, `c-works-${step}`), stepOf = (one, world) => ({ ...DIALS.steps[one.step], ...(world ? { regions: regionsFor(world, one.step) } : {}) }), round = (value) => { const by = 10 ** (Math.floor(Math.log10(value)) - 1); return Math.round(value / by) * by; };
// What space brings him in a year, before what it costs.
export const yearOfSpace = (world, date) => 12 * monthOfAge(world, date).reduce((sum, { amount }) => sum + Math.max(0, amount), 0);
export const workPrice = (world, one, date) => (devModeOn(world) ? 0 : round(stepOf(one).years * Math.max(DIALS.least, yearOfSpace(world, date))));
// What is lacking before he can begin it: { regions, works: how many more of each, centre: whether he has yet to come to the middle of the galaxy }, or null.
const lacksOf = (world, one) => { const { regions, works } = stepOf(one, world), a = Math.max(0, regions - held(world).length), b = Math.max(0, works - finished(world)), far = one.in === "centre" && !held(world).some(({ n }) => n === centre()); return a || b || far ? { regions: a, works: b, centre: far } : null; };

// The star it would stand at, pressed there or in its region: "" where it can't.
export const standsAt = (one, where) => {
  const n = Number(/^r(\d+)$/.exec(where || "")?.[1]) || 0; if (one.in === "star") return n ? "" : where; if (!n || (one.in === "centre" && n !== centre())) return "";
  // (Each of those in one region at a star of its own.)
  const stars = starsIn(n).filter(({ key }) => key !== NOVA_STAR.key), all = WORKS.filter((each) => each.in !== "star"); return n === regionOfStar("sun") ? "sun" : stars[all.findIndex(({ key }) => key === one.key) % stars.length]?.key || "";
};
// All of them, as they stand: [{ ...work, status: "shut" | "open" | "building" | "done", lacks, at, region, price, month (what a month of it costs), months, left (months), still, since, on }].
export const worksOf = (world, date = "") => { const { works } = ageOf(world); return WORKS.map((one) => {
  const row = works[one.key]; if (!row?.at) { const lacks = devModeOn(world) ? null : lacksOf(world, one); return { ...one, status: lacks ? "shut" : "open", lacks, months: stepOf(one).months, need: stepOf(one, world) }; }
  return { ...one, ...row, region: regionOfWork(row), status: row.on && (!date || row.on <= date) ? "done" : "building", month: Math.round(row.price / row.months), left: row.months - (row.paid || 0) };
}); };
// Those that stand, or are being built, at a star or in a region ("r12").
export const worksAt = (world, where, date = "") => worksOf(world, date).filter((one) => one.at && (one.at === where || `r${one.region}` === where));
// His colonies at a star, the largest first.
const homesAt = (world, star, date) => coloniesOf(world, date).filter((one) => (starOf(one.place) || "sun") === star && !leftWith(world, one.id)).sort((a, b) => b.people - a.people || a.id.localeCompare(b.id));
// Those he could begin there now.
export const worksFor = (world, where, date) => {
  const n = Number(/^r(\d+)$/.exec(where || "")?.[1]) || 0; if (n ? !held(world).some((one) => one.n === n) : !homesAt(world, where, date).length) return [];
  return worksOf(world, date).filter((one) => one.status === "open" && standsAt(one, where)).map((one) => { const price = workPrice(world, one, date); return { ...one, price, month: Math.round(price / one.months) }; });
};

// He begins one: { world } or { world, problem }. The first part of its price is paid on the first of the next month.
export const withWork = (world, key, where, when) => {
  const one = workNamed(key), { date } = when, now = one && worksOf(world, date).find((each) => each.key === key);
  if (!one) return { world, problem: "There is no such work." };
  if (now.at) return { world, problem: now.status === "done" ? `${one.name} stands already.` : `${one.name} is being built already.` };
  if (now.lacks) return { world, problem: "Your builders can't build it yet." };
  if (!worksFor(world, where, date).some((each) => each.key === key)) return { world, problem: one.in === "region" ? "Choose a region of yours for it." : one.in === "centre" ? "It stands at the middle of the galaxy, and nowhere else." : "Choose a star where people of yours live." };
  return { world: withAgeOn(world, date, ({ works }) => ({ works: { ...works, [key]: { at: standsAt(one, where), since: date, price: workPrice(world, one, date), months: stepOf(one).months } } })) };
};
// Whether whoever governs a star or a region begins them by themselves.
export const mayBegin = (world, key) => { const post = postOf(world, key); return Boolean(post.run && post.works); };

// What the readers of the Library are to finish first: something he is researching, or "" for whatever is furthest along.
export const withReading = (world, name, when) => (workDone(world, "library") ? { world: withAgeOn(world, when.date, ({ works }) => { const { wants: _was, ...row } = works.library; return { works: { ...works, library: { ...row, ...(name ? { wants: name } : {}) } } }; }) } : { world, problem: "There is no Library yet." });
// What they could finish: [{ name, done, step }], what he has asked for first, then the furthest along. A step past the end of a line only once in some years.
export const readingOf = (world, day) => { const { wants = "", steps = 0 } = ageOf(world).works.library || {}, year = Number(day.slice(0, 4)); return ageOf(world).tree.going.filter((one) => !one.rests && !knows(world, one.name)).map(({ name, done }) => ({ name, done, step: Boolean(techNamed(name)?.step) })).filter((one) => !one.step || year - steps >= DIALS.stepsEvery).sort((a, b) => Number(b.name === wants) - Number(a.name === wants) || b.done - a.done || a.name.localeCompare(b.name)); };

// --- What some do on the day they are finished, and some on each New Year's Day ---------------------------------------------------------------------------------
const homeIs = (world, id, change) => withAge(world, ({ colonies }) => ({ colonies: colonies.map((one) => (one.id === id ? { ...one, ...change } : one)) }));
const FINISHED = Object.freeze({
  ring: (world, { at }, day) => { const [home] = homesAt(world, at, day); return home ? { world: homeIs(world, home.id, { ring: DIALS.ring }), happened: [] } : null; },
  bridge: (world, row, day) => withBegun(world, besideRegion(REGIONS[regionOfWork(row) - 1]).filter(({ n }) => !closedTo(world, day)[n]).map(({ n }) => [n, "bridge"]), day),
  cradle: (world, row) => ({ world: withFull(world, regionOfWork(row)), happened: [] }),
});
// The star nearest to the Mother Yard, in a region of his, where nobody of his lives; and the best world there.
const nextStar = (world, row, day) => {
  const from = REGIONS[regionOfWork(row) - 1], his = new Set(coloniesOf(world, day).map(({ place }) => starOf(place))), near = held(world).map(({ n }) => REGIONS[n - 1]).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y) || a.n - b.n);
  for (const { n } of near) { const star = starsIn(n).find(({ key }) => key !== NOVA_STAR.key && !his.has(key)), all = star ? worldsRound(star.key).filter((one) => !isGone(world, one.key) && !noColony(world, one.key, day)) : [], best = all.find(({ kind }) => kind === "green") || all.find(({ kind }) => kind === "sea") || all.find(({ kind }) => kind !== "giant") || all[0]; if (best) return best; }
  return null;
};
// (What a Worldship puts down is a town at once: homes and all it needs to live by.)
const TOWN_OF = Object.freeze(["power", "homes", "homes", "homes", "farm", "farm", "water", "mine"]);
const YEARLY = Object.freeze({
  library: (world, _row, day) => {
    const [one] = readingOf(world, day); if (!one) return null; const said = { on: day, what: "read", id: one.name, says: `The readers of the Great Library have finished ${one.name}` }, done = withFound(world, [one.name], day);
    return { world: withAge(done.world, (age) => { const { wants, ...row } = age.works.library; return { works: { ...age.works, library: { ...row, ...(wants && wants !== one.name ? { wants } : {}), ...(one.step ? { steps: Number(day.slice(0, 4)) } : {}) } }, ...told(age, said) }; }), happened: [...done.happened, said] };
  },
  yard: (world, row, day) => {
    if ((Number(day.slice(0, 4)) - Number(row.on.slice(0, 4))) % DIALS.yard.every) return null; const best = nextStar(world, row, day); if (!best) return null;
    const { people } = DIALS.yard, land = freeBest(world, best.key, day)[0], made = withColony(world, { name: best.name, place: best.key, people, exact: true, ...(land ? { land: land.id, good: land.good, spot: { lng: land.lng, lat: land.lat } } : {}) }, day);
    // (Nobody he knows is there: an AI sees to it by itself, till he chooses somebody.)
    const next = withPost(homeIs(made.world, made.id, { plots: TOWN_OF.map((what, at) => ({ at, what, since: day, on: day })) }), best.key, (had) => (had.run ? {} : { run: "robots", since: day, mode: "auto" }), day), said = { on: day, what: "colony", id: made.id, place: best.key, says: `A Worldship from the Mother Yard brought ${people.toLocaleString("en-GB")} people to ${best.name}: it is a colony of yours now` };
    return { world: withAge(next, (age) => told(age, said)), happened: [said] };
  },
  lanterns: (world, row, day) => { const { towards, regions } = ageOf(world); if (towards === "stop") return null; const to = nextFrom(REGIONS[regionOfWork(row) - 1], { ...regions, ...closedTo(world, day) }, aimOf(towards)); return to ? withBegun(world, [[to.n, "lantern"]], day) : null; },
});

// --- Its days (parts.js) ----------------------------------------------------------------------------------------------------------------------------------------
const put = (world, key, change, ...rows) => withAge(world, (age) => ({ works: { ...age.works, [key]: { ...age.works[key], ...change } }, ...(rows.length ? told(age, ...rows) : {}) }));
const without = ({ still: _still, ...row }) => row;
// What comes of one the day it is finished.
const stands = (world, one, row, day) => { const said = { on: day, what: "work", id: one.key, place: `r${regionOfWork(row)}`, says: `${one.name} is finished, at ${starSaid(row.at)}. ${one.done}` }, next = withAge(world, (age) => told(age, said)), more = FINISHED[one.key]?.(next, row, day); return { world: more ? more.world : next, happened: [said, ...(more ? more.happened : [])] }; };
// All that are being built, finished on a day and nothing more paid for them (Dev mode).
export const withWorksFinished = (world, day) => WORKS.reduce((next, one) => { const row = ageOf(next).works[one.key]; if (!row?.at || row.on) return next; const whole = { ...without(row), paid: row.months, on: day }; return stands(withAge(next, ({ works }) => ({ works: { ...works, [one.key]: whole } })), one, whole, day).world; }, world);
// What he pays for one by the month is one line of his money for all of a skip: his ledger holds three hundred, and three works over ten years would push the
// rest of what he spent and earned off it.
const oneLine = (world, text, from) => {
  const ledger = world.character?.ledger || [], last = ledger.at(-1), at = ledger.findIndex((line) => line !== last && line.text === text && line.date > from); if (at < 0 || last.text !== text) return world;
  return { ...world, character: { ...world.character, ledger: [...ledger.slice(0, at), ...ledger.slice(at + 1, -1), { ...last, amount: Math.round((ledger[at].amount + last.amount) * 100) / 100 }] } };
};
export const worksPart = Object.freeze({
  key: "works",
  begin: (world, _player, from) => ({ from, first: regionsFor(world, 0) }),
  nextDay: ({ regions, works }, from, kept) => (Object.keys(regions).length >= (kept?.first ?? DIALS.steps[0].regions) || Object.keys(works).length ? monthAfter(from) : ""),
  onDay: (world, day, { player, kept }) => {
    if (day !== first(day) || (!Object.keys(ageOf(world).works).length && held(world).length < regionsFor(world, 0))) return { world };
    const happened = []; let next = world;
    for (const one of WORKS) {
      const row = ageOf(next).works[one.key]; if (!row?.at || row.on || row.since >= day) continue;
      const due = row.paid === row.months - 1 ? row.price - Math.round(row.price / row.months) * (row.months - 1) : Math.round(row.price / row.months), has = spaceHolds(next, player);
      if (Number.isFinite(has) && has !== null && has < due) { if (!row.still) next = put(next, one.key, { still: day }); continue; }
      const paid = (row.paid || 0) + 1, text = `Building ${midway(one)}`; next = oneLine(withCreditsPaid(next, player, { amount: due, text, date: day }).world, text, kept?.from || day);
      const whole = { ...without(ageOf(next).works[one.key]), paid, ...(paid === row.months ? { on: day } : {}) }; next = withAge(next, ({ works }) => ({ works: { ...works, [one.key]: whole } }));
      if (whole.on) { const done = stands(next, one, whole, day); next = done.world; happened.push(...done.happened); }
    }
    if (day.endsWith("-01-01")) for (const [key, does] of Object.entries(YEARLY)) { const row = workDone(next, key, day), done = row && row.on < day ? does(next, row, day) : null; if (done) { next = done.world; happened.push(...done.happened); } }
    // (Whoever governs goes first, and says so: it is his money. What they began isn't told as something he can build.)
    const theirs = byGovernors(next, player, day); if (theirs) { next = theirs.world; happened.push(theirs.said); }
    // (What his builders can build now: told once.)
    const { works } = ageOf(next), fresh = WORKS.filter((one) => !works[one.key] && !lacksOf(next, one));
    if (fresh.length) {
      const names = fresh.map(midway), said = { on: day, what: "canwork", id: fresh[0].key, says: `Your builders can build ${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]} now` };
      next = withAge(next, (age) => ({ works: { ...age.works, ...Object.fromEntries(fresh.map(({ key }) => [key, { open: day }])) }, ...told(age, said) })); happened.push(said);
    }
    // (How fast his regions fill may go by one of them: the same from this day on, however the skip is cut.)
    return { world: withSpeed(next, day), happened };
  },
  moved: (was, now) => WORKS.flatMap((one) => { const a = was.works?.[one.key], b = now.works?.[one.key]; return b?.at && !a?.at && b.on ? [`${one.name} built, at ${starSaid(b.at)}`] : b?.at && !a?.at ? [`${one.name} begun, at ${starSaid(b.at)}, for ${sumSaid(b.price)}`] : a?.at && !b?.at ? [`${one.name} is not being built`] : b?.on && !a?.on ? [`${one.name} finished`] : []; }),
});
// Whoever may: one at a time, of what he could begin, once a year of it is there to be paid. { world, said }, or null.
const byGovernors = (world, player, day) => {
  if (worksOf(world, day).some(({ status }) => status === "building")) return null;
  const has = spaceHolds(world, player), posts = Object.keys(ageOf(world).posts).filter((key) => mayBegin(world, key)).sort();
  for (const post of posts) { const where = post.startsWith("s:") ? post.slice(2) : post, one = worksFor(world, where, day)[0]; if (one && (!Number.isFinite(has) || has === null || has >= one.month * 12)) { const done = withWork(world, one.key, where, { date: day }); if (!done.problem) { const row = ageOf(done.world).works[one.key], said = { on: day, what: "canwork", id: one.key, says: `Your governors began ${midway(one)}, at ${starSaid(row.at)}. It costs ${sumSaid(one.month)} a month, ${sumSaid(row.price)} in all` }; return { world: withAge(done.world, (age) => told(age, said)), said }; } } }
  return null;
};
