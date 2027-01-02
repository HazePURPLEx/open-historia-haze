/*! Open Historia — what he needs next in space, and where to go for it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One short list that is right on the first day of a new game and in its hundredth year: first what is going wrong with what he has (TROUBLES), then the next
// steps further out that he hasn't taken (STEPS). Both are lists, so another thing to tell him is one entry more. Each row:
//
//   { line, place, key, words, go }
//      line    the line it is of (lines.js), for its colour        place    where, or ""        key    the same thing has the same key on any day
//      go      where on the one map it is done, as the cards' own `go` takes it (SpaceMap.jsx `at`): { place }, { colony, pick }, { page, pick } …; with `form`, opened at that part of its card; with `map`, on the Earth's (forEarth.js); with `screen`, a page of the game's own
//
// Nothing in it is a guess: each is read off the sums that make it so. Nothing is kept, and nothing is told to the AI. Pure.
import { isCountrys } from "../purse.js";
import { devModeOn } from "../../devMode.js";
import { diffGameDays } from "../../gameDates.js";
import { putTo } from "../../net/running.js";
import { normalizeSpace, satellitesOn } from "../atWork.js";
import { placeName, placeSaid } from "../places.js";
import { knows, needsFor, priceOf, siteOf, wayOf } from "../program.js";
import { comes } from "./aloft.js";
import { freePlots, homesFor, leftIn, mostFor, opensMore, priceOfDistrict, roomOf, SENDS, settlersFor, settlersWithin } from "./colony.js";
import { GOVERNOR_DIALS, NEXT_DIALS as DIALS } from "./dials.js";
import { coverAt, earthBill, earthPrice, flowsAt, fromEarth, heldBy, powerOf, starAt, storeAt } from "./economy.js";
import { hasTwoPurses } from "./credits.js";
import { monthOfAge } from "./money.js";
import { backersAmong, BACKS_AT } from "./backers.js";
import { districtOf } from "./districts.js";
import { fleetsOf, priceOfShips } from "./fleets.js";
import { FOR_EARTH } from "./forEarth.js";
import { governorAt, holderOfPost, overIt, postsOf, quietSince, rankOf, ruleAt, starPost } from "./governed.js";
import { feelsForgotten, postName, seesToPirates } from "./governors.js";
import { flownShip, ownShipNeeds, ownShipCosts } from "./pilot.js";
import { portOf } from "./port.js";
import { credits, creditsHeld, creditsMonthly, haveCredits, haveSaid, holdsOf, inCredits, money, monthly, price } from "./priced.js";
import { techNamed } from "./techs.js";
import { freeRegions, galaxySum, goneRegions, REGION_COUNT } from "./galaxy.js";
import { BAR_TECHS, barsOf, canGreen, stageOfWorld, takesOf, worldTech } from "./green.js";
import { himOn } from "./him.js";
import { LINES, richOf } from "./lines.js";
import { farPiratesOn } from "./farPirates.js";
import { deedSaid } from "./deeds.js";
import { firstWaits, regionName } from "./galaxy.js";
import { goodSaid, piratesOn, starSaid } from "./pirates.js";
import { ageOf } from "./record.js";
import { isArmed } from "./raids.js";
import { runsShort } from "./runsShort.js";
import { daysTill, LONG, shipWait } from "./shipWait.js";
import { coloniesOf, STAGES, stageOf } from "./standing.js";
import { factionName } from "./factions.js";
import { factionsOf, leftWith } from "./theirs.js";
import { starNamed, starOf } from "./stars.js";
import { engineNeeds } from "./starMap.js";
import { centre, workPrice, worksOf } from "./works.js";
import { vaultKeyOf, vaultOf } from "./vault.js";
import { worldOf } from "./whereHe.js";
import { ageTechs, costOf, daysLeft, standsStill, treeOf, wayTo } from "./tree.js";

const count = (value) => Math.round(value).toLocaleString("en-GB");
const span = (days) => (days < 21 ? `${count(days)} ${days === 1 ? "day" : "days"}` : days < 90 ? `${count(days / 7)} weeks` : days < 730 ? `${count(days / 30.4)} months` : `${count(days / 365.25)} years`);
const daySaid = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const WORDS = Object.freeze({ people: "food", building: "metal", ships: "fuel", energy: "power" }), wordFor = (line) => WORDS[line.key] || line.name.toLowerCase();
// The main district that makes a line, and more of one, or the first of it.
const main = (line) => Object.keys(line.from)[0], MORE = Object.freeze({ farm: "more farms", mine: "more mines", water: "more Water districts", power: "more Power" }), FIRST = Object.freeze({ homes: "Homes", water: "a Water district", power: "Power" }), some = (what, homes) => (homes.some(({ plots }) => plots.some((plot) => plot.what === what)) ? MORE[what] || `more ${districtOf(what).name}` : FIRST[what] || `a ${districtOf(what).name.toLowerCase()}`);

// --- What is going wrong ---------------------------------------------------------------------------------------------------------------------------------
// Each looks at all his colonies on a day and gives rows, the worst first.
// (Those who have left see to themselves: theirs.js.)
const bySize = (world, date) => coloniesOf(world, date).filter((one) => !leftWith(world, one.id)).sort((a, b) => b.people - a.people);
// The colony to build a district in: with a plot free if any has, where it doesn't wait long for its ship (shipWait.js), and then the one whose ground is best for that line.
const bestFor = (world, line, homes, date) => [...homes].sort((a, b) => Number(freePlots(world, b, date).length > 0) - Number(freePlots(world, a, date).length > 0) || Number(daysTill(world, a, date) > LONG) - Number(daysTill(world, b, date) > LONG) || (richOf(b.place)?.[line.key] || 0) - (richOf(a.place)?.[line.key] || 0) || b.people - a.people)[0];
// (Said where even the best of them waits.)
const late = (world, home, date) => { const wait = shipWait(world, home, date); return wait ? ` It takes ${span(wait.days)}: ${wait.now ? "the ship is that long on its way" : `the next ship leaves on ${daySaid(wait.leaves)}`}.` : ""; };
// What he does about it: build more, or nothing where more is on its way already.
const mend = (homes, what, date, otherwise) => { const soon = homes.flatMap(({ plots }) => plots).filter((plot) => plot.what === what && plot.on > date).map(({ on }) => on).sort()[0]; return soon ? `More is being built, and is ready in ${span(diffGameDays(date, soon))}.` : otherwise; };
// Whoever governs there is on Automatic and builds what it takes by themselves, on the first of the month: nothing for him to do. "" too, or what stops them: the limit he set.
const seenTo = ({ world, date }, one, what) => {
  const rule = ruleAt(world, one.place); if (rule.mode !== "auto") return null;
  const cost = what && rule.spend !== null ? priceOfDistrict(world, one, what, date) : 0; return cost > (rule.spend ?? Infinity) ? `Whoever governs it may spend ${credits(rule.spend)} a month, and ${districtOf(what).name} costs ${credits(cost)} there.` : "";
};
// A line his people go short of, or will within some months, round each star.
// (`warned`: the lines he has been warned of there, by name. Those are said even where whoever governs sees to them.)
const shorts = ({ world, date, homes, warned = [] }) => [...new Set(homes.map((one) => starAt(one.place)))].flatMap((star) => {
  const here = homes.filter((one) => starAt(one.place) === star), flows = flowsAt(world, star, date), store = storeAt(world, star, date), buys = fromEarth(world, date);
  return LINES.filter((line) => line.from && !line.stays).flatMap((line) => {
    const cover = coverAt(world, star, line.key, date), lacks = flows[line.key].need - flows[line.key].made, months = lacks > 0 && !(star === "sun" && buys[line.key]) ? store[line.key] / lacks : Infinity, where = star === "sun" ? "Your colonies" : `Your people round ${starNamed(star)?.name || "that star"}`;
    const home = bestFor(world, line, here, date), own = seenTo({ world, date }, home, main(line)); if (!warned.includes(line.key) && cover > 0.95 && (own === "" || !(months < DIALS.soon && store[line.key] > 0))) return [];
    const name = here.length === 1 ? home.name : where;
    return [{ line: line.key, place: home.place, key: `short:${star}:${line.key}`, bad: cover > 0.95 ? 0.2 : 1 - cover + (line.key === "people" ? 1 : 0), words: `${name} ${cover > 0.95 ? `${here.length === 1 ? "has" : "have"} ${wordFor(line)} in store for ${span(Math.max(1, months * 30.4))}${star === "sun" ? ", and after that the Earth sends it for money" : ""}` : `${here.length === 1 ? "gets" : "get"} ${Math.round(cover * 100)}% of the ${wordFor(line)} ${here.length === 1 ? "it needs" : "they need"}`}. ${mend(here, main(line), date, own === "" ? "Whoever governs there sees to it." : own || `Build ${some(main(line), here)} in ${home.name}.${late(world, home, date)}`)}`, go: { colony: home.id, pick: main(line) } }];
  });
}).sort((a, b) => b.bad - a.bad);
// What his colonies round the Sun lack comes from the Earth, for credits, whatever he has at home: said while what he has and what comes in still pay for less than two months of it.
const unsupplied = ({ world, player, date, homes, held }) => {
  if (!hasTwoPurses(world, player) || !homes.some(({ place }) => starAt(place) === "sun")) return [];
  const flows = flowsAt(world, "sun", date), store = storeAt(world, "sun", date), asks = LINES.filter((line) => line.from && !line.stays).reduce((sum, { key }) => { const lacks = flows[key].need - flows[key].made - store[key]; return lacks > 0 ? sum + earthPrice(lacks) : sum; }, 0);
  if (!(asks > 0)) return [];
  const brings = monthOfAge(world, date).filter((row) => !row.home && !row.waits).reduce((sum, { amount }) => sum + amount, 0) + earthBill(world, date);
  return held + 2 * brings < 2 * asks ? [{ line: "people", place: "", key: "credits", words: `What your colonies lack comes from the Earth for ${credits(asks)} a month${haveCredits(held)}. Change some money.`, go: { place: "", level: 2, star: "sun", form: "credits" } }] : [];
};
const TROUBLES = [
  // Somebody who has said they will leave him, and whom nothing he has done yet will keep.
  // (Not while they ask him what he says to it: that stands on the same card, with the answers.)
  ({ world }) => factionsOf(world).filter((one) => one.goes && !one.left && !(ageOf(world).choices?.open || []).some(({ kind, about, want }) => kind === "faction" && about === one.id && want === "go")).sort((a, b) => (a.goes < b.goes ? -1 : 1)).map((one) => ({ line: "people", place: "", key: `leaves:${one.id}`, words: `${factionName(world, one)} will leave you on ${daySaid(one.goes)}. Win them round before then.`, go: { page: "factions", pick: one.id } })),
  unsupplied,
  shorts,
  // Pirates: how to end them once their star is known, and until then a road nobody guards.
  ({ world, date }) => {
    if (seesToPirates(world, true, date)) return [];
    const pirates = piratesOn(world, date), goes = new Set(fleetsOf(world).filter(({ ships, order }) => isArmed(ships) && order?.do === "go").map(({ order }) => starAt(order.to)));
    // (Nothing to say while a warship of his is on its way to end it, or to guard the road; nor once no road of his takes any time, and there is nothing to rob.)
    const road = pirates?.unsafe.find(({ from, to }) => !goes.has(from) && !goes.has(to)); if ((pirates?.base && goes.has(pirates.base)) || !(pirates?.unsafe.length || pirates?.safe.length)) return []; if (!pirates || (!pirates.base && !road)) return [];
    const far = road && (road.to === "sun" ? road.from : road.to), armed = fleetsOf(world).some(({ ships }) => isArmed(ships)), ship = knows(world, "Cruisers", date) || armed;
    return [{ line: road?.line || "ships", place: "", key: `pirates:${pirates.base || road.id}`, words: pirates.base ? `Pirates live at ${starSaid(pirates.base)}. Beat them there, and that is the end of it.` : `Pirates are after ${road.fleet ? `the loads of ${road.fleet.name}` : `your ${goodSaid(world, road.line, date).toLowerCase()} on the way to ${starSaid(road.to)}`}. ${ship ? "" : "Find Cruisers: "}${ship ? "A" : "a"} Cruiser in port at ${starSaid(far)} keeps it safe.`, go: !ship ? { page: "research", pick: "Cruisers" } : { star: pirates.base || far, level: 2 } }];
  },
  // And those who rob one of his regions of the galaxy.
  ({ world, date }) => {
    if (seesToPirates(world, false, date)) return [];
    const pirates = farPiratesOn(world, date), goes = fleetsOf(world).filter(({ ships, order }) => isArmed(ships) && order?.do === "go").map(({ order }) => starAt(order.to));
    if (!pirates || goes.includes(pirates.base || pirates.star) || (!pirates.base && pirates.guard)) return [];
    const ship = knows(world, "Cruisers", date) || fleetsOf(world).some(({ ships }) => isArmed(ships));
    return [{ line: "ships", place: "", key: `pirates:${pirates.base || `r${pirates.region}`}`, words: pirates.base ? `Pirates live at ${starSaid(pirates.base)}. Beat them there, and that is the end of it.` : `Pirates are after the loads of ${regionName(world, pirates.region)}. ${ship ? "" : "Find Cruisers: "}${ship ? "A" : "a"} Cruiser in port at ${starSaid(pirates.star)} keeps it safe.`, go: !ship ? { page: "research", pick: "Cruisers" } : pirates.base ? { star: pirates.base, level: 2 } : { region: pirates.region, level: 4 } }];
  },
  // Power, which each makes for itself.
  ({ world, date, homes }) => homes.filter((one) => stageOf(one.people) !== STAGES[0]).map((one) => ({ one, has: powerOf(world, one, date) })).filter(({ has }) => has < 0.9).map((row) => ({ ...row, own: seenTo({ world, date }, row.one, main(LINES.find((each) => each.stays))) })).filter(({ own }) => own !== "").sort((a, b) => a.has - b.has).slice(0, 1)
    .map(({ one, has, own }) => { const line = LINES.find((each) => each.stays); return { line: line.key, place: one.place, key: `power:${one.id}`, words: `${one.name} makes ${Math.round(has * 100)}% of the ${wordFor(line)} it needs, and grows that much slower. ${mend([one], main(line), date, own || `Build ${some(main(line), [one])}.`)}`, go: { colony: one.id, pick: main(line) } }; }),
  // The next size, shut till a line has come to a stage.
  ({ world, date, homes }) => homes.map((one) => ({ one, held: heldBy(world, one, date) })).filter(({ one, held }) => held && one.people >= held.size.people * DIALS.near).slice(0, 1).map(({ one, held }) => {
    const line = LINES.find(({ key }) => key === held.line), tech = line.opens[held.stage], name = held.size.name.toLowerCase();
    return { line: held.line, place: one.place, key: `held:${one.id}`, words: knows(world, tech, date) ? `${one.name} can be a ${name} once you have ${held.good}, and that takes a colony ${line.where[held.stage] === "galaxy" ? "in another region of the galaxy" : "round another star"}.` : `${one.name} can be a ${name} once you have ${held.good}. Find ${tech}.`, go: knows(world, tech, date) ? { level: line.where[held.stage] === "galaxy" ? 4 : 3 } : { page: "research", pick: tech } };
  }),
  // No room left, where it could have more.
  ({ world, date, homes }) => homes.filter((one) => leftIn(world, one, date) < roomOf(world, one, date) * 0.05 && !(heldBy(world, one, date)?.size.people - 1 <= one.people) && freePlots(world, one, date).length > 0 && !one.plots.some((plot) => plot.what === "homes" && plot.on > date)).map((one) => ({ one, own: seenTo({ world, date }, one, "homes") })).filter(({ own }) => own !== "").slice(0, 1)
    .map(({ one, own }) => ({ line: "people", place: one.place, key: `room:${one.id}`, words: `${one.name} is full. ${own || `Build ${some("homes", [one])}, and it grows again.`}`, go: { colony: one.id, pick: "homes" } })),
  // Built full before it is large enough for more ground: nothing goes on by itself then, but where whoever governs it sees to it.
  ({ world, date, homes }) => homes.filter((one) => !freePlots(world, one, date).length && homesFor(world, one, date) > 0 && leftIn(world, one, date) < roomOf(world, one, date) * 0.05 && !(heldBy(world, one, date)?.size.people - 1 <= one.people) && ruleAt(world, one.place).mode !== "auto").slice(0, 1)
    .map((one) => ({ line: "people", place: one.place, key: `full:${one.id}`, words: `${one.name} is full, and so is its ground. Put homes in the place of something else: at ${count(opensMore(world, one, date).people)} people more ground opens.`, go: { colony: one.id } })),
  // A governor who has had enough.
  ({ world, date }) => postsOf(world).filter((one) => one.run && one.run !== "robots" && (one.loyal < GOVERNOR_DIALS.unhappy || feelsForgotten(world, one.key, date))).sort((a, b) => a.loyal - b.loyal).slice(0, 1).map(({ key, ...row }) => ({ line: "people", place: rankOf(key) === "world" ? key : "", key: `governor:${key}`, words: feelsForgotten(world, key, date) ? `${holderOfPost(world, key).name}, who governs ${postName(world, key)}, has heard nothing from you for ${Math.floor(diffGameDays(quietSince(row), date) / 365.25)} years. Go and see them, or send a present.` : `${holderOfPost(world, key).name}, who governs ${postName(world, key)}, is unhappy there. ${rankOf(key) === "sector" ? "Send a present" : "Promote them"}, or choose somebody else.`, go: rankOf(key) === "world" ? { place: key } : rankOf(key) === "star" ? { star: key.slice(2) } : { level: 4, region: Number(key.slice(1)) } })),
  // What a world being made green waits for.
  ({ world, date }) => Object.keys(ageOf(world).worlds).filter((place) => canGreen(place, world) && !coloniesOf(world, date).some((one) => one.place === place) && takesOf(world, place, date).some(Boolean) && starOf(place)).slice(0, 1).map((place) => ({ line: "people", place, key: `green:${place}`, words: `${placeName(place)} needs people of yours nearby to go on turning green.`, go: { place } })),
];

// --- The next step -------------------------------------------------------------------------------------------------------------------------------------------
// In the order he comes to them; the last is there as long as there is a galaxy. `takes`: the finds it needs. `done`: he has it. `words`: what he can do now that nothing is lacking.
const anywhere = (world, date) => [...normalizeSpace(world?.hisSpace).bases.filter((one) => !one.closed).map(({ place }) => place), ...coloniesOf(world, date).map(({ place }) => place)];
// Whether somebody has governed one of the Sun's worlds for a year, where he has more than one of them and nobody over them.
const ripe = (world, date, homes) => !holderOfPost(world, starPost("sun")) && new Set(homes.map(({ place }) => place).filter((place) => !starOf(place))).size > 1 && postsOf(world).some((one) => one.run && one.run !== "robots" && overIt(one.key) === starPost("sun") && diffGameDays(one.since, date) >= GOVERNOR_DIALS.served);
const settled = (place) => ({ world, date }) => anywhere(world, date).includes(place) || normalizeSpace(world?.hisSpace).bases.some((one) => one.place === place && !one.closed);
// The first of his worlds nobody governs, but for one he is being asked about already.
const lacking = (world, homes) => homes.find((one) => !governorAt(world, one.place) && !(ageOf(world).choices?.open || []).some(({ kind, about }) => kind === "runner" && about === one.place));
const openWork = (world, date) => worksOf(world, date).find(({ status }) => status === "open");
// Whether any of them has a laboratory, or one on the way.
const withLab = (homes) => homes.some((one) => (one.plots || []).some(({ what }) => what === "lab"));
// The world he is on himself, or on his way to; "" on the Earth.
const placeOfHis = (world, date) => { const him = himOn(world, date); return him && him.state !== "coming" ? worldOf(world, him.at, date) : ""; };
// The first colony with homes standing empty and too few people to grow, unless its governor can send for them.
// (As many as the card he comes to offers to send, and there are homes for.)
const toSend = (world, one, holds, date) => { const each = SENDS.filter((many, n) => !n || many <= leftIn(world, one, date)).map((many) => ({ many, cost: priceOf.people(world, one.place, many, date) })); return each.findLast(({ cost }) => cost <= holds) || each[0]; };
const thin = (world, homes, date, holds) => homes.find((one) => settlersFor(world, one, date) && !settlersWithin(world, one, mostFor(ruleAt(world, one.place), holds), date));
// A Freighter that lies in port with no order.
const idle = (world) => fleetsOf(world).find((one) => one.ships.freighter && !one.order && !one.leg);
// What the first satellite costs, where he hasn't got that.
const short = ({ world, date, holds }) => { const asks = priceOf.satellites(world, 1, date); return holds < asks ? asks : 0; };
const people = (place) => ({ world }) => ["Life Support", ...(place === "moon" ? [] : ["Living off the Land"])].filter((name) => needsFor(world, place, { people: true, stay: true }).includes(name));
export const STEPS = Object.freeze([
  // (A great work his builders can begin, while there is one: works.js. It opens late, when the hints about the Earth still stand for whoever never took them, so it goes before them.)
  { key: "work", line: "building", place: "", done: ({ world, date }) => !openWork(world, date), words: ({ world, date }) => { const one = openWork(world, date); return `Your builders can build ${one.name}. ${one.brings} ${devModeOn(world) ? "It costs nothing and is ready at once." : `It takes ${span(one.months * 30.44)} and ${credits(workPrice(world, one, date))}.`}`; }, go: ({ world, date }) => (openWork(world, date).in === "centre" ? { level: 4, region: centre() } : { level: 4 }) },
  { key: "satellite", line: "ships", place: "orbit", done: ({ world, date }) => Object.values(satellitesOn(world, date)).some(Boolean) || anywhere(world, date).length > 0, words: ({ world, date, holds }) => `Put a satellite up${wayOf(world, date) === "ride" ? " on somebody else's rocket" : ""}: it earns or helps from its first day, and halves the days of every break-in on the Net. ${price(holds, priceOf.satellites(world, 1, date))}${short({ world, date, holds }) ? " A business of your own can earn that." : ""}`,
    brief: ({ world, date, holds }) => `Put a satellite up${wayOf(world, date) === "ride" ? " on somebody else's rocket" : ""}. ${price(holds, priceOf.satellites(world, 1, date))}${short({ world, date, holds }) ? " A business of your own can earn that." : ""}`, go: (all) => (short(all) ? { screen: "business", tab: "ventures" } : { place: "orbit" }) },
  { key: "rockets", line: "ships", place: "orbit", takes: () => ["Rocketry"], why: "Your own rockets take people and heavy things up." },
  { key: "site", line: "ships", place: "orbit", done: ({ world }) => Boolean(siteOf(world)), words: ({ holds }) => `Choose where your rockets leave from: people and bases need it. ${price(holds, priceOf.pad())}`, go: { place: "orbit", form: "site" } },
  { key: "reuse", line: "ships", place: "orbit", takes: () => ["Reusable Rockets"], why: "Every launch costs a quarter of what it does now." },
  { key: "business", line: "ships", place: "orbit", done: ({ world, date }) => !knows(world, "Reusable Rockets", date) || !siteOf(world) || Boolean(normalizeSpace(world?.hisSpace).business), words: ({ holds }) => `Open a launch business: others pay to ride on your rockets, every month, and more of them each year. ${price(holds, priceOf.business())}`, go: { place: "orbit", form: "business" } },
  { key: "moon", line: "building", place: "moon", takes: people("moon"), why: "People can live on the Moon then.", done: ({ world, date }) => settled("moon")({ world, date }) || coloniesOf(world, date).length > 0, words: ({ world, date, holds }) => `Build a base on the Moon: it is three days away, and rich in metal. ${price(holds, priceOf.base(world, "moon", 6, date))}`, go: { place: "moon", form: "base" } },
  { key: "colony", line: "people", place: "moon", takes: () => ["Domes"], why: "A base can be a colony then, and grow into a town.", done: ({ world, date }) => coloniesOf(world, date).length > 0, words: () => "Build a district at a base of yours, and it is a colony.", go: ({ world, date }) => { const base = normalizeSpace(world.hisSpace).bases.find((one) => one.place !== "orbit" && !one.closed && one.since <= date); return base ? { colony: base.id } : { place: "moon" }; } },
  // (Where whoever governs there sends for them by themselves, there is nothing for him to do.)
  { key: "people", line: "people", place: "", done: ({ world, homes, date, held }) => !thin(world, homes, date, held), words: ({ world, homes, date, held }) => { const one = thin(world, homes, date, held), { many, cost } = toSend(world, one, held, date); return `${one.name} has homes for ${count(leftIn(world, one, date))} more people, and too few live there for it to grow by itself. Send ${count(many)} from the Earth. ${inCredits(held, cost)}`; }, go: ({ world, homes, date, held }) => ({ colony: thin(world, homes, date, held).id, pick: "people" }) },
  { key: "vault", line: "energy", place: "moon", done: ({ world, date }) => !vaultKeyOf(world) || Boolean(vaultOf(world).opened) || placeOfHis(world, date) === vaultOf(world).place, words: ({ world }) => `You have the ${vaultOf(world).key}. Go to ${placeSaid(vaultOf(world).place)} yourself, and the Vault opens.${fleetsOf(world).length ? "" : " You need a ship of your own for it."}`, go: ({ world }) => ({ place: vaultOf(world).place }) },
  { key: "governor", line: "people", place: "", done: ({ world, homes }) => !lacking(world, homes), words: ({ world, homes }) => `Choose who governs ${placeSaid(lacking(world, homes).place)}: they can build it for you, as much or as little as you like.`, go: ({ world, homes }) => ({ place: lacking(world, homes).place }) },
  // (Who would back him and hasn't been asked; with nobody who would and nobody who does, the one he is nearest to, once he is half way there. The Earth's political map says it from the first day.)
  { key: "backer", line: "people", place: "", done: ({ homes, near }) => !homes.length || !near().some((one) => one.may && !one.back) && (near().some((one) => one.back) || !near().some((one) => one.say >= BACKS_AT / 2)), words: (all) => FOR_EARTH.political(all).words, go: ({ near }) => ({ page: "countries", pick: near().find((each) => !each.back)?.country || "" }) },
  { key: "mars", line: "people", place: "mars", takes: people("mars"), why: "People can live on Mars then.", done: settled("mars"), words: ({ world, date, holds }) => `Build a base on Mars: the best soil there is, and it can be made green. ${price(holds, priceOf.base(world, "mars", 6, date))}`, go: { place: "mars", form: "base" } },
  { key: "ships", line: "ships", place: "orbit", takes: () => ["Orbital Dock"], why: "You can build ships of your own then, and trade between the worlds.", done: ({ world }) => fleetsOf(world).some(({ ships }) => ships.freighter) || ageOf(world).yards.length > 0, words: ({ world, date, held }) => `Build a Freighter: it earns money between the Earth and your colonies, and brings down what they sell. ${inCredits(held, priceOfShips(world, "freighter", 1, "earth", date))}`, go: { page: "fleets" } },
  { key: "trade", line: "ships", place: "", done: ({ world, homes }) => !homes.length || !idle(world), words: ({ world, homes }) => `${idle(world).name} lies in port. Give it the trade between the Earth and ${homes[0].name}: it brings money every month, and brings down what your colonies sell.`, go: ({ world }) => ({ page: "fleets", pick: idle(world).id }) },
  { key: "own-ship", line: "ships", place: "orbit", done: ({ world, date }) => Boolean(flownShip(world) || ownShipNeeds(world, date)), words: ({ world, held }) => `Buy a ship and fly it yourself: round the Earth, to the planets, and down to your bases. ${inCredits(held, ownShipCosts(world))}`, go: { place: "orbit", form: "ship" } },
  // (Before the port and the Net: neither is needed for it, and the port takes far more money. With a laboratory and no Freighter that lands, the rows above say what is lacking.)
  { key: "medicine", line: "people", place: "", takes: () => ["Orbital Works"], why: "Laboratories in your colonies can make medicine for the Earth then.", done: ({ world, homes, date }) => !homes.length || ageOf(world).sells.some(({ what, country }) => what === "medicine" && country) || (withLab(homes) && !comes(world, "medicine", date)),
    words: ({ homes }) => (!withLab(homes) ? `Build a laboratory at ${homes[0].name}: it makes medicine you can sell to a country on Earth.` : "Sell the medicine your colonies make to a country: its hospitals get better, and it comes to need you."), go: ({ homes }) => (withLab(homes) ? { star: "sun", form: "medicine" } : { colony: homes[0].id, pick: "lab" }) },
  { key: "port", line: "ships", place: "orbit", done: ({ world }) => Boolean(portOf(world)), words: (all) => FOR_EARTH.atlas(all).words, go: (all) => FOR_EARTH.atlas(all).go },
  { key: "designs", line: "building", place: "orbit", done: ({ world, date }) => !Object.values(satellitesOn(world, date)).some(Boolean) || putTo(world, "military", "siphon").length > 0, words: (all) => FOR_EARTH.net(all).words, go: (all) => FOR_EARTH.net(all).go },
  { key: "fuel", line: "ships", place: "jupiter", takes: () => ["Fusion Engine"], why: "Fuel and power both do half as much again, and every world is weeks away.", go: { place: "jupiter" } },
  { key: "green", line: "people", place: "mars", takes: ({ world }) => [...BAR_TECHS, worldTech("mars")].filter((name) => name && !knows(world, name)), why: "Mars can turn green then: twice the food and the room, for good.", done: ({ world, date }) => stageOfWorld(barsOf(world, "mars", date)).key !== "dead" || fleetsOf(world).some((one) => one.order?.do === "green"), words: () => "Make Mars green: build Air works there, and send Builders.", go: { place: "mars" } },
  { key: "star", line: "energy", place: "", takes: ({ world, date }) => [engineNeeds(world, date), "Ark Ships"].filter(Boolean), why: "Your people can settle another star then.", done: ({ world, date }) => coloniesOf(world, date).some((one) => starOf(one.place)), words: () => "Send an Ark to a world of another star. Choose a star by what it is rich in.", go: { level: 3 } },
  { key: "size", line: "building", place: "", done: ({ homes }) => !homes.length || stageOf(homes[0].people) === STAGES.at(-1), words: ({ world, homes: [one] }) => { const next = STAGES[STAGES.indexOf(stageOf(one.people)) + 1]; return `${one.name} has ${count(one.people)} people. At ${count(next.people)} it becomes ${next.key === "outpost" ? "an" : "a"} ${next.name.toLowerCase()}: ${ruleAt(world, one.place).mode === "auto" ? "whoever governs it builds for that" : "build homes, a farm and a park there, or send people up"}.`; }, go: ({ homes: [one] }) => ({ colony: one.id }) },
  { key: "promote", line: "people", place: "", done: ({ world, date, homes }) => !ripe(world, date, homes), words: () => "Promote a governor to all the Sun's worlds: one switch and one limit for all of them.", go: { star: "sun" } },
  { key: "venus", line: "people", place: "venus", takes: ({ world }) => [...BAR_TECHS, worldTech("venus")].filter((name) => name && !knows(world, name)), why: "Venus can turn green then, as Mars does.", done: ({ world }) => Boolean(ageOf(world).worlds.venus?.bars), words: () => "Make Venus green as well: send Builders there.", go: { place: "venus" } },
  { key: "region", line: "energy", place: "", takes: ({ world }) => (firstWaits(world) ? [] : ["The Far Door"]), why: "You can open a door to any free region of the galaxy then.", words: ({ world }) => { const { begun } = galaxySum(world); const waits = firstWaits(world); return waits ? `Your first region of the galaxy needs ${deedSaid(waits)} Send an Ark to another.` : begun ? `Open the next region of the galaxy: you have ${count(begun - goneRegions(world))} of ${REGION_COUNT}.` : "Open a region of the galaxy."; }, done: ({ world, date }) => !freeRegions(world, date), go: { level: 4 } },
].map(Object.freeze));

// What he does about a find: research it, wait for it, or why it stands still. `goes`: whether something is under way for it.
const findRow = ({ world, player, date, holds, held }, step, tech) => {
  const way = wayTo(world, tech), all = new Map(ageTechs(world).map((one) => [one.name, one])), going = way.map(({ name }) => all.get(name)).find((one) => one?.status === "going"), next = going || way.map(({ name }) => all.get(name)).find((one) => one && ["open", "rests", "next"].includes(one.status)) || all.get(tech), home = techNamed(next.name)?.side === "earth", still = standsStill(world, player, next.name);
  const name = next.name === tech ? next.name : `${next.name}, on the way to ${tech}`, comma = next.name === tech ? "" : ",", { funding } = treeOf(world), days = going && !going.science ? daysLeft(world, player, going.name, date) : null;
  const how = next.deed ? `${name}${comma} needs ${deedSaid(next.deed)}` : going && still && !going.science ? `${name}${comma} stands still: a day of research costs ${(home ? money : credits)(still.day)}, more than the ${(home ? money : credits)(still.has)} you have.` : going && funding === "paused" && !going.science ? `${name}${comma} waits: you have stopped the money for research.` : going ? `${name}${comma} is under way${days ? `, with ${span(days)} to go` : ""}.` : `Research ${name}. ${home ? monthly(holds, costOf(world, next.name)) : creditsMonthly(held, costOf(world, next.name))}`;
  return { line: step.line, place: step.place, key: `${step.key}:${next.name}`, words: `${how} ${step.why}`, go: { page: "research", pick: next.name } };
};
const stepRow = (all, step) => {
  if (step.done?.(all)) return null;
  const lacks = (step.takes?.(all) || []).filter((name) => !knows(all.world, name)); if (lacks.length) return findRow(all, step, lacks[0]);
  return step.words ? { line: step.line, place: step.place, key: step.key, words: step.words(all), ...(step.brief ? { brief: step.brief(all) } : {}), go: typeof step.go === "function" ? step.go(all) : step.go } : null;
};

// What his people round one star go short of, for that star's own card, and all the date bar warns of there (runsShort.js): "See what it takes" leads to it.
export const shortRound = (world, star, date) => shorts({ world, date, homes: bySize(world, date).filter(({ place }) => starAt(place) === star), warned: runsShort(world, date).filter(({ stars }) => stars.includes(star)).map(({ line }) => line) });

// The rows to show, the first the most pressing: no more than `most`, and always one step further out among them.
// (For one person alone: a ship to fly, a country's grip, the Net. A country that is played isn't sent to them.)
const ONE_PERSON = new Set(["own-ship", "backer", "designs", "vault"]);
export const nextUp = (world, player, date, most = DIALS.rows) => {
  let backers = null; const all = { world, player, date, holds: holdsOf(world, player), held: creditsHeld(world, player), homes: bySize(world, date), near: () => (backers ??= backersAmong(world, { date, player })) }, rows = [], had = new Set();
  for (const trouble of all.homes.length || Object.keys(ageOf(world).worlds).length ? TROUBLES : []) for (const { bad: _bad, ...row } of trouble(all)) if (rows.length < most - 1) rows.push(row);
  const land = isCountrys(world, player);
  for (const step of STEPS) { if (rows.length >= most) break; if (land && ONE_PERSON.has(step.key)) continue; if (step.key === "region" && !all.homes.some(({ place }) => starOf(place))) break; const row = stepRow(all, step); if (row && !had.has(row.go.pick || row.key)) { had.add(row.go.pick || row.key); rows.push(row); } }
  // (What he has is said once, in the first row that takes more.)
  return [haveSaid(all.holds), haveCredits(all.held)].reduce((left, has) => { const first = left.findIndex(({ words }) => words.includes(has)); return left.map((row, at) => (at > first && first >= 0 ? { ...row, words: row.words.replace(has, "") } : row)); }, rows);
};
