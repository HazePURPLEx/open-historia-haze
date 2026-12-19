import React, { useState } from "react";
import { lifeOf } from "../../runtime/personalLife.js";
import { addGameDays } from "../../runtime/gameDates.js";

const stack = { display:"grid", gap:"0.55rem", minWidth:0, overflowWrap:"anywhere" };
const row = { display:"flex", flexWrap:"wrap", gap:"0.45rem", alignItems:"center" };
export function PersonalLife({ circle, household, date, act, busy, styles, world }) {
  const [id,setId] = useState("");
  const people = circle.people.filter(p => p.status === "active");
  const person = people.find(p => p.id === id) || people.find(p => lifeOf(household,p).projects.length) || people[0];
  const { field, card, pill } = styles;
  if (!person) return <p>Add someone to your circle to make plans together.</p>;
  const r = lifeOf(household,person);
  const send = action => act(person.id,action);
  const submit = type => e => {
    e.preventDefault();
    send({ type, ...Object.fromEntries(new FormData(e.currentTarget)) });
  };
  return <fieldset disabled={busy} style={{ ...stack, border:0, padding:0 }}>
    <label style={stack}>Whose plans?
      <select style={field} value={person.id} onChange={e => setId(e.target.value)}>
        {people.map(p => <option key={p.id} value={p.id}>{p.name} · {p.title || p.stage || p.group}</option>)}
      </select>
    </label>
    <div key={person.id} style={stack}>
      <div style={row}><span>Trust gained · {r.trust}</span><span>Affection gained · {r.affection}</span><span>Plans kept · {r.kept}</span></div>
      {person.loyalty && <div>Loyalty · {person.loyalty}</div>}
      {r.projects.slice().reverse().map(p => <article style={card} key={p.key}>
        <strong>{p.title}</strong> · {p.due}
        <div>{p.answer} {p.result}</div>
        {!p.answer && !p.result && <div style={row}>
          <button style={pill(true)} onClick={() => send({type:"join",key:p.key})}>Join in the afternoon</button>
          <button style={pill(false)} onClick={() => send({type:"pass",key:p.key})}>Pass</button>
        </div>}
      </article>)}
      <form style={stack} onSubmit={submit("invite")}>
        <label style={stack}>Invite them to an activity<input required style={field} name="title" maxLength={100}/></label>
        <label style={stack}>Afternoon of<input required style={field} type="date" name="due" min={addGameDays(date,1)} defaultValue={addGameDays(date,2)}/></label>
        <button style={pill(true)}>Send invitation</button>
      </form>
      <details><summary>What you know about them</summary>
        <form style={stack} onSubmit={submit("facts")}>
          <label style={stack}>Their ambition<input name="goal" style={field} defaultValue={r.goal}/></label>
          <label style={stack}>Your interest they remember<input name="interest" style={field} defaultValue={r.interest}/></label>
          <label style={stack}>Activity they decline<input name="boundary" style={field} defaultValue={r.boundary}/></label>
          <label style={stack}>Busy through<input name="busyUntil" type="date" style={field} defaultValue={r.busyUntil}/></label>
          <button style={pill(true)}>Save what you learned</button>
        </form>
      </details>
      <h4>Shared memories</h4>
      <div aria-live="polite">{r.memories.slice().reverse().map((m,i) => <div key={i} style={card}>{m.date} · {m.text}</div>)}</div>
    </div>
  </fieldset>;
}
