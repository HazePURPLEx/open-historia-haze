/*! Open Historia — one area's streets, or a whole gang: whose, and taking them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same on the map (PoliticalMap/PoliticalMap.jsx) and on the Underworld page: everything a press would do is said before it is pressed.
import React, { useMemo, useState } from "react";
import { purseOf } from "../../../runtime/character.js";
import { personStatRow } from "../../../runtime/person.js";
import { buyGround, callOff, fightPlan, gangsOf, joinWith, partWays, priceOf, startFight } from "../../../runtime/turf/ground.js";
import { moneyWith } from "../characterScreen.jsx";
import { dayOf } from "../window/kit.js";
import { HeIsAway } from "../../Space/HeIsAway.jsx";
import { useSaid } from "./useSaid.js";

export const useMoney = (world) => {
  const row = personStatRow(world?.person, world?.character?.settings?.fortuneStat ?? "fortune");
  return useMemo(() => moneyWith({ prefix: row?.prefix || "", suffix: row?.suffix || "" }), [row?.prefix, row?.suffix]);
};
const newId = () => globalThis.crypto?.randomUUID?.() || `fight-${Date.now()}`;
const days = (many) => `${many} day${many === 1 ? "" : "s"}`;

// `area`: a row of cityGround; or `gang`: a row of cityGangs, for the whole of it.
export function TakeIt({ world, date, player, round, area = null, gang = null }) {
  const { busy, error, write } = useSaid({ player, date, round }), fmt = useMoney(world), [asked, setAsked] = useState("");
  const whose = gang || area?.gang || null, target = { gang: whose?.id || "", area: area?.id || "", date }, price = gang ? gang.price : area ? priceOf(world, [area]) : 0;
  const { fights, stands } = gangsOf(world), fight = fights.find((one) => (area ? one.area === area.id : one.gang === gang.id && !one.area)), plan = fightPlan(world, target), allied = stands[whose?.id]?.how === "allied";
  const purse = purseOf(world, player), has = purse.cash + (Number(purse.bank) || 0), done = () => setAsked("");
  if (area?.his || (gang && !gang.areas.length)) return null;
  if (fight) return <>
    <p>{`You're fighting for it. It's yours on ${dayOf(fight.due)}.`}</p>
    <div className="oh-person-press"><button type="button" disabled={busy} onClick={() => write((now) => callOff(now, fight.id))}>Call it off</button></div>
    {error && <p role="alert">{error}</p>}
  </>;
  if (!whose) return <div className="oh-person-press"><button type="button" data-strong="" disabled={busy} onClick={() => write((now) => startFight(now, { ...target, id: newId() }))}>Take it: nobody holds it</button></div>;
  return <>
    {asked === "fight" ? <>
      <p>{`You win in ${days(plan.days)}, on ${dayOf(plan.due)}${plan.begun !== date ? ", after the fight you're in" : ""}. ${whose.name} will be at war with you.${allied ? " Their men are with you now, so it's quick. You'll no longer stand together." : ""}`}</p>
      <HeIsAway date={date} round={round} player={player} />
      <div className="oh-person-press"><button type="button" data-strong="" disabled={busy} onClick={() => write((now) => startFight(now, { ...target, id: newId() }), done)}>Fight</button><button type="button" onClick={done}>Cancel</button></div>
    </> : asked === "buy" ? <>
      <p>{has >= price ? purse.name ? `${fmt(price)}, out of ${purse.name}'s cash first and then his bank. It's yours at once.` : `${fmt(price)}, out of your cash first and then your bank. It's yours at once.` : purse.name ? `It costs ${fmt(price)}. ${purse.name} has ${fmt(has)}.` : `It costs ${fmt(price)}. You have ${fmt(has)}.`}</p>
      <div className="oh-person-press"><button type="button" data-strong="" disabled={busy || has < price} onClick={() => write((now) => buyGround(now, player, target), done)}>Buy</button><button type="button" onClick={done}>Cancel</button></div>
    </> : <div className="oh-person-press">
      <button type="button" disabled={busy} onClick={() => setAsked("fight")}>{gang ? `Take them over: ${days(plan.days)}` : `Fight for it: ${days(plan.days)}`}</button>
      <button type="button" disabled={busy} onClick={() => setAsked("buy")}>{gang ? `Buy them out: ${fmt(price)}` : `Buy it: ${fmt(price)}`}</button>
      {gang && (allied ? <button type="button" disabled={busy} onClick={() => write((now) => partWays(now, gang.id))}>Part ways</button> : <button type="button" disabled={busy} onClick={() => write((now) => joinWith(now, gang.id, date))}>Join with them</button>)}
    </div>}
    {error && <p role="alert">{error}</p>}
  </>;
}

// `unread`: he hasn't read the latest events to the end: what came of them isn't said yet, and nothing can be done on top of it.
export function AreaPart({ area, onOpen = null, unread = false, ...rest }) {
  const fmt = useMoney(rest.world);
  if (unread) return <div className="oh-area"><b data-no-translate>{area.name}</b><p>Finish reading the latest events first. This page has what came of them.</p></div>;
  return <div className="oh-area">
    <b data-no-translate>{area.name}</b>
    <p>{area.his ? (area.contested ? <><span>Yours, but fought over by</span> <span data-no-translate>{area.piece.contestedBy || "somebody"}</span></> : "Yours") : area.gang ? <span data-no-translate>{`${area.gang.name}, ${area.gang.boss}'s gang`}</span> : "Nobody holds it"}</p>
    <p data-no-translate>{`${area.men} men · ${fmt(area.pays)} a month`}</p>
    <TakeIt area={area} {...rest} />
    {onOpen && <div className="oh-person-press"><button type="button" onClick={onOpen}>Every gang and its streets</button></div>}
  </div>;
}
