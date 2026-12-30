/*! Open Historia — the market of a station: what they sell, what they want, his ship, and changing money © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same in the window he opens at the counter (StationWalk.jsx, wide) and on the card of a small station or a colony (StationsHere.jsx, narrow): it goes by the room it has.
// It only shows and presses what runtime/space/age/buying.js does. Nothing here asks an AI.
import React, { useEffect, useRef, useState } from "react";
import { fortuneOf } from "../../../runtime/space/purse.js";
import { bringsOf, costOf, marketAt, mostOf, wantedAt, withBought, withChanged, withSold } from "../../../runtime/space/age/buying.js";
import { creditsOf, creditsSaid, creditWorth } from "../../../runtime/space/age/credits.js";
import { goodBy } from "../../../runtime/space/age/goods.js";
import { holdOf, holdRoom, holdUsed } from "../../../runtime/space/age/hold.js";
import { moneySaid } from "../spaceView.js";
import "./trade.css";

const loadsSaid = (many) => (many === 1 ? "1 load" : `${many} loads`);
const LIVED = Object.freeze({
  people: { from: "Grown on worlds with soil, or under domes.", use: "Everybody eats." },
  building: { from: "Melted from ore on rocky worlds.", use: "Homes, stations and ships are built of it." },
  ships: { from: "Made where there is ice or gas to make it from.", use: "Every ship burns it." },
});
const picture = (key) => `${import.meta.env.BASE_URL}space-age/goods/${key}.webp`;
// How a price stands to the usual one, in words: at most a little off says nothing.
const offBy = (price, usual) => { const part = Math.round((price / usual - 1) * 100); return Math.abs(part) < 3 ? { says: "Usual price", way: "" } : { says: `${Math.abs(part)}% ${part < 0 ? "under" : "over"} usual`, way: part < 0 ? "low" : "high" }; };

function Row({ one, picked, beside, onPick, selling, children }) {
  const off = offBy(selling ? one.brings : one.price, one.usual);
  return <li><button type="button" className="oh-trade-row" aria-pressed={picked} data-beside={beside ? "" : undefined} onClick={() => onPick(one.key)}>
    <img src={picture(one.key)} alt="" />
    <span><b>{one.name}</b><i data-good={off.way && (off.way === "low") !== selling ? "" : undefined} data-bad={off.way && (off.way === "low") === selling ? "" : undefined}>{off.says}</i></span>
    <span className="oh-trade-price"><b>{creditsSaid(selling ? one.brings : one.price)}</b>{one.has > 0 && <i>You have {one.has}</i>}</span>
  </button>{children}</li>;
}

// The one he has pressed: what it is, how many, and buying or selling it.
function Deal({ one, world, when, station, said }) {
  const { date } = when, can = one.sells ? mostOf(world, station.id, one.key, date) : 0, most = Math.max(can, one.has), [asked, setAsked] = useState(1), many = Math.max(1, Math.min(asked, most || 1));
  const buys = many <= can, sells = many <= one.has, brings = bringsOf(world, station.id, one.key, Math.min(many, one.has || many), date), gained = one.paid && sells ? brings - Math.round((one.spent * many) / one.has) : 0;
  const { from, use } = goodBy(one.key) || LIVED[one.key] || {}, wanted = one.dear ? [] : wantedAt(world, one.key, station.id, date).slice(0, 3);
  return <article className="oh-trade-deal">
    <header><img src={picture(one.key)} alt="" /><div><h3>{one.name}</h3><p>{from}</p><p>{use}</p></div></header>
    {wanted.length > 0 && <div className="oh-space-line"><span>They pay well at</span><b data-no-translate="">{wanted.map(({ name }) => name).join(", ")}</b></div>}
    {one.paid > 0 && <div className="oh-space-line"><span>You paid for each</span><b>{creditsSaid(one.paid)}</b></div>}
    <div className="oh-trade-many">
      <button type="button" aria-label="One less" disabled={many <= 1} onClick={() => setAsked(many - 1)}>−</button>
      <input type="range" min="1" max={Math.max(1, most)} value={many} disabled={most < 2} aria-label="How many loads" onChange={(event) => setAsked(Number(event.target.value))} />
      <button type="button" aria-label="One more" disabled={many >= most} onClick={() => setAsked(many + 1)}>+</button>
      <b>{loadsSaid(many)}</b>
    </div>
    <div className="oh-trade-press">
      {one.sells && <button type="button" className="oh-space-go" disabled={said.busy || !buys} onClick={() => void said.write((was) => withBought(was, { at: station.id, key: one.key, many }, when))}>Buy {many}<span>{creditsSaid(costOf(world, station.id, one.key, many, date))}</span></button>}
      <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || !sells} onClick={() => void said.write((was) => withSold(was, { at: station.id, key: one.key, many }, when))}>Sell {many}<span>{creditsSaid(brings)}</span></button>
    </div>
    {gained !== 0 && <p className="oh-trade-gain" data-less={gained < 0 ? "" : undefined}>{gained > 0 ? `You make ${creditsSaid(gained)} on that.` : `You lose ${creditsSaid(-gained)} on that.`}</p>}
    {one.sells && !buys && <p className="oh-space-under">{can > 0 ? `You can buy ${can} more at most.` : holdRoom(world) < 1 ? "Your ship is full." : "You haven't enough credits for that. You can change money here."}</p>}
    {!one.sells && !one.has && <p className="oh-space-under">They buy this here, and have none to sell.</p>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </article>;
}

// (Scrolled to where it can be read.)
function Under({ children }) { const box = useRef(null); useEffect(() => { box.current?.scrollIntoView({ block: "nearest" }); }, []); return <div className="oh-trade-under" ref={box}>{children}</div>; }

function Change({ world, player, when, station, said }) {
  const [back, setBack] = useState(false), [text, setText] = useState("5000"), worth = creditWorth(world), holds = fortuneOf(world, player), counted = Number.isFinite(holds) && holds !== null;
  const most = back ? creditsOf(world) : counted ? Math.floor(holds / worth) : Infinity, many = Math.floor(Number(text.replace(/[,\s]/g, "")) || 0), fits = many > 0 && many <= most;
  return <article className="oh-trade-change">
    <small>Change money</small>
    <div className="oh-space-line"><span>Rate</span><b>1,000 cr is {moneySaid(1000 * worth)}</b></div>
    <div className="oh-trade-ways"><div role="group" aria-label="Which way"><button type="button" aria-pressed={!back} onClick={() => setBack(false)}>Into credits</button><button type="button" aria-pressed={back} onClick={() => setBack(true)}>Out of credits</button></div></div>
    <label className="oh-space-line"><span>How many credits</span><input inputMode="numeric" value={text} maxLength={15} onChange={(event) => setText(event.target.value)} /></label>
    {counted && <div className="oh-space-line"><span>Your money at home</span><b>{moneySaid(holds)}</b></div>}
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || !fits} onClick={() => void said.write((was) => withChanged(was, player, { at: station.id, many, back }, when))}>{back ? `Change ${creditsSaid(many)} into ${moneySaid(many * worth)}` : `Change ${moneySaid(many * worth)} into ${creditsSaid(many)}`}</button>
  </article>;
}

export function Trade({ world, player, when, said, station }) {
  const { date } = when, rows = marketAt(world, station.id, date), room = holdRoom(world), used = holdUsed(world), jobs = holdOf(world).filter(({ job }) => job).reduce((sum, { many }) => sum + many, 0);
  const sold = rows.filter((one) => one.sells), wants = rows.filter((one) => !one.sells && one.dear), rest = rows.filter((one) => !one.sells && !one.dear), [pick, setPick] = useState(""), picked = rows.find((one) => one.key === pick) || [...wants].sort((a, b) => b.brings * b.has - a.brings * a.has).find((one) => one.has) || sold[0], choose = (key) => { said.clear(); setPick(key); };
  const List = ({ name, all, selling = false }) => (all.length > 0 ? <section><small>{name}</small><ul>{all.map((one) => <Row key={one.key} one={one} selling={selling} picked={pick === one.key} beside={picked?.key === one.key} onPick={choose}>{pick === one.key && <Under><Deal {...{ one, world, when, station, said }} /></Under>}</Row>)}</ul></section> : null);
  // (Where there is no room beside the lists, what he pressed opens under it.)
  return <div className="oh-trade"><div className="oh-trade-all"><div>
    <div className="oh-trade-top">
      <div><small>Your credits</small><b>{creditsSaid(creditsOf(world))}</b></div>
      <div><small>In your ship</small><b>{Number.isFinite(room) ? `${used} of ${used + room} loads` : loadsSaid(used)}</b>{Number.isFinite(room) && <i className="oh-trade-hold" aria-hidden="true"><u style={{ width: `${(used / Math.max(1, used + room)) * 100}%` }} /></i>}{jobs > 0 && <em>{loadsSaid(jobs)} for jobs</em>}</div>
    </div>
    <div className="oh-trade-lists">{List({ name: "They sell", all: sold })}<div>{List({ name: "They want", all: wants, selling: true })}{List({ name: "Also in your ship", all: rest, selling: true })}</div></div></div>
    <div className="oh-trade-side">{picked && <div className="oh-trade-beside"><Deal key={picked.key} {...{ one: picked, world, when, station, said }} /></div>}<Change {...{ world, player, when, station, said }} /></div>
  </div></div>;
}
