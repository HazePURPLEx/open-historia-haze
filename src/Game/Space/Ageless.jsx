/*! Open Historia — giving somebody the years © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What No More Ageing is for, on its card once it is found: he takes it himself, and gives it to any grown-up he knows. Who may have it, and what is kept
// of it, is runtime/space/age/ageless.js.
import React, { useMemo, useState } from "react";
import { ageNow, hasStopped } from "../../runtime/ages.js";
import { agelessNot, agelessOnes, HIM, mayBeAgeless, withAgeless } from "../../runtime/space/age/ageless.js";

export function Ageless({ world, when, said }) {
  const { date } = when, [who, setWho] = useState(""), can = useMemo(() => mayBeAgeless(world, date), [world, date]), have = useMemo(() => agelessOnes(world, date), [world, date]), him = world.character, his = hasStopped(him, date), not = his ? "" : agelessNot(world, HIM, date), one = can.find((each) => each.id === who);
  const give = (id) => void said.write((was) => withAgeless(was, id, when), () => setWho(""));
  return <article>
    <small>Who stays as they are</small>
    {his ? <p><b>You</b> are {ageNow(him, date)}, and stay {ageNow(him, date)}.</p> : not ? <p>{not}</p> : <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => give(HIM)}>Take it yourself, and stay {ageNow(him, date)}</button>}
    {have.map((each) => <div className="oh-space-line" key={each.id}><span data-no-translate="">{each.name}</span><b>Stays {each.age}</b></div>)}
    {can.length > 0 && <label className="oh-space-line"><span>Give it to</span><select value={who} onChange={(event) => setWho(event.target.value)}><option value="">Choose somebody</option>{can.map((each) => <option key={each.id} value={each.id}>{`${each.name}, ${each.age}`}</option>)}</select></label>}
    {!can.length && !have.length && <p>Nobody you know can have it yet.</p>}
    {one && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => give(one.id)}>Give it to <span data-no-translate="">{one.name}</span></button>}
    <p>Only for people who are 21 or older by what is written on their card. It lasts for good.</p>
  </article>;
}
