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
// installInterfaceSize), so there is one size, whichever changed it. The keys
// go half a level up or down from whatever it is.

const ZOOM_STEP = 0.5;
const ZOOM_LEAST = -3;
const ZOOM_MOST = 4;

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

// The zoom level a press leads to from `level`, within ZOOM_LEAST..ZOOM_MOST.
const nextZoomLevel = (level, asked) => {
  const now = Number.isFinite(level) ? level : 0;
  if (asked === "reset") return 0;
  const next = asked === "in" ? now + ZOOM_STEP : asked === "out" ? now - ZOOM_STEP : now;
  return Math.max(ZOOM_LEAST, Math.min(ZOOM_MOST, next));
};

// A zoom level in percent, as Settings counts: level 0 is 100%.
const zoomPercent = (level) => 1.2 ** level * 100;
const zoomSizeOf = (webContents) => webContents.getZoomFactor() * 100;

// Handles the zoom keys on a window's page before anything else sees them.
// `onSize`: told the size, in percent, each press led to.
const attachZoomKeys = (webContents, onSize = () => {}) => {
  webContents.on("before-input-event", (event, input) => {
    const asked = zoomKeyOf(input);
    if (!asked) return;
    event.preventDefault();
    const level = nextZoomLevel(webContents.getZoomLevel(), asked);
    webContents.setZoomLevel(level);
    onSize(zoomPercent(level));
  });
};

module.exports = { ZOOM_LEAST, ZOOM_MOST, ZOOM_STEP, attachZoomKeys, nextZoomLevel, zoomKeyOf, zoomPercent, zoomSizeOf };
