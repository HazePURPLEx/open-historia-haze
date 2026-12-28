/*! Open Historia — the superweapons he builds in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two of them came first (HazePURPLEx, 2026-12-27): the Sunderer, a satellite whose beam breaks a world apart, and the Errant Moon, a moon of steel he flies, with people living in it. Then (2026-12-28)
// the Rookery, a carrier that counts as so many Cruisers wherever it stands (aloft.js, raids.js), and the Long Winter, a shade that freezes the world it hangs before (green.js).
// He begins one at a star where people of his live and pays a part of it on the first of each month; a month he hasn't the money it stands still. Finished, it goes
// from star to star with the best engine his fleets have.
//
//   age.weapons   [{ id, kind, name, at, since, price, months, paid, still, on, leg, aim, over, colony }]
//      at       the star it stands at ("sun" is ours), or left last          on     the day it was finished
//      leg      { from, to, left, due, engine }, stars, while it is on its way
//      aim      (the Sunderer) { place, since, fires }: the world it will destroy, on a first of a month
//      over     (the Long Winter) the world it hangs before, which has `shade` in its own row for as long (green.js)
//      colony   (the Errant Moon) the id of the colony that lives in it: a colony like any other, whose place is `m:<star>` (stars.js) and goes along with it
//   age.gone      the worlds that are no more (gone.js)
//
// Everybody gets out of a world before it is destroyed, unless he takes that rule away (`n-sunderer-out`). There is one Errant Moon, or more without `n-moon-one`; no two are ever at one star, since the star
// is what their place goes by. What it costs and takes are numbers he changes on the Rules & AI page (rules/numbers.js), and so is whether
// there is such a thing at all; the rest is dials.js WEAPON_DIALS. Building and firing happen on the first of a month and a ship arrives on its own day, so a year in
// one skip and in 365 is the same. Nothing is told to the AI. Pure.
import { fortuneOf, withMoneyOut } from "../../character.js";
import { addGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { normalizeSpace } from "../atWork.js";
import { placeAt, placeSaid } from "../places.js";
import { withColony } from "./colony.js";
import { WEAPON_DIALS as DIALS } from "./dials.js";
import { regionsOf } from "./galaxy.js";
import { isGone } from "./gone.js";
import { withShade } from "./green.js";
import { himOn, withHimHome } from "./him.js";
import { knows } from "./knows.js";
import { NOVA } from "./novaWorld.js";
import { withPost } from "./governed.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { roadOn } from "./roads.js";
import { coloniesOf } from "./standing.js";
import { seenOn } from "./starMap.js";
import { lightYears, moonPlace, starNamed, starOf } from "./stars.js";
import { leftWith } from "./theirs.js";
import { vaultSince } from "./vault.js";
import { withChoices } from "./waits.js";
import { worldOf } from "./whereHe.js";
import { yearOfSpace } from "./works.js";

export const WEAPONS = Object.freeze([
  { key: "sunderer", name: "The Sunderer", tech: "Star Lances", many: true, says: "A satellite of four dark blades. They open round a burning core, and its beam cuts through the ground until the world comes apart.", brings: "It can destroy any world but the Earth. {out} What is left is a field of asteroids, for good." },
  { key: "moon", name: "The Errant Moon", tech: "Worldships", many: false, says: "A moon built of steel, with a trench round its middle and one great dish. Towns, woods and lakes lie on the decks under its plates.", brings: "A colony that moves. It feeds itself, builds ships, and no pirate comes near where it stands. In a war on the Earth it counts as {n} Cruisers while it is at the Sun." },
  { key: "rookery", name: "The Rookery", tech: "Fleet Mind", many: true, says: "A carrier as long as a country. Two dark hulls with one hangar between them, and a million small robot craft that come and go.", brings: "It counts as {n} Cruisers: in a war on the Earth while it is at the Sun, and against pirates wherever it stands." },
  { key: "winter", name: "The Long Winter", tech: "Cool Skies", many: true, billions: true, says: "A shade as wide as a world, of black leaves on a net of masts. It hangs before a world and takes its star away.", brings: "The world behind it freezes: it stops turning green, and has no more room and food than a dead one. Take the shade away, and all of it is back." },
].map(Object.freeze));
const WAR = Object.freeze({ moon: "n-moon-war", rookery: "n-rookery-war" });
export const weaponNamed = (key) => WEAPONS.find((one) => one.key === key) || null;
const midway = (name) => name.replace(/^The /, "the "), first = (date) => `${date.slice(0, -2)}01`, monthsOn = (date, many) => { let day = first(date); for (let n = 0; n < many; n += 1) day = first(addGameDays(day, 32)); return day; };
const round = (value) => { const by = 10 ** Math.max(0, Math.floor(Math.log10(value || 1)) - 1); return Math.round(value / by) * by; };
const starOn = (place) => starOf(place) || "sun";
export const starSaid = (key) => (key === "sun" ? "the Sun" : starNamed(key)?.name || key);

// --- What it takes ------------------------------------------------------------------------------------------------------------------------------------------
// What it does for him, with his own number in it.
export const weaponBrings = (world, key) => weaponNamed(key).brings.replace("{n}", (WAR[key] ? ruleNumber(world, WAR[key]) : 0).toLocaleString("en-GB")).replace("{out}", outSaid(world));
// Whether everybody gets out of a world before it is destroyed, and how that is said.
export const allGetOut = (world) => ruleHolds(world, "n-sunderer-out");
export const outSaid = (world) => (allGetOut(world) ? "Everybody gets out first." : "Those who live there die with it.");
const onlyOne = (world, one) => !one.many && ruleHolds(world, `n-${one.key}-one`);
// (Another Errant Moon that is at a star, or on its way there or from there, or being built at it.)
const moonIn = (world, star, but = "") => weaponsIn(world).some(({ id, kind, at, leg }) => kind === "moon" && id !== but && (at === star || leg?.to === star));
export const weaponAllowed = (world, key) => ruleHolds(world, `n-${key}`);
export const monthsToFire = (world) => Math.max(1, ruleNumber(world, "n-sunderer-aim"));
export const weaponMonths = (world, key) => Math.max(1, 12 * ruleNumber(world, `n-${key}-build`));
export const weaponPrice = (world, key, date) => round(ruleNumber(world, `n-${key}-price`) * (weaponNamed(key).billions ? 1e9 : Math.max(DIALS.least, yearOfSpace(world, date))));
// What it costs to destroy one world, in fuel.
export const firePrice = (world, date) => round((ruleNumber(world, "n-sunderer-fuel") * Math.max(DIALS.least, yearOfSpace(world, date))) / 12);
// (Those that need regions of the galaxy.)
const REGIONS = new Set(["sunderer", "moon"]);
export const weaponsIn = (world) => ageOf(world).weapons;
// Each kind as it stands: [{ ...kind, status: "shut" | "open" | "had", lacks: { tech, regions } }]. "had": there can be only one, and it is begun.
export const weaponKinds = (world, date) => WEAPONS.filter(({ key }) => weaponAllowed(world, key)).map((one) => {
  const tech = knows(world, one.tech, date) ? "" : one.tech, needs = REGIONS.has(one.key) ? ruleNumber(world, `n-${one.key}-regions`) : 0, regions = Math.max(0, needs - regionsOf(world).filter(({ n }) => !leftWith(world, `r${n}`)).length), had = onlyOne(world, one) && weaponsIn(world).some(({ kind }) => kind === one.key);
  return { ...one, regions: needs, brings: weaponBrings(world, one.key), status: had ? "had" : tech || regions ? "shut" : "open", lacks: { tech, regions } };
});
const livesAt = (world, star, date) => coloniesOf(world, date).some((one) => starOn(one.place) === star && !one.moon && !leftWith(world, one.id));
// Those he could begin at a star now, with what each costs.
export const weaponsFor = (world, star, date) => (livesAt(world, star, date) ? weaponKinds(world, date).filter(({ key, status }) => status === "open" && !(key === "moon" && moonIn(world, star))).map((one) => { const price = weaponPrice(world, one.key, date), months = weaponMonths(world, one.key); return { ...one, price, months, month: Math.round(price / months) }; }) : []);
export const weaponsAt = (world, star) => weaponsIn(world).filter((one) => one.at === star);

// --- What he presses ----------------------------------------------------------------------------------------------------------------------------------------
const change = (world, id, make, date) => withAgeOn(world, date, ({ weapons }) => ({ weapons: weapons.map((one) => (one.id === id ? make(one) : one)) }));
const without = (key) => ({ [key]: _gone, ...row }) => row;
export const withWeapon = (world, key, star, when) => {
  const { date } = when, one = weaponKinds(world, date).find((each) => each.key === key); if (!one) return { world, problem: "There is no such thing in this game." };
  if (one.status === "had") return { world, problem: "There is only ever one." };
  if (one.status === "shut") return { world, problem: one.lacks.tech ? `You need ${one.lacks.tech} first.` : `You need ${one.regions} regions of the galaxy first.` };
  const now = weaponsFor(world, star, date).find((each) => each.key === key); if (!now) return { world, problem: key === "moon" && moonIn(world, star) ? "There is an Errant Moon at that star already." : "Choose a star where people of yours live." };
  const same = weaponsIn(world).filter(({ kind }) => kind === key).length, id = newAgeId(world, "weapon"), row = { id, kind: key, name: same ? `${one.name} ${same + 1}` : one.name, at: star, since: date, price: now.price, months: now.months };
  return { world: withAgeOn(world, date, ({ weapons }) => ({ weapons: [...weapons, row] })), id };
};
// How long it would take to another star: { days, engine }, or null.
export const roadFor = (world, one, star, date) => { const road = one.at === star ? null : roadOn(world, moonPlace(one.at), moonPlace(star), date); return road && { left: road.leaves, due: road.arrives, engine: road.engine }; };
export const withWeaponSent = (world, id, star, when) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id); if (!one?.on) return { world, problem: "It isn't finished yet." };
  if (one.leg) return { world, problem: "It is on its way already." };
  if (star !== "sun" && !seenOn(world, star, date)) return { world, problem: "Nobody of yours has been to that star yet." };
  if (one.kind === "moon" && moonIn(world, star, id)) return { world, problem: "There is an Errant Moon at that star already." };
  const road = roadFor(world, one, star, date); if (!road) return { world, problem: one.at === star ? "It is there already." : "Nothing you have can reach it." };
  const next = change(withVeilOff(world, id, when).world, id, (row) => ({ ...without("aim")(row), leg: { from: one.at, to: star, ...road } }), date);
  return road.due <= date ? arrived(next, date) : { world: next, due: road.due };
};
// The world a Long Winter hangs before: "" where it can, or why not. It is there the same day, and so is everything once it is gone again.
export const unshaded = (world, place, date) => (place === "earth" || place === "orbit" ? "It can't hang before the Earth." : place === "ceres" ? "There are only asteroids there." : !placeAt(place) || placeAt(place).moonship || (place === NOVA && !vaultSince(world, date)) ? "There is no such world." : isGone(world, place) ? "That world is gone." : "");
export const withVeil = (world, id, place, when) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id && each.kind === "winter"); if (!one?.on) return { world, problem: "It isn't finished yet." };
  const no = unshaded(world, place, date); if (no) return { world, problem: no };
  if (one.leg || one.at !== starOn(place)) return { world, problem: `Send it to ${starSaid(starOn(place))} first.` };
  if (weaponsIn(world).some(({ over }) => over === place)) return { world, problem: "One hangs before it already." };
  const said = { on: date, what: "weaponat", id, place, says: `${one.name} hangs before ${placeSaid(place)}, and it freezes` };
  return { world: withAge(withShade(change(withVeilOff(world, id, when).world, id, (row) => ({ ...row, over: place }), date), place, true), (age) => told(age, said)) };
};
export const withVeilOff = (world, id, when) => { const { over } = weaponsIn(world).find((one) => one.id === id) || {}; return { world: over ? withShade(change(world, id, without("over"), when.date), over, false) : world }; };
// Whether a world can be destroyed: "" where it can, or why not.
export const spared = (world, place, date) => (place === "earth" || place === "orbit" ? "The Earth can't be destroyed." : place === "ceres" ? "There are only asteroids there already." : !placeAt(place) || placeAt(place).moonship || (place === NOVA && !vaultSince(world, date)) ? "There is no such world." : isGone(world, place) ? "It is gone already." : "");
export const withAim = (world, player, id, place, when) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id && each.kind === "sunderer"); if (!one?.on) return { world, problem: "It isn't finished yet." };
  const no = spared(world, place, date); if (no) return { world, problem: no };
  if (one.leg || one.at !== starOn(place)) return { world, problem: `Send it to ${starSaid(starOn(place))} first.` };
  if (weaponsIn(world).some(({ aim }) => aim?.place === place)) return { world, problem: "One is aimed at it already." };
  const amount = firePrice(world, date), has = fortuneOf(world, player); if (Number.isFinite(has) && has !== null && has < amount) return { world, problem: `Its fuel costs £${amount.toLocaleString("en-GB")}, and you have £${Math.round(has).toLocaleString("en-GB")}.` };
  const fires = monthsOn(date, monthsToFire(world)), next = withMoneyOut(world, player, { amount, text: `Fuel for ${midway(one.name)}`, date }).world;
  return { world: change(next, id, (row) => ({ ...row, aim: { place, since: date, fires } }), date), fires };
};
export const withAimOff = (world, id, when) => ({ world: change(world, id, without("aim"), when.date) });

// --- A world destroyed --------------------------------------------------------------------------------------------------------------------------------------
// Who lives there goes to the nearest world of his, or home to the Earth where he has no other; without the rule `n-sunderer-out` they die, but for those still on their way, and him. Everything of his there is gone, and so is what others had.
export const withGone = (world, place, day, by = "") => {
  const star = starOn(place), here = ageOf(world).colonies.filter((one) => one.place === place), ids = new Set(here.map(({ id }) => id)), touches = (key) => key === place || ids.has(key), lost = ({ order }) => [order?.from, order?.to].some(touches);
  // (With them, those on their way there in his ships.)
  const out = allGetOut(world), living = here.reduce((sum, one) => sum + (one.people || 0), 0), dead = out ? 0 : living, people = here.reduce((sum, one) => sum + (out ? one.people || 0 : 0) + (one.coming || []).reduce((all, each) => all + each.people, 0), 0) + ageOf(world).fleets.reduce((sum, one) => sum + (lost(one) ? one.aboard || 0 : 0), 0);
  const him = himOn(world, day); let next = him && worldOf(world, him.at, day) === place && ["there", "going"].includes(him.state) ? withHimHome(world, { date: day }).world : world;
  // (Nobody is left behind, whoever they were with.)
  const near = ageOf(next).colonies.filter((one) => !ids.has(one.id) && !leftWith(next, one.id)).map((one) => ({ one, far: starOn(one.place) === star ? 0 : lightYears(starOf(place), starOf(one.place)) ?? Infinity })).sort((a, b) => a.far - b.far || b.one.people - a.one.people || a.one.id.localeCompare(b.one.id))[0]?.one;
  next = withAge(next, (age) => {
    const colonies = age.colonies.filter((one) => !ids.has(one.id)).map((one) => (one.id === near?.id && people ? { ...one, coming: [...(one.coming || []), { people, on: day }] } : one)), stars = new Set(["sun", ...colonies.map((one) => starOn(one.place))]), { [place]: green, ...worlds } = age.worlds, { [place]: _post, ...posts } = age.posts;
    return {
      gone: { ...age.gone, [place]: day }, weapons: age.weapons.map((one) => (one.over === place ? without("over")(one) : one)), ...(green?.bars ? { were: { ...age.were, [place]: green.bars } } : {}), colonies, worlds, posts, yards: age.yards.filter(({ at }) => !ids.has(at)), routes: (age.routes || []).filter(({ from, to }) => stars.has(from) && stars.has(to)),
      // (A fleet with an order there waits for him; one that is on its way comes to the field that is left.)
      fleets: age.fleets.map((one) => { if (!lost(one)) return one; const { order: _order, aboard: _aboard, round: _round, ...rest } = one; return rest; }),
      factions: age.factions.map((one) => { const of = (one.of || []).filter((key) => !touches(key)); return { ...one, of, mood: Math.max(0, (Number(one.mood) || 0) - ruleNumber(world, "n-sunderer-mood")), all: (one.of || []).length && !of.length }; }).filter(({ all }) => !all).map(({ all: _all, ...one }) => one),
      ...(age.capital?.place === place ? { capital: null } : {}),
    };
  });
  // (Nothing is asked of him any more about what isn't there, and no find he left there for later is dug.)
  const { bases } = normalizeSpace(next.hisSpace), about = new Set([place, ...ids, ...bases.filter((one) => one.place === place).map(({ id }) => id)]), asks = ({ about: what, other }) => !about.has(what) && !about.has(other?.id);
  if (ageOf(next).choices) next = withChoices(next, ({ open, later }) => ({ open: open.filter(asks), later: later.filter(asks) }));
  if (bases.some((one) => one.place === place && !one.closed && !one.colony)) next = { ...next, hisSpace: { ...next.hisSpace, bases: bases.map((one) => (one.place === place && !one.closed && !one.colony ? { ...one, closed: day } : one)) } };
  const said = { on: day, what: "gone", id: place, place, says: `${by || "The Sunderer"} destroyed ${placeSaid(place)}. ${dead ? `${dead.toLocaleString("en-GB")} people died there. ` : ""}${people ? `${out ? "All " : ""}${people.toLocaleString("en-GB")} people ${out ? "got out first" : "were still on their way"}${near ? `, and went to ${near.name}` : " and came home"}. ` : ""}A field of asteroids is left` };
  return { world: withAge(next, (age) => told(age, said)), happened: [said] };
};

// --- Its days (parts.js) ------------------------------------------------------------------------------------------------------------------------------------
// (What the Errant Moon has the day it is finished: a town at once, with all it needs to live by.)
const TOWN = Object.freeze(["power", "homes", "homes", "homes", "farm", "farm", "water", "mine", "shipyard", "port"]);
const finished = (world, one, day) => {
  const said = { on: day, what: "weapon", id: one.id, place: one.kind === "moon" ? moonPlace(one.at) : one.at, says: `${one.name} is finished, at ${starSaid(one.at)}` };
  if (one.kind !== "moon") return { world: withAge(world, (age) => told(age, said)), happened: [said] };
  const place = moonPlace(one.at), made = withColony(world, { name: one.name, place, people: DIALS.people, exact: true }, day), next = withAge(made.world, (age) => ({ colonies: age.colonies.map((each) => (each.id === made.id ? { ...each, moon: true, plots: TOWN.map((what, at) => ({ at, what, since: day, on: day })) } : each)), weapons: age.weapons.map((each) => (each.id === one.id ? { ...each, colony: made.id } : each)) }));
  const post = withPost(next, place, (had) => (had.run ? {} : { run: "robots", since: day, mode: "auto" }), day);
  return { world: withAge(post, (age) => told(age, said)), happened: [said] };
};
// Those that are due come to their star, and the Moon's people with it.
const arrived = (world, day) => {
  let next = world; const happened = [];
  for (const { id, kind, name, leg, colony } of weaponsIn(world)) {
    if (!leg || leg.due > day) continue; const from = moonPlace(leg.from), to = moonPlace(leg.to);
    next = withAge(next, (age) => ({ weapons: age.weapons.map((one) => (one.id === id ? { ...without("leg")(one), at: leg.to } : one)) }));
    if (kind === "moon") next = withAge(next, (age) => { const { [from]: post, ...posts } = age.posts, { [from]: work, ...did } = age.did; return { did: work ? { ...did, [to]: work } : age.did, colonies: age.colonies.map((one) => (one.id === colony ? { ...one, place: to } : one)), posts: post ? { ...posts, [to]: post } : posts, fleets: age.fleets.map((one) => (one.at === from && !one.leg ? { ...one, at: to } : one)) }; });
    const said = { on: leg.due, what: "weaponat", id, place: kind === "moon" ? to : leg.to, says: `${name} has come to ${starSaid(leg.to)}` }; next = withAge(next, (age) => told(age, said)); happened.push(said);
  }
  return { world: next, happened };
};
const put = (world, id, more) => withAge(world, ({ weapons }) => ({ weapons: weapons.map((one) => (one.id === id ? { ...one, ...more } : one)) }));
export const weaponsPart = Object.freeze({
  key: "weapons",
  nextDay: ({ weapons }, from) => [...(weapons.some(({ on, aim }) => !on || aim) ? [monthsOn(from, 1)] : []), ...weapons.map(({ leg }) => leg?.due || "").filter((day) => day > from)].sort()[0] || "",
  onDay: (world, day, { player }) => {
    if (!weaponsIn(world).length) return { world };
    const came = arrived(world, day), happened = [...came.happened]; let next = came.world; if (day !== first(day)) return { world: next, happened };
    for (const { id } of weaponsIn(next)) {
      const one = weaponsIn(next).find((each) => each.id === id); if (one.on || one.since >= day) continue;
      const month = Math.round(one.price / one.months), due = one.paid === one.months - 1 ? one.price - month * (one.months - 1) : month, has = fortuneOf(next, player);
      if (Number.isFinite(has) && has !== null && has < due) { if (!one.still) next = put(next, id, { still: day }); continue; }
      const paid = (one.paid || 0) + 1; if (due) next = withMoneyOut(next, player, { amount: due, text: `Building ${midway(one.name)}`, date: day }).world;
      next = withAge(next, ({ weapons }) => ({ weapons: weapons.map((each) => (each.id === id ? { ...without("still")(each), paid, ...(paid === one.months ? { on: day } : {}) } : each)) }));
      if (paid === one.months) { const done = finished(next, weaponsIn(next).find((each) => each.id === id), day); next = done.world; happened.push(...done.happened); }
    }
    for (const { id, name, aim } of weaponsIn(next)) if (aim && aim.fires <= day) { const done = withGone(next, aim.place, day, name); next = withAge(done.world, ({ weapons }) => ({ weapons: weapons.map((each) => (each.id === id ? without("aim")(each) : each)) })); happened.push(...done.happened); }
    return { world: next, happened };
  },
  moved: (was, now) => {
    const had = new Map((was.weapons || []).map((one) => [one.id, one]));
    return [...(now.weapons || []).flatMap((one) => { const old = had.get(one.id); return !old ? [`${one.name} begun, at ${starSaid(one.at)}`] : one.on && !old.on ? [`${one.name} finished`] : one.at !== old.at ? [`${one.name} moved to ${starSaid(one.at)}`] : one.leg && !old.leg ? [`${one.name} sent to ${starSaid(one.leg.to)}`] : one.aim?.place !== old.aim?.place ? [one.aim ? `${one.name} aimed at ${placeAt(one.aim.place)?.name || one.aim.place}` : `${one.name} no longer aimed`] : one.over !== old.over ? [one.over ? `${one.name} hung before ${placeAt(one.over)?.name || one.over}` : `${one.name} taken away from ${placeAt(old.over)?.name || old.over}`] : []; }), ...(was.weapons || []).filter(({ id }) => !(now.weapons || []).some((one) => one.id === id)).map(({ name }) => `${name} is not being built`), ...Object.keys(now.gone || {}).filter((place) => !was.gone?.[place]).map((place) => `${placeAt(place)?.name || place} destroyed`), ...Object.keys(was.gone || {}).filter((place) => !now.gone?.[place]).map((place) => `${placeAt(place)?.name || place} is there again`)];
  },
});
