/*! Open Historia — the ventures-that-run-themselves update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (EngineRoom.jsx): an engine room, dark steel, brass gears, copper pipes, and the green of a
// line going up. Flat colours only: nothing is a gradient, nothing purple.

export const ENGINE_STEEL = "#11171b";
export const ENGINE_PLATE = "#1b2429";
export const ENGINE_BRASS = "#d4a72c";
export const ENGINE_COPPER = "#c0763f";
export const ENGINE_GREEN = "#5fd3a1";
export const ENGINE_CHALK = "#e9ece6";
export const ENGINE_SANS = "Inter, system-ui, sans-serif";
export const ENGINE_MONO = "'JetBrains Mono', 'Courier New', monospace";

export const ENGINE_ROOM_CHROME = Object.freeze({
  button: {
    background: ENGINE_BRASS,
    border: `1px solid ${ENGINE_BRASS}`,
    borderRadius: "6px",
    color: ENGINE_STEEL,
    fontFamily: ENGINE_SANS,
    fontWeight: 800,
  },
  arrow: {
    background: "rgba(212,167,44,0.08)",
    border: `1px solid ${ENGINE_BRASS}`,
    color: ENGINE_BRASS,
  },
  dot: { on: ENGINE_GREEN, off: "rgba(95,211,161,0.28)" },
  skip: { color: ENGINE_CHALK, fontFamily: ENGINE_SANS },
});
