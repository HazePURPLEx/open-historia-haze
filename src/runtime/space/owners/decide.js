/*! Open Historia — what an owner who is played by the game does in a month © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked on the first of a month with its book open (books.js). It presses the very buttons the player has, pays the very same prices, and goes after what its row says it wants (rows.js). What its
// towns build by themselves is their governors' (governors.js), as it is the player's who leaves it to them. No dice: the same month of the same game is always the same.
// Nobody of them leaves the Solar System yet: that waits for the star technology. Nothing here is told to the AI. Pure.
import { diffGameDays } from "../../gameDates.js";
import { normalizeSpace } from "../atWork.js";
import { monthOn, needsFor, priceOf, sitesFor, wayOf, withAdded, withBase, withSite, withSpaceBusiness } from "../program.js";
import { fortuneOf } from "../purse.js";
import { stageOf } from "../age/standing.js";
import { coloniesOf, withCalling } from "../age/colony.js";
import { priceOfShip, withShips, fleetsOf } from "../age/fleets.js";
import { governorAt } from "../age/governed.js";
import { withGovernor, withRule } from "../age/governors.js";
import { knows } from "../age/knows.js";
import { ageOf } from "../age/record.js";
import { homesOn } from "../age/settled.js";
import { bestFree } from "../age/spread.js";
import { costOf, treeOf, withAllLines, withFunding, withGoal } from "../age/tree.js";
import { ownerRow } from "./rows.js";

// The parts a base gets one after another, until it is a colony and its governor sees to it.
const PARTS = Object.freeze(["farm", "water", "homes", "works", "visitors", "lab"]), CREW = 20;
// Days from one base of its own to the next: so that the Moon isn't full in a year, and the player has the time to be somewhere first.
const APART = 730;

/** The open book with the month's orders given. */
export const decide = (start, ref, date) => {
  const row = ownerRow(ref), name = row.name, when = { date, round: 0 }, puts = row.puts / 100; let world = start;
  const does = (made) => { if (!made || made.problem) return false; world = made.world; return true; };
  const comes = () => monthOn(world, date).reduce((sum, one) => sum + one.amount, 0) + world.spaceBook.month, holds = () => fortuneOf(world, name) || 0;
  const income = comes();
  // What it lets itself spend now: its share of what is over once three months of what space costs it are put by.
  let left = Math.max(0, holds() + 3 * Math.min(0, income)) * puts;
  const buys = (price, how, most = 0.5) => { if (!(price > 0 && price <= left * most)) return false; const had = holds(); if (!does(how())) return false; left -= had - holds(); return true; };

  // What it finds out: the next thing it is after, and as much for it as it can well pay.
  if (!treeOf(world).goal) { const goal = row.seeks.find((one) => !knows(world, one)); if (goal) does(withGoal(world, goal, when)); else if (!treeOf(world).all) does(withAllLines(world, true, when)); }
  const going = treeOf(world).going.filter((one) => !one.rests), costs = (funding) => going.reduce((sum, one) => sum + costOf(world, one.name, funding), 0);
  if (going.length) { const rest = income + costs(treeOf(world).funding), able = Math.max(0, rest) * 0.5 + (holds() / 24) * puts, funding = ["crash", "standard", "low"].find((one) => costs(one) <= able) || "paused"; if (funding !== treeOf(world).funding) does(withFunding(world, funding)); }

  // A place to leave from, and room on its rockets for others once they land again.
  const { site, business } = normalizeSpace(world.hisSpace);
  if (!site || (wayOf(world, date) !== "ride" && !site.own)) does(withSite(world, name, sitesFor(world, name, row.home || name)[0], when));
  if (!business && wayOf(world, date) === "reuse") buys(priceOf.business(), () => withSpaceBusiness(world, name, true, when));
  // (Until then the world is as it really was.)
  if (date < row.ready) return world;

  // Ground: as many lands of its first world as it wants, then the next. One at a time, the best one nobody has or has asked for.
  const last = normalizeSpace(world.hisSpace).bases.reduce((most, one) => (one.left > most ? one.left : most), "");
  if (!last || diffGameDays(last, date) >= APART) for (const place of row.goes) {
    const has = homesOn(world, place).length; if (has >= row.rows) continue;
    // (The second and those after come once the first of them has all its parts.)
    if (has && normalizeSpace(world.hisSpace).bases.some((one) => one.place === place && !one.colony && one.adds.length <= PARTS.length)) break;
    if (needsFor(world, place, { people: true, stay: true }).length) continue;
    const land = bestFree(world, place, date); if (!land) continue;
    buys(priceOf.base(world, place, 6, date), () => withBase(world, name, { place, land: land.id, name: `${land.name} Base` }, when)); break;
  }
  for (const base of normalizeSpace(world.hisSpace).bases.filter((one) => !one.colony && one.since <= date)) {
    const next = PARTS.find((what) => !base.adds.some((one) => one.what === what));
    if (next) buys(priceOf.part(world, base.place, next, date), () => withAdded(world, name, { base: base.id, what: next }, when), 0.3); else buys(priceOf.people(world, base.place, CREW, date), () => withAdded(world, name, { base: base.id, what: "people", many: CREW }, when), 0.2);
  }
  // A governor for every world, who sees to it all; and what its towns are for.
  for (const one of coloniesOf(world, date)) {
    if (!governorAt(world, one.place)) { does(withGovernor(world, one.place, "robots", when)); does(withRule(world, one.place, { mode: "auto" }, when)); }
    if (!one.calling && stageOf(one.people).rings > 1) does(withCalling(world, one.id, row.calls, when));
  }
  // Ships of war, for whoever has somebody up there to look after: a few, and more for one that wants them.
  if (knows(world, "Orbital Dock", date) && coloniesOf(world, date).length && !ageOf(world).yards.length) {
    const has = fleetsOf(world).reduce((sum, one) => sum + (one.ships.cruiser || 0), 0), wants = (row.calls === "fortress" ? 4 : 1) * coloniesOf(world, date).length;
    if (has < wants) buys(priceOfShip(world, "cruiser", date), () => withShips(world, name, { what: "cruiser", fleet: fleetsOf(world).find((one) => one.ships.cruiser)?.id || "", many: 1 }, when), 0.4);
  }
  return world;
};
