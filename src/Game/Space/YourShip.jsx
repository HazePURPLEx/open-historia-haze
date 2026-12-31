/*! Open Historia — the ship you fly yourself, on the cards: buying one, choosing which, and Fly © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { spaceHolds } from "../../runtime/space/age/credits.js";
import { himOn } from "../../runtime/space/age/him.js";
import { designOf } from "../../runtime/space/age/design.js";
import { fliesRound, flownShip, OWN_DESIGN, OWN_SHIPS, ownShipCosts, ownShipNeeds, ownShips, shipNamed, withShipBought, withShipFlown } from "../../runtime/space/age/pilot.js";
import { shipWithHim } from "../../runtime/space/age/shipStays.js";
import { wayOf } from "../../runtime/space/program.js";
import { CrewRow } from "./aboard/Crew.jsx";
import { canWalkIn } from "./aboard/ofShip.js";
import { canSteerOwn } from "./near/TakeControl.jsx";
import { useIntoView } from "./intoView.js";
import { ShipGear } from "./ShipGear.jsx";
import { ShipPicture } from "./ships/ShipPicture.jsx";
import { TooFew } from "./ChangeMoney.jsx";
import { creditSaid, daySaid, shipSaid } from "./spaceView.js";
import "./yourShip.css";

// (The picture of his own design is drawn, as a Cruiser of his: it looks the same.)
const Picture = ({ world, kind, long }) => (kind === OWN_DESIGN ? <div className="oh-your-design"><ShipPicture kind="cruiser" long={long} high={(long * 9) / 16} design={designOf(world)} /></div> : <img src={`${import.meta.env.BASE_URL}space-age/own-ships/${kind}.webp`} alt="" />);
const Name = ({ ship, as: As }) => <As data-no-translate={ship.key === OWN_DESIGN ? undefined : ""}>{ship.name}</As>;
// `form`: what a press that opens this part of the card asks for; `onBought`: once he has his first. `begin`: the choice of ships open already, and `onKept` once it is made.
export function YourShip({ world, player, when, said, go, map, onTree, form = "ship", onBought, begin = false, onKept }) {
  const { date } = when, his = ownShips(world), flown = flownShip(world), needs = ownShipNeeds(world, date), price = ownShipCosts(world), holds = spaceHolds(world, player), poor = Number.isFinite(holds) && holds !== null && holds < price;
  const [open, setOpen] = useState(begin), [pick, setPick] = useState(""), kind = (shipNamed(world, pick) && pick) || flown?.kind || "orionis", one = shipNamed(world, kind), owned = his.find((ship) => ship.kind === kind), choosing = open || !flown;
  // (The ships fill the card: once one is pressed, the button that buys or takes it comes into view below them.)
  const sure = useIntoView(pick);
  const now = himOn(world, date), away = !fliesRound(world, date), held = away && ["going", "coming"].includes(now?.state), here = shipWithHim(world, date);
  return <article className="oh-your-ship" data-form={form}>
    <small>Your own ship</small>
    {!flown && <p>Fly it yourself: round the Earth, to the planets, and down to your bases.</p>}
    {flown && !choosing && <><Picture world={world} kind={flown.kind} long={240} /><Name as="h3" ship={shipNamed(world, flown.kind)} /></>}
    {choosing && <div className="oh-space-jobs" role="group" aria-label="Which ship">{[...Object.values(OWN_SHIPS), ...(his.some((each) => each.kind === OWN_DESIGN) ? [shipNamed(world, OWN_DESIGN)] : [])].map((ship) => <button type="button" key={ship.key} aria-pressed={kind === ship.key} onClick={() => setPick(ship.key)}><Picture world={world} kind={ship.key} long={130} /><Name as="b" ship={ship} />{ship.key !== OWN_DESIGN && his.some((each) => each.kind === ship.key) && <i>Yours</i>}<span>{ship.what}</span><span>{ship.gun}</span></button>)}</div>}
    {choosing && !owned && (needs ? <>
      <div className="oh-space-line"><span>What it costs</span><b>{creditSaid(price)}</b></div>
      <p className="oh-space-under">{needs.tech && needs.site ? "You need Life Support and a launch site of your own first." : needs.tech ? "You need Life Support first." : "You need a launch site of your own first."}</p>
      {needs.tech && <button type="button" className="oh-space-go" data-quiet="" onClick={() => onTree("Life Support")}>Research Life Support</button>}
      {/* (There is nothing to build one for till he has rockets of his own.) */}
      {needs.site && (wayOf(world, date) === "ride" ? <button type="button" className="oh-space-go" data-quiet="" onClick={() => onTree("Rocketry")}>Research Rocketry for a launch site</button> : <button type="button" className="oh-space-go" data-quiet="" onClick={() => go({ place: "orbit", form: "site" })}>Build a launch site</button>)}
    </> : <>
      <button type="button" ref={sure} className="oh-space-go" disabled={said.busy || poor} onClick={() => void said.write((was) => withShipBought(was, player, kind, when), () => { setOpen(false); setPick(""); onKept?.(); if (!flown) onBought?.(); })}>Buy the {one.name}, {creditSaid(price)}</button>
      {poor && <TooFew {...{ world, player, when, said, price, holds }} />}
    </>)}
    {choosing && owned && owned.id !== flown.id && <button type="button" ref={sure} className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withShipFlown(was, owned.id, when), () => { setOpen(false); setPick(""); onKept?.(); })}>{kind === OWN_DESIGN ? "Take your own design" : `Take the ${one.name}`}</button>}
    {flown && !choosing && away && now && (here || held) && <p>{now.state === "coming" ? "You are on your way home" : `You are on your way to ${now.to}`}, there on <span data-no-translate="">{daySaid(now.state === "coming" ? now.back.due : now.due)}</span>.</p>}
    {flown && !choosing && !here && <p>{shipSaid(world, date)}</p>}
    {flown && !choosing && here && (!away || held) && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => map.fly()}>{map.inShip ? "Back to your ship" : held ? (canSteerOwn(world, date) ? "Take control" : "Fly on") : "Fly"}</button>}
    {flown && !choosing && here && canWalkIn(world, flown.kind) && <button type="button" className="oh-space-go" data-quiet="" onClick={() => map.board(flown.id)}>Walk aboard</button>}
    {flown && !choosing && <ShipGear {...{ world, when, said }} />}
    {flown && !choosing && <CrewRow world={world} ship={flown.id} onOpen={() => go({ page: "crew" })} />}
    {flown && <button type="button" className="oh-win-quiet" aria-expanded={open} onClick={() => { setOpen(!open); setPick(""); said.clear(); if (open) onKept?.(); }}>{open ? "Keep this one" : "Another ship"}</button>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
