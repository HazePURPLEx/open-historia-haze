/*! Open Historia — the map's side for him alone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three buttons at the top of the Political map that only he has (docs/integration/the-map/README.md): Yours, everything of his;
// Faith, where a cult of his is spreading, shown only once he has set one going; History changed, for a player who remembers the
// future. Each is a layer in the shape every other has (regions/, mapLayers), marked `only: "him"`: none is ever told to a skip.
//
// `map`: { provinces: [{ id, country, people }], find(name) a spot on the map, provinceAt(lng, lat) an id }. Pure.
import { futureKnowledgeOf } from "../../foresight.js";
import { faithWord, followersBy } from "./faith.js";
import { hisPlaces, holdOf } from "./hisPlaces.js";
import { historyOfProvince, historyWord } from "./historyChanged.js";

const list = (value) => (Array.isArray(value) ? value : []);
const heads = (rows) => list(rows).reduce((sum, row) => sum + (row.kind === "robot" ? row.count : 0), 0);

// Everything read once for a world and a day: { rows(id), layers, home }.
export const hisSide = (world, map = {}, { date = "" } = {}) => {
  const { by, at } = hisPlaces(world, { date, find: map.find, provinceAt: map.provinceAt });
  const followers = followersBy(world), provinces = new Map(list(map.provinces).map((one) => [one.id, one]));
  const history = new Map();
  const historyAt = (id) => {
    if (!history.has(id)) {
      const place = provinces.get(id);
      history.set(id, place ? historyOfProvince(world, { country: place.country, people: place.people, followers: followers[id] || 0, robots: heads(by.get(id)), lives: id === at }, date) : { value: 0, why: [] });
    }
    return history.get(id);
  };
  const layers = [{ key: "yours", name: "Yours", only: "him", kind: "ramp", most: 100, value: (id) => (by.has(id) ? holdOf(by.get(id)) : null), say: (value) => (value === null ? "Nothing yet" : value < 20 ? "A foothold" : value < 50 ? "Known here" : "A stronghold") }];
  if (Object.keys(followers).length) layers.push({ key: "faith", name: "Faith", only: "him", kind: "ramp", value: (id) => followers[id] ?? null, say: (value) => (value === null ? "Nobody" : value.toLocaleString("en-GB")) });
  if (futureKnowledgeOf(world).known) layers.push({ key: "history", name: "History changed", only: "him", kind: "ramp", most: 100, value: (id) => historyAt(id).value, say: (value) => `${historyWord(value || 0)}, ${value || 0}%` });
  // The last rows of a province's card, and the two of the hidden side.
  const view = (id) => {
    const place = provinces.get(id), n = followers[id] || 0, moved = layers.some((one) => one.key === "history") ? historyAt(id) : null;
    return {
      his: by.get(id) || [],
      ...(n ? { faith: { n, word: faithWord(n, place?.people || 0) } } : {}),
      ...(moved?.value ? { history: { value: moved.value, word: historyWord(moved.value), why: moved.why } } : {}),
    };
  };
  return { layers, view, home: at };
};
