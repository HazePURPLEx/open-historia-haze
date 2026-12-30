/*! Open Historia — now and then, something nobody planned © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Once people of his have lived up there for two years, about once a year one of these comes about, never two at once and never the same twice running:
//
//   storm   a storm on a star: for a month no ship leaves port there, and no route carries anything. What is on its way goes on, and nothing is lost
//   crop    a harvest fails: some months of food are gone out of that star's store, and half a year of it is always left
//   rich    something precious is found on the ground of one colony by the people of another, and both want it: he says whose it is (choices.js)
//
// A storm and a harvest are told a month ahead. Nothing hurts anybody, nothing can't be mended, and whatever he says about a find brings him its money. Another
// surprise is one entry more in KINDS.
//
// How it is kept: raids.js. All its numbers: SURPRISE_DIALS. All of it goes by the first of a month, and by every day of a storm, so a year in one skip and in
// 365 is the same. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { placeAt, placeSaid } from "../places.js";
import { fleetOf, fleetsOf, howMany, whereIs } from "./aloft.js";
import { withPeople } from "./colony.js";
import { withCreditsFor } from "./credits.js";
import { SURPRISE_DIALS as DIALS } from "./dials.js";
import { flowsAt, routesOf, starAt, storeAt, storeKey } from "./economy.js";
import { starSaid } from "./pirates.js";
import { withArgued } from "./factions.js";
import { shoreAt } from "./raids.js";
import { ageOf, told, withAge } from "./record.js";
import { placeOf, roadOn } from "./roads.js";
import { colonyBy, coloniesOf, stageOf } from "./standing.js";
import { leftWith } from "./theirs.js";
import { choicesOf, choiceSaid, pickOf, withChoices } from "./waits.js";

const OPEN_MOST = 3, FOOD = "people";
const first = (date) => `${date.slice(0, -2)}01`, monthAfter = (date) => first(addGameDays(first(date), 32));
const monthsOf = (date) => { const [year, month] = date.split("-"); return Number(year) * 12 + Number(month); }, monthsIn = (from, to) => monthsOf(to) - monthsOf(from);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], monthSaid = (date) => MONTHS[Number(date.slice(5, 7)) - 1];
const near = (value) => Math.round(value * 10) / 10, unique = (all) => [...new Set(all)], choose = (all, text) => all[pickOf(text, all.length)];

// (Those who have left him see to themselves: theirs.js.)
const ours = (world, date) => coloniesOf(world, date).filter(({ id }) => !leftWith(world, id));

// --- The harvest ------------------------------------------------------------------------------------------------------------------------------------------
// How many loads of food a star can lose on a day: never so many that less than half a year of it is left.
const cropOf = (world, star, date) => { const need = flowsAt(world, star, date)?.[FOOD]?.need || 0; return near(Math.max(0, Math.min(need * DIALS.crop, (storeAt(world, star, date)[FOOD] || 0) - need * DIALS.keeps))); };
const farmers = (world, date) => ours(world, date).filter((one) => one.plots.some(({ what, on }) => what === "farm" && on && on <= date));

// --- The find ----------------------------------------------------------------------------------------------------------------------------------------------
export const RICH = Object.freeze({ platinum: "A mountain with a core of platinum", diamonds: "A valley floor covered in diamonds", helium: "A field of helium that will last for centuries", gold: "A river of gold, long since gone hard" });
// What it brings: { money, given: [people to the first, to the second], shared: [the same] }.
export const richBrings = (world, one) => {
  const homes = [one.about, one.other?.id].map((id) => colonyBy(world, id)).filter(Boolean), of = (part) => homes.map(({ people }) => Math.max(10, Math.round((people * part) / 100)));
  return { money: Math.round((DIALS.find * (placeAt(homes[0]?.place)?.hard || 4) * stageOf(homes[0]?.people || 0).find) / 1e6) * 1e6, given: of(DIALS.given), shared: of(DIALS.shared) };
};
// His word on it: the id of the one it is given to, or "share". { world } or { world, problem }.
export const withRich = (world, player, one, answer, date) => {
  const both = [one.about, one.other?.id], at = both.indexOf(answer); if (at < 0 && answer !== "share") return { world, problem: "Choose whose it is." };
  const { money, given, shared } = richBrings(world, one), names = [one.name, one.other.name]; let next = withCreditsFor(world, player, { amount: money, text: `${RICH[one.find]}, at ${one.name}`, date, taxable: true }).world;
  both.forEach((id, n) => { const come = answer === "share" ? shared[n] : n === at ? given[n] : 0; if (come) next = withPeople(next, id, come, date).world; next = withArgued(next, id, answer === "share" ? "shared" : n === at ? "given" : "lost", date); });
  return { world: withAge(next, (age) => told(age, { on: date, what: "rich", id: one.about, says: `${RICH[one.find]}, at ${one.name}: ${answer === "share" ? `${names[0]} and ${names[1]} share it` : `it belongs to ${names[at]}`}` })) };
};

// --- What there is ------------------------------------------------------------------------------------------------------------------------------------------
// at(world, day): where it could come about: a star, or for a find the two colonies; [] where it can't.          tells(at, on): what he reads a month ahead.
const KINDS = Object.freeze({
  storm: {
    at: (world, day) => unique([...routesOf(world).filter(({ on }) => on <= day).flatMap(({ from, to }) => [from, to]), ...fleetsOf(world).filter(({ order }) => ["trade", "carry"].includes(order?.do)).flatMap(({ order }) => [order.from, order.to].map((key) => starAt(placeOf(world, key) || "earth")))]),
    tells: (world, at, on) => `A storm is building on ${starSaid(at)}. No ship leaves port there in ${monthSaid(on)}, and all of them go on after it`,
  },
  crop: {
    at: (world, day) => farmers(world, day).filter((one) => cropOf(world, starAt(one.place), day) > 0).map(({ id }) => id),
    tells: (world, at) => `The leaves are turning yellow in the farms of ${colonyBy(world, at)?.name}. This harvest won't come in, and there is food in store`,
    // (The first of the month after: gone from the store, and no more.)
    comes: (world, at, day) => {
      const colony = colonyBy(world, at), star = colony && starAt(colony.place), lost = colony ? cropOf(world, star, day) : 0; if (!lost) return { world };
      const store = storeKey(world, star, day), row = { on: day, what: "crop", id: at, place: colony.place, says: `The harvest failed at ${colony.name}: ${Math.round(lost).toLocaleString("en-GB")} loads of food are gone from the store, and there is plenty left` };
      return { world: withAge(world, (age) => ({ goods: { ...age.goods, [store]: { ...age.goods[store], [FOOD]: near(age.goods[store][FOOD] - lost) } }, ...told(age, row) })), row };
    },
  },
  rich: {
    at: (world, day) => { const homes = ours(world, day).filter(({ place, people }) => place !== "orbit" && people > 0); return homes.length > 1 ? homes.map(({ id }) => id) : []; },
    asks: (world, at, day) => { const homes = ours(world, day), one = homes.find(({ id }) => id === at), others = homes.filter(({ id, people }) => id !== at && people > 0), close = others.filter(({ place }) => starAt(place) === starAt(one.place)), other = choose(close.length ? close : others, `other ${day}`); return { id: `rich:${day}`, kind: "rich", on: day, about: at, name: one.name, other: { id: other.id, name: other.name }, find: choose(Object.keys(RICH), `find ${day} ${at}`) }; },
  },
});
// What is on or on its way, for the cards: { kind, at, on, until }, or null.
export const surpriseOn = (world, date) => { const now = ageOf(world).surprise; return now?.kind && now.until > date ? now : null; };
export const stormSaid = (world, star, date) => { const now = surpriseOn(world, date); return now?.kind !== "storm" || now.at !== star || shoreAt(world, star, now.on) ? "" : now.on > date ? `A storm is coming: no ship leaves port here in ${monthSaid(now.on)}.` : `A storm: no ship leaves port here until 1 ${monthSaid(now.until)}. All of them go on after it.`; };

// Ships in port there stay till it is over. (Those that have left go on, and one he sends himself while it blows goes the day he said.)
const held = (world, { at, until }, day) => {
  let any = false;
  const fleets = ageOf(world).fleets.map((raw) => {
    const one = fleetOf(raw), { leg, order } = one; if (!leg || leg.left < day || leg.left >= until || starAt(leg.from) !== at) return raw;
    const road = roadOn(world, leg.from, leg.to, until, { goods: order?.do === "trade" && howMany(one.ships) === one.ships.freighter }); if (!road) return raw;
    any = true; return { ...raw, leg: { ...raw.leg, left: road.leaves, due: road.arrives, engine: road.engine } };
  });
  return any ? withAge(world, () => ({ fleets })) : world;
};

export const surprisesPart = Object.freeze({
  key: "surprises",
  nextDay: (age, from) => {
    const now = age.surprise, tomorrow = addGameDays(from, 1); if (now?.kind === "storm" && now.on <= tomorrow && tomorrow < now.until) return tomorrow;
    return age.colonies.length ? monthAfter(from) : "";
  },
  onDay: (world, day, { room }) => {
    const happened = []; let next = world, now = ageOf(world).surprise || {};
    const tell = (row, change) => { next = withAge(next, (age) => ({ surprise: { ...(change || age.surprise) }, ...told(age, row) })); happened.push(row); };
    if (now.kind === "storm" && now.on <= day && day < now.until && !shoreAt(world, now.at, day)) next = held(next, now, day);
    if (day !== first(day)) return { world: next, happened };
    if (now.kind && now.on === day) { const done = KINDS[now.kind].comes?.(next, now.at, day); if (done) { next = done.world; if (done.row) happened.push(done.row); } }
    if (now.kind && now.until <= day) { now = { last: now.last, was: now.was }; next = withAge(next, () => ({ surprise: now })); }
    const oldest = coloniesOf(next, day).reduce((most, { since }) => Math.max(most, monthsIn(since, day)), 0); if (now.kind || oldest < DIALS.first || (now.last && monthsIn(now.last, day) < DIALS.apart) || pickOf(`surprise ${day} ${oldest}`, DIALS.chance)) return { world: next, happened };
    const can = Object.entries(KINDS).filter(([key, { asks }]) => key !== now.was && (!asks || (choicesOf(next).open.filter((one) => one.kind !== "faction").length < OPEN_MOST && room?.(next) > 0))).map(([key, one]) => [key, one.at(next, day)]).filter(([, all]) => all.length); if (!can.length) return { world: next, happened };
    const [kind, all] = choose(can, `which ${day}`), at = choose(all, `where ${day}`), on = monthAfter(day);
    if (KINDS[kind].asks) { const one = KINDS[kind].asks(next, at, day); next = withChoices(next, ({ open }) => ({ open: [...open, one] })); tell({ on: day, what: "choice", id: one.id, says: choiceSaid(one) }, { last: day, was: kind }); }
    else tell({ on: day, what: kind, id: at, says: KINDS[kind].tells(next, at, on) }, { kind, at, on, until: monthAfter(on), last: day, was: kind });
    return { world: next, happened };
  },
});
