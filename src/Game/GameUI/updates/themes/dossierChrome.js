/*! Open Historia — the character screen update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the character screen banner is dressed (Dossier.jsx): a case file on a dark desk, warm brass and ivory, square
// tabs like a folder's. Flat colours only: nothing is a gradient, nothing purple.

export const DOSSIER_DESK = "#0f1318";
export const DOSSIER_FILE = "#1a1f27";
export const DOSSIER_BRASS = "#d6a54b";
export const DOSSIER_IVORY = "#f4f1ea";
export const DOSSIER_SOFT = "rgba(244,241,234,0.66)";
export const DOSSIER_SERIF = "Georgia, \"Times New Roman\", serif";

export const DOSSIER_CHROME = Object.freeze({
  button: {
    background: DOSSIER_BRASS,
    border: `1px solid ${DOSSIER_BRASS}`,
    borderRadius: "4px",
    color: "#17120a",
    fontWeight: 800,
    letterSpacing: "0.03em",
  },
  arrow: {
    background: "rgba(214,165,75,0.1)",
    border: `1px solid ${DOSSIER_BRASS}`,
    borderRadius: "4px",
    color: DOSSIER_BRASS,
  },
  dot: { on: DOSSIER_BRASS, off: "rgba(214,165,75,0.3)", radius: "2px" },
  skip: { color: DOSSIER_SOFT },
});
