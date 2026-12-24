/*! Open Historia — the one window's boxes, buttons and fields © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The look of window.css for the forms and lists that were written with a look of their own, each its own copy of the same six
// (household.jsx, cults.jsx, affairsTab.jsx, circleForm.jsx). Never a gradient, never purple. (`--tap`: how tall a thing to press is,
// window.css: taller on a phone.)
import { formatGameDateReadable } from "../../../runtime/gameDates.js";

// A day as he reads it, "5 May 2016", never "2016-05-05"; anything else as it is.
export const dayOf = (date) => formatGameDateReadable(date, "D MMM YYYY") || String(date ?? "");
export const soft = { color: "#bfc5cb", fontSize: "0.88rem", lineHeight: 1.5 };
export const faint = { color: "rgba(244,241,234,0.6)" };
export const field = {
  background: "rgba(0,0,0,0.3)", border: "1px solid rgba(244,241,234,0.2)", borderRadius: "9px", boxSizing: "border-box", color: "#f4f1ea",
  fontFamily: "inherit", fontSize: "0.95rem", minHeight: "var(--tap, 2.6rem)", padding: "0.45rem 0.7rem", width: "100%",
};
// `active`: the one that is chosen, or the one that does it.
export const pill = (active = false) => ({
  background: active ? "#d6a54b" : "transparent", border: `1px solid ${active ? "#d6a54b" : "rgba(244,241,234,0.3)"}`, borderRadius: "999px", color: active ? "#14181c" : "#f4f1ea",
  cursor: "pointer", fontFamily: "inherit", fontSize: "0.88rem", fontWeight: 700, minHeight: "var(--tap, 2.6rem)", padding: "0.35rem 1.05rem", whiteSpace: "nowrap",
});
const TONES = Object.freeze({ danger: "#f28b82", war: "#f28b82", go: "#86efac" });
export const action = (tone = "plain") => ({
  background: "transparent", border: "none", color: TONES[tone] || "#d6a54b",
  cursor: "pointer", fontFamily: "inherit", fontSize: "0.88rem", fontWeight: 600, minHeight: "var(--tap, 2.6rem)", padding: "0.2rem 0.4rem",
});
export const card = { background: "rgba(244,241,234,0.035)", border: "1px solid rgba(244,241,234,0.12)", borderRadius: "13px", marginBottom: "0.7rem", padding: "0.85rem 1rem" };
// A name that opens their page.
export const nameLink = {
  background: "transparent", border: "none", color: "#f0cd8b", cursor: "pointer", fontFamily: "inherit", fontSize: "0.95rem", fontWeight: 700, padding: 0, textAlign: "left",
  textDecoration: "underline", textDecorationColor: "rgba(240,205,139,0.55)", textDecorationThickness: "1px", textUnderlineOffset: "0.22em",
};
export const tag = (tone) => ({ border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.78rem", fontWeight: 700, padding: "0.1rem 0.6rem", whiteSpace: "nowrap" });
