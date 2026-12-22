/*! Open Historia — Living Atlas camera and coverage decisions. AGPL-3.0-or-later. */
import { buildAtlasStyle } from "../style/buildAtlasStyle.js";
import { resolveAtlasSource } from "../data/resolveAtlasSource.js";

export const atlasAvailable = ({ builtInMap, fictional, background, globe, body, mode, builtin }) =>
  builtInMap === "fault-lines-2014-v1" && !fictional && !background && !globe &&
  body === "earth" && mode === "political" && builtin;

export const atlasView = (packs, viewport, zoom) => {
  const { sources } = resolveAtlasSource({ enabled: true, packs, viewport, zoom });
  const [w, s, e, n] = viewport;
  const inside = sources.some(({ bounds: [west, south, east, north] }) =>
    e > w && w >= west && e <= east && s >= south && n <= north);
  return { sources, inside };
};

// The live political overlay needs stop pairs. Keep zoom at the root so
// Nations can still honour visibility and per-region opacity at every stop.
export function atlasStops(sources) {
  const { politicalOpacity: ramp } = buildAtlasStyle({ sources });
  const stops = [];
  for (let i = 3; i < ramp.length; i += 2) stops.push([ramp[i], ramp[i + 1]]);
  return stops;
}

export async function checkLocalPack(pack, signal, request = fetch) {
  // Only probe immutable local files staged by the verifier. The static
  // server also returns index.html for absent assets. Never accept that.
  const endpoint = "/assets/atlas/" + pack.assetKey + ".pmtiles";
  const res = await request(endpoint, { headers: { Range: "bytes=0-7" }, signal, cache: "no-store" });
  if (res.status !== 206 || res.headers.get("content-range") !== "bytes 0-7/" + pack.bytes) {
    await res.body?.cancel();
    return false;
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  return bytes.length === 8 && bytes[7] === 3 && new TextDecoder().decode(bytes.subarray(0, 7)) === "PMTiles";
}
