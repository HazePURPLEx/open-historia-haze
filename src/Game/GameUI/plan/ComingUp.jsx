/*! Open Historia — Plan's "Coming up" © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every day ahead that his records already give (runtime/comingUp.js), soonest first, and each name leads to its page.
import React, { useMemo, useState } from "react";
import { comingUp } from "../../../runtime/comingUp.js";
import { diffGameDays, formatGameDateReadable } from "../../../runtime/gameDates.js";
import { dayWord } from "../../../runtime/phoneLife.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { useVoteDays } from "../useVoteDays.js";
import { Link } from "../window/Link.jsx";
import { SeeJourney } from "../../Space/FromHere.jsx";
import { PlanName } from "./PlanName.jsx";

const FEW = 20;
export const Said = ({ row, today = "" }) => {
  const name = row.to ? <Link to={row.to}>{row.what}</Link> : <b data-no-translate>{row.what}</b>, more = row.more ? <span data-no-translate>{`, ${row.more}`}</span> : null;
  switch (row.kind) {
    case "vote": return <>{name}{row.more ? <> <span>in</span> <span data-no-translate>{row.more}</span></> : null} {row.won ? <><span>was counted today:</span> <b data-no-translate>{row.won}</b></> : <span>{row.stands ? "is voted on. You're standing." : "is voted on."}</span>}</>;
    case "plan": return <><PlanName what={row.what} who={row.with} />{more}</>;
    case "away": return <><span>Away:</span> {name}{row.until ? <> <span>until</span> <span data-no-translate>{formatGameDateReadable(row.until, "D MMM")}</span></> : null}{row.up && today ? <> <SeeJourney date={today} /></> : null}</>;
    case "birthday": return <>{name} <span>{row.more ? `turns ${row.more}.` : "has a birthday."}</span></>;
    case "own-birthday": return <span>{`You turn ${row.what}.`}</span>;
    case "baby": return <>{name}<span>'s baby is due.</span></>;
    case "research": return <>{name}{row.more ? <> <span>at</span> <span data-no-translate>{row.more}</span></> : null} <span>should be done.</span></>;
    case "build": return <>{name} <span>should be ready.</span></>;
    case "study": return <>{name} <span>ends.</span></>;
    case "release": return <><b data-no-translate>{row.what}</b> <span>comes out, from</span> <Link to={row.to}>{row.more}</Link></>;
    case "deal": return <><b data-no-translate>{row.what}</b>, <Link to={row.to}>{row.more}</Link></>;
    case "deal-ends": return <><span>Your deal with</span> <Link to={row.to}>{row.more}</Link> <span>ends.</span></>;
    default: return <>{name}{more}</>;
  }
};

export function ComingUp({ game }) {
  const world = useRuntimeState("world", (value) => value), today = game.gameDate, votes = useVoteDays(today), [all, setAll] = useState(false);
  const rows = useMemo(() => comingUp(world, today, { votes, player: game.country }), [world, today, votes, game.country]);
  if (!rows.length) return <p>Nothing is down for the year ahead. Your plans, votes, birthdays and what you're building come here as they get a day.</p>;
  return <div className="ohc-card oh-plan-days">
    {(all ? rows : rows.slice(0, FEW)).map((row, at) => {
      const days = diffGameDays(today, row.date);
      return <div key={`${row.kind}${row.date}${row.what}${at}`} data-coming={row.kind}>
        <time>{dayWord(row.date, today) && days < 2 ? <b>{dayWord(row.date, today)}</b> : <b data-no-translate>{formatGameDateReadable(row.date, row.date.slice(0, -6) === today.slice(0, -6) ? "D MMM" : "D MMM YYYY")}</b>}{days > 1 && <em>{days < 60 ? `in ${days} days` : `in ${Math.round(days / 30.4)} months`}</em>}</time>
        <p><Said row={row} today={today} /></p>
      </div>;
    })}
    {rows.length > FEW && <button type="button" className="oh-win-quiet" onClick={() => setAll((was) => !was)}>{all ? "Show fewer" : `Show all ${rows.length}`}</button>}
  </div>;
}
