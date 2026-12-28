/*! Open Historia — the ship you fly yourself, on the cards: buying one, choosing which, and Fly © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { fortuneOf } from "../../runtime/character.js";
import { himOn } from "../../runtime/space/age/him.js";
import { fliesRound, flownShip, OWN_SHIPS, ownShipNeeds, ownShipPrice, ownShips, withShipBought, withShipFlown } from "../../runtime/space/age/pilot.js";
import { stoppedOf } from "../../runtime/space/age/stopped.js";
import { wayOf } from "../../runtime/space/program.js";
import { daySaid, moneySaid } from "./spaceView.js";
import "./yourShip.css";

const picture = (key) => `${import.meta.env.BASE_URL}space-age/own-ships/${key}.webp`;
// `form`: what a press that opens this part of the card asks for; `onBought`: once he has his first.
export function YourShip({ world, player, when, said, go, map, onTree, form = "ship", onBought }) {
  const { date } = when, his = ownShips(world), flown = flownShip(world), needs = ownShipNeeds(world, date), price = ownShipPrice(world), holds = fortuneOf(world, player), poor = Number.isFinite(holds) && holds !== null && holds < price;
  const [open, setOpen] = useState(false), [pick, setPick] = useState(""), kind = pick || flown?.kind || "kestrel", one = OWN_SHIPS[kind], owned = his.find((ship) => ship.kind === kind), choosing = open || !flown;
  const now = himOn(world, date), away = !fliesRound(world, date), held = away && Boolean(stoppedOf(world)) && now?.state === "going";
  return <article className="oh-your-ship" data-form={form}>
    <small>Your own ship</small>
    {!flown && <p>Fly it yourself: round the Earth, to the planets, and down to your bases.</p>}
    {flown && !choosing && <><img src={picture(flown.kind)} alt="" /><h3 data-no-translate="">{OWN_SHIPS[flown.kind].name}</h3></>}
    {choosing && <div className="oh-space-jobs" role="group" aria-label="Which ship">{Object.values(OWN_SHIPS).map((ship) => <button type="button" key={ship.key} aria-pressed={kind === ship.key} onClick={() => setPick(ship.key)}><img src={picture(ship.key)} alt="" /><b data-no-translate="">{ship.name}</b>{his.some((each) => each.kind === ship.key) && <i>Yours</i>}<span>{ship.what}</span><span>{ship.gun}</span></button>)}</div>}
    {choosing && !owned && (needs ? <>
      <div className="oh-space-line"><span>What it costs</span><b>{moneySaid(price)}</b></div>
      <p className="oh-space-under">{needs.tech && needs.site ? "You need Life Support and a launch site of your own first." : needs.tech ? "You need Life Support first." : "You need a launch site of your own first."}</p>
      {needs.tech && <button type="button" className="oh-space-go" data-quiet="" onClick={() => onTree("Life Support")}>Research Life Support</button>}
      {/* (There is nothing to build one for till he has rockets of his own.) */}
      {needs.site && (wayOf(world, date) === "ride" ? <button type="button" className="oh-space-go" data-quiet="" onClick={() => onTree("Rocketry")}>Research Rocketry for a launch site</button> : <button type="button" className="oh-space-go" data-quiet="" onClick={() => go({ place: "orbit", form: "site" })}>Build a launch site</button>)}
    </> : <>
      <button type="button" className="oh-space-go" disabled={said.busy || poor} onClick={() => void said.write((was) => withShipBought(was, player, kind, when), () => { setOpen(false); setPick(""); if (!flown) onBought?.(); })}>Buy the {one.name}, {moneySaid(price)}</button>
      {poor && <p className="oh-space-under">You have {moneySaid(holds)}.</p>}
    </>)}
    {choosing && owned && owned.id !== flown.id && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withShipFlown(was, owned.id, when), () => { setOpen(false); setPick(""); })}>Take the {one.name}</button>}
    {flown && !choosing && away && now && <p>{now.state === "coming" ? "You are on your way home" : `You are on your way to ${now.to}`}, there on <span data-no-translate="">{daySaid(now.state === "coming" ? now.back.due : now.due)}</span>.</p>}
    {flown && !choosing && (!away || held) && <button type="button" className="oh-space-go" disabled={said.busy} onClick={map.fly}>{held ? "Fly on" : "Fly"}</button>}
    {flown && <button type="button" className="oh-win-quiet" aria-expanded={open} onClick={() => { setOpen(!open); setPick(""); said.clear(); }}>{open ? "Keep this one" : "Another ship"}</button>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
