/*! Open Historia — what he runs in one borough of his: dealers, rackets and the house © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the Underworld page. What each costs and brings is runtime/turf/trade.js's, and is said before he pays.
import React from "react";
import { DRUGS } from "../../../runtime/drugs.js";
import { askingAt, dealerBrings, dealerMonth, endTrade, hireDealer, hisFromHer, HOUSE_COST, HOUSE_MOST, openHouse, RACKETS, racketMonth, setUpRacket, takeOn, tradeMonth, tradeOf } from "../../../runtime/turf/trade.js";
import { supplierById } from "../../../runtime/turf/supplierList.js";
import { supplyOf } from "../../../runtime/turf/suppliers.js";
import { dayOf } from "../window/kit.js";
import { useMoney } from "./AreaPart.jsx";
import { useSaid } from "./useSaid.js";

const newId = () => globalThis.crypto?.randomUUID?.() || `street-${Date.now()}`;
// One thing on the list: what it is, what is said of it, and its one press.
const Row = ({ name, note, say, children }) => <li><div><b data-no-translate={note ? "" : undefined}>{name}</b>{say && <span>{say}</span>}{note && <span data-no-translate>{note}</span>}</div>{children}</li>;

export function StreetPart({ world, area, date, player, round }) {
  const { busy, error, write } = useSaid({ player, date, round }), fmt = useMoney(world), { dealers, rackets, houses, women } = tradeOf(world);
  const here = (rows) => rows.filter((one) => one.area === area.id), house = here(houses)[0], working = here(women), month = area.pays + tradeMonth(world, area.id);
  const end = (id, label) => <button type="button" disabled={busy} onClick={() => write((now) => endTrade(now, id))}>{label}</button>;
  return <details className="oh-streets oh-street-his">
    <summary><b data-no-translate>{area.name}</b><span data-no-translate>{area.contested ? `fought over by ${area.piece.contestedBy || "somebody"}` : `${fmt(month)} a month`}</span></summary>
    <h4>Dealers</h4>
    <ul>{DRUGS.map((drug) => { const has = here(dealers).find((one) => one.drug === drug.id), brings = dealerBrings(world, drug.id, area.id), from = supplierById(supplyOf(world, drug.id).from); return <Row key={drug.id} name={drug.name} note={`${has ? `${has.name} · ` : ""}${fmt(brings)} a month${from ? ` · from ${from.name}` : ""}`}>
      {has ? end(has.id, "Let him go") : <button type="button" data-strong="" disabled={busy} onClick={() => write((now) => hireDealer(now, player, { id: newId(), area: area.id, drug: drug.id, date }))}>{`Hire a dealer: ${fmt(dealerMonth(drug.id))}`}</button>}
    </Row>; })}</ul>
    <h4>Rackets</h4>
    <ul>{RACKETS.map((racket) => { const has = here(rackets).find((one) => one.kind === racket.id), brings = racketMonth(racket.id, area.id); return <Row key={racket.id} name={racket.name} say={`${racket.say}. ${fmt(brings)} a month.`}>
      {has ? end(has.id, "Close it") : <button type="button" data-strong="" disabled={busy} onClick={() => write((now) => setUpRacket(now, player, { id: newId(), area: area.id, kind: racket.id, date }))}>{`Set it up: ${fmt(brings * 3)}`}</button>}
    </Row>; })}</ul>
    <h4>The house</h4>
    {!house ? <><p>{`An escort house. The women who work there asked to: each keeps most of what she earns, turns down whom she likes and goes when she said she would. Each brings you ${fmt(hisFromHer)} a month.`}</p>
      <div className="oh-person-press"><button type="button" data-strong="" disabled={busy} onClick={() => write((now) => openHouse(now, player, { id: newId(), area: area.id, date }))}>{`Open a house: ${fmt(HOUSE_COST)}`}</button></div></> : <>
      {working.length > 0 && <ul>{working.map((her) => <Row key={her.id} name={`${her.name}, ${her.age}`} note={`${fmt(hisFromHer)} a month · there until ${dayOf(her.until)}`}>{end(her.id, "Let her go")}</Row>)}</ul>}
      {working.length < HOUSE_MOST && <><p>Asking to work here:</p><ul>{askingAt(world, area.id, date).map((her) => <Row key={her.id} name={`${her.name}, ${her.age}`} note={`${her.why} Until ${dayOf(her.until)}.`}><button type="button" data-strong="" disabled={busy} onClick={() => write((now) => takeOn(now, { id: her.id, area: area.id, date }))}>Take her on</button></Row>)}</ul></>}
      <div className="oh-person-press">{end(house.id, "Close the house")}</div>
    </>}
    {error && <p role="alert">{error}</p>}
  </details>;
}
