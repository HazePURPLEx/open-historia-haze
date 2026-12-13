/*! Open Historia — influence on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Influence (runtime/influence.js; stage 3 of docs/map-redesign.md) on the political map: each region where a foreign
// country's sway reaches SHOWN_FROM is tinted in that country's colour, more strongly the more it has, with a dotted
// edge in the same colour so it reads over any fill. The strongest hand in a region wins it: what a country's lines
// give it over a whole country, over one region, or what its structures there hold up (structureFloors).
//
// The regions' outlines come from the map's regions file, read once; who holds each region is the map file's owner
// with the world's changes over it.

import React, { useEffect, useMemo, useState } from "react";
import { Layer, Source, useMap } from "react-map-gl/maplibre";
import { JSON_URLS, getNationColors, readJson } from "../../runtime/assets.js";
import { SHOWN_FROM, influenceByRegion, regionFinder, structureFloors } from "../../runtime/influence.js";
import { markerFamilyOf } from "../../runtime/markerFamily.js";
import { CONTESTED_FROM, PROVINCE_CHARACTERS, estimateDevelopment, normalizeProvinces, provinceCharacter } from "../../runtime/provinces.js";
import { getWorldPlaceIndex, subscribeWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { resolveMissingImages } from "./missingImages.js";
import { provincePattern, provincePatternId } from "./provincePatterns.js";

// The pictures provinces are drawn with, put on the map when it has not got them, after every change of style, and the
// moment the map asks for one (as IceLayers.jsx does).
const PICTURES = Object.fromEntries(PROVINCE_CHARACTERS.map((character) => [provincePatternId(character), () => provincePattern(character)]));
const provide = (map, id) => {
  try {
    if (Object.hasOwn(PICTURES, id) && !map.hasImage(id)) map.addImage(id, PICTURES[id](), { pixelRatio: 1 });
  } catch { /* between styles: asked again when the next has loaded */ }
};
import { createOwnerRgbResolver, fallbackRgbFromOwner } from "./ownerColors.js";
import { useWorldState } from "./useWorldState.js";

const EMPTY = { type: "FeatureCollection", features: [] };
let kept = null;
const regionsOf = async () => {
  const geojson = await readJson(JSON_URLS.regionsGeojson, { defaultValue: null, clone: false }).catch(() => null);
  const features = Array.isArray(geojson?.features) ? geojson.features : [];
  const key = `${JSON_URLS.regionsGeojson}#${features.length}`;
  if (kept?.key !== key) {
    kept = {
      key,
      regions: features
        .map((feature) => ({ id: String(feature?.properties?.id ?? feature?.id ?? "").trim(), owner: String(feature?.properties?.owner ?? "").trim(), geometry: feature?.geometry }))
        .filter((region) => region.id && region.geometry),
    };
  }
  return kept.regions;
};

const InfluenceLayers = ({ visible = true }) => {
  const { worldState, worldKnown, regionOwnershipOverrides, polityOverrides } = useWorldState();
  const { current: mapRef } = useMap();
  const map = mapRef?.getMap?.() ?? mapRef ?? null;
  const influence = worldState?.influence;
  const provinces = worldState?.provinces;
  const markers = worldState?.markers;
  const [regions, setRegions] = useState([]);
  const [colors, setColors] = useState({});
  // The cities are published by the city layer when it has them (placeSearch.js): the provinces' look is worked out
  // again then.
  const [cities, setCities] = useState(() => getWorldPlaceIndex().cities ?? []);
  useEffect(() => subscribeWorldPlaceIndex(() => setCities(getWorldPlaceIndex().cities ?? [])), []);
  useEffect(() => {
    let live = true;
    regionsOf().then((list) => { if (live) setRegions(list); });
    getNationColors().then((map) => { if (live && map) setColors(map); }).catch(() => null);
    return () => { live = false; };
  }, []);
  const data = useMemo(() => {
    if (!regions.length) return EMPTY;
    const overrides = regionOwnershipOverrides ?? {};
    const holder = new Map(regions.map((r) => [r.id, String(overrides[r.id] ?? r.owner ?? "")]));
    const byCountry = new Map();
    for (const [id, who] of holder) if (who) byCountry.set(who, [...(byCountry.get(who) ?? []), id]);
    // Each structure in the region it stands in (they keep a place, not a region).
    const regionAt = regionFinder(regions);
    const floors = structureFloors((Array.isArray(markers) ? markers : []).map((m) => ({ ...m, regionId: regionAt(m.lng, m.lat), family: markerFamilyOf(m) })), (id) => holder.get(id) ?? "");
    const best = influenceByRegion(influence, { regionsOf: (country) => byCountry.get(country) ?? [], controllerOf: (id) => holder.get(id) ?? "", floors });
    const colourOf = createOwnerRgbResolver(colors, polityOverrides);
    const css = (name) => {
      const colour = colourOf(name) ?? fallbackRgbFromOwner(name);
      return Array.isArray(colour) ? `rgb(${colour.join(",")})` : String(colour);
    };
    const geometry = new Map(regions.map((r) => [r.id, r.geometry]));
    return {
      type: "FeatureCollection",
      features: Object.entries(best)
        .filter(([id, hand]) => hand.n >= SHOWN_FROM && geometry.get(id))
        .map(([id, hand]) => ({ type: "Feature", properties: { id, by: hand.by, n: hand.n, colour: css(hand.by) }, geometry: geometry.get(id) })),
    };
  }, [regions, colors, influence, markers, regionOwnershipOverrides, polityOverrides]);
  // Contested ground: the provinces rioting or in revolt (runtime/provinces.js CONTESTED_FROM), tinted red with a red
  // dashed edge.
  const unrest = useMemo(() => {
    if (!regions.length) return EMPTY;
    const kept = normalizeProvinces(provinces);
    const geometry = new Map(regions.map((r) => [r.id, r.geometry]));
    return {
      type: "FeatureCollection",
      features: Object.entries(kept)
        .filter(([id, p]) => (p.unrest ?? 0) >= CONTESTED_FROM && geometry.get(id))
        .map(([id, p]) => ({ type: "Feature", properties: { id, unrest: p.unrest }, geometry: geometry.get(id) })),
    };
  }, [regions, provinces]);
  // What is built changes the land (provinces.js provinceCharacter): each province with a character drawn in its
  // pattern over its country's colour: industrial hatching, a fortified cross-hatch, urban dots.
  const built = useMemo(() => {
    if (!regions.length) return EMPTY;
    const regionAt = regionFinder(regions);
    const structuresIn = new Map();
    for (const marker of Array.isArray(markers) ? markers : []) {
      const id = regionAt(marker?.lng, marker?.lat);
      if (id) structuresIn.set(id, [...(structuresIn.get(id) ?? []), marker]);
    }
    const citiesIn = new Map();
    for (const city of cities) {
      const id = regionAt(city?.lng, city?.lat);
      if (id) citiesIn.set(id, [...(citiesIn.get(id) ?? []), city]);
    }
    const kept = normalizeProvinces(provinces);
    const geometry = new Map(regions.map((r) => [r.id, r.geometry]));
    const ids = new Set([...structuresIn.keys(), ...citiesIn.keys(), ...Object.keys(kept)]);
    const features = [];
    for (const id of ids) {
      const cities = citiesIn.get(id) ?? [];
      const character = provinceCharacter({
        structures: structuresIn.get(id) ?? [],
        biggestCity: cities.reduce((most, city) => Math.max(most, Number(city?.population) || 0), 0),
        development: kept[id]?.development ?? estimateDevelopment(cities),
      });
      if (character && geometry.get(id)) features.push({ type: "Feature", properties: { id, character }, geometry: geometry.get(id) });
    }
    return { type: "FeatureCollection", features };
  }, [regions, markers, provinces, cities]);
  const anyBuilt = built.features.length > 0;
  useEffect(() => {
    if (!map || !anyBuilt) return undefined;
    const again = () => Object.keys(PICTURES).forEach((id) => provide(map, id));
    const stopAsking = resolveMissingImages(map, (id) => provide(map, id));
    again();
    map.on("styledata", again);
    return () => {
      map.off("styledata", again);
      stopAsking();
    };
  }, [map, anyBuilt]);
  if (!worldKnown || (!data.features.length && !unrest.features.length && !anyBuilt)) return null;
  return (
    <>
    <Source id="province-character-source" type="geojson" data={built} tolerance={0.4}>
      <Layer id="province-character" type="fill" paint={{ "fill-pattern": ["concat", "province-", ["get", "character"]], "fill-opacity": visible ? 1 : 0, "fill-antialias": false }} />
    </Source>
    <Source id="unrest-source" type="geojson" data={unrest} tolerance={0.4}>
      <Layer id="unrest-tint" type="fill" paint={{ "fill-color": "#dc2626", "fill-opacity": visible ? ["interpolate", ["linear"], ["get", "unrest"], CONTESTED_FROM, 0.18, 100, 0.38] : 0, "fill-antialias": false }} />
      <Layer id="unrest-edge" type="line" layout={{ "line-join": "round" }} paint={{ "line-color": "#ef4444", "line-width": ["interpolate", ["linear"], ["zoom"], 2, 1, 6, 2, 10, 3], "line-dasharray": [2, 1.5], "line-opacity": visible ? 0.95 : 0 }} />
    </Source>
    <Source id="influence-source" type="geojson" data={data} tolerance={0.4}>
      <Layer id="influence-tint" type="fill" paint={{ "fill-color": ["get", "colour"], "fill-opacity": visible ? ["interpolate", ["linear"], ["get", "n"], SHOWN_FROM, 0.16, 100, 0.5] : 0, "fill-antialias": false }} />
      <Layer id="influence-edge" type="line" layout={{ "line-join": "round" }} paint={{ "line-color": ["get", "colour"], "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.8, 6, 1.6, 10, 2.4], "line-dasharray": [0.6, 1.4], "line-opacity": visible ? 0.9 : 0 }} />
    </Source>
    </>
  );
};

export default InfluenceLayers;
