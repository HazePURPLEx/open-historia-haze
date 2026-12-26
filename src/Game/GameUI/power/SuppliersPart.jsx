/*! Open Historia — the people his drugs come from, on the Underworld page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Six cards (docs/integration/suppliers/plan.md): who they are, how it stands between them, and what a press would do, said with its price before he
// presses. What each does is runtime/turf/suppliers.js's; it asks the AI for nothing.
import React, { useState } from "react";
import { normalizeCircle, worksForHim } from "../../../runtime/circle.js";
import { purseOf } from "../../../runtime/character.js";
import { drugById } from "../../../runtime/drugs.js";
import { SHARES, supplierById } from "../../../runtime/turf/supplierList.js";
import { betterDeal, betterFrom, buyOut, callOffSupplier, cutOut, dealWith, drugsSaid, fightSupplier, meetSupplier, putIn, supplierFight, suppliersOf, supplyOf } from "../../../runtime/turf/suppliers.js";
import { PhotoOr } from "../people/FacePhoto.jsx";
import { openPersonPage, openTextsWith } from "../personOpen.js";
import { dayOf } from "../window/kit.js";
import { useMoney } from "./AreaPart.jsx";
import { useSaid } from "./useSaid.js";

const HUNDRED = 100;
const initials = (name) => name.split(" ").map((word) => word[0]).join("");

function Supplier({ one, world, date, player, round }) {
  const { busy, error, write } = useSaid({ player, date, round }), fmt = useMoney(world), [asked, setAsked] = useState("");
  const done = () => setAsked(""), part = (share) => fmt(share * HUNDRED), plan = supplierFight(world, one.id, date), days = `${plan.days} day${plan.days === 1 ? "" : "s"}`, better = betterFrom(world, one.id);
  const purse = purseOf(world, player), has = purse.cash + (Number(purse.bank) || 0), short = has < one.price;
  const press = (label, change, strong = false) => <button type="button" data-strong={strong ? "" : undefined} disabled={busy} onClick={() => write(change, done)}>{label}</button>, ask = (what, label) => <button type="button" disabled={busy} onClick={() => setAsked(what)}>{label}</button>, cancel = <button type="button" onClick={done}>Cancel</button>;
  // Whom each drug comes from once this deal is over: the other one, or nobody.
  const without = cutOut(world, one.id).world, back = one.drugs.map((drug) => { const { from, share } = supplyOf(without, drug); return `${drugById(drug).name}: ${part(share)}${from ? `, ${supplierById(from).name}` : ""}`; }).join(" · ");
  const people = one.his ? normalizeCircle(world?.circle).people.filter((card) => worksForHim(card) && card.status === "active" && card.name !== one.name).map((card) => card.name) : [];
  return <article className="ohc-card oh-supplier" data-his={one.his ? "" : undefined}>
    <header><span className="oh-face" aria-hidden="true"><PhotoOr name={one.name}>{initials(one.name)}</PhotoOr></span>
      <div><h3 data-no-translate>{one.name}</h3><p data-no-translate>{`${one.town}, ${one.country}`}</p></div></header>
    <p><span>Sells</span> <b data-no-translate>{drugsSaid(one.drugs)}</b>. <span data-no-translate>{one.manner}</span></p>
    {!one.met ? <><p>You haven&apos;t met.</p><div className="oh-person-press">{press("Meet them", (now) => meetSupplier(now, one.id, date), true)}</div></> : <>
      <p className="oh-supplier-now"><b>{one.his ? "Their business is yours." : one.better ? "You have a better deal." : one.deal ? "You have a deal." : "No deal yet."}</b> {(one.deal || one.his) && <span>{`With them you keep ${part(one.his ? SHARES.his : one.better ? SHARES.better : SHARES.deal)} of every ${fmt(HUNDRED)} your dealers take.`}</span>}</p>
      {one.fight && <><p>{`You're fighting for it. It's yours on ${dayOf(one.fight.due)}.${one.deal ? " Your deal goes on till then." : ""}`}</p><div className="oh-person-press">{press("Call it off", (now) => callOffSupplier(now, one.id))}</div></>}
      {asked === "fight" ? <><p>{`You win in ${days}, on ${dayOf(plan.due)}${plan.begun !== date ? ", after the fight you're in" : ""}. They have ${plan.men} men.${one.deal ? " Your deal goes on till then." : ""} From then on you keep ${part(SHARES.his)} of every ${fmt(HUNDRED)}.`}</p><div className="oh-person-press">{press("Fight", (now) => fightSupplier(now, { id: one.id, date }), true)}{cancel}</div></>
        : asked === "buy" ? <><p>{short ? purse.name ? `It costs ${fmt(one.price)}. ${purse.name} has ${fmt(has)}.` : `It costs ${fmt(one.price)}. You have ${fmt(has)}.` : `${fmt(one.price)}, cash first and then the bank. It's yours at once, and you keep ${part(SHARES.his)} of every ${fmt(HUNDRED)}.`}</p><div className="oh-person-press"><button type="button" data-strong="" disabled={busy || short} onClick={() => write((now) => buyOut(now, player, { id: one.id, date }), done)}>Buy</button>{cancel}</div></>
          : asked === "cut" ? <><p>The deal ends today. Out of every hundred you'd then keep:</p><p data-no-translate>{back}</p><div className="oh-person-press">{press("Cut them out", (now) => cutOut(now, one.id), true)}{cancel}</div></>
            : !one.his && <>
              {one.deal && !one.better && <p>{better?.trust ? "They trust you enough to give you more." : better?.offer ? `${better.offer.name} would sell you the same. Say so, and they'll give you more.` : "For a better deal they'd have to trust you, or hear of an offer from somebody else you've met who sells the same."}</p>}
              <div className="oh-person-press">
                {!one.deal && press(`Make a deal: ${part(SHARES.deal)} of every ${fmt(HUNDRED)}`, (now) => dealWith(now, one.id, date), true)}
                {better && press(`Get a better deal: ${part(SHARES.better)} of every ${fmt(HUNDRED)}`, (now) => betterDeal(now, one.id, date), true)}
                {ask("buy", `Buy them out: ${fmt(one.price)}`)}
                {!one.fight && ask("fight", `Fight for it: ${days}`)}
                {one.deal && ask("cut", "Cut them out")}
              </div></>}
      {one.his && <label className="oh-supplier-runs"><span>Who runs it for you</span><select value={one.runBy} disabled={busy} onChange={(event) => { const name = event.target.value; void write((now) => putIn(now, one.id, name, date)); }}><option value="" data-no-translate="">{one.name}</option>{[...new Set([...people, one.runBy].filter(Boolean))].map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>}
      <div className="oh-supplier-more"><button type="button" className="oh-win-quiet" onClick={() => openTextsWith({ name: one.name })}>Message them</button><button type="button" className="oh-win-quiet" onClick={() => openPersonPage(one.name)}>Their page</button></div>
    </>}
    {error && <p role="alert">{error}</p>}
  </article>;
}

export function SuppliersPart({ world, ...rest }) {
  const fmt = useMoney(world);
  return <section className="oh-suppliers" aria-label="Suppliers">
    <h3>Suppliers</h3>
    <p className="oh-under-how">{`Where your drugs come from. With nobody, you keep ${fmt(SHARES.none * HUNDRED)} of every ${fmt(HUNDRED)} your dealers take. A deal makes it ${fmt(SHARES.deal * HUNDRED)}, a better one ${fmt(SHARES.better * HUNDRED)}, and their business in your hands ${fmt(SHARES.his * HUNDRED)}. Two of them sell every drug, so you can play one against the other. It's never less than you keep now.`}</p>
    <div className="oh-gangs">{suppliersOf(world).map((one) => <Supplier key={one.id} one={one} world={world} {...rest} />)}</div>
  </section>;
}
