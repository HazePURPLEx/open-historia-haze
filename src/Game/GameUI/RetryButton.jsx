/*! Open Historia — the button that asks again where an answer never came © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One look for it: under the Advisor's error (advisor.jsx) and under a text of his nobody got to answer (phoneMessages.jsx).
import React from "react";

export const RetryIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <path d="M21 3v6h-6" />
  </svg>
);
export const RetryButton = ({ onRetry, retrying = false, disabled = false, font = undefined }) => (
  <button type="button" onClick={onRetry} disabled={retrying || disabled}
    style={{ alignItems: "center", background: "rgba(239,68,68,0.14)", border: "1px solid rgba(239,68,68,0.4)", borderRadius: "6px", color: "rgba(254,202,202,0.95)", cursor: retrying || disabled ? "default" : "pointer", display: "flex", fontFamily: font, fontSize: "0.78rem", fontWeight: 700, gap: "0.3rem", opacity: retrying || disabled ? 0.6 : 1, padding: "0.2rem 0.55rem" }}>
    <RetryIcon /> {retrying ? "Retrying…" : "Retry"}
  </button>
);
