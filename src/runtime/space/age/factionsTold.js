/*! Open Historia — what the AI is told of the factions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Switched on (dials.js TOLD.factions) by the owner, who has seen the words and their size (docs/integration/space-age/next/told.md). There are two places for it: a piece in the one line of facts (spaceLine.js), and a line in the galaxy Advisor's count with one order (galaxyAdvisor.js, orders.js).
// Facts only, as the game keeps them. i18n-ignore: model instructions. Pure.
import { coined } from "../coins.js";
import { answersOf, factionName, factionsOf, giftFor, monthOfFaction, thingSaid, winBack } from "./factions.js";
import { TOLD } from "./dials.js";
import { regionName } from "./galaxy.js";
import { onStrike } from "./theirs.js";
import { OF_FACTIONS } from "./whatHappened.js";
import { ageOf } from "./record.js";

export const PIECE_MOST = 440, COUNT_MOST = 480;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayIn = (date) => { const [year, month, day] = date.split("-").map(Number); return `${day} ${MONTHS[month - 1]} ${year}`; };
const MOOD = Object.freeze([[70, "happy with him"], [50, "content"], [30, "restless"], [20, "unhappy"], [0, "ready to go"]]);
const moodOf = (one) => MOOD.find(([from]) => one.mood >= from)[1];
// (Those behind a governor: with the region that is theirs, as the name alone says little.)
const nameOf = (world, one) => `${factionName(world, one)}${one.kind === "governor" && one.post ? ` in ${regionName(world, Number(one.post.slice(1)))}` : ""}`;
const short = (name) => name.slice(0, 1).toLowerCase() + name.slice(1);
// Those who matter most now first: who says they will go, who has stopped work, who asks, who went lately, and then the unhappiest.
const rank = (one, date, fresh) => (one.goes ? 0 : onStrike(one, date) ? 1 : fresh.has(one.id) ? 2 : one.wants ? 3 : one.left ? 5 : 4);
const inOrder = (world, date, from = date) => { const fresh = new Set(ageOf(world).told.filter((row) => OF_FACTIONS.includes(row.what) && row.on >= from && row.on <= date && from < date).map(({ id }) => id)); return [...factionsOf(world)].sort((a, b) => rank(a, date, fresh) - rank(b, date, fresh) || a.mood - b.mood); };
const stateOf = (world, one, date) => (one.left ? `on their own since ${dayIn(one.left)}, friendly trade` : `${moodOf(one)}${onStrike(one, date) ? `, on strike until ${dayIn(one.strike)}` : ""}${one.goes ? `, leaving on ${dayIn(one.goes)} unless he wins them round` : one.wants && one.wants !== "go" ? `, asking him for ${thingSaid(world, one, one.wants, date)}` : ""}`);
// As many of them as there is room for, and how many more there are.
const asManyAs = (rows, most, line) => { for (let many = rows.length; many > 0; many -= 1) { const text = line(rows.slice(0, many), rows.length - many); if (text.length <= most) return text; } return ""; };

// For the line of facts. `from`: the day the time it tells of began.
export const factionsPiece = (world, date, { from = date, on = TOLD.factions } = {}) => (on ? asManyAs(inOrder(world, date, from), PIECE_MOST, (shown, more) => `People up there who speak for themselves (only the game says when they ask, strike, go or come back; they never fight): ${shown.map((one) => `${short(nameOf(world, one))}, ${stateOf(world, one, date)}`).join("; ")}${more ? `; ${more} more` : ""}. `) : "");

// For the galaxy Advisor's count: with what each answer costs or brings, so that it can tell him.
const pounds = coined((value) => { const [size, letter] = [[1e12, "tn"], [1e9, "bn"], [1e6, "m"], [1, ""]].find(([each]) => value >= each) || [1, ""]; return `${Number((value / size).toPrecision(3))}${letter}`; });
const askOf = (world, one, date) => { const { give, trade } = answersOf(world, one, one.wants, date); return `${one.wants === "go" ? `going on ${dayIn(one.goes)}` : `ask for ${thingSaid(world, one, one.wants, date)}`} (give: ${one.wants === "go" ? "they rule themselves and stay" : give.costs ? `costs ${pounds(give.costs)}` : "free"}; trade: ${trade.costs ? `costs ${pounds(trade.costs)}` : trade.gets ? `pays him ${pounds(trade.gets)}` : "free"})`; };
const countOf = (world, one, date) => (one.left ? `${nameOf(world, one)}, on their own${winBack(world, one, date).from ? "" : `, back for ${pounds(winBack(world, one, date).costs)}`}` : `${nameOf(world, one)}, ${moodOf(one)}, ${onStrike(one, date) ? `on strike until ${dayIn(one.strike)}` : `${pounds(monthOfFaction(world, one, date))} a month`}${one.wants ? `, ${askOf(world, one, date)}` : giftFor(world, one, date).from ? "" : `, present ${pounds(giftFor(world, one, date).costs)}`}`);
export const factionsCount = (world, date, { on = TOLD.factions, most = COUNT_MOST } = {}) => (on ? asManyAs(inOrder(world, date), most, (shown, more) => `Factions: ${shown.map((one) => countOf(world, one, date)).join("; ")}${more ? `; ${more} more` : ""}.`) : "");
export const FACTION_ORDER = "[SPACE] faction | name: <faction> | do: give, trade, refuse, present or win back";
