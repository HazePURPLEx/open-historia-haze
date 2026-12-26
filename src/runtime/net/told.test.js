/*! Open Historia — being caught on the Net, over a long skip: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/net/told.test.js
// (docs/integration/the-net/jobs.md, N7.) "Nothing is ever lost without the warning and its day having been shown." On a weak network throughout.
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays, diffGameDays } from "../gameDates.js";
import { dayThatStops, daysToVote } from "../votes.js";
import { whatChangedOn, withWhatChanged } from "../whatChanged.js";
import { CAUGHT, SYSTEMS } from "./numbers.js";
import { netStop, settleNet, withAisOnNet, withAnswer, withBreakIn, withSite, withUse } from "./program.js";
import { keeperOf, netChanged, takesBack } from "./told.js";

const DAY = "2017-07-01", HIM = "Sam Reed";
const did = ({ world, problem }) => { assert.equal(problem, undefined); return world; };
// One Minor AI with nobody above it, so no strength at all, and one data centre: every server but about `spare` of them busy elsewhere.
const weak = (spare = 30, sites = 1) => {
  let world = did(withAisOnNet({ character: { ais: [{ id: "m", name: "Pip", tier: "minor", count: 1 }] } }, ["m"], { date: DAY }));
  for (let n = 0; n < sites; n += 1) world = did(withSite(world, { name: `Dock ${n}`, town: "Leeds", country: "United Kingdom", lng: -1.5, lat: 53.8 }, { date: DAY }));
  const row = (name, held) => ({ name, held, coming: [], notice: 0, caught: null });
  const own = [{ ...row("Egypt", { cameras: "", news: "siphon", power: "siphon" }), notice: 10 }, row("Peru", { phones: "siphon", power: "siphon" })];
  for (const name of ["Chad", "Mali", "Niger", "Togo", "Ghana", "Benin", "Kenya", "Nepal"]) if (sites * 50 - own.reduce((sum, one) => sum + Object.keys(one.held).length, 0) - 6 >= spare) own.push(row(name, Object.fromEntries(SYSTEMS.map((system) => [system, ""]))));
  return { ...world, net: { ...world.net, countries: own } };
};
const row = (world, name) => world.net.countries.find((one) => one.name === name);
// A skip as the game runs one: cut at the day time stops, settled, and what he is told at its end.
const skip = (world, from, days, change = (now) => now) => {
  const cut = daysToVote(world, { from, days }).days, to = addGameDays(from, cut), after = settleNet(change(world), HIM, from, to, { unseen: true });
  return { to, days: cut, happened: after.happened, world: after.world, told: netChanged(world, after.world, { from, to }) };
};

test("a long skip stops on the day a country catches him, and carried on from there comes to the same", () => {
  const start = weak(), { days, to, world, happened } = skip(start, DAY, 365);
  assert.ok(days > 14 && days < 365);
  assert.deepEqual(happened.filter((one) => one.what === "caught").map(({ date, country }) => [date, country]), [[to, "Egypt"]]);
  assert.deepEqual(netStop(start, { from: DAY }), { date: to, country: "Egypt" });
  assert.equal(netStop(start, { from: DAY, to: addGameDays(to, -1) }), null);
  assert.equal(dayThatStops(start, { from: DAY }).date, to);
  assert.equal(daysToVote(start, { from: DAY, days: days - 1 }).days, days - 1, "a shorter one is left alone");
  assert.deepEqual(settleNet(world, HIM, to, addGameDays(DAY, 200)).world, settleNet(start, HIM, DAY, addGameDays(DAY, 200)).world);
  assert.notEqual(netStop(world, { from: to })?.date, to, "and goes on from the day itself");
});

test("nothing stops where nobody can catch him in it", () => {
  assert.equal(netStop({}, { from: DAY }), null);
  const quiet = weak(); assert.equal(netStop({ ...quiet, net: { ...quiet.net, countries: quiet.net.countries.map((one) => ({ ...one, held: Object.fromEntries(Object.keys(one.held).map((system) => [system, ""])) })) } }, { from: DAY }), null);
});

test("nothing is ever lost without its warning and its day having been shown, however he skips and whatever he has spare", () => {
  let lost = 0, held = 0;
  for (const spare of [0, 9, 30]) for (const step of [1, 7, 30, 90, 365]) {
    let world = weak(spare), at = DAY;
    const shown = new Map();
    while (diffGameDays(DAY, at) < 730) {
      const next = skip(world, at, step), said = next.told.join(" ");
      for (const { what, country, system, date } of next.happened) {
        if (what === "taken" || what === "held") { assert.equal(shown.get(country), `${system} ${date}`, `${country}, ${spare} spare, ${step} days at a time`); shown.delete(country); }
        if (what === "taken") { lost += 1; assert.match(said, new RegExp(`${country} took back its|more took something back`)); }
        if (what === "held") { held += 1; assert.match(said, /JAX is holding/); }
      }
      for (const one of next.world.net.countries) if (one.caught && !one.caught.how) { if (next.happened.some((each) => each.what === "caught" && each.country === one.name)) assert.match(said, /caught you/); shown.set(one.name, `${one.caught.system} ${one.caught.on}`); }
      world = next.world; at = next.to;
    }
  }
  assert.ok(lost > 10 && held > 0, `${lost} lost, ${held} held`);
});

test("caught by a change nobody could see coming: nothing goes in that same skip, and he has his fourteen days from its end", () => {
  const start = weak(0), harder = (world) => ({ ...world, intelligence: { Peru: 100 } });
  const calm = { ...start, net: { ...start.net, countries: start.net.countries.map((one) => (one.name === "Egypt" ? { ...one, held: { cameras: "" } } : { ...one, held: { ...one.held, ...(one.name === "Peru" ? { phones: "" } : {}) } })) } };
  const { days, to, world, happened, told } = skip(calm, DAY, 180, harder);
  assert.equal(days, 180, "it couldn't be foreseen");
  const caught = happened.find((one) => one.what === "caught");
  assert.ok(diffGameDays(caught.date, to) > CAUGHT.days);
  assert.deepEqual(happened.filter((one) => one.what === "taken" || one.what === "held"), []);
  assert.equal(row(world, "Peru").caught.on, addGameDays(to, CAUGHT.days));
  assert.match(told[0], /^Peru caught you on the Net on .* It will take back its Power on 11 January 2018\.$|^Peru caught you on the Net on /);
  assert.ok(settleNet(harder(calm), HIM, DAY, to).happened.some((one) => one.what === "taken"), "as it would have been");
});

test("what he is told: caught, held, taken back, lost him, and what is his now", () => {
  const start = weak(30), one = skip(start, DAY, 365);
  const { system, on } = row(one.world, "Egypt").caught;
  assert.equal(system, "power");
  assert.match(one.told[0], /^Egypt caught you on the Net on \d+ \w+\. It will take back its Power on \d+ \w+\.$/);
  // (Peru catches him in between, and time stops there too.)
  const peru = skip(one.world, one.to, 365); assert.match(peru.told.join(" "), /^Peru caught you on the Net on [^.]+\. It will take back its Phones on [^.]+\.$/);
  const two = skip(peru.world, peru.to, diffGameDays(peru.to, on)); assert.equal(two.to, on);
  assert.deepEqual(two.told, ["JAX is holding Egypt off with 10 servers."]);
  assert.equal(keeperOf({ ventures: { settings: { manager: "Ada" } } }), "Ada");
  const short = skip(weak(0), DAY, 365), next = skip(short.world, short.to, 14), gone = skip(next.world, next.to, diffGameDays(next.to, on)); assert.match(gone.told[0], /^Egypt took back its Power on \d+ \w+\.$/);
  const quiet = did(withAnswer(one.world, { country: "Egypt", answer: "quiet" }, { date: one.to })), away = settleNet(quiet, HIM, one.to, addGameDays(one.to, 60)).world;
  assert.match(netChanged(quiet, away, { to: addGameDays(one.to, 60) }).join(" "), /(^| )Egypt has lost you\./);
  const into = did(withBreakIn({ ...weak(30), character: { ais: [{ id: "m", name: "Pip", tier: "advanced", count: 1 }] } }, { country: "Spain", systems: SYSTEMS }, { date: DAY })), day = row(into, "Spain").coming[0].done;
  assert.match(netChanged(into, settleNet(into, HIM, DAY, day).world, { to: day }).join(" "), /Spain is all yours\./);
  assert.deepEqual(netChanged({}, {}, { to: DAY }), []);
  assert.equal(takesBack({ system: "news", on: "2017-07-29" }, DAY), "It will take back its News on 29 July.");
  assert.equal(takesBack({ system: "news", on: "2018-01-02", his: false }, DAY), "It will stop your break-in on its News on 2 January 2018.");
});

test("it stands on the page at the end of a skip's events, near the top, three lines at most", () => {
  const start = weak(), one = skip(start, DAY, 365), after = withWhatChanged(start, one.world, { from: DAY, to: one.to, round: 2, player: HIM }), part = whatChangedOn(after, one.to).find(({ system }) => system === "net");
  assert.equal(part.title, "The Net"); assert.deepEqual(part.lines, one.told);
  const many = { net: { ...start.net, countries: ["Egypt", "Peru", "Spain", "Chad", "Mali"].map((name) => ({ name, held: { news: "" }, coming: [], notice: 100, caught: { system: "news", since: DAY, on: addGameDays(DAY, 14), how: "" } })) } };
  const said = netChanged({}, many, { to: DAY }); assert.ok(said.length <= 3 && said.every((line) => line.length <= 240), said.join("\n")); assert.match(said[0], /3 more caught you too/);
});

test("a use begun after the warning changes neither what goes nor its day", () => {
  const one = skip(weak(0), DAY, 365), was = row(one.world, "Egypt").caught, next = did(withUse(one.world, { country: "Egypt", systems: ["cameras"], use: "control" }, { date: one.to }));
  assert.deepEqual(row(next, "Egypt").caught, was);
});
