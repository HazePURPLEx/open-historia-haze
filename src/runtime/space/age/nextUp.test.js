/*! Open Historia — what he needs next in space: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { colonyBy, leftIn, SENDS } from "./colony.js";
import { NEXT_DIALS } from "./dials.js";
import { goodsMonth, lacksMost } from "./economy.js";
import { priceOfShip, priceOfShips } from "./fleets.js";
import { LINES } from "./lines.js";
import { nextUp, shortRound, STEPS } from "./nextUp.js";
import { NOVA } from "./novaWorld.js";
import { inCredits } from "./priced.js";
import { withAge } from "./record.js";
import { runsShort } from "./runsShort.js";
import { starOf, worldsRound } from "./stars.js";

const DAY = "2040-01-01", HIM = "Zed Smith", EARLY = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land"];
const colony = (n, place, people, ...what) => ({ id: `colony-${n}`, name: `Home ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", calling: "", people, got: 1, plots: what.map((one, at) => ({ at, what: one, since: "2029-01-01", on: "2029-06-01" })), next: [] });
const world = ({ money = 3e6, science = [], finds = [], space = {}, ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: science.map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: null, bases: [], ...space, ...(finds.length || Object.keys(age).length ? { age: { credits: money / 1000, on: DAY, ...(finds.length ? { tree: { found: finds.map((name) => ({ name, on: "2021-01-01" })) } } : {}), ...age } } : {}) },
});
const site = { name: "Unst", lng: 0, lat: 60, own: true }, keys = (rows) => rows.map(({ key }) => key);

test("on the first day of a new game it says what to do, with little money and with much, and what that costs", () => {
  for (const money of [0, 3e6, 150e6]) {
    const rows = nextUp(world({ money }), HIM, DAY); assert.deepEqual(keys(rows), ["satellite", "rockets:Rocketry", "moon:Life Support", "port"]); assert.deepEqual(rows[1].go, { page: "research", pick: "Rocketry" });
    assert.equal(/and you have/.test(rows[0].words), money < 1.3e6); assert.ok(rows.every(({ line, words, go }) => LINES.some(({ key }) => key === line) && words.length < 220 && Object.keys(go).length), JSON.stringify(rows));
  }
  assert.ok(nextUp({}, HIM, DAY).length > 0, "and in a game with nothing of space in it at all");
});

test("research that stands still for want of money says so, and not how long it has to go", () => {
  const under = { tree: { found: [], going: [{ name: "Life Support", since: "2039-06-01", done: 40 }] } }, of = (now) => nextUp(now, HIM, DAY).find(({ key }) => key === "moon:Life Support").words;
  assert.match(of(world({ money: 1e8, science: ["Rocketry"], ...under })), /^Life Support is under way, with .+ to go\. People can live on the Moon then\.$/); assert.match(of(world({ money: 100, science: ["Rocketry"], unpaid: "2039-12-01", ...under })), /^Life Support stands still: a day of research costs [\d,]+ cr, more than the 0 cr you have\./);
});

test("with too little for a satellite he is told what he has, and sent to earn it; with enough, to put it up", () => {
  const poor = nextUp(world({ money: 2940 }), HIM, DAY), rich = nextUp(world({ money: 5e6 }), HIM, DAY);
  assert.match(poor[0].words, /It costs £[\d.]+m, and you have £2,940 in the bank\. A business of your own can earn that\.$/); assert.deepEqual(poor[0].go, { screen: "business", tab: "ventures" }); assert.equal(poor.filter(({ words }) => /and you have/.test(words)).length, 2, "said once of his money at home, and once of his credits"); assert.match(poor.find(({ key }) => key === "port").words, /It costs £100m\.$/);
  assert.doesNotMatch(rich[0].words, /and you have|business/); assert.deepEqual(rich[0].go, { place: "orbit" });
});

test("what pays for the next step is among the steps: a launch business, a Freighter and what it costs, the trade for one that lies in port", () => {
  const home = colony(1, "moon", 50, "homes", "farm", "power"), own = { science: EARLY, space: { site }, colonies: [home] }, find = (now, key) => nextUp(now, HIM, DAY, 40).find((row) => row.key === key), fleet = (order) => ({ id: "fleet-1", name: "First Fleet", colour: "gold", at: "earth", knew: "rocket", ships: { freighter: 1 }, ...(order ? { order } : {}) });
  assert.deepEqual(find(world({ ...own, money: 1e9 }), "business").go, { place: "orbit", form: "business" }); assert.equal(find(world({ ...own, space: { site, business: { since: "2039-01-01" } } }), "business"), undefined); assert.equal(find(world({ ...own, science: ["Rocketry"] }), "business"), undefined);
  assert.match(find(world({ ...own, finds: ["Orbital Dock"], money: 4e7, space: { site, bases: [{ id: "b", name: "B", place: "mars", since: "2039-01-01", people: 6, parts: [], adds: [] }] } }), "ships").words, /It costs 1\d0,000 cr, and you have 40,000 cr\.$/); assert.equal(find(world({ ...own, finds: ["Orbital Dock"], fleets: [fleet()] }), "ships"), undefined);
  assert.deepEqual(find(world({ ...own, finds: ["Orbital Dock"], fleets: [fleet()] }), "trade").go, { page: "fleets", pick: "fleet-1" }); assert.match(find(world({ ...own, finds: ["Orbital Dock"], fleets: [fleet()] }), "trade").words, /^First Fleet lies in port\. Give it the trade between the Earth and Home 1:/);
  assert.equal(find(world({ ...own, finds: ["Orbital Dock"], fleets: [fleet({ do: "trade", from: "earth", to: "colony-1" })] }), "trade"), undefined);
});

test("the medicine comes before the port, which takes far more money, and a base is built where the row sends him", () => {
  const now = world({ science: EARLY, finds: ["Domes", "Orbital Dock", "Orbital Works"], space: { site }, money: 3e7, colonies: [colony(1, "moon", 50, "homes", "farm", "power")] }), all = keys(nextUp(now, HIM, DAY, 40)); assert.ok(all.indexOf("medicine") >= 0 && all.indexOf("medicine") < all.indexOf("port"), all.join(" "));
  assert.deepEqual(nextUp(now, HIM, DAY, 40).find(({ key }) => key === "mars").go, { place: "mars", form: "base" });
});

test("the steps go outward one after another, and each is gone once he has taken it", () => {
  const own = { science: EARLY, space: { site }, money: 1e9 }, first = nextUp(world(own), HIM, DAY); assert.deepEqual(keys(first).slice(0, 3), ["satellite", "business", "moon"]);
  assert.deepEqual(keys(nextUp(world({ ...own, space: {} }), HIM, DAY)).slice(0, 2), ["satellite", "site"]);
  const moon = nextUp(world({ ...own, colonies: [colony(1, "moon", 50, "homes", "farm", "power")] }), HIM, DAY); assert.ok(!keys(moon).includes("moon") && !keys(moon).includes("satellite")); assert.ok(keys(moon).includes("mars"), JSON.stringify(keys(moon)));
  assert.equal(new Set(STEPS.map(({ key }) => key)).size, STEPS.length); assert.ok(moon.length <= NEXT_DIALS.rows);
});

test("what goes wrong comes first: food that runs out, power, a size that is shut, no room", () => {
  const nova = starOf(NOVA), far = (goods) => world({ science: EARLY, space: { site }, money: 1e9, colonies: [colony(1, NOVA, 5000, "homes", "power", "power")], goods: { [nova]: goods } });
  const soon = nextUp(far({ people: 40, building: 900, ships: 900 }), HIM, DAY); assert.equal(soon[0].key, `short:${nova}:people`); assert.match(soon[0].words, /^Home 1 has food in store for 2 months?\. Build more farms in Home 1\.$|^Home 1 has food in store for \d weeks\./); assert.deepEqual(soon[0].go, { colony: "colony-1", pick: "farm" });
  const none = nextUp(goodsMonth(far({ building: 900, ships: 900 }), DAY, HIM), HIM, DAY); assert.match(none[0].words, /gets \d+% of the food it needs/);
  const town = nextUp(world({ science: EARLY, space: { site }, money: 1e12, colonies: [colony(1, "moon", 4.9e4, "homes", "homes", "homes", "homes", "homes")] }), HIM, DAY); assert.match(town.find(({ key }) => key === "power:colony-1").words, /makes 50% of the power it needs/); assert.match(town.find(({ key }) => key === "held:colony-1").words, /can be a city once you have Titanium\. Find Orbital Works\./);
  assert.ok(town.some(({ key }) => STEPS.some((step) => key.startsWith(step.key))), "and still one step further out");
});

// The long test games, 29 December 2026: the date bar warned of food for six months, and the star's card said nothing of it for as long as a governor was there.
test("whatever the date bar warns of round a star stands on that star's card, also where somebody governs", () => {
  const nova = starOf(NOVA), posts = { [`s:${nova}`]: { run: "robots", since: "2020-01-01", mode: "auto", more: 0.5, may: ["build"] } }, far = world({ science: EARLY, space: { site }, money: 1e9, colonies: [colony(1, NOVA, 5000, "homes", "power", "power")], goods: { [nova]: { people: 100, building: 900, ships: 900 } } });
  for (const its of [far, withAge(far, () => ({ posts }))]) { const warned = runsShort(its, DAY).filter(({ stars }) => stars.includes(nova)).map(({ line }) => line); assert.ok(warned.includes("people")); const said = shortRound(its, nova, DAY).map(({ line }) => line); for (const line of warned) assert.ok(said.includes(line), `${line}: ${said}`); }
});

test("whoever runs a colony grows food on poor ground too, where he lives on none that is better round that star", () => {
  const rock = worldsRound("tau-ceti").find(({ kind }) => kind === "rock")?.key; assert.ok(rock); const homes = [colony(1, rock, 5000, "homes", "power", "power", "mine", "water")], now = world({ finds: ["Domes"], colonies: homes });
  assert.equal(lacksMost(now, colonyBy(now, "colony-1"), DAY), "farm");
});

test("the stars take the engine he lacks, and with one from the Vault only Ark Ships", () => {
  const all = { science: [...EARLY, "Nuclear Engine", "Fusion Engine"], space: { site }, money: 1e12, colonies: [colony(1, "moon", 5000, "homes", "farm", "power")] }, star = (more) => nextUp(world({ ...all, ...more }), HIM, DAY, 30).find(({ key }) => key.startsWith("star:"));
  assert.match(star({}).words, /Antimatter Engine/); assert.match(star({ finds: ["Orbital Dock", "Bending Space", "Warp One"] }).words, /Ark Ships/); assert.doesNotMatch(star({ finds: ["Orbital Dock", "Bending Space", "Warp One"] }).words, /Antimatter/);
  assert.ok(!nextUp(world({ ...all, finds: ["Orbital Dock", "Bending Space", "Warp One"] }), HIM, DAY, 30).some(({ key }) => key.startsWith("region")));
});
test("with the Vault's ring on him he is told to go there, until it is open", () => {
  const held = (vault, has = ["Vault Ring"], age = {}) => { const now = world({ science: EARLY, space: { site }, ...age, vault: { place: "moon", lng: -59, lat: 7.5, key: "Vault Ring", ...vault } }); return nextUp({ ...now, character: { ...now.character, possessions: has.map((name, n) => ({ id: `item-${n}`, name, category: "Artifacts", value: 0, quantity: 1 })) } }, HIM, DAY, 30).find(({ key }) => key === "vault"); };
  assert.equal(held({}).words, "You have the Vault Ring. Go to the Moon yourself, and the Vault opens. You need a ship of your own for it."); assert.deepEqual(held({}).go, { place: "moon" });
  assert.equal(held({}, []), undefined); assert.equal(held({ opened: "2039-01-01" }), undefined);
  // On his way there it is not said again; on his way to Mars it is.
  const him = (at) => ({ him: { at, with: [], left: "2039-12-31", due: "2040-01-03" } }); assert.equal(held({}, undefined, him("moon")), undefined); assert.ok(held({}, undefined, him("mars")));
});

test("people who say they will leave are not said twice on one card: while he is asked what he says to it, that says it", () => {
  const ares = { id: "faction-1", kind: "city", since: "2030-01-01", of: ["colony-1"], mood: 5, has: [], no: [], goes: "2041-01-01" }, home = colony(1, "mars", 6e4, "homes"), ask = { id: "faction:faction-1:go:2039-12-01", kind: "faction", on: "2039-12-01", about: "faction-1", name: "The people of Home 1", want: "go", says: "They go", stops: true };
  const rows = (open) => keys(nextUp(world({ money: 1e9, science: EARLY, colonies: [home], factions: [{ ...ares, ...(open.length ? { wants: "go", on: "2039-12-01" } : {}) }], choices: { open, done: [] } }), HIM, DAY));
  assert.equal(rows([])[0], "leaves:faction-1"); assert.ok(!rows([ask]).includes("leaves:faction-1"));
});

test("how many to send is a number the card he comes to offers, and a Freighter costs what its own card says, metal and all", () => {
  const home = colony(1, "moon", 6, "homes", "farm", "power"), own = { science: EARLY, finds: ["Domes", "Orbital Dock"], space: { site }, colonies: [home] }, find = (money, key) => nextUp(world({ ...own, money }), HIM, DAY, 40).find((row) => row.key === key), rich = find(1e12, "people");
  assert.ok(rich); const many = Number(/Send (\d+) from the Earth/.exec(rich.words)[1]); assert.ok(SENDS.includes(many)); assert.ok(many <= leftIn(world(own), home, DAY));
  const now = world({ ...own, money: 1e12 }), asks = priceOfShips(now, "freighter", 1, "earth", DAY); assert.ok(asks > priceOfShip(now, "freighter", DAY)); assert.ok(find(1e12, "ships").words.includes(inCredits(1e12, asks)));
});

test("without the credits for what his colonies get from the Earth he is told so in time, whatever he has at home", () => {
  const poor = world({ money: 4e12, colonies: [colony(1, "mars", 5e4, "power", "homes")] }), at = (credits) => withAge(poor, () => ({ credits })), row = (now) => nextUp(now, HIM, DAY).find(({ key }) => key === "credits");
  assert.match(row(at(0)).words, /^What your colonies lack comes from the Earth for .+ cr a month, and you have 0 cr\. Change some money\.$/); assert.equal(row(at(0)).go.form, "credits"); assert.equal(nextUp(at(0), HIM, DAY)[0].key, "credits");
  assert.equal(row(at(1e9)), undefined); assert.equal(row({ ...world({ money: 4e12 }) }), undefined);
});
