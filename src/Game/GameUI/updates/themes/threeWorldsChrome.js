/*! Open Historia — Three worlds of their own: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each of the three pages (ThreeWorlds.jsx) wears its own world's few colours, and so do the arrows, the markers and the button under it.

export const WORLD_FACE = "Figtree, system-ui, sans-serif";
/** By a banner's `scene`: `ground` the page, `card` what lies on it, `line` its edges, `ink`, `soft` the words, `bright` what is pressed, `on` the words on that. */
export const WORLDS = Object.freeze({
  coral: Object.freeze({ ground: "#efe6d6", card: "#f8f2e6", line: "#cdb79c", ink: "#3a1a14", soft: "#6b4a3e", bright: "#a8382a", on: "#fff6ea", radius: "18px" }),
  light: Object.freeze({ ground: "#111a15", card: "#18251d", line: "#3d5240", ink: "#edf5dd", soft: "#b5c4a8", bright: "#d6f59a", on: "#142013", radius: "999px" }),
  works: Object.freeze({ ground: "#231f1a", card: "#2e2922", line: "#6b5442", ink: "#f1e6d2", soft: "#c4b59c", bright: "#e08a3c", on: "#1d140c", radius: "3px" }),
});

export const worldsChrome = (banner) => {
  const own = WORLDS[banner?.scene] || WORLDS.coral;
  return {
    button: { background: own.bright, border: `1px solid ${own.bright}`, borderRadius: own.radius, color: own.on, fontFamily: WORLD_FACE, fontWeight: 700 },
    arrow: { background: own.card, border: `1px solid ${own.line}`, borderRadius: own.radius, color: own.ink },
    dot: { on: own.bright, off: own.line, radius: own.radius },
    skip: { color: "#f1e6d2", fontFamily: WORLD_FACE },
  };
};
