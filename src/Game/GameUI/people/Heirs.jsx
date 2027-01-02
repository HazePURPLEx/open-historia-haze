/*! Open Historia — who goes on for him, on the family tree © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How do we create a CK3 SYSTEM really where your kids could carry on, etc" (HazePURPLEx, 2027-01-01). The list beside his own place on the tree, the
// button on somebody who can go on, and what is asked before it is done. What goes on with them: runtime/heirs/succession.js. Undo takes it back.
import React, { useMemo, useState } from "react";
import { carryOnAs } from "../../AI/gameplayLazy.js";
import { formatGameDateReadable, isGameDate } from "../../../runtime/gameDates.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { isNamed, withWill } from "../../../runtime/heirs/end.js";
import { cantHandOver, heirsFor } from "../../../runtime/heirs/succession.js";
import { keepsPerson } from "../../../runtime/person.js";

const birthday18 = (born) => { const found = /^(-?\d+)(-\d\d-\d\d)$/.exec(String(born || "")); return found ? `${Number(found[1]) + 18}${found[2]}` : ""; };
const HOWS = [["handed", "You hand over and live on", "You stay on the family tree, as one of their family."], ["died", "You die today", "You stay on the family tree, with the years you lived."]];

// What is asked before it is done.
function Ask({ one, onDone, onClose }) {
  const [how, setHow] = useState("handed"), [busy, setBusy] = useState(false), [problem, setProblem] = useState("");
  const go = async () => { setBusy(true); setProblem(""); try { await carryOnAs({ heir: one.key, how }); onDone(); } catch (error) { setProblem(String(error?.message || error)); setBusy(false); } };
  return <article className="ohc-card ft-heir" role="group" aria-label="Carry on as them">
    <small>Carry on as</small><h4 data-no-translate="">{one.name}</h4>
    {HOWS.map(([key, title, text]) => <label key={key} data-on={how === key ? "" : undefined}><input type="radio" name="ft-how" checked={how === key} disabled={busy} onChange={() => setHow(key)} /><span><b>{title}</b><em>{text}</em></span></label>)}
    <p><b>Goes on with them:</b> <span>your money, what you owe, homes and things, companies, everything in space, your projects and science, your enemies, and the people who work for you.</span></p>
    <p><b>Stays yours alone:</b> <span>your body, powers, secret names, job, offices, love life, chats and plans.</span></p>
    <p><span>The date stays the same. Undo takes all of it back.</span></p>
    {problem && <p className="oh-people-error" role="alert">{problem}</p>}
    <div className="oh-person-press"><button type="button" data-strong="" disabled={busy} onClick={go}>{busy ? "One moment" : "Carry on as them"}</button><button type="button" disabled={busy} onClick={onClose}>Not now</button></div>
  </article>;
}

/** `who`: the one of the tree that is pressed (their key), or "you" for the whole list. */
export function Heirs({ world, date, player, who, you, show }) {
  const [asked, setAsked] = useState("");
  const all = useMemo(() => (keepsPerson(world) ? heirsFor(world, date, player) : []), [world, date, player]), one = all.find((each) => each.key === (asked || who));
  if (!all.length) return null;
  const problem = cantHandOver(world, date);
  if (asked && one) return <Ask key={one.key} one={one} onDone={() => { setAsked(""); show(you); }} onClose={() => setAsked("")} />;
  const will = (each) => <button type="button" aria-pressed={isNamed(world, each)} onClick={() => void mutateWorldState((now) => withWill(now, isNamed(now, each) ? null : each)).catch(() => { /* left as it was */ })}>{isNamed(world, each) ? "Named in your will" : "Name in your will"}</button>;
  const press = (each) => <div className="oh-person-press">{each.ready && <button type="button" disabled={Boolean(problem)} onClick={() => setAsked(each.key)}>Carry on as them</button>}{will(each)}</div>;
  if (who !== you) return one ? <article className="ohc-card ft-heir">{press(one)}{one.ready && problem && <p>{problem}</p>}</article> : null;
  const ready = all.filter((each) => each.ready), later = all.filter((each) => !each.ready && isGameDate(birthday18(each.born))).slice(0, 6);
  return <article className="ohc-card ft-heir"><small>Who can carry on for you</small>
    {ready.slice(0, 12).map((each) => <div className="ft-heir-row" key={each.key}><span><button type="button" className="oh-link" onClick={() => show(each.key)} data-no-translate="">{each.name}</button><em><span>{each.kin}</span>{each.age === null ? "" : <span data-no-translate="">, {each.age}</span>}</em></span>{press(each)}</div>)}
    {!ready.length && <p>Nobody of your family is 18 yet.</p>}
    {later.map((each) => <div className="pol-line" key={each.key}><span data-no-translate="">{each.name}</span><b><span>From</span> <span data-no-translate="">{formatGameDateReadable(birthday18(each.born), "D MMMM YYYY")}</span></b></div>)}
    <p><span>You can name who carries on. If you named nobody, you pick when it happens.</span></p>
    <p><span>One heir gets everything. What you want the others to have, you give them while you live. There is no tax on what you leave.</span></p>
    {problem && <p>{problem}</p>}
  </article>;
}
export default Heirs;
