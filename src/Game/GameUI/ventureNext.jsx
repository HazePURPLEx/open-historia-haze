/*! Open Historia — a rival of one of his businesses he could buy out, on its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stands between a business of his and the rest of its trade: the firm for sale in its own trade and country, what it would make of him
// there, and one button that puts his name over its door (runtime/firmsForSale.js rivalOf). Shown where he can pay for it, or where it is the
// only way left to grow at home.
import React, { useMemo } from "react";
import { rivalOf, standingWord, tradeOfHis } from "../../runtime/firmsForSale.js";
import { withThe } from "../../runtime/hisOffice.js";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { isPlace, unitOf } from "../../runtime/ventures.js";
import { pill, soft } from "./window/kit.js";

const count = (value) => Number(value || 0).toLocaleString("en-GB");

export function VentureRival({ world, game, venture, stuck, fmt, locked, busy, onBuy }) {
  const date = String(game?.gameDate || ""), player = String(game?.country || "");
  const rival = useMemo(() => (world ? rivalOf(world, player, venture, { date }) : null), [world, player, venture, date]);
  if (!rival || (rival.short > 0 && !stuck)) return null;
  const { venture: firm, price, makes, now, then, hold, joins, short, size, country, payer } = rival, there = withThe(polityDisplayName(country));
  return <section className="ohc-card" aria-label="A rival for sale" style={{ order: 7 }}><small>A rival for sale</small><div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem 0.8rem" }}>
    <div style={{ flex: "1 1 15rem", minWidth: 0 }}>
      <div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{firm.name}</div>
      <div style={soft}><span data-no-translate>{isPlace(firm) ? `${count(firm.sites)} ${firm.sites === 1 ? "place" : "places"}` : `${count(firm.audience)} ${unitOf(firm)}`}, {count(firm.staff)} {Number(firm.staff) === 1 ? "person" : "people"}, {fmt(makes, { signed: true })} a month. Yours for {fmt(price)}{rival.cheap ? ", half what it's worth" : ""}.</span></div>
      <div style={soft}>
        <span data-no-translate>{then > now ? `With it you'd be ${standingWord(then)} in ${there}.` : now > 0 ? `You're ${standingWord(now)} in ${there}.` : ""}</span>
        {hold > 0 && <> <span style={{ color: "#fcd34d" }}>{`They'd need you more: +${hold} to your standing there.`}</span></>}
        {short > 0 && <> <span>{`${payer || "You"} ${payer ? "is" : "are"} ${fmt(short)} short of it.`}</span></>}
      </div>
    </div>
    {!locked && !(short > 0) && <button type="button" disabled={busy} title={joins ? "Its places, people and customers become this one's" : "It stays a company of its own beside this one"} onClick={() => onBuy({ country, trade: tradeOfHis(venture), size, owner: joins ? venture.name : venture.owner || "him" })} style={pill(true)}>Buy it out</button>}
  </div></section>;
}
