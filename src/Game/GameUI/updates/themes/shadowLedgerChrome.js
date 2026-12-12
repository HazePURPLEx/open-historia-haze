/*! Open Historia — the Shadow Ledger update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the Shadow Ledger banners are dressed (ShadowLedger.jsx): a ledger kept in the dark, its ink teal, the man he
// becomes in amber, a narrow serif hand. Flat colours only: nothing is a gradient, nothing purple.

export const LEDGER_NIGHT = "#0b1012";
export const LEDGER_PAPER = "#121a1c";
export const LEDGER_TEAL = "#2dd4bf";
export const LEDGER_AMBER = "#f59e0b";
export const LEDGER_IVORY = "#ecf5f3";
export const LEDGER_SOFT = "rgba(236,245,243,0.66)";
export const LEDGER_SERIF = "Georgia, \"Times New Roman\", serif";

export const SHADOW_LEDGER_CHROME = Object.freeze({
  button: {
    background: LEDGER_TEAL,
    border: `1px solid ${LEDGER_TEAL}`,
    borderRadius: "3px",
    color: "#061513",
    fontFamily: LEDGER_SERIF,
    fontWeight: 700,
    letterSpacing: "0.04em",
  },
  arrow: {
    background: "rgba(45,212,191,0.08)",
    border: `1px solid ${LEDGER_TEAL}`,
    borderRadius: "3px",
    color: LEDGER_TEAL,
  },
  dot: { on: LEDGER_TEAL, off: "rgba(45,212,191,0.28)", radius: "1px" },
  skip: { color: LEDGER_SOFT, fontFamily: LEDGER_SERIF, fontStyle: "italic" },
});
