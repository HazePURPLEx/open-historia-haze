// Plays the space age in code from the first day of Fate: Rise to Power, with the game's own functions and no AI, and shows its money year by year. Not
// part of the game: a tool for whoever changes a price or an income up there (docs/integration/space-age/numbers.md).
//
// After the money it shows the four lines year by year: what he makes of what he needs, what is short at the worst place, and how much of what he builds is for it.
//
//   node scripts/space-age/play-money.mjs [--who=steady,all,little] [--years=30] [--finds] [--json=file] [--keep=folder] [--with=people,works,port,best,north] [--shake=5] [--works=no]
//
// --with is what the Earth gives him, to see what each is worth against the same game without it: `people` and `works`, the United Kingdom backs him with its
// people or its factories from the first day; `port`, a port there as soon as he has Freighters; `best` and `north`, his launch site near the equator or where
// it saves nothing. With any of them (`none` for none) he leads the United Kingdom, so that all of them begin alike.
// --shake begins him with so many in a hundred more or less: he buys a thing or just misses it, so one game against another says little, and ten of each do.
// --works=no: nobody builds any of the great works.
// --finds says when each level of the research came instead of the money. --keep writes the game down there every 25 years (<who>-<years>.json), for whoever measures a long one, and says how big it is and how long a year took.
//
// Three kinds of player. Each month (each quarter after six years, each year after 25) he does what somebody like him would, and then the days go by:
//   steady   £150m and good research, as in a game a year or so old; £5m a month from what he has on Earth. Puts about a third of what he has into space
//   all      the same, with £20m a month, every line of research going, and nearly all of it into space, for as long as a thing pays for itself in ten years
//   governors  as steady, but he puts a governor in every place and does only what nobody else can: the first bases, an Ark now and then, a door
//   little   £3m and £1m a month. Satellites, one station, one base on the Moon, a few ships
//   new      from the first day of the game: nothing, and £200,000 a month more each month till it is £5m. Every line on Earth busy too, never more than
//            standard funding. No ring
//   rich     £10bn and £1bn a month, the best laboratory there is, everything busy and all the money there is on it: as fast as it can go
// The first two have the Vault's ring from the start of 2019 and go there by the first ship that takes them. They send an Ark to a near star with Warp
// One and to Nova Prime with Warp Two, and with The Far Door they open doors: `doors` a month at most. When what they were after is found, every line of
// research goes on till all 65 are.
// What he has on Earth is a plain sum a month and pays no tax here, so that what is seen is what space does.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import JSZip from "jszip";
import { fileCharacterReply, fortuneOf, withMoneyIn } from "../../src/runtime/character.js";
import { addGameDays, diffGameDays } from "../../src/runtime/gameDates.js";
import { normalizeStartForm, startFormLines, startFormValues, withPlayerName } from "../../src/runtime/startForm.js";
import { normalizeSpace, satellitesOn } from "../../src/runtime/space/atWork.js";
import { knows, monthOn, needsFor, priceOf, settleSpace, sitesFor, wayOf, WAYS_UP, withAdded, withBase, withSatellites, withSite, withSpaceBusiness } from "../../src/runtime/space/program.js";
import { LINES as GOODS } from "../../src/runtime/space/age/lines.js";
import { EARTH_LINES, SPACE_LINES, techsOf, TREE } from "../../src/runtime/space/age/techs.js";
import { barsOf, stageOfWorld } from "../../src/runtime/space/age/green.js";
import { coloniesOf, stageOf, withCalling, withSettlers } from "../../src/runtime/space/age/colony.js";
import { fleetsOf, priceOfShip, SHIP_KEYS, tradePlaces, withOrder, withShips } from "../../src/runtime/space/age/fleets.js";
import { asksOf, programmesOn, PROGRAMME_STEPS } from "../../src/runtime/space/age/programmes.js";
import { settleTaxes } from "../../src/runtime/character.js";
import { bidsFor, chartPrice, relicsOf, relicPlaces, withChart, withRelicSold } from "../../src/runtime/space/age/relics.js";
import { canMake, fuelBuyers, wantFuel, withFuelSold, withMade } from "../../src/runtime/space/age/spareGoods.js";
import { crystalPrice, crystalsFor, hasOf, holesNear, seedsFor, withCrystals, withCrystalWorks, withSown } from "../../src/runtime/space/age/wares.js";
import { ageOf } from "../../src/runtime/space/age/record.js";
import { moreMonth, priceOfStation, withSale } from "../../src/runtime/space/age/sales.js";
import { coverAt, flowsAt, fromEarth, powerOf, starAt, storeAt } from "../../src/runtime/space/age/economy.js";
import { LINES } from "../../src/runtime/space/age/lines.js";
import { governorAt, postOf, sectorPost } from "../../src/runtime/space/age/governed.js";
import { withGovernor, withRule } from "../../src/runtime/space/age/governors.js";
import { doorPrice, galaxyOpen, galaxySum, GREAT_PLACES, PRIZES, REGION_COUNT, REGIONS, settledIn, withDoor } from "../../src/runtime/space/age/galaxy.js";
import { regionAt } from "../../src/runtime/space/age/galaxyShape.js";
import { withWork, worksFor, worksOf } from "../../src/runtime/space/age/works.js";
import { portOf } from "../../src/runtime/space/age/port.js";
import { priceOfPort, withPort } from "../../src/runtime/space/age/portBuilt.js";
import { withBacker } from "../../src/runtime/space/age/backers.js";
import { launchSaves } from "../../src/runtime/space/launchSite.js";
import { withAskAnswered } from "../../src/runtime/space/age/asks.js";
import { choicesOf, withChoice } from "../../src/runtime/space/age/choices.js";
import { withHim, withHimHome } from "../../src/runtime/space/age/him.js";
import { NOVA } from "../../src/runtime/space/age/novaWorld.js";
import { starsIn } from "../../src/runtime/space/age/farStars.js";
import { regionOfStar, starOf, STARS, worldsRound } from "../../src/runtime/space/age/stars.js";
import { vaultOf } from "../../src/runtime/space/age/vault.js";
import { costOf, foundBy, paceOfLine, techNamed, treeOf, withAllLines, withFunding, withGoal } from "../../src/runtime/space/age/tree.js";

const asked = (name, usual) => process.argv.find((one) => one.startsWith(`--${name}=`))?.split("=")[1] || usual;
const YEARS = Number(asked("years", 30)), KEEP = asked("keep", ""), WHO = asked("who", "steady,all,little").split(","), WITH = asked("with", "").split(",").filter(Boolean), UK = "United Kingdom", START = "2016-01-01", MONTH = 365 / 12;
export const ME = "Zed Smith", FIRST_DAY = START;
const SHAKE = Number(asked("shake", "0")), shaken = (value) => value * (1 + SHAKE / 100);

export const PLAYERS = {
  steady: { ring: "2019-01-01", doors: 1, stars: 5, has: 150e6, earns: 5e6, share: 0.35, back: 60, labs: true, goals: ["Reusable Rockets", "Life Support", "Orbital Dock", "Living off the Land", "Sun Power", "Domes", "Torch Engine", "Ark Ships", "First Green", "Asteroid Mines", "City Gardens", "Warp One", "Second Earths", "Star Gates", "The Far Door", "A Thousand Doors"] },
  all: { ring: "2019-01-01", doors: 3, stars: 1, has: 150e6, earns: 20e6, share: 0.85, back: 120, labs: true, all: true, goals: ["Reusable Rockets", "Orbital Dock", "Living off the Land", "Sun Power", "Torch Engine", "Domes", "Asteroid Mines", "Ark Ships", "First Green", "Antimatter Engine", "Warp One", "Thinking Star", "A Thousand Doors"] },
  governors: { ring: "2019-01-01", doors: 1, stars: 5, has: 150e6, earns: 5e6, share: 0.35, back: 60, labs: true, leaves: true, goals: ["Reusable Rockets", "Life Support", "Orbital Dock", "Living off the Land", "Domes", "Ark Ships", "Warp One", "The Far Door"] },
  new: { doors: 1, has: 0, earns: 5e6, grows: 2e5, share: 0.35, back: 60, earth: true, busy: 5e7, most: "standard", goals: ["Reusable Rockets", "Life Support", "Orbital Dock", "Living off the Land", "Orbital Works", "Sun Power", "Domes", "Fusion Engine", "Asteroid Mines", "Torch Engine", "Ark Ships", "First Green", "City Gardens", "Antimatter Engine"] },
  rich: { doors: 3, has: 1e10, earns: 1e9, share: 0.85, back: 120, labs: true, all: true, earth: true, goals: [] },
  little: { has: 3e6, earns: 1e6, share: 0.2, back: 36, small: true, goals: ["Reusable Rockets", "Life Support", "Orbital Dock", "Living off the Land"] },
};
// What counts as something new: not the month's news, a ship built, a sale or a load brought home.
const NEW = new Set(["found", "vault", "colony", "stage", "world", "star", "region", "great", "galaxy", "full", "country"]);
const NEAR = worldsRound("tau-ceti").find((one) => one.kind !== "gas")?.key || worldsRound("tau-ceti")[0].key;
const BUYERS = ["United Kingdom", "Germany", "Japan", "India", "France", "Italy", "Brazil", "Canada", "South Korea", "Spain", "Australia", "Mexico", "Indonesia", "Turkey", "Netherlands", "Saudi Arabia", "Poland", "Sweden", "Belgium", "Argentina", "Thailand", "Nigeria", "Egypt", "South Africa", "Pakistan", "Bangladesh", "Vietnam", "Philippines", "Malaysia", "Colombia", "Chile", "Norway", "Austria", "Denmark", "Ireland", "Israel", "Finland", "Portugal", "Greece", "United States"];

const zip = await JSZip.loadAsync(fs.readFileSync(new URL("../../scenarios/Fate-Rise-to-Power-1.2-Scenario.zip", import.meta.url))), first = JSON.parse(await zip.file("scenario.json").async("string")).data.world;
export const begun = (who) => {
  const form = withPlayerName(normalizeStartForm(first.startForm), ME), world = fileCharacterReply(structuredClone(first), startFormLines(form, { ...startFormValues(form), strength: "full" }).join("\n"), { date: START, player: ME }).world;
  if (who.labs) world.science = { ...world.science, labs: [...(world.science.labs || []), { name: "The Works", quality: 90, focus: "Engineering" }] };
  let ready = withMoneyIn(world, ME, { amount: Math.max(0, shaken(who.has) - fortuneOf(world, ME)), text: "What he begins with", date: START }).world;
  if (!WITH.length) return ready;
  const { byPolity } = ready.politicalActors, uk = byPolity[UK];
  ready = { ...ready, politicalActors: { ...ready.politicalActors, byPolity: { ...byPolity, [UK]: { ...uk, government: { ...uk.government, headOfGovernment: ME }, leader: { ...uk.leader, name: ME, office: "headOfGovernment" } } } } };
  for (const sends of ["people", "works"]) if (WITH.includes(sends)) { const done = withBacker(ready, ME, UK, sends, { date: START, round: 1 }); if (done.problem) throw new Error(done.problem); ready = done.world; }
  return ready;
};
// Where his rockets leave from, by what he plays with.
const siteFor = (world) => { const all = sitesFor(world, ME, UK), by = [...all].sort((a, b) => launchSaves(b) - launchSaves(a)); return WITH.includes("best") ? by[0] : WITH.includes("north") ? by.at(-1) : all[0]; };

// --- What he does --------------------------------------------------------------------------------------------------------------------------------------
export const holds = (world) => fortuneOf(world, ME) || 0, incomeOf = (world, date) => monthOn(world, date).reduce((sum, row) => sum + row.amount, 0);
const aged = (world, change) => ({ ...world, hisSpace: { ...world.hisSpace, age: { ...world.hisSpace.age, ...change(ageOf(world)) } } });
// Months until a thing pays for itself, by what one more of it would bring now.
const backIn = (world, more, price, date) => { const gain = incomeOf(more, date) - incomeOf(world, date); return gain > 0 ? price / gain : Infinity; };
// What he says to whatever waits for him: yes, share it, the first of two.
const answers = (world, when) => choicesOf(world).open.reduce((now, one) => { for (const answer of { sea: ["The First Sea"], runner: ["robots"], wish: ["yes", "no"], rich: ["share"], dig: [one.finds?.[0]], faction: ["give", "trade", "no"] }[one.kind] || []) { const done = withChoice(now, ME, one.id, answer, when); if (!done.problem) return done.world; } return now; }, world);
// The next star to settle: the nearest of the forty with nobody of his, and from Warp Two on one in the nearest region he isn't in yet.
const nextHome = (world, date) => {
  const had = new Set([...coloniesOf(world, date).map((one) => starOf(one.place)), ...fleetsOf(world).map((one) => starOf(one.order?.to || ""))]), best = (key) => { const all = worldsRound(key); return (all.find((one) => one.kind === "green") || all.find((one) => one.kind === "sea") || all.find((one) => one.kind !== "gas") || all[0])?.key; };
  if (knows(world, "Warp Two", date)) for (const { n } of [...REGIONS].sort((a, b) => a.fromSun - b.fromSun).slice(0, 60)) if (!ageOf(world).regions[n] && !settledIn(world, n, date)) return best(starsIn(n).find((one) => one.green && !had.has(one.key))?.key || starsIn(n)[0].key);
  const near = [...STARS].sort((a, b) => a.ly - b.ly).find(({ key }) => key !== "sun" && !had.has(key) && best(key)); return near ? best(near.key) : "";
};
// His income tax on what he earned, as every skip in the game takes it. (--tax=no: without, as every table before 28 December 2026 was made.)
export const taxed = (world, date) => (asked("tax", "yes") === "no" ? world : settleTaxes(world, ME, { date }).world);
// The rare goods: seeds and crystals as soon as they are of use, relics to whoever bids the most, a chart and works where they are small change, fuel to whoever wants it.
const usesGoods = (start, date, when) => {
  let world = start; const does = (made) => { if (made.problem) return false; world = made.world; return true; };
  for (const place of new Set(coloniesOf(world, date).map((one) => one.place))) { const many = Math.min(Math.floor(hasOf(world, "seeds")), seedsFor(world, place, date)); if (many > 0) does(withSown(world, place, many, when)); }
  const use = Math.min(Math.floor(hasOf(world, "crystals")), crystalsFor(world, ME, date)); if (use > 0) does(withCrystals(world, ME, use, when));
  for (const { id } of relicsOf(world)) { const [bid] = bidsFor(world, id, date); if (bid) does(withRelicSold(world, ME, id, bid.key, when)); }
  for (const { hole, on } of holesNear(world)) if (!on && crystalPrice(world) < holds(world) / 10) does(withCrystalWorks(world, ME, hole.key, when));
  if (coloniesOf(world, date).some((one) => starOf(one.place)) && relicPlaces(world, date).every(({ his }) => his) && chartPrice(world) < holds(world) / 20) does(withChart(world, ME, when));
  if (canMake(world, "fuel", date) >= 24) { does(withMade(world, "fuel", 12, when)); if (fuelBuyers(world, date).length < 5) { const [country] = wantFuel(world, date); if (country) does(withFuelSold(world, country, when)); } }
  return world;
};
export const act = (start, who, date) => {
  const when = { date, round: 1 }; let world = start;
  const does = (made) => { if (made.problem) return false; world = made.world; return true; };
  // What he lets himself spend: his share of what is over after three months of what space costs him.
  let left = Math.max(0, (holds(world) + 3 * Math.min(0, incomeOf(world, date) + who.earns)) * who.share);
  const buys = (price, how, most = 0.5) => { if (!(price <= left * most)) return false; const had = holds(world); if (!does(how())) return false; left -= had - holds(world); return true; };

  world = answers(world, when);
  if (!who.small && asked("goods", "yes") !== "no") world = usesGoods(world, date, when);
  for (const one of asksOf(world)) does(withAskAnswered(world, ME, one.id, "sell", when));
  // The tree: the next thing he is after, and as much for it as he can well pay.
  if (treeOf(world).goal === "") { const goal = who.goals.find((name) => !knows(world, name)); if (goal) does(withGoal(world, goal, when)); else if (!who.small && !treeOf(world).all) does(withAllLines(world, true, when)); }
  // (Every line at once for whoever wants all of it, and for anybody once that takes no more than a third of what comes in.)
  if (!who.small && !treeOf(world).all && Number(date.slice(0, 4)) > 2016) { const all = withAllLines(world, true, when), asks = all.problem ? Infinity : treeOf(all.world).going.filter((one) => !one.rests).reduce((sum, one) => sum + costOf(all.world, one.name, "standard"), 0); if (who.all || asks < (incomeOf(world, date) + who.earns) / 3) does(all); }
  if (who.busy && !treeOf(world).all && holds(world) > who.busy) does(withAllLines(world, true, when));
  if (who.earth && !treeOf(world).earth) does(withAllLines(world, true, when, "earth"));
  const on = treeOf(world).going.filter((one) => !one.rests), costs = (funding) => on.reduce((sum, one) => sum + costOf(world, one.name, funding), 0), rest = incomeOf(world, date) + costs(treeOf(world).funding) + who.earns;
  const funding = ["crash", "standard", "low"].slice(who.most ? 1 : 0).find((one) => costs(one) <= Math.max(0, rest) * (who.all ? 0.8 : 0.5) + (holds(world) / 24) * who.share) || "paused";
  if (on.length && funding !== treeOf(world).funding) does(withFunding(world, funding));

  // Satellites and other people's launches. (Whoever leaves it to governors does only what nobody else can: a place to leave from, the first bases, an Ark, a door.)
  if (!normalizeSpace(world.hisSpace).site || (wayOf(world, date) !== "ride" && !normalizeSpace(world.hisSpace).site.own)) does(withSite(world, ME, siteFor(world), when));
  if (WITH.includes("port") && !portOf(world) && fleetsOf(world).some((one) => one.order?.do === "trade")) buys(priceOfPort(world), () => withPort(world, ME, { name: "London", lng: -0.12, lat: 51.5, country: UK }, when), 1);
  if (!who.leaves) for (let turn = 0; turn < 6; turn += 1) {
    const { internet, weather } = satellitesOn(world, date), many = Math.min(WAYS_UP[wayOf(world, date)].most, 40), price = priceOf.satellites(world, many, date), gains = [["internet", 3.2e6 * 5.5 * 300 * many / (internet + 300) ** 2], ["weather", weather < 12 ? 15e3 * many : 0]].sort((a, b) => b[1] - a[1])[0];
    if (price / gains[1] > who.back || !buys(price, () => withSatellites(world, ME, { job: gains[0], many }, when))) break;
  }
  if (!normalizeSpace(world.hisSpace).business && wayOf(world, date) === "reuse") buys(priceOf.business(), () => withSpaceBusiness(world, ME, true, when));

  // Somewhere to live: the Moon, then Mars, then wherever he can. Then what each base needs, until it is a colony.
  const { bases } = normalizeSpace(world.hisSpace), places = who.small ? ["moon"] : who.all ? ["moon", "mars", "ceres", "mercury", "jupiter", "saturn"] : ["moon", "mars", "ceres"];
  for (const place of places) if (!bases.some((one) => one.place === place) && !needsFor(world, place, { people: true, stay: true }).length) { buys(priceOf.base(world, place, 6, date), () => withBase(world, ME, { place }, when)); break; }
  for (const base of normalizeSpace(world.hisSpace).bases.filter((one) => !one.colony && one.since <= date)) {
    const has = (what) => base.adds.some((one) => one.what === what), next = ["farm", "water", "homes", "works", "visitors", "lab"].find((what) => !has(what));
    if (next) buys(priceOf.part(world, base.place, next, date), () => withAdded(world, ME, { base: base.id, what: next }, when), 0.3); else buys(priceOf.people(world, base.place, 20, date), () => withAdded(world, ME, { base: base.id, what: "people", many: 20 }, when), 0.2);
  }
  for (const one of coloniesOf(world, date)) {
    if (!governorAt(world, one.place)) { does(withGovernor(world, one.place, "robots", when)); does(withRule(world, one.place, { mode: "auto" }, when)); }
    if (stageOf(one.people).rings > 1 && !one.calling) does(withCalling(world, one.id, "factory", when));
    if (!who.leaves && one.people < 1000 && !one.coming.length) buys(priceOf.people(world, one.place, 100, date), () => withSettlers(world, ME, { colony: one.id, many: 100 }, when), 0.2);
  }

  // The Vault, by himself: there with the ring, and home again.
  if (who.ring && date >= who.ring && vaultOf(world) && !vaultOf(world).opened && !ageOf(world).him) {
    if (!(world.character.possessions || []).some((one) => one.name === "Vault Ring")) world = { ...world, character: { ...world.character, possessions: [...(world.character.possessions || []), { id: "vault-ring", name: "Vault Ring", category: "Artifacts", value: 0, quantity: 1, slot: "fingers" }] } };
    does(withHim(world, { to: "moon", stay: "open" }, when));
  } else if (who.ring && vaultOf(world)?.opened && ageOf(world).him?.there) does(withHimHome(world, when));
  // The stars: an Ark of its own for each, to stay where it goes.
  if (!who.small && knows(world, "Warp One", date)) for (const [to, needs] of [[NEAR, "Warp One"], [NOVA, "Warp Two"], ...(Number(date.slice(0, 4)) % (new Set(coloniesOf(world, date).map((one) => starOf(one.place)).filter(Boolean)).size < 12 ? Math.min(2, who.stars) : who.stars) === 0 && coloniesOf(world, date).some((one) => one.place === NEAR) ? [[nextHome(world, date), "Warp One"]] : [])]) {
    if (!to) continue;
    if (!knows(world, needs, date) || coloniesOf(world, date).some((one) => one.place === to) || fleetsOf(world).some((one) => one.order?.to === to)) continue;
    const idle = fleetsOf(world).find((one) => one.ships.ark && !one.order && one.at === "earth");
    if (idle) does(withOrder(world, ME, idle.id, { do: "carry", from: "earth", to }, when)); else if (!ageOf(world).yards.length) buys(priceOfShip(world, "ark", date), () => withShips(world, ME, { what: "ark", fleet: "", many: 1 }, when), 1);
  }
  // The galaxy: filled from a colony of his that stands there, for half the price.
  if (!who.small) for (const n of new Set(coloniesOf(world, date).map((one) => (starOf(one.place) ? regionOfStar(starOf(one.place)) : 0)))) if (n && !ageOf(world).regions[n]) buys(doorPrice(world, n, date), () => withDoor(world, ME, n, when), 1);
  // A door to each great place first, then to whatever is nearest.
  if (!who.small && knows(world, "The Far Door", date) && galaxyOpen(world)) for (let turn = 0; turn < who.doors; turn += 1) {
    const has = ageOf(world).regions, great = GREAT_PLACES.filter(({ key }) => PRIZES[key]).map(({ x, y }) => regionAt(x, y).n).find((n) => !has[n]), next = great || REGIONS.filter(({ n }) => !has[n]).sort((a, b) => a.fromSun - b.fromSun)[0]?.n;
    if (!next || !buys(doorPrice(world, next, date), () => withDoor(world, ME, next, when), 1)) break;
  }
  if (!who.small) for (const n of Object.keys(ageOf(world).regions)) if (!postOf(world, sectorPost(n)).run) does(withGovernor(world, sectorPost(n), "robots", when));
  // The great works: one at a time, with a year of it in hand (whoever spends nearly all he has, three, with half a year); or whoever governs is told to.
  if (!who.small && asked("works", "yes") !== "no") {
    const posts = [...Object.keys(ageOf(world).regions).map(sectorPost), ...new Set(coloniesOf(world, date).map((one) => `s:${starOf(one.place) || "sun"}`))];
    if (who.leaves) { for (const post of posts) { if (!postOf(world, post).run) does(withGovernor(world, post, "robots", when)); if (postOf(world, post).run && !postOf(world, post).works) does(withRule(world, post, { works: true }, when)); } }
    else for (const post of posts) for (const one of worksFor(world, post.startsWith("s:") ? post.slice(2) : post, date)) if (worksOf(world, date).filter(({ status }) => status === "building").length < (who.all ? 3 : 1) && holds(world) >= one.month * (who.all ? 6 : 12)) does(withWork(world, one.key, post.startsWith("s:") ? post.slice(2) : post, when));
  }
  // Ships: Freighters for as long as one more pays, then what carries people and makes a world green.
  if (knows(world, "Orbital Dock", date) && !ageOf(world).yards.length) {
    const wants = who.small ? [] : who.leaves ? [["builder", 4]] : [["ark", who.all ? 6 : 2], ["builder", who.all ? 12 : 4]];
    for (const [what, most] of wants) { const has = fleetsOf(world).reduce((sum, one) => sum + (one.ships[what] || 0), 0); if (has < most && !ageOf(world).yards.length) buys(priceOfShip(world, what, date), () => withShips(world, ME, { what, fleet: fleetsOf(world).find((one) => one.ships[what] && !starOf(one.order?.to || ""))?.id || "" }, when), 0.4); }
    const ends = tradePlaces(world, date).filter((place) => place !== "earth"), trade = fleetsOf(world).find((one) => one.order?.do === "trade"), price = priceOfShip(world, "freighter", date);
    if (!who.leaves && ends.length && !ageOf(world).yards.length) {
      const many = Math.max(1, Math.floor((left * 0.4) / price)), more = trade && Math.min(many, 60), pays = !trade || !trade.round || backIn(world, aged(world, (age) => ({ fleets: age.fleets.map((one) => (one.id === trade.id ? { ...one, ships: { ...one.ships, freighter: one.ships.freighter + more } } : one)) })), price * more, date) <= who.back;
      if (pays && !(who.small && trade?.ships.freighter >= 6)) buys(price * (more || 1), () => withShips(world, ME, { what: "freighter", many: more || 1, fleet: trade?.id || "" }, when), 1);
    }
  }
  // (Each kind has a fleet of its own; the traders go to whatever is worth the most by now.)
  const far = ["ceres", "saturn", "jupiter", "mercury", "mars", "moon"], best = far.map((place) => tradePlaces(world, date).find((key) => key === place || coloniesOf(world, date).some((one) => one.id === key && one.place === place))).filter(Boolean);
  for (const fleet of fleetsOf(world)) {
    const mars = coloniesOf(world, date).find((one) => one.place === "mars");
    if (fleet.ships.freighter && !fleet.order) { const tried = best.map((to) => withOrder(world, ME, fleet.id, { do: "trade", from: "earth", to }, when)).filter((one) => !one.problem), worth = (one) => incomeOf(one.world, date), top = tried.reduce((most, one) => (!most || worth(one) > worth(most) ? one : most), null); if (top) does(top); }
    if (fleet.ships.freighter && fleet.order && date.slice(5, 7) === "01" && fleet.trips) { const now = incomeOf(world, date), top = best.map((to) => withOrder(world, ME, fleet.id, { do: "trade", from: "earth", to }, when)).filter((one) => !one.problem).reduce((most, one) => (incomeOf(one.world, date) > (most ? incomeOf(most.world, date) : now * 1.05) ? one : most), null); if (top) does(top); }
    if (fleet.ships.ark && mars && !fleet.order && coloniesOf(world, date).some((one) => starOf(one.place))) does(withOrder(world, ME, fleet.id, { do: "carry", from: "earth", to: mars.id }, when));
    if (fleet.ships.builder && !fleet.order && mars) does(withOrder(world, ME, fleet.id, { do: "green", to: "mars" }, when));
  }
  // Power from the Sun, a station at a time, wherever one more pays the soonest.
  if (knows(world, "Sun Power", date) && !who.small && !who.leaves) for (let turn = 0; turn < (who.all ? 20 : 4); turn += 1) {
    const sells = ageOf(world).sells.filter((one) => one.what === "power"), has = (country) => sells.filter((one) => one.country === country).reduce((sum, one) => sum + one.many, 0), to = BUYERS.reduce((least, one) => (has(one) < has(least) ? one : least)), price = priceOfStation(world, date);
    const pays = price / moreMonth(world, to) <= who.back;
    if (!pays || !buys(price, () => withSale(world, ME, { country: to, what: "power" }, when))) break;
  }
  if (knows(world, "Asteroid Mines", date) && !ageOf(world).sells.some((one) => one.what === "metal")) does(withSale(world, ME, { country: BUYERS[0], what: "metal" }, when));
  return world;
};

// --- The four lines ------------------------------------------------------------------------------------------------------------------------------------
// What each was worth to him in a year: how much of what he needs he makes, how many years of what is lacking lie in store (or all, where nothing is), how much of the need nobody
// met at the worst star, what the Earth sent, and how many of the districts begun that year were for it.
const mainOf = (line) => Object.keys(line.from)[0];
const linesOn = (world, at, since) => {
  const homes = coloniesOf(world, at), stars = [...new Set(homes.map((one) => starAt(one.place)))], begun = homes.flatMap(({ plots }) => plots).filter((plot) => plot.since >= since), flows = stars.map((star) => ({ star, all: flowsAt(world, star, at), store: storeAt(world, star, at) }));
  return Object.fromEntries(LINES.map((line) => {
    const sum = (what) => flows.reduce((many, { all }) => many + all[line.key][what], 0), made = sum("made"), need = sum("need");
    const short = line.stays ? 1 - Math.min(1, ...homes.map((one) => powerOf(world, one, at))) : 1 - Math.min(1, ...stars.map((star) => coverAt(world, star, line.key, at)));
    const lasts = line.stays ? null : Math.min(...flows.map(({ all, store }) => { const lack = all[line.key].need - all[line.key].made; return lack > 0 ? store[line.key] / lack / 12 : Infinity; }));
    return [line.key, { made: need ? made / need : 0, short, lasts: Number.isFinite(lasts) ? lasts : null, bought: line.stays ? 0 : fromEarth(world, at)[line.key] || 0, begun: begun.filter(({ what }) => what === mainOf(line)).length }];
  }).concat([["all", begun.length]]));
};
export const linesTable = (rows) => { const part = (value) => `${Math.round(value * 100)}%`; return [`| Year | ${LINES.map(({ name }) => `${name}: made, short, begun`).join(" | ")} | Begun in all |`, `|${" --- |".repeat(LINES.length + 2)}`, ...rows.filter((row) => row.colonies).map((row) => `| ${row.year} | ${LINES.map(({ key }) => { const one = row.lines[key]; return `${part(one.made)}, ${one.short > 0.005 ? part(one.short) : "-"}${one.bought ? " (Earth sends)" : ""}, ${one.begun || "-"}`; }).join(" | ")} | ${row.lines.all} |`)].join("\n"); };

// --- What came of it ----------------------------------------------------------------------------------------------------------------------------------
const sourceOf = (row) => (row.key === "tree" ? "research" : ["internet", "weather", "business"].includes(row.key) ? "satellites" : row.fleet ? "ships" : row.colony ? "colonies" : row.base ? "bases" : row.key === "galaxy" ? "galaxy" : row.sale ? "power" : "countries");
export const play = (one, years = YEARS, start = START) => {
  let world = begun(one), at = start, who = one, months = 0; const rows = [], happened = [], firsts = {}, first = (key, on) => { if (on && !firsts[key]) firsts[key] = on; };
  for (let year = 0; year < years; year += 1) {
    const money = {}, opened = at, had = holds(world), steps = year < 6 ? 12 : year < 25 ? 4 : 1; let took = 0; const began = Date.now();
    for (let n = 0; n < steps; n += 1) {
      const next = n === steps - 1 ? `${Number(at.slice(0, 4)) + (at.slice(5, 7) === "01" && n ? 0 : 1)}-01-01` : addGameDays(at, Math.round(365 / steps));
      if (one.grows) who = { ...one, earns: Math.min(one.earns, one.grows * (months + 1)) }; months += 12 / steps;
      const before = holds(world); world = act(world, who, at); took += before - holds(world);
      const done = settleSpace(world, ME, at, next); happened.push(...done.ofAge.filter((one) => NEW.has(one.what))); world = withMoneyIn(done.world, ME, { amount: shaken(who.earns) * (12 / steps), text: "From what he has on Earth", date: next, taxable: true }).world; world = taxed(world, next); at = next;
      const homes = coloniesOf(world, at).filter((one) => starOf(one.place)), sum = galaxySum(world);
      first("The Vault opened", vaultOf(world)?.opened); first("Warp One", treeOf(world).found.find((one) => one.name === "Warp One")?.on); first("Colony round another star", homes.map((one) => one.since).sort()[0]); first("City on Nova Prime", homes.find((one) => one.place === NOVA)?.since);
      first("First region", Object.values(ageOf(world).regions).map((one) => one.begun).sort()[0]); first("The Far Door", treeOf(world).found.find((one) => one.name === "The Far Door")?.on); if (foundBy(world, at).size === TREE.length) first("Every technology", at); if (sum.begun === REGION_COUNT) first("Every region begun", at); if (sum.full === REGION_COUNT) first("All of it full", at);
      for (const row of monthOn(world, at)) { const key = `${sourceOf(row)} ${row.amount > 0 ? "in" : "out"}`; money[key] = (money[key] || 0) + row.amount * (12 / steps); }
    }
    const colonies = coloniesOf(world, at), ships = Object.fromEntries(SHIP_KEYS.map((key) => [key, fleetsOf(world).reduce((sum, one) => sum + (one.ships[key] || 0), 0)]).filter(([, many]) => many)), done = programmesOn(world, at);
    if (KEEP && (year + 1) % 25 === 0) { const kb = (one) => Math.round(JSON.stringify(one).length / 1024); fs.writeFileSync(`${KEEP}/${Object.keys(PLAYERS).find((key) => PLAYERS[key] === one)}-${year + 1}.json`, JSON.stringify(world)); console.error(`${at}: ${foundBy(world, at).size} found, ${galaxySum(world).begun} regions, ${galaxySum(world).full} full, space ${kb(world.hisSpace)} KB of ${kb(world)}, the year in ${Date.now() - began} ms`); }
    const space = Object.values(money).reduce((sum, one) => sum + one, 0);
    rows.push({ year: Number(at.slice(0, 4)) - 1, lines: linesOn(world, at, opened), found: foundBy(world, at).size, engine: ["Warp One", "Torch Engine", "Fusion Engine", "Nuclear Engine"].find((name) => knows(world, name, at)) || "", funding: treeOf(world).funding, pace: paceOfLine(world, ME, "Engines", at), sats: satellitesOn(world, at).internet, ships, bases: normalizeSpace(world.hisSpace).bases.length, colonies: colonies.length, people: colonies.reduce((sum, one) => sum + one.people, 0), green: colonies.length ? stageOfWorld(barsOf(world, "mars", at)).name : "", mars: barsOf(world, "mars", at).map(Math.round), regions: [galaxySum(world).begun, galaxySum(world).full], stations: ageOf(world).sells.filter((one) => one.what === "power").reduce((sum, one) => sum + one.many, 0), money, space, spent: took, has: holds(world), grew: holds(world) - had, others: PROGRAMME_STEPS.map((_, step) => done.filter((one) => one.step === step).length) });
  }
  return { rows, world, at, firsts, happened };
};
export const pounds = (value) => { const size = Math.abs(value), [by, unit] = size >= 1e15 ? [1e15, "qn"] : size >= 1e12 ? [1e12, "tn"] : size >= 1e9 ? [1e9, "bn"] : [1e6, "m"], shown = size / by; return `${value < 0 ? "-" : ""}${shown >= 100 ? Math.round(shown) : shown >= 10 ? shown.toFixed(0) : shown.toFixed(1)}${unit}`; };
export const people = (value) => (value >= 1e9 ? `${(value / 1e9).toFixed(1)}bn` : value >= 1e6 ? `${(value / 1e6).toFixed(1)}m` : value >= 1e4 ? `${Math.round(value / 1e3)}k` : String(value));
const SOURCES = ["satellites", "bases", "ships", "colonies", "power", "galaxy", "countries", "research"];
export const table = (rows) => [`| Year | Found | Engine | Ships | Colonies, people | Mars | Regions, full | Power stations | ${SOURCES.map((one) => one[0].toUpperCase() + one.slice(1)).join(" | ")} | Space in all | Spent on building | Fortune |`, `|${" --- |".repeat(11 + SOURCES.length)}`,
  ...rows.map((row) => `| ${row.year} | ${row.found} | ${row.engine.replace(" Engine", "") || "Rockets"} | ${Object.entries(row.ships).map(([key, many]) => `${many} ${key[0].toUpperCase()}`).join(" ") || "-"} | ${row.colonies ? `${row.colonies}, ${people(row.people)}` : row.bases ? `${row.bases} base${row.bases > 1 ? "s" : ""}` : "-"} | ${row.green || "-"} | ${row.regions[0] ? row.regions.join(", ") : "-"} | ${row.stations || "-"} | ${SOURCES.map((one) => { const net = (row.money[`${one} in`] || 0) + (row.money[`${one} out`] || 0); return net ? pounds(net) : "-"; }).join(" | ")} | ${pounds(row.space)} | ${pounds(row.spent)} | ${pounds(row.has)} |`)].join("\n");
// The longest he waits with nothing new.
export const waits = (happened, from, to) => { const days = [from, ...new Set(happened.map((one) => one.on)), to].sort(); return days.slice(1).map((day, n) => ({ from: days[n], days: diffGameDays(days[n], day) })).sort((a, b) => b.days - a.days).slice(0, 4); };
// When each was found, by its level: on Earth, in space, and what opens each stage of the four lines; and the longest without one.
const YEAR = (on) => (on ? on.slice(0, 7) : "-"), foundTable = (happened) => {
  const on = Object.fromEntries(happened.filter((one) => one.what === "found").map((one) => [one.id, one.on])), days = Object.values(on).sort();
  const levels = (lines) => { const has = lines.flatMap((line) => techsOf(line)), top = Math.max(...has.map((one) => one.level)); return Array.from({ length: top }, (_, n) => { const at = has.filter((one) => one.level === n + 1), got = at.map((one) => on[one.name]).filter(Boolean).sort(); return `| ${n + 1} | ${got.length} of ${at.length} | ${YEAR(got[0])} | ${got.length === at.length ? YEAR(got.at(-1)) : "-"} |`; }); };
  const head = ["| Level | Found | The first | The last |", "|---|---|---|---|"];
  return [`${days.length} finds, ${happened.filter((one) => one.what === "found" && techNamed(one.id) && !techNamed(one.id).step).length} of ${TREE.length} with a name`, "", "On Earth", "", ...head, ...levels(EARTH_LINES), "", "In space", "", ...head, ...levels(SPACE_LINES), "", "The four lines", "", "| Line | Second | Third | Fourth |", "|---|---|---|---|", ...GOODS.map((line) => `| ${line.name} | ${line.opens.slice(1).map((find) => `${find}: ${YEAR(on[find])}`).join(" | ")} |`), "",
    "Finds a year: " + Array.from({ length: YEARS }, (_, n) => days.filter((day) => day.startsWith(String(2016 + n))).length).join(", "), "Longest without a find: " + waits(happened.filter((one) => one.what === "found"), START, `${2016 + YEARS}-01-01`).map((one) => `${one.days} days from ${one.from}`).join("; ")].join("\n");
};
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = {};
  for (const name of WHO) {
    const from = Date.now(), { rows, firsts, happened, at } = play(PLAYERS[name]); all[name] = { rows, firsts, waits: waits(happened, START, at), happened };
    if (process.argv.includes("--finds")) { console.log(`\n### ${name}\n\n${foundTable(happened)}`); continue; }
    console.log(`\n### ${name} (${((Date.now() - from) / 1000).toFixed(0)} s to play)\n\n${table(rows)}\n\n${linesTable(rows)}\n\n${Object.entries(firsts).sort((a, b) => (a[1] < b[1] ? -1 : 1)).map(([what, on]) => `${what}: ${on}`).join("; ")}\n\nThe longest with nothing new: ${all[name].waits.map((one) => `${one.days} days from ${one.from}`).join("; ")}\n\nOthers by step at the end: ${PROGRAMME_STEPS.map((step, n) => `${step}: ${rows.at(-1).others[n]}`).join("; ")}`);
  }
  if (asked("json", "")) fs.writeFileSync(asked("json", ""), JSON.stringify(all, null, 1));
}
