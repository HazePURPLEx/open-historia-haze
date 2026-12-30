/*! Open Historia — made worlds: Venus © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Under the clouds. No Sun is ever seen, only an orange light from everywhere, over plates of dark lava that lie on each other like slates to a horizon that swims. Broad hills like upturned bowls, and mountains of fire whose heads are white with a frost of metal.
import { settled, skyOf, stones, traces } from "./parts.js";

export default (known) => {
  const p = known, tones = ["#4e4034", "#7c6650", "#a68a68"], [low, mid, high] = tones, frost = ["#d8cdb4", "#f2ead6"], wind = p.span(0, 360), sky = skyOf(p, { own: true, thin: false, seen: 0.82, high: [30, 42], strong: 2.3, far: 2600, deep: 900, haze: "#e0a458", top: "#c08040", clouds: null, shade: ["#e8b070", "#8a6440", 1.35], wind: 0.2 }), say = {
    name: "Venus", seed: p.seed, base: 0, skins: ["plates", "gravel", "rock", "sand"], own: { look: "dry", drift: high, blows: [wind, 0.15] },
    sky: { ...sky, through: 0, space: 0, suns: [{ ...sky.suns[0], colour: "#000000", wide: 0.0001 }] },
    land: [{ shape: "rolling", high: 16, wide: 1100, turns: 5 }, { shape: "cones", every: 3600, wide: [1200, 1700], chance: 0.95, steep: 0.46, mouth: 0.10 }, { shape: "blisters", every: 760, wide: [120, 260], chance: 0.6, steep: 0.24 }, { shape: "flows", high: 5, wide: 260, many: 3 }, { shape: "pieces", wide: 7, rim: -0.22, edge: 0.35, odd: 0.16, slope: 0.4 }],
    ground: [{ colours: [mid, high], wide: 70 }, { colours: [low, mid], patch: [340, 0.46, 0.58], much: 0.85 }, { skin: "gravel", colours: [low, mid], patch: [80, 0.54, 0.64], much: 0.85 }, { skin: "gravel", colours: ["#2e2620", "#43372c"], where: [4, "seam"], much: 0.8 }, { skin: "rock", colours: [low, high], steep: [0.20, 0.34], wide: 24 }, { skin: "sand", colours: frost, above: [300, 420], patch: [140, 0.34, 0.50], much: 0.95 }],
    dyes: {}, grows: [{ net: "tall", shape: "slabs", kinds: 2, every: 36, above: [-900, 260], level: 0.35, patch: [220, 0.46, 0.60], size: [1.2, 5], sink: 0.08, tints: tones, chance: 0.6 }, ...stones(tones, { crag: [0.5, 2.6] })],
    weather: { kind: "dust", many: 420, colour: high, wind: [wind, 0.8] },
  };
  return settled(say, p, [{ shape: "slabs0", near: [26, 46], size: [7, 10], level: 0.35, sink: 0.05, tint: mid, with: [{ shape: ["slabs0", "slabs1"], many: 4, near: [0, 14], size: [2, 5], sink: 0.06, tint: tones, level: 0.35 }, { shape: ["crag0", "crag1"], many: 7, near: [0, 14], size: [0.6, 2.2], sink: 0.32, tint: [low, mid] }] }, { shape: "columns1", near: [60, 130], size: [7, 12], tall: [1, 1.5], level: 0.35, sink: 0.05, tint: low, part: 60 }, { shape: "slabs1", near: [40, 110], size: [5, 9], level: 0.35, sink: 0.05, tint: high, part: 80 }, ...traces(p, "#8a7050")], { facing: [30, 90] });
};
