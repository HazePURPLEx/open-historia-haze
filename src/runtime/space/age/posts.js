/*! Open Historia — what is his in space, on Rostra © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A base, a colony, a ship or a fleet of his has an account of its own there, and posts what came about, and where nothing big did, the news of the month. Written by the game from the record and never by the AI, asked for by no request, and marked `space` so that
// nothing the AI is sent about Rostra has them in it (socialFeed.js spokenPosts). Pure.
import { normalizeSpace } from "../atWork.js";
import { groundName, placeName, placeSaid } from "../places.js";
import { fleetsOf } from "./aloft.js";
import { homesOf } from "./news.js";
import { starNamed } from "./stars.js";
import { stageOf } from "./standing.js";
import { bigFirst } from "./whatHappened.js";

const count = (value) => Math.round(value).toLocaleString("en-GB");
const WORLD = Object.freeze({
  thin: (place) => `There is air outside on ${placeSaid(place)} now. Thin, but ours.`,
  rain: (place) => `It is raining on ${placeSaid(place)}. Nobody owns an umbrella, and nobody wants one.`,
  green: (place) => `You can see green on ${placeSaid(place)} from up here now. Come and look.`,
  earth: (place) => `We took down the last dome on ${placeSaid(place)} this morning. Every door is open.`,
});
const STAGE = Object.freeze({
  outpost: (one) => `${count(one.people)} of us now. We had to build a second table.`,
  town: (one) => `${one.name} is a town today, with ${count(one.people)} people and one very long queue for bread.`,
  city: (one) => `${one.name} is a city. ${count(one.people)} people live where there was nothing but ground.`,
  world: (one) => `Ten million people. Some of us have never met anybody from the Earth.`,
  homeworld: (one) => `A billion people call ${groundName(one.place)} home. ${one.name} remembers when it was a handful.`,
});
// Who says it, and what: { author, role, text }, or null for what nobody up there would post.
const saying = (world, row, homes) => {
  const home = homes.find(({ id }) => id === row.id), at = (one) => (one.place === "orbit" ? "in orbit" : `on ${groundName(one.place)}`), own = (one, text) => ({ author: one.name, role: one.base ? `Base ${at(one)}` : `${stageOf(one.people).name} ${at(one)}, ${count(one.people)} people`, text });
  if (row.what === "world") { const there = homes.filter(({ place }) => place === row.id).sort((a, b) => b.people - a.people)[0]; return there && WORLD[row.stage] ? own(there, WORLD[row.stage](row.id)) : null; }
  if (home && row.what === "stage") return STAGE[row.stage] ? own(home, STAGE[row.stage](home)) : null;
  if (home && row.what === "colony") return own(home, `${home.name} is a colony from today. There is a lot of ground here, and we mean to build on it.`);
  if (home && row.what === "founded") return own(home, `The lights are on at ${home.name}. ${home.place === "orbit" ? "What a view" : "We are staying"}.`);
  if (home && ["life", "dug"].includes(row.what)) return own(home, `${row.says}.`);
  if (row.what === "star") { const fleet = fleetsOf(world).find((one) => row.says.startsWith(`${one.name} `)); return fleet ? { author: fleet.name, role: "Fleet", text: `Hello from ${starNamed(row.id)?.name}. We are the first ever to stand here, and it is very quiet.` } : null; }
  const craft = ["arrived", "home"].includes(row.what) ? normalizeSpace(world.hisSpace).craft.find(({ id }) => id === row.id) : null;
  return craft ? { author: craft.name, role: craft.people ? "Ship, with a crew" : "Ship", text: row.what === "home" ? `Home. Everything smells of rain.` : `We have reached ${placeName(row.place).replace(/^The /, "the ")}. The pictures are on their way.` } : null;
};
// What came about between two dates that an account up there would tell of, each on its day, the biggest of a day first: [{ author, role, text, date }]; and the
// first news of some days, for a month with nothing bigger. (How many of them there are in a month, and who else writes: links/posts.js.)
const toldBy = (world, { from, to }, may, most = Infinity) => {
  const rows = bigFirst(world, { from, to }).filter(({ what }) => may(what)), homes = rows.length ? homesOf(world, to) : [], out = [];
  for (const row of rows.sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : 0))) { if (out.length >= most) break; const one = saying(world, row, homes); if (one) out.push({ ...one, date: row.on }); }
  return out;
};
export const spaceMoments = (world, days) => toldBy(world, days, (what) => what !== "life");
export const spaceNews = (world, days) => toldBy(world, days, (what) => what === "life", 1);
