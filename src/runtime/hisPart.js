/*! Open Historia — his part in a war © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "You never move a unit. You decide what you put in, and read how it went." (docs/integration/war-rework/plan.md, "What an order from you
// does"; HazePURPLEx, "pretty much yes to all", 2026-12-22.) He gives orders and never plays the war:
//
//   anybody                     helps a side: money, arms, food, people, by one of the four sizes
//   with robots or guards       sends his own, counted from his own records, never copied. They wear out and come home by themselves
//   whoever listens to him      tells a country's army to attack, hold or go home, to join a war, or its government to talk: where he
//                               leads the country, its leader is his, his say there is 60 or more, or the leader owes him, which spends it
//
// An order says what to TRY, and the war decides how it goes, from its next day. What an Action of his says happens, happens.
// Each waits on world.warOrders (warOrders.js) till the next time skip works out the day after it, and wars.js carries it out.
//
// By a line's named parts alone: his words are never read. Pure.
import { compareGameDates, diffGameDays, formatGameDateReadable } from "./gameDates.js";
import { normalizeCharacter } from "./character.js";
import { gripOf, LISTENS_AT } from "./grip.js";
import { withThe } from "./hisOffice.js";
import { peopleInPower } from "./inPower/known.js";
import { leaderOf, samePerson } from "./leadersChanged.js";
import { isPowerLine, readPowerLine, SIZES } from "./powerLines.js";
import { beforeLaunch, normalizeVentures } from "./ventures.js";
import { conditionWord } from "./warForces.js";
import { normalizeWarOrders } from "./warOrders.js";
import { isThere, isTold, leadsOf, liveWars, normalizeFight, sideIn } from "./wars.js";
import { workersOf } from "./workers.js";
import { buildTitle, countOf } from "./workshopRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const upper = (text) => text.replace(/^./, (first) => first.toUpperCase());
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);

// EVERY SIZE HERE IS A FIRST GUESS. How many thousand ordinary soldiers a size of help counts for.
export const HELP = Object.freeze({ small: 1, medium: 5, large: 20, huge: 60 });
// How many soldiers one machine of his is worth, by its size and its Mark; and one trained guard.
const MACHINE = { gadget: 0.1, robot: 10, machine: 60, giant: 400, colossus: 3000 };
const markWorth = (mark) => Math.min(5, 0.5 + (Number(mark) || 1) / 2);
const GUARD = 1.5;
const REST = 0.5; // what is his mends by, a day at home

// --- What he has to send ------------------------------------------------------------------------------------------------------
const wars = (world) => liveWars(world).map((war) => ({ ...war, fight: normalizeFight(war.fight) }));
const rowsOf = (war) => list(war.fight?.help || war.part);
// What of his is in a war or on its way: [{ war, side, by, what, thousands, from, force, condition, coming }].
export const partsOf = (world, { war: only = "", date = "" } = {}) => [
  ...wars(world).filter((war) => !only || war.id === only).flatMap((war) => rowsOf(war).filter((one) => one.his && !one.to && (!date || isThere(one, date))).map((one) => ({ ...one, war: war.id, country: leadsOf(war)[one.side] }))),
  ...normalizeWarOrders(world?.warOrders).filter((one) => ["help", "send"].includes(one.do) && (!only || one.war === only)).map((one) => ({ ...one, from: one.date, coming: true })),
];
// How worn they are: as they were when they came home, and a little better each day since.
const conditionOf = (world, id, date) => {
  const last = list(world?.wars).flatMap((war) => rowsOf({ ...war, fight: normalizeFight(war.fight) }).filter((one) => one.force?.id === id).map((one) => ({ condition: one.condition, home: one.to || (war.status === "ended" ? clean(war.endedDate) : "") })))
    .filter((one) => one.home).sort((a, b) => compareGameDates(a.home, b.home)).at(-1);
  return last ? Math.min(100, Math.round(last.condition + REST * Math.max(0, diffGameDays(last.home, date) || 0))) : 100;
};
// [{ kind, id, name, count, free, each, condition }]: his robots that work, and the guards of a security firm of his. `each`: soldiers.
export const forcesOf = (world, { date = "" } = {}) => {
  const away = (id) => partsOf(world).filter((one) => one.force?.id === id).reduce((sum, one) => sum + one.force.count, 0);
  const row = (kind, id, name, count, each) => ({ kind, id, name, count, free: Math.max(0, count - away(id)), each, condition: conditionOf(world, id, date) });
  return [
    ...workersOf(normalizeCharacter(world?.character)).filter((build) => build.status === "ready" && !build.companion).map((build) => row("robots", build.id || build.name, build.name, countOf(build), (MACHINE[build.size] ?? MACHINE.robot) * markWorth(build.mark))),
    ...normalizeVentures(world?.ventures).ventures.filter((venture) => venture.kind === "security" && !beforeLaunch(venture) && venture.stage !== "closed" && venture.staff > 0).map((venture) => row("guards", venture.id || venture.name, venture.name, Math.round(venture.staff), GUARD)),
  ];
};

// --- Whose army does as he says -------------------------------------------------------------------------------------------------
// { how: leads | his | owes | grip, leader, card } or { how: "", leader, value }.
export const saysIn = (world, country, { date = "", beats = [], player = "" } = {}) => {
  const people = peopleInPower(world, country, { date, beats }), grip = gripOf(world, country, { date, beats, player, people }), name = leaderOf(world, country).name, leader = people.find((one) => samePerson(one.name, name));
  const how = grip.leads ? "leads" : leader?.his ? "his" : grip.value >= LISTENS_AT ? "grip" : leader?.owes ? "owes" : "";
  return { how, leader: name || "Its leader", card: leader?.card || "", value: grip.value };
};
const spent = (world, id) => ({ ...world, circle: { ...world.circle, people: list(world.circle?.people).map((card) => { if (card.id !== id) return card; const { owes: _owed, ...rest } = card; return rest; }) } });

// --- One order of his ----------------------------------------------------------------------------------------------------------
// The countries of the map by their exact names; "" for one it hasn't.
const countryOn = (world, name) => { const wanted = fold(name); return wanted ? Object.values(world?.regionOwnershipOverrides || {}).find((owner) => fold(owner) === wanted) || "" : ""; };
const warNamed = (world, row) => {
  const live = liveWars(world), by = fold(row.war), of = row.country || row.beside;
  return live.find((war) => fold(war.id) === by || fold(war.title) === by) || (of && live.filter((war) => sideIn(war, of) >= 0).length === 1 ? live.find((war) => sideIn(war, of) >= 0) : null) || (live.length === 1 && !by ? live[0] : null);
};
const SAID = { attack: "will attack", hold: "will hold where it is", leave: "is coming home" };
const newId = (orders, date) => { let at = orders.length + 1; while (orders.some((one) => one.id === `order-${date}-${at}`)) at += 1; return `order-${date}-${at}`; };
const wholeOf = (value, all) => (/^(all|every|everything|everyone|the lot)?$/i.test(clean(value)) ? all : Math.max(0, Math.round(Number(clean(value).replace(/[,\s]/g, "")) || 0)));

// { do: help | send | home | attack | hold | leave | join | talk, war, country, name, count, what, size, place, beside, as }
// → { world, note } or { world, problem }.
export const withWarOrder = (world, row, { date = "", player = "", beats = [] } = {}) => {
  const no = (problem) => ({ world, problem }), orders = normalizeWarOrders(world?.warOrders), who = clean(row.do).toLowerCase();
  const put = (next, order, note) => {
    const twin = normalizeWarOrders([{ id: "x", date, ...order }])[0];
    // (The same thing told twice is one.)
    if (!twin || orders.some((one) => JSON.stringify({ ...one, id: "x" }) === JSON.stringify(twin))) return { world };
    // A new word to the same army takes the place of the last.
    const kept = ["attack", "hold", "leave", "join", "talk"].includes(order.do) ? orders.filter((one) => !(one.war === order.war && same(one.country, order.country) && ["attack", "hold", "leave", "join", "talk"].includes(one.do))) : orders;
    return { world: { ...next, warOrders: [...kept, { ...twin, id: newId(orders, date) }] }, note };
  };
  if (who === "home") {
    const parts = partsOf(world).filter((one) => one.force && (!clean(row.name) || same(one.force.name, row.name) || same(one.force.id, row.name)));
    if (!parts.length) return no(clean(row.name) ? `${clean(row.name)} isn't in any war.` : "Nothing of yours is in any war.");
    const left = orders.filter((one) => !(one.do === "send" && parts.some((part) => part.coming && part.id === one.id)));
    const back = parts.filter((one) => !one.coming).map((one, at) => ({ id: `${newId(left, date)}-${at}`, date, war: one.war, do: "home", force: one.force }));
    return { world: { ...world, warOrders: normalizeWarOrders([...left, ...back]) }, note: `${[...new Set(parts.map((one) => one.what))].join(", ")}: coming home` };
  }
  const war = warNamed(world, row);
  if (!war) return no(`There's no war called "${clean(row.war) || clean(row.country) || "?"}".`);
  const told = isTold(war);
  if (told && !["help", "send"].includes(who)) return no(`${upper(war.title)} is the story's to tell, so no army in it takes an order: write what happens as an Action.`);
  const country = countryOn(world, row.country) || clean(row.country), side = sideIn(war, country);
  if (["help", "send"].includes(who)) {
    if (side < 0) return no(`${country || "Nobody"} is on neither side of ${war.title}.`);
    // (A side with no country on the map is no government to send anything to.)
    if (!countryOn(world, country)) return no(`${country} isn't a country on the map: write what you do for them as an Action.`);
    const by = clean(row.as) || player;
    if (who === "help") {
      const what = clean(row.what) || clean(row.why) || "Help", size = SIZES.includes(row.size) ? row.size : "small";
      return put(world, { war: war.id, do: "help", country, by, what, thousands: HELP[size] }, `${war.title}: ${what} for ${withThe(country)}`);
    }
    const force = forcesOf(world, { date }).find((one) => same(one.name, row.name) || same(one.id, row.name));
    if (!force) return no(`You have nobody called "${clean(row.name) || "?"}" to send: robots that work, or the guards of a security firm.`);
    const count = Math.min(force.free, wholeOf(row.count, force.free));
    if (!count) return no(`${force.name}: ${force.count === 1 || force.free === 0 ? "already away" : "nobody to send"}.`);
    const what = force.count === 1 ? force.name : `${count.toLocaleString("en-GB")} ${force.kind === "guards" ? `guards of ${force.name}` : force.name}`;
    return put(world, { war: war.id, do: "send", country, by, what, thousands: (count * force.each) / 1000, condition: force.condition, force: { kind: force.kind, id: force.id, name: force.name, count } }, `${what}: off to ${war.title}, beside ${withThe(country)}`);
  }
  if (![...Object.keys(SAID), "join", "talk"].includes(who)) return no(`An army can attack, hold, leave, join or talk, not "${who || "?"}".`);
  if (!country || !countryOn(world, country)) return no(`"${clean(row.country) || "?"}" isn't a country on the map.`);
  const lead = leadsOf(war)[side], friend = side < 0 && normalizeFight(war.fight)?.came.some((one) => same(one.who, country));
  if (who === "join" ? side >= 0 || friend : side < 0 && !friend) return no(who === "join" ? `${upper(withThe(country))} is in it already.` : `${upper(withThe(country))} isn't in ${war.title}.`);
  if (who === "talk" && !same(lead, country)) return no(`Only ${leadsOf(war).map(withThe).join(" or ")} can ask for peace.`);
  const beside = who === "join" ? leadsOf(war)[Math.max(0, sideIn(war, countryOn(world, row.beside) || clean(row.beside)))] : "";
  if (who === "join" && sideIn(war, countryOn(world, row.beside) || clean(row.beside)) < 0) return no(`Say which side ${withThe(country)} comes in on.`);
  const says = saysIn(world, country, { date, beats, player });
  if (!says.how) return no(`${says.leader} doesn't do what you ask yet: your say in ${withThe(country)} is ${says.value} of 100, and it takes ${LISTENS_AT}, or their owing you one.`);
  const next = says.how === "owes" && says.card ? spent(world, says.card) : world;
  const name = upper(withThe(country)), will = who === "join" ? `is coming in beside ${withThe(beside)}` : who === "talk" ? "will ask for peace" : SAID[who];
  return put(next, { war: war.id, do: who, country, ...(beside ? { beside } : {}), ...(SIZES.includes(row.size) ? { size: row.size } : {}), ...(clean(row.place) ? { place: clean(row.place) } : {}) }, `${war.title}: ${name} ${will}${says.how === "owes" ? `. ${says.leader} owed you one, and now doesn't` : ""}`);
};

// The chief Advisor's reply: its [ARMY] lines carried out and taken out, and what came to nothing said. { world, changed, notes, reply }
export const fileArmyReply = (world, reply, options = {}) => {
  const lines = String(reply ?? "").split("\n"), mine = (line) => isPowerLine(line) && readPowerLine(line).kind === "army";
  if (!lines.some(mine)) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  let next = world;
  const notes = [], missed = [];
  for (const line of lines.filter(mine)) {
    const done = withWarOrder(next, readPowerLine(line), options);
    next = done.world;
    if (done.note) notes.push(done.note);
    if (done.problem) missed.push(done.problem);
  }
  const left = lines.filter((line) => !mine(line)).join("\n").trimEnd();
  return { world: next, changed: next !== world, notes, reply: missed.length ? `${left}${left ? "\n\n" : ""}${[...new Set(missed)].join(" ")}` : left };
};

// --- In words -----------------------------------------------------------------------------------------------------------------
const ORDERED = { attack: "told to attack", hold: "told to hold", leave: "told to come home", join: "told to come in", talk: "told to ask for peace" };
// His part in one war, for its page, the map and the story: [{ id, text, side, since, word, coming, force }].
export const partIn = (world, war, { date = "" } = {}) => [
  ...partsOf(world, { war: war.id, date }).map((one) => ({ text: one.what, country: one.country, since: one.from, word: one.coming ? "on the way" : one.force ? conditionWord(one.condition) : "", coming: Boolean(one.coming), force: one.force || null })),
  ...normalizeWarOrders(world?.warOrders).filter((one) => one.war === war.id && ORDERED[one.do]).map((one) => ({ text: ORDERED[one.do], country: one.country, since: one.date, word: "", coming: true, force: null, order: one.do })),
];
// i18n-ignore: the model's own data, never shown.
export const partText = (world, war, { date = "" } = {}) => partIn(world, war, { date }).map((one) => (one.order ? `${one.country}'s army ${one.text} on his word` : `${one.text} beside ${one.country} since ${formatGameDateReadable(one.since, "D MMMM") || one.since}${one.word ? `, ${one.word}` : ""}`)).join("; ");
// What the Advisor may write for him, where a war is on that the game works out: what he can do in one today, and how it is said.
// i18n-ignore: the model's instructions, never shown.
// `room`: how many characters are left for it of what he agreed the wars may take (war-rework/plan.md: 1,770 in an Advisor message).
export const armyGrammar = (world, { date = "", player = "", beats = [], home = "", room = 900 } = {}) => {
  const on = wars(world).filter((war) => war.fight), told = wars(world).filter(isTold);
  if (!on.length && !told.length) return "";
  const own = forcesOf(world, { date }).filter((one) => one.free > 0).slice(0, 6), gone = partsOf(world).some((one) => one.force);
  const asked = [...new Set([home, ...on.flatMap(leadsOf)].filter(Boolean))].slice(0, 8).filter((country) => saysIn(world, country, { date, beats, player }).how);
  const lines = [
    "Help he sends in this chat: [ARMY] do: help | war: <its name> | country: <whose side> | what: <money, arms, food or people> | size: <small, a thousand men's worth; medium, 5; large, 20; huge, 60>. What it costs him is a line of its own.",
    own.length ? `His own he can send: ${own.map((one) => `${one.name} (${one.free})`).join(", ")}. [ARMY] do: send | war: … | country: <whose side> | name: … | count: …${gone ? "" : ". They come home worn, never lost."}` : "",
    gone ? "[ARMY] do: home | name: <which of his>" : "",
    asked.length ? `Armies that do as he says: ${asked.join(", ")}. [ARMY] do: <attack, hold, leave, join or talk (asks for peace)> | war: … | country: <whose army> | beside: <joining: whose side> | size: <how much of its army>.` : "",
    told.length ? `Told by the story, and open to help and what is his alone: ${told.map((war) => war.title).join(", ")}.` : "",
    "Only on his own word, and it is what they try: the next time skip tells how it goes. A war begun or ended, or a place taken, is an Action of his.",
  ].filter(Boolean);
  // (Short of room, the wars the story tells go first: he can name one himself.)
  const kept = lines.join("\n").length <= room ? lines : lines.filter((line) => !line.startsWith("Told by the story"));
  return kept.join("\n");
};
