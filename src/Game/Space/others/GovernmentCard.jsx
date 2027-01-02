/*! Open Historia — a people of the sky, who rules it and what he can do with it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One page for every people whose government is one of runtime/space/age/ruled.js. Who rules, who has a say and which way each leans, what he can do and what they would answer
// today: all of it is governments.js, and each press has its Undo.
import React, { useState } from "react";
import { governOn, withAsked, withDeed, withTreatyEnded } from "../../../runtime/space/age/governments.js";
import { homeOf, homeWorldOf } from "../../../runtime/space/age/homes.js";
import { POWERS } from "../../../runtime/space/age/others.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { placeName } from "../../../runtime/space/places.js";
import { FaceToFace } from "../races/FaceToFace.jsx";
import { creditSaid, daySaid } from "../spaceView.js";
import { moodWord, pointsSaid, WHY } from "./peopleSaid.js";
import { Aim } from "./Aim.jsx";
import { KessariLoan } from "../rivals/RivalCard.jsx";
import { PowerLife } from "./PowerLife.jsx";
import { Voice } from "./Voices.jsx";
import "../factions.css";
import "./others.css";

function Deed({ id, deed, player, when, said }) {
  const [some, setSome] = useState(1), much = deed.most === undefined ? 1 : Math.min(some, Math.max(1, deed.most)), price = deed.price?.(much) || 0, none = deed.most === 0;
  return <div>
    {deed.most !== undefined && <label className="oh-space-line"><span>How many</span><input type="number" min="1" max={Math.max(1, deed.most)} value={much} disabled={said.busy || none} onChange={(event) => setSome(Math.max(1, Math.min(deed.most, Math.floor(Number(event.target.value)) || 1)))} /></label>}
    <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || none || Boolean(deed.no)} onClick={() => void said.write((was) => withDeed(was, player, id, deed.id, { voice: deed.voice || "", some: much }, when))}>{deed.label}{price ? <>, {creditSaid(price)}</> : null}</button>
    <p className="oh-space-under">{none ? "There are none left." : deed.no?.from ? `You can from ${daySaid(deed.no.from)}.` : deed.no || deed.says}</p>
  </div>;
}

function Treaty({ world, player, when, said, now }) {
  const [ending, setEnding] = useState(false), rule = (id) => ruleNumber(world, `o-gov-${id}`), { days } = now; if (now.never) return null;
  if (now.treaty) return <article>
    <small>Your treaty</small>
    <p>Signed on <b data-no-translate="">{daySaid(now.treaty)}</b>. {`It is worth ${rule("treaty-mood")} points for as long as it stands.`} {now.kept === "year" ? "It holds for a year, then you ask again." : now.kept === "person" ? "It ends with whoever signed it." : now.kept === "half" ? "If their sea splits, half of it is left." : "It stands, whoever rules them."}</p>
    {ending ? <><p>{`They think ${rule("ended")} points less of you for ${rule("ended-years")} years.`}</p><button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withTreatyEnded(was, now.id, when))}>End it all the same</button><button type="button" className="oh-win-quiet" onClick={() => setEnding(false)}>Keep it</button></> : <button type="button" className="oh-win-quiet" onClick={() => setEnding(true)}>End the treaty</button>}
  </article>;
  return <article>
    <small>A treaty</small>
    <p>{now.today ? "Asked today, they would say yes." : "Asked today, they would say no."} {now.way === "seen" || now.way === "gifts" ? "" : now.price ? "They sign with whoever pays." : now.bars && now.id !== "velune" ? "" : `It takes ${now.from} of 100.`}</p>
    <button type="button" className="oh-space-go" disabled={said.busy || Boolean(now.asked || now.again)} onClick={() => void said.write((was) => withAsked(was, player, now.id, when))}>Ask them for it{now.price ? <>, {creditSaid(now.price)}</> : null}</button>
    <p className="oh-space-under">{now.asked ? `You have asked. They answer on ${daySaid(now.asked.due)}.` : now.again ? `They said no. You can ask again from ${daySaid(now.again)}.` : days > 1 ? `They answer after ${days} days, by how things stand then.` : days ? "They answer the next day." : "They answer at once."}</p>
  </article>;
}

export function GovernmentCard({ id, world, player, when, said, go }) {
  const { date } = when, now = governOn(world, id, date); if (!now) return null;
  const { name, word } = POWERS[id], home = homeOf(id), does = (voice) => now.does.filter((deed) => (deed.voice || "") === voice).map((deed) => <Deed key={`${deed.id}${voice}`} {...{ id, deed, player, when, said }} />), free = does("");
  return <>
    <article>
      <FaceToFace id={id} />
      <div className="oh-faction-head"><h3 data-no-translate="">{name}</h3></div>
      <p className="oh-space-says">{word}. You have known them since <span className="oh-people-day" data-no-translate="">{daySaid(now.met)}</span>.</p>
      <Aim id={id} />
      <span className="oh-faction-mood" data-mood={now.mood >= 70 ? "high" : now.mood < 25 ? "low" : undefined}><b>{moodWord(now.mood)}</b><i><u style={{ width: `${now.mood}%` }} /></i><em data-no-translate="">{now.mood}</em></span>
      {now.reasons.map((row) => <div className="oh-space-line" key={row.kind}><span>{WHY[row.kind]}{row.till && <em className="oh-people-till">{`until ${daySaid(row.till)}`}</em>}</span><b data-no-translate="">{pointsSaid(row)}</b></div>)}
      <div className="oh-space-line"><span>Who rules</span><b>{now.who.name}</b></div>
      {home && homeWorldOf(world, home, date) && <button type="button" className="oh-win-row" onClick={() => go({ place: home, level: 1 })}><span>They live on <span data-no-translate="">{placeName(home)}</span></span><em>Go there</em></button>}
    </article>
    <article>
      <small>How they are ruled</small>
      {now.says.map((line) => <p key={line}>{line}</p>)}
    </article>
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    {now.voices.length > 0 && <article>
      <small>Who decides</small>
      {now.voices.map((one) => { const rules = one.id === now.who.id; return <Voice key={one.id} share={now.bars} name={one.name} under={one.under} lean={now.bars ? one.weight : one.lean} yes={now.bars ? rules : one.yes} from={now.bars || ["sign", "seen", "gifts"].includes(now.way) ? null : now.from} says={now.bars ? (rules ? (id === "kessari" ? "Has the chair" : "The brightest") : "") : now.way === "sign" ? "Signs" : ["seen", "gifts"].includes(now.way) ? "" : one.yes ? `Yes, ${one.lean}` : `No, ${one.lean}`} reasons={id === "kessari" ? [] : one.reasons}>{does(one.id)}</Voice>; })}
    </article>}
    {id === "kessari" && <KessariLoan {...{ world, player, when, said }} />}
    {free.length > 0 && <article><small>What you can do</small>{free}</article>}
    <Treaty {...{ world, player, when, said, now }} />
    <PowerLife {...{ world, player, when, said, go, id }} self={name.replace(/^The/, "the")} />
  </>;
}
