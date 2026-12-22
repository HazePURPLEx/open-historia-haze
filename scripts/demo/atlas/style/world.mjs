// Isolated proof only. Production already has live polity placement and border geometry.
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { atlasTint } from "../../../../src/Game/Map/atlas/style/buildAtlasStyle.js";

export async function world() {
  const zip = await JSZip.loadAsync(await readFile("scenarios/Fate-London-Roboticist-6.6-Scenario.zip"));
  const read = async path => JSON.parse(await zip.file(path).async("string"));
  const { colors } = (await read("scenario.json")).assets;
  const regions = await read("assets/regions.geojson");
  const cities = await read("assets/cities.geojson");
  cities.features = cities.features.filter(f => f.properties.capital === "primary");
  const edges = new Map();
  const rows = new Map();
  for (const f of regions.features) {
    const owner = f.properties.owner;
    f.properties = { tint: atlasTint(colors.data[owner] || [175, 171, 147]) };
    const polygons = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    if (!rows.has(owner)) rows.set(owner, new Map());
    const latitudes = rows.get(owner);
    for (const polygon of polygons) for (const ring of polygon) {
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1], b = ring[i];
        const key = [a.join(","), b.join(",")].sort().join("/");
        const other = edges.get(key);
        if (other) other.internal = other.owner === owner;
        else edges.set(key, { owner, line: [a, b] });
        // Intersections on each latitude. Shared edges cancel when paired.
        const [lo, hi] = a[1] < b[1] ? [a, b] : [b, a];
        for (let y = Math.ceil(lo[1]); y < hi[1]; y++) {
          if (!latitudes.has(y)) latitudes.set(y, []);
          latitudes.get(y).push(lo[0] + (y - lo[1]) * (hi[0] - lo[0]) / (hi[1] - lo[1]));
        }
      }
    }
  }
  const features = [];
  for (const [owner, latitudes] of rows) {
    if (!owner) continue;
    let best = 0, coordinates;
    for (const [y, xs] of latitudes) {
      if (Math.abs(y) > 68) continue;
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length - 1; i += 2) {
        const left = xs[i];
        while (i + 2 < xs.length && xs[i + 2] - xs[i + 1] < 0.01) i += 2;
        const width = xs[i + 1] - left;
        if (width > best) {
          best = width;
          coordinates = [left + width / 2, y];
        }
      }
    }
    if (best > owner.length * 2.85 && best > 17.5) features.push({
      type: "Feature", geometry: { type: "Point", coordinates },
      properties: { name: owner.toUpperCase(), span: best, lng: coordinates[0], lat: coordinates[1] },
    });
  }
  const borders = [true, false].map(internal => ({
    type: "Feature", properties: { internal },
    geometry: { type: "MultiLineString", coordinates: [...edges.values()]
      .filter(e => Boolean(e.internal) === internal).map(e => e.line) },
  }));
  return { regions, cities, countries: { type: "FeatureCollection", features },
    borders: { type: "FeatureCollection", features: borders } };
}
