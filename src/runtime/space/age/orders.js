/*! Open Historia — what he tells the galaxy Advisor to do, done © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One door for the lines the galaxy Advisor writes for him (galaxyAdvisor.js has them as it is told of them):
//
//   [SPACE] <order> | <field>: <value> | …        one order to a line, and nothing else on it
//
// Each is done by the very function its button calls, so said and pressed come to the same, and one that can't be done gets that function's own plain
// reason. What a line may say is its exact form: nothing here reads his words or the Advisor's. A name is one of a thing he has, as he knows it. Pure.
import { describeRecordChanges } from "../../recordChanges.js";
import { clean, fold, normalizeSpace } from "../atWork.js";
import { PLACE_KEYS, placeAt, placeName, PLACES } from "../places.js";
import { waysTo, withBase } from "../program.js";
import { withAskAnswered } from "./asks.js";
import { choicesOf, FINDS, withChoice } from "./choices.js";
import { asColony, CALLINGS, DISTRICTS, plotFor, colonyBy, withCalling, withColonyName, withDistrict, withSettlers } from "./colony.js";
import { realOddIn, starsIn } from "./farStars.js";
import { factionName, factionsOf, withFactionAnswer, withGift, withWonBack } from "./factions.js";
import { fleetAt, fleetsOf, ORDERS, SHIP_KEYS, SHIPS, withFleet, withJoined, withOrder, withShips, yardDone, yardsOf } from "./fleets.js";
import { GREAT_PLACES, regionName, REGIONS, withDoor, withRegionName, withTowards } from "./galaxy.js";
import { regionAt } from "./galaxyShape.js";
import { bidsFor, relicsOf, showrooms, withChart, withRelicShown, withRelicSold } from "./relics.js";
import { canMake, fuelBuyers, wantFuel, withFeast, withFuelSold, withFuelStopped, withMade } from "./spareGoods.js";
import { crystalsFor, holesNear, seedsFor, WARES, withCrystals, withCrystalWorks, withSown } from "./wares.js";
import { HOLES } from "./holes.js";
import { holderOfPost, postsOf, sectorPost } from "./governed.js";
import { hasPost, whoCanGovern, withGovernor } from "./governors.js";
import { withSeaName } from "./green.js";
import { isGone } from "./gone.js";
import { himOn, whoCanCome, withHim, withHimHome, withHisStay } from "./him.js";
import { goodsOfTrade, withLissPresent, withLissTrade, withLissTreaty, withoutLissTreaty } from "./liss.js";
import { LINES } from "./lines.js";
import { NOVA_STAR } from "./novaWorld.js";
import { runnerSaid, whoCanRun } from "./people.js";
import { asksOf, PROGRAMME_COUNTRIES, withGiven } from "./programmes.js";
import { ageOf } from "./record.js";
import { colonyAt } from "./roads.js";
import { withSale } from "./sales.js";
import { freeLands } from "./settled.js";
import { withGate } from "./starMap.js";
import { STARS, worldsRound } from "./stars.js";
import { dayOf, techNamed, withFunding, withHeldUp, withResearch, withRest } from "./tree.js";
import { vaultSince } from "./vault.js";
import { flagshipOf } from "./whereHe.js";

const list = (value) => (Array.isArray(value) ? value : []);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dayIn = (date) => { const [year, month, day] = String(date).split("-").map(Number); return `${day} ${MONTHS[month - 1]} ${year}`; };

// --- The lines ------------------------------------------------------------------------------------------------------------------------------------
const LINE = /^[\s>*`-]*\[SPACE\][*`]*\s*(.*?)[\s*`]*$/i;
// [{ line, order, said: { <field>: value } }], in the order they were written.
export const readOrders = (text) => String(text ?? "").split("\n").flatMap((row) => {
  const at = LINE.exec(row); if (!at) return [];
  const [order, ...fields] = at[1].split("|").map((one) => one.trim());
  return [{ line: at[1], order: fold(order), said: Object.fromEntries(fields.map((one) => { const cut = one.indexOf(":"); return cut < 0 ? ["", ""] : [fold(one.slice(0, cut)), clean(one.slice(cut + 1), 200).replace(/^<(.*)>$/, "$1")]; }).filter(([key, value]) => key && value)) }];
});
// What is left to read of a reply: without its lines, and without one that is still being written.
export const withoutOrders = (text) => String(text ?? "").split("\n").filter((row, at, all) => !LINE.test(row) && !(at === all.length - 1 && /^[\s>*`-]*\[[A-Z]*$/i.test(row))).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// --- Names ------------------------------------------------------------------------------------------------------------------------------------------
// (As he knows it, whatever its case and with or without its "the"; or the beginning of it, where only one begins so: "Amara" for Amara Cole.)
const bare = (name) => fold(name).replace(/^the /, "").replace(/[.’']/g, "");
const amongst = (rows, name) => {
  const wanted = bare(name); if (!wanted) return { row: null };
  const same = rows.filter((one) => bare(one.name) === wanted), near = same.length ? same : rows.filter((one) => bare(one.name).startsWith(`${wanted} `));
  return near.length > 1 && !near.every((one) => one.key === near[0].key) ? { row: null, many: near.map((one) => one.name) } : { row: near[0] || null };
};
const no = (problem) => ({ problem }), unknown = (name, what, ask) => no(name ? `You know of no ${what} called ${name}.` : ask);
const pickOf = (rows, name, what) => { const { row, many } = amongst(rows, name); return row ? { key: row.key } : no(many ? `More than one is called that: ${many.slice(0, 4).join(", ")}. Say which.` : name ? `There is no ${what} called ${name}.` : `Say which ${what}.`); };
const NUMERALS = new Set(["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"].map((one) => one.toLowerCase()));
let far = null; const farByName = () => (far ||= new Map([...REGIONS.flatMap(({ n }) => starsIn(n)), ...realOddIn()].map((one) => [fold(one.name), one.key])));
const bestRound = (world, star) => { const all = worldsRound(star).filter((one) => !isGone(world, one.key)); return (all.find(({ kind }) => kind === "green") || all.find(({ kind }) => kind === "sea") || all[0])?.key || ""; };
// (By his own name for it, or by its first.)
const regionNamed = (world, name) => (bare(name) ? REGIONS.find((one) => bare(regionName(world, one.n)) === bare(name)) || REGIONS.find((one) => bare(one.name) === bare(name)) : null) || null;
const starCalled = (world, name, date) => { const one = [...STARS, ...(vaultSince(world, date) ? [NOVA_STAR] : [])].find((star) => bare(star.name) === bare(name)); return one?.key || farByName().get(fold(name)) || ""; };
// A world by its name: one of the Sun's, one round another star, or, for a star or a region, the best world there.
const worldCalled = (world, name, date) => {
  const wanted = bare(name); if (!wanted) return "";
  if (wanted === "earth" || wanted === "home") return "earth";
  const near = PLACE_KEYS.find((key) => key !== "orbit" && bare(placeName(key)) === wanted); if (near) return near;
  // ("Proxima b" is Proxima Centauri b.)
  const cut = wanted.lastIndexOf(" "), short = STARS.filter((star) => bare(star.name).startsWith(`${wanted.slice(0, cut)} `));
  for (const { key } of [...STARS, ...(vaultSince(world, date) ? [NOVA_STAR] : [])]) { const one = worldsRound(key).find((each) => bare(each.name) === wanted || (short.length === 1 && short[0].key === key && bare(each.name) === `${bare(short[0].name)}${wanted.slice(cut)}`)); if (one) return one.key; }
  const parts = fold(name).split(" "), last = parts.at(-1), star = NUMERALS.has(last) && farByName().get(parts.slice(0, -1).join(" "));
  if (star) return worldsRound(star).find((each) => bare(each.name) === wanted)?.key || "";
  const whole = starCalled(world, name, date), region = whole ? null : regionNamed(world, name);
  return bestRound(world, whole || (region ? starsIn(region.n)[0].key : ""));
};
const homesIn = (world) => [...ageOf(world).colonies.map((one) => ({ key: one.id, name: one.name })), ...normalizeSpace(world?.hisSpace).bases.filter((one) => !one.closed && !one.colony).map((one) => ({ key: one.id, name: one.name }))];
const homeCalled = (world, name) => {
  const own = pickOf(homesIn(world), name, "colony"); if (own.key || !name) return own;
  const place = worldCalled(world, name), there = place && [...ageOf(world).colonies, ...normalizeSpace(world?.hisSpace).bases.filter((one) => !one.closed && !one.colony)].filter((one) => one.place === place); return there?.length === 1 ? { key: there[0].id } : there?.length ? no(`More than one is there: ${there.slice(0, 4).map((one) => one.name).join(", ")}. Say which.`) : own;
};
// (Wherever a fleet or he can go: a colony first, then a world.)
const placeCalled = (world, name, date) => { const own = amongst(ageOf(world).colonies.map((one) => ({ key: one.id, name: one.name })), name).row, key = own?.key || worldCalled(world, name, date); return key ? { key } : no(name ? `There is no world called ${name}.` : "Say where."); };
const fleetCalled = (world, name) => pickOf(fleetsOf(world).map((one) => ({ key: one.id, name: one.name })), name, "fleet");
const personCalled = (world, name, date) => (bare(name) === "robots" || bare(name) === "your robots" ? { key: "robots" } : ["nobody", "himself"].includes(bare(name)) ? { key: "" } : pickOf(whoCanRun(world, date).map((one) => ({ key: one.id, name: one.name })), name, "person who can"));
// `countries`: [[key, name]], those there are in this game, as the lists beside his buttons have them.
const landCalled = (countries, name) => pickOf([...list(countries).map(([key, label]) => ({ key, name: label || key })), ...list(countries).map(([key]) => ({ key, name: key }))], name, "country");
const numberOf = (value, most = 1000) => Math.max(1, Math.min(most, Math.floor(Number(String(value ?? "").replace(/[,\s]/g, ""))) || 1));
const kindNamed = (name) => { const wanted = bare(name), ship = SHIP_KEYS.find((key) => [SHIPS[key].label, SHIPS[key].many].some((one) => bare(one) === wanted)); if (ship) return { ship }; const one = DISTRICTS.find((each) => [each.name, each.key].some((name1) => bare(name1) === wanted)); return one ? { district: one.key } : null; };
// The fleet he means, or the largest that has such a ship, one with nothing to do first.
const fleetWith = (world, name, needs, date) => {
  if (name) return fleetCalled(world, name);
  const all = fleetsOf(world).filter((one) => one.ships[needs]).sort((a, b) => Number(Boolean(a.order)) - Number(Boolean(b.order)) || Number(fleetAt(world, a.id, date).state === "flying") - Number(fleetAt(world, b.id, date).state === "flying") || b.ships[needs] - a.ships[needs]);
  return all[0] ? { key: all[0].id } : no(`You have no ${SHIPS[needs].many} yet.`);
};
const DO = Object.freeze({ ...Object.fromEntries(Object.keys(ORDERS).map((key) => [key, key])), "carry people": "carry", "make green": "green", "stand over": "stand", "carry help": "help", "come home": "home", wait: "" });
const sent = (done, id, date, call = "") => { if (done.problem) return done; const now = fleetAt(done.world, id, date); return { ...done, more: now?.due ? `${now.state === "loading" && now.left > date && now.left < now.due ? `Leaves on ${dayIn(now.left)}, there` : "There"} on ${dayIn(now.due)}${call ? `. It will be called ${call}` : ""}` : "" }; };
const asHome = (world, id, date, change) => { const own = asColony(world, id, date); return own.problem ? { world, problem: own.problem } : change(own.world, own.id); };

// i18n-ignore: how the Advisor may name it.
const AT_EARTH = ["earth", "dock over the earth"];
// --- The orders ----------------------------------------------------------------------------------------------------------------------------------------
// Each: (world, said, { player, when, countries }) to { world } or { world, problem }, and `more`: the day it comes to, where there is one.
const build = (world, said, { player, when }) => {
  const { date } = when, many = numberOf(said.count), what = bare(said.what);
  if (what === "gate" || what === "star gate") { const star = !said.where || bare(said.where) === "sun" ? "sun" : starCalled(world, said.where, date), done = star ? withGate(world, player, star, when) : unknown(said.where, "star", "Choose a star."); return { ...done, more: done.on ? `Open on ${dayIn(done.on)}` : "" }; }
  if (what === "door" || what === "far door") { const great = GREAT_PLACES.find((one) => bare(one.name) === bare(said.where)), region = great ? regionAt(great.x, great.y) : regionNamed(world, said.where); return region || !said.where ? withDoor(world, player, region?.n, when) : unknown(said.where, "region"); }
  const kind = kindNamed(said.what); if (!kind) return no(said.what ? `${said.what} is nothing that can be built.` : "Choose what to build.");
  if (kind.ship) {
    const yards = yardsOf(world, date), home = said.where && !AT_EARTH.includes(bare(said.where)) ? homeCalled(world, said.where) : { key: said.where ? "earth" : yards[0]?.at || "earth" }, into = said.for ? fleetCalled(world, said.for) : { key: "" };
    if (home.problem || into.problem) return no(home.problem || into.problem);
    const done = withShips(world, player, { what: kind.ship, many, at: home.key, fleet: into.key }, when); return done.problem ? done : { ...done, more: `Finished on ${dayIn(yardDone(done.world, done.yard.id, date))}` };
  }
  const home = homeCalled(world, said.where); if (home.problem) return no(home.problem);
  return asHome(world, home.key, date, (own, id) => {
    let next = own, done = null, put = 0, last = "";
    for (; put < many; put += 1) { const at = plotFor(next, colonyBy(next, id), kind.district, date); done = at < 0 ? { problem: "There is no free plot there." } : withDistrict(next, player, { colony: id, at, what: kind.district, wait: true }, when); if (done.problem) break; next = done.world; if (done.on > last) last = done.on; }
    return put ? { world: next, more: [last ? `Ready on ${dayIn(last)}` : "", put < many ? `Only ${put} of ${many}: ${done.problem.slice(0, 1).toLowerCase()}${done.problem.slice(1).replace(/\.$/, "")}` : ""].filter(Boolean).join(". ") } : done;
  });
};
const settle = (world, said, { player, when }) => {
  const { date } = when, place = worldCalled(world, said.world || said.where, date); if (!place || place === "earth") return place ? no("Say which world.") : unknown(said.world || said.where, "world", "Say which world.");
  const there = colonyAt(world, place), base = normalizeSpace(world?.hisSpace).bases.find((one) => one.place === place && !one.closed && !one.colony);
  // (In the Sun's own family the first six go from the Earth, as from its page; more follow by Ark.)
  if (PLACES[place] && !there && !base) { const go = waysTo(world, place, date, { people: true })[0], [land] = freeLands(world, place), done = withBase(world, player, { place, ...(land ? { land: land.id } : {}), name: said["call it"] || "", engine: go?.engine || "" }, when); return { ...done, more: done.base ? `There on ${dayIn(done.base.since)}` : "" }; }
  const fleet = fleetWith(world, said.fleet, "ark", date); if (fleet.problem) return no(fleet.problem);
  return sent(withOrder(world, player, fleet.key, { do: "carry", from: "earth", to: there?.id || place, call: said["call it"] || "" }, when), fleet.key, date, said["call it"]);
};
const whoGoverns = (world) => postsOf(world).filter(({ run }) => run).map(({ key, run }) => ({ id: run, name: holderOfPost(world, key).name }));
const runBy = (world, said, { player, when }) => {
  // (Those who grew up on a world of his can be asked too, by name.)
  const locals = [...new Set(ageOf(world).colonies.map(({ place }) => place))].flatMap((place) => whoCanGovern(world, place, when.date)).concat(whoGoverns(world)).filter(({ id }) => id.startsWith("local:")).map(({ id, name }) => ({ key: id, name })), born = amongst(locals, said.who).row, who = born ? { key: born.key } : personCalled(world, said.who, when.date);
  return who.problem ? no(who.problem) : { ...givenTo(world, said, who, { player, when }), more: who.key ? `In charge: ${born?.name || runnerSaid(world, who.key)}` : "" };
};
const homePlace = (world, id) => colonyBy(world, id)?.place || "";
const givenTo = (world, said, who, { player, when }) => {
  const { date } = when;
  const region = regionNamed(world, said.what); if (region) return withGovernor(world, sectorPost(region.n), who.key, when);
  const fleet = amongst(fleetsOf(world).map((one) => ({ key: one.id, name: one.name })), said.what).row, home = homeCalled(world, said.what);
  if (fleet && !home.key) return withFleet(world, player, { id: fleet.key, lead: who.key }, when);
  const place = worldCalled(world, said.what, date); if (home.problem && hasPost(world, place, date)) return withGovernor(world, place, who.key, when);
  if (home.problem) return no(home.problem);
  const asked = choicesOf(world).open.find((one) => one.kind === "runner" && one.about === homePlace(world, home.key));
  return asked && who.key ? withChoice(world, player, asked.id, who.key, when) : asHome(world, home.key, date, (own, id) => withGovernor(own, colonyBy(own, id).place, who.key, when));
};
const fleetTold = (world, said, { player, when, countries }) => {
  const { date } = when, own = fleetCalled(world, said.name || said.fleet), doing = fold(said.do); if (own.problem) return no(own.problem);
  if (doing === "join") { const into = fleetCalled(world, said.to); return into.problem ? no(into.problem) : withJoined(world, player, { id: own.key, into: into.key }, when); }
  if (!Object.hasOwn(DO, doing)) return no("Say what it is to do.");
  const what = DO[doing], kind = ORDERS[what]; if (!kind) return { ...withOrder(world, player, own.key, {}, when), more: "It waits for you" };
  const to = !kind.to ? { key: "" } : kind.to === "country" ? landCalled(countries, said.to) : placeCalled(world, said.to, date), from = said.from ? placeCalled(world, said.from, date) : { key: "earth" };
  if (to.problem || from.problem) return no(to.problem || from.problem);
  return sent(withOrder(world, player, own.key, { do: what, from: from.key, to: to.key, war: fold(said.war) === "yes" }, when), own.key, date);
};
const split = (world, said, { player, when }) => {
  const own = fleetCalled(world, said.fleet || said.name); if (own.problem) return no(own.problem);
  const rows = clean(said.ships).split(",").map((one) => /^([\d,.\s]+)\s+(.+)$/.exec(one.trim())).map((at) => at && [kindNamed(at[2])?.ship, numberOf(at[1])]);
  if (!rows.length || rows.some((one) => !one?.[0])) return no("Choose which ships.");
  return withFleet(world, player, { from: own.key, ships: Object.fromEntries(rows), ...(said["call it"] ? { name: said["call it"] } : {}) }, when);
};
const himself = (world, said, { when }) => {
  const { date } = when, people = clean(said.with).split(/,| and /).map((one) => one.trim()).filter(Boolean).map((name) => pickOf(whoCanCome(world, date).map((one) => ({ key: one.id, name: one.name })), name, "person who can come")), bad = people.find((one) => one.problem); if (bad) return no(bad.problem);
  const along = said.with ? people.map((one) => one.key) : null, stay = !said.stay ? null : Number.parseInt(said.stay, 10) > 0 ? Number.parseInt(said.stay, 10) : bare(said.stay) === "live there" ? "lives" : "open", ship = flagshipOf(world);
  const goes = bare(said.go), home = goes === "earth" || goes === "home";
  if (home) { const done = withHimHome(world, when); return { ...done, more: done.back?.due > date ? `Home on ${dayIn(done.back.due)}` : "" }; }
  const base = amongst(homesIn(world), said.go).row, to = !goes ? { key: "" } : goes === "flagship" || (ship && goes === bare(ship.name)) ? { key: ship ? "flagship" : "" } : base || placeCalled(world, said.go, date);
  if (to.problem || (goes && !to.key)) return no(to.problem || "You have no flagship yet.");
  const now = himOn(world, date); if (now && (!to.key || (now.at === to.key && ["there", "going"].includes(now.state)))) return withHisStay(world, { along, stay }, when);
  const done = withHim(world, { to: to.key, along: along || [], stay: stay || "open" }, when); return { ...done, more: done.him?.due > date ? `There on ${dayIn(done.him.due)}` : "" };
};
const spread = (world, said, { when }) => {
  const wanted = bare(said.towards), great = GREAT_PLACES.find((one) => bare(one.name) === wanted || one.key === wanted), region = regionNamed(world, said.towards);
  return !["everywhere", "stop"].includes(wanted) && !great && !region ? unknown(said.towards, "region", "Choose where to.") : withTowards(world, wanted === "everywhere" ? "" : wanted === "stop" ? "stop" : great ? great.key : `r${region.n}`, when);
};
const named = (world, said, { player, when }) => {
  const { date } = when, sea = /^(?:the )?sea (?:of|on) (.+)$/i.exec(clean(said.what))?.[1], name = said["call it"];
  if (sea) { const place = worldCalled(world, sea, date), asked = choicesOf(world).open.find((one) => one.kind === "sea" && one.about === place); return !place ? no(`There is no world called ${sea}.`) : asked ? withChoice(world, player, asked.id, name, when) : withSeaName(world, place, name, when); }
  const fleet = amongst(fleetsOf(world).map((one) => ({ key: one.id, name: one.name })), said.what).row; if (fleet) return name ? withFleet(world, player, { id: fleet.key, name }, when) : no("Give it a name.");
  const home = homeCalled(world, said.what), region = home.key ? null : regionNamed(world, said.what); if (region) return withRegionName(world, region.n, name, when);
  return home.problem ? no(`There is nothing of yours to name called ${said.what || "that"}.`) : asHome(world, home.key, date, (own, id) => withColonyName(own, id, name, when));
};
const SPEND = Object.freeze({ stopped: "paused", little: "low", normal: "standard", full: "crash" });
const research = (world, said, { player, when }) => {
  let next = world, done = null;
  if (said.spend) { done = withFunding(next, SPEND[fold(said.spend)]); if (done.problem) return done; next = done.world; }
  if (said.stop) { const one = techNamed(said.stop); if (!one) return no(`There is no technology called ${said.stop}.`); next = withRest(next, one.name).world; }
  if (!said.tech) return next === world ? no("Say which technology.") : { world: withHeldUp(world, next, player, when.date) };
  done = withResearch(next, said.tech, when); if (done.problem) return done;
  done = { ...done, world: withHeldUp(world, done.world, player, when.date) };
  const day = dayOf(done.world, player, said.tech, when); return { ...done, more: day ? `${techNamed(said.tech).name} about ${dayIn(day)}, as things stand` : "Nothing is being spent on it" };
};
const answered = (world, said, { player, when, countries }) => {
  const how = fold(said.say), country = landCalled(countries?.length ? countries : PROGRAMME_COUNTRIES.map((one) => [one, one]), said.to), ask = asksOf(world).find((one) => fold(one.country) === fold(country.key || said.to));
  if (ask) { const answer = { yes: "sell", "for nothing": "give", no: "no" }[how]; return answer ? withAskAnswered(world, player, ask.id, answer === "give" && ["power", "metal"].includes(ask.kind) ? "sell" : answer, when) : no("Say yes, for nothing or no."); }
  const home = homeCalled(world, said.to), dig = choicesOf(world).open.find((one) => one.kind === "dig" && one.about === home.key); if (!dig) return no("Nothing from there is waiting for you.");
  const find = dig.finds.find((key) => bare(FINDS[key].name).replace(/^a /, "") === bare(said.say).replace(/^a /, "")); return withChoice(world, player, dig.id, find || "", when);
};
// (By their name, or by the place they are of: "Ares" for the people of Ares.)
const factionCalled = (world, name) => pickOf(factionsOf(world).flatMap((one) => { const called = factionName(world, one), of = "The people of "; return [{ key: one.id, name: called }, ...(called.startsWith(of) ? [{ key: one.id, name: called.slice(of.length) }] : [])]; }), name, "faction");
const toFaction = (world, said, { player, when }) => {
  const one = factionCalled(world, said.name); if (one.problem) return one;
  const answer = { give: "give", trade: "trade", refuse: "no" }[fold(said.do)]; if (answer) return withFactionAnswer(world, player, one.key, answer, when);
  return { present: withGift, "win back": withWonBack }[fold(said.do)]?.(world, player, one.key, when) || no("Say give, trade, refuse, present or win back.");
};
// (Goods by what they are today, or by their line: "titanium", "building".)
const toLiss = (world, said, { player, when }) => {
  const goods = goodsOfTrade(world, when.date).flatMap(({ key, name }) => [{ key, name }, { key, name: LINES.find((line) => line.key === key).name }]), good = (name) => amongst(goods, name).row?.key || "";
  return { trade: () => withLissTrade(world, player, { want: good(said.want), give: good(said.give) }, when), present: () => withLissPresent(world, player, when), sign: () => withLissTreaty(world, when), end: () => withoutLissTreaty(world, when) }[fold(said.do)]?.() || no("Say trade, present, sign or end.");
};
// --- His rare goods -------------------------------------------------------------------------------------------------------------------------------------
const loadsIn = (said) => Math.floor(Number(String(said.loads ?? "").replace(/[,\s]/g, "").replace(/loads?$/i, ""))) || 0;
// (Told when there was use, or enough to spare, for fewer than he said.)
const onlyOf = (done, many, most) => (done.problem || many <= most ? done : { ...done, more: `Only ${most} of ${many}: no more than that could be used` });
const oneOf = (names, countries, name) => { const land = landCalled(countries, name).key; return names.includes(land) ? { key: land } : pickOf(names.map((one) => ({ key: one, name: one })), name, "country that would"); };
const sow = (world, said, { when }) => {
  const at = placeCalled(world, said.world, when.date); if (at.problem) return at;
  const place = placeAt(at.key) ? at.key : ageOf(world).colonies.find((one) => one.id === at.key)?.place || "", many = loadsIn(said); return onlyOf(withSown(world, place, many, when), many, seedsFor(world, place, when.date));
};
const crystals = (world, said, { player, when }) => {
  const doing = fold(said.do), many = loadsIn(said); if (doing === "use") return onlyOf(withCrystals(world, player, many, when), many, crystalsFor(world, player, when.date));
  if (doing !== "build works") return no("Say build works or use.");
  // ("Sagittarius A*" loses its star at the end of a line.)
  const free = holesNear(world).filter(({ on }) => !on), hole = said.where || free.length !== 1 ? pickOf(HOLES.map(({ key, name }) => ({ key, name: name.replace("*", "") })), String(said.where || "").replace("*", ""), "black hole") : { key: free[0].hole.key }; return hole.problem ? hole : withCrystalWorks(world, player, hole.key, when);
};
// (By its whole name or the start of it. Two that are called the same are the same to him: the one with the best bid is sold.)
const relic = (world, said, { player, when, countries }) => {
  const plain = (name) => String(name ?? "").replace(/,/g, "").replace(/^an? /i, ""), all = relicsOf(world).map((one) => ({ ...one, called: plain(one.name) })), names = [...new Set(all.map(({ called }) => called))].map((called) => ({ key: called, name: called })), which = pickOf(names, plain(said.name), "relic of yours"); if (which.problem) return which;
  const same = all.filter(({ called }) => called === which.key), doing = fold(said.do);
  if (doing === "put away") return withRelicShown(world, (same.find(({ home }) => home) || same[0]).id, "", when);
  if (doing === "show") { const home = pickOf(showrooms(world).map(({ id, name }) => ({ key: id, name })), said.to, "home of yours"); return home.problem ? home : withRelicShown(world, (same.find((one) => !one.home) || same[0]).id, home.key, when); }
  if (doing !== "sell") return no("Say sell, show or put away.");
  const bids = same.flatMap(({ id }) => bidsFor(world, id, when.date).map((bid) => ({ ...bid, id }))).sort((a, b) => b.amount - a.amount), to = oneOf([...new Set(bids.map(({ key }) => key))], countries, said.to); if (to.problem) return to;
  return withRelicSold(world, player, bids.find(({ key }) => key === to.key).id, to.key, when);
};
const make = (world, said, { when }) => {
  const key = ["feast", "fuel"].find((one) => bare(WARES[one].name) === bare(said.what)), many = loadsIn(said); if (!key) return no("Say feast food or starlight fuel.");
  const can = canMake(world, key, when.date), done = many < 1 ? no("Say how many loads.") : withMade(world, key, many, when); return done.problem || many <= can ? done : { ...done, more: `Only ${can} of ${many}: you haven't more to spare` };
};
const feast = (world, said, { when }) => { const one = factionCalled(world, said.to); return one.problem ? one : withFeast(world, one.key, when); };
const fuel = (world, said, { when, countries }) => {
  const stop = fold(said.do) === "stop"; if (!stop && fold(said.do) !== "begin") return no("Say begin or stop.");
  const to = oneOf(stop ? fuelBuyers(world, when.date).map(({ country }) => country) : wantFuel(world, when.date), countries, said.to); return to.problem ? to : (stop ? withFuelStopped : withFuelSold)(world, to.key, when);
};
const DOES = Object.freeze({
  research, build, settle, split, spread, "run by": runBy, fleet: fleetTold, him: himself, name: named, answer: answered, faction: toFaction, liss: toLiss, sow, crystals, relic, make, feast, fuel,
  chart: (world, _said, { player, when }) => withChart(world, player, when),
  people: (world, said, { player, when }) => { const home = homeCalled(world, said.to); return home.problem ? no(home.problem) : asHome(world, home.key, when.date, (own, id) => { const done = withSettlers(own, player, { colony: id, many: numberOf(said.count || 10) }, when); return { ...done, more: done.on ? `There on ${dayIn(done.on)}` : "" }; }); },
  calling: (world, said, { when }) => { const home = homeCalled(world, said.colony); return home.problem ? no(home.problem) : asHome(world, home.key, when.date, (own, id) => (CALLINGS[fold(said.for)] ? withCalling(own, id, fold(said.for), when) : { problem: "Choose what it is for." })); },
  green: (world, said, { player, when }) => { const place = placeCalled(world, said.world, when.date), fleet = fleetWith(world, said.fleet, "builder", when.date); return place.problem || fleet.problem ? no(place.problem || fleet.problem) : sent(withOrder(world, player, fleet.key, { do: "green", to: placeAt(place.key) ? place.key : ageOf(world).colonies.find((one) => one.id === place.key)?.place || "" }, when), fleet.key, when.date); },
  sell: (world, said, { player, when, countries }) => { const to = landCalled(countries, said.to); return to.problem ? no(to.problem) : withSale(world, player, { country: to.key, what: fold(said.what), many: numberOf(said.count) }, when); },
  give: (world, said, { when, countries }) => { const to = landCalled(countries, said.to); return to.problem ? no(to.problem) : withGiven(world, to.key, said.tech, when); },
});
export const ORDER_NAMES = Object.freeze(Object.keys(DOES));

// ("Ares: farm begun, 3 times".)
const onceEach = (notes) => [...new Set(notes)].map((one) => { const many = notes.filter((each) => each === one).length; return many > 1 ? `${one}, ${many} times` : one; });
// All the orders in a text, one after another, each on what those before it left: { world, answers: [{ line, done, says }] }. `says`: what came of it, in
// the words of the history of changes, or the reason why not.
export const withOrders = (world, player, text, when, { countries = [] } = {}) => {
  let next = world;
  const answers = readOrders(text).map(({ line, order, said }) => {
    if (!Object.hasOwn(DOES, order)) return { line, done: false, says: "There is no such order." };
    const done = DOES[order](next, said, { player, when, countries });
    if (done.problem || !done.world) return { line, done: false, says: done.problem || "That can't be done." };
    const notes = onceEach(describeRecordChanges(next, done.world, { player }).notes), more = clean(done.more, 300); if (done.world === next || (!notes.length && !more)) return { line, done: true, says: "It is so already." };
    next = done.world; return { line, done: true, says: [...notes, more].filter(Boolean).map((one) => one.replace(/\.$/, "")).join(". ") + "." };
  });
  return { world: next, answers };
};
