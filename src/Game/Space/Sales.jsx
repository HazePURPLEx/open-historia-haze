/*! Open Historia — what he sells countries from space: power from the Sun, metal from the asteroids, and medicine from his colonies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the overview, once he has found either. Prices, days and money are the game's own (runtime/space/age/sales.js), and each press has its Undo.
import React, { useState } from "react";
import COUNTRY_NAMES from "../../runtime/generated/countryNames.js";
import { knows } from "../../runtime/space/program.js";
import { comes, fromColonies, needsFromSpace, SALES } from "../../runtime/space/age/aloft.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { moreMonth, priceOfStation, saleMonth, STATION_DAYS, withSale, withSaleTo } from "../../runtime/space/age/sales.js";
import { landsFor, named } from "./OverCountry.jsx";
import { FromResearch } from "./WorthNow.jsx";
import { daySaid, moneySaid } from "./spaceView.js";

const LANDS = [...new Set(Object.values(COUNTRY_NAMES))], KINDS = Object.keys(SALES);
const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);
export const canSell = (world, date) => KINDS.some((key) => knows(world, SALES[key].tech, date)) || ageOf(world).sells.length > 0;

function Country({ world, label, value, onPick, disabled = false, none = "Choose" }) {
  return <label className="oh-space-line"><span>{label}</span><select value={value} disabled={disabled} onChange={(event) => onPick(event.target.value)}><option value="">{none}</option>{landsFor(world, "", LANDS).map(([key, name]) => <option key={key} value={key} data-no-translate="">{name}</option>)}</select></label>;
}
const SHOWN = 5;
export function SalesCard({ world, player, when, said, sent = "" }) {
  const { date } = when, sells = ageOf(world).sells, [what, setWhat] = useState(SALES[sent] ? sent : ""), [to, setTo] = useState(""), [many, setMany] = useState("1"), [open, setOpen] = useState(""), [all, setAll] = useState(false);
  if (!canSell(world, date)) return null;
  const count = Math.max(1, Math.min(1000, Math.floor(Number(many)) || 1)), sale = { country: to, what, many: count }, tried = what && to ? withSale(world, player, sale, when) : null;
  const how = (one) => (!one.country ? "Nobody has it now" : one.what === "power" ? (one.on > date ? <>Ready on <span data-no-translate="">{daySaid(one.on)}</span></> : `${moneySaid(saleMonth(world, one, date))} a month`) : comes(world, one.what, date) ? (one.what === "medicine" || fromColonies(world, date).metal ? "From your colonies" : "From your Freighters") : one.what === "medicine" ? "Nothing yet: it takes a laboratory in a colony, and a Freighter that trades with the Earth" : "Nothing yet: no Freighters bring any");
  // (Far on, half the world buys: a few of them stand here, so that what he can sell next is never pages away.)
  const shown = all || sells.length <= SHOWN + 1 ? sells : sells.slice(0, SHOWN);
  return <article data-form={SALES[sent] ? sent : undefined}>
    <small>What countries buy from you</small>
    <FromResearch of={["sunPower", "needed"]} />
    {!sells.length && <p>A country that runs on what you bring from space needs you, and listens to you for it.</p>}
    {shown.map((one) => { const needs = one.country ? needsFromSpace(world, one.country, date).find((row) => row.what === SALES[one.what].need) : null; return <div key={one.id}>
      <button type="button" className="oh-win-row" aria-expanded={open === one.id} onClick={() => { said.clear(); setOpen(open === one.id ? "" : one.id); }}><span>{one.country ? <span data-no-translate="">{capital(named(one.country))}</span> : "No country"}</span><em>{one.what === "power" ? (one.many === 1 ? "1 power station" : `${one.many} power stations`) : one.what === "metal" ? "Metal" : "Medicine"}. {how(one)}</em></button>
      {open === one.id && <div className="oh-fleet-in">
        {needs && <div className="oh-space-line"><span>Need of you there</span><b>+{needs.worth}</b></div>}
        <Country world={world} label={one.country ? "Sell it to another instead" : "Sell it to"} value="" disabled={said.busy} onPick={(next) => { if (next) void said.write((was) => withSaleTo(was, one.id, next, when), () => setOpen("")); }} />
        {one.country && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withSaleTo(was, one.id, "", when), () => setOpen(""))}>{one.what === "power" ? "Turn it off for them" : "Sell them no more"}</button>}
      </div>}
    </div>; })}
    {sells.length > SHOWN + 1 && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show less" : `Show all ${sells.length}`}</button>}
    <div className="oh-space-jobs">{KINDS.map((key) => { const has = knows(world, SALES[key].tech, date); return <button type="button" key={key} disabled={!has} data-locked={has ? undefined : ""} aria-pressed={what === key} onClick={() => { said.clear(); setWhat(what === key ? "" : key); }}><b>{SALES[key].label}</b><span>{key === "power" ? `A station that sends power down. The first in a country brings ${moneySaid(moreMonth(world, ""))} a month, and each after it a little less.` : key === "metal" ? "What your Freighters bring and your colonies have over, shared among whoever buys it. Prices fall there." : "What the laboratories in your colonies make, shared among whoever buys it. Hospitals get better there."}</span><em>{!has ? `Needs ${SALES[key].tech}` : key === "power" ? `${moneySaid(priceOfStation(world, date))} each, ready in ${STATION_DAYS} days` : comes(world, key, date) ? (key === "medicine" ? "Your colonies make it" : "Your Freighters bring it") : key === "medicine" ? "Needs a laboratory in a colony, and a Freighter that trades with the Earth" : "Send Freighters to trade at the asteroids"}</em></button>; })}</div>
    {what && <>
      <Country world={world} label="For" value={to} onPick={setTo} />
      {what === "power" && <label className="oh-space-line"><span>How many</span><input type="number" min="1" max="1000" value={many} onChange={(event) => setMany(event.target.value)} /></label>}
      {what === "power" && to && <div className="oh-space-line"><span>Brings you</span><b>{moneySaid(moreMonth(world, to, count))} more a month</b></div>}
      {tried?.problem && <p className="oh-space-under">{tried.problem}</p>}
      <button type="button" className="oh-space-go" disabled={said.busy || !tried || Boolean(tried.problem)} onClick={() => void said.write((was) => withSale(was, player, sale, when), () => { setWhat(""); setTo(""); setMany("1"); })}>{what === "power" ? <>Build {count === 1 ? "it" : count}, {moneySaid(priceOfStation(world, date) * count)}</> : "Sell it to them"}</button>
    </>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}
