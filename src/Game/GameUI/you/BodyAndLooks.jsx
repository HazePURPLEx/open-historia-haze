/*! Open Historia — You, Body and looks: how he looks, set by him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "an actual thing that the advisor and other NPC'S see and realise … just let the player decide for himself" (HazePURPLEx, 2026-12-25).
// What each field is and who is told of it: runtime/appearance.js. His mark is his alone to pick; the game never works it out or moves it.
import React, { useState } from "react";
import { appearanceOf, appearanceText, BUILDS, CHOICES, DEFINED, HEIGHT, LABELS, MARKS_MOST, putBack, SESSIONS, withAppearance } from "../../../runtime/appearance.js";
import { FIGURE_HEIGHT, matchMyFigure } from "../../../runtime/figureMatch.js";
import { LOOKS_LABEL, withCharacterFields } from "../../../runtime/character.js";
import { initialsOf } from "../characterScreen.jsx";
import { OwnFaceOr } from "../people/FacePhoto.jsx";
import { Nature } from "../people/Nature.jsx";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { hasNatures } from "../../../runtime/nature/index.js";
import { dayOf } from "../window/kit.js";
import "./bodyAndLooks.css";

// Words of his own, kept when he leaves the box or presses Enter.
const Words = ({ label, value, off, onSave, multiline = false, most = 200 }) => {
  const [draft, setDraft] = useState(value), Box = multiline ? "textarea" : "input", save = () => { if (draft.trim() !== value.trim()) onSave(draft); };
  return <label className="oh-looks-field" data-wide=""><span>{label}</span><Box value={draft} maxLength={most} disabled={off} {...(multiline ? { rows: 5 } : {})} onChange={(event) => setDraft(event.target.value)} onBlur={save} onKeyDown={(event) => { if (event.key === "Enter" && !multiline) event.currentTarget.blur(); }} /></label>;
};
const Choice = ({ field, value, off, onPick }) => (
  <label className="oh-looks-field"><span>{LABELS[field]}</span>
    <select value={value || ""} disabled={off} onChange={(event) => onPick({ [field]: event.target.value })}>
      <option value="">Not set</option>
      {CHOICES[field].map((one) => <option key={one.key} value={one.key}>{one.label}</option>)}
      {/* (The story's own word for it, where that is none of these.) */}
      {value && !CHOICES[field].some((one) => one.key === value) && <option value={value} data-no-translate="">{value}</option>}
    </select>
  </label>
);
const Marks = ({ marks, off, onChange }) => {
  const [what, setWhat] = useState(""), [where, setWhere] = useState("");
  const add = () => { if (!what.trim()) return; onChange([...marks, { id: `mark-${marks.reduce((most, one) => Math.max(most, Number(one.id.replace(/^mark-/, "")) || 0), 0) + 1}`, what, where }]); setWhat(""); setWhere(""); };
  return <>
    {marks.length > 0 && <ul className="oh-looks-list">{marks.map((one) => <li key={one.id}><span data-no-translate=""><b>{one.what}</b>{one.where ? `, ${one.where}` : ""}</span><button type="button" disabled={off} onClick={() => onChange(marks.filter((other) => other !== one))}>Remove</button></li>)}</ul>}
    {marks.length < MARKS_MOST && <div className="oh-looks-add">
      <label className="oh-looks-field"><span>What it is</span><input value={what} maxLength={80} placeholder="A scar, a tattoo, a piercing" disabled={off} onChange={(event) => setWhat(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") add(); }} /></label>
      <label className="oh-looks-field"><span>Where it is</span><input value={where} maxLength={80} placeholder="Left brow" disabled={off} onChange={(event) => setWhere(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") add(); }} /></label>
      <button type="button" disabled={off || !what.trim()} onClick={add}>Add it</button>
    </div>}
  </>;
};

// His figure in the scene maker, set by what is on this page, by this button and never by itself.
const Figure = ({ sheet, you, date, off }) => {
  const [said, setSaid] = useState("");
  const match = async () => { setSaid("Working…"); try { await matchMyFigure(sheet, you, date); setSaid("Done. It shows wherever your figure is seen. You can change it by hand with \"Edit how you look\", at the top of this page."); } catch { setSaid("The scene maker can't be reached, so nothing changed."); } };
  return <section><h3>Your figure in scenes</h3>
    <p>Sets the height, build, hair, beard, eyes and skin of your figure from this page. Its head, clothes and other sliders stay as they are. It never changes by itself.</p>
    {sheet.appearance?.height > FIGURE_HEIGHT.max || sheet.appearance?.height < FIGURE_HEIGHT.min ? <p>The figure can be from 160 to 205 cm tall. Everybody is still told your own height.</p> : null}
    <button type="button" disabled={off || said === "Working…"} onClick={match}>Make my figure match</button>
    {said && <p role="status">{said}</p>}
  </section>;
};

// What the training he keeps does (appearance.js withTraining): how far to the next step of each, and the one he can switch off.
const Training = ({ a, off, set }) => {
  const t = a.training || {}, row = (field, steps) => {
    const at = steps.findIndex((one) => one.key === a[field]);
    if (field === "build" && t.noBuild) return "Switched off";
    if (at < 0) return "Pick one above first";
    if (at === steps.length - 1) return "At the top";
    return <>{steps[at + 1].label}, <span data-no-translate="">{Math.min(t[field] || 0, SESSIONS[field])}/{SESSIONS[field]}</span></>;
  };
  return <section><h3>What training does</h3>
    <p>{"Every session you keep counts when time skips: training you put in your week, and routines that build Fitness. Training a power doesn't count. 12 sessions make you a step more defined, 40 a step more built. Missing one takes nothing away."}</p>
    <ul className="oh-looks-list">
      <li><span>Next, more defined</span><b>{row("defined", DEFINED)}</b></li>
      <li><span>Next, more built</span><b>{row("build", BUILDS)}</b></li>
    </ul>
    <label className="oh-looks-check"><input type="checkbox" checked={!t.noBuild} disabled={off} onChange={(event) => set({ training: { ...t, noBuild: !event.target.checked } })} /><span>Training builds me up. Switch it off to get more defined and no bigger.</span></label>
  </section>;
};

// `edit`: the press that opens the scene maker on him (editLook.jsx), the same as on Overview, with his face beside it. `figure`: his name, where he may have a figure (lookAlone.js canEditOwnLook), else "".
export function BodyAndLooks({ sheet, locked, busy, write, figure = "", name = "", date = "", edit = null }) {
  const world = useRuntimeState("world"), a = appearanceOf(sheet), off = locked || busy, set = (fields) => write((c) => withCharacterFields(c, withAppearance(c, fields))), said = appearanceText(sheet), log = [...(a.log || [])].reverse();
  return <div className="oh-looks">
    {edit && <section className="oh-looks-you"><span className="oh-face" data-big="" aria-hidden="true" data-no-translate=""><OwnFaceOr name={name}>{initialsOf(name)}</OwnFaceOr></span><div className="oh-person-press">{edit}</div></section>}
    {hasNatures(world) && <section className="oh-looks-nature"><h3>What you are like</h3><Nature world={world} who="you" date={date} player={name} /></section>}
    {/* (In a game with traits it is Looks, above: one number in one place.) */}
    {!hasNatures(world) && <section className="oh-looks-mark">
      <h3>How good-looking you are</h3>
      <p>You pick it, and it's yours: the game never changes it. Everybody who sees you goes by it.</p>
      <div role="radiogroup" aria-label="How good-looking you are">{Object.keys(LOOKS_LABEL).map((number) => <button key={number} type="button" role="radio" aria-checked={Number(number) === sheet.looks} aria-label={`${number}, ${LOOKS_LABEL[number]}`} title={LOOKS_LABEL[number]} disabled={off} data-no-translate="" onClick={() => write((c) => withCharacterFields(c, { looks: Number(number) === c.looks ? "" : number }))}>{number}</button>)}</div>
      <p className="oh-looks-said">{sheet.looks ? LOOKS_LABEL[sheet.looks] : "Not set"}</p>
    </section>}
    <section><h3>Body</h3><div className="oh-looks-fields">
      <label className="oh-looks-field"><span>Height, in cm</span><input key={a.height || ""} type="number" inputMode="numeric" min={HEIGHT.min} max={HEIGHT.max} defaultValue={a.height || ""} disabled={off} onBlur={(event) => { const value = event.target.value; if (String(a.height || "") !== value) void set({ height: value }); }} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} /></label>
      {["build", "defined", "skin"].map((field) => <Choice key={field} field={field} value={a[field]} off={off} onPick={set} />)}
    </div></section>
    <Training a={a} off={off} set={set} />
    <section><h3>Eyes, hair and beard</h3><div className="oh-looks-fields">{["eyes", "hair", "hairColour", "beard"].map((field) => <Choice key={field} field={field} value={a[field]} off={off} onPick={set} />)}</div></section>
    <section><h3>Marks</h3><Marks marks={a.marks || []} off={off} onChange={(marks) => set({ marks })} /></section>
    <section><h3>In your words</h3><div className="oh-looks-fields">
      <Words key={`dress-${a.dress || ""}`} label={LABELS.dress} value={a.dress || ""} off={off} onSave={(dress) => set({ dress })} />
      <Words key={`body-${sheet.body}`} label="Anything else about your body and look" value={sheet.body} off={off} multiline most={3000} onSave={(body) => write((c) => withCharacterFields(c, { body }))} />
    </div></section>
    {(said || sheet.body) && <section><h3>What people are told</h3><p data-no-translate="">{said}</p>{sheet.body && <p>And your own words.</p>}</section>}
    {figure && appearanceText(sheet) ? <Figure sheet={sheet} you={figure} date={date} off={off} /> : null}
    {log.length > 0 && <section><h3>What has changed</h3><ul className="oh-looks-list">{log.map((one) => <li key={one.id}><span data-no-translate=""><b>{one.what}</b>{one.date ? `, ${dayOf(one.date)}` : ""}</span><button type="button" disabled={off} onClick={() => write((c) => withCharacterFields(c, putBack(c, one.id)))}>Put it back</button></li>)}</ul></section>}
  </div>;
}
