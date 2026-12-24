/*! Open Historia — what the Inner Circle's parts share © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The looks and words that People's pages, forms and lists share (people/, circleForm.jsx, household.jsx), and the two records of
// the household it reads with a card: her profile, and her girlfriend or Bride record. Never purple, never a gradient.

// (The one window's own colours, window/window.css: warm white on near black, and gold for what is chosen.)
export const soft = { color: "#bfc5cb", fontSize: "0.86rem", lineHeight: 1.5 };
export const field = { background: "rgba(0,0,0,0.3)", border: "1px solid rgba(244,241,234,0.2)", borderRadius: "9px", boxSizing: "border-box", color: "#f4f1ea", fontFamily: "inherit", fontSize: "0.92rem", minHeight: "2.6rem", padding: "0.5rem 0.7rem", width: "100%" };
export const pill = (active = false) => ({ background: active ? "#d6a54b" : "transparent", border: `1px solid ${active ? "#d6a54b" : "rgba(244,241,234,0.3)"}`, borderRadius: "999px", color: active ? "#14181c" : "#f4f1ea", cursor: "pointer", fontFamily: "inherit", fontSize: "0.88rem", fontWeight: 700, minHeight: "2.5rem", padding: "0.4rem 1rem", whiteSpace: "nowrap" });
export const action = (tone = "plain") => ({ background: "transparent", border: "none", color: tone === "danger" ? "#f28b82" : "#d6a54b", cursor: "pointer", fontFamily: "inherit", fontSize: "0.86rem", fontWeight: 600, minHeight: "2.4rem", padding: "0.2rem 0.4rem" });
export const card = { background: "rgba(244,241,234,0.035)", border: "1px solid rgba(244,241,234,0.12)", borderRadius: "13px", marginBottom: "0.6rem", padding: "0.8rem 1rem" };
// A name that opens their page.
export const nameLink = { background: "transparent", border: "none", color: "#f0cd8b", cursor: "pointer", fontFamily: "inherit", fontSize: "0.98rem", fontWeight: 700, padding: 0, textAlign: "left", textDecoration: "underline", textDecorationColor: "rgba(240,205,139,0.45)", textUnderlineOffset: "3px" };
export const badge = (tone, extra = {}) => ({ background: "rgba(255,255,255,0.05)", border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.64rem", fontWeight: 700, padding: "0.08rem 0.5rem", whiteSpace: "nowrap", ...extra });

// A status's word and colour: the well, the hurt, the gone.
export const STATUS_TONE = { active: "#86efac", wounded: "#fcd34d", missing: "#fdba74", captured: "#fdba74", exposed: "#f9a8d4", retired: "rgba(255,255,255,0.55)", dead: "#fca5a5" };
export const STATUS_LABEL = { active: "Active", wounded: "Wounded", missing: "Missing", captured: "Captured", exposed: "Exposed", retired: "Retired", dead: "Dead" };
// How someone gets on with you.
export const STANDING_LABEL = { hostile: "Hostile", cold: "Cold", neutral: "Neutral", warm: "Warm", close: "Close" };
export const STANDING_TONE = { hostile: "#fca5a5", cold: "#93c5fd", neutral: "rgba(255,255,255,0.6)", warm: "#fcd34d", close: "#86efac" };
// What someone is to you (runtime/circle.js STAGES).
export const STAGE_LABEL = { met: "Met", known: "Known", talking: "Talking", dating: "Dating", girlfriend: "Girlfriend", wife: "Wife", ex: "Ex", friend: "Friend", family: "Family" };
export const STAGE_TONE = { met: "rgba(255,255,255,0.6)", known: "#67e8f9", talking: "#fcd34d", dating: "#f9a8d4", girlfriend: "#fb7185", wife: "#fbbf24", ex: "#94a3b8", friend: "#86efac", family: "#93c5fd" };
// The badge for each number out of 10 ("I want a icon like this", HazePURPLEx, 2026-12-16): warmer as it climbs, 10 gold.
export { LOOKS_LABEL } from "../../runtime/character.js";
const LOOKS_TONE = { 6: "#f9a8d4", 7: "#fb7185", 8: "#f472b6", 9: "#fda4af" };
export const looksBadge = (rating) => (rating === 10 ? badge("#fbbf24", { background: "#fbbf24", color: "#1a1405" }) : badge(LOOKS_TONE[rating] || "rgba(255,255,255,0.55)"));

const named = (rows, name) => (Array.isArray(rows) ? rows : []).find((row) => String(row?.name || "").trim().toLowerCase() === String(name || "").trim().toLowerCase()) || null;
export const profileOf = (household, name) => named(household?.profiles, name);
// Her girlfriend or Bride record: since when, and a secret's own boxes.
export const recordOf = (household, name) => named(household?.girlfriends, name) || named(household?.brides, name);
