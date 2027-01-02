/*! Open Historia — the small card of his own ship, pressed on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The few things he does with it, first of all fly it. Which ship it is, and buying another, is its own card's (YourShip.jsx).
import React, { useEffect, useState } from "react";
import { himOn } from "../../../runtime/space/age/him.js";
import { fliesRound, flownShip, OWN_DESIGN, shipAt, shipNamed } from "../../../runtime/space/age/pilot.js";
import { stationBy } from "../../../runtime/space/age/stations.js";
import { shipWithHim } from "../../../runtime/space/age/shipStays.js";
import { canWalkIn } from "../aboard/ofShip.js";
import { placeSaid } from "../../../runtime/space/places.js";
import { whereSaid } from "../../../runtime/space/age/roads.js";
import { daySaid, shipSaid } from "../spaceView.js";
import { LoadsAboard } from "../JobBoard.jsx";
import { YourShip } from "../YourShip.jsx";
import { SendLine } from "../send/SendLine.jsx";
import { Acts } from "./NearCard.jsx";
import { canSteerOwn } from "./TakeControl.jsx";

// `to`: where it is still seen to fly to on the map, though it is there by the record, as with a fleet (FleetNear.jsx).
// `tools(onFold)`: what stands at the top right of the card. `today`: the day on the screen, which is ahead of the save while time runs. `mover`, `would`: it is picked, and the next press of the right button on the map sends it (send/movers.js). `onBack`: it goes back to where it set off from, nothing where it can't. `onWide(on)`: more than the few lines of the strip is open.
export function ShipNear(shared) {
  const { world, when, said, go, map, mover, would, onWide, onBack, tools, to = "", today: date } = shared, [open, setOpen] = useState(false), ship = flownShip(world); useEffect(() => { onWide(open); return () => onWide(false); }, [open, onWide]); if (!ship) return null;
  const now = himOn(world, date), round = fliesRound(world, date), it = shipNamed(world, ship.kind), at = shipAt(world, date), landed = Boolean(at?.landed), dock = round && now?.state === "there" ? stationBy(world, now.at, date) : null, here = shipWithHim(world, date), held = here && !round && ["going", "coming"].includes(now?.state);
  const act = (key) => { if (key === "fly") map.fly(); else if (key === "back") onBack(); else if (key === "stop") void said.write(mover.stop.change); else if (key === "aboard") map.board(ship.id); else if (key === "crew") go({ page: "crew" }); else { said.clear(); setOpen(!open); } };
  return <>
    {tools(open ? () => setOpen(false) : null)}
    <h2 data-no-translate={ship.kind === OWN_DESIGN ? undefined : ""}>{it.name}</h2>
    <p className="oh-near-says">{!here ? shipSaid(world, date) : held ? <>{now.state === "coming" ? "You are on your way home" : `You are on your way to ${now.to}`}, there on <span data-no-translate="">{daySaid(now.state === "coming" ? now.back.due : now.due)}</span></> : to && round ? `You are on your way to ${whereSaid(world, to)}` : round && now?.state === "waiting" ? <>{`You leave for ${now.to} on`} <span data-no-translate="">{daySaid(now.left)}</span></> : dock ? <><span>In the station:</span> <span data-no-translate="">{dock.name}</span></> : round ? <><span>{landed ? "On the ground:" : "Flying round:"}</span> <span>{round === "earth" ? "the Earth" : placeSaid(round)}</span></> : null}</p>
    <Acts busy={said.busy} onAct={act} acts={[...(round || held ? [{ key: "fly", icon: "fly", label: held && map.inShip ? "Back to your ship" : held ? (canSteerOwn(world, date) ? "Take control" : "Fly on") : "Fly" }] : []), ...(onBack ? [{ key: "back", icon: "back", label: "Turn back" }] : []), ...(mover?.stop ? [{ key: "stop", icon: "stop", label: mover.stop.label }] : []), ...(here && canWalkIn(world, ship.kind) ? [{ key: "aboard", icon: "walk", label: "Walk aboard" }] : []), { key: "crew", icon: "people", label: "Crew" }, { key: "other", icon: "ship", label: "Another ship", on: open }]} />
    {mover && <div className="oh-near-send"><SendLine bare mover={to ? { ...mover, going: "", leaves: null } : mover} its={would} error={said.error} /></div>}
    {open && <LoadsAboard {...{ world, when, said }} />}
    {open && <YourShip {...shared} begin onKept={() => setOpen(false)} />}
  </>;
}
