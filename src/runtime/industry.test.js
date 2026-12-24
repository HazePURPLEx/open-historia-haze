import test from "node:test";
import assert from "node:assert/strict";
import { businessChanged, settleBusiness } from "./businessDays.js";
import { companyAccountOf, fortuneOf } from "./character.js";
import { sumsOf, withSumsBegun, withSumsYours } from "./countrySums.js";
import { BARGAIN, FIRM_SIZES, TRADES, fileFirmLines, firmsFor, makesAYear, withFirmBought } from "./firmsForSale.js";
import { KNOWN, knownSaid } from "./firmKnown.js";
import { gripOf } from "./grip.js";
import { companyParts, industryHold, knownFor } from "./industry.js";
import { staffBy } from "./regions/days.js";
import { settleAbroad, standingOf, tradeOf, withOpenIn } from "./ventureAbroad.js";
import { SUPPLY_EACH, SUPPLY_MOST, advisorVenturesBlock, applyVentureOps, boostOf, clientRoom, fileVentureReply, monthlyIncome, normalizeVentures, readVentureLines, reachOf, settleVentures, staffNeeded, suppliedIn, usualOf, venturesOwners, withKnown, withSupplier } from "./ventures.js";

const UK = "United Kingdom", date = "2016-06-01", player = "P1";
const cafe = (extra = {}) => ({ id: "coffee", name: "Zed's Coffee", kind: "cafe", stage: "growing", started: "2014-01-01", ...usualOf("cafe"), sites: 10, staff: 60, audience: 6000, crowd: true, ...extra });
const record = (...ventures) => normalizeVentures({ ventures });
const world = (ventures = [], { fortune = 1e6, ...extra } = {}) => ({ person: { name: "Zandar", home: UK }, countryStats: { [player]: { customStats: { fortune } } }, character: { settings: { fortuneStat: "fortune" }, businesses: [], ...extra.character }, ventures: { ventures }, politicalActors: { byPolity: { [UK]: { government: { approval: 42, stability: 70 } } } }, ...Object.fromEntries(Object.entries(extra).filter(([key]) => key !== "character")) });
const named = (rec, name) => normalizeVentures(rec).ventures.find((one) => one.name === name);
const one = (extra) => record(cafe(extra)).ventures[0];

test("known for nothing, every sum is what it was", () => {
  const plain = one({}), odd = one({ known: "famous for its hats" });
  assert.equal(odd.known, undefined);
  assert.equal(monthlyIncome(plain), monthlyIncome(odd));
  assert.equal(reachOf(plain), 8000);
});

test("each of the four leans its sums its own way, and none is worse off full than a firm known for nothing", () => {
  const full = (known) => { const venture = one({ known }), staffed = { ...venture, staff: staffNeeded(venture) }; return monthlyIncome({ ...staffed, audience: reachOf(staffed) }); };
  const plain = full("");
  for (const key of Object.keys(KNOWN)) assert.ok(full(key) >= plain * 0.97, `${key}: ${full(key)} against ${plain}`);
  assert.equal(reachOf(one({ known: "cheap" })), 10000);
  assert.equal(reachOf(one({ known: "best" })), 6000);
  assert.ok(staffNeeded(one({ known: "good" })) < staffNeeded(one({})));
  // Client work: a cheap one's people take on more, the best fewer.
  const guards = (known) => clientRoom(record({ id: "g", name: "Guards", kind: "security", stage: "growing", staff: 99, known }).ventures[0]);
  assert.ok(guards("cheap") > guards("") && guards("best") < guards(""));
});

test("one already cheap by its own price gives away no more, and one that pays well already pays no more", () => {
  const cheap = one({ price: 5.4 }), said = one({ price: 5.4, known: "cheap" });
  assert.equal(monthlyIncome(cheap), monthlyIncome(said));
  const paid = one({ wage: 17000 * 1.15 }), good = one({ wage: 17000 * 1.15, known: "good" });
  assert.equal(monthlyIncome(paid), monthlyIncome(good));
});

test("what it is known for: his word, or read from how it is run", () => {
  assert.equal(knownSaid("Good to work for"), "good");
  assert.equal(knownSaid("not to be crossed"), "feared");
  assert.equal(knownSaid("none"), "");
  assert.equal(knownSaid("quite nice really"), null);
  assert.deepEqual(knownFor(one({ known: "feared", wage: 50000 })), { key: "feared", said: true });
  assert.deepEqual(knownFor(one({ wage: 21000 })), { key: "good", said: false });
  assert.deepEqual(knownFor(one({ price: 4.5 })), { key: "cheap", said: false });
  assert.deepEqual(knownFor(one({ price: 8, quality: 90 })), { key: "best", said: false });
  assert.equal(knownFor(one({})), null);
});

test("his Advisor says what it is known for and who supplies it, and what it has abroad goes with it", () => {
  const w = { ventures: record(cafe(), cafe({ id: "abroad-france-coffee", name: "Zed's Coffee France", country: "France", place: "Paris Region", branchOf: "coffee" }), { id: "farm", name: "Zed's Farm", kind: "business", stage: "growing", audience: 500, price: 200, orders: 1 }) };
  const done = fileVentureReply(w, "Right.\n[VENTURE] update | name: Zed's Coffee | known for: cheap | supplied by: Zed's Farm, Nobody's Farm", { date });
  assert.equal(named(done.world.ventures, "Zed's Coffee").known, "cheap");
  assert.equal(named(done.world.ventures, "Zed's Coffee France").known, "cheap");
  assert.deepEqual(named(done.world.ventures, "Zed's Coffee").suppliedBy, ["farm"]);
  assert.equal(done.reply, "Right.");
  const off = fileVentureReply(done.world, "[VENTURE] update | name: Zed's Coffee | known for: none | supplied by: none", { date });
  assert.equal(named(off.world.ventures, "Zed's Coffee").known, undefined);
  assert.equal(named(off.world.ventures, "Zed's Coffee").suppliedBy, undefined);
  assert.match(advisorVenturesBlock(done.world.ventures), /known for: cheap; supplied by Zed's Farm, his too, saving it/);
  // A skip's own line may say neither.
  const story = applyVentureOps(w.ventures, readVentureLines("venture update | name: Zed's Coffee | known for: feared", { tagged: false }), { date, skip: true });
  assert.equal(named(story.ventures, "Zed's Coffee").known, undefined);
});

test("each supplier takes a tenth off, a quarter at most, and never more than it takes in itself", () => {
  const farm = (n, extra = {}) => ({ id: `farm-${n}`, name: `Farm ${n}`, kind: "business", stage: "growing", audience: 5000, price: 200, orders: 1, staff: 5, ...extra });
  const part = (...farms) => suppliedIn(record(cafe({ suppliedBy: farms.map((row) => row.id) }), ...farms)).coffee?.part || 0;
  assert.ok(Math.abs(part(farm(1)) - SUPPLY_EACH) < 1e-9);
  assert.ok(Math.abs(part(farm(1), farm(2), farm(3)) - SUPPLY_MOST) < 1e-9);
  assert.equal(part(farm(1, { stage: "building" })), 0);
  assert.equal(part(farm(1, { stage: "closed" })), 0);
  const tiny = part(farm(1, { audience: 2, price: 10 }));
  assert.ok(tiny > 0 && tiny < 0.005, `${tiny}`);
  // Never one that is somebody else's.
  const w = world([cafe({ suppliedBy: ["farm-1"] }), farm(1, { owner: "Clementine" })]);
  assert.equal(venturesOwners(w, "Zandar").supplied, undefined);
  // It comes off what it costs to run, here and at the count.
  const his = world([cafe({ suppliedBy: ["farm-1"] }), farm(1)]), owners = venturesOwners(his, "Zandar"), coffee = named(his.ventures, "Zed's Coffee");
  assert.ok(monthlyIncome(coffee, boostOf(coffee, owners)) > monthlyIncome(coffee));
  const spent = (world_) => settleVentures(world_.ventures, "2016-06-01", "2016-06-08", { owners: venturesOwners(world_, "Zandar") }).ventures.ventures.find((row) => row.id === "coffee").last.spent;
  const without = { ...his, ventures: withSupplier(his.ventures, "coffee", "farm-1", false) };
  assert.ok(Math.abs(spent(his) / spent(without) - 0.9) < 0.002);
});

test("two of his in one trade count together there", () => {
  const share = (n) => Math.round(tradeOf("cafe", UK) * n);
  const rec = record(cafe({ audience: share(0.15), sites: 400 }), cafe({ id: "other", name: "Leeds Coffee", country: UK, place: "Yorkshire", audience: share(0.1), sites: 300 }));
  assert.equal(standingOf(rec, rec.ventures[0], UK), 3);
  assert.equal(standingOf(record(rec.ventures[0]), rec.ventures[0], UK), 2);
});

test("in every trade and size there is a firm that pays its way, the same one each time", () => {
  for (const country of [UK, "France", "United States", "India", "Kenya", "Iceland"]) for (const { key } of TRADES) {
    const all = firmsFor(world(), { country, trade: key, date });
    assert.equal(all.length, 3, `${key} in ${country}`);
    assert.equal(new Set(all.map(({ venture }) => venture.name)).size, 3);
    for (const { venture, price, makes, size } of all) {
      assert.ok(price > 0 && Number(venture.staff) > 0 && venture.audience > 0 && venture.country === country && venture.place, `${venture.name}`);
      if (size !== "small") assert.ok(makes > 0, `${venture.name} makes ${makes}`);
    }
    assert.deepEqual(firmsFor(world(), { country, trade: key, date }), all);
  }
});

test("a firm he buys comes with its people, is paid for once, and another comes up in its place", () => {
  const w = world([], { fortune: 5e6 }), [small] = firmsFor(w, { country: "France", trade: "cafe", date });
  const done = withFirmBought(w, player, { country: "France", trade: "cafe", size: "small" }, { date });
  const his = named(done.world.ventures, small.venture.name);
  assert.equal(his.staff, small.venture.staff);
  assert.equal(his.country, "France");
  assert.equal(his.auto, true);
  assert.equal(fortuneOf(done.world, player), 5e6 - small.price);
  assert.notEqual(firmsFor(done.world, { country: "France", trade: "cafe", date })[0].venture.name, small.venture.name);
  // It costs no more than the game would say it is worth, so there is nothing to be made by buying and selling it on.
  assert.ok(small.price >= makesAYear(his) * 5 * 0.99);
  // Too dear, and nothing moves.
  const poor = withFirmBought(world([], { fortune: 100 }), player, { country: "France", trade: "cafe", size: "large" }, { date });
  assert.match(poor.problem, /costs £.*Nothing was bought/);
  assert.equal(normalizeVentures(poor.world.ventures).ventures.length, 0);
});

test("a company of his pays for one from its own account, never from his money", () => {
  const w = world([], { fortune: 5e6, character: { businesses: [{ id: "h", name: "Aldwych Holdings", account: true, bank: 9e6, stake: 100, status: "running" }] } });
  const [small] = firmsFor(w, { country: UK, trade: "gym", date }), done = withFirmBought(w, player, { country: UK, trade: "gym", size: "small", owner: "Aldwych Holdings" }, { date });
  assert.equal(fortuneOf(done.world, player), 5e6);
  assert.equal(companyAccountOf(done.world.character, "Aldwych Holdings").bank, 9e6 - small.price);
  assert.equal(done.venture.owner, "Aldwych Holdings");
});

test("his Advisor's line buys one, by any country, place, trade and size there is", () => {
  const w = world([], { fortune: 5e8 });
  const done = fileFirmLines(w, "Done.\n[VENTURE] buy | kind: gym | in: Munich, Germany | size: large\n[VENTURE] add | name: Zed's Farm | kind: business", { date, player });
  assert.match(done.notes[0], /^Bought .* Gyms, Germany: /);
  assert.match(done.reply, /^Done\.\n\[VENTURE\] add/);
  assert.match(fileFirmLines(w, "[VENTURE] buy | kind: food | in: Narnia | size: small", { date, player }).notes[0], /No country called/);
  assert.match(fileFirmLines(w, "[VENTURE] buy | kind: dragons | in: France", { date, player }).notes[0], /isn't a trade/);
  assert.equal(fileFirmLines(w, "Nothing to buy.", { date, player }).changed, false);
});

test("an Action of his that buys one is carried out by the skip, and the story's own line buys nothing", () => {
  const w = world([], { fortune: 200 }), line = "venture buy | kind: cafe | in: France | size: medium";
  const run = (lines, orders) => settleBusiness(w, player, { from: "2016-06-01", to: "2016-06-20", lines, orders }).world;
  assert.equal(normalizeVentures(run([line], ["a-1"]).ventures).ventures.length, 0);
  const bought = run([`${line} | action: a-1`], ["a-1"]);
  assert.equal(normalizeVentures(bought.ventures).ventures.length, 1);
  assert.equal(fortuneOf(bought, player), 200, "it is his as he wrote it, and what he hasn't got is not taken");
});

test("in bad times firms go at half price", () => {
  const sums = { country: UK, on: date, start: {}, now: {}, lasting: {}, scar: {}, yours: {}, trends: [], log: [] };
  const w = withSumsBegun(world(), UK, date), entry = sumsOf(w, UK), bad = { ...w, countrySums: [{ ...sums, ...entry, now: { ...entry.now, growth: 20 } }] };
  const [good] = firmsFor(w, { country: UK, trade: "store", date }), [cheap] = firmsFor(bad, { country: UK, trade: "store", date });
  assert.equal(good.cheap, false);
  assert.ok(Math.abs(cheap.price / good.price - BARGAIN) < 0.01 && cheap.cheap);
});

test("selling cheap where he leads eases prices, good work lifts pay, and it goes when the company does", () => {
  const w = world([cafe({ known: "cheap", audience: Math.round(tradeOf("cafe", UK) * 0.3), sites: 700, staff: 4200 })]);
  assert.deepEqual(companyParts(normalizeVentures(w.ventures), UK, UK), { prices: 2 });
  assert.deepEqual(companyParts(record(cafe({ known: "cheap" })), UK, UK), {}, "a small one moves no prices");
  assert.deepEqual(companyParts(record(cafe({ known: "good", staff: 12000, sites: 2000, audience: 1.2e6 })), UK, UK), { pay: 5 });
  const begun = withSumsBegun(w, UK, date);
  assert.equal(sumsOf(begun, UK).yours.prices, 2);
  assert.equal(sumsOf(withSumsYours({ ...begun, ventures: { ventures: [] } }, UK), UK).yours.prices, undefined);
});

test("a trade he owns from end to end is a hold over a country, and so is one nobody dares to cross", () => {
  const big = { audience: Math.round(tradeOf("cafe", UK) * 0.55), sites: 1400, staff: 8400 };
  const farm = (n) => ({ id: `farm-${n}`, name: `Farm ${n}`, kind: "business", stage: "growing", audience: 50, price: 200, orders: 1 });
  const whole = world([cafe({ ...big, suppliedBy: ["farm-1", "farm-2"] }), farm(1), farm(2)]), part = world([cafe({ ...big, suppliedBy: ["farm-1"] }), farm(1)]);
  assert.equal(industryHold(normalizeVentures(whole.ventures), UK, UK)[0].worth, 8);
  // (With one supplier it isn't his from end to end: over half of the trade there is still his, which is worth less.)
  assert.deepEqual(industryHold(normalizeVentures(part.ventures), UK, UK), [{ what: "Zed's Coffee has over half of its trade", worth: 5 }]);
  const hold = (w) => gripOf(w, UK, { date, player, people: [] }).rows.find((row) => row.key === "hold").got;
  assert.equal(hold(whole) - hold(part), 3);
  assert.ok(industryHold(record(cafe({ ...big, known: "feared" })), UK, UK).some(({ what }) => /careful of Zed's Coffee/.test(what)));
  // One that leads its trade counts for something, a smaller one for nothing, and two of his in one trade count for it once.
  const at = (part, extra = {}) => cafe({ audience: Math.round(tradeOf("cafe", UK) * part), sites: 1400, staff: 8400, ...extra }), holds = (...all) => industryHold(record(...all), UK, UK).map(({ what, worth }) => [what, worth]);
  assert.deepEqual(holds(at(0.25)), [["Zed's Coffee leads its trade", 2]]);
  assert.deepEqual(holds(at(0.1)), []);
  assert.deepEqual(holds(at(0.3), at(0.25, { id: "tea", name: "Zed's Tea" })), [["Zed's Coffee has over half of its trade", 5]]);
  // Loved where he hires: the same people count for more.
  const jobs = (known) => gripOf(world([cafe({ ...big, known })]), UK, { date, player, people: [] }).rows.find((row) => row.key === "business").got;
  assert.ok(jobs("good") > jobs(""));
});

test("one known as the best opens abroad as good as home, and with more people waiting", () => {
  const open = (known) => settleAbroad(withOpenIn(withKnown(record(cafe({ quality: 80 })), "coffee", known), "coffee", "France"), date, { home: UK }).ventures.ventures.find((row) => row.branchOf);
  assert.equal(open("best").quality, 80);
  assert.equal(open("").quality, 75);
  assert.ok(open("best").audience > open("").audience);
  assert.equal(open("best").known, "best");
});

test("the people of a firm he bought work where it is, on the map", () => {
  const w = withFirmBought(world([], { fortune: 1e9 }), player, { country: UK, trade: "security", size: "medium" }, { date });
  const by = staffBy(w.world, UK);
  assert.equal(by[`${UK}|${w.venture.place}`], w.venture.staff);
});

test("however a skip is cut, a bought firm with suppliers comes to the same", () => {
  const start = (() => { let w = world([cafe({ auto: true, known: "good", suppliedBy: [] })], { fortune: 1e9 }); w = withFirmBought(w, player, { country: UK, trade: "food", size: "small" }, { date }).world; return { ...w, ventures: withSupplier(w.ventures, "coffee", normalizeVentures(w.ventures).ventures.at(-1).id) }; })();
  const run = (cuts) => cuts.slice(1).reduce((w, to, at) => settleBusiness(w, player, { from: cuts[at], to }).world, start);
  const facts = (w) => normalizeVentures(w.ventures).ventures.map(({ name, audience, staff, sites, quality }) => ({ name, audience, staff, sites, quality }));
  const whole = run(["2016-06-01", "2016-12-01"]), cut = run(["2016-06-01", "2016-07-11", "2016-08-30", "2016-10-02", "2016-12-01"]);
  assert.deepEqual(facts(whole), facts(cut));
  assert.ok(Math.abs(fortuneOf(whole, player) - fortuneOf(cut, player)) < 1);
});

test("three sizes, each bigger than the last", () => { assert.deepEqual(Object.keys(FIRM_SIZES), ["small", "medium", "large"]); const [s, m, l] = firmsFor(world(), { country: UK, trade: "hotel", date }); assert.ok(s.venture.staff < m.venture.staff && m.venture.staff < l.venture.staff); });

test("the What changed card says a firm he bought is his, not that it started", () => {
  const w = world([], { fortune: 1e9 }), done = withFirmBought(w, player, { country: "France", trade: "cafe", size: "small" }, { date });
  assert.match(businessChanged(w, done.world)[0], /^.* Coffee is yours, with its \d+ people\.$/);
});
