/*! Open Historia — his suits, on the Possessions tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a Suit which i can build upgrades for, like for each body part basically like a Iron man suit" (HazePURPLEx,
// 2026-12-18): each suit drawn as a body with a slot at each part; a slot takes something he built in the Workshop.
import React from "react";
import { fittableBuilds, SUIT_SLOTS, suitsOf, withFitted, withNewSuit, withSuitOn, withSuitRemoved, withSuitRenamed } from "../../runtime/suits.js";

const GOLD = "#f5c451";
const soft = { fontSize: "0.8rem", color: "#9ca3af" };
const card = { border: "1px solid #2a2f3a", borderRadius: 12, padding: "0.8rem", background: "#12151c", marginBottom: "0.7rem" };
const pill = (on = false) => ({ border: `1px solid ${on ? GOLD : "#374151"}`, background: on ? "#3a2f10" : "#1b1f29", color: on ? "#fde68a" : "#e5e7eb", borderRadius: 8, padding: "0.35rem 0.7rem", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" });
const field = { background: "#0d1017", border: "1px solid #2a2f3a", borderRadius: 8, color: "#e5e7eb", padding: "0.35rem 0.5rem", fontSize: "0.8rem", minWidth: 0 };

// Where each slot sits around the figure (the grid's areas).
const AREAS = { helmet: "helmet", chest: "chest", leftArm: "larm", rightArm: "rarm", hands: "hands", legs: "legs", back: "back", core: "core" };

// The figure: a plain outline of a suit of armour, the worn one lit.
const Figure = ({ worn }) => (
  <svg viewBox="0 0 120 220" width="100%" height="100%" role="img" aria-label="Suit outline" style={{ maxHeight: 230 }}>
    <g fill={worn ? "#3a2f10" : "#1b1f29"} stroke={worn ? GOLD : "#4b5563"} strokeWidth="2" strokeLinejoin="round">
      <path d="M44 10 h32 a6 6 0 0 1 6 6 v20 a8 8 0 0 1 -8 8 h-28 a8 8 0 0 1 -8 -8 v-20 a6 6 0 0 1 6 -6z" />
      <path d="M36 50 h48 l10 10 v50 l-10 12 h-48 l-10 -12 v-50z" />
      <circle cx="60" cy="78" r="8" fill={worn ? GOLD : "#374151"} />
      <path d="M24 58 l-12 8 v50 l8 6 l8 -6 v-48z" />
      <path d="M96 58 l12 8 v50 l-8 6 l-8 -6 v-48z" />
      <path d="M12 124 h16 v14 h-16z" />
      <path d="M92 124 h16 v14 h-16z" />
      <path d="M40 126 h17 v80 h-17z" />
      <path d="M63 126 h17 v80 h-17z" />
    </g>
    <path d="M46 26 h28" stroke={worn ? GOLD : "#6b7280"} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const Slot = ({ suit, slot, label, character, locked, busy, write }) => {
  const fitted = suit.slots[slot] || "";
  const options = fittableBuilds(character, { suitId: suit.id, slot });
  const build = (character.builds || []).find((one) => one.name === fitted);
  return (
    <div style={{ gridArea: AREAS[slot], border: `1px solid ${fitted ? "#5b4a1a" : "#2a2f3a"}`, borderRadius: 10, padding: "0.4rem 0.5rem", background: "#0f1218", minWidth: 0 }}>
      <div style={{ fontSize: "0.7rem", letterSpacing: "0.05em", textTransform: "uppercase", color: fitted ? GOLD : "#6b7280", fontWeight: 700 }}>{label}</div>
      <select aria-label={label} value={fitted} disabled={locked || busy} style={{ ...field, width: "100%", marginTop: 4 }}
        onChange={(event) => { const value = event.target.value; write((c) => withFitted(c, suit.id, slot, value)); }}>
        <option value="">Empty</option>
        {options.map((one) => <option key={one.id || one.name} value={one.name}>{one.name}</option>)}
      </select>
      {build?.does ? <div data-no-translate style={{ ...soft, fontSize: "0.72rem", marginTop: 4 }}>{build.does}</div> : null}
    </div>
  );
};

const SuitCard = ({ suit, character, locked, busy, write }) => {
  const worn = character.suitOn === suit.id;
  const [name, setName] = React.useState(suit.name);
  const [removing, setRemoving] = React.useState(false);
  return (
    <div style={{ ...card, borderColor: worn ? GOLD : "#2a2f3a" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "0.6rem" }}>
        <input aria-label="Suit name" value={name} disabled={locked || busy} style={{ ...field, fontWeight: 700, fontSize: "0.95rem", flex: "1 1 140px" }}
          onChange={(event) => setName(event.target.value)} onBlur={() => { if (name.trim() && name !== suit.name) write((c) => withSuitRenamed(c, suit.id, name)); }} />
        <button type="button" disabled={locked || busy} style={pill(worn)} onClick={() => write((c) => withSuitOn(c, worn ? "" : suit.id))}>{worn ? "Wearing it · Take it off" : "Put it on"}</button>
        {removing ? (
          <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
            <span style={{ ...soft, color: "#fecdd3" }}>Remove this suit? Its upgrades stay in your Workshop.</span>
            <button type="button" disabled={locked || busy} style={pill()} onClick={() => write((c) => withSuitRemoved(c, suit.id))}>Remove</button>
            <button type="button" style={pill()} onClick={() => setRemoving(false)}>Keep it</button>
          </span>
        ) : <button type="button" disabled={locked || busy} style={pill()} onClick={() => setRemoving(true)}>Remove</button>}
      </div>
      <div className="oh-suit-grid">
        <div style={{ gridArea: "fig", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 160 }}><Figure worn={worn} /></div>
        {SUIT_SLOTS.map(([slot, label]) => <Slot key={slot} suit={suit} slot={slot} label={label} character={character} locked={locked} busy={busy} write={write} />)}
      </div>
    </div>
  );
};

export const SuitsPanel = ({ sheet, locked = false, busy = false, write }) => {
  const suits = suitsOf(sheet);
  const ready = (sheet.builds || []).filter((build) => build.status === "ready").length;
  return (
    <section aria-label="Suits" style={{ marginTop: "1rem" }}>
      <style>{`
        .oh-suit-grid{display:grid;gap:0.5rem;grid-template-columns:1fr 1.1fr 1fr;grid-template-areas:"helmet fig back" "larm fig rarm" "chest fig core" "hands fig legs"}
        @media (max-width:560px){.oh-suit-grid{grid-template-columns:1fr 1fr;grid-template-areas:"fig fig" "helmet back" "larm rarm" "chest core" "hands legs"}}
      `}</style>
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.4rem" }}>
        <h3 style={{ margin: 0, fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "#9ca3af" }}>Suits</h3>
        <button type="button" disabled={locked || busy} style={pill()} onClick={() => write((c) => withNewSuit(c, ""))}>+ New suit</button>
      </div>
      <div style={{ ...soft, marginBottom: "0.6rem" }}>
        Fit each part with something you built in the Workshop. A suit does exactly what its upgrades do, and the story knows which one you are wearing.
        {!ready ? " Build an upgrade in the Workshop first." : ""}
      </div>
      {suits.length ? suits.map((suit) => <SuitCard key={suit.id} suit={suit} character={sheet} locked={locked} busy={busy} write={write} />) : <div style={soft}>No suits yet.</div>}
    </section>
  );
};
