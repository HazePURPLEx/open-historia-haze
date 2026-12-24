/*! Open Historia — his bastards and his legitimate children, on the Warlord's and the Paragon's ledgers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Warlord counts his bastards and the Paragon his legitimate children, as the Architect's Shadow Ledger has those raised by other men
// (runtime/hisChildren.js; HazePURPLEx, 2026-12-24). They are read from the household as it stands: a child is claimed, hidden or left alone
// on its mother's page, and moves from one to another by itself.

import React from "react";
import { childrenByLedger, legacyWith } from "../../runtime/hisChildren.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { ChildRow } from "./affairsTab.jsx";
import { card as kitCard, faint, soft } from "./window/kit.js";

const INK = "#f4f1ea";
const LINE = "rgba(244,241,234,0.09)";
const day = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;
const selectHousehold = (world) => world?.household ?? null;

const Part = ({ title, count, name, children }) => (
  <section aria-label={title} data-oh-his-children={name} style={{ marginBottom: "1.2rem" }}>
    <div style={{ alignItems: "baseline", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", marginBottom: "0.6rem", paddingBottom: "0.3rem" }}>
      <span style={{ color: INK, flex: 1, fontSize: "0.96rem", fontWeight: 800 }}>{title}</span>
      {count ? <span data-no-translate style={{ color: INK, fontWeight: 700 }}>{count}</span> : null}
    </div>
    {children}
  </section>
);
const Cards = ({ rows, date, fmt }) => (
  <div className="ohc-cards">
    {rows.children.map((child) => (
      <div key={child.id || `${child.mother}${child.name}`} style={{ ...kitCard, marginBottom: 0 }}>
        <ChildRow child={child} date={date} fmt={fmt} />
        {child.mother ? <div style={{ ...soft, marginTop: "0.2rem", paddingLeft: "0.6rem" }}>Mother: <span data-no-translate>{child.mother}</span></div> : null}
      </div>
    ))}
    {rows.coming.map((row) => (
      <div key={row.id || row.mother} style={{ ...kitCard, marginBottom: 0 }}>
        <div style={{ color: "#f9a8d4", fontSize: "0.95rem", fontWeight: 700 }}>A child on the way{row.due ? <>, due <span data-no-translate>{day(row.due)}</span></> : null}</div>
        <div style={{ ...soft, marginTop: "0.2rem" }}>Mother: <span data-no-translate>{row.mother}</span></div>
      </div>
    ))}
  </div>
);

export const Bastards = ({ date = "", fmt }) => {
  const household = useRuntimeState("world", selectHousehold);
  const { bastards } = React.useMemo(() => childrenByLedger(household, { date }), [household, date]);
  return (
    <Part title="Bastards" name="bastards" count={bastards.children.length}>
      {bastards.children.length || bastards.coming.length ? <Cards rows={bastards} date={date} fmt={fmt} />
        : <div style={soft}>None yet. A child of yours that nobody has claimed is counted here.</div>}
    </Part>
  );
};

export const Legitimate = ({ date = "", fmt }) => {
  const household = useRuntimeState("world", selectHousehold);
  const { legitimate } = React.useMemo(() => childrenByLedger(household, { date }), [household, date]);
  const hopes = React.useMemo(() => legacyWith({ household }, { date }), [household, date]);
  return (
    <Part title="Legitimate children" name="legitimate" count={legitimate.children.length}>
      {legitimate.children.length || legitimate.coming.length ? <Cards rows={legitimate} date={date} fmt={fmt} />
        : <div style={soft}>None yet. A child with a wife or girlfriend of yours, or one you say is yours, is counted here.</div>}
      {hopes.length ? (
        <div style={{ marginTop: "0.8rem" }}>
          <div style={{ ...soft, ...faint, marginBottom: "0.2rem" }}>Who he wants a legacy with</div>
          {hopes.map((one) => (
            <div key={one.name} style={{ ...soft, display: "flex", gap: "0.6rem" }}>
              <span data-no-translate style={{ color: INK, flex: 1 }}>{one.name}</span>
              <span>{one.children ? (one.children === 1 ? "1 child" : <><span data-no-translate>{one.children}</span> children</>) : one.coming ? "On the way" : "Not yet"}</span>
            </div>
          ))}
        </div>
      ) : null}
    </Part>
  );
};

// On the Shadow Ledger, under the Architect's families: the ones other men raise outside them.
export const RaisedByOthers = ({ date = "", fmt }) => {
  const household = useRuntimeState("world", selectHousehold);
  const { children, coming } = React.useMemo(() => childrenByLedger(household, { date }), [household, date]).shadow.elsewhere;
  if (!children.length && !coming.length) return null;
  return <div style={{ marginTop: "1.2rem" }}><Part title="Raised by other men" name="shadow" count={children.length}><Cards rows={{ children, coming }} date={date} fmt={fmt} /></Part></div>;
};
