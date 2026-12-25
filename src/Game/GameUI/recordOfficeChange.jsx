/*! Open Historia — record who now holds an office, where a report told it and the record did not © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The politics stage of the engine rework (HazePURPLEx, 2026-12-20): under a report whose political changes were not
// all recorded ("Some political changes in this report were not recorded"), the player can record who now holds an
// office himself: the country, the office and the name, as the skip's own typed office changes are recorded
// (runtime/officeChanges.js), through the record's own operations. Nothing is guessed from the report's words.
import React, { useState } from "react";
import { mutateWorldState } from "../../runtime/gameState.js";
import { officeVotedOn, recordOfficeChange } from "../../runtime/officeChanges.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";

const OFFICE_LABELS = [["headOfGovernment", "Head of government"], ["headOfState", "Head of state"], ["partyLeader", "Party leader"]];
const field = { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.16)", borderRadius: "6px", color: "rgba(244,244,245,0.92)", font: "inherit", fontSize: "0.74rem", minWidth: 0, padding: "0.35rem 0.5rem" };

export const RecordOfficeChange = ({ countries = [], date = "" }) => {
  const [open, setOpen] = useState(false);
  const [change, setChange] = useState(() => ({ polityKey: countries[0] || "", office: "headOfGovernment", name: "", party: "" }));
  const [said, setSaid] = useState("");
  const set = (key) => (e) => setChange((now) => ({ ...now, [key]: e.target.value }));
  const save = async () => {
    let error = "";
    await mutateWorldState((world) => {
      const out = recordOfficeChange(world, change);
      error = out.error;
      return out.error ? null : out.world;
    });
    const office = OFFICE_LABELS.find(([key]) => key === change.office)?.[1].toLowerCase();
    setSaid(error || `Recorded: ${change.name} is now ${office} of ${change.polityKey}.`);
    if (!error) setOpen(false);
  };
  if (!open) return (
    <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.35rem" }}>
      <button type="button" className="oh-tap-row" onClick={() => { setSaid(""); setChange((now) => (now.name ? now : { ...now, office: officeVotedOn(getRuntimeValue("world"), now.polityKey, date) })); setOpen(true); }}
        style={{ background: "none", border: "1px solid rgba(147,197,253,0.4)", borderRadius: "6px", color: "#93c5fd", cursor: "pointer", fontSize: "0.72rem", fontWeight: 700, padding: "0.3rem 0.6rem" }}>
        Record who now holds an office
      </button>
      {said && <span style={{ color: "rgba(228,228,231,0.76)", fontSize: "0.72rem" }}>{said}</span>}
    </div>
  );
  return (
    <div style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: "8px", display: "grid", gap: "0.45rem", marginTop: "0.45rem", padding: "0.6rem" }}>
      <div style={{ display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))" }}>
        <input aria-label="Country" placeholder="Country" value={change.polityKey} onChange={set("polityKey")} style={field} />
        <select aria-label="Office" value={change.office} onChange={set("office")} style={field}>
          {OFFICE_LABELS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <input aria-label="Who now holds it" placeholder="Who now holds it" value={change.name} onChange={set("name")} style={field} />
        {change.office === "partyLeader" && <input aria-label="Party" placeholder="Party" value={change.party} onChange={set("party")} style={field} />}
      </div>
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <button type="button" className="oh-tap-row" disabled={!change.polityKey.trim() || !change.name.trim()} onClick={save}
          style={{ background: "#1d4ed8", border: "none", borderRadius: "6px", color: "#fff", cursor: "pointer", fontSize: "0.72rem", fontWeight: 800, padding: "0.35rem 0.7rem" }}>Record it</button>
        <button type="button" className="oh-tap-row" onClick={() => setOpen(false)}
          style={{ background: "none", border: "none", color: "rgba(228,228,231,0.7)", cursor: "pointer", fontSize: "0.72rem" }}>Cancel</button>
        {said && <span style={{ color: "#fca5a5", fontSize: "0.72rem" }}>{said}</span>}
      </div>
    </div>
  );
};
