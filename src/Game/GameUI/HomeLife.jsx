import React from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { homeRoutine } from "../../runtime/homeLife.js";

const day = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;

const stack = { display:"grid", minWidth:0, gap:"0.5rem", overflowWrap:"anywhere" };
const labels = { family:"Family evenings", hobby:"Hobby afternoons", rest:"Mornings off" };

export function HomeLife({ household, schedule, character, circle, styles, busy, send }) {
  const { field,card,pill } = styles;
  const items = character?.possessions?.filter(i => !i.heldBy && !i.home) || [];
  return <fieldset disabled={busy} style={{...stack,padding:0,border:0}}>
    <div>Reserve time from tomorrow. Existing plans stay in your planner and take priority.</div>
    {Object.entries(labels).map(([kind,title]) => {
      const entry = homeRoutine(schedule,kind);
      const r = household.routines?.find(row => row.kind === kind);
      return <details style={card} key={kind}>
        <summary>{title} · {entry?.active ? entry.every : "Off"}</summary>
        {r && <p aria-live="polite">Kept {r.kept} · Away {r.away} · Other plans {r.occupied} · Last kept {r.last || "—"}</p>}
        {kind === "hobby" && r && <p>Practice sessions · {r.practice}</p>}
        <form style={stack} onSubmit={e => {
          e.preventDefault();
          send({type:"routine",kind,...Object.fromEntries(new FormData(e.currentTarget))});
        }}>
          <label style={stack}>Activity<input name="activity" style={field} maxLength={85} defaultValue={r?.activity}/></label>
          <label style={stack}>Repeat<select name="every" style={field} defaultValue={entry?.every || (kind === "family" ? "daily" : "weekends")}>
            <option value="daily">Daily</option><option value="weekdays">Weekdays</option>
            <option value="weekends">Weekends</option><option value="weekly">Weekly</option>
          </select></label>
          {kind === "hobby" && <label style={stack}>Equipment to practise with<select name="item" style={field} defaultValue={r?.item}>
            <option value="">No equipment needed</option>
            {items.map(i => <option key={i.id} value={i.id}>{i.name} · {i.location || "Available"}</option>)}
          </select></label>}
          <button style={{...pill(true),justifySelf:"start"}}>Reserve time</button>
          {entry?.active && <button type="button" style={{...pill(false),justifySelf:"start"}} onClick={() => send({type:"pause",kind})}>Pause routine</button>}
        </form>
      </details>;
    })}
    <h4>Family commitments</h4>
    <div>Include agreed care in family evenings. Preparation carries over when a child is born.</div>
    {["pregnancies","children"].map(collection => household[collection].map(p => {
      const care = p.care;
      const ref = {collection,id:p.id};
      return <article key={collection+p.id} style={{...card,...stack}}>
        <strong>{p.name || (p.born ? `${p.mother}'s child` : p.mother)} · {day(p.due || p.born)}</strong>
        {p.raisedBy && <div>Raised by {p.raisedBy}</div>}
        <div>Preparation · {care?.prepared || 0} / Family evenings · {care?.visits || 0}</div>
        <button style={{...pill(!care?.active),justifySelf:"start"}} onClick={() => send({...ref,type:"care",active:!care?.active})}>
          {care?.active ? "Pause care" : "Include agreed care"}
        </button>
        {(p.secret || p.kind === "secret") && <details>
          <summary>Private parentage</summary>
          {care?.informed.map(o => <p key={o.id}>{day(o.date)} · {circle.people.find(c=>c.id===o.id)?.name || "Former contact"}</p>)}
          <form style={stack} onSubmit={e=>{
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            send({...ref,type:"disclose",confirmed:data.has("confirmed"),witness:data.get("witness")});
            e.currentTarget.reset();
          }}>
            <select aria-label="Who learned about the parentage" name="witness" required style={field}>
              <option value="">Select an informed person</option>
              {circle.people.filter(c=>c.status==="active").map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <label><input type="checkbox" required name="confirmed"/> They have actually learned the truth</label>
            <button style={pill(false)}>Record disclosure</button>
          </form>
        </details>}
      </article>;
    }))}
  </fieldset>;
}
