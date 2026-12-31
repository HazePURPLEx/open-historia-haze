/*! Open Historia — a scenario's start form, above the Advisor's conversation © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scenario's opening questions as one form (runtime/startForm.js): filled in, it is sent to the Advisor as the
// player's answer, and is not shown again once the conversation holds it. "Later" folds it away for this visit.
// "Edit the form" rewrites it for this game before it is sent: its questions, options and record lines, and his
// stats preset (startFormBuilder.jsx); the scenario's own form is never touched.
import { useState } from "react";
import { DateInput } from "./dateInput.jsx";
import { useAiOff } from "../../runtime/aiSwitch.js";
import { formIssues, startFormLines, startFormMessage, startFormProblems, startFormValues } from "../../runtime/startForm.js";
import StartFormBuilder, { finishedForm } from "./startFormBuilder.jsx";

const box = { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, margin: "0.5rem 0.75rem", padding: "0.75rem 0.85rem" };
const input = { background: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 6, boxSizing: "border-box", color: "#fff", font: "inherit", fontSize: "0.85rem", padding: "0.35rem 0.5rem", width: "100%" };
const small = { color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", lineHeight: 1.4 };
const button = { background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.22)", borderRadius: 7, color: "#fff", cursor: "pointer", font: "inherit", fontSize: "0.82rem", fontWeight: 700, padding: "0.4rem 0.8rem" };

export default function StartFormPanel({ form, raw = null, stats = [], disabled = false, onSend, onSaveForm = null }) {
  const [given, setValues] = useState({});
  const [tried, setTried] = useState(false);
  const [folded, setFolded] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false), off = useAiOff();
  if (!form) return null;
  if (draft) {
    const issues = formIssues(finishedForm(draft));
    const save = async () => {
      if (issues.length || saving) return;
      setSaving(true);
      try {
        if (await onSaveForm?.(finishedForm(draft))) { setDraft(null); setValues({}); setTried(false); }
      } finally {
        setSaving(false);
      }
    };
    return (
      <section aria-label="Edit the form" style={box}>
        <div style={{ alignItems: "baseline", display: "flex", gap: "0.6rem", justifyContent: "space-between", marginBottom: "0.4rem" }}>
          <strong style={{ fontSize: "0.95rem" }}>Edit the form</strong>
          <span style={small}>For this game only. The scenario keeps its own.</span>
        </div>
        <StartFormBuilder value={draft} onChange={setDraft} stats={stats} />
        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.6rem" }}>
          <button type="button" style={{ ...button, fontWeight: 600 }} onClick={() => setDraft(null)}>Cancel</button>
          <button type="button" style={{ ...button, opacity: issues.length || saving ? 0.5 : 1 }} disabled={Boolean(issues.length) || saving} onClick={save}>{saving ? "Saving..." : "Save the form"}</button>
        </div>
      </section>
    );
  }
  if (folded) {
    return (
      <div style={{ ...box, alignItems: "center", display: "flex", gap: "0.6rem", justifyContent: "space-between" }}>
        <strong data-no-translate style={{ fontSize: "0.85rem" }}>{form.title}</strong>
        <button type="button" style={button} onClick={() => setFolded(false)}>Open</button>
      </div>
    );
  }
  const values = { ...startFormValues(form), ...given };
  const problems = startFormProblems(form, values);
  const set = (id, value) => setValues((current) => ({ ...current, [id]: value }));
  const send = async () => {
    setTried(true);
    if (Object.keys(problems).length || disabled || sending) return;
    setSending(true);
    try {
      await onSend?.(startFormMessage(form, values), startFormLines(form, values));
    } finally {
      setSending(false);
    }
  };
  return (
    <section aria-label={form.title} style={box}>
      <div style={{ alignItems: "baseline", display: "flex", gap: "0.6rem", justifyContent: "space-between" }}>
        <strong data-no-translate style={{ fontSize: "0.95rem" }}>{form.title}</strong>
        <div style={{ display: "flex", gap: "0.35rem" }}>
          {onSaveForm && <button type="button" style={{ ...button, fontWeight: 600, padding: "0.2rem 0.6rem" }} disabled={disabled} onClick={() => setDraft(structuredClone(raw ?? form))}>Edit the form</button>}
          <button type="button" style={{ ...button, fontWeight: 600, padding: "0.2rem 0.6rem" }} onClick={() => setFolded(true)}>Later</button>
        </div>
      </div>
      {form.intro && <p data-no-translate style={{ ...small, margin: "0.35rem 0 0.6rem", whiteSpace: "pre-wrap" }}>{form.intro}</p>}
      {form.presets?.length > 0 && <p data-no-translate style={{ ...small, margin: "0 0 0.6rem" }}><span>Preset:</span> {form.presets.map((preset) => `${stats.find((stat) => stat.key === preset.stat)?.label || preset.stat} ${preset.value}`).join(", ")}</p>}
      <div style={{ display: "grid", gap: "0.65rem" }}>
        {form.fields.map((field) => {
          const problem = tried ? problems[field.id] : "";
          const value = values[field.id] ?? "";
          return (
            <div key={field.id}>
              <div data-no-translate style={{ fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.25rem" }}>
                {field.label}{field.required ? "" : <span style={small}> (optional)</span>}
              </div>
              {field.kind === "choice" ? (
                <div style={{ display: "grid", gap: "0.25rem" }}>
                  {field.options.map((option) => (
                    <label key={option.value} style={{ alignItems: "flex-start", cursor: "pointer", display: "flex", fontSize: "0.8rem", gap: "0.45rem", lineHeight: 1.4 }}>
                      <input type="radio" name={`start-${field.id}`} checked={value === option.value} onChange={() => set(field.id, option.value)} style={{ marginTop: "0.2rem" }} />
                      <span data-no-translate>{option.label}</span>
                    </label>
                  ))}
                </div>
              ) : (
                field.kind === "date" ? (
                  <DateInput
                    value={value}
                    start={field.latest || field.earliest || ""}
                    max={field.latest || undefined}
                    min={field.earliest || undefined}
                    onChange={(next) => set(field.id, next)}
                    style={input}
                  />
                ) : (
                  <input type="text" value={value} onChange={(event) => set(field.id, event.target.value)} style={input} />
                )
              )}
              {field.hint && <div data-no-translate style={{ ...small, marginTop: "0.2rem" }}>{field.hint}</div>}
              {problem && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.8rem", marginTop: "0.2rem" }}>{problem}</div>}
            </div>
          );
        })}
      </div>
      <div style={{ alignItems: "center", display: "flex", gap: "0.6rem", marginTop: "0.75rem" }}>
        <button type="button" style={{ ...button, opacity: disabled || sending ? 0.5 : 1 }} disabled={disabled || sending} onClick={send}>
          {sending ? "Sending..." : off ? "Start your life" : "Send to the Advisor"}
        </button>
        {tried && Object.keys(problems).length > 0 && <span style={small}>Some answers are missing or not allowed.</span>}
      </div>
    </section>
  );
}
