/*! Open Historia — made worlds: Venus © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Under the clouds. No Sun is ever seen, only an orange light from everywhere, over plates of dark lava that lie on each other like slates to a horizon that swims. Broad hills like upturned bowls, and mountains of fire whose heads are white with a frost of metal.
import { settled, skyOf, stones } from "./parts.js";

export default (known) => {
  const p = known, tones = ["#4e4034", "#7c6650", "#a68a68"], [low, mid, high] = tones, frost = ["#d8cdb4", "#f2ead6"], wind = p.span(0, 360), sky = skyOf(p, { own: true, thin: false, seen: 0.82, high: [30, 42], strong: 2.3, far: 2600, deep: 900, haze: "#e0a458", top: "#c08040", clouds: null, shade: ["#e8b070", "#8a6440", 1.35], wind: 0.2 }), say = {
    name: "Venus", seed: p.seed, base: 0, skins: ["plates", "gravel", "rock", "sand"], own: { look: "dry", drift: high, blows: [wind, 0.15] },
    sky: { ...sky, through: 0, space: 0, suns: [{ ...sky.suns[0], colour: "#000000", wide: 0.0001 }] },
    land: [{ shape: "rolling", high: 16, wide: 1100, turns: 5 }, { shape: "cones", every: 4200, wide: [1200, 1700], chance: 0.9, steep: 0.46, mouth: 0.10 }, { shape: "pancakes", every: 640, wide: [130, 290], high: 52, chance: 0.85 }, { shape: "flows", high: 5, wide: 260, many: 3 }, { shape: "pieces", wide: 8, rim: -0.24, edge: 0.6, odd: 0.16, slope: 0.6 }],
    ground: [{ skin: "plates", colours: [mid, high], wide: 70 }, { skin: "plates", colours: [low, mid], patch: [340, 0.46, 0.58], much: 0.85 }, { skin: "gravel", colours: [low, mid], patch: [80, 0.60, 0.68], much: 0.85 }, { skin: "gravel", colours: ["#2e2620", "#43372c"], where: [4, "seam"], much: 0.8 }, { skin: "rock", colours: [low, high], steep: [0.20, 0.34], wide: 24 }, { skin: "sand", colours: frost, above: [300, 420], patch: [140, 0.34, 0.50], much: 0.95 }],
    dyes: {}, grows: [{ net: "tall", shape: "crag", kinds: 3, every: 13, above: [-900, 260], level: 0.35, patch: [150, 0.44, 0.58], size: [0.8, 2.8], tall: [0.16, 0.30], sink: 0.06, tints: tones, chance: 0.65 }, ...stones(tones, { crag: [0.5, 2.6] })],
    weather: { kind: "dust", many: 420, colour: high, wind: [wind, 0.8] },
  };
  return settled(say, p, [{ shape: "crag1", near: [16, 30], size: [3, 4.6], tall: [0.34, 0.44], level: 0.35, sink: 0.12, tint: mid, with: [{ shape: ["crag0", "crag1", "crag2"], many: 14, near: [0, 14], size: [0.8, 2.8], tall: [0.22, 0.45], sink: 0.10, tint: tones, level: 0.35 }] }, { shape: "crag2", near: [40, 100], size: [3, 6], tall: [0.3, 0.45], level: 0.35, sink: 0.12, tint: low, part: 70 }], { over: 46, facing: [30, 90] });
};
