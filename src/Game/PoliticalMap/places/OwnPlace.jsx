/*! Open Historia — buying the place whose card is open, or a part of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What it costs and brings is runtime/placeForSale.js's, and said before he presses. Once his it is a business of his, and its own page has the rest.
import React, { useState } from "react";
import { hisAt, hisMonth, PARTS, partOf, placeForSale, restOf, withPlaceBought, withRestBought } from "../../../runtime/placeForSale.js";
import { busyOf, streetSaid } from "../../../runtime/streetTrade.js";
import { reachOf, unitOf } from "../../../runtime/ventures.js";
import { openLife } from "../openHis.js";

const PART_SAID = { 25: "A quarter", 50: "Half", 100: "All of it" }, count = (value) => Math.round(Number(value) || 0).toLocaleString("en-GB");
const Rows = ({ rows }) => <dl>{rows.map(([name, say, game = false]) => <div key={name}><dt>{name}</dt><dd data-no-translate={game ? undefined : ""}>{say}</dd></div>)}</dl>;

function Sale({ sale, near, world, fmt, said, onBuy }) {
  const [part, setPart] = useState(100), { venture, price, makes, cheap } = sale, share = part / 100;
  return <form className="oh-spot-form" onSubmit={(event) => { event.preventDefault(); onBuy(part); }}>
    <Rows rows={[
      ["Its street", streetSaid(busyOf(world, near)), true],
      ["Others near it", count(near)],
      ["Room for", `${count(reachOf(venture))} ${unitOf(venture)}`],
      ["People working there", count(venture.staff)],
      ["It makes a month", fmt(makes)],
      ...(part < 100 ? [["Your part of that", fmt(makes * share)]] : []),
    ]} />
    {cheap && <p>Times are bad, so it goes at half what it's worth.</p>}
    <label><span>How much of it</span><select value={part} onChange={(event) => setPart(Number(event.target.value))}>{PARTS.map((one) => <option key={one} value={one}>{PART_SAID[one]}</option>)}</select></label>
    <button type="submit" disabled={said.busy}><span>Buy for</span> <span data-no-translate="">{fmt(price * share)}</span></button>
  </form>;
}

/** The lines of it for the card (SpotCard.jsx): `how`: { town, country, place, near }, where it is and how many others stand near it. */
export const ownLines = ({ spot, how, world, date, player, fmt, said, onDone }) => {
  const his = hisAt(world, spot);
  if (his) {
    const rest = restOf(world, his), part = partOf(his);
    return [
      { key: "own", kind: spot.kind, title: part < 100 ? "Partly yours" : "Yours", sub: <><span data-no-translate="">{`${part}% · ${fmt(hisMonth(world, player, his), { signed: true })}`}</span> <span>a month to you. Opens its page</span></>, press: () => openLife({ kind: "business", id: his.id, name: his.name, venture: true }) },
      ...(part < 100 ? [{ key: "rest", kind: spot.kind, title: "Buy the rest of it", sub: "Then all it makes is yours", right: fmt(rest.price), press: () => void said.write((was) => withRestBought(was, player, his.id, { date }), onDone) }] : []),
    ];
  }
  const sale = placeForSale(world, spot, { ...how, date });
  return sale ? [{ key: "buy", kind: spot.kind, title: "Buy this place", sub: "All of it or a part. It joins your businesses", right: fmt(sale.price), form: <Sale sale={sale} near={how.near} world={world} fmt={fmt} said={said} onBuy={(part) => void said.write((was) => withPlaceBought(was, player, spot, { ...how, part, date }), onDone)} /> }] : [];
};
