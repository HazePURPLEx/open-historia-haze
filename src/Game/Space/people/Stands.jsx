/*! Open Historia — somebody of his who wants his job, on the card of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who it is and the day they stand against him; how many colonies stand with him, with nobody and with them; both as well known as they are; his four answers, each with what it costs and
// does; and every colony with every reason it has, so he can see what would change its mind. On the solar system's card among what is his to decide (Choices.jsx), and on their own
// (People.jsx) until it is settled. All of it is runtime/space/age/stands.js, every number is on the Rules & AI page, and each press has its Undo.
import React, { useMemo, useState } from "react";
import { hisRenown } from "../../../runtime/space/age/legendKept.js";
import { wordsFor } from "../../../runtime/space/age/names.js";
import { standAnswers, standsNow, whoStands } from "../../../runtime/space/age/stands.js";
import { daySaid } from "../spaceView.js";
import { PersonFace } from "./PersonFace.jsx";
import { Bar, signed, up } from "./bars.jsx";
import "../factions.css";
import "./stands.css";

const SIDES = ["them", "none", "you"];
/** The day it comes to, in words: "She will stand against you on 1 August 2044." */
export const standSaid = (now, date) => <>{now.day > date ? <>{up(wordsFor(now.one).sub)} will stand against you on <span data-no-translate="">{daySaid(now.day)}</span>.</> : <>{up(wordsFor(now.one).sub)} stands against you now. The colonies choose in the next skip.</>}{now.chose && <> You let the colonies choose.</>}</>;

function Colonies({ stands, one, onColony }) {
  const [open, setOpen] = useState(""), { ob } = wordsFor(one), said = { you: "With you", none: "Not decided", them: `With ${ob}` };
  return <div className="oh-stands-homes">{SIDES.flatMap((side) => stands.all.filter((each) => each.side === side).sort((a, b) => b.people - a.people)).map((each) => <React.Fragment key={each.id}>
    <button type="button" className="oh-win-row" aria-expanded={open === each.id} onClick={() => setOpen(open === each.id ? "" : each.id)}><span data-no-translate="">{each.name}</span><em data-side={each.side}>{said[each.side]}</em></button>
    {open === each.id && <div className="oh-stands-why">{each.why.map((row) => <div className="oh-space-line" key={row.says}><span>{row.says}</span>{row.worth !== 0 && <b>{signed(row.worth)}</b>}</div>)}
      {onColony && <button type="button" className="oh-win-quiet" onClick={() => onColony(each.id)}>Go there</button>}</div>}
  </React.Fragment>)}</div>;
}
/** All of it but the heading. `answer(key)` writes what he says. */
export function StandAsk({ world, date, said, answer, onColony }) {
  const now = standsNow(world), [list, setList] = useState(false), stands = useMemo(() => { const at = standsNow(world); return at ? whoStands(world, at, date) : null; }, [world, date]); if (!now) return null;
  const { one } = now, { ob } = wordsFor(one), his = hisRenown(world).value, known = Math.round(one.renown);
  return <>
    <div className="oh-stands-three">
      <div><b>{stands.you}</b><span>{stands.you === 1 ? "colony stands with you" : "colonies stand with you"}</span></div>
      <div><b>{stands.none}</b><span>{stands.none === 1 ? "has not decided" : "have not decided"}</span></div>
      <div><b>{stands.them}</b><span>{`${stands.them === 1 ? "stands" : "stand"} with ${ob}`}</span></div>
    </div>
    <Bar says={`You, ${his}`} value={his} kind="renown" /><Bar says={<><span data-no-translate="">{one.name.split(" ")[0]}</span>, {known}</>} value={one.renown} kind="renown" />
    <button type="button" className="oh-win-quiet" aria-expanded={list} onClick={() => setList(!list)}>{list ? "Hide the colonies" : "See each colony, and why"}</button>
    {list && <Colonies {...{ stands, one, onColony }} />}
    {standAnswers(world, now, date).map((how) => <button type="button" className="oh-faction-answer" key={how.key} disabled={said.busy || Boolean(how.off)} onClick={() => answer(how.key)}><b>{how.name}</b><em>{how.costs}</em><span>{how.off || how.does}.</span></button>)}
    <p className="oh-space-under">Whatever happens, you keep your job.</p>
  </>;
}
/** Who it is, and when. */
export const StandHead = ({ now, date }) => <div className="oh-aloft-head"><PersonFace one={now.one} date={date} /><div><h3><span data-no-translate="">{now.one.name}</span> wants your job</h3><p>{standSaid(now, date)}</p></div></div>;
