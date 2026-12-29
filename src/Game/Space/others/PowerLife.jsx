/*! Open Historia — how a great people lives, and what it has with the others © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the page of each of them (PeopleCard.jsx, HurnCard.jsx): what it holds, what it has in store and what that costs there, what it thinks of whoever else he has met and why, their treaty or
// their war, and the wars that are over. All of it is runtime/space/age/powers.js; here it is only shown.
import React from "react";
import { regionName } from "../../../runtime/space/age/galaxy.js";
import { powerSeen } from "../../../runtime/space/age/powers.js";
import { starName, whySaid } from "../../../runtime/space/age/powerWars.js";
import { daySaid } from "../spaceView.js";
import { moodWord, pointsSaid } from "./peopleSaid.js";
import "./others.css";

const many = (value) => Math.round(value).toLocaleString("en-GB"), Line = ({ says, children }) => <div className="oh-space-line"><span>{says}</span><b>{children}</b></div>;
// (Of `it`, the other people, as in "the Hurn".)
const WHY_THEM = Object.freeze({
  start: () => "How they have always got on", treaty: () => "Their trade treaty", trade: (it) => `They buy from ${it}`, border: () => "They live side by side", good: (it) => `A good turn ${it} did them`, bad: (it) => `A quarrel with ${it}`,
  short: (it, good) => `They go short of ${good}, and ${it} have enough`, ended: (it) => `${it.replace(/^t/, "T")} let a treaty go`, attacked: (it) => `${it.replace(/^t/, "T")} attacked them`, taken: (it) => `${it.replace(/^t/, "T")} took a region of theirs`,
});
const FOR = Object.freeze({ people: "food", building: "metal", ships: "fuel" });
const priceWord = (price) => (price >= 150 ? "very dear" : price >= 115 ? "dear" : price <= 70 ? "very cheap" : price <= 88 ? "cheap" : "the usual price");

function Good({ one, nameOf }) {
  const with_ = [one.buys.length && `bought from ${one.buys.map(nameOf).join(" and ")}`, one.sells.length && `sold to ${one.sells.map(nameOf).join(" and ")}`].filter(Boolean).join(", ");
  return <div className="oh-space-line"><span>{one.name}<em className="oh-people-till">{`${priceWord(one.price).replace(/^./, (first) => first.toUpperCase())} there${with_ ? `, ${with_}` : ""}`}</em></span><b data-short={one.short ? "" : undefined}>{one.short ? `Short for ${one.short === 1 ? "a month" : `${many(one.short)} months`}` : one.months < 1 ? "Less than a month in store" : `${many(Math.floor(one.months))} ${Math.floor(one.months) === 1 ? "month" : "months"} in store`}</b></div>;
}

function War({ world, war, date, names, go }) {
  const { region, held } = { region: regionName(world, war.aim), held: names[war.held] }, last = war.fights.at(-1);
  return <>
    <p><b>{`They are at war over ${region} since ${daySaid(war.since)}, because ${whySaid(war.why, war.by, war.on)}.`}</b></p>
    <Line says={`Who holds ${starName(war.star)}`}>{held.replace(/^t/, "T")}</Line>
    {[...war.fights].reverse().slice(0, 4).map((one) => <p className="oh-space-under" key={one.on}>{`${daySaid(one.on)}: ${names[one.won]} won. ${Object.entries(one.sides).map(([id, [had, lost]]) => `${names[id].replace(/^t/, "T")} lost ${many(lost)} of ${many(had)} warships.`).join(" ")}`}</p>)}
    {!last && <p className="oh-space-under">Nobody has fought yet.</p>}
    <button type="button" className="oh-win-row" onClick={() => go({ star: war.star, level: 2 })}><span>They fight at <span data-no-translate="">{starName(war.star)}</span></span><em>Go there</em></button>
  </>;
}

function Other({ world, id, self, one, date, go }) {
  const names = { [id]: self, [one.id]: one.in }, up = one.name;
  return <article>
    <small>{`What they think of ${one.in}`}</small>
    <span className="oh-faction-mood" data-mood={one.mood >= 70 ? "high" : one.mood < 25 ? "low" : undefined}><b>{moodWord(one.mood)}</b><i><u style={{ width: `${one.mood}%` }} /></i><em data-no-translate="">{one.mood}</em></span>
    {one.reasons.map((row) => <div className="oh-space-line" key={`${row.kind}${row.good || ""}`}><span>{WHY_THEM[row.kind](one.in, FOR[row.good])}{row.till && <em className="oh-people-till">{`until ${daySaid(row.till)}`}</em>}</span><b data-no-translate="">{pointsSaid(row)}</b></div>)}
    {one.war ? <War {...{ world, date, names, go }} war={one.war} />
      : one.warned ? <p><b>{`${one.warned.by === id ? "They" : up} go to war over ${regionName(world, one.warned.aim)} on ${daySaid(one.warned.due)}, if nothing changes by then: ${whySaid(one.warned.why, one.warned.by, one.warned.on)}.`}</b></p>
        : one.treaty ? <p>{`They have a trade treaty since ${daySaid(one.treaty.since)}. It runs until ${daySaid(one.treaty.till)}, and then both are asked again.`}</p>
          : one.truce ? <p>{`After their war they leave each other alone until ${daySaid(one.truce)}. They sell each other nothing.`}</p>
            : <p>{`They have no treaty.${one.no ? ` In ${one.no.on.slice(0, 4)} ${names[one.no.by]} said no to one.` : ""}`}</p>}
  </article>;
}

export function PowerLife({ world, when, go, id, self }) {
  const { date } = when, now = powerSeen(world, id, date); if (!now) return null;
  const nameOf = (key) => now.others.find((one) => one.id === key)?.in || "";
  return <>
    <article>
      <small>How they live</small>
      <Line says="Regions of the galaxy">{many(now.regions)}</Line>
      <Line says="Warships">{many(now.ships)}</Line>
      {now.goods.map((one) => <Good key={one.key} one={one} nameOf={nameOf} />)}
    </article>
    {now.others.map((one) => <Other key={one.id} {...{ world, id, self, one, date, go }} />)}
    {now.past.length > 0 && <article>
      <small>Their wars</small>
      {now.past.slice(0, 6).map((one) => { const other = nameOf(one.by === id ? one.on : one.by); return <p className="oh-space-news" key={one.id}><em data-no-translate="">{`${one.since.slice(0, 4)} to ${one.till.slice(0, 4)}`}</em>{`${one.by === id ? `They attacked ${other}` : `${other.replace(/^t/, "T")} attacked them`} over ${regionName(world, one.aim)}, and ${one.took === (one.by === id) ? "won" : "lost"}. ${one.fights === 1 ? "One battle." : one.fights ? `${many(one.fights)} battles.` : "No battle was fought."}`}</p>; })}
    </article>}
  </>;
}
