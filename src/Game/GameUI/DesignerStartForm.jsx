/*! Open Historia — the Scenario Designer's Start form tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "where is the senario form" / "its not there claude" (HazePURPLEx, 2026-12-12): a scenario is edited in the
// Scenario Designer, so its start form (runtime/startForm.js) is built there, under World, with the same builder a
// player uses for one game (startFormBuilder.jsx). The parent scenario form owns the draft and checks it on save
// (libraryBar.jsx handleSave).
import React from "react";
import StartFormBuilder from "./startFormBuilder.jsx";

export const NEW_START_FORM = () => ({ title: "Start", intro: "", heading: "[START FORM]", fields: [{ id: "question", autoId: true, label: "", kind: "text", hint: "", required: true, lines: [], options: [] }], presets: [] });

export default function DesignerStartForm({ form, onChange, busy }) {
  const draft = form.startForm ?? null;
  return (
    <div style={{ maxWidth: 760, margin: "0 auto", width: "100%" }}>
      <section className="oh-ad-intro">
        <div className="oh-ad-kicker">World</div>
        <h1>Start form</h1>
        <p>Questions the player answers before the first day, sent to the Advisor as one message. Players can also rewrite it for their own game before they send it.</p>
      </section>
      <fieldset className="oh-ad-world-fieldset" disabled={busy}>
        {draft ? (
          <>
            <StartFormBuilder value={draft} onChange={(next) => onChange("startForm", next)} stats={form.startFormStats ?? []} />
            <button type="button" className="oh-ad-back" style={{ marginTop: "1rem" }} onClick={() => onChange("startForm", null)}>Remove the start form</button>
          </>
        ) : (
          <button type="button" className="oh-ad-primary" onClick={() => onChange("startForm", NEW_START_FORM())}>Add a start form</button>
        )}
      </fieldset>
    </div>
  );
}
