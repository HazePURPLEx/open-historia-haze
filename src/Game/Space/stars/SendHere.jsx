/*! Open Historia — which of his fleets to send to a world, and what for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the card of any world a ship can go to, or of one land of it (`land`): there people settle, or go to the colony of his that it has. An order is tried on a copy first, so the day it says is the day it will be, and its road is on the map meanwhile.
import React, { useState } from "react";
import { fleetAt, fleetsOf, ORDERS, settlersEach, shipsSaid, SHIPS, withOrder } from "../../../runtime/space/age/fleets.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { canGreen } from "../../../runtime/space/age/green.js";
import { noColony } from "../../../runtime/space/age/theirSpace.js";
import { homeAt } from "../../../runtime/space/age/settled.js";
import { placeOf } from "../../../runtime/space/age/roads.js";
import { peopleSaid } from "../colonySaid.js";
import { daySaid, fleetLine } from "../spaceView.js";
import { Icon } from "../../GameUI/menu/icons.jsx";
import { ORDER_PICTURES } from "../orderPictures.js";
import { SeeWay } from "../SeeWay.jsx";
import { flightOf } from "../theirWay.js";
import "../fleets.css";
import "./stars.css";

export function SendHere({ place, land = "", world, player, when, said, go, map }) {
  const { date } = when, fleets = fleetsOf(world), [id, setId] = useState(""), [what, setWhat] = useState("go"), [town, setTown] = useState(""), home = homeAt(world, place, land), towns = coloniesOf(world, date).filter((one) => one.place === place && (!land || one.id === home?.id)), settled = towns.length > 0, colony = towns.find((one) => one.id === town) || towns[0], fleet = fleets.find((one) => one.id === id) || (fleets.length === 1 ? fleets[0] : null), dos = [["go", "Go there"], ["carry", settled ? "Bring people" : "Settle it"], ...(canGreen(place, world) ? [["green", "Make it green"]] : [])], lacks = (key) => Boolean(fleet && ORDERS[key].needs && !fleet.ships[ORDERS[key].needs]), doing = lacks(what) ? "go" : what;
  const order = { do: doing, from: "earth", to: doing === "carry" ? colony?.id || place : place, ...(doing === "carry" && land && !colony ? { land } : {}) }, tried = fleet ? withOrder(world, player, fleet.id, order, when) : null, now = fleet && fleetAt(world, fleet.id, date), next = tried && !tried.problem ? fleetAt(tried.world, fleet.id, date) : null, there = now && now.state !== "flying" && now.from === place && doing === "go", told = fleet?.order?.do === doing && placeOf(world, fleet.order.to) === place && (doing !== "carry" || !land || (colony ? fleet.order.to === colony.id : fleet.order.land === land)), ports = next ? placeOf(world, next.next || next.to) : "";
  if (!fleets.length) return <><p className="oh-space-under">You have no ships of your own to send.</p><button type="button" className="oh-win-quiet" onClick={() => go({ page: "fleets", pick: "yard" })}>Build some</button></>;
  return <div className="oh-stars-send" data-form="send">
    <small>Send a fleet here</small>
    {fleets.length > 1 && <label className="oh-space-line"><span>Which</span><select value={fleet?.id || ""} onChange={(event) => { said.clear(); setId(event.target.value); }}><option value="">Choose a fleet</option>{fleets.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}</option>)}</select></label>}
    {fleet && <><p className="oh-space-under">{shipsSaid(fleet.ships)}. {fleetLine(world, fleet, date)}.</p>
      <div className="oh-fleet-dos">{dos.map(([key, label]) => <button type="button" key={key} disabled={lacks(key)} aria-pressed={doing === key} onClick={() => { said.clear(); setWhat(key); }}><Icon name={ORDER_PICTURES[key]} /><b>{label}</b>{lacks(key) && <span>No {SHIPS[ORDERS[key].needs].label} in it</span>}</button>)}</div>
      {doing === "carry" && towns.length > 1 && <label className="oh-space-line"><span>To</span><select value={colony.id} onChange={(event) => setTown(event.target.value)}>{towns.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}</option>)}</select></label>}
      {doing === "carry" && (settled || !noColony(world, place, date)) && <p className="oh-space-under">{peopleSaid(fleet.ships.ark * settlersEach(world, date))} from the Earth each time{settled ? "" : ", and the first of them found a colony here"}.</p>}
      {there ? <p className="oh-space-under">It is here.</p> : told ? <p className="oh-space-under">That is its order already.</p> : next && <div className="oh-space-line"><span>{ports === place ? "Gets here" : ports === "earth" ? "Loads at the Earth" : "First in port"}</span><b data-no-translate="">{next.due && next.due > date ? daySaid(next.due) : "Today"}</b></div>}
      <SeeWay map={map} plan={next && !there && !told ? flightOf(tried.world, fleet.id, date) : null} />
      {!told && tried?.problem && <p className="oh-space-under">{tried.problem}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy || !next || there || told} onClick={() => void said.write((was) => withOrder(was, player, fleet.id, order, when))}>{doing === "go" ? "Send it" : doing === "carry" ? (settled ? "Bring people here" : land ? "Settle it" : "Settle this world") : "Make this world green"}</button></>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </div>;
}
