/*! Open Historia — the galaxy Advisor: all it is told © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It has a chat of its own, from the day his galaxy is open (galaxy.js galaxyOpen), and is told three things and nothing else: these rules, the game's own
// count of what is his up there on the day he asks (never longer than SHEET_MOST), and what the two of them have said. The Advisor he has knows nothing of
// it, and has not a word more for it. What it writes in its lines is done by orders.js. Pure. i18n-ignore: model instructions.
import { coined, creditsShort, creditsWhole } from "../coins.js";
import { fortuneOf } from "../purse.js";
import { clean, fold } from "../atWork.js";
import { diffGameDays } from "../../gameDates.js";
import { AGE_ENGINES, ENGINES } from "../orbits.js";
import { placeAt, placeName, placeSaid } from "../places.js";
import { choicesOf, choiceSaid, FINDS } from "./choices.js";
import { CALLINGS, coloniesOf, freePlots } from "./colony.js";
import { creditWorth, spaceHolds } from "./credits.js";
import { TOLD } from "./dials.js";
import { COUNT_MOST, FACTION_ORDER, factionsCount } from "./factionsTold.js";
import { lissCount, LISS_ORDER } from "./lissTold.js";
import { fleetAt, fleetsOf, orderSaid, priceOfShip, SHIP_KEYS, SHIPS, shipsSaid } from "./fleets.js";
import { goodsCount, GOODS_ORDERS } from "./goodsTold.js";
import { galaxySum, REGION_COUNT, regionName, regionsOf, sendsOn, towardsSaid } from "./galaxy.js";
import { barsOf, canGreen, greenOn, stageOfWorld } from "./green.js";
import { himOn } from "./him.js";
import { knows } from "./knows.js";
import { monthOfAge } from "./money.js";
import { dayIn } from "./orders.js";
import { runnerSaid } from "./people.js";
import { governorSaid, postSaid, sectorPost } from "./governed.js";
import { asksOf, askSaid } from "./programmes.js";
import { ageOf } from "./record.js";
import { factionsOf, leftWith } from "./theirs.js";
import { bestEngine, roadOn, whereSaid } from "./roads.js";
import { STARS, worldsRound } from "./stars.js";
import { deedLacking } from "./deeds.js";
import { ageTechs, dayOf, treeOf, wayTo } from "./tree.js";
import { FIRST } from "./techs.js";
import { vaultSince } from "./vault.js";
import { bigFirst, OF_BATTLES, OF_CREW, OF_CRIMES, OF_FACTIONS, OF_OTHERS, OF_FOOT, OF_RIVALS, OF_WEAPONS, OF_WORKS } from "./whatHappened.js";

export const SHEET_MOST = 1370, ABOUT_MOST = 600;

// --- Its rules ----------------------------------------------------------------------------------------------------------------------------------
// `name`: whoever is his Advisor in this game.
export const rulesFor = (name = "", { factions = false, goods = false, liss = false } = {}) => `You are ${name ? `${name}, his Advisor` : "his Advisor"}, and here you do one thing: help him run what he has among the stars. His life on Earth has a chat of its own: if he asks about it, say so in one line and leave it there.
Talk plainly, in short sentences, like somebody good at the job who works for him. Lead with the answer. No lectures, no lists of options he didn't ask for.
The count below is the game's own and always right. Never make up a world, a fleet, a number or a date that isn't on it. If he asks for what isn't there, say what it would take, as far as you are told.
What he orders happens as he says it: write its line at once, and say in one short sentence what you have ordered. The game does it and puts under your answer what came of it, with the day and the cost, or why it couldn't be done. Ask only when an order could mean two different things. A question, a plan or a "what if" changes nothing: write no line.
Never order anything he didn't ask for. If something is waiting for him you may say so once, in a sentence.
One line for each order, after what you say, with only the parts it needs and names as on the count:
[SPACE] research | tech: <name> | stop: <name> | spend: stopped, little, normal or full
[SPACE] build | what: <district, ship, gate or door> | where: <colony, star or region> | count: <n> | for: <fleet>
[SPACE] settle | world: <name> | fleet: <name> | call it: <new name>
[SPACE] people | to: <colony> | count: <n>
[SPACE] calling | colony: <name> | for: factory, farm, science, fortress, paradise or trade
[SPACE] run by | what: <colony, fleet or region> | who: <person, robots or nobody>
[SPACE] green | world: <name> | fleet: <name>
[SPACE] fleet | name: <name> | do: go, trade, carry people, make green, fight, guard, stand over, carry help, come home, wait or join | from: <place> | to: <place, country or fleet> | war: yes (only if he said to begin one)
[SPACE] split | fleet: <name> | ships: <n> <ship>, <n> <ship> | call it: <new name>
[SPACE] him | go: <place, flagship or home> | with: <people> | stay: <days, or live there>
[SPACE] spread | towards: <region, great place, everywhere or stop>
[SPACE] name | what: <colony, fleet, region or sea of a world> | call it: <new name>
[SPACE] sell | what: power or metal | to: <country> | count: <n>
[SPACE] give | tech: <name> | to: <country>
[SPACE] answer | to: <country or colony that asks> | say: yes, for nothing, no, or the find to dig first${factions ? `\n${FACTION_ORDER}` : ""}${goods ? `\n${GOODS_ORDERS}` : ""}${liss ? `\n${LISS_ORDER}` : ""}
Districts: homes, farm, water, power, mine, works, laboratory, shipyard, port, garrison, park, air works. Ships: Scout, Freighter, Builder, Cruiser, Ark, Flagship.
The people in charge are people in his life: say what they have done, never what they feel.`;

// --- The count ------------------------------------------------------------------------------------------------------------------------------------------
const short = (value, places = 2) => { const n = Math.abs(value), at = [[1e12, "tn"], [1e9, "bn"], [1e6, "m"], [1e4, "k"]].find(([size]) => n >= size); return at ? `${Number((n / at[0]).toPrecision(places))}${at[1]}` : Math.round(n).toLocaleString("en-GB"); };
const pounds = coined((value) => value >= 1e15 ? `${Math.round(value / 1e12).toLocaleString("en-GB")}tn` : short(value, 3)), some = (value, one, many = `${one}s`) => `${short(value)} ${value === 1 ? one : many}`, and = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "");
const dayOn = (on, date) => { const said = dayIn(on); return on.slice(0, 4) === date.slice(0, 4) ? said.slice(0, -5) : said; };
const lower = (text) => text.slice(0, 1).toLowerCase() + text.slice(1);
const few = (rows, most) => { const left = rows.length - most; return left > 0 ? `${rows.slice(0, most).join(", ")} and ${left} more` : and(rows); };
const nothingToDo = (world, fleet, date) => !fleet.order && fleetAt(world, fleet.id, date).state === "port";

const coloniesSaid = (world, date, { colonies, names }, factions) => {
  const all = coloniesOf(world, date).filter((one) => !one.moon && (!factions || !leftWith(world, one.id))).sort((a, b) => b.people - a.people); if (!all.length) return "";
  const greenOf = (place) => { if (!canGreen(place, world)) return ""; const now = greenOn(world, place, date), { key } = stageOfWorld(barsOf(world, place, date)); return `${key === "dead" ? "" : `, ${lower(now.stage.name)}`}${now.next && now.on ? `, ${lower(now.next.name)} by ${now.on.slice(0, 4)}` : ""}`; };
  const full = all.slice(0, colonies).map((one) => { const free = freePlots(world, one, date).length, going = one.plots.filter((plot) => plot.on > date).length; return `${one.name}${placeName(one.place) === one.name ? "" : ` (${placeSaid(one.place)})`}, ${short(one.people)}${one.calling ? `, ${lower(CALLINGS[one.calling].name)}` : ""}, ${governorSaid(world, one.place) || "nobody"}${greenOf(one.place)}${free ? `, ${some(free, "free plot")}` : ", no free plot"}${going ? `, ${going} being built` : ""}`; });
  const rest = all.slice(colonies);
  return `Colonies (world, people, what for, who runs it, how green): ${full.join("; ")}.${rest.length ? ` ${full.length ? "Smaller" : "They are"}: ${few(rest.map((one) => one.name), names)}.` : ""}`;
};
const fleetSaid = (world, one, date) => { const now = fleetAt(world, one.id, date), moving = now.state === "flying" || now.state === "loading"; return `${one.name}, ${shipsSaid(one.ships)}${one.lead ? `, ${runnerSaid(world, one.lead)}` : ""}, ${one.order ? lower(orderSaid(world, one.order)) : "nothing to do"}${moving ? `, at ${whereSaid(world, now.state === "flying" ? now.to : now.next)} ${dayOn(now.due, date)}` : one.order && now.over ? "" : `, at ${whereSaid(world, now.from)}`}`; };
const fleetsSaid = (world, date, { fleets, names }) => {
  const size = (one) => SHIP_KEYS.reduce((sum, key) => sum + (one.ships[key] || 0) * SHIPS[key].price, 0), all = [...fleetsOf(world)].sort((a, b) => Number(nothingToDo(world, b, date)) - Number(nothingToDo(world, a, date)) || size(b) - size(a)); if (!all.length) return "Fleets: none.";
  const rest = all.slice(fleets); return `Fleets: ${all.slice(0, fleets).map((one) => fleetSaid(world, one, date)).join("; ")}.${rest.length ? ` Others: ${few(rest.map((one) => one.name), names)}.` : ""}`;
};
// (Of the 65 alone: what came after, on Earth and in space, is told to nobody.)
const OURS = new Set(FIRST.map(({ name }) => name));
const researchSaid = (world, player, date, { could }) => {
  const all = ageTechs(world).filter((one) => OURS.has(one.name)), going = all.filter((one) => one.status === "going").map((one) => `${one.name} ${Math.floor(one.done || 0)}%`), open = all.filter((one) => ["open", "rests"].includes(one.status) && !one.deed).map((one) => one.name), { goal: after, funding } = treeOf(world), goal = OURS.has(after) ? after : "", day = goal ? dayOf(world, player, goal, { date }) : "";
  return [going.length ? `Researching: ${going.join(", ")}.` : all.every((one) => one.status === "found") ? "Every technology of space is found." : "Researching: nothing.", goal ? `After: ${goal}${day ? `, about ${dayOn(day, date)}` : ""}.` : "", funding === "paused" ? "Nothing is being spent on it." : "", open.length && could ? `Could begin: ${few(open, could)}.` : ""].filter(Boolean).join(" ");
};
// (What factions ask stands with them, where it is told at all: factionsTold.js.)
const waitingSaid = (world) => [...choicesOf(world).open.filter(({ kind }) => !["faction", "ship", "raid"].includes(kind)).map((one) => `${choiceSaid(one)}${one.kind === "dig" ? ` (${one.finds.map((key) => FINDS[key].name).join(" or ")})` : ""}`), ...asksOf(world).map(askSaid)];
const regionsSaid = (world, { regions }, factions) => {
  const { begun, full, worlds } = galaxySum(world); if (!begun) return "";
  const rows = regionsOf(world).sort((a, b) => b.share - a.share || a.n - b.n), near = rows.filter((one) => !one.full && (!factions || !leftWith(world, `r${one.n}`))).slice(0, regions).map((one) => `${regionName(world, one.n)} ${one.share < 0.01 ? "just begun" : `${Math.floor(one.share * 100)}% full`}${one.run ? `, ${postSaid(world, sectorPost(one.n))}` : ""}`);
  return `The galaxy: ${begun} of ${REGION_COUNT} regions begun${full ? `, ${full} full` : ""}, ${short(worlds)} worlds${near.length ? `; ${near.join("; ")}` : ""}.${sendsOn(world) ? ` Spreading: ${towardsSaid(ageOf(world).towards)}.` : ""}`;
};
// As much of it as there is room for: what is most his first, and names before counts.
const SIZES = Object.freeze([
  { colonies: 5, fleets: 6, names: 8, could: 6, regions: 3, last: 3, waiting: 5 }, { colonies: 4, fleets: 5, names: 6, could: 5, regions: 2, last: 3, waiting: 4 }, { colonies: 4, fleets: 4, names: 5, could: 4, regions: 2, last: 2, waiting: 3 },
  { colonies: 3, fleets: 3, names: 4, could: 3, regions: 1, last: 2, waiting: 3 }, { colonies: 2, fleets: 2, names: 3, could: 2, regions: 0, last: 1, waiting: 2 }, { colonies: 1, fleets: 1, names: 2, could: 0, regions: 0, last: 0, waiting: 1 },
]);
// (What a fleet brought home of what pirates left behind, loot.js, stands at the end of its row: never to any AI, until he has seen what that comes to.)
const untold = ({ says, brought = "" }) => (brought && says.endsWith(brought) ? says.slice(0, -brought.length) : says);
export const sheetOf = (world, player, date, { factions = TOLD.factions, room = Infinity } = {}) => {
  const him = himOn(world, date), engine = bestEngine(world, date), holds = fortuneOf(world, player), has = spaceHolds(world, player), month = monthOfAge(world, date).filter((row) => !row.home), sum = (sign) => month.filter((row) => row.amount * sign > 0).reduce((all, row) => all + row.amount, 0);
  const people = coloniesOf(world, date).filter((one) => !one.moon).reduce((all, one) => all + one.people, 0), yards = ageOf(world).yards, prices = SHIP_KEYS.filter((key) => key !== "flagship" && knows(world, "Orbital Dock", date) && knows(world, SHIPS[key].tech, date)).map((key) => `${SHIPS[key].label} ${creditsShort(priceOfShip(world, key, date))}`);
  const waits = waitingSaid(world), last = bigFirst(world, { from: "", to: date }).filter((row) => row.on && !OF_FACTIONS.includes(row.what) && !OF_WORKS.includes(row.what) && !OF_FOOT.includes(row.what) && !OF_CREW.includes(row.what) && !OF_CRIMES.includes(row.what) && !OF_WEAPONS.includes(row.what) && !OF_BATTLES.includes(row.what) && !OF_RIVALS.includes(row.what) && !OF_OTHERS.includes(row.what) && diffGameDays(row.on, date) <= 120), where = !him ? "on the Earth" : `${him.state === "there" ? "at" : him.state === "coming" ? "on his way home from" : "going to"} ${him.where}${him.with.length ? `, with ${and(him.with.map((one) => one.name))}` : ""}`;
  const sheet = (size) => [
    `[The game's count, ${dayIn(date)}] He is ${where}.${Number.isFinite(holds) && holds !== null ? ` He has ${pounds(holds)} at home and ${has < 1e9 ? creditsWhole(has) : creditsShort(has)}.` : ""} Space brings ${creditsShort(sum(1))} a month and costs ${creditsShort(-sum(-1))}. Prices in space are in credits (cr): 1,000 cr is worth ${pounds(1000 * creditWorth(world))}. People off the Earth: ${short(people)}.`,
    `Fastest: ${(AGE_ENGINES[engine] || ENGINES[engine]).label}. ${researchSaid(world, player, date, size)}`,
    coloniesSaid(world, date, size, factions), fleetsSaid(world, date, size),
    yards.length ? `Being built: ${few(yards.map((one) => `${short(one.count)} ${one.count === 1 ? SHIPS[one.what].label : SHIPS[one.what].many}`), 3)}.` : "", prices.length ? `Ships cost: ${prices.join(", ")}.` : "",
    regionsSaid(world, size, factions), waits.length ? `Waiting for him: ${waits.slice(0, size.waiting).join(". ")}${waits.length > size.waiting ? `, and ${waits.length - size.waiting} more` : ""}.` : "",
    size.last && last.length ? `Lately: ${last.slice(0, size.last).sort((a, b) => (a.on < b.on ? 1 : -1)).map((row) => `${dayOn(row.on, date)}, ${untold(row)}`).join(". ")}.` : "",
  ].filter(Boolean).join("\n");
  // (The factions come on top while there is room in the whole message; where there isn't, both are said shorter.)
  const theirs = factions ? [COUNT_MOST, COUNT_MOST / 2].map((few) => factionsCount(world, date, { on: true, most: few })) : [""], liss = lissCount(world, date);
  for (const size of SIZES) { const text = sheet(size), all = theirs.map((one) => [text, liss, one].filter(Boolean).join("\n")).find((one) => one.length <= room); if ((text.length <= SHEET_MOST && all) || size === SIZES.at(-1)) return all || text; }
  return "";
};

// --- What he names ----------------------------------------------------------------------------------------------------------------------------------
// The tree and the stars are never sent. A technology, a star or a world he calls by its whole name in his message has its own line from the game's record,
// so that what it would take is no guess. (It tells of the thing and nothing else: what he wants of it is for the Advisor to read.)
const howLong = (days) => (days < 1 ? "the same day" : days < 700 ? some(days, "day") : `${Number((days / 365.25).toFixed(1))} years`);
const inIt = (text, name) => { const said = ` ${fold(text).replace(/[^\p{L}\p{N}]+/gu, " ")} `, wanted = fold(name).replace(/[^\p{L}\p{N}]+/gu, " ").trim(); return said.includes(` ${wanted} `); };
export const aboutNamed = (world, player, date, text) => {
  const rows = [];
  for (const { name, needs, gives } of FIRST) if (inIt(text, name)) { const has = knows(world, name, date), lacks = needs.filter((one) => !knows(world, one, date)), day = has ? "" : dayOf(world, player, name, { date }), deed = !has && !day && wayTo(world, name).some((one) => deedLacking(world, one.name, date)); rows.push(deed ? `${name}: ${lacks.length ? `needs ${and(lacks)} first. ` : ""}${gives}` : `${name}: ${has ? "found" : `${lacks.length ? `needs ${and(lacks)} first; ` : ""}${day ? `his about ${dayIn(day)} if he goes after it now` : "nothing is being spent on it"}`}. ${gives}`); }
  const best = bestEngine(world, date), way = (place) => { const road = roadOn(world, "earth", place, date); return road ? `${howLong(diffGameDays(date, road.arrives))} from the Earth` : `out of reach with ${(AGE_ENGINES[best] || ENGINES[best]).label}`; };
  for (const star of STARS) if (inIt(text, star.name) && !(star.hidden && !vaultSince(world, date))) { const worlds = worldsRound(star.key); rows.push(`${star.name}: ${star.ly} light years, ${way(worlds[0].key)}. Its worlds: ${worlds.filter((one) => !one.twinOf).map((one) => `${one.name.slice(star.name.length + 1)} ${lower(placeAt(one.key).says.split(/[,.]/)[0])}`).join("; ")}.`); }
  let all = ""; for (const row of rows) if (all.length + row.length < ABOUT_MOST) all += `${all ? "\n" : ""}${row}`; return all ? `[About what he names]\n${all}` : "";
};

// --- All of it ------------------------------------------------------------------------------------------------------------------------------------------
export const MESSAGE_MOST = 4500; // where the factions are told of, and without his rare goods (goodsTold.js)
export const galaxyPrompt = (world, player, date, text = "", name = "", { factions = TOLD.factions } = {}) => {
  const theirs = factions && factionsOf(world).length > 0, goods = goodsCount(world, date), rules = rulesFor(name, { factions: theirs, goods: Boolean(goods), liss: Boolean(lissCount(world, date)) }), about = aboutNamed(world, player, date, text);
  // (His rare goods come on top, so that nothing else is said shorter for them.)
  const room = MESSAGE_MOST - rulesFor(name, { factions: theirs }).length - about.length - 4;
  return [rules, [sheetOf(world, player, date, { factions: theirs, ...(theirs ? { room } : {}) }), goods].filter(Boolean).join("\n"), about].filter(Boolean).join("\n\n");
};
// Who speaks: whoever keeps his records or runs his ventures, where that is somebody this game knows (JAX, in Rise to Power); else his Advisor, by the name
// he gave it (`called`), or by none.
export const advisorNamed = (world, called = "") => {
  const known = (name) => Boolean(name) && ((world?.circle?.people || []).some((one) => fold(one?.name) === fold(name)) || Boolean(world?.polityOverrides?.[name]));
  return [world?.household?.settings?.recordsKeeper, world?.ventures?.settings?.manager].map((name) => clean(name, 60)).find(known) || clean(called, 60);
};

// What the two of them have said, as it is sent: each answer with the lines it wrote, and what the game said of them at the head of his next message. The
// last of it word for word; of what came before only what was ordered and done. [{ role, parts }].
export const SAID_MOST = 16;
const TALK_MOST = 1600;
const cameOf = (one) => (one?.orders?.length ? `(The game, on what he had you do: ${one.orders.map((row) => `${row.done ? "" : "NOT done: "}${row.says}`).join(" ")}${one.undone ? " He has undone it since." : ""})\n` : "");
export const saidSent = (messages, text) => {
  const all = (Array.isArray(messages) ? messages : []).filter((one) => (one?.role === "user" || one?.role === "advisor") && !one.streaming && (clean(one.text) || one.orders?.length));
  let from = Math.max(0, all.length - SAID_MOST); if (all[from]?.role === "advisor") from += 1;
  const before = all.slice(0, from).flatMap((one) => (one.orders || []).filter((row) => row.done && !one.undone).map((row) => row.says)).slice(-8), note = before.length ? `(Done for him earlier: ${before.join(" ").slice(0, 700)})\n` : "";
  return [...all.slice(from), { role: "user", text }].map((one, at, rows) => ({ role: one.role === "user" ? "user" : "model", parts: [{ text: one.role === "user" ? `${at ? cameOf(rows[at - 1]) : note}${String(one.text).slice(0, TALK_MOST * 3)}` : [String(one.text).slice(0, TALK_MOST), ...(one.orders || []).map((row) => `[SPACE] ${row.line}`)].filter(Boolean).join("\n") }] }));
};
