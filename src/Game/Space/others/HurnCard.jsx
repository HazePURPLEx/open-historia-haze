/*! Open Historia — the Hurn, their throne and their five houses © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On Space's page "Aliens" from the day he has met them. Who has the throne, how many warships stand by it, whom he backs and what he can do for either side: all of it is
// runtime/space/age/throneHurn.js, and each press has its Undo.
import React, { useState } from "react";
import { homeOf, homeWorldOf } from "../../../runtime/space/age/homes.js";
import { POWERS } from "../../../runtime/space/age/others.js";
import { THRONE } from "../../../runtime/space/age/rule.js";
import { HOUSES, HURN, nameOnThrone, sideName, spareCruisers, throneOn, withCruisersFor, withQuarrelEnded, withSide } from "../../../runtime/space/age/throneHurn.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { placeName } from "../../../runtime/space/places.js";
import { daySaid } from "../spaceView.js";
import { FaceToFace } from "../races/FaceToFace.jsx";
import { moodWord, pointsSaid, WHY } from "./peopleSaid.js";
import { Aim } from "./Aim.jsx";
import { PowerLife } from "./PowerLife.jsx";
import { Voice } from "./Voices.jsx";
import "../factions.css";
import "./others.css";

const houseName = (id) => HOUSES.find((one) => one.id === id)?.name || "", many = (value) => value.toLocaleString("en-GB");

function House({ world, when, said, now, one, spare }) {
  const [ships, setShips] = useState(1), rule = (id) => ruleNumber(world, `o-hurn-${id}`), from = rule("sworn");
  return <Voice name={one.name} under={`${many(one.weight)} warships${one.id === now.who ? `, where ${one.head} comes from` : one.head ? `, led by ${one.head}` : ""}`} lean={one.lean} yes={one.stands} from={from} says={one.stands ? `By the throne, ${one.lean}` : `Against it, ${one.lean}`} reasons={one.reasons} nameOf={(row) => (row.kind === "quarrel" ? `They quarrel with ${houseName(row.with)}` : "")}>
    <label className="oh-space-line"><span>Cruisers for them</span><input type="number" min="1" max={Math.max(1, spare)} value={ships} disabled={said.busy || !now.side || !spare} onChange={(event) => setShips(Math.max(1, Math.floor(Number(event.target.value)) || 1))} /></label>
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || !now.side || ships > spare} onClick={() => void said.write((was) => withCruisersFor(was, one.id, ships, when))}>Give them</button>
    <p className="oh-space-under">{!now.side ? "Choose whom you back first." : !spare ? "You have no Cruisers to give. Every fleet keeps one ship." : `Each brings them ${rule("ship")} points nearer to ${sideName(now, now.side)} for ${rule("remembers")} years, and is theirs for good. You can give ${many(spare)}.`}</p>
  </Voice>;
}

export function HurnCard({ world, player, when, said, go }) {
  const { date } = when, now = throneOn(world, date); if (!now) return null;
  const { name, word } = POWERS[HURN], home = homeOf(HURN), spare = spareCruisers(world, date), rule = (id) => ruleNumber(world, `o-hurn-${id}`), rival = now.claim ? HOUSES.find(({ id }) => id === now.claim.by) : null;
  return <>
    <article>
      <FaceToFace id={HURN} />
      <div className="oh-faction-head"><h3 data-no-translate="">{name}</h3></div>
      <p className="oh-space-says">{word}. {`${now.name} has it.`} You have known them since <span className="oh-people-day" data-no-translate="">{daySaid(now.met)}</span>.</p>
      <Aim id={HURN} />
      <span className="oh-faction-mood" data-mood={now.mood >= 70 ? "high" : now.mood < 25 ? "low" : undefined}><b>{moodWord(now.mood)}</b><i><u style={{ width: `${now.mood}%` }} /></i><em data-no-translate="">{now.mood}</em></span>
      {now.moodReasons.map((row) => <div className="oh-space-line" key={row.kind}><span>{WHY[row.kind]}{row.till && <em className="oh-people-till">{`until ${daySaid(row.till)}`}</em>}</span><b data-no-translate="">{pointsSaid(row)}</b></div>)}
      {homeWorldOf(world, home, date) && <button type="button" className="oh-win-row" onClick={() => go({ place: home, level: 1 })}><span>They live on <span data-no-translate="">{placeName(home)}</span></span><em>Go there</em></button>}
    </article>
    <article>
      <small>The throne</small>
      <p>{now.who ? `${now.name} has had it since ${daySaid(now.since)}.` : `${now.name} had it when you met them.`} {`${many(now.by)} of ${many(now.all)} warships stand by it.`} {!now.side || !now.mine ? "" : now.side === THRONE ? `${many(now.mine)} of those are yours.` : `Your ${many(now.mine)} count against it.`}</p>
      {rival ? <p><b>{now.holds ? `${rival.head} of ${rival.name} wants it, but enough stand by ${now.name} again. If it stays so until ${daySaid(now.claim.due)}, there is no fight.` : `${rival.head} of ${rival.name} fights ${now.name} for it on ${daySaid(now.claim.due)}, and wins ${rule("ring")} times in 100.`}</b></p>
        : <p>{now.holds ? "While more than half do, nobody can take it." : now.rival ? `That is too few. ${now.rival.head} of ${now.rival.name} may soon want it.` : "That is too few, but nobody wants it."}</p>}
      <p className="oh-space-under">Whoever takes it has their horns cut off, and with them every oath they swore. They belong to no house then.</p>
      {now.fell.map((one) => <p className="oh-space-under" key={one.on}>{`${nameOnThrone(one.who)} lost it on ${daySaid(one.on)} and lives.${one.his ? " You backed the other side." : ""}`}</p>)}
    </article>
    <article>
      <small>Whom you back</small>
      <div className="oh-people-pick">{["", ...now.backs].map((side) => <button type="button" key={side} disabled={said.busy} aria-pressed={now.side === side} onClick={() => void said.write((was) => withSide(was, side, when))}>{side === "" ? "Nobody" : side === THRONE ? `${now.name}, on the throne` : `${sideName(now, side)} of ${houseName(side)}`}</button>)}</div>
      <p className="oh-space-under">{now.mine ? `Your ${many(now.mine)} warships count for whoever you back. They stay where they are and stay yours.` : "Warships of yours would count for whoever you back. You have none yet."}</p>
    </article>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    <article>
      <small>Who decides</small>
      <p>{`Five houses. Each weighs as much as its warships, and stands by the throne from ${rule("sworn")} of 100.`}</p>
      {now.voices.map((one) => <House key={one.id} {...{ world, when, said, now, one, spare }} />)}
    </article>
    {now.quarrels.length > 0 && <article>
      <small>Quarrels</small>
      {now.quarrels.map((one) => <React.Fragment key={one.year}>
        <p>{`${houseName(one.houses[0])} and ${houseName(one.houses[1])} quarrel, until ${daySaid(one.till)} if nobody ends it.`}</p>
        <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withQuarrelEnded(was, one.year, when))}>End their quarrel</button>
        <p className="oh-space-under">{`Both come ${rule("settle")} points nearer to ${sideName(now, now.side || THRONE)} for ${rule("remembers")} years.`}</p>
      </React.Fragment>)}
    </article>}
    <PowerLife {...{ world, player, when, said, go }} id={HURN} self="the Hurn" />
  </>;
}
