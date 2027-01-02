/*! Open Historia — what a Listening Dark has heard, in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For its card (AtWork.jsx) and for whoever steers it (bridgeSaid.js): each raid that is coming, near and far, line by line. Pure.
import { regionName } from "../../../runtime/space/age/galaxy.js";
import { farPiratesOn } from "../../../runtime/space/age/farPirates.js";
import { goodSaid, longRoads, piratesOn } from "../../../runtime/space/age/pirates.js";
import { hearsThem } from "../../../runtime/space/age/raids.js";
import { starSaid } from "../../../runtime/space/age/weapons.js";
import { daySaid } from "../spaceView.js";

export const raidsSaid = (world, date) => {
  if (!hearsThem(world, date)) return []; const near = piratesOn(world, date)?.next, far = farPiratesOn(world, date), road = near && longRoads(world, date).find(({ id }) => id === near.road);
  const heard = [road && { on: near.on, says: `Pirates are after ${road.fleet ? road.fleet.name : `the ${goodSaid(world, road.line, date).toLowerCase()} from ${starSaid(road.from)} to ${starSaid(road.to)}`} next, on ${daySaid(near.on)}.` }, far?.next && { on: far.next, says: `Pirates come to ${regionName(world, far.region)} next, on ${daySaid(far.next)}.` }].filter(Boolean).sort((a, b) => a.on.localeCompare(b.on));
  return heard.length ? heard.map(({ says }) => says) : ["No raid is coming that it can hear yet."];
};
