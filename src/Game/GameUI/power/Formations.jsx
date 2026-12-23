/*! Open Historia — his formations, on the Wars page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How can we create formations as well?" (HazePURPLEx, 2026-12-23 14:25; docs/integration/units/plan.md, step 2). Who is in one, where they
// stand, who leads it and how it fights, with a small picture of it as he presses. He sends it by its name (OwnArmy.jsx), and can change how it
// fights while it is at war (WarPart.jsx). What each way does is runtime/formations.js and wars.js: nobody is moved by hand.
import React, { useState } from "react";
import { formationNamed, leadersOf, normalizeFormations, SHAPES, SPOTS } from "../../../runtime/formations.js";
import { withWarOrder } from "../../../runtime/hisPart.js";
import { UnitBadge } from "./UnitBadge.jsx";

const count = (value) => Number(value || 0).toLocaleString("en-GB");
// Where the front runs, and where whoever stands in each place is, in hundredths of the picture.
const FRONT = { line: "M0 92H600", wall: "M0 92H600", reserve: "M0 92H600", spearhead: "M0 120H205L300 34L395 120H600", pincer: "M0 128H70C78 44 150 22 226 58C196 76 190 104 200 128H400C410 104 404 76 374 58C450 22 522 44 530 128H600" };
const AT = {
  line: { front: [[50, 50], [30, 50], [70, 50]], side: [[12, 50], [88, 50]], back: [[50, 70], [28, 70], [72, 70]], reserve: [[50, 90], [26, 90], [74, 90]] },
  spearhead: { front: [[50, 34], [50, 53]], side: [[28, 64], [72, 64]], back: [[50, 72], [30, 84], [70, 84]], reserve: [[50, 91], [12, 91], [88, 91]] },
  pincer: { front: [[24, 38], [76, 38]], side: [[13, 68], [87, 68]], back: [[50, 71], [32, 71], [68, 71]], reserve: [[50, 91], [26, 91], [74, 91]] },
};
const placeOf = (shape, spot, at) => { const places = (AT[shape] || AT.line)[spot], [x, y] = places[at % places.length]; return [x, y + Math.floor(at / places.length) * 9]; };

export function FormationPicture({ shape, parts, forces }) {
  const seen = {}, who = parts.map((part) => ({ ...part, force: forces.find((one) => one.id === part.id) })).filter((part) => part.force).map((part) => { const at = seen[part.spot] = (seen[part.spot] ?? -1) + 1, [x, y] = placeOf(shape, part.spot, at); return { ...part, x, y }; });
  return <div className="oh-form-map" data-shape={shape}>
    <svg viewBox="0 0 600 230" preserveAspectRatio="none" aria-hidden="true"><path className="theirs" d={`${FRONT[shape]}V0H0Z`} /><path className="glow" d={FRONT[shape]} /><path className="front" d={FRONT[shape]} /></svg>
    {who.map((one) => <b className="oh-unit-counter" key={one.id} style={{ left: `${one.x}%`, top: `${Math.min(92, one.y)}%` }} data-no-translate><i><UnitBadge badge={one.force.badge} /></i><span>{one.force.name}</span></b>)}
  </div>;
}

function Edit({ world, forces, had, busy, write, onDone }) {
  const leaders = leadersOf(world), [form, setForm] = useState(() => (had ? { ...had, leader: leaders.some((one) => one.name === had.leader) ? had.leader : "" } : { name: "", shape: "line", leader: "", parts: forces.map((one) => ({ id: one.id, count: 0, spot: "front" })) }));
  const set = (more) => setForm((was) => ({ ...was, ...more })), put = (id, more) => set({ parts: more ? [...form.parts.filter((part) => part.id !== id), { id, count: 0, spot: "front", ...form.parts.find((part) => part.id === id), ...more }] : form.parts.filter((part) => part.id !== id) });
  const parts = forces.map((one) => form.parts.find((part) => part.id === one.id)).filter(Boolean);
  return <form className="oh-war-form oh-form" onSubmit={(event) => { event.preventDefault(); void write((now, options) => withWarOrder(now, { do: "form", name: form.name, shape: form.shape, leader: form.leader, parts }, options)).then((saved) => saved && onDone()); }}>
    {!had && <label><span>Name</span><input value={form.name} maxLength={80} placeholder="The Hammer" onChange={(event) => set({ name: event.target.value })} /></label>}
    <div><span className="oh-unit-title">How it fights</span><div className="oh-unit-chips" role="group" aria-label="How it fights">{Object.entries(SHAPES).map(([key, one]) => <button type="button" key={key} aria-pressed={form.shape === key} data-full="" onClick={() => set({ shape: key })}>{one.label}</button>)}</div><p>{SHAPES[form.shape].says}</p></div>
    <FormationPicture shape={form.shape} parts={parts} forces={forces} />
    <div><span className="oh-unit-title">Who's in it</span>{forces.map((one) => { const part = form.parts.find((other) => other.id === one.id); return <div className="oh-form-part" key={one.id}>
      <i className="oh-army-badge"><UnitBadge badge={one.badge} /></i><b data-no-translate>{one.name}</b>
      <select aria-label={one.name} data-no-translate="" value={part?.spot || ""} onChange={(event) => put(one.id, event.target.value ? { spot: event.target.value } : null)}><option value="">Not in it</option>{Object.entries(SPOTS).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select>
      {part && one.count > 1 ? <input aria-label="How many" inputMode="numeric" value={part.count ? count(part.count) : ""} placeholder={`all ${count(one.count)}`} data-no-translate onChange={(event) => put(one.id, { count: Math.min(one.count, Number(event.target.value.replace(/\D/g, "")) || 0) })} /> : <span />}
    </div>; })}</div>
    <label><span>Led by</span><select value={form.leader} onChange={(event) => set({ leader: event.target.value })}><option value="">You: a tenth better for it</option>{leaders.map((one) => <option key={one.name} value={one.name} data-no-translate="">{`${one.name}: ${Math.round(one.helps * 100)} in 100 better`}</option>)}</select></label>
    <div className="oh-person-press"><button type="submit" disabled={busy || !form.name.trim() || !parts.length}>{had ? "Change it" : "Make it"}</button>{had && <button type="button" className="oh-power-quiet" disabled={busy} onClick={() => void write((now, options) => withWarOrder(now, { do: "disband", name: had.name }, options)).then((gone) => gone && onDone())}>Break it up</button>}<button type="button" className="oh-power-quiet" onClick={onDone}>Not now</button></div>
  </form>;
}

export function Formations({ world, forces, busy, write }) {
  const [open, setOpen] = useState(""), formations = normalizeFormations(world?.hisFormations);
  if (!forces.length && !formations.length) return null;
  return <div className="oh-formations">
    {formations.length > 0 && <small>Formations</small>}
    {formations.map((one) => { const who = one.parts.map((part) => ({ part, force: forces.find((force) => force.id === part.id) })).filter(({ force }) => force); return <div key={one.id}>
      <div className="pol-line oh-army-line"><span><i className="oh-form-badges">{who.slice(0, 3).map(({ force }) => <span className="oh-army-badge" key={force.id}><UnitBadge badge={force.badge} /></span>)}</i><span><b data-no-translate>{one.name}</b><em><span>{SHAPES[one.shape].label}</span><span data-no-translate>{`${one.leader ? `, led by ${one.leader}` : ""} · ${who.map(({ part, force }) => `${count(part.count || force.count)} ${force.name}`).join(", ") || "nobody left in it"}`}</span></em></span></span>
        <b><button type="button" className="oh-power-quiet" aria-expanded={open === one.id} onClick={() => setOpen(open === one.id ? "" : one.id)}>Change</button></b></div>
      {open === one.id && <Edit world={world} forces={forces} had={one} busy={busy} write={write} onDone={() => setOpen("")} />}
    </div>; })}
    {open === "new" ? <Edit world={world} forces={forces} had={null} busy={busy} write={write} onDone={() => setOpen("")} />
      : forces.length > 0 && <button type="button" className="oh-power-quiet" onClick={() => setOpen("new")}>Make a formation</button>}
  </div>;
}
// How a formation of his that is in a war fights, to change there: it counts from the next day.
export function FormationsAtWar({ world, yours, busy, onSay }) {
  // (As it fights in the war, or will from the next day; and not only as it is written.)
  const said = (id) => (world?.warOrders || []).findLast((order) => order.do === "shape" && order.force?.form?.id === id)?.force.form.shape;
  const names = [...new Set(yours.map((one) => one.form?.name).filter(Boolean))].map((name) => formationNamed(world, name)).filter(Boolean).map((one) => ({ ...one, shape: said(one.id) || yours.find((row) => row.form?.id === one.id)?.form.shape || one.shape }));
  return names.map((one) => <div className="oh-form-war" key={one.id}>
    <p><b data-no-translate>{one.name}</b> <span>{SHAPES[one.shape].says}</span></p>
    <div className="oh-unit-chips" role="group" aria-label="How it fights">{Object.entries(SHAPES).map(([key, shape]) => <button type="button" key={key} aria-pressed={one.shape === key} disabled={busy} onClick={() => one.shape !== key && onSay({ do: "form", name: one.name, as: key })}>{shape.label}</button>)}</div>
  </div>);
}
