/*! Open Historia — the small card of a fleet he has pressed on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `to`: where it is still seen to fly to on the map, though it is there by the record. It is picked already: the next press on the map sends it (send/movers.js), and the line says so. While it is still seen flying, that alone is said of where it is. The rest is the same orders as on its page (Fleets.jsx).
import React, { useEffect, useState } from "react";
import { fleetNamed, fleetsOf, shipsSaid, withOrder } from "../../../runtime/space/age/fleets.js";
import { whereSaid } from "../../../runtime/space/age/roads.js";
import { Fleet, fleetSaid } from "../Fleets.jsx";
import { SendLine } from "../send/SendLine.jsx";
import { Acts, More } from "./NearCard.jsx";
import { canSteer, seatsOf, WhichShip } from "./TakeControl.jsx";

export function FleetNear({ id, world, player, when, said, map, mover, would, to = "", onGone, onPeople, onWide, onBack }) {
  const fleet = fleetNamed(world, id), [open, setOpen] = useState(false), [begin, setBegin] = useState(""), [picks, setPicks] = useState(false), steers = map.steers === id, can = Boolean(fleet) && (steers || canSteer(world, id, when.date, to)), asks = picks && can && !steers;
  // (Which ship he takes is asked for as long as there is a way to fly: there by then, the question is gone, and the card is the strip again.)
  if (picks && !can) setPicks(false);
  useEffect(() => { onWide(open || asks); return () => onWide(false); }, [open, asks, onWide]); if (!fleet) return null;
  const lacks = fleet.ships.cruiser ? "" : "No Cruiser in it", act = (key) => { if (key === "steer") { const seats = seatsOf(fleet); if (steers || seats.length < 2) map.steer(id, seats[0]); else setPicks(!picks); return; } if (key === "back") { onBack(); return; } if (key === "home") { void said.write((was) => withOrder(was, player, id, { do: "home", from: "earth", to: "" }, when)); return; } said.clear(); setBegin(open && begin === key ? "" : key); setOpen(!(open && begin === key)); };
  return <>
    <p className="oh-near-says">{shipsSaid(fleet.ships)}</p>
    <p className="oh-near-says">{to ? `On its way to ${whereSaid(world, to)}` : fleetSaid(world, fleet, when.date)}</p>
    <Acts busy={said.busy} onAct={act} acts={[...(can ? [{ key: "steer", icon: "fly", label: steers ? "Back to your ship" : "Take control", on: asks }] : []), { key: "fight", icon: "fight", label: "Fight", off: lacks, on: open && begin === "fight" }, { key: "guard", icon: "shield", label: "Guard", off: lacks, on: open && begin === "guard" }, ...(onBack ? [{ key: "back", icon: "back", label: "Turn back" }] : []), { key: "home", icon: "home", label: "Home", off: fleet.order?.do === "home" ? "It is on its way home" : "" }]} />
    {asks && <WhichShip fleet={fleet} onPick={(kind) => { setPicks(false); map.steer(id, kind); }} />}
    {mover && <div className="oh-near-send"><SendLine bare mover={to ? { ...mover, going: "", leaves: null } : mover} its={would} error={said.error} /></div>}
    <More open={open} onPress={() => { setBegin(""); setOpen(!open); }} />
    {open && <Fleet near key={begin} begin={begin} {...{ fleet, world, player, when, said, map, onGone, onPeople }} fleets={fleetsOf(world)} />}
  </>;
}
// Several of them at one place: which one he means.
export const FleetsNear = ({ ids, world, when, onPick }) => ids.map((id) => fleetNamed(world, id)).filter(Boolean).map((fleet) => <button type="button" className="oh-win-row" key={fleet.id} onClick={() => onPick(fleet.id)}><span data-no-translate="">{fleet.name}</span><em>{fleetSaid(world, fleet, when.date)}</em></button>);
