/*! Open Historia — what the Inner Circle's parts share © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The looks and words of the Inner Circle's list, pages and form (circle.jsx, circleForm.jsx), and the two records of
// the household it reads with a card: her profile, and her girlfriend or Bride record. Never purple, never a gradient.

export const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
export const field = {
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
export const pill = (active = false) => ({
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
export const action = (tone = "plain") => ({
  background: "transparent",
  border: "none",
  color: tone === "danger" ? "#fca5a5" : "rgba(255,255,255,0.7)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.15rem 0.35rem",
});
export const badge = (tone, extra = {}) => ({ background: "rgba(255,255,255,0.05)", border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.64rem", fontWeight: 700, padding: "0.08rem 0.5rem", whiteSpace: "nowrap", ...extra });

// A status's word and colour: the well, the hurt, the gone.
export const STATUS_TONE = { active: "#86efac", wounded: "#fcd34d", missing: "#fdba74", captured: "#fdba74", exposed: "#f9a8d4", retired: "rgba(255,255,255,0.55)", dead: "#fca5a5" };
export const STATUS_LABEL = { active: "Active", wounded: "Wounded", missing: "Missing", captured: "Captured", exposed: "Exposed", retired: "Retired", dead: "Dead" };
// How someone gets on with you.
export const STANDING_LABEL = { hostile: "Hostile", cold: "Cold", neutral: "Neutral", warm: "Warm", close: "Close" };
export const STANDING_TONE = { hostile: "#fca5a5", cold: "#93c5fd", neutral: "rgba(255,255,255,0.6)", warm: "#fcd34d", close: "#86efac" };
// What someone is to you (runtime/circle.js STAGES).
export const STAGE_LABEL = { met: "Met", talking: "Talking", dating: "Dating", girlfriend: "Girlfriend", wife: "Wife", ex: "Ex", friend: "Friend", family: "Family" };
export const STAGE_TONE = { met: "rgba(255,255,255,0.6)", talking: "#fcd34d", dating: "#f9a8d4", girlfriend: "#fb7185", wife: "#fbbf24", ex: "#94a3b8", friend: "#86efac", family: "#93c5fd" };
// The badge for each number out of 10 ("I want a icon like this", HazePURPLEx, 2026-12-16): warmer as it climbs, 10 gold.
export const LOOKS_LABEL = { 1: "Average", 2: "Average", 3: "Average", 4: "Average", 5: "Average", 6: "Cute", 7: "Hot", 8: "Gorgeous", 9: "Breathtaking", 10: "One of a kind" };
const LOOKS_TONE = { 6: "#f9a8d4", 7: "#fb7185", 8: "#f472b6", 9: "#fda4af" };
export const looksBadge = (rating) => (rating === 10 ? badge("#fbbf24", { background: "#fbbf24", color: "#1a1405" }) : badge(LOOKS_TONE[rating] || "rgba(255,255,255,0.55)"));

const named = (rows, name) => (Array.isArray(rows) ? rows : []).find((row) => String(row?.name || "").trim().toLowerCase() === String(name || "").trim().toLowerCase()) || null;
export const profileOf = (household, name) => named(household?.profiles, name);
// Her girlfriend or Bride record: since when, and a secret's own boxes.
export const recordOf = (household, name) => named(household?.girlfriends, name) || named(household?.brides, name);
