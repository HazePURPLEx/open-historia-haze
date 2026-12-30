/*! Open Historia — where he is and what is his, for every map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read from what the game keeps (runtime/lifeOnMap.js) and told to whoever shows it or asks (whereHeIs.js): the flat map, Find me, the clock. Drawn by
// LifeLayers.jsx where the world map draws him, and by nobody here.
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { lifeOnMap, placeFinder } from "../../runtime/lifeOnMap.js";
import { buildLocalPlaceEntries, getWorldPlaceIndex, subscribeWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { townListRead, townsHere, townsNamed } from "../PoliticalMap/towns.js";
import { useWorldState } from "./useWorldState.js";
import { publishHisLife, publishPlaceFinder, publishWhereHeIs } from "./whereHeIs.js";

// What the map needs of the world, as one string, so a change elsewhere in the world draws nothing again.
const selectLife = (world) => {
  const character = world?.character || {};
  return JSON.stringify([
    world?.schedule || null,
    character.places || [],
    (character.possessions || []).filter((item) => /^(properties|vehicles)$/i.test(String(item?.category ?? ""))).map(({ name, category, location, secret, home, heldBy, lng, lat, stay, residents }) => [name, category, location, secret, home, heldBy, lng, lat, stay, residents]),
    (character.identities || []).map(({ name }) => name),
    (character.businesses || []).map(({ name, kind, status, location, secret }) => [name, kind, status, location, secret]),
    (character.studies || []).map(({ name, subject, status }) => [name, subject, status]),
    (character.jobs || []).map(({ name, role, status }) => [name, role, status]),
    (world?.circle?.people || []).map(({ name, group, status, where, title, role }) => [name, group, status, where, title, role]),
  ]);
};
const lifeOf = (text) => {
  try {
    const [schedule, places, possessions, identities, businesses, studies, jobs, people] = JSON.parse(text);
    const rows = (list, keys) => (list || []).map((row) => Object.fromEntries(keys.map((key, index) => [key, row[index]])));
    return {
      schedule,
      character: {
        places,
        possessions: rows(possessions, ["name", "category", "location", "secret", "home", "heldBy", "lng", "lat", "stay", "residents"]),
        identities: (identities || []).map((name) => ({ name })),
        businesses: rows(businesses, ["name", "kind", "status", "location", "secret"]),
        studies: rows(studies, ["name", "subject", "status"]),
        jobs: rows(jobs, ["name", "role", "status"]),
      },
      circle: { people: rows(people, ["name", "group", "status", "where", "title", "role"]) },
    };
  } catch {
    return {};
  }
};
const selectDate = (game) => String(game?.gameDate || game?.startDate || "");
const selectName = (game) => String(game?.country || "");

// The region catalog once the map's worker has handed it over (assets.js).
const useRegionCatalog = () => {
  const [catalog, setCatalog] = useState(() => getPrimedScenarioRegionCatalog() || []);
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const again = () => setCatalog(getPrimedScenarioRegionCatalog() || []);
    window.addEventListener("oh:region-catalog-primed", again);
    return () => window.removeEventListener("oh:region-catalog-primed", again);
  }, []);
  return catalog;
};

// { shown (lifeOnMap), him, name }.
export const useHisLife = () => {
  const lifeText = useRuntimeState("world", selectLife);
  const date = useRuntimeState("game", selectDate);
  const name = useRuntimeState("game", selectName);
  const { markers, cityRenames, polityOverrides } = useWorldState();
  const placeIndex = useSyncExternalStore(subscribeWorldPlaceIndex, getWorldPlaceIndex, getWorldPlaceIndex);
  const regions = useRegionCatalog();

  const life = useMemo(() => lifeOf(lifeText), [lifeText]);
  const entries = useMemo(
    () => buildLocalPlaceEntries({ cities: placeIndex.cities, polities: placeIndex.polities, markers, cityRenames, polityOverrides }),
    [placeIndex, markers, cityRenames, polityOverrides],
  );
  // The towns' names are read the first time a place of his needs them, and his places are then found again.
  const [towns, setTowns] = useState(townsHere);
  const find = useMemo(() => placeFinder({ entries, regions, remembered: life.character?.places, towns: (name) => {
    if (!towns) void townListRead().then((list) => { if (list) setTowns(list); });
    return townsNamed(towns, name);
  } }), [entries, regions, life, towns]);
  useEffect(() => { publishPlaceFinder(entries.length ? find : null); }, [find, entries]);
  useEffect(() => () => publishPlaceFinder(null), []);
  const shown = useMemo(() => lifeOnMap(life, date, find), [life, date, find]);

  // Where he is, for Find me; nowhere once he is not on the map.
  const him = shown.him;
  useEffect(() => {
    publishWhereHeIs(him ? { lng: him.lng, lat: him.lat, label: him.where } : null);
  }, [him]);
  useEffect(() => () => publishWhereHeIs(null), []);
  // And everybody and everything of his, for the Political map (PoliticalMap/lifeMarks.js).
  useEffect(() => { publishHisLife(shown.things); }, [shown]);
  useEffect(() => () => publishHisLife(null), []);
  return { shown, him, name };
};
