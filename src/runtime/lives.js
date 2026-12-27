/*! Open Historia — his three lives, and the years he remembers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Warlord is about … conquest of nations, architect is about … creating dynasties to build a shadow cult with smarts and paragon is about
// pretending to be good but being a fraud with Sophie, each is linked to a mirror" (HazePURPLEx, 2026-12-24 03:48;
// docs/integration/three-lives/README.md). The three ledgers kept a great deal and said nothing of what each life is for. Here, for each,
// from records the game has already: how far he is, by one plain count; what else counts; what counted lately; and the deeds that are its
// own, each in words he can change before they become an Action of his. And the years to come, as a man who has lived them once knows them.
//
// Nothing is saved, no number here changes anything, and the AI is sent none of it. A woman he can choose is one a scene may be with
// (sceneGate.js): grown, by the records, and nobody who truly lives. Pure.
import { ageAt } from "./affairs.js";
import { isStranger } from "./circle.js";
import { compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { futureKnowledgeOf } from "./foresight.js";
import { REACHES, knownWomen, nightsCount, nightsOf, normalizeHousehold } from "./household.js";
import { COUNTRIES_WITH_A_CAST } from "./inPower/index.js";
import { countriesHeLeads, leaderOf } from "./leadersChanged.js";
import { mirrorsOf } from "./mirrors.js";
import { pathsOf } from "./pathOrders.js";
import { withoutFamily } from "./people.js";
import { withThe } from "./hisOffice.js";
import { historyOfCountry } from "./regions/his/historyChanged.js";
import { sceneGate } from "./sceneGate.js";
import { DOORS, openDoors, womenOf } from "./theWeb.js";
import { conquestsOf, doubleLifeOf } from "./threeForms.js";
import { VOTES } from "./votes.js";
import { leadsOf } from "./wars.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
export const LIVES = Object.freeze(["warlord", "architect", "paragon"]);

// How far he is: [from this many, what he is by then].
const STEPS = Object.freeze({
  warlord: [[0, "A soldier"], [1, "A ruler"], [3, "A conqueror"], [10, "An emperor"], [50, "Master of the world"]],
  architect: [[0, "Nobody has heard of you"], [1, "A friend in the right place"], [3, "The hand behind them"], [6, "They all answer to you"]],
  paragon: [[0, "A good man, they say"], [1, "A name people know"], [5, "Loved"], [20, "A saint"], [60, "The man the world loves"]],
});
const farOn = (life, count) => {
  const steps = STEPS[life], at = steps.findLastIndex(([from]) => count >= from), next = steps[at + 1] || null;
  return { word: steps[at][1], next: next && { word: next[1], at: next[0] }, share: next ? Math.round((100 * (count - steps[at][0])) / (next[0] - steps[at][0])) : 100 };
};
const RISING = new Set(["released", "spreading", "changed the world"]);

// --- Each life by its count --------------------------------------------------------------------------------
const warlord = (world, { date, player }) => {
  const nations = countriesHeLeads(world, player), women = conquestsOf(world), h = normalizeHousehold(world?.household), nights = nightsOf(h);
  const rivals = list(world?.character?.rivals), wars = list(world?.wars).filter((war) => war?.own === true);
  const lately = [
    ...wars.map((war) => ({ date: war.endedDate || war.startedDate, what: war.title, to: { kind: "place", name: leadsOf(war)[1] } })),
    ...rivals.flatMap((rival) => list(rival.stages).slice(-1).map((stage) => ({ date: stage.date, what: rival.name, say: stage.status }))),
  ];
  return { count: nations.length, nations, lately, also: [["nights", nightsCount(h)], ["women", women.length], ["month", nights.filter((night) => isGameDate(night.date) && isGameDate(date) && diffGameDays(night.date, date) >= 0 && diffGameDays(night.date, date) < 30).length]] };
};
const architect = (world, { date }) => {
  const h = normalizeHousehold(world?.household), web = womenOf(world), onWeb = (name) => web.some((her) => same(her.name, name)), lovers = h.lovers.filter((lover) => (lover.voice === "architect" || onWeb(lover.name)) && lover.status !== "ended"), doors = pathsOf(world).access;
  // (A door counts once a woman of his web opens it; what a family reached before there was a web still does.)
  const open = new Set(openDoors(world).map((one) => one.door)), reach = Object.keys(DOORS).filter((kind) => open.has(kind) || lovers.some((lover) => list(lover.reach).includes(kind)));
  const theirs = new Set(lovers.map((lover) => lover.id)), children = h.children.filter((child) => theirs.has(child.affair) || lovers.some((lover) => same(lover.name, child.mother)) || child.path);
  const lately = [
    ...pathsOf(world).orders.filter((order) => order.kind === "network" && order.status === "complete").map((order) => ({ date: order.due || order.date, what: order.target, say: order.result || "" })),
    ...children.map((child) => ({ date: child.born, what: child.name || child.mother, say: child.path || "", child: true, to: { kind: "family" } })),
    ...web.filter((her) => her.on).map((her) => ({ date: her.on, what: her.name, say: "On your web", to: { kind: "person", id: her.card.id, name: her.name } })),
    ...lovers.flatMap((lover) => list(lover.stages).slice(-1).map((stage) => ({ date: stage.date, what: lover.name, say: stage.why || stage.status, to: { kind: "person", name: lover.name } }))),
  ];
  return { count: reach.length, reach, lately, doors: doors.map((door) => door.target), houses: lovers,
    also: [["web", web.length], ["houses", lovers.filter((lover) => lover.cheatingOn || !onWeb(lover.name)).length], ["children", children.length], ["placed", children.filter((child) => child.path).length]], children: children.map((child) => ({ name: child.name, path: child.path || "", age: ageAt(child.born, date, child) })) };
};
const paragon = (world) => {
  const h = normalizeHousehold(world?.household), gifts = list(world?.character?.gifts), movements = list(world?.character?.movements);
  const countries = [...new Map([...gifts.filter((gift) => RISING.has(gift.status)).flatMap((gift) => list(gift.adoptedBy)), ...movements.flatMap((movement) => list(movement.countries).map((one) => one.name))].map((name) => [fold(name), clean(name)])).values()].filter(Boolean);
  // What nobody is to know, by the records that are kept secret: what he told somebody and then did, a child brought up as another man's, a
  // cult that is hidden, an affair her husband knows nothing of, the money Sophie is putting away.
  const hidden = [
    ...doubleLifeOf(world).filter((entry) => entry.since.length).map((entry) => ({ kind: "word", name: entry.name, what: entry.what })),
    ...h.lovers.filter((lover) => lover.cheatingOn && lover.status === "ongoing" && lover.partnerKnows !== "knows").map((lover) => ({ kind: "affair", name: lover.name, what: lover.cheatingOn })),
    ...h.children.filter((child) => child.secret && child.raisedBy).map((child) => ({ kind: "child", name: child.name || child.mother, what: child.raisedBy })),
    ...h.cults.filter((cult) => cult.secret).map((cult) => ({ kind: "cult", name: cult.name, what: "" })),
    ...mirrorsOf(world).filter((mirror) => mirror.hidden > 0 && mirror.husband && !mirror.husband.left && mirror.knows === "yes").map((mirror) => ({ kind: "money", name: mirror.name, what: mirror.husband.name })),
  ];
  const lately = [...gifts.map((gift) => [gift, { kind: "gift" }]), ...movements.map((movement) => [movement, { kind: "movement" }])].flatMap(([one, more]) => list(one.stages).slice(-1).map((stage) => ({ date: stage.date, what: one.name, say: stage.status, ...more })));
  return { count: countries.length, countries, hidden, lately, also: [["gifts", gifts.filter((gift) => RISING.has(gift.status)).length], ["movements", movements.length], ["hidden", hidden.length]] };
};

// { life, count, word, next: { word, at } | null, share (0 to 100, to the next step), also: [[key, number]], lately: [{ date, what, say, to }], her }
export const lifeOf = (has, life, { date = "", player = "" } = {}) => {
  const world = has || {};
  const own = (life === "warlord" ? warlord : life === "architect" ? architect : paragon)(world, { date, player });
  const her = mirrorsOf(world).find((mirror) => mirror.form === life) || null;
  return { life, ...own, ...farOn(life, own.count), her,
    lately: own.lately.filter((row) => isGameDate(row.date) && clean(row.what) && (!isGameDate(date) || compareGameDates(row.date, date) <= 0)).sort((a, b) => compareGameDates(b.date, a.date)).slice(0, 4) };
};

// --- The deeds that are its own -----------------------------------------------------------------------------
// Each: { key, pick: [[value, name]], and: [[value, name]] for a second choice, words(value, second) } in his own words, for the box on Plan,
// or `to(value)`, a page where it is done. One with nothing to choose from has no `pick` to press. (The words are the player's, sent as an
// Action exactly as he leaves them.)
const REACH_SAID = Object.freeze({ money: "the banks", politics: "politics", police: "the police", media: "the papers and television", business: "the big companies", crime: "the underworld" });
export const deedsOf = (has, life, { date = "", player = "" } = {}) => {
  const world = has || {};
  const now = lifeOf(world, life, { date, player }), her = now.her?.back && now.her.knows === "yes" ? now.her.name : "";
  // (By their records, for every deed that is with somebody or about an affair: grown, nobody who truly lives, nobody of his family.)
  const may = (name) => sceneGate(world, [name], { date }).ok;
  // (Nor anybody he hasn't met, B-549.)
  const strangers = () => new Set(list(world?.circle?.people).filter(isStranger).map((person) => person.name));
  const women = () => { const not = strangers(); return withoutFamily(knownWomen(world?.household), world?.circle).filter((name) => !not.has(name) && may(name)).map((name) => [name, name]); };
  // (Where he lives and the countries the game keeps whole first, then the rest by name.)
  const nations = () => {
    const holds = world?.regionOwnershipOverrides ? new Set(Object.values(world.regionOwnershipOverrides)) : null, first = [clean(world?.person?.home), ...COUNTRIES_WITH_A_CAST];
    const all = Object.keys(world?.politicalActors?.byPolity || {}).filter((name) => (!holds || holds.has(name)) && !list(now.nations).some((one) => same(one, name))).sort((a, b) => a.localeCompare(b));
    return [...new Set([...first.filter((name) => all.includes(name)), ...all])].map((name) => [name, name]);
  };
  if (life === "warlord") return [
    { key: "nation", pick: nations(), to: (country) => ({ screen: "power", place: country, tab: "standing", way: "take" }) },
    { key: "enemy", pick: list(world?.character?.rivals).filter((rival) => !["broken", "bowed", "ended"].includes(rival.status)).map((rival) => [rival.name, rival.name]),
      words: (name) => `I go to war with ${name}. ${her ? `${her} plans it with me, and we don't` : "I don't"} stop until they kneel.` },
    { key: "night", pick: women(), words: (name) => `Tonight I go to ${name}, and I say what I want.` },
  ];
  // (Opening a door and helping her up are done on his web: theWeb.js.)
  if (life === "architect") return [
    { key: "place", pick: now.children.filter((child) => child.name && !child.path).map((child) => [child.name, child.name]), and: REACHES.map((kind) => [kind, REACH_SAID[kind]]),
      words: (name, kind) => `I see to it that ${name} grows up among the right people, and one day belongs in ${REACH_SAID[kind]}.` },
  ];
  return [
    { key: "give", pick: list(world?.character?.gifts).filter((gift) => gift.status === "made").map((gift) => [gift.name, gift.name]), words: (name) => `I give ${name} to the world, free, and the cameras are there when I do it.` },
    { key: "seen", pick: nations(), words: (country) => `I go to ${withThe(country)} and do some good where everybody can see it.${her ? ` ${her} is beside me, smiling.` : ""}` },
    { key: "bury", pick: now.hidden.map((one, at) => (["word", "affair"].includes(one.kind) && !may(one.name) ? null : [String(at), one.kind === "cult" ? one.name : one.kind === "child" ? `${one.name}, brought up by ${one.what}` : one.kind === "money" ? `${one.name}'s money` : one.name])).filter(Boolean),
      words: (at) => { const one = now.hidden[Number(at)]; return one ? `${her ? `${her} and I make` : "I make"} sure nobody ever finds out about ${one.kind === "cult" ? one.name : one.kind === "child" ? `${one.name}, whom ${one.what} is bringing up` : one.kind === "money" ? `the money ${one.name === her ? "she" : one.name} is putting away` : `${one.name} and me`}.` : ""; } },
  ];
};

// --- The years to come ---------------------------------------------------------------------------------------
// What the calendar has ahead (`beats`: the world's own events, gameFeatures.js), as he remembers it: [{ id, date, title, text, days,
// vote }], the next first, `vote` the one it is the end of. Nothing for a man who has not lived them (foresight.js). What the calendar says to the AI beside them is left out.
export const yearsAhead = (world, beats, { date = "", days = 366 } = {}) => {
  if (!isGameDate(date) || !futureKnowledgeOf(world, { now: date }).known) return [];
  return list(beats).filter((beat) => isGameDate(beat?.date) && diffGameDays(date, beat.date) > 0 && diffGameDays(date, beat.date) <= days && clean(beat.title))
    .map((beat) => ({ id: beat.id, date: beat.date, title: clean(beat.title), text: clean(String(beat.text ?? "").replace(/\[[^\]]*\]/g, "")), days: diffGameDays(date, beat.date), ...(VOTES.some((vote) => vote.beats[beat.id]) ? { vote: VOTES.find((vote) => vote.beats[beat.id]).id } : {}) }))
    .sort((a, b) => compareGameDates(a.date, b.date) || a.title.localeCompare(b.title));
};
// Where the world has left the history he knows, country by country, the furthest first: [{ country, value, why }].
export const changedSoFar = (world, { date = "" } = {}) => {
  if (!isGameDate(date) || !futureKnowledgeOf(world, { now: date }).known) return [];
  return Object.keys(world?.politicalActors?.byPolity || {}).map((country) => { const why = historyOfCountry(world, country, date); return { country, value: why.reduce((sum, one) => sum + one.by, 0), why: why.map((one) => one.what), leader: why.length ? leaderOf(world, country).name : "" }; })
    .filter((row) => row.value > 0).sort((a, b) => b.value - a.value || a.country.localeCompare(b.country));
};
// What he writes when he means to use one, for him to finish.
export const wordsFor = (beat, said) => `I know what's coming: ${beat.title}, on ${said}. Before it does, I `;
