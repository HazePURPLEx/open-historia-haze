/*! Open Historia — the named places a base can stand at on the Moon or Mars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the AI can't choose where a Moon or Mars base goes" (HazePURPLEx,
// 2026-12-07). A time skip or the structure director building a moon base or a
// mars base names one of these sites as its `at` (gameplay.js placeStructures),
// and the base stands there (its `surface`, runtime/spaceSurface.js); the Game
// Master puts one where he clicks on the Moon or Mars view instead. A site is
// found by its name exactly, as a city is: case and spacing aside, and with the
// body named before it ("Moon: Shackleton Crater") or after it ("Shackleton
// Crater, Moon") or not at all. Never by likeness.
//
// Real places, at their real latitude and longitude (east positive). One nearer
// a pole than the flat map reaches (85°) is drawn at its edge.
//
// Pure. Loads in plain Node.

export const SPACE_SITES = Object.freeze({
  moon: Object.freeze([
    { name: "Shackleton Crater", lng: 0, lat: -89.9 },
    { name: "Malapert Massif", lng: 2.9, lat: -86 },
    { name: "de Gerlache Rim", lng: -68, lat: -88.5 },
    { name: "South Pole-Aitken Basin", lng: -169, lat: -53 },
    { name: "Peary Crater", lng: 33, lat: 88.6 },
    { name: "Tranquility Base", lng: 23.47, lat: 0.67 },
    { name: "Mare Imbrium", lng: -15.6, lat: 32.8 },
    { name: "Mare Serenitatis", lng: 17.5, lat: 28 },
    { name: "Mare Crisium", lng: 59.1, lat: 17 },
    { name: "Oceanus Procellarum", lng: -57.4, lat: 18.4 },
    { name: "Copernicus Crater", lng: -20.1, lat: 9.6 },
    { name: "Tycho Crater", lng: -11.2, lat: -43.3 },
    { name: "Aristarchus Plateau", lng: -49, lat: 24.6 },
    { name: "Marius Hills", lng: -55.9, lat: 13.4 },
  ].map(Object.freeze)),
  mars: Object.freeze([
    { name: "Jezero Crater", lng: 77.58, lat: 18.38 },
    { name: "Gale Crater", lng: 137.8, lat: -5.4 },
    { name: "Olympus Mons", lng: -133.8, lat: 18.65 },
    { name: "Arsia Mons", lng: -120.09, lat: -8.26 },
    { name: "Valles Marineris", lng: -59.2, lat: -14 },
    { name: "Hellas Planitia", lng: 70.5, lat: -42.4 },
    { name: "Utopia Planitia", lng: 118, lat: 49.7 },
    { name: "Arcadia Planitia", lng: -176.5, lat: 47.2 },
    { name: "Elysium Planitia", lng: 154.7, lat: 3 },
    { name: "Meridiani Planum", lng: -2.5, lat: 0.2 },
    { name: "Gusev Crater", lng: 175.4, lat: -14.5 },
    { name: "Acidalia Planitia", lng: -22, lat: 46.7 },
    { name: "Chryse Planitia", lng: -40.2, lat: 28.4 },
    { name: "Korolev Crater", lng: 165, lat: 73 },
  ].map(Object.freeze)),
});

const fold = (value) => String(value ?? "").normalize("NFKC").replace(/[‐-―]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();
const BODY_NAMES = Object.freeze({ moon: "moon", mars: "mars" });

// The site `phrase` names on `body` ("moon" | "mars"): { name, lng, lat }, or null.
export const spaceSiteNamed = (body, phrase) => {
  const sites = SPACE_SITES[body];
  if (!sites) return null;
  let wanted = fold(phrase);
  const bodyName = BODY_NAMES[body];
  for (const [head, tail] of [[`${bodyName}:`, ""], ["the " + bodyName + ":", ""], ["", `, ${bodyName}`], ["", `, the ${bodyName}`], ["", ` (${bodyName})`]]) {
    if (head && wanted.startsWith(head)) wanted = wanted.slice(head.length).trim();
    if (tail && wanted.endsWith(tail)) wanted = wanted.slice(0, -tail.length).trim();
  }
  return sites.find((site) => fold(site.name) === wanted) ?? null;
};

// The sites as a prompt lists them: "Shackleton Crater, Malapert Massif, ...".
export const spaceSiteNames = (body) => (SPACE_SITES[body] ?? []).map((site) => site.name).join(", ");
