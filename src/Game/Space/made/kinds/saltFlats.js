/*! Open Historia — made worlds: salt flats © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is left of a sea: white to the horizon, broken into pans with rims pushed up, shallow brine that holds the sky, pillars that springs built when there was water, and cubes of salt.
import { settled, skyOf, traces } from "./parts.js";

export default (p) => {
  const wind = p.span(0, 360), brine = p.pick([["#3f9c98", [0.16, 0.05, 0.06]], ["#5a96a8", [0.17, 0.07, 0.04]], ["#7a9a78", [0.12, 0.05, 0.11]]]), earth = p.pick(["#b08a62", "#a87e6a", "#b3966a"]), say = {
    name: "Salt flats", seed: p.seed, base: 1.0, skins: ["salt", "plates", "rock", "sand"], sea: { at: 0, colour: brine[0], drink: brine[1], foam: "#f4f0e4" }, own: { look: "dry", drift: "#fffaf0", blows: [wind, 0.5] },
    sky: skyOf(p, { high: [18, 30], strong: 4.3, far: 9500, deep: 260, haze: "#e6d9c4", top: "#4f7f9c", shade: ["#a8c4dc", "#d8c8a8", 0.9] }),
    land: [{ shape: "rolling", high: 1.5, wide: 420, turns: 3 }, { shape: "mesas", high: p.span(90, 170), wide: p.span(2100, 3000), from: p.span(0.60, 0.635), ledges: 4 }, { shape: "pieces", wide: p.span(9, 15), rim: 0.24, edge: 0.75, odd: 0.05, slope: 1.2 }, { shape: "craters", every: 230, wide: [9, 34], deep: 0.13, chance: 0.4, floor: 0.8 }],
    ground: [{ skin: "salt", colours: ["#d9d0bd", "#f4efe2"], wide: 140 }, { skin: "salt", colours: ["#cdb699", "#dfcfb4"], patch: [420, 0.52, 0.68], much: 0.7 }, { skin: "salt", colours: ["#f4efe4", "#fffdf6"], where: [2, "seam"], much: 0.8 }, { skin: "sand", colours: [earth, "#cfb48c"], above: [7, 22], wide: 60 }, { skin: "rock", colours: ["#93684a", "#d9b48c"], above: [5, 12], steep: [0.14, 0.30], bands: 5 }, { skin: "salt", colours: ["#a9c6b8", "#d2dccb"], below: [0.35, -0.1], much: 0.8 }],
    dyes: { salt: ["#d9c8a8", "#fffaf0"] }, grows: [
      { net: "tall", shape: "tufa", kinds: 2, every: 84, above: [0.2, 6], level: 0.4, patch: [300, 0.56, 0.62], size: [2.5, 9], sink: 0.02, chance: 0.8 }, { net: "tall", shape: "halite", kinds: 2, every: 15, above: [-0.4, 6], level: 0.5, patch: [120, 0.55, 0.64], size: [0.3, 1.3], sink: 0.2, chance: 0.6 },
      { net: "mid", shape: "halite", kinds: 2, every: 5, above: [-0.4, 6], level: 0.6, patch: [36, 0.52, 0.64], size: [0.07, 0.34], sink: 0.2, chance: 0.7 }, { net: "tall", shape: "crag", kinds: 3, every: 30, above: [7, 300], level: 0.6, size: [0.5, 3], sink: 0.3, tints: ["#a87c58", "#c39a70"], chance: 0.4 }, { net: "low", shape: "pebble", kinds: 2, every: 1.6, above: [0, 6], patch: [16, 0.5, 0.64], size: [0.02, 0.09], sink: 0.1, tints: ["#fbf4e6", "#d8c6a4"], chance: 0.5 },
    ],
    weather: { kind: "dust", many: 700, colour: "#fff4e0", wind: [wind, 3.5] },
  };
  return settled(say, p, [{ shape: "tufa1", near: [34, 54], size: [9, 13], level: 0.3, sink: 0.02 }, { shape: "tufa0", near: [44, 74], size: [6, 9], level: 0.3, part: 26 }, { shape: "tufa1", near: [60, 110], size: [5, 9], level: 0.3, part: 40 }, { shape: "halite0", near: [9, 17], size: [0.7, 1.1], level: 0.3, sink: 0.12, part: 36 }, ...traces(p, "#cfc2a8")]);
};
