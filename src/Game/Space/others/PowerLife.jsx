/*! Open Historia — how a great people lives, and what it has with the others © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the page of each of them (PeopleCard.jsx, HurnCard.jsx): what it holds, what it has in store and what that costs there, what it thinks of whoever else he has met and why, their treaty or
// their war, and the wars that are over. All of it is runtime/space/age/powers.js; here it is shown, with the two things he can do about it (powerWord.js).
import React from "react";
import { regionName } from "../../../runtime/space/age/galaxy.js";
import { powerSeen } from "../../../runtime/space/age/powers.js";
import { starName, whySaid } from "../../../runtime/space/age/powerWars.js";
import { helpOf, withHelp, withWord, wordOf } from "../../../runtime/space/age/powerWord.js";
import { creditSaid, daySaid } from "../spaceView.js";
import { moodWord, pointsSaid } from "./peopleSaid.js";
import "./others.css";

const many = (value) => Math.round(value).toLocaleString("en-GB"), Line = ({ says, children }) => <div className="oh-space-line"><span>{says}</span><b>{children}</b></div>;
// (Of `it`, the other people, as in "the Hurn".)
const WHY_THEM = Object.freeze({
  start: () => "How they have always got on", treaty: () => "Their trade treaty", trade: (it) => `They buy from ${it}`, border: () => "They live side by side", good: (it) => `A good turn ${it} did them`, bad: (it) => `A quarrel with ${it}`,
  short: (it, good) => `They go short of ${good}, and ${it} have enough`, ended: (it) => `${it.replace(/^t/, "T")} let a treaty go`, attacked: (it) => `${it.replace(/^t/, "T")} attacked them`, taken: (it) => `${it.replace(/^t/, "T")} took a region of theirs`,
});
const FOR = Object.freeze({ people: "food", building: "metal", ships: "fuel" });
const BAD = Object.freeze({ people: "A bad harvest this year", building: "Mines fell in this year", ships: "A fire in the works this year" });
const priceWord = (price) => (price >= 150 ? "very dear" : price >= 115 ? "dear" : price <= 70 ? "very cheap" : price <= 88 ? "cheap" : "the usual price");

function Good({ one, nameOf }) {
  const with_ = [one.buys.length && `bought from ${one.buys.map(nameOf).join(" and ")}`, one.sells.length && `sold to ${one.sells.map(nameOf).join(" and ")}`].filter(Boolean).join(", ");
  return <div className="oh-space-line"><span>{one.name}<em className="oh-people-till">{`${priceWord(one.price).replace(/^./, (first) => first.toUpperCase())} there${with_ ? `, ${with_}` : ""}${one.bad ? `. ${BAD[one.key]}` : ""}`}</em></span><b data-short={one.short ? "" : undefined}>{one.short ? `Short for ${one.short === 1 ? "a month" : `${many(one.short)} months`}` : one.months < 1 ? "Less than a month in store" : `${many(Math.floor(one.months))} ${Math.floor(one.months) === 1 ? "month" : "months"} in store`}</b></div>;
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

// He speaks between the two of them (powerWord.js): what each would say, and why, before he asks.
const WHY_WORD = Object.freeze({ them: (it) => `What they think of ${it}`, you: () => "What they think of you", lost: () => "Warships they have lost", hunger: () => "They go short of something" });
function Word({ world, id, one, when, said }) {
  const it = wordOf(world, id, one.id, when.date); if (!it || it.no) return null; const peace = it.what === "peace";
  return <details className="oh-voice" data-yes={it.sides.every(({ yes }) => yes) ? "" : undefined}>
    <summary><span>{peace ? "Speak for peace between them" : "Speak for a treaty between them"}</span><em>{it.sides.every(({ yes }) => yes) ? "Both would say yes" : it.sides.some(({ yes }) => yes) ? "One would say no" : "Both would say no"}</em></summary>
    {it.sides.map((side, n) => <React.Fragment key={side.id}>
      <Line says={`${side.name} would say ${side.yes ? "yes" : "no"}`}>{`${side.sum} of ${it.from}`}</Line>
      {side.rows.map((row) => <div className="oh-space-line" key={row.kind}><span><em className="oh-people-till">{WHY_WORD[row.kind](n ? one.selfIn : one.in)}</em></span><b data-no-translate="">{pointsSaid(row)}</b></div>)}
    </React.Fragment>)}
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || Boolean(it.again)} onClick={() => void said.write((was) => withWord(was, id, one.id, when))}>{peace ? "Ask both to make peace" : "Ask both to sign"}</button>
    <p className="oh-space-under">{it.again ? `You can ask them again from ${daySaid(it.again)}.` : peace ? "Whoever holds the star then keeps the region." : "They sell each other more with a treaty, and don't go to war while it runs."}</p>
  </details>;
}
// What they lack, or have least of, sent by him.
function Help({ world, player, id, when, said }) {
  const it = helpOf(world, id, when.date); if (!it) return null;
  return <>
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || Boolean(it.again)} onClick={() => void said.write((was) => withHelp(was, player, id, when))}>{`Send them ${many(it.loads)} loads of ${it.name.toLowerCase()}, ${it.price ? creditSaid(it.price) : "from your stores"}`}</button>
    <p className="oh-space-under">{it.again ? `You can send them something again from ${daySaid(it.again)}.` : it.short ? "They go short of it. They will remember who helped." : "It is what they have least of."}</p>
  </>;
}

function Other({ world, id, self, one, when, said, go }) {
  const { date } = when, names = { [id]: self, [one.id]: one.in }, up = one.name;
  return <article>
    <small>{`What they think of ${one.in}`}</small>
    <span className="oh-faction-mood" data-mood={one.mood >= 70 ? "high" : one.mood < 25 ? "low" : undefined}><b>{moodWord(one.mood)}</b><i><u style={{ width: `${one.mood}%` }} /></i><em data-no-translate="">{one.mood}</em></span>
    {one.reasons.map((row) => <div className="oh-space-line" key={`${row.kind}${row.good || ""}`}><span>{WHY_THEM[row.kind](one.in, FOR[row.good])}{row.till && <em className="oh-people-till">{`until ${daySaid(row.till)}`}</em>}</span><b data-no-translate="">{pointsSaid(row)}</b></div>)}
    {one.war ? <War {...{ world, date, names, go }} war={one.war} />
      : one.warned ? <p><b>{`${one.warned.by === id ? "They" : up} go to war over ${regionName(world, one.warned.aim)} on ${daySaid(one.warned.due)}, if nothing changes by then: ${whySaid(one.warned.why, one.warned.by, one.warned.on)}.`}</b></p>
        : one.treaty ? <p>{`They have a trade treaty since ${daySaid(one.treaty.since)}. It runs until ${daySaid(one.treaty.till)}, and then both are asked again.`}</p>
          : one.truce ? <p>{`After their war they leave each other alone until ${daySaid(one.truce)}. They sell each other nothing.`}</p>
            : <p>{`They have no treaty.${one.no ? ` In ${one.no.on.slice(0, 4)} ${names[one.no.by]} said no to one.` : ""}`}</p>}
    <Word {...{ world, id, when, said }} one={{ ...one, selfIn: self }} />
  </article>;
}

export function PowerLife({ world, player, when, said, go, id, self }) {
  const { date } = when, now = powerSeen(world, id, date); if (!now) return null;
  const nameOf = (key) => now.others.find((one) => one.id === key)?.in || "";
  return <>
    <article>
      <small>How they live</small>
      <Line says="Regions of the galaxy">{many(now.regions)}</Line>
      <Line says="Warships">{many(now.ships)}</Line>
      {now.goods.map((one) => <Good key={one.key} one={one} nameOf={nameOf} />)}
      <Help {...{ world, player, id, when, said }} />
    </article>
    {now.others.map((one) => <Other key={one.id} {...{ world, id, self, one, when, said, go }} />)}
    {now.past.length > 0 && <article>
      <small>Their wars</small>
      {now.past.slice(0, 6).map((one) => { const other = nameOf(one.by === id ? one.on : one.by); return <p className="oh-space-news" key={one.id}><em data-no-translate="">{`${one.since.slice(0, 4)} to ${one.till.slice(0, 4)}`}</em>{`${one.by === id ? `They attacked ${other}` : `${other.replace(/^t/, "T")} attacked them`} over ${regionName(world, one.aim)}, and ${one.took === (one.by === id) ? "won" : "lost"}. ${one.fights === 1 ? "One battle." : one.fights ? `${many(one.fights)} battles.` : "No battle was fought."}`}</p>; })}
    </article>}
  </>;
}
