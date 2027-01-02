import { assignmentsFor } from "../../runtime/privateAssignments.js";
import React, { useEffect, useRef, useState } from "react";
import { eligible } from "../../runtime/privateContinuity.js";
import { invitationsOpen, lifeOf } from "../../runtime/personalLife.js";
import { addGameDays } from "../../runtime/gameDates.js";
import { dayOf } from "./window/kit.js";

const stack = { display:"grid", gap:"0.55rem", minWidth:0, overflowWrap:"anywhere" };
const row = { display:"flex", flexWrap:"wrap", gap:"0.45rem", alignItems:"center" };
// `only`: whose, on a page of their own (people/PersonPage.jsx), where what you remember together stands with everything else that happened. `toAnswer`: he came to answer what they asked, so the page goes to it.
export function PersonalLife({ circle, household, date, act, busy, styles, world, only = null, toAnswer = false }) {
  const [id,setId] = useState("");
  const asked = useRef(null);
  useEffect(() => { if (toAnswer && asked.current) { asked.current.scrollIntoView({ block: "center" }); asked.current.focus({ preventScroll: true }); } }, [toAnswer]);
  const people = circle.people.filter(p => p.status === "active");
  const person = only || people.find(p => p.id === id) || people.find(p => lifeOf(household,p).projects.length) || people[0];
  const { field, card, pill } = styles;
  if (!person) return <p>Add someone to your circle to make plans together.</p>;
  const r = lifeOf(household,person);
  const open = invitationsOpen(household,person,date), first = open.at(-1)?.key;
  const assignments = assignmentsFor(world,person);
  const send = action => act(person.id,action);
  const submit = type => e => {
    e.preventDefault();
    send({ type, ...Object.fromEntries(new FormData(e.currentTarget)) });
  };
  return <fieldset disabled={busy} style={{ ...stack, border:0, padding:0 }}>
    {!only && <label style={stack}>Whose plans?
      <select style={field} value={person.id} onChange={e => setId(e.target.value)}>
        {people.map(p => <option key={p.id} value={p.id}>{p.name} · {p.title || p.stage || p.group}</option>)}
      </select>
    </label>}
    <div key={person.id} style={stack}>
      <div style={row}><span>Trust gained · {r.trust}</span><span>Affection gained · {r.affection}</span><span>Plans kept · {r.kept}</span></div>
      {!only && person.loyalty && <div>Loyalty · {person.loyalty}</div>}
      {assignments.length > 0 && <section style={stack}>
        <strong>Private reports</strong>
        {assignments.slice(-12).reverse().map(a=><article style={{...card,...stack}} key={a.id}>
          <div><strong>{a.target}</strong> · {dayOf(a.date)}</div>
          <div>{a.result}</div>
          {a.recall && <div style={row}><button type="button" style={pill(false)}
            onClick={()=>send({type:"recallWatch",id:a.id})}>Recall protection</button></div>}
        </article>)}
      </section>}
      {r.projects.filter((p,i) => !p.result || i >= r.projects.length-40).reverse().map(p => <article style={card} key={p.key} ref={p.key === first ? asked : null} tabIndex={p.key === first ? -1 : undefined}>
        <strong>{p.title}</strong> · {dayOf(p.due)}
        <div>{p.answer} {p.result}</div>
        {p.form === "paragon" && !p.result && (p.sponsored
          ? <p>Workshop places funded · {p.sponsored}</p>
          : <form style={stack} onSubmit={e => {
            e.preventDefault();
            send({type:"sponsor",key:p.key,places:new FormData(e.currentTarget).get("places")});
          }}>
            <label style={stack}>Optional workshop places at 25 each from your personal funds
              <input required type="number" min="1" step="1" name="places" style={field}/>
            </label>
            <button style={{...pill(false),justifySelf:"start"}}>Pay for places</button>
          </form>)}
        {open.some(each => each.key === p.key) && <div style={row}>
          <button style={{...pill(true),justifySelf:"start"}} onClick={() => send({type:"join",key:p.key})}>Join in the afternoon</button>
          <button style={{...pill(false),justifySelf:"start"}} onClick={() => send({type:"pass",key:p.key})}>Pass</button>
        </div>}
      </article>)}
      <form style={stack} onSubmit={submit("invite")}>
        <label style={stack}>Invite them to an activity<input required style={field} name="title" maxLength={100}/></label>
        <label style={stack}>Afternoon of<input required style={field} type="date" name="due" min={addGameDays(date,1)} defaultValue={addGameDays(date,2)}/></label>
        <button style={{...pill(true),justifySelf:"start"}}>Send invitation</button>
      </form>
      <details><summary>What you know about them</summary>
        <form style={stack} onSubmit={submit("facts")}>
          <label style={stack}>Their ambition<input name="goal" style={field} maxLength={160} defaultValue={person.wants || r.goal}/></label>
          <label style={stack}>Your interest they remember<input name="interest" style={field} defaultValue={r.interest}/></label>
          <label style={stack}>Activity they decline<input name="boundary" style={field} defaultValue={r.boundary}/></label>
          <label style={stack}>Busy through<input name="busyUntil" type="date" style={field} defaultValue={r.busyUntil}/></label>
          <button style={{...pill(true),justifySelf:"start"}}>Save what you learned</button>
        </form>
      </details>
      <PrivateHistory {...{ world,person,r,date,styles }} send={a => send({...a,private:true})} />
      {!only && <><h4>Shared memories</h4>
      <div aria-live="polite">{r.memories.slice().reverse().map((m,i) => <div key={i} style={card}>{dayOf(m.date)} · {m.text}</div>)}</div></>}
    </div>
  </fieldset>;
}

function PrivateHistory({ world,person,r,date,styles,send }) {
  const { field,card,pill } = styles;
  const [mark,setMark] = useState("");
  const [owner,setOwner] = useState("player");
  const marks = (owner==="contact" ? r.appearance : world.household.appearance) || [];
  const current = marks.find(m => m.label === mark);
  const seen = owner==="player" && r.seen.find(m => m.label === mark);
  const submit = type => e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    send({type,owner,...Object.fromEntries(data),visible:data.has("visible"),paused:data.has("paused"),mutual:data.has("mutual")});
    if (type === "appearance") setMark(data.get("label").trim());
  };
  return <>
    <details><summary>Your appearance and what they know</summary>
      <label style={stack}>Whose appearance<select style={field} value={owner} onChange={e=>{setOwner(e.target.value); setMark("");}}>
        <option value="player">Mine</option><option value="contact">{person.name}</option>
      </select></label>
      <label style={stack}>Marks<select style={field} value={mark} onChange={e => setMark(e.target.value)}>
        <option value="">Add a detail</option>
        {marks.map(m => <option key={m.label}>{m.label}</option>)}
      </select></label>
      <form key={owner+mark} style={stack} onSubmit={submit("appearance")}>
        <select aria-label="Kind of mark" name="kind" style={field} defaultValue={current?.kind}>
          <option value="tattoo">Tattoo</option><option value="piercing">Piercing</option><option value="inscription">Inscription</option>
        </select>
        <label style={stack}>Design or inscription<input required readOnly={!!current} maxLength={160} name="label" style={field} defaultValue={mark}/></label>
        <label style={stack}>Location<input style={field} name="location" maxLength={60} defaultValue={current?.location}/></label>
        {owner==="player" && <label style={stack}>Private meaning<input name="meaning" style={field} defaultValue={current?.meaning}/></label>}
        <label><input type="checkbox" name="visible" defaultChecked={current?.visible}/> Visible in this outfit</label>
        <button style={{...pill(false),justifySelf:"start"}}>Save appearance</button>
      </form>
      {owner==="player" && current?.visible && !seen && <button style={{...pill(true),justifySelf:"start"}} onClick={() => send({type:"observe",label:mark})}>They see it in person</button>}
      {seen && <p>{dayOf(seen.date)} · {seen.reaction} · {seen.meaning || "Meaning unknown"}</p>}
      {seen && current?.meaning && current.meaning !== seen.meaning && <button style={{...pill(true),justifySelf:"start"}} onClick={() => send({type:"explain",label:mark})}>Explain its meaning</button>}
    </details>
    {eligible(world,person,date) && <details><summary>Private preferences and shared history</summary>
      <form style={stack} key={String(r.paused)} onSubmit={submit("preferences")}>
        <label style={stack}>Preferences they shared<input style={field} name="preference" defaultValue={r.preference}/></label>
        <label style={stack}>Their boundaries<input style={field} name="limit" defaultValue={r.limit}/></label>
        <label><input name="paused" type="checkbox" defaultChecked={r.paused}/> They declined further intimacy</label>
        <button style={{...pill(false),justifySelf:"start"}}>Save boundaries</button>
      </form>
      <p>Familiarity · {r.familiarity} / Confidence · {r.confidence} / Rapport · {r.rapport} / Positive responses · {r.satisfaction}</p>
      {r.encounters.slice().reverse().map(e => <div style={card} key={e.id}>
        {dayOf(e.date)} · {e.result || "Awaiting confirmation"}{e.consent && e.favourite ? " · "+e.favourite : ""}
        {!e.result && !r.paused && <form style={stack} onSubmit={submit("confirm")}>
          <input type="hidden" name="source" value={e.id}/>
          <label><input type="checkbox" name="mutual" required/> Both adults consented throughout this encounter</label>
          <button style={{...pill(true),justifySelf:"start"}}>Confirm this encounter</button>
          <button type="button" style={pill(false)} onClick={() => send({type:"refuse",source:e.id})}>Record refusal</button>
        </form>}
      </div>)}
    </details>}
  </>;
}
