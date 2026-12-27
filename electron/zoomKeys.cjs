/*! Open Historia — the page's zoom keys © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Pressing ctrl + "-" in the main menu shrinks the text, but ctrl + "+" does
// not increase the size - so now I'm seemingly stuck with tiny text" (a
// player, 2026-10-27). Electron's own menu zooms in on Ctrl+Plus, which on
// most keyboards is Ctrl+Shift+=, so the key everybody presses, Ctrl+=, did
// nothing while Ctrl+- zoomed out. Here every usual key does what it says:
// Ctrl (Cmd on a Mac) with = or + (main row or keypad) zooms in, with - (main
// row or keypad) zooms out, and with 0 puts it back.
//
// The zoom is also what Settings > Interface size sets (main.cjs
// installInterfaceSize), so its four sizes are steps of the keys: there is one
// size, whichever changed it.

const ZOOM_SIZES = [60, 70, 80, 90, 100, 110, 125, 150, 175, 200];
const ZOOM_LEAST = ZOOM_SIZES[0];
const ZOOM_MOST = ZOOM_SIZES[ZOOM_SIZES.length - 1];

// What a key press asks of the zoom: "in", "out", "reset", or "" for nothing.
const zoomKeyOf = (input) => {
  if (!input || input.type !== "keyDown" || input.alt || !(input.control || input.meta)) return "";
  const key = String(input.key ?? "");
  const code = String(input.code ?? "");
  if (key === "=" || key === "+" || code === "Equal" || code === "NumpadAdd") return "in";
  if (key === "-" || key === "_" || code === "Minus" || code === "NumpadSubtract") return "out";
  if (key === "0" || code === "Digit0" || code === "Numpad0") return "reset";
  return "";
};

// The size in percent a press leads to from `size`: the next step up or down,
// from a size between two steps as well (an earlier version had others).
const nextZoomSize = (size, asked) => {
  const now = Number.isFinite(size) && size > 0 ? size : 100;
  if (asked === "reset") return 100;
  if (asked === "in") return ZOOM_SIZES.find((step) => step > now + 0.5) ?? ZOOM_MOST;
  if (asked === "out") return ZOOM_SIZES.findLast((step) => step < now - 0.5) ?? ZOOM_LEAST;
  return now;
};

const zoomSizeOf = (webContents) => Math.round(webContents.getZoomFactor() * 100);

// Handles the zoom keys on a window's page before anything else sees them.
// `onSize`: told the size each press led to.
const attachZoomKeys = (webContents, onSize = () => {}) => {
  webContents.on("before-input-event", (event, input) => {
    const asked = zoomKeyOf(input);
    if (!asked) return;
    event.preventDefault();
    const size = nextZoomSize(zoomSizeOf(webContents), asked);
    webContents.setZoomFactor(size / 100);
    onSize(size);
  });
};

module.exports = { ZOOM_LEAST, ZOOM_MOST, ZOOM_SIZES, attachZoomKeys, nextZoomSize, zoomKeyOf, zoomSizeOf };
