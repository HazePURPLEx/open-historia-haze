/*! Open Historia — who is about in a station, and what they say © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same people the same year (talk/passing.js streetFolk), all of them grown up. Whoever keeps a counter stands at it. What they say is written here, by who they are and by what is
// so at that station on that day; no AI is asked and nothing is told to it. Pure.
import { streetFolk } from "../../talk/passing.js";
import { jobsAt } from "./jobs.js";
import { marketAt } from "./buying.js";
import { doesAt, sizeOf } from "./stations.js";
import { isYou } from "./parties.js";
import { asFolk, folkOf } from "./races.js";

// Who keeps what: a counter by what is done there (stations.js DOES).
export const KEEPERS = Object.freeze({ bar: "keeps the bar", market: "sells on the market", mend: "runs the workshop", bed: "lets the rooms", yard: "runs the yard" });
const MOST = 8, SAYS = Object.freeze({
  bar: ["Sit down, the first one is on the house. It always is, once.", "Everybody who flies ends up at this counter.", "You hear everything here. Mostly twice."],
  mend: ["Bring her in and I'll have a look.", "I can hear what's wrong with an engine before you've shut it off.", "Swap her for another one if you like. She won't mind."],
  bed: ["Clean sheets, and a window with the whole world in it.", "Stay a week and you'll stop noticing that it turns.", "Quiet hours are whenever you say they are."],
  yard: ["Everything we build leaves by the front door.", "Give me metal and time, and I'll give you a ship."],
  market: ["Fresh this morning. Well, somebody's morning.", "You won't find it cheaper on the way you came."],
  // (The largest stands still.)
  turning: ["The floor pulls because the whole wheel turns. You forget it in a day."],
  street: ["Look up. That's the other side of the street up there.", "I came for a month. That was years ago.", "I still wake up when a ship docks.", "My room is up the stairs, and space is under my bed.", "Mind the ducks. There aren't any, but the children look for them."],
  // (In the asteroid pirates live in.)
  lair: ["Nobody asks for your name here. Don't give it.", "Hands where people can see them, and you'll be fine.", "My grandmother flew that wreck in here. We never took it out again.", "The rock is older than anything. It doesn't mind us.", "Mind the lift. It has opinions."],
  yours: ["You're the one who built this. It's good to see you walk about in it.", "Is it true this was all nothing before you?"],
  new: ["The paint is still wet in places.", "Half the rooms are empty yet. It echoes."],
});
/** [{ name, born, age, drawn, keeps: a key of KEEPERS or "", who }] of a station: those at the counters first. `street`: which of its streets, with what `does` there. */
export const folkAboard = (station, date, does, street = 0, many = MOST) => { const folk = folkOf(station.owner), all = streetFolk({ id: `${station.id}${street ? `/${street}` : ""}` }, date, folk?.few ? Math.min(many, does.length ? folk.few : 1) : many), keeps = Object.keys(KEEPERS).filter((one) => does.includes(one)); return [...(folk ? asFolk(folk, all) : all).map((one, n) => ({ ...one, keeps: keeps[n] || "", who: keeps[n] ? KEEPERS[keeps[n]] : "lives here" })), ...(street ? [] : (folk?.stands || []).map((one) => ({ ...one, race: "found", stands: true, keeps: "" })))]; };
/** A line nobody has said to him yet on this walk, so that two people he asks don't say the same. `say(times)`: what one of them says; `said`: a Set of what was said, which begins again once they have nothing new. */
export const newLine = (say, said) => { const lines = Array.from({ length: 24 }, (_, times) => say(times)); let line = lines.find((one) => !said.has(one)); if (!line) { const last = [...said].at(-1); said.clear(); line = lines.find((one) => one !== last) || lines[0]; } said.add(line); return line; };
/** What one of them says, another thing each time he asks. */
export const saysAboard = (world, station, one, date, times = 0) => {
  if (one.duty || one.stands) return one.says[times % one.says.length];
  const folk = folkOf(station.owner), rows = [...(folk ? [] : SAYS[one.keeps] || [])], full = (station.people || 0) / sizeOf(station).people, work = jobsAt(world, station.id, date).length;
  if (folk) rows.push(...folk.says); else if (!one.keeps) { rows.push(...(station.size === "lair" ? SAYS.lair : [...SAYS.street, ...(station.size === "twin" ? [] : SAYS.turning)]), ...(isYou(station.owner) ? SAYS.yours : []), ...(full < 0.5 ? SAYS.new : [])); }
  if (one.keeps === "bar" || !one.keeps) rows.push(work ? "There's work on the board by the lift, if you're looking." : "The board by the lift is empty. Quiet month.");
  if (one.keeps === "market" && doesAt(world, station.id, date).includes("market")) for (const good of marketAt(world, station.id, date)) if (good.cheap || good.dear) rows.push(good.cheap ? `${good.name} is cheap here. Take it somewhere that hasn't got any.` : `We never have enough of it here: ${good.name.toLowerCase()}. I'll pay well.`);
  const from = [...one.name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0); return rows[(from + times) % rows.length];
};
