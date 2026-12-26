/*! Open Historia — news on the Net, on a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo } from "react";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { daySaid, fold } from "../../../runtime/net/kept.js";
import { forSide } from "../../../runtime/net/headlines.js";
import { AGAINST, FOR, readersMonth } from "../../../runtime/net/news.js";
import { withUse } from "../../../runtime/net/program.js";
import { votesToCome } from "../../../runtime/votes.js";

// What each use of it says on its button (docs/integration/the-net/plan.md, "What he can do").
export const says = { control: "The headlines say what you want", siphon: (_world, country) => `${readersMonth(country)}% more people find your companies`, chaos: "Nobody knows what is true" };

// What the headlines are for: its government, or a side of a vote still to come there. One of them at a time.
function Headlines({ row, net, country }) {
  const { world, date, busy, write } = net, votes = useMemo(() => votesToCome(world, country, { date, beats: getActiveWorldDirection()?.scriptedEvents || [] }), [world, country, date]);
  const pick = (name, label) => <button type="button" key={name} aria-pressed={fold(row.at[0]) === fold(name)} disabled={busy} onClick={() => void write((was, when) => withUse(was, { country, systems: ["news"], use: "control", at: fold(row.at[0]) === fold(name) ? [] : [name] }, when))}>{label}</button>;
  return <div className="oh-net-told">
    <p>{row.at.length ? "The headlines are for:" : "What are the headlines for?"}</p>
    <div>{pick(FOR, "More support for its government")}{pick(AGAINST, "Less support for its government")}</div>
    {votes.map((vote) => <React.Fragment key={vote.id}>
      <p><span data-no-translate>{vote.name}</span>, <span>{daySaid(vote.date, date)}</span></p>
      <div>{vote.sides.map((side) => pick(forSide(vote, side), <><span data-no-translate>{side.name}</span> <em>{side.share}%</em></>))}</div>
    </React.Fragment>)}
  </div>;
}
export const Part = (props) => (props.row.use === "control" ? <Headlines {...props} /> : null);
