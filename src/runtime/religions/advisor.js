/*! Open Historia — religions, as his Advisor is told of them and does what he says for one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The very words HazePURPLEx said yes to (2026-12-28): what a time skip is told of religions (lines.js), and one instruction. Its lines are read here by
// their exact form alone, and each does what the same button on the Political map does (religions.js, hisPart.js), or says why it can't. Pure.
import { withCountriesNow } from "../countryNow.js";
import { withFollowersSent } from "../hisPart.js";
import { lineBody, taggedLine } from "../recordLine.js";
import { provincesOf } from "../regions/provinces.js";
import { openVotes } from "../votes.js";
import { liveWars } from "../wars.js";
import { withThe } from "../withThe.js";
import { clean, religionsOf } from "./kept.js";
import { religionCountries, religionFacts } from "./lines.js";
import { COLOURS } from "./names.js";
import { placeId, religionNamed, withCallForPeace, withReligion, withReligionIn, withReligionSide, withWorship } from "./religions.js";

const RULE = "When the player says to do something for a religion, add the line for it: [RELIGION] found | name | place | teaches: up to 300 characters. [RELIGION] begin | name | place. [RELIGION] worship | name | place. [RELIGION] side | name | vote | side. [RELIGION] fight | name | war | country | beside: side. [RELIGION] peace | name | war. Never add one the player didn't ask for.";
export const advisorReligionBlock = (world, home, { date = "", player = "" } = {}) => {
  const facts = religionFacts(world, home, { date, others: religionCountries(world, home, { player, date }) });
  return facts ? `${facts}\n${RULE}` : "";
};

const TAG = taggedLine("RELIGION"), LABEL = /^(name|place|teaches|vote|side|war|country|beside)\s*:\s*(.*)$/i;
const fold = (value) => clean(value, 400).toLowerCase(), alike = (one, other) => fold(one) === fold(other) || fold(withThe(one)) === fold(other);
// What stands where in each of the lines, after what is to be done; a part may have its name in front.
const PARTS = Object.freeze({ found: ["name", "place", "teaches"], begin: ["name", "place"], worship: ["name", "place"], side: ["name", "vote", "side"], fight: ["name", "war", "country", "beside"], peace: ["name", "war"] });
const readLine = (line) => {
  const [does = "", ...said] = lineBody(TAG.exec(line)?.[1]).split("|").map((one) => one.trim()), order = PARTS[fold(does)], row = {}, plain = [];
  if (!order) return { does: "" };
  for (const part of said) { const named = part.match(LABEL), key = named?.[1].toLowerCase(); if (named && order.includes(key)) row[key] = named[2].trim(); else plain.push(part); }
  for (const key of order) if (row[key] === undefined && plain.length) row[key] = plain.shift();
  // (A full stop at a line's end is no part of a name.)
  for (const key of order) if (key !== "teaches" && row[key]) row[key] = row[key].replace(/[.;]$/, "");
  return { does: fold(does), ...row };
};
const done = (world, row, { date, player, beats }) => {
  if (!row.does) return { world, problem: "What to do for the religion couldn't be read, so nothing was done." };
  if (row.does === "found") return withReligion(world, { ...row, colour: COLOURS[religionsOf(world).founded.length % COLOURS.length] }, { date });
  const religion = religionNamed(world, row.name) || religionNamed(world, clean(row.name).replace(/^the /i, "")), key = religion?.key || "";
  if (!religion) return { world, problem: `There is no religion called "${clean(row.name) || "?"}" here.` };
  if (row.does === "begin" || row.does === "worship") {
    const id = placeId(world, row.place);
    if (!id) return { world, problem: `"${clean(row.place) || "?"}" isn't a place on the map.` };
    return row.does === "begin" ? withReligionIn(world, { key, id }, { date }) : withWorship(world, { key, id }, { date, player });
  }
  if (row.does === "side") return withReligionSide(world, { key, vote: clean(row.vote), side: clean(row.side) }, { date, open: openVotes(world, { date, beats }) });
  const war = liveWars(world).find((one) => alike(one.title, row.war) || one.id === clean(row.war))?.id || "";
  if (row.does === "peace") return withCallForPeace(world, { key, war }, { date });
  const now = withCountriesNow(world, row, ["country", "beside"]), countryOf = (name) => [...new Set(provincesOf(world).map((one) => one.country))].find((one) => alike(one, name)) || "";
  return withFollowersSent(world, { key, war, country: countryOf(now.country), beside: countryOf(now.beside) }, { date, player });
};
// The chief Advisor's reply: its [RELIGION] lines carried out and taken out, and what came to nothing said. { world, changed, notes, reply }
export const fileReligionReply = (world, reply, { date = "", player = "", beats = [] } = {}) => {
  const lines = String(reply ?? "").split("\n"), mine = (line) => TAG.test(line);
  if (!lines.some(mine)) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  let next = world;
  const notes = [], missed = [];
  for (const line of lines.filter(mine)) {
    const { world: after, note, problem } = done(next, readLine(line), { date, player, beats });
    next = after;
    if (note) notes.push(note);
    if (problem) missed.push(problem);
  }
  const left = lines.filter((line) => !mine(line)).join("\n").trimEnd();
  return { world: next, changed: next !== world, notes, reply: missed.length ? `${left}${left ? "\n\n" : ""}${[...new Set(missed)].join(" ")}` : left };
};
