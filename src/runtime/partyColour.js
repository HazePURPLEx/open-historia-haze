/*! Open Historia — a party's colour where it can be seen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The National Front's navy could not be told from the dark cards it was drawn on, on his phone (2026-12-23), and nor could two parties in
// five of those the records hold. So a colour too dark for the card is mixed with white until it stands out from it by three to one, the
// least a bar or a mark needs (WCAG 2.2, 1.4.11). One that stands out already is as the record has it. Pure.
const CARD = "#171b20", LEAST = 3, STEP = 0.02;
const HEX = /^#[0-9a-f]{6}$/i;
const parts = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
const light = (rgb) => { const [r, g, b] = rgb.map((part) => part / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const NEEDS = (light(parts(CARD)) + 0.05) * LEAST - 0.05;
const known = new Map();
const lit = (hex) => {
  const from = parts(hex);
  for (let share = 0; share < 1; share += STEP) { const rgb = from.map((part) => Math.round(part + (255 - part) * share)); if (light(rgb) >= NEEDS) return share ? `#${rgb.map((part) => part.toString(16).padStart(2, "0")).join("")}` : hex; }
  return "#ffffff";
};
export const seenColour = (colour) => { if (!HEX.test(colour || "")) return colour || ""; if (!known.has(colour)) known.set(colour, lit(colour)); return known.get(colour); };
