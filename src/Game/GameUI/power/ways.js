/*! Open Historia — the four ways to the top, each in a line © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// My standing had grown to seven cards and three screens of them. "simple sleek design, easy modern, easy to click, clear on the eyes"
// (HazePURPLEx, 2026-12-22): so the four ways are four things to press, and each says in a line where he is with it in this country
// (docs/integration/politics-rework/plan.md, "Four ways to the top"). The parts themselves are as they were: StandPart, MovementPart,
// TakePart, OwnArmy. Nothing here is sent to the AI or saved. Pure.
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { doorsBehind } from "../../../runtime/fromBehind.js";
import { withThe } from "../../../runtime/hisOffice.js";
import { forcesOf, marchesOf } from "../../../runtime/hisPart.js";
import { behindIt, movementsOf } from "../../../runtime/movements.js";
import { ladderOf, seatsOf } from "../../../runtime/races.js";
import { mapKnown } from "../../../runtime/regions/provinces.js";
import { heldNow, threatOpen } from "../../../runtime/standoff.js";
import { behindHim } from "../../../runtime/takeover.js";
import { holdOf } from "../../../runtime/theHouse.js";
import { openVotes, sharesOf } from "../../../runtime/votes.js";
import { leadsOf, liveWars } from "../../../runtime/wars.js";

const list = (value) => (Array.isArray(value) ? value : []);
const count = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : Math.round(n).toLocaleString("en-GB"));
const day = (date) => formatGameDateReadable(date, "D MMM");

// [{ key, name, say, on, alert }]: `on`, he has something going there; `alert`, it is waiting for him. A way that is not open to him in
// this country is not there. `grip`: how he stands there (grip.js).
export const waysOf = (world, place, { date = "", beats = [], player = "" } = {}, grip = {}) => {
  const votes = openVotes(world, { date, beats, player }).filter((vote) => vote.country === place), way = (key, name, say, more = {}) => ({ key, name, say, on: false, alert: false, ...more });
  const stand = () => {
    const seats = seatsOf(world).filter((seat) => seat.country === place && seat.him), running = votes.filter((vote) => vote.race?.him && vote.race.kind !== "rule");
    if (running.length) return way("stand", "Stand for something", running.map((vote) => `${vote.race.title}: ${sharesOf(vote, world).find((side) => side.name === vote.mine)?.share.toFixed(0) ?? 0}%, ${day(vote.date)}`).join("; "), { on: true });
    if (seats.length) return way("stand", "Stand for something", seats.map((seat) => seat.title).join(", "), { on: true });
    return ladderOf(world, place, { date, beats }).length ? way("stand", "Stand for something", "A council, Parliament, a party or the country") : null;
  };
  const movement = () => {
    if (!mapKnown(world)) return null;
    const best = movementsOf(world).map((one) => ({ name: one.name, n: behindIt(world, one, place, date).n })).sort((a, b) => b.n - a.n)[0];
    return best ? way("movement", "Your movement", best.n ? `${best.name}: ${count(best.n)} behind it` : `${best.name}: not here yet`, { on: best.n > 0 }) : way("movement", "Your movement", "None yet. It grows once you begin it");
  };
  const take = () => {
    const held = heldNow(world, date), made = votes.find((vote) => vote.race?.kind === "rule");
    if (grip.leads) return way("take", "Take it", grip.masked ? `Yours, as ${grip.front}` : grip.front ? `Yours, with ${grip.front} in front` : "It's yours", { on: true });
    if (held?.country === place) return way("take", "Take it", `The police have you till ${day(held.until)}`, { on: true, alert: true });
    if (made) { const [yours, theirs] = sharesOf(made, world).map((side) => Math.round(side.share)); return way("take", "Take it", `Demanded: ${yours} to ${theirs}, by ${day(made.date)}`, { on: true }); }
    if (threatOpen(world, place, date)) return way("take", "Take it", "They refused. Will you do what you said?", { on: true, alert: true });
    if (doorsBehind(world, place, { house: holdOf(world, place, { date }).his }).ready) return way("take", "Take it", "It can be yours from behind", { on: true });
    const behind = behindHim(world, place, { date, player });
    return way("take", "Take it", `${behind.sum} behind you. It takes ${behind.takes}`);
  };
  const army = () => {
    const forces = forcesOf(world, { date }), free = forces.reduce((sum, one) => sum + one.free, 0), away = liveWars(world).filter((war) => war.own === true).map((war) => leadsOf(war)[1]), going = marchesOf(world).map((one) => one.country);
    if (away.length) return way("army", "Your own army", `In ${away.map(withThe).join(" and ")}`, { on: true });
    if (going.length) return way("army", "Your own army", `Off to ${going.map(withThe).join(" and ")}`, { on: true });
    return way("army", "Your own army", free ? `${count(free)} free to send` : list(forces).length ? "All of them are away" : "Nobody to send yet", { on: free > 0 });
  };
  return [stand(), movement(), take(), army()].filter(Boolean);
};
