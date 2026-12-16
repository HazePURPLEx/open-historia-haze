/*! Open Historia — the Identities tab of the Character screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "secret identities have its own tab as well where warlord / architect leaders are where you click a button and you
// 'become it' - your cash - your wealth / your gear etc is all kept here" (HazePURPLEx, 2026-12-14). Each identity's
// card, with Become; while he is one, its life on top: its bank and its cash, what it is worth, its gear (worn or not),
// its businesses and turf, the enemies who hate it, its fame and who knows. Everything he buys, spends and earns while
// he is it is its own (runtime/character.js applyCharacterOps), until Be yourself. His chat opens the Advisor chat kept
// for that man (advisor.jsx), where every turn is played as him.
import React from "react";
import { identityHoldings, normalizeCharacter, withCharacterFields, wornIdentity } from "../../runtime/character.js";
import { withItemState } from "../../runtime/belongings.js";
import { IdentityList, openChatAs } from "./identityCards.jsx";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.55rem", padding: "0.6rem 0.75rem" };
const worn = { ...card, background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.5)" };
const heading = (label) => <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.7rem 0 0.35rem", textTransform: "uppercase" }}>{label}</div>;
const figure = (label, value) => (
  <div><div style={soft}>{label}</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{value}</div></div>
);
const button = (strong) => ({
  background: strong ? "#f59e0b" : "transparent", border: strong ? "none" : "1px solid rgba(245,158,11,0.6)", borderRadius: "8px",
  color: strong ? "#1c1204" : "#fbbf24", cursor: "pointer", fontFamily: "inherit", fontSize: "0.78rem", fontWeight: 800, padding: "0.4rem 0.9rem",
});
const small = { background: "transparent", border: "none", color: "#fbbf24", cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 700, padding: "0.1rem 0.3rem" };
const fold = (value) => String(value ?? "").toLowerCase();
const names = (text, name) => Boolean(name) && fold(text).includes(fold(name));

// The life of the identity he is now.
const Dashboard = ({ sheet, identity, fmt, locked, busy, write }) => {
  const held = identityHoldings(sheet, identity);
  const gear = held.possessions;
  const worth = identity.fortune + identity.cash
    + held.businesses.filter((business) => !["sold", "closed"].includes(business.status)).reduce((sum, business) => sum + (business.value * business.stake) / 100, 0)
    + gear.reduce((sum, item) => sum + item.value * item.quantity, 0);
  const turf = (sheet.turf || []).filter((piece) => fold(piece.runBy) === fold(identity.name));
  const enemies = (sheet.rivals || []).filter((rival) => names(`${rival.who} ${rival.wronged} ${rival.notes} ${rival.allies}`, identity.name));
  return (
    <div style={worn} data-oh-identity-dashboard="">
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
        <span style={{ background: "#f59e0b", borderRadius: "999px", color: "#1c1204", fontSize: "0.65rem", fontWeight: 800, padding: "0.1rem 0.55rem" }}>You are him now</span>
        <span data-no-translate style={{ fontSize: "1.15rem", fontWeight: 800 }}>{identity.name}</span>
        <span style={{ flex: 1 }} />
        {!locked && !inSharedGame() && <button type="button" style={button(false)} onClick={() => openChatAs(identity)}>His chat</button>}
        {!locked && <button type="button" disabled={busy} style={button(false)} onClick={() => write((c) => withCharacterFields(c, { wearing: "" }))}>Be yourself</button>}
      </div>
      {identity.cover ? <div data-no-translate style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.78rem", fontStyle: "italic", marginTop: "0.2rem" }}>{identity.cover}</div> : null}
      <div style={{ ...soft, marginTop: "0.25rem" }}>Everyone sees and hears him, not you. What you buy, spend and earn now is his: his bank, his cash, his gear.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.2rem", marginTop: "0.55rem" }}>
        {figure("His bank", fmt(identity.fortune))}
        {figure("His cash", fmt(identity.cash))}
        {figure("Worth in all", fmt(worth))}
        {figure("Fame", `${identity.fame}/100`)}
      </div>
      {heading("His gear")}
      {gear.length === 0 && <div style={soft}>Nothing in his name yet. What you get while you are him is his.</div>}
      {gear.map((item) => (
        <div key={item.id || item.name} style={{ alignItems: "baseline", display: "flex", gap: "0.5rem", padding: "0.15rem 0" }}>
          <span data-no-translate style={{ fontSize: "0.8rem", fontWeight: 600 }}>{item.quantity > 1 ? `${item.quantity}× ` : ""}{item.name}</span>
          <span style={soft}>{[item.category, item.location].filter(Boolean).join(" · ")}</span>
          <span style={{ flex: 1 }} />
          {item.wearing && <span style={{ ...soft, color: "#fde68a" }}>Wearing</span>}
          {!locked && <button type="button" disabled={busy} style={small} onClick={() => write((c) => withItemState(normalizeCharacter(c), item.id, item.wearing ? "away" : "worn"))}>{item.wearing ? "Take off" : "Wear"}</button>}
        </div>
      ))}
      {(held.businesses.length > 0 || turf.length > 0) && heading("His businesses and turf")}
      {held.businesses.map((business) => (
        <div key={business.id || business.name} data-no-translate style={soft}>{business.name}{business.kind ? ` (${business.kind})` : ""}: {fmt(business.income)} a year{business.cash ? " in cash" : ""}, {business.status}</div>
      ))}
      {turf.map((piece) => (
        <div key={piece.id || piece.name} data-no-translate style={soft}>{piece.name}{piece.where ? `, ${piece.where}` : ""}: {piece.pays ? `${fmt(piece.pays)} a ${piece.per} in cash` : "pays nothing"}, {piece.status}</div>
      ))}
      {heading("Who hates him")}
      {enemies.length === 0 ? <div style={soft}>Nobody yet.</div> : enemies.map((rival) => (
        <div key={rival.id || rival.name} data-no-translate style={soft}><span style={{ color: "#fca5a5", fontWeight: 700 }}>{rival.name}</span>{rival.who ? `, ${rival.who}` : ""}{rival.wronged ? `: ${rival.wronged}` : ""} ({rival.status})</div>
      ))}
      {heading("Who knows of him")}
      <div data-no-translate style={soft}>Has met him: {identity.people || "nobody yet"}</div>
      <div data-no-translate style={soft}>Knows he is you: {identity.knownBy || "nobody"}</div>
      {identity.exposure ? <div data-no-translate style={soft}>Exposure: {identity.exposure}</div> : null}
    </div>
  );
};

export const IdentitiesTab = ({ sheet, fmt, locked, busy, write, RecordForm, common }) => {
  const now = wornIdentity(sheet);
  return (
    <>
      {now
        ? <Dashboard sheet={sheet} identity={now} fmt={fmt} locked={locked} busy={busy} write={write} />
        : <div style={{ ...soft, marginBottom: "0.5rem" }}>You are yourself. Become one of them to live as him: everyone sees him, and what you buy, spend and earn is his until you are yourself again.</div>}
      {heading("Your identities")}
      <IdentityList sheet={sheet} {...common} RecordForm={RecordForm} />
    </>
  );
};
