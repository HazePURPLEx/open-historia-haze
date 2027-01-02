/*! Open Historia — a city seen from above, at a tilt © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Zoomed in over one of CITIES, the flat map hands over to this: the same spot, as near, drawn by MapLibre leaning over the more the nearer he is (cities.js leanAt). It draws
// what is in sight and no more; far tiles come as their own simpler shapes. Zoomed out again it is straight down by the time the flat map has it back, at the spot he left.
import "../../Map/mapLibreSetup.js";
import { Map as StreetMap } from "maplibre-gl";
import { latOf, lngOf, placeOf, scaleOfZoom } from "../geometry.js";
import { cameraOf } from "../ground.js";
import { createPlots } from "../plots/plots.js";
import { leanAt, OUT_ZOOM } from "./cities.js";
import { iconNamed } from "./icons.js";
import { cityStyle, HIM, LIFE, PINS, PLACES, PLOT, TILES } from "./style.js";

// How near he comes by himself as it opens, and the nearest he can go; how long it takes; and how many tiles may fail before there is any.
const FIRST_ZOOM = 14.3, NEAREST_ZOOM = 17.6, OPEN_MS = 1500, FAILS = 3;
// What is looked through for plots and places, in kilometres on the flat map: the streets round the middle of the screen.
const ROUND_KM = 6.4, EDGE = 60;
// Where there is no room for all, as many of each kind as of the next: the first bar with the first bank and the first shop, by how much the street map says each counts.
const turned = (places) => { const many = new globalThis.Map(), out = new globalThis.Map(); for (const one of [...places].sort((a, b) => a.rank - b.rank)) { const n = many.get(one.kind) || 0; many.set(one.kind, n + 1); out.set(one.id, n); } return out; };
const feature = (x, y, properties) => ({ type: "Feature", properties, geometry: { type: "Point", coordinates: [lngOf(x), latOf(y)] } });
const ring = (rings) => rings.map((flat) => { const out = []; for (let at = 0; at < flat.length; at += 2) out.push([lngOf(flat[at]), latOf(flat[at + 1])]); const [[a, b]] = out, [c, d] = out.at(-1); if (a !== c || b !== d) out.push([a, b]); return out; });
const area = ({ id, rings }, is) => ({ type: "Feature", properties: { id, is }, geometry: { type: "Polygon", coordinates: ring(rings) } });
const all = (features) => ({ type: "FeatureCollection", features });

// `start()`: the flat map's view as it is now. `still()`: no gliding (Reduce motion). `room()`: what covers the edges, [top, right, bottom, left]. `onReady()`: it can be shown;
// `onFail()`: its streets can't be had. `onView({ x, y, k })`: where he is now; `onOut()`: he has zoomed out of it. `onFound(places)`: the bars, banks and shops round him.
// `onPress({ place, life, pin, plot, spot, at })`: the first of those he pressed, `spot` where on the map and `at` where on the screen.
export const createCity = (box, { start, still = () => false, room = () => [0, 0, 0, 0], onReady, onFail, onView, onOut, onFound, onPress }) => {
  let shown = {}, ready = false, open = false, gone = false, fails = 0, lean = 0, leaning = 0, groups = [], hover = null, ordered = null, order = null;
  const map = new StreetMap({
    container: box, style: cityStyle(), ...cameraOf(start()), pitch: 0, minZoom: OUT_ZOOM - 1, maxZoom: NEAREST_ZOOM, maxPitch: 70, attributionControl: false, fadeDuration: 150, renderWorldCopies: false, pixelRatio: Math.min(2, window.devicePixelRatio || 1),
    // (How far he leans is the height's own: whoever moves the map, his hand or the game, it follows.)
    transformCameraUpdate: ({ zoom }) => ({ pitch: leanAt(zoom) * lean }),
  });
  map.setMissingStyleImageResolver((id) => { const icon = iconNamed(id); if (icon && !map.hasImage(id)) map.addImage(id, icon.data, { pixelRatio: icon.pixelRatio }); });
  const viewNow = () => { const { lng, lat } = map.getCenter(), [x, y] = placeOf(lng, lat); return { x, y, k: scaleOfZoom(map.getZoom()) }; };
  const plots = createPlots({ address: () => map.getSource(TILES)?.tiles?.[0] || "", onFound: () => { if (gone) return; look(); onFound(plots.places()); } });
  // (Asked for one size of the screen however near he is, so that the same tiles do for all of it.)
  const look = () => { const { x, y } = viewNow(), k = scaleOfZoom(15); plots.look({ x, y, k, width: ROUND_KM * k, height: ROUND_KM * k }); };
  const put = (name, features) => map.getSource(name)?.setData(all(features));
  const draw = () => {
    if (!ready) return;
    const { places = [], open: picked = "", life = [], pins = [], him = null, plot = null, own = [] } = shown;
    if (ordered !== places) { ordered = places; order = turned(places); }
    put(PLACES, places.map((one) => feature(one.x, one.y, { id: one.id, kind: one.kind, name: one.name, open: one.id === picked, after: one.id === picked ? -1 : order.get(one.id) })));
    // (Those of his on one spot are one mark, with how many.)
    const by = new globalThis.Map(); for (const one of life) { const key = `${one.x.toFixed(2)}|${one.y.toFixed(2)}`; by.set(key, [...(by.get(key) || []), one]); }
    groups = [...by.values()];
    put(LIFE, groups.map((rows, n) => feature(rows[0].x, rows[0].y, { n, icon: rows.length > 1 ? `many-${rows.length}` : `life-${rows[0].icon}`, name: rows.length > 1 ? "" : rows[0].name })));
    put(HIM, him ? [feature(him.x, him.y, {})] : []);
    put(PINS, pins.map((one) => feature(one.x, one.y, { id: one.id, icon: `pin-${one.colour}`, name: one.name })));
    put(PLOT, [...own.map((one) => area(one, "own")), ...(plot ? [area(plot, "open")] : []), ...(hover && hover.id !== plot?.id ? [area(hover, "over")] : [])]);
  };

  // What is under a press: what is his first, then a place, then the plot between the streets.
  const under = ({ x, y }, slack = 3) => {
    const near = [[x - slack, y - slack], [x + slack, y + slack]], found = map.queryRenderedFeatures(near, { layers: [PINS, LIFE, PLACES] }), first = (layer) => found.find((one) => one.layer.id === layer)?.properties;
    const pin = first(PINS), life = first(LIFE), place = first(PLACES); if (pin) return { pin: shown.pins.find((one) => one.id === pin.id) };
    if (life) return { life: groups[life.n] }; if (place) return { place: shown.places.find((one) => one.id === place.id) };
    const { lng, lat } = map.unproject([x, y]), [kx, ky] = placeOf(lng, lat), plot = plots.at({ k: scaleOfZoom(15) }, kx, ky, shown.own);
    return plot ? { plot: { ...plot, at: [kx, ky] } } : {};
  };
  map.on("click", ({ point, lngLat }) => { if (open) onPress({ ...under(point, 4), spot: placeOf(lngLat.lng, lngLat.lat), at: [point.x, point.y] }); });
  map.on("mousemove", ({ point }) => {
    if (!open || map.isMoving()) return;
    const on = under(point), next = on.plot || null;
    map.getCanvas().style.cursor = shown.placing ? "crosshair" : on.pin || on.life || on.place || on.plot ? "pointer" : "grab";
    if (next?.id !== hover?.id) { hover = next; draw(); }
  });
  map.on("error", ({ sourceId, error }) => { if (sourceId && sourceId !== TILES) return; fails += 1; if (!ready && fails >= FAILS) onFail(error); });
  map.on("move", () => { if (!open) return; onView(viewNow()); if (map.getZoom() < OUT_ZOOM) { open = false; onOut(); } });
  map.on("moveend", () => { if (ready) look(); });
  // (Shown once there are streets: without the internet it comes to rest as well, with nothing on it.)
  map.on("idle", () => { if (gone || ready || !map.getSource(TILES)?.tiles || !map.querySourceFeatures(TILES, { sourceLayer: "transportation" }).length) return; ready = true; draw(); look(); onReady(); });

  const tip = () => { const from = performance.now(), by = still() ? 1 : OPEN_MS, step = (now) => { const t = Math.max(0, Math.min(1, (now - from) / by)); lean = 1 - (1 - t) ** 3; if (!map.isMoving()) map.jumpTo({}); leaning = t < 1 && !gone ? requestAnimationFrame(step) : 0; }; leaning = requestAnimationFrame(step); };
  return {
    map,
    // Where the flat map is, while that is what he looks at.
    follow: (view) => { if (!open) map.jumpTo(cameraOf(view)); },
    open: () => { if (open || !ready) return; map.jumpTo({ ...cameraOf(start()), pitch: 0 }); open = true; lean = 0; tip(); if (map.getZoom() < FIRST_ZOOM - 0.4) map.easeTo({ zoom: FIRST_ZOOM, duration: still() ? 0 : OPEN_MS }); look(); },
    shut: () => { open = false; cancelAnimationFrame(leaning); lean = 0; map.stop(); },
    show: (change) => { shown = { ...shown, ...change }; draw(); },
    zoomBy: (times) => map.easeTo({ zoom: map.getZoom() + Math.log2(times), duration: still() ? 0 : 250 }),
    // Brings a spot out from under what covers the edges, by the least; or goes to it, `zoom` near.
    bring: ([x, y], zoom = 0) => {
      const at = [lngOf(x), latOf(y)], [top, right, bottom, left] = room(), { clientWidth: wide, clientHeight: high } = box, spot = map.project(at), ms = still() ? 0 : 500;
      if (zoom) { map.easeTo({ center: at, zoom, offset: [(left - right) / 2, (top - bottom) / 2], duration: ms }); return; }
      const need = (value, low, most) => (value < low ? low - value : value > most ? most - value : 0), dx = need(spot.x, left + EDGE, wide - right - EDGE), dy = need(spot.y, top + EDGE, high - bottom - EDGE);
      if (Math.abs(dx) + Math.abs(dy) > 1) map.panBy([-dx, -dy], { duration: ms });
    },
    destroy: () => { gone = true; open = false; cancelAnimationFrame(leaning); plots.destroy(); map.remove(); },
  };
};
