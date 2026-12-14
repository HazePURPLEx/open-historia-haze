/*! Open Historia — a company's own business account, on its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Add a business bank account too" (HazePURPLEx, 2026-12-14): a company on his Character sheet that keeps its own
// account (runtime/character.js, account: yes) shows here what it holds, the ventures it owns and what they make a
// month (runtime/ventures.js), and its latest lines; Pay yourself and Put money in move money between it and him as
// the Advisor's "business money" lines do, through the same filing, so his Fortune moves with it.

import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { monthlyIncome, normalizeVentures, EARNING_STAGES } from "../../runtime/ventures.js";

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const field = {
  background: "rgba(0,0,0,0.35)",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "white",
  fontFamily: "inherit",
  fontSize: "0.8rem",
  padding: "0.35rem 0.5rem",
  width: "7rem",
};
const pill = {
  background: "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))",
  border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))",
  borderRadius: "999px",
  color: "rgba(255,255,255,0.85)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.3rem 0.75rem",
};
const selectVentures = (world) => world?.ventures ?? null;
// The same company however its ending is written ("Ltd", "Limited").
const firm = (value) => String(value ?? "").toLowerCase().replace(/[.,]/g, "").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g, "").replace(/\s+/g, " ").trim();

export const CompanyAccount = ({ company, fmt, locked, busy, fileLine }) => {
  const stored = useRuntimeState("world", selectVentures);
  const owned = useMemo(() => normalizeVentures(stored).ventures.filter((venture) => venture.stage !== "closed" && firm(venture.owner) && firm(venture.owner) === firm(company.name)), [stored, company.name]);
  const [amount, setAmount] = useState("");
  // An account he turned off with money left in it shows to pay that out.
  if (!company.account && !(company.bank > 0)) return null;
  const month = owned.reduce((sum, venture) => sum + (EARNING_STAGES.includes(venture.stage) ? monthlyIncome(venture) - venture.costs : -venture.costs), 0);
  const sum = Number(amount);
  const ready = !locked && !busy && Number.isFinite(sum) && sum > 0;
  const move = async (way) => {
    const line = `[CHARACTER] business money | name: ${company.name} | amount: ${sum} | ${way === "out" ? "to" : "from"}: him`;
    if (await fileLine(line)) setAmount("");
  };
  return (
    <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: "0.45rem", paddingTop: "0.45rem" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.1rem" }}>
        <div><div style={soft}>{company.account ? "Business account" : "Left in its closed account"}</div><div style={{ fontWeight: 700 }}>{fmt(company.bank)}</div></div>
        {owned.length > 0 && <div><div style={soft}>What it owns makes, a month</div><div style={{ color: month < 0 ? "#fca5a5" : "#86efac", fontWeight: 700 }}>{fmt(month, { signed: true })}</div></div>}
      </div>
      {owned.length > 0 && <div style={soft}>Owns: <span data-no-translate>{owned.map((venture) => venture.name).join(", ")}</span></div>}
      {!locked && (
        <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.35rem" }}>
          <input type="number" min="0" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Amount" aria-label="Amount" style={field} />
          <button type="button" disabled={!ready} style={{ ...pill, opacity: ready ? 1 : 0.5 }} onClick={() => move("out")}>Pay yourself</button>
          {company.account && <button type="button" disabled={!ready} style={{ ...pill, opacity: ready ? 1 : 0.5 }} onClick={() => move("in")}>Put money in</button>}
        </div>
      )}
      {company.books?.length > 0 && (
        <div style={{ marginTop: "0.35rem" }}>
          {company.books.slice(-5).reverse().map((line, index) => (
            <div key={`${line.date}-${index}`} style={{ ...soft, display: "flex", gap: "0.5rem" }}>
              <span style={{ minWidth: "5.5rem" }}>{line.date}</span>
              <span data-no-translate style={{ flex: 1 }}>{line.text}</span>
              <span style={{ color: line.amount < 0 ? "#fca5a5" : "#86efac" }}>{fmt(line.amount, { signed: true })}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
