/*! Open Historia — whether the flat Political map is there, and what it is showing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Political, Atlas and the Net are this map, the Atlas with the ground under it (ground.js) and the Net drawn its own way (netLayer.js), in a game played as one person on the map its shapes were made for; any other keeps the map it
// had (docs/integration/the-map: "Another scenario with a map of its own keeps the old map, until somebody makes its provinces").
// What else of the game asks for a place on the map comes here first (flyFlat), and to the world map where this one is not on show.
import { useEffect, useSyncExternalStore } from "react";
import { getMapSettingValue, MAP_SETTING_KEYS, setMapSettingValue, useMapSettingValue } from "../../runtime/mapSettings.js";
import { getMapBody, setMapBody, useMapBody } from "../../runtime/mapBody.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { inSharedGame, sharedGameRole, subscribeSharedGameRole } from "../../multiplayer/client/sharedGameBridge.js";
import { isFictionalWorld } from "../../runtime/scenarioCanon.js";
import { readShapes } from "./geometry.js";
import { galaxyOpen } from "../../runtime/space/age/galaxy.js";
import { spaceTrial } from "../Space/trial.js";

const SHAPES_URL = `${import.meta.env?.BASE_URL || "/"}maps/fate-provinces.json`;
const MADE_FOR = "fault-lines-2014-v1";
// Of a game's own areas, how many must have a shape here: a map somebody has drawn again is not this one.
const ENOUGH = 0.97;

let shapes = null, asked = null, failed = false, flight = null;
const watchers = new Set();
const tell = () => { for (const watcher of [...watchers]) watcher(); };
const watch = (watcher) => { watchers.add(watcher); return () => watchers.delete(watcher); };
const readNow = () => (failed ? "failed" : shapes);
// Once a page: 900 KB, from the game's own files.
export const loadShapes = () => (asked ??= fetch(SHAPES_URL).then((answer) => { if (!answer.ok) throw new Error(`The map's shapes: ${answer.status}`); return answer.json(); })
  .then((file) => { shapes = readShapes(file); tell(); })
  .catch((error) => { console.warn("[political map]", error); failed = true; asked = null; tell(); }));

export const fitsShapes = (owners, areas) => { const ids = Object.keys(owners || {}); return ids.length > 0 && ids.filter((id) => areas.has(id)).length >= ids.length * ENOUGH; };
const selectOwn = (world) => (world?.builtInMap === MADE_FOR && !world?.background && !isFictionalWorld(world) ? world.regionOwnershipOverrides || null : null);
const galaxyOf = (world) => galaxyOpen(world);
const selectCountry = (game) => String(game?.country ?? "");

// { can: this game has the flat map; shown: it is what he is looking at; ground: with the Atlas under it; net: as the Net; galaxy: the galaxy in its place (Space/galaxy/); shapes }.
export const useFlatMap = () => {
  const owners = useRuntimeState("world", selectOwn), country = useRuntimeState("game", selectCountry) || "";
  const person = useRuntimeState("world", (world) => Boolean(world && country && playerIsPerson(world, country)), country);
  const role = useSyncExternalStore(subscribeSharedGameRole, sharedGameRole, sharedGameRole);
  const now = useSyncExternalStore(watch, readNow, readNow);
  const mode = useMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"), body = useMapBody();
  const has = useRuntimeState("world", galaxyOf) === true || spaceTrial("galaxy");
  const may = Boolean(owners && person && !role && !inSharedGame());
  useEffect(() => { if (may && !shapes && !failed) loadShapes(); }, [may]);
  const can = may && now !== "failed" && (!now || fitsShapes(owners, now.areas));
  const ground = can && mode === "world" && body === "earth", net = can && mode === "net" && body === "earth", galaxy = can && has && mode === "galaxy" && body === "earth";
  // (Left on a galaxy he has none of, as after an Undo, he is on Political.)
  return { can, shown: can && body === "earth" && ["political", "world", "net", "galaxy"].includes(mode), ground, net, galaxy, galaxyOpen: can && has, shapes: now === "failed" ? null : now };
};

// "when you first load in, it shows the old stupid diplomatic map" (HazePURPLEx, 2026-12-23; BUGS.md B-61): a game opened from the menu, the
// same one again as well, opens on Political, whatever he looked at before. The Atlas, the Net, the galaxy, the Moon and Mars are for as long as he looks at them.
// "A switch then says which map the game opens on: the Earth or the galaxy" (docs/integration/space-age/plan.md, 5): `opens` is that, "" or "galaxy".
export const openOnFlat = (opens = "") => { setMapBody("earth"); if (["world", "net", "galaxy"].includes(getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"))) setMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"); if (firstMode("", opens)) setMapSettingValue(MAP_SETTING_KEYS.mapMode, "galaxy"); };
export const firstMode = (kept, opens = "") => (opens === "galaxy" || spaceTrial("galaxy") ? "galaxy" : kept);
export const goToGalaxy = () => { setMapBody("earth"); setMapSettingValue(MAP_SETTING_KEYS.mapMode, "galaxy"); };
// Whether it is the Net he has on it, and the way from there to Political, for what only that shows: a place's card, the days gone by.
export const onNet = () => getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") === "net";
export const onGalaxy = () => getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") === "galaxy";
export const offNet = () => { if (onNet() || onGalaxy()) setMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"); };

// To the Net, from what is told of it (GameUI/whatChanged.jsx).
export const goToNet = () => { setMapBody("earth"); setMapSettingValue(MAP_SETTING_KEYS.mapMode, "net"); };

// Between this map and space (Space/SpaceMap.jsx): `flatSpot` is what is in the middle of it, { lng, lat }, and `landOnFlat` brings him down over a place, as
// near as he was to the globe (`radius`, in the window's pixels). Both do nothing where this map isn't the one behind it.
let ends = null;
export const flatSpot = () => ends?.spot() || null;
export const landOnFlat = (at) => Boolean(ends?.land(at));
export const onFlatEnds = (its) => { ends = its; return () => { if (ends === its) ends = null; }; };

// Somebody asks for a place, { lng, lat, zoom }, { bounds: [[west, south], [east, north]] } or { province: "<its id>" }, which opens it. True where this map took him there.
// (From the galaxy he is brought back to the Earth for it.)
export const flyFlat = (to) => { if (flight || !onGalaxy() || getMapBody() !== "earth") return Boolean(flight?.(to)); showOnFlat(to); return true; };
// Something kept is asked for by its own name: a province by its id, a country, or a spot on the globe. The map may not be on show yet: it is taken
// up as soon as it is. (On the Earth, with the ground as he has it; from the Net, on Political.)
let sought = null, flatHas = null;
const askers = new Set();
export const showOnFlat = (what) => { setMapBody("earth"); offNet(); sought = what; for (const asker of [...askers]) asker(); };
export const takeShown = () => { const what = sought; sought = null; return what; };
export const onShowOnFlat = (asker) => { askers.add(asker); return () => askers.delete(asker); };
try { globalThis.window?.addEventListener?.("oh:active-game-changed", () => { sought = null; }); } catch { /* no window: tests */ }
// Where he is on whichever map he looks at, for coming back to it (GameUI/window/trail.js): { world: "moon" or "mars" }, or what he has open
// on this one, { province } or { country }, nothing where that is nothing.
export const setFlatHas = (has) => { flatHas = has; return () => { if (flatHas === has) flatHas = null; }; };
export const onTheMap = () => { const body = getMapBody(); return body !== "earth" ? { world: body } : flatHas?.() || {}; };
export const showOnMap = ({ world = "", province = "", country = "", lng, lat }) => { if (world) setMapBody(world); else showOnFlat({ province, country, lng, lat }); };
// Strikes are flown over whichever map he is looking at (Map/StrikeLayers.jsx): here, [{ plan, after }] of them, or null for the other.
// `point([lng, lat])`: where that is on the window, { x, y }; undefined where he is looking at the other map.
let sky = null;
export const strikeFlat = (strikes, endsOf) => sky?.play(strikes, endsOf) ?? null;
export const flatPoint = (lngLat) => sky?.point(lngLat);
export const onStrikeFlat = (its) => { sky = its; return () => { if (sky === its) sky = null; }; };
export const onFlyFlat = (fly) => { flight = fly; return () => { if (flight === fly) flight = null; }; };
