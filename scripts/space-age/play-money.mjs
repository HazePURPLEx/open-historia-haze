// Plays the space age in code from the first day of Fate: Rise to Power, with the game's own functions and no AI, and shows its money year by year. Not
// part of the game: a tool for whoever changes a price or an income up there (docs/integration/space-age/numbers.md).
//
//   node scripts/space-age/play-money.mjs [--who=steady,all,little] [--years=30] [--json=file]
//
// Three kinds of player. Each month (each quarter after ten years) he does what somebody like him would, and then the days go by:
//   steady   £150m and good research, as in a game a year or so old; £5m a month from what he has on Earth. Puts about a third of what he has into space
//   all      the same, with £20m a month, every line of research going, and nearly all of it into space, for as long as a thing pays for itself in ten years
//   little   £3m and £1m a month. Satellites, one station, one base on the Moon, a few ships
// What he has on Earth is a plain sum a month and pays no tax here, so that what is seen is what space does.
import fs from "node:fs";
import JSZip from "jszip";
import { fileCharacterReply, fortuneOf, withMoneyIn } from "../../src/runtime/character.js";
import { addGameDays } from "../../src/runtime/gameDates.js";
import { normalizeStartForm, startFormLines, startFormValues, withPlayerName } from "../../src/runtime/startForm.js";
import { normalizeSpace, satellitesOn } from "../../src/runtime/space/atWork.js";
import { knows, monthOn, needsFor, priceOf, settleSpace, sitesFor, wayOf, WAYS_UP, withAdded, withBase, withSatellites, withSite, withSpaceBusiness } from "../../src/runtime/space/program.js";
import { barsOf, stageOfWorld } from "../../src/runtime/space/age/green.js";
import { coloniesOf, stageOf, withCalling, withOwnHand, withRunner, withSettlers } from "../../src/runtime/space/age/colony.js";
import { fleetsOf, priceOfShip, SHIP_KEYS, tradePlaces, withOrder, withShips } from "../../src/runtime/space/age/fleets.js";
import { programmesOn, PROGRAMME_STEPS } from "../../src/runtime/space/age/programmes.js";
import { ageOf } from "../../src/runtime/space/age/record.js";
import { moreMonth, priceOfStation, withSale } from "../../src/runtime/space/age/sales.js";
import { costOf, foundBy, paceOfLine, techNamed, treeOf, withAllLines, withFunding, withGoal } from "../../src/runtime/space/age/tree.js";

const asked = (name, usual) => process.argv.find((one) => one.startsWith(`--${name}=`))?.split("=")[1] || usual;
const YEARS = Number(asked("years", 30)), WHO = asked("who", "steady,all,little").split(","), START = "2016-01-01", ME = "Zed Smith", MONTH = 365 / 12;

const PLAYERS = {
  steady: { has: 150e6, earns: 5e6, share: 0.35, back: 60, labs: true, goals: ["Reusable Rockets", "Life Support", "Orbital Dock", "Living off the Land", "Sun Power", "Domes", "Torch Engine", "Ark Ships", "First Green", "Asteroid Mines", "City Gardens", "Warp One", "Second Earths", "Star Gates", "The Far Door", "A Thousand Doors"] },
  all: { has: 150e6, earns: 20e6, share: 0.85, back: 120, labs: true, all: true, goals: ["Reusable Rockets", "Orbital Dock", "Living off the Land", "Sun Power", "Torch Engine", "Domes", "Asteroid Mines", "Ark Ships", "First Green", "Antimatter Engine", "Warp One", "Thinking Star", "A Thousand Doors"] },
  little: { has: 3e6, earns: 1e6, share: 0.2, back: 36, small: true, goals: ["Reusable Rockets", "Life Support", "Orbital Dock", "Living off the Land"] },
};
const BUYERS = ["United Kingdom", "Germany", "Japan", "India", "France", "Italy", "Brazil", "Canada", "South Korea", "Spain", "Australia", "Mexico", "Indonesia", "Turkey", "Netherlands", "Saudi Arabia", "Poland", "Sweden", "Belgium", "Argentina", "Thailand", "Nigeria", "Egypt", "South Africa", "Pakistan", "Bangladesh", "Vietnam", "Philippines", "Malaysia", "Colombia", "Chile", "Norway", "Austria", "Denmark", "Ireland", "Israel", "Finland", "Portugal", "Greece", "United States"];

const zip = await JSZip.loadAsync(fs.readFileSync(new URL("../../scenarios/Fate-Rise-to-Power-1.2-Scenario.zip", import.meta.url))), first = JSON.parse(await zip.file("scenario.json").async("string")).data.world;
const begun = (who) => {
  const form = withPlayerName(normalizeStartForm(first.startForm), ME), world = fileCharacterReply(structuredClone(first), startFormLines(form, { ...startFormValues(form), strength: "full" }).join("\n"), { date: START, player: ME }).world;
  if (who.labs) world.science = { ...world.science, labs: [...(world.science.labs || []), { name: "The Works", quality: 90, focus: "Engineering" }] };
  return withMoneyIn(world, ME, { amount: Math.max(0, who.has - fortuneOf(world, ME)), text: "What he begins with", date: START }).world;
};

// --- What he does --------------------------------------------------------------------------------------------------------------------------------------
const holds = (world) => fortuneOf(world, ME) || 0, incomeOf = (world, date) => monthOn(world, date).reduce((sum, row) => sum + row.amount, 0);
const aged = (world, change) => ({ ...world, hisSpace: { ...world.hisSpace, age: { ...world.hisSpace.age, ...change(ageOf(world)) } } });
// Months until a thing pays for itself, by what one more of it would bring now.
const backIn = (world, more, price, date) => { const gain = incomeOf(more, date) - incomeOf(world, date); return gain > 0 ? price / gain : Infinity; };
const act = (start, who, date) => {
  const when = { date, round: 1 }; let world = start;
  const does = (made) => { if (made.problem) return false; world = made.world; return true; };
  // What he lets himself spend: his share of what is over after three months of what space costs him.
  let left = Math.max(0, (holds(world) + 3 * Math.min(0, incomeOf(world, date) + who.earns)) * who.share);
  const buys = (price, how, most = 0.5) => { if (!(price <= left * most)) return false; const had = holds(world); if (!does(how())) return false; left -= had - holds(world); return true; };

  // The tree: the next thing he is after, and as much for it as he can well pay.
  if (treeOf(world).goal === "") { const goal = who.goals.find((name) => !knows(world, name)); if (goal) does(withGoal(world, goal, when)); }
  if (who.all && !treeOf(world).all) does(withAllLines(world, true, when));
  const on = treeOf(world).going.filter((one) => !one.rests), costs = (funding) => on.reduce((sum, one) => sum + costOf(world, one.name, funding), 0), rest = incomeOf(world, date) + costs(treeOf(world).funding) + who.earns;
  const funding = ["crash", "standard", "low"].find((one) => costs(one) <= Math.max(0, rest) * (who.all ? 0.8 : 0.5) + (holds(world) / 24) * who.share) || "paused";
  if (on.length && funding !== treeOf(world).funding) does(withFunding(world, funding));

  // Satellites and other people's launches.
  if (!normalizeSpace(world.hisSpace).site || (wayOf(world, date) !== "ride" && !normalizeSpace(world.hisSpace).site.own)) does(withSite(world, ME, sitesFor(world, ME, "United Kingdom")[0], when));
  for (let turn = 0; turn < 6; turn += 1) {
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
    if (!one.run) { does(withRunner(world, one.id, "robots", when)); does(withOwnHand(world, one.id, false, when)); }
    if (stageOf(one.people).rings > 1 && !one.calling) does(withCalling(world, one.id, "factory", when));
    if (one.people < 1000 && !one.coming.length) buys(priceOf.people(world, one.place, 100, date), () => withSettlers(world, ME, { colony: one.id, many: 100 }, when), 0.2);
  }

  // Ships: Freighters for as long as one more pays, then what carries people and makes a world green.
  if (knows(world, "Orbital Dock", date) && !ageOf(world).yards.length) {
    const wants = who.small ? [] : [["ark", who.all ? 6 : 2], ["builder", who.all ? 12 : 4]];
    for (const [what, most] of wants) { const has = fleetsOf(world).reduce((sum, one) => sum + (one.ships[what] || 0), 0); if (has < most && !ageOf(world).yards.length) buys(priceOfShip(world, what, date), () => withShips(world, ME, { what, fleet: fleetsOf(world).find((one) => one.ships[what])?.id || "" }, when), 0.4); }
    const ends = tradePlaces(world, date).filter((place) => place !== "earth"), trade = fleetsOf(world).find((one) => one.order?.do === "trade"), price = priceOfShip(world, "freighter", date);
    if (ends.length && !ageOf(world).yards.length) {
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
    if (fleet.ships.ark && mars && !fleet.order) does(withOrder(world, ME, fleet.id, { do: "carry", from: "earth", to: mars.id }, when));
    if (fleet.ships.builder && !fleet.order && mars) does(withOrder(world, ME, fleet.id, { do: "green", to: "mars" }, when));
  }
  // Power from the Sun, a station at a time, wherever one more pays the soonest.
  if (knows(world, "Sun Power", date) && !who.small) for (let turn = 0; turn < (who.all ? 20 : 4); turn += 1) {
    const sells = ageOf(world).sells.filter((one) => one.what === "power"), has = (country) => sells.filter((one) => one.country === country).reduce((sum, one) => sum + one.many, 0), to = BUYERS.reduce((least, one) => (has(one) < has(least) ? one : least)), price = priceOfStation(world, date);
    const pays = price / moreMonth(world, to) <= who.back;
    if (!pays || !buys(price, () => withSale(world, ME, { country: to, what: "power" }, when))) break;
  }
  if (knows(world, "Asteroid Mines", date) && !ageOf(world).sells.some((one) => one.what === "metal")) does(withSale(world, ME, { country: BUYERS[0], what: "metal" }, when));
  return world;
};

// --- What came of it ----------------------------------------------------------------------------------------------------------------------------------
const sourceOf = (row) => (row.key === "tree" ? "research" : ["internet", "weather", "business"].includes(row.key) ? "satellites" : row.fleet ? "ships" : row.colony ? "colonies" : row.base ? "bases" : row.sale ? "power" : "countries");
export const play = (who, years = YEARS, start = START) => {
  let world = begun(who), at = start; const rows = [];
  for (let year = 0; year < years; year += 1) {
    const money = {}, had = holds(world), steps = year < 10 ? 12 : 4; let took = 0;
    for (let n = 0; n < steps; n += 1) {
      const next = n === steps - 1 ? `${Number(at.slice(0, 4)) + (at.slice(5, 7) === "01" && n ? 0 : 1)}-01-01` : addGameDays(at, Math.round(365 / steps));
      const before = holds(world); world = act(world, who, at); took += before - holds(world);
      const done = settleSpace(world, ME, at, next); world = withMoneyIn(done.world, ME, { amount: who.earns * (12 / steps), text: "From what he has on Earth", date: next }).world; at = next;
      for (const row of monthOn(world, at)) { const key = `${sourceOf(row)} ${row.amount > 0 ? "in" : "out"}`; money[key] = (money[key] || 0) + row.amount * (12 / steps); }
    }
    const colonies = coloniesOf(world, at), ships = Object.fromEntries(SHIP_KEYS.map((key) => [key, fleetsOf(world).reduce((sum, one) => sum + (one.ships[key] || 0), 0)]).filter(([, many]) => many)), done = programmesOn(world, at);
    const space = Object.values(money).reduce((sum, one) => sum + one, 0);
    rows.push({ year: Number(at.slice(0, 4)) - 1, found: foundBy(world, at).size, engine: ["Warp One", "Torch Engine", "Fusion Engine", "Nuclear Engine"].find((name) => knows(world, name, at)) || "", funding: treeOf(world).funding, pace: paceOfLine(world, ME, "Engines", at), sats: satellitesOn(world, at).internet, ships, bases: normalizeSpace(world.hisSpace).bases.length, colonies: colonies.length, people: colonies.reduce((sum, one) => sum + one.people, 0), green: colonies.length ? stageOfWorld(barsOf(world, "mars", at)).name : "", mars: barsOf(world, "mars", at).map(Math.round), stations: ageOf(world).sells.filter((one) => one.what === "power").reduce((sum, one) => sum + one.many, 0), money, space, spent: took, has: holds(world), grew: holds(world) - had, others: PROGRAMME_STEPS.map((_, step) => done.filter((one) => one.step === step).length) });
  }
  return { rows, world, at };
};
const pounds = (value) => { const size = Math.abs(value), [by, unit] = size >= 1e15 ? [1e15, "qn"] : size >= 1e12 ? [1e12, "tn"] : size >= 1e9 ? [1e9, "bn"] : [1e6, "m"], shown = size / by; return `${value < 0 ? "-" : ""}${shown >= 100 ? Math.round(shown) : shown >= 10 ? shown.toFixed(0) : shown.toFixed(1)}${unit}`; };
const people = (value) => (value >= 1e9 ? `${(value / 1e9).toFixed(1)}bn` : value >= 1e6 ? `${(value / 1e6).toFixed(1)}m` : value >= 1e4 ? `${Math.round(value / 1e3)}k` : String(value));
const SOURCES = ["satellites", "bases", "ships", "colonies", "power", "countries", "research"];
export const table = (rows) => [`| Year | Found | Engine | Ships | Colonies, people | Mars | Power stations | ${SOURCES.map((one) => one[0].toUpperCase() + one.slice(1)).join(" | ")} | Space in all | Spent on building | Fortune |`, `|${" --- |".repeat(10 + SOURCES.length)}`,
  ...rows.map((row) => `| ${row.year} | ${row.found} | ${row.engine.replace(" Engine", "") || "Rockets"} | ${Object.entries(row.ships).map(([key, many]) => `${many} ${key[0].toUpperCase()}`).join(" ") || "-"} | ${row.colonies ? `${row.colonies}, ${people(row.people)}` : row.bases ? `${row.bases} base${row.bases > 1 ? "s" : ""}` : "-"} | ${row.green || "-"} | ${row.stations || "-"} | ${SOURCES.map((one) => { const net = (row.money[`${one} in`] || 0) + (row.money[`${one} out`] || 0); return net ? pounds(net) : "-"; }).join(" | ")} | ${pounds(row.space)} | ${pounds(row.spent)} | ${pounds(row.has)} |`)].join("\n");
const all = {};
for (const name of WHO) { const from = Date.now(), { rows } = play(PLAYERS[name]); all[name] = rows; console.log(`\n### ${name} (${((Date.now() - from) / 1000).toFixed(0)} s to play)\n\n${table(rows)}\n\nOthers by step at the end: ${PROGRAMME_STEPS.map((step, n) => `${step}: ${rows.at(-1).others[n]}`).join("; ")}`); }
if (asked("json", "")) fs.writeFileSync(asked("json", ""), JSON.stringify(all, null, 1));
