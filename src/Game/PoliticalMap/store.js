/*! Open Historia — whether the flat Political map is there, and what it is showing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Political, Atlas, the Net and the Globe are this map, the Atlas with the ground under it (ground.js), the Net drawn its own way (netLayer.js) and the Globe on a ball (onBall.js), in a game played as one person on the map its shapes were made for; any other keeps the map it
// had (docs/integration/the-map: "Another scenario with a map of its own keeps the old map, until somebody makes its provinces").
// What else of the game asks for a place on the map comes here first (flyFlat), and to the world map where this one is not on show.
import { useEffect, useSyncExternalStore } from "react";
import { getMapSettingValue, MAP_SETTING_KEYS, setMapSettingValue, useMapSettingValue } from "../../runtime/mapSettings.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { inSharedGame, sharedGameRole, subscribeSharedGameRole } from "../../multiplayer/client/sharedGameBridge.js";
import { isFictionalWorld } from "../../runtime/scenarioCanon.js";
import { madeWhole, readShapes } from "./geometry.js";
import { shutSpace } from "../Space/openSpace.js";

const SHAPES_URL = `${import.meta.env?.BASE_URL || "/"}maps/fate-provinces.json`;
const MADE_FOR = "fault-lines-2014-v1";
// Of a game's own areas, how many must have a shape here: a map somebody has drawn again is not this one.
const ENOUGH = 0.97;

let shapes = null, asked = null, failed = false, flight = null;
const watchers = new Set();
const tell = () => { for (const watcher of [...watchers]) watcher(); };
const watch = (watcher) => { watchers.add(watcher); return () => watchers.delete(watcher); };
const readNow = () => (failed ? "failed" : shapes);
const AGAIN_MS = 1500;
const fetched = () => fetch(SHAPES_URL).then((answer) => { if (!answer.ok) throw new Error(`The map's shapes: ${answer.status}`); return answer.json(); });
// Once a page: 900 KB, from the game's own files. One that can't be read is asked for a second time by itself; after that the game says so (GameUI/main/OldGame.jsx), and never shows the old map in its place.
export const loadShapes = () => (asked ??= fetched().catch(() => new Promise((done) => { setTimeout(done, AGAIN_MS); }).then(fetched))
  .then((file) => { shapes = readShapes(madeWhole(file)); tell(); })
  .catch((error) => { console.warn("[political map]", error); failed = true; asked = null; tell(); }));

export const loadShapesAgain = () => { failed = false; tell(); return loadShapes(); };

export const fitsShapes = (owners, areas) => { const ids = Object.keys(owners || {}); return ids.length > 0 && ids.filter((id) => areas.has(id)).length >= ids.length * ENOUGH; };
// (A save that has lost the name of its map is judged by its areas alone, below.)
const selectOwn = (world) => (world && (world.builtInMap || MADE_FOR) === MADE_FOR && !world?.background && !isFictionalWorld(world) ? world.regionOwnershipOverrides || null : null);
const selectCountry = (game) => String(game?.country ?? "");

// { can: this game has the flat map; shown: it is what he is looking at; ground: with the Atlas under it; net: as the Net; globe: on a ball (onBall.js); failed: its file could not be read; shapes }.
export const useFlatMap = () => {
  const owners = useRuntimeState("world", selectOwn), country = useRuntimeState("game", selectCountry) || "";
  const person = useRuntimeState("world", (world) => Boolean(world && country && playerIsPerson(world, country)), country);
  const role = useSyncExternalStore(subscribeSharedGameRole, sharedGameRole, sharedGameRole);
  const now = useSyncExternalStore(watch, readNow, readNow);
  const mode = useMapSettingValue(MAP_SETTING_KEYS.mapMode, "political");
  const may = Boolean(owners && person && !role && !inSharedGame());
  useEffect(() => { if (may && !shapes && !failed) loadShapes(); }, [may]);
  const broken = may && now === "failed", can = may && (broken || !now || fitsShapes(owners, now.areas));
  const ground = can && mode === "world", net = can && mode === "net", globe = can && mode === "globe";
  return { can, failed: broken, shown: can && ["political", "world", "net", "globe"].includes(mode), ground, net, globe, shapes: now === "failed" ? null : now, person };
};

// "when you first load in, it shows the old stupid diplomatic map" (HazePURPLEx, 2026-12-23; BUGS.md B-61): a game opened from the menu, the
// same one again as well, opens on Political, whatever he looked at before. The Atlas, the Net and the Globe are for as long as he looks at them.
export const openOnFlat = () => { if (["world", "net", "globe"].includes(getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"))) setMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"); };
// Whether it is the Net he has on it, and the way from there to Political, for what only that shows: a place's card, the days gone by.
export const onNet = () => getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") === "net";
export const offNet = () => { if (onNet()) setMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"); };

// To the Net, from what is told of it (GameUI/whatChanged.jsx).
// `country`: the one to open there.
export const goToNet = (country = "") => { shutSpace(); setMapSettingValue(MAP_SETTING_KEYS.mapMode, "net"); if (country) { sought = { net: country }; for (const asker of [...askers]) asker(); } };

// Between this map and space (Space/SpaceMap.jsx): `flatSpot` is what is in the middle of it, { lng, lat }, and `landOnFlat` brings him down over a place, as
// near as he was to the globe (`radius`, in the window's pixels). Both do nothing where this map isn't the one behind it.
let ends = null;
export const flatSpot = () => ends?.spot() || null;
export const landOnFlat = (at) => Boolean(ends?.land(at));
export const onFlatEnds = (its) => { ends = its; return () => { if (ends === its) ends = null; }; };

// Somebody asks for a place, { lng, lat, zoom }, { bounds: [[west, south], [east, north]] } or { province: "<its id>" }, which opens it. True where this map took him there.
export const flyFlat = (to) => Boolean(flight?.(to));
// Something kept is asked for by its own name: a province by its id, a country, or a spot on the globe. The map may not be on show yet: it is taken
// up as soon as it is. (On the Earth, with the ground as he has it; from the Net, on Political.)
let sought = null, flatHas = null;
const askers = new Set();
export const showOnFlat = (what) => { shutSpace(); offNet(); sought = what; for (const asker of [...askers]) asker(); };
export const takeShown = () => { const what = sought; sought = null; return what; };
export const onShowOnFlat = (asker) => { askers.add(asker); return () => askers.delete(asker); };
try { globalThis.window?.addEventListener?.("oh:active-game-changed", () => { sought = null; }); } catch { /* no window: tests */ }
// Where he is on whichever map he looks at, for coming back to it (GameUI/window/trail.js): what he has open on it, { province } or { country },
// nothing where that is nothing.
export const setFlatHas = (has) => { flatHas = has; return () => { if (flatHas === has) flatHas = null; }; };
export const onTheMap = () => flatHas?.() || {};
// (`zoom`: as near as that, and with `spot`, in a city one can look down into, the card of the place that stands there opens.)
export const showOnMap = ({ province = "", country = "", lng, lat, zoom, spot }) => showOnFlat({ province, country, lng, lat, ...(zoom ? { zoom, spot } : {}) });
// Strikes are flown over whichever map he is looking at (Map/StrikeLayers.jsx): here, [{ plan, after }] of them, or null for the other.
// `point([lng, lat])`: where that is on the window, { x, y }; undefined where he is looking at the other map.
let sky = null;
export const strikeFlat = (strikes, endsOf) => sky?.play(strikes, endsOf) ?? null;
export const flatPoint = (lngLat) => sky?.point(lngLat);
export const onStrikeFlat = (its) => { sky = its; return () => { if (sky === its) sky = null; }; };
export const onFlyFlat = (fly) => { flight = fly; return () => { if (flight === fly) flight = null; }; };
