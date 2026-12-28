/*! Open Historia — flying himself to what he has picked on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card of any world but the one his ship is at, and of any land or place of his on every world (SpaceMap.jsx). The press opens the flight, or goes back into it, and sets off.
import React from "react";
import { landAt } from "../../runtime/space/age/lands.js";
import { fliesRound, flownShip, wayToFly } from "../../runtime/space/age/pilot.js";
import { homesOn } from "../../runtime/space/age/settled.js";
import { himOn } from "../../runtime/space/age/him.js";
import { stoppedOf } from "../../runtime/space/age/stopped.js";
import { daySaid } from "./spaceView.js";

// Where that is: { place, name, to: a place of his there, spot: { lng, lat } }.
export const pickedOn = (world, { place, spot, colony }, date) => {
  const key = place === "orbit" ? "earth" : place, homes = key === "earth" ? [] : homesOn(world, place, date).filter((one) => !one.left), home = homes.find((one) => one.id === colony) || (spot && homes.find((one) => one.land === spot)), land = home || (spot && landAt(place, spot));
  return { place: key, name: home?.name || land?.name || "", to: home?.id || "", spot: land ? { lng: land.lng, lat: land.lat } : null };
};
export function FlyThere({ world, at, when, said, map }) {
  const { date } = when; if (!at.place || at.level > 1 || !flownShip(world) || !fliesRound(world, date)) return null;
  const goal = pickedOn(world, at, date), way = wayToFly(world, goal.place, date, goal.to), home = goal.place === "earth"; if (!way || (way.here && !goal.spot)) return null;
  return <article className="oh-fly-there">
    <small>In your own ship</small>
    {way.problem ? <p>{way.problem}</p> : <>
      {!way.here && <div className="oh-space-line"><span>You are there</span><b data-no-translate="">{way.arrives === date ? "Today" : daySaid(way.arrives)}</b></div>}
      {!way.here && way.leaves > date && <div className="oh-space-line"><span>The way opens on</span><b data-no-translate="">{daySaid(way.leaves)}</b></div>}
      {!way.here && <p className="oh-space-under">{home ? (stoppedOf(world) || himOn(world, date) ? "The Earth catches up with everything it missed, in one skip." : "") : stoppedOf(world) || himOn(world, date) ? "Only space moves on. The Earth is stopped till you go home." : "The Earth stops as you leave it, and catches up when you come home."}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => map.fly({ ...goal, name: goal.name || (home ? "the Earth" : way.name) })}>{home ? "Fly home" : "Fly there"}</button>
    </>}
  </article>;
}
