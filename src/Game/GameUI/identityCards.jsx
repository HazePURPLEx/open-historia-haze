/*! Open Historia — his secret identities, as cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I want to create a secret identity that actually works like one" (HazePURPLEx, 2026-12-12): each identity on the
// Character screen is a card of its own, as the Inner Circle's people are: who that man is (his look, his voice, his
// cover), how known he is, the money in his name, what he holds, and who has met him, with a button to become him.
// While one is worn (runtime/character.js wornIdentity), the Advisor narrates him as that man.

import React, { useState } from "react";
import { identityHoldings, withCharacterFields, withCharacterRecord, withoutCharacterRecord } from "../../runtime/character.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { toldHer } from "../../runtime/identityWomen.js";
import { askAdvisor } from "../../runtime/quickCommands.js";
import { openIdentityChat } from "./phoneOpen.js";

// His chat as this man (advisor.jsx makes it the first time), in the Advisor panel, which opens on it.
export const openChatAs = (identity) => {
  openIdentityChat({ identityId: identity.id, name: identity.name });
  window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "advisor" } }));
};

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.5rem", padding: "0.6rem 0.75rem" };
const wornCard = { ...card, background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.45)" };
const STATUS_TONE = { active: "#4ade80", dormant: "#9ca3af", burned: "#f87171" };
const STATUS_LABEL = { active: "Active", dormant: "Dormant", burned: "Burned" };
const action = (tone = "plain") => ({
  background: "transparent", border: "none", color: tone === "danger" ? "#fca5a5" : tone === "go" ? "#fbbf24" : "rgba(255,255,255,0.7)",
  cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: tone === "go" ? 700 : 600, padding: "0.15rem 0.35rem",
});
const pill = {
  background: "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))", border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))", borderRadius: "999px",
  color: "rgba(255,255,255,0.75)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 600, marginBottom: "0.6rem", padding: "0.3rem 0.75rem",
};

const Line = ({ label, value }) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={{ color: "rgba(255,255,255,0.4)" }}>{label}: </span>{value}</div> : null);

const FameBar = ({ fame }) => (
  <div style={{ alignItems: "center", display: "flex", gap: "0.45rem", marginTop: "0.25rem" }}>
    <span style={{ ...soft, color: "rgba(255,255,255,0.4)" }}>Fame</span>
    <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: "999px", flex: 1, height: "0.35rem", maxWidth: "9rem", overflow: "hidden" }}>
      <div style={{ background: "#f59e0b", height: "100%", width: `${fame}%` }} />
    </div>
    <span style={{ ...soft, fontVariantNumeric: "tabular-nums" }}>{fame}</span>
  </div>
);

const IdentityCard = ({ identity, sheet, worn, locked, busy, write, fmt, onEdit }) => {
  const [sure, setSure] = useState(false);
  const held = identityHoldings(sheet, identity);
  const holds = [...held.businesses, ...held.possessions].map((record) => record.name).join(", ");
  return (
    <div style={worn ? wornCard : card} data-oh-identity="">
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        <span data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{identity.name}</span>
        <span style={{ border: `1px solid ${STATUS_TONE[identity.status]}`, borderRadius: "999px", color: STATUS_TONE[identity.status], fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem" }}>{STATUS_LABEL[identity.status]}</span>
        {worn && <span style={{ background: "#f59e0b", borderRadius: "999px", color: "#1c1204", fontSize: "0.62rem", fontWeight: 800, padding: "0.08rem 0.5rem" }}>You are him now</span>}
      </div>
      {identity.cover ? <div data-no-translate style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.75rem", fontStyle: "italic" }}>{identity.cover}</div> : null}
      <Line label="Looks" value={identity.look} />
      <Line label="Sounds" value={identity.voice} />
      <FameBar fame={identity.fame} />
      <Line label="Money in his name" value={`${fmt(identity.fortune)} in the bank, ${fmt(identity.cash || 0)} in cash`} />
      <Line label="Holds" value={holds} />
      {held.income || held.upkeep ? <Line label="A year" value={[held.income ? `earns ${fmt(held.income)}` : "", held.upkeep ? `costs ${fmt(held.upkeep)}` : ""].filter(Boolean).join(", ")} /> : null}
      <Line label="Who has met him" value={identity.people} />
      <Line label="Who knows it is you" value={identity.knownBy || "nobody"} />
      {identity.women?.length > 0 && (
        <div style={{ marginTop: "0.35rem" }} data-oh-identity-women="">
          <div style={{ ...soft, color: "#fbbf24", fontWeight: 700 }}>Women who have had him as this man</div>
          {identity.women.map((woman) => (
            <div key={woman.name} style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.2rem 0.5rem" }}>
              <span data-no-translate style={{ color: "white", fontSize: "0.78rem", fontWeight: 700 }}>{woman.name}</span>
              <span style={soft}>{woman.nights === 1 ? "once" : `${woman.nights} times`}{toldHer(identity, woman.name) ? " · knows it is you" : " · has no idea"}</span>
              {!locked && !toldHer(identity, woman.name) && <button type="button" style={action("go")} onClick={() => askAdvisor(`I tell ${woman.name} that I'm not really ${identity.name}, and who I am.`)}>Tell her who you are</button>}
            </div>
          ))}
        </div>
      )}
      <Line label="Exposure" value={identity.exposure} />
      {identity.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}>{identity.notes}</div> : null}
      {!locked && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.2rem", marginTop: "0.35rem" }}>
          {identity.status !== "burned" && (worn
            ? <button type="button" disabled={busy} style={action("go")} onClick={() => write((c) => withCharacterFields(c, { wearing: "" }))}>Be yourself</button>
            : <button type="button" disabled={busy} style={action("go")} onClick={() => write((c) => withCharacterFields(c, { wearing: identity.id }))}>Become</button>)}
          {identity.status !== "burned" && !inSharedGame() && <button type="button" style={action("go")} onClick={() => openChatAs(identity)}>His chat</button>}
          {sure ? (
            <><span style={soft}>Remove him?</span><button type="button" style={action("danger")} onClick={() => { setSure(false); write((c) => withoutCharacterRecord(worn ? withCharacterFields(c, { wearing: "" }) : c, "identities", identity.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure(false)}>Keep</button></>
          ) : (
            <><button type="button" style={action()} onClick={onEdit}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(true)}>Remove</button></>
          )}
        </div>
      )}
    </div>
  );
};

export const IdentityList = ({ sheet, categories, locked, busy, write, fmt, RecordForm }) => {
  const [editing, setEditing] = useState(null);
  const identities = sheet.identities;
  return (
    <>
      {editing ? (
        <RecordForm key={editing === "new" ? "new" : editing.id} collection="identities" initial={editing === "new" ? { status: "active" } : editing} categories={categories} busy={busy}
          onCancel={() => setEditing(null)} onSave={async (values) => { if (await write((c) => withCharacterRecord(c, "identities", values))) setEditing(null); }} />
      ) : !locked ? (
        <button type="button" onClick={() => setEditing("new")} style={pill}>Add</button>
      ) : null}
      {identities.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>No secret identities. Only you and your Advisor know they are you. JAX makes the papers.</div>}
      {identities.map((identity) => (
        <IdentityCard key={identity.id} identity={identity} sheet={sheet} worn={sheet.wearing === identity.id && identity.status !== "burned"} locked={locked} busy={busy} write={write} fmt={fmt} onEdit={() => setEditing(identity)} />
      ))}
    </>
  );
};

// Over the Advisor chat while he wears an identity: who everyone sees, and a way back to himself.
const selectWorn = (world) => {
  const c = world?.character;
  const id = String(c?.wearing ?? "");
  const found = id && Array.isArray(c?.identities) ? c.identities.find((identity) => identity?.id === id && identity?.status !== "burned") : null;
  return found ? String(found.name ?? "") : "";
};
// `as`: the identity whose own chat this is (advisor.jsx), which wears him for as long as he plays in it.
export const WornIdentityBanner = ({ as = "" } = {}) => {
  const worn = useRuntimeState("world", selectWorn);
  const name = as || worn;
  const [busy, setBusy] = useState(false);
  if (!name) return null;
  const drop = async () => {
    setBusy(true);
    try {
      await mutateWorldState((world) => ({ ...world, character: withCharacterFields(world?.character, { wearing: "" }) }));
    } catch { /* the badge stays; the Character screen can still drop it */ }
    setBusy(false);
  };
  return (
    <div role="status" data-oh-worn-identity="" style={{ alignItems: "center", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.45)", borderRadius: "10px", display: "flex", gap: "0.5rem", margin: "0.35rem 0.5rem", padding: "0.35rem 0.6rem" }}>
      <span style={{ background: "#f59e0b", borderRadius: "999px", color: "#1c1204", fontSize: "0.62rem", fontWeight: 800, padding: "0.08rem 0.5rem", whiteSpace: "nowrap" }}>As <span data-no-translate>{name}</span></span>
      <span style={{ ...soft, flex: 1 }}>{as ? "This chat is played as him: everyone sees and hears him, not you." : "Everyone sees and hears him, not you."}</span>
      {!as && !inSharedGame() && <button type="button" disabled={busy} onClick={drop} style={action("go")}>Be yourself</button>}
    </div>
  );
};
