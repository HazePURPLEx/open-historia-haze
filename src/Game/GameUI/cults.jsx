/*! Open Historia — the Household's Cults tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His cults (runtime/household.js normalizeCult): as many as he founds, each set up as he likes ("free to change and
// the option for it to be hidden, and sex duties cult rules which can be edited", HazePURPLEx, 2026-12-10): its name,
// who leads it, its ranks, whether it is secret, its rules and its duties ("it shouldn't just be a sex cult": any
// duties, in bed or not), and its members by rank. Written
// through the Household panel's own write, so each change enters the history of changes with its Undo. "Open its
// channel" makes a chat of its name, where it is shown its members, rules and duties.

import React, { useState } from "react";
import { Chapter } from "./pathOrders.jsx";
import { DateInput } from "./dateInput.jsx";
import { devotionWord } from "../../runtime/devotion.js";
import { cultRanks, withCult, withCultMember, withoutCult, withoutCultMember } from "../../runtime/household.js";
import { withContact } from "../../runtime/contacts.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { requestDiplomaticChat } from "./chat.jsx";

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
const area = { ...field, lineHeight: 1.45, minHeight: "7rem", resize: "vertical" };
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
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.6rem", padding: "0.6rem 0.75rem" };
const nameLink = { background: "transparent", border: "none", color: "white", cursor: "pointer", fontFamily: "inherit", fontSize: "0.8rem", fontWeight: 700, padding: 0, textAlign: "left", textDecoration: "underline", textDecorationColor: "rgba(255,255,255,0.25)", textUnderlineOffset: "3px" };

const CultForm = ({ initial, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => ({ secret: true, ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const ready = String(values.name ?? "").trim().length > 0 && !busy;
  const input = (key, label, placeholder = "") => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
      <span>{label}</span>
      <input value={values[key] ?? ""} placeholder={placeholder} onChange={(event) => set(key, event.target.value)} style={field} data-no-translate />
    </label>
  );
  const text = (key, label, help) => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
      <span>{label}</span>
      <span style={{ fontSize: "0.7rem" }}>{help}</span>
      <textarea value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={area} data-no-translate />
    </label>
  );
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.45rem" }}>
      {input("name", "Name")}
      {input("head", "Who leads it")}
      {input("ranks", "Ranks from the lowest (blank: no ranks)", "Bud, Bloom, Rose")}
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>Whose it is (its ledger shows it)</span>
        <select value={values.voice || "architect"} onChange={(event) => set("voice", event.target.value)} style={field}>
          <option value="warlord">Warlord</option><option value="architect">Architect</option><option value="paragon">Paragon</option>
        </select>
      </label>
      <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.4rem" }}>
        <input type="checkbox" checked={values.secret === true} onChange={(event) => set("secret", event.target.checked)} />
        <span>Hidden: never in an event, the press, a time skip or any outsider's ear</span>
      </label>
      {text("rules", "Rules", "What it believes, its rites, how one joins and leaves, what each rank may do.")}
      {text("duties", "Duties", "What its members must do, by rank: service, tasks, rites, anything. Any duty in bed is only ever between adults, and everyone's own choice and stop word always stand.")}
      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

const MemberForm = ({ initial, ranks, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => ({ rank: ranks[0] || "", ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const ready = String(values.name ?? "").trim().length > 0 && !busy;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9rem, 1fr))", margin: "0.3rem 0" }}>
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}><span>Name</span><input value={values.name ?? ""} onChange={(event) => set("name", event.target.value)} style={field} data-no-translate /></label>
      {ranks.length > 0 && (
        <label style={{ ...soft, display: "grid", gap: "0.15rem" }}><span>Rank</span>
          <select value={values.rank || ""} onChange={(event) => set("rank", event.target.value)} style={field}>
            {[...new Set([...ranks, values.rank || ""])].filter(Boolean).map((rank) => <option key={rank} value={rank}>{rank}</option>)}
          </select>
        </label>
      )}
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}><span>Joined</span><DateInput value={values.joined ?? ""} fill={!initial} onChange={(value) => set("joined", value)} style={field} /></label>
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}><span>Devotion (0–100)</span><input type="number" min="0" max="100" value={values.devotion ?? ""} onChange={(event) => set("devotion", event.target.value)} style={field} /></label>
      <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: "1 / -1" }}><span>Notes</span><input value={values.notes ?? ""} onChange={(event) => set("notes", event.target.value)} style={field} data-no-translate /></label>
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

const CultCard = ({ cult, household, locked, busy, write, onOpen, player }) => {
  const [editing, setEditing] = useState(false);
  const [member, setMember] = useState(null);
  const [sure, setSure] = useState("");
  const [showText, setShowText] = useState(false);
  const [error, setError] = useState("");
  const ranks = cultRanks(cult);
  // Ranks by any case, as the records read them ("bloom" is a Bloom: review, 2026-12-10).
  const rankAt = (rank) => ranks.findIndex((entry) => entry.toLowerCase() === String(rank ?? "").trim().toLowerCase());
  const sorted = [...cult.members].sort((a, b) => rankAt(b.rank) - rankAt(a.rank) || a.name.localeCompare(b.name));
  const openChannel = async () => {
    setError("");
    try {
      assertNoTurnRunning();
      let target = "";
      await mutateWorldState((world) => {
        // A neutral note, as a cult's channel: the polity notes reach every prompt's lore and every player of a shared
        // game, so it says nothing of a secret nor who leads it (review, 2026-12-10).
        const made = withContact(world, { name: cult.name, player, kind: "cult" });
        target = made.name;
        return made.made ? made.world : null;
      });
      if (target) requestDiplomaticChat(target);
    } catch (caught) {
      setError(String(caught?.message || caught));
    }
  };
  if (editing) return <CultForm initial={cult} busy={busy} onCancel={() => setEditing(false)} onSave={async (values) => { if (await write((h) => withCult(h, { ...values, id: cult.id }))) setEditing(false); }} />;
  return (
    <div style={card}>
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        <span data-no-translate style={{ fontSize: "0.95rem", fontWeight: 700 }}>{cult.name}</span>
        {cult.secret && <span style={{ border: "1px solid rgba(251,191,36,0.6)", borderRadius: "999px", color: "#fcd34d", fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem" }}>Hidden</span>}
        <span style={{ flex: 1 }} />
        {!locked && <button type="button" style={action()} onClick={openChannel}>Open its channel</button>}
        {!locked && <button type="button" style={action()} onClick={() => setEditing(true)}>Edit</button>}
        {!locked && (sure === "cult" ? (
          <><span style={soft}>Disband it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((h) => withoutCult(h, cult.id)); }}>Disband</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
        ) : <button type="button" style={action("danger")} onClick={() => setSure("cult")}>Disband</button>)}
      </div>
      {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.72rem" }}>{error}</div>}
      <div style={{ ...soft, marginTop: "0.15rem" }}>
        {cult.head ? <><span>Led by</span> <span data-no-translate>{cult.head}</span>. </> : null}
        {ranks.length ? <><span>Ranks, highest first:</span> <span data-no-translate>{[...ranks].reverse().map((rank) => `${rank} ${cult.members.filter((entry) => rankAt(entry.rank) === ranks.indexOf(rank)).length}`).join(" · ")}</span></> : <span>{cult.members.length} members</span>}
      </div>
      {!locked && <Chapter scope={cult.id} />}
      {(cult.rules || cult.duties) && (
        <button type="button" style={{ ...action(), paddingLeft: 0 }} onClick={() => setShowText((was) => !was)}>{showText ? "Hide its rules and duties" : "Show its rules and duties"}</button>
      )}
      {showText && (
        <>
          {cult.rules ? <div data-no-translate style={{ ...soft, whiteSpace: "pre-wrap", marginTop: "0.25rem" }}><b>Rules.</b> {cult.rules}</div> : null}
          {cult.duties ? <div data-no-translate style={{ ...soft, whiteSpace: "pre-wrap", marginTop: "0.25rem" }}><b>Duties.</b> {cult.duties}</div> : null}
        </>
      )}
      <div style={{ marginTop: "0.4rem" }}>
        {sorted.map((entry) => (member?.id === entry.id ? (
          <MemberForm key={entry.id} initial={entry} ranks={ranks} busy={busy} onCancel={() => setMember(null)} onSave={async (values) => { if (await write((h) => withCultMember(h, cult.id, { ...values, id: entry.id }))) setMember(null); }} />
        ) : (
          <div key={entry.id} style={{ alignItems: "baseline", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", flexWrap: "wrap", gap: "0.45rem", padding: "0.25rem 0" }}>
            <button type="button" style={nameLink} onClick={() => onOpen(entry.name)} data-no-translate>{entry.name}</button>
            <span data-no-translate style={soft}>{[entry.rank, entry.betrayed ? "turned on you" : `${devotionWord(entry.devotion)} ${entry.devotion}/100`, entry.joined && `since ${entry.joined}`, household.brides.some((bride) => bride.name.toLowerCase() === entry.name.toLowerCase()) ? "Bride" : "", entry.notes].filter(Boolean).join(" · ")}</span>
            <span style={{ flex: 1 }} />
            {!locked && (sure === entry.id ? (
              <><span style={soft}>Remove?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((h) => withoutCultMember(h, cult.id, entry.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep</button></>
            ) : (
              <><button type="button" style={action()} onClick={() => setMember(entry)}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(entry.id)}>Remove</button></>
            ))}
          </div>
        )))}
        {cult.members.length === 0 && <div style={soft}>No members yet.</div>}
        {member === "new" ? (
          <MemberForm ranks={ranks} busy={busy} onCancel={() => setMember(null)} onSave={async (values) => { if (await write((h) => withCultMember(h, cult.id, values))) setMember(null); }} />
        ) : !locked ? <button type="button" style={{ ...pill(false), marginTop: "0.35rem" }} onClick={() => setMember("new")}>Add a member</button> : null}
      </div>
    </div>
  );
};

export const CultsTab = ({ household, locked, busy, write, onOpen, player = "" }) => {
  const [adding, setAdding] = useState(false);
  return (
    <>
      <div style={{ ...soft, marginBottom: "0.5rem" }}>Your cults, each with its own rules, duties and ranks. The Advisor sees them all and keeps them up to date; a hidden one never reaches an event, the press or a time skip.</div>
      {household.cults.map((cult) => <CultCard key={cult.id} cult={cult} household={household} locked={locked} busy={busy} write={write} onOpen={onOpen} player={player} />)}
      {household.cults.length === 0 && !adding && <div style={{ ...soft, marginBottom: "0.5rem" }}>No cults yet.</div>}
      {adding ? (
        <CultForm busy={busy} onCancel={() => setAdding(false)} onSave={async (values) => { if (await write((h) => withCult(h, values))) setAdding(false); }} />
      ) : !locked ? <button type="button" style={pill(false)} onClick={() => setAdding(true)}>Found a cult</button> : null}
    </>
  );
};
