/*! Open Historia — the map's side for him alone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three buttons at the top of the Political map that only he has (docs/integration/the-map/README.md): Yours, everything of his;
// Faith, where a cult of his is spreading, shown only once he has set one going; History changed, for a player who remembers the
// future. Each is a layer in the shape every other has (regions/, mapLayers), marked `only: "him"`: none is ever told to a skip.
//
// `map`: { provinces: [{ id, country, people }], find(name) a spot on the map, provinceAt(lng, lat) an id }. Pure.
import { futureKnowledgeOf } from "../../foresight.js";
import { movementsOf } from "../../movements.js";
import { faithWord, followersBy } from "./faith.js";
import { hisPlaces, holdOf, stepOf } from "./hisPlaces.js";
import { historyOfProvince, historyWord } from "./historyChanged.js";
import { openDoors } from "../../theWeb.js";
import { doorsIn } from "../../webShape.js";

const MOVEMENTS = 2; // buttons on the map
const list = (value) => (Array.isArray(value) ? value : []);
const heads = (rows) => list(rows).reduce((sum, row) => sum + (row.kind === "robot" ? row.count : 0), 0);

// Everything read once for a world and a day: { view(id), layers, home, robots }, `robots` where each is (robots.js).
export const hisSide = (world, map = {}, { date = "" } = {}) => {
  const { by, at, robots } = hisPlaces(world, { date, find: map.find, provinceAt: map.provinceAt });
  const followers = followersBy(world), provinces = new Map(list(map.provinces).map((one) => [one.id, one]));
  const history = new Map();
  const historyAt = (id) => {
    if (!history.has(id)) {
      const place = provinces.get(id);
      history.set(id, place ? historyOfProvince(world, { country: place.country, people: place.people, followers: followers[id] || 0, robots: heads(by.get(id)), lives: id === at }, date) : { value: 0, why: [] });
    }
    return history.get(id);
  };
  const layers = [{ key: "yours", name: "Yours", only: "him", kind: "ramp", most: 100, value: (id) => (by.has(id) ? holdOf(by.get(id)) : null), say: (value) => (value === null ? "Nothing yet" : ["Nothing yet", "A foothold", "Known here", "A stronghold"][stepOf(value)]) }];
  if (Object.keys(followers).length) layers.push({ key: "faith", name: "Faith", only: "him", kind: "ramp", value: (id) => followers[id] ?? null, say: (value) => (value === null ? "Nobody" : value.toLocaleString("en-GB")) });
  // The Architect's web: how many doors there are open to him, once a woman of his opens one.
  if (openDoors(world).length) layers.push({ key: "web", name: "Your web", only: "him", kind: "ramp", most: 10, value: (id) => doorsIn(world, id) || null, say: (value) => (value === null ? "No door open to you" : value === 1 ? "One door open to you" : `${value} doors open to you`), short: (value) => String(value) });
  // A movement of his: how many of a place's people are behind it.
  for (const one of movementsOf(world).filter((each) => Object.keys(each.backers?.by || {}).length).slice(0, MOVEMENTS)) {
    const share = (id) => { const n = one.backers.by[id], people = provinces.get(id)?.people || 0; return n && people ? Math.min(100, (100 * n) / people) : null; };
    layers.push({ key: `movement:${one.id || one.name}`, name: one.name, only: "him", kind: "ramp", value: share, say: (value) => (value === null ? "Nobody" : `${value < 1 ? value.toFixed(2) : value.toFixed(1)}% behind it`), short: (value) => `${value < 1 ? value.toFixed(2) : value.toFixed(1)}%` });
  }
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
  return { layers, view, home: at, robots, by };
};
