/*! Open Historia — the Corporation page: his empire at a glance, his companies as a tree, and who owns them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Yeah do 1-2-3 first" (HazePURPLEx, 2026-12-17). The numbers are runtime/corporation.js's; a company's account,
// directors and pay stay on its card below this (character.jsx).
import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { companyTree, empireOf, shareholdersOf, withCompanyParent, withProductOwner } from "../../runtime/corporation.js";
import { giveShares, takeShares } from "../../runtime/investors.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { card, field as kitField, pill as kitPill, soft } from "./window/kit.js";
import { Link } from "./window/Link.jsx";

const selectRecords = (world) => JSON.stringify({ character: world?.character ?? null, ventures: world?.ventures ?? null, deals: world?.deals ?? null });
// The people on his cards he could give shares to (living, by name).
const selectPeople = (world) => JSON.stringify((Array.isArray(world?.circle?.people) ? world.circle.people : []).filter((one) => one?.name && one.status !== "dead").map((one) => one.name));
const field = { ...kitField, width: "auto", maxWidth: "100%" };
const heading = { ...soft, fontWeight: 700, margin: "0.9rem 0 0.45rem" };
const row = { alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.45rem" };
// Who owns it, each in its own colour on the bar.
const OWNER_COLOUR = { him: "#f5c451", gift: "#2dd4bf", investor: "#60a5fa", public: "#4ade80", other: "rgba(244,241,234,0.35)" };
const pill = kitPill();
const STAGE = { idea: "an idea", building: "being built", launched: "out", growing: "growing", big: "big", fading: "fading" };
const percentText = (value) => `${Math.round(value * 100) / 100}%`;

const Stat = ({ label, value, colour }) => (
  <div style={{ minWidth: "6.5rem" }}><div style={soft}>{label}</div><div data-no-translate style={{ color: colour || "white", fontSize: "1.08rem", fontWeight: 800 }}>{value}</div></div>
);

// (1) All his companies together.
export const EmpireCard = ({ empire, fmt }) => (
  <div style={{ ...card, borderColor: "rgba(245,196,81,0.35)" }} data-oh-empire="">
    <div style={{ ...row, gap: "1.1rem" }}>
      {/* (None, but something he runs himself: "Companies 0" stood beside his studio, BUGS.md B-553.) */}
      {(empire.companies > 0 || !empire.products) && <Stat label="Companies" value={String(empire.companies)} />}
      <Stat label="Worth in all" value={fmt(empire.worth)} />
      <Stat label="Your part" value={fmt(empire.yours)} colour="#f5c451" />
      <Stat label="Makes a year" value={fmt(empire.year, { signed: true })} colour={empire.year < 0 ? "#f28b82" : "#86efac"} />
      <Stat label="In their accounts" value={fmt(empire.bank)} />
      <Stat label="Staff" value={Number(empire.staff).toLocaleString("en-GB")} />
      <Stat label="Products" value={String(empire.products)} />
    </div>
    {empire.listed.map((one) => (
      <div key={one.company} style={{ ...soft, marginTop: "0.45rem" }}>
        <span data-no-translate>{one.company}</span>{" "}<span>on the stock market at</span>{" "}<b data-no-translate style={{ color: "#f4f1ea" }}>{one.price}</b>{" "}<span>a share</span>{" "}
        {one.change ? <span data-no-translate style={{ color: one.change > 0 ? "#86efac" : "#f28b82" }}>{`${one.change > 0 ? "▲" : "▼"} ${Math.abs(one.change)}%`}</span> : null}
      </div>
    ))}
  </div>
);

// (3) Who owns how much of it, as a bar and a line each.
export const Shareholders = ({ holders, value, fmt, locked, busy, takeBack }) => (holders.length < 2 ? <div style={{ ...soft, marginTop: "0.35rem" }}>{holders[0]?.via ? <><span data-no-translate>{holders[0].via}</span> owns all of it.</> : "All yours."}</div> : (
  <div style={{ marginTop: "0.45rem" }} data-oh-shareholders="">
    <div aria-hidden="true" style={{ borderRadius: "999px", display: "flex", height: "8px", overflow: "hidden" }}>
      {holders.map((one) => <span key={one.who} style={{ background: OWNER_COLOUR[one.kind], width: `${one.percent}%` }} />)}
    </div>
    {holders.map((one) => (
      <div key={one.who} style={{ ...row, ...soft, gap: "0.4rem", marginTop: "0.2rem" }}>
        <span aria-hidden="true" style={{ background: OWNER_COLOUR[one.kind], borderRadius: "2px", display: "inline-block", height: "8px", width: "8px" }} />
        <span data-no-translate style={{ color: "#f4f1ea", flex: 1 }}>{one.kind === "him" ? one.via || "You" : one.who}</span>
        <span data-no-translate>{percentText(one.percent)}</span>
        <span data-no-translate>{fmt((value * one.percent) / 100)}</span>
        {one.kind === "gift" && !locked ? <button type="button" disabled={busy} onClick={() => void takeBack(one.who)} title="Take these shares back" style={{ ...pill, border: "none", color: "#f28b82", padding: "0 0.3rem" }}>Take back</button> : null}
      </div>
    ))}
  </div>
));

// One product, and where it can move.
export const Product = ({ product, owner, homes, locked, busy, move, fmt }) => (
  <div style={{ ...row, borderTop: "1px solid rgba(244,241,234,0.05)", padding: "0.3rem 0" }} data-oh-product="">
    <b style={{ fontSize: "0.96rem" }}><Link to={{ kind: "company", id: product.id, name: product.name }}>{product.name}</Link></b>
    <span style={soft}>{STAGE[product.stage] || product.stage}</span>
    <span data-no-translate style={{ ...soft, color: product.year < 0 ? "#f28b82" : "#86efac" }}>{`${fmt(product.year, { signed: true })}/yr`}</span>
    {product.staff ? <span style={soft}>{`${product.staff} staff`}</span> : null}
    {!locked && homes.length > 0 && (
      <label style={{ ...soft, ...row, gap: "0.3rem", marginLeft: "auto" }}><span>Owned by</span>
        <select aria-label={`Who owns ${product.name}`} disabled={busy} value={owner} onChange={(event) => void move(product.id, event.target.value)} style={field}>
          <option value="">You</option>
          {homes.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
    )}
  </div>
);

// Shares of it given to someone on his cards, or anyone he names, out of his own (investors.js giveShares).
export const GiveShares = ({ company, people, busy, give }) => {
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState("");
  const [other, setOther] = useState("");
  const [percent, setPercent] = useState("");
  const name = who === "__other" ? other.trim() : who;
  const part = Number(percent);
  if (!open) return <button type="button" disabled={busy || !(company.stake > 0)} onClick={() => setOpen(true)} style={{ ...pill, marginTop: "0.45rem" }}>Give shares</button>;
  return (
    <form data-oh-give-shares="" onSubmit={async (event) => { event.preventDefault(); if (name && part > 0 && await give(name, part)) { setOpen(false); setWho(""); setOther(""); setPercent(""); } }} style={{ ...row, marginTop: "0.45rem" }}>
      <select aria-label="Who gets them" value={who} onChange={(event) => setWho(event.target.value)} style={field}>
        <option value="">Who gets them…</option>
        {people.map((one) => <option key={one} value={one}>{one}</option>)}
        <option value="__other">Someone else…</option>
      </select>
      {who === "__other" && <input aria-label="Their name" placeholder="Their name" value={other} onChange={(event) => setOther(event.target.value)} style={field} />}
      <input aria-label="Percent of the company" type="number" min="0.01" max={company.stake} step="0.01" placeholder={`% (you hold ${company.stake}%)`} value={percent} onChange={(event) => setPercent(event.target.value)} style={{ ...field, width: "9rem" }} />
      <button type="submit" disabled={busy || !name || !(part > 0) || part > company.stake} style={{ ...pill, borderColor: "rgba(45,212,191,0.6)" }}>Give</button>
      <button type="button" onClick={() => setOpen(false)} style={{ ...pill, border: "none" }}>Cancel</button>
      <span style={{ ...soft, flexBasis: "100%" }}>It comes out of your own part. No money changes hands, and nothing is paid to them for it.</span>
    </form>
  );
};
