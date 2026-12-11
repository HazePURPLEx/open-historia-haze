/*! Open Historia — the Household's Bedroom tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's own rules for sex (runtime/bedroom.js): how it works, how a scene is played out, who else talks, and
// what is done (positions among them). All of it his own words; the game writes none of it. Written through the
// Household panel's own write, so each change enters the history of changes with its Undo.

import React, { useEffect, useState } from "react";
import { BEDROOM_MOST, bedroomCardClash, withBedroomCard, withBedroomText, withoutBedroomCard } from "../../runtime/bedroom.js";

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const field = {
  background: "rgba(0,0,0,0.35)",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "white",
  fontFamily: "inherit",
  fontSize: "0.8rem",
  padding: "0.4rem 0.55rem",
  width: "100%",
};
const area = { ...field, lineHeight: 1.45, minHeight: "9rem", resize: "vertical" };
const pill = (active = false) => ({
  background: active ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))",
  border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))",
  borderRadius: "999px",
  color: active ? "white" : "rgba(255,255,255,0.75)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.3rem 0.75rem",
  whiteSpace: "nowrap",
});
const action = (tone = "plain") => ({
  background: "transparent",
  border: "none",
  color: tone === "danger" ? "#fca5a5" : "rgba(255,255,255,0.7)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.15rem 0.35rem",
});
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.45rem", padding: "0.55rem 0.7rem" };
const heading = (label) => <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.7rem 0 0.35rem", textTransform: "uppercase" }}>{label}</div>;

// A long text of the Bedroom, saved with its own button.
const TextPart = ({ label, help, part, value, most, locked, busy, write }) => {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);
  const changed = text !== value;
  return (
    <>
      {heading(label)}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>{help}</div>
      <textarea disabled={locked} value={text} maxLength={most} onChange={(event) => setText(event.target.value)} style={area} data-no-translate />
      <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.3rem" }}>
        <span style={soft}>{text.length.toLocaleString()} / {most.toLocaleString()}</span>
        {!locked && changed && <button type="button" style={pill(false)} onClick={() => setText(value)}>Cancel</button>}
        {!locked && <button type="button" disabled={busy || !changed} style={{ ...pill(changed), opacity: changed ? 1 : 0.5 }} onClick={() => write((h) => ({ ...h, bedroom: withBedroomText(h.bedroom, part, text) }))}>Save</button>}
      </div>
    </>
  );
};

const VOICE_FIELDS = [
  ["name", "Name (as it is labelled)"],
  ["is", "What it is"],
  ["hears", "Who hears it"],
  ["when", "When it speaks", "when"],
  ["lines", "How much (lines a reply or a stage)"],
  ["sounds", "How it sounds", "area"],
  ["examples", "Example lines", "area"],
  ["everywhere", "Also in your other chats (diplomats, strangers)", "check"],
];
const PRACTICE_FIELDS = [
  ["name", "Name"],
  ["does", "What it is", "area"],
  ["counts", "Counted in the log as (blank: its name)"],
];
const WHEN_LABEL = { always: "In every reply", woman: "Whenever a woman is in the scene", sex: "Only in sex scenes" };

const CardForm = ({ fields, initial, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => ({ when: "sex", ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const ready = String(values.name ?? "").trim().length > 0 && !busy;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem" }}>
      {fields.map(([key, label, type]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem", ...(type === "check" ? { alignItems: "center", gridTemplateColumns: "auto 1fr" } : {}) }}>
          {type === "check" ? (
            <><input type="checkbox" checked={values[key] === true} onChange={(event) => set(key, event.target.checked)} /><span>{label}</span></>
          ) : (
            <>
              <span>{label}</span>
              {type === "area" ? <textarea value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={{ ...area, minHeight: "5rem" }} data-no-translate />
                : type === "when" ? (
                  <select value={values[key] || "sex"} onChange={(event) => set(key, event.target.value)} style={field}>
                    {Object.entries(WHEN_LABEL).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                ) : <input value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} data-no-translate />}
            </>
          )}
        </label>
      ))}
      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

const Cards = ({ label, help, collection, fields, cards, most, locked, busy, write, describe, bedroom }) => {
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  const [clash, setClash] = useState("");
  // A card renamed onto another's name is refused, and said so (runtime/bedroom.js bedroomCardClash).
  const save = async (values) => {
    const taken = bedroomCardClash(bedroom, collection, values);
    setClash(taken);
    if (taken) return;
    if (await write((h) => ({ ...h, bedroom: withBedroomCard(h.bedroom, collection, values) }))) setEditing(null);
  };
  return (
    <>
      {heading(label)}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>{help}</div>
      {editing && clash ? <div role="alert" style={{ color: "#fca5a5", fontSize: "0.72rem", marginBottom: "0.3rem" }}><span>Another card already has this name:</span> <span data-no-translate>{clash}</span></div> : null}
      {editing ? (
        <CardForm key={editing.id || "new"} fields={fields} initial={editing} busy={busy} onSave={save} onCancel={() => { setClash(""); setEditing(null); }} />
      ) : !locked && cards.length < most ? (
        <button type="button" onClick={() => setEditing({})} style={{ ...pill(false), marginBottom: "0.5rem" }}>Add</button>
      ) : null}
      {cards.map((entry) => (
        <div key={entry.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            <span data-no-translate style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>{entry.name}</span>
            {!locked && (sure === entry.id ? (
              <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((h) => ({ ...h, bedroom: withoutBedroomCard(h.bedroom, collection, entry.id) })); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
            ) : (
              <><button type="button" style={action()} onClick={() => setEditing(entry)}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(entry.id)}>Remove</button></>
            ))}
          </div>
          {describe(entry).filter(Boolean).map((line) => <div key={line} data-no-translate style={{ ...soft, marginTop: "0.15rem", whiteSpace: "pre-wrap" }}>{line}</div>)}
        </div>
      ))}
    </>
  );
};

export const BedroomTab = ({ household, locked, busy, write }) => {
  const b = household.bedroom;
  return (
    <>
      <div style={{ ...soft, marginBottom: "0.3rem" }}>Your own rules for sex.</div>
      <TextPart label="Rules" help="How sex works in this world: what is normal, how often, pregnancy, what the women expect, anything the AI must keep to." part="rules" value={b.rules} most={BEDROOM_MOST.rules} locked={locked} busy={busy} write={write} />
      <TextPart label="How scenes are played" help="How a sex scene goes: its stages, how long each reply is, the choices offered at each stage, the style." part="scenes" value={b.scenes} most={BEDROOM_MOST.scenes} locked={locked} busy={busy} write={write} />
      <Cards
        label="Voices" collection="voices" fields={VOICE_FIELDS} cards={b.voices} bedroom={b} most={BEDROOM_MOST.voices} locked={locked} busy={busy} write={write}
        help="Who else talks with you besides the people in the scene, and when. A voice heard in every reply is told to the Advisor always; tick the box for it to be heard in your other chats too."
        describe={(voice) => [[voice.is, voice.hears ? `heard by ${voice.hears}` : "", WHEN_LABEL[voice.when], voice.lines, voice.everywhere ? "in every chat" : ""].filter(Boolean).join(" · "), voice.sounds, voice.examples]}
      />
      <Cards
        label="Practices" collection="practices" fields={PRACTICE_FIELDS} cards={b.practices} bedroom={b} most={BEDROOM_MOST.practices} locked={locked} busy={busy} write={write}
        help="What is done, positions among them. The log's keeper counts nights by these names; each woman's likes on her profile say which she prefers."
        describe={(practice) => [practice.does, practice.counts ? `Counted as: ${practice.counts}` : ""]}
      />
    </>
  );
};
