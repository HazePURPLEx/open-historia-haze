/*! Open Historia — the One Look update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the screens themselves are (GameUI/window/window.css): near black, bone ink, and gold for what can be pressed. Flat colours only.

export const LOOK_GROUND = "#0f1318";
export const LOOK_CARD = "#171c22";
export const LOOK_INK = "#f4f1ea";
export const LOOK_SOFT = "#bfc5cb";
export const LOOK_GOLD = "#d6a54b";
export const LOOK_LINK = "#f0cd8b";
export const LOOK_LINE = "rgba(244, 241, 234, 0.14)";
export const LOOK_FACE = "Figtree, Inter, system-ui, sans-serif";

export const ONE_LOOK_CHROME = Object.freeze({
  button: { background: LOOK_GOLD, border: `1px solid ${LOOK_GOLD}`, borderRadius: "999px", color: "#1a1206", fontFamily: LOOK_FACE, fontWeight: 700 },
  arrow: { background: "rgba(214, 165, 75, 0.12)", border: `1px solid ${LOOK_GOLD}`, borderRadius: "999px", color: LOOK_LINK },
  dot: { on: LOOK_GOLD, off: "rgba(244, 241, 234, 0.25)", radius: "999px" },
  skip: { color: LOOK_SOFT, fontFamily: LOOK_FACE },
});
