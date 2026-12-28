/*! Open Historia — the religions the game counts © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the letter start.js has for each: its name, how it is said in a sentence, its colour on the map and its branches (branches.js). None has any good
// or bad side of its own: whatever a religion does in the game goes by how many follow it. Pure.
export const GROUPS = Object.freeze([
  { key: "C", name: "Christianity", colour: "#4d86c6", branches: ["Protestant", "Catholic", "Orthodox", "Other Christians"] },
  { key: "M", name: "Islam", colour: "#3f9a6a", branches: ["Sunni", "Shia", "Other Muslims"] },
  { key: "N", name: "No religion", said: "no religion", colour: "#a9b0b5" },
  { key: "H", name: "Hinduism", colour: "#d9843b" },
  { key: "B", name: "Buddhism", colour: "#d8b638" },
  { key: "F", name: "Traditional and folk beliefs", said: "traditional and folk beliefs", colour: "#a5633f" },
  { key: "J", name: "Judaism", colour: "#7fc4dd" },
  { key: "S", name: "Sikhism", colour: "#e0a35c" },
  { key: "T", name: "Taoism", colour: "#6f9a93" },
  { key: "X", name: "Shinto", colour: "#cf6a60" },
  { key: "Y", name: "Jainism", colour: "#c9b27c" },
  { key: "A", name: "Bahá'í", colour: "#58b3a3" },
  { key: "D", name: "Druze", colour: "#86a94f" },
  { key: "Z", name: "Zoroastrianism", colour: "#b5533f" },
  { key: "P", name: "Spiritism", colour: "#8fa7bd" },
  { key: "V", name: "Vodou", colour: "#bd7d54" },
  { key: "R", name: "Rastafari", colour: "#6b9a2f" },
  { key: "K", name: "Cao Dai", colour: "#d4b483" },
  { key: "G", name: "Hoa Hao", colour: "#a8863e" },
  { key: "O", name: "Other religions", said: "others", colour: "#59636b" },
].map(Object.freeze));
// (For two of one size: always in the same order.)
export const ORDER = Object.freeze(Object.fromEntries(GROUPS.map(({ key }, at) => [key, at])));
export const NONE = "N", OTHER = "O";
const by = new Map(GROUPS.map((one) => [one.key, one]));
export const groupOf = (key) => by.get(key) || null;
// A colour each for the ones he founds, for the form to offer.
export const COLOURS = Object.freeze(["#ffc04a", "#e0604f", "#4fae7f", "#4f9bea", "#e88fa3", "#d7dde2", "#c98a4b", "#5cc0c0"]);
const fold = (value) => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/g, "").replace(/\s+/g, " ").trim().toLowerCase();
export const sameName = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
// The group a whole name is of, its own or one of its branches'; never a part of one.
export const groupNamed = (name) => GROUPS.find((one) => [one.name, one.said, ...(one.key === NONE ? ["none"] : [])].some((said) => sameName(said, name))) || GROUPS.find((one) => one.branches?.some((branch) => sameName(branch, name))) || null;
