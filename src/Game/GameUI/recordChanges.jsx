/*! Open Historia — what changed in the player's records, shown and undone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// runtime/recordChanges.js keeps the history: what the Advisor, a keeper, a time skip or the player changed in the
// household, the character sheet and the science. Here it is shown, two ways:
//   RecordChangeLine  under an Advisor's reply: what that reply saved, with its Undo; or, where it saved nothing,
//                     a button to save what the message describes (AI/main.jsx saveRecordsFromMessage).
//   RecordChangesList the history itself, newest first, each with its Undo (the Household and Character panels'
//                     Changes tab).
// An undo takes back the change and every later one to the same records (recordChanges.js undoRecordChange), and
// says so on its button before it is pressed.

import React, { useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { normalizeRecordChanges, undoPlanFor, undoRecordChange } from "../../runtime/recordChanges.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { saveRecordsFromMessage } from "../AI/main.jsx";

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.72rem", lineHeight: 1.45 };
const linkButton = (tone = "plain") => ({
  background: "transparent",
  border: "none",
  color: tone === "danger" ? "#fca5a5" : "rgba(255,255,255,0.75)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.1rem 0.3rem",
  textDecoration: "underline",
  textUnderlineOffset: "2px",
});
const box = {
  background: "rgba(255,255,255,0.03)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "8px",
  marginTop: "0.5rem",
  padding: "0.4rem 0.55rem",
};

const selectChanges = (world) => world?.recordChanges ?? null;
// Cheap, for every reply on screen: whether any of the records is kept at all (the panels' own tests normalize).
const any = (value) => Array.isArray(value) && value.length > 0;
const selectKeeps = (world) => Boolean(
  any(world?.household?.brides) || any(world?.household?.lovers) || any(world?.household?.contacts) || any(world?.household?.order) || any(world?.household?.log?.rows)
  || any(world?.character?.possessions) || any(world?.character?.powers) || any(world?.character?.businesses) || Boolean(world?.character?.body)
  || any(world?.science?.tree) || any(world?.science?.research),
);
// The entry a reply saved, found without reading the whole history into shape.
const entryFor = (changes, msg) => {
  const rows = Array.isArray(changes) ? changes : [];
  const raw = (msg.recordChangeId && rows.find((row) => row?.id === msg.recordChangeId)) || (msg.id && rows.findLast((row) => row?.messageId === msg.id)) || null;
  return raw ? normalizeRecordChanges([raw])[0] || null : null;
};

const undo = async (id) => {
  assertNoTurnRunning();
  let blocked = "";
  await mutateWorldState((world) => {
    const done = undoRecordChange(world, id);
    if (done.blocked) {
      blocked = done.blocked;
      return null;
    }
    return done.world;
  });
  if (blocked) throw new Error(blocked);
};

// The Undo button for one entry: what it takes back, or why it cannot.
const UndoButton = ({ entry, changes }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (entry.undone) return <span style={soft}>Undone</span>;
  if (!entry.undoable) return <span style={soft} title="A time skip is taken back with Rollback.">Roll the turn back to undo</span>;
  const plan = undoPlanFor({ recordChanges: changes }, entry.id);
  const later = Math.max(0, plan.entries.length - 1);
  return (
    <span>
      <button
        type="button"
        disabled={busy || Boolean(plan.blocked)}
        title={plan.blocked || (later ? `This also takes back ${later} later change${later === 1 ? "" : "s"} to the same records.` : "Put the records back as they were before this change.")}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            await undo(entry.id);
          } catch (caught) {
            setError(String(caught?.message || caught));
          } finally {
            setBusy(false);
          }
        }}
        style={{ ...linkButton("danger"), opacity: plan.blocked ? 0.45 : 1, cursor: plan.blocked ? "default" : "pointer" }}
      >
        {busy ? "Undoing…" : later ? `Undo (and ${later} later)` : "Undo"}
      </button>
      {plan.blocked && <span style={{ ...soft, marginLeft: "0.3rem" }}>{plan.blocked}</span>}
      {error && <span role="alert" style={{ ...soft, color: "#fca5a5", marginLeft: "0.3rem" }}>{error}</span>}
    </span>
  );
};

const NOTES_SHOWN = 4;
const Notes = ({ notes }) => {
  const [open, setOpen] = useState(false);
  const shown = open ? notes : notes.slice(0, NOTES_SHOWN);
  return (
    <span>
      {shown.join(" · ")}
      {notes.length > NOTES_SHOWN && (
        <button type="button" onClick={() => setOpen(!open)} style={linkButton()}>
          {open ? "less" : `+${notes.length - NOTES_SHOWN} more`}
        </button>
      )}
    </span>
  );
};

// Under an Advisor's reply.
export const RecordChangeLine = ({ msg }) => {
  const changes = useRuntimeState("world", selectChanges);
  const keeps = useRuntimeState("world", selectKeeps);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  if (!msg || msg.role !== "advisor" || msg.streaming || msg.silent || !String(msg.text || "").trim()) return null;
  const entry = entryFor(changes, msg);
  if (entry) {
    return (
      <div role="status" style={{ ...box, ...soft, color: "rgba(255,255,255,0.7)" }} data-oh-record-change="">
        <strong style={{ color: "rgba(255,255,255,0.85)" }}>{entry.undone ? "Was saved, now undone:" : "Saved to your records:"}</strong>{" "}
        <Notes notes={entry.notes} /> <UndoButton entry={entry} changes={changes} />
      </div>
    );
  }
  if (!keeps) return null;
  return (
    <div style={{ marginTop: "0.35rem" }}>
      <button
        type="button"
        disabled={busy}
        title="Ask the AI to save to your records the changes this message describes, where nothing was saved."
        onClick={async () => {
          setBusy(true);
          setSaid("");
          try {
            assertNoTurnRunning();
            const result = await saveRecordsFromMessage({ text: msg.text, messageId: msg.id });
            if (!result.saved) setSaid("Nothing in this message to save.");
          } catch (caught) {
            setSaid(String(caught?.message || caught));
          } finally {
            setBusy(false);
          }
        }}
        style={{ ...linkButton(), color: "rgba(255,255,255,0.5)" }}
      >
        {busy ? "Saving…" : "Save changes from this message"}
      </button>
      {said && <span style={{ ...soft, marginLeft: "0.3rem" }}>{said}</span>}
    </div>
  );
};

const SECTION_LABELS = { household: "Household", character: "Character sheet", science: "Science" };

// The history: newest first. `sections`: the records this panel keeps, shown first; "All" shows every one.
export const RecordChangesList = ({ sections = [] }) => {
  const changes = useRuntimeState("world", selectChanges);
  const [all, setAll] = useState(false);
  const [limit, setLimit] = useState(20);
  const entries = normalizeRecordChanges(changes)
    .filter((entry) => all || !sections.length || entry.sections.some((key) => sections.includes(key)))
    .reverse();
  return (
    <div data-oh-record-changes="">
      <p style={{ ...soft, margin: "0 0 0.5rem" }}>
        Every change to your records, newest first: what changed, when, and who changed it. Undo puts the records back
        as they were before it, along with any later change to the same records.
      </p>
      {sections.length > 0 && (
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.5rem" }}>
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)} style={linkButton()}>{sections.map((key) => SECTION_LABELS[key]).join(" and ")}</button>
          <button type="button" aria-pressed={all} onClick={() => setAll(true)} style={linkButton()}>All records</button>
        </div>
      )}
      {!entries.length && <div style={soft}>No changes yet.</div>}
      {entries.slice(0, limit).map((entry) => (
        <div key={entry.id} style={{ ...box, marginTop: 0, marginBottom: "0.4rem", opacity: entry.undone ? 0.55 : 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "white" }} data-no-translate="">{entry.source}</span>
            <span style={soft}>
              {[entry.date, entry.round ? `round ${entry.round}` : "", entry.sections.map((key) => SECTION_LABELS[key]).join(", ")].filter(Boolean).join(" · ")}
            </span>
          </div>
          <div style={{ ...soft, color: "rgba(255,255,255,0.75)", marginTop: "0.2rem" }}><Notes notes={entry.notes} /></div>
          <div style={{ marginTop: "0.2rem" }}><UndoButton entry={entry} changes={changes} /></div>
        </div>
      ))}
      {entries.length > limit && (
        <button type="button" onClick={() => setLimit(limit + 20)} style={linkButton()}>Show 20 more</button>
      )}
    </div>
  );
};
