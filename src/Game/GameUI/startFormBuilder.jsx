/*! Open Historia — editing a start form © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "i want the player to be able to edit the whole form before the game to be able to preset stuff what every
// questions / stats they want" (HazePURPLEx, 2026-12-12): the start form (runtime/startForm.js) as something to edit.
// Its title, intro and heading; each question (its wording, kind, hint, whether it must be answered, and the record
// lines it files), each choice's options (their wording and record lines), added, removed and moved; and any of his
// own stats preset, filed first when the form is sent. Used over the form in the Advisor's panel, for one game, and in
// the scenario editor, for the scenario.
//
// Controlled: `value` is the draft as edited (it may be unfinished), `onChange` gets the next draft. The editor saving
// it keeps it only when formIssues finds nothing.
import { fieldIdOf, formIssues } from "../../runtime/startForm.js";

const input = { background: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 6, boxSizing: "border-box", color: "#fff", font: "inherit", fontSize: "0.82rem", padding: "0.35rem 0.5rem", width: "100%" };
const small = { color: "rgba(255,255,255,0.6)", fontSize: "0.72rem", lineHeight: 1.4 };
const label = { display: "grid", gap: "0.15rem", fontSize: "0.74rem", color: "rgba(255,255,255,0.75)" };
const card = { background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, display: "grid", gap: "0.45rem", padding: "0.6rem 0.65rem" };
const tiny = { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 6, color: "#fff", cursor: "pointer", font: "inherit", fontSize: "0.72rem", minHeight: 30, minWidth: 30, padding: "0.15rem 0.5rem" };
const heading = { color: "rgba(255,255,255,0.65)", fontSize: "0.68rem", fontWeight: 800, letterSpacing: "0.07em", margin: "0.4rem 0 0.1rem", textTransform: "uppercase" };

const list = (value) => (Array.isArray(value) ? value : []);
const asText = (lines) => list(lines).join("\n");
const asLines = (text) => String(text ?? "").split("\n").map((entry) => entry.trim()).filter(Boolean);
const moved = (items, from, to) => {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};
// An id no other question has yet.
const freshId = (fields, wanted) => {
  const taken = new Set(list(fields).map((field) => field?.id));
  let id = wanted || "question";
  for (let n = 2; taken.has(id); n += 1) id = `${wanted || "question"}-${n}`;
  return id;
};
const freshValue = (options) => {
  const taken = new Set(list(options).map((option) => option?.value));
  let n = list(options).length + 1;
  while (taken.has(`o${n}`)) n += 1;
  return `o${n}`;
};

const LINES_HELP = "Record lines the game files itself when this is answered, one a line, such as [STATS] fortune | 5000 | starting money. {city} or any question's id in braces is that answer.";

const Options = ({ options, onChange }) => (
  <div style={{ display: "grid", gap: "0.35rem" }}>
    {options.map((option, at) => (
      <div key={at} style={{ ...card, background: "rgba(0,0,0,0.18)" }}>
        <label style={label}>
          <span>Option {at + 1}</span>
          <textarea rows={2} value={option.label ?? ""} onChange={(event) => onChange(options.map((entry, index) => (index === at ? { ...entry, label: event.target.value } : entry)))} style={{ ...input, resize: "vertical" }} data-no-translate />
        </label>
        <label style={label}>
          <span>Record lines (optional)</span>
          <textarea rows={2} value={asText(option.lines)} onChange={(event) => onChange(options.map((entry, index) => (index === at ? { ...entry, lines: event.target.value.split("\n") } : entry)))} style={{ ...input, fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.74rem", resize: "vertical" }} placeholder="[STATS] fortune | 5000 | starting money" data-no-translate />
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", justifyContent: "flex-end" }}>
          <button type="button" style={tiny} aria-label={`Move option ${at + 1} up`} disabled={at === 0} onClick={() => onChange(moved(options, at, at - 1))}>↑</button>
          <button type="button" style={tiny} aria-label={`Move option ${at + 1} down`} disabled={at === options.length - 1} onClick={() => onChange(moved(options, at, at + 1))}>↓</button>
          <button type="button" style={{ ...tiny, color: "#fca5a5" }} onClick={() => onChange(options.filter((_, index) => index !== at))}>Remove option</button>
        </div>
      </div>
    ))}
    <button type="button" style={{ ...tiny, justifySelf: "start" }} disabled={options.length >= 12} onClick={() => onChange([...options, { value: freshValue(options), label: "", lines: [] }])}>Add an option</button>
  </div>
);

const Question = ({ field, at, count, fields, onChange, onMove, onRemove }) => {
  const set = (patch) => onChange({ ...field, ...patch });
  return (
    <div style={card}>
      <div style={{ alignItems: "center", display: "flex", gap: "0.4rem", justifyContent: "space-between" }}>
        <strong data-no-translate style={{ fontSize: "0.8rem" }}>{field.label?.trim() || `Question ${at + 1}`}</strong>
        <div style={{ display: "flex", gap: "0.3rem" }}>
          <button type="button" style={tiny} aria-label={`Move question ${at + 1} up`} disabled={at === 0} onClick={() => onMove(at - 1)}>↑</button>
          <button type="button" style={tiny} aria-label={`Move question ${at + 1} down`} disabled={at === count - 1} onClick={() => onMove(at + 1)}>↓</button>
          <button type="button" style={{ ...tiny, color: "#fca5a5" }} onClick={onRemove}>Remove</button>
        </div>
      </div>
      <label style={label}>
        <span>The question</span>
        <input value={field.label ?? ""} onChange={(event) => set({ label: event.target.value, ...(field.autoId === true ? { id: freshId(fields.filter((other) => other !== field), fieldIdOf(event.target.value)) } : {}) })} style={input} data-no-translate />
      </label>
      <div style={{ display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))" }}>
        <label style={label}>
          <span>Answered with</span>
          <select value={field.kind || "text"} onChange={(event) => set({ kind: event.target.value, ...(event.target.value === "choice" && !list(field.options).length ? { options: [{ value: "o1", label: "", lines: [] }] } : {}) })} style={input}>
            <option value="text">Text</option>
            <option value="choice">A choice</option>
            <option value="date">A date</option>
          </select>
        </label>
        <label style={label}>
          <span>Id, for {"{braces}"} in record lines</span>
          <input value={field.id ?? ""} onChange={(event) => set({ id: event.target.value.replace(/[^A-Za-z0-9_-]/g, ""), autoId: false })} style={input} data-no-translate />
        </label>
        <label style={{ ...label, alignContent: "end", display: "flex", gap: "0.4rem" }}>
          <input type="checkbox" checked={field.required !== false} onChange={(event) => set({ required: event.target.checked })} />
          <span>Must be answered</span>
        </label>
      </div>
      <label style={label}>
        <span>Hint under it (optional)</span>
        <input value={field.hint ?? ""} onChange={(event) => set({ hint: event.target.value })} style={input} data-no-translate />
      </label>
      {field.kind === "choice" ? (
        <>
          <div style={heading}>Options</div>
          <Options options={list(field.options)} onChange={(options) => set({ options })} />
        </>
      ) : (
        <label style={label}>
          <span>Record lines when answered (optional)</span>
          <textarea rows={2} value={asText(field.lines)} onChange={(event) => set({ lines: event.target.value.split("\n") })} style={{ ...input, fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.74rem", resize: "vertical" }} placeholder={`e.g. [STATS] fortune | {${field.id || "answer"}} | from the form`} data-no-translate />
        </label>
      )}
    </div>
  );
};

// The draft with its record lines tidied (blank lines out) and its working marks taken off: what is kept.
export const finishedForm = (draft) => ({
  title: draft?.title ?? "",
  intro: draft?.intro ?? "",
  heading: draft?.heading ?? "",
  fields: list(draft?.fields).map(({ autoId: _autoId, ...field }) => ({
    ...field,
    lines: asLines(asText(field.lines)),
    options: list(field.options).map((option) => ({ ...option, lines: asLines(asText(option.lines)) })),
  })),
  presets: list(draft?.presets).filter((preset) => String(preset?.value ?? "").trim()),
});

export default function StartFormBuilder({ value, onChange, stats = [] }) {
  const draft = value || { title: "", intro: "", heading: "", fields: [], presets: [] };
  const fields = list(draft.fields);
  const set = (patch) => onChange({ ...draft, ...patch });
  const setField = (at, field) => set({ fields: fields.map((entry, index) => (index === at ? field : entry)) });
  const presets = list(draft.presets);
  const presetOf = (key) => presets.find((preset) => preset.stat === key)?.value ?? "";
  const setPreset = (key, next) => set({ presets: [...presets.filter((preset) => preset.stat !== key), ...(String(next).trim() ? [{ stat: key, value: next }] : [])] });
  const issues = formIssues(finishedForm(draft));
  return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <div style={{ display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))" }}>
        <label style={label}><span>Title</span><input value={draft.title ?? ""} onChange={(event) => set({ title: event.target.value })} style={input} data-no-translate /></label>
        <label style={label}><span>Heading of the message it sends</span><input value={draft.heading ?? ""} onChange={(event) => set({ heading: event.target.value })} placeholder="[NEW LIFE]" style={input} data-no-translate /></label>
      </div>
      <label style={label}><span>Intro</span><textarea rows={2} value={draft.intro ?? ""} onChange={(event) => set({ intro: event.target.value })} style={{ ...input, resize: "vertical" }} data-no-translate /></label>

      <div style={heading}>Questions</div>
      {fields.map((field, at) => (
        <Question
          key={at}
          field={field}
          at={at}
          count={fields.length}
          fields={fields}
          onChange={(next) => setField(at, next)}
          onMove={(to) => set({ fields: moved(fields, at, to) })}
          onRemove={() => set({ fields: fields.filter((_, index) => index !== at) })}
        />
      ))}
      <button type="button" style={{ ...tiny, justifySelf: "start" }} disabled={fields.length >= 20} onClick={() => set({ fields: [...fields, { id: freshId(fields, "question"), autoId: true, label: "", kind: "text", hint: "", required: false, lines: [], options: [] }] })}>Add a question</button>

      {stats.length > 0 && (
        <>
          <div style={heading}>Preset his stats</div>
          <div style={small}>Set any of his stats before the game starts. Left empty, a stat starts as the scenario sets it. A preset Fortune stands over the money answer.</div>
          <div style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))" }}>
            {stats.map((stat) => (
              <label key={stat.key} style={label}>
                <span data-no-translate>{stat.label || stat.key}</span>
                <input value={presetOf(stat.key)} onChange={(event) => setPreset(stat.key, event.target.value)} placeholder="—" style={input} data-no-translate />
              </label>
            ))}
          </div>
        </>
      )}

      <div style={small}>{LINES_HELP}</div>
      {issues.length > 0 && (
        <div role="alert" style={{ background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.35)", borderRadius: 8, color: "#fecaca", display: "grid", fontSize: "0.74rem", gap: "0.15rem", padding: "0.45rem 0.6rem" }}>
          {issues.map((issue) => <span key={issue} data-no-translate>{issue}</span>)}
        </div>
      )}
    </div>
  );
}
