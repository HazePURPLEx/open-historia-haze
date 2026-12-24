/*! Open Historia — the night update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the scene screen itself is dressed (GameUI/night/nightStyles.js): rose and cream on a dark, warm red.

export const NIGHT_GROUND = "#1a0b11";
export const NIGHT_PANEL = "#2a121b";
export const NIGHT_ROSE = "#d42f6b";
export const NIGHT_CREAM = "#f4e1d8";
export const NIGHT_SOFT = "#d9aebb";
export const NIGHT_SERIF = "Georgia, \"Times New Roman\", serif";

export const THE_NIGHT_CHROME = Object.freeze({
  button: { background: NIGHT_CREAM, border: `1px solid ${NIGHT_CREAM}`, borderRadius: "16px", color: "#3a1220", fontWeight: 700 },
  arrow: { background: "#401c2a", border: "1px solid #5c2a3c", borderRadius: "12px", color: NIGHT_CREAM },
  dot: { on: NIGHT_ROSE, off: "rgba(217,174,187,0.32)", radius: "99px" },
  skip: { color: NIGHT_SOFT, fontFamily: NIGHT_SERIF, fontStyle: "italic" },
});
