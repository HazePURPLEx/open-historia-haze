/*! Open Historia — what of his the map shows, and what he has hidden © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "need some additons like being able to see your businesses and other stuff too" (HazePURPLEx, 2027-01-02). Each kind can be hidden by itself (Alive.jsx, "On the map"); all of them are shown until he hides one. Pure.
export const KINDS = Object.freeze([
  { key: "people", name: "People", of: ["circle", "friend", "agent", "people"] },
  { key: "business", name: "Businesses", of: ["business"] },
  { key: "homes", name: "Homes", of: ["home"] },
  { key: "plots", name: "Plots", of: ["plot"] },
  { key: "sites", name: "Buildings and launch sites", of: ["structure", "launch", "port"] },
  { key: "work", name: "Work and study", of: ["job", "study"] },
  { key: "vehicles", name: "Cars, boats and planes", of: ["vehicle"] },
  { key: "robots", name: "Robots", of: ["robot"] },
].map(Object.freeze));
// What isn't his.
export const WORLD_KINDS = Object.freeze([Object.freeze({ key: "happens", name: "What's happening" }), Object.freeze({ key: "moves", name: "Planes, ships and the night" })]);
const ALL = new Set([...KINDS, ...WORLD_KINDS].map(({ key }) => key)), GROUP = new Map(KINDS.flatMap(({ key, of }) => of.map((kind) => [kind, key])));
export const groupOf = (kind) => GROUP.get(kind) || "";
// As it is kept: "robots,vehicles".
export const hiddenFrom = (kept) => new Set(String(kept || "").split(",").filter((key) => ALL.has(key)));
export const withHidden = (kept, key) => { const now = hiddenFrom(kept); if (!now.delete(key) && ALL.has(key)) now.add(key); return [...now].join(","); };
