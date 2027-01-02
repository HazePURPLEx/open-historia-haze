/*! Open Historia — how a colony grows: the same land as its world turns green © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: for pictures. The stages are the game's own (runtime/space/age/green.js): dead, thin air, first rain, green, a second Earth. The land never changes, only what covers it, the water in its valleys and the sky over it; the stone stays red.
import land from "../../../../../src/Game/Space/made/worlds/colony-street.js";

/** How high the sea stands once there is one. What is built keeps clear of it from the first day on. */
export const SEA = -13;
// (Every shape gets its own chance by its place in the list. The empty ones in front only move the valleys' place on: here they pass beside the town, not through its middle.)
const VALLEYS = [...Array(22).fill({ shape: "crack", deep: 0, wide: 1, from: [9e5, 9e5], to: [9e5 + 1, 9e5] }), { shape: "canyons", deep: 46, wide: 2300, broad: 0.085 }], RED = [["#a0563a", "#d8a47c"], ["#8e4a32", "#c08460"]];
/** What is different at each stage. `bank`: the soil of slopes people made; `above`, `low`: the sky in windows and glass; `woods`: how thick trees stand; `open`: no glass is needed any more. */
const STAGES = {
  dead: { bank: ["#bb7c52", "#cf9566"], above: [0.20, 0.17, 0.20], low: [0.62, 0.36, 0.22], woods: 0 },
  rain: { bank: ["#9c6040", "#a87450"], above: [0.24, 0.30, 0.38], low: [0.66, 0.52, 0.40], woods: 0, top: "#5b7896", rim: "#d9bd9c", warm: "#ffe0b8", shade: ["#a4b4cc", "#9a6a52", 1.05], clouds: { many: 40, high: [700, 1500], wide: [500, 1700], tall: 0.4 }, deep: 300, water: { colour: "#4d6a6c", drink: [0.20, 0.11, 0.11], foam: "#efe9de" },
    ground: [{ skin: "sand", colours: ["#8d4a30", "#b87850"], wide: 110 }, { skin: "gravel", colours: ["#6e3322", "#965238"], patch: [330, 0.52, 0.66], much: 0.8 }, { skin: "grass", colours: ["#6a5f34", "#857242"], above: [1, 3], patch: [210, 0.50, 0.66], much: 0.55 }, { skin: "grass", colours: ["#56602f", "#75753c"], below: [13, 4], patch: [90, 0.36, 0.56], much: 0.85 }] },
  green: { bank: ["#6d6a38", "#8a7a46"], above: [0.24, 0.40, 0.58], low: [0.70, 0.68, 0.60], woods: 0.45, top: "#4680b4", rim: "#c9d2cc", far: 7000, warm: "#fff0d0", shade: ["#b0c6dc", "#8a8458", 1.1], clouds: { many: 32, high: [800, 1600], wide: [500, 1800], tall: 0.4 }, deep: 300, water: { colour: "#3f7478", drink: [0.20, 0.09, 0.09], foam: "#f2f6f0" },
    ground: [{ skin: "sand", colours: ["#94543a", "#bd8258"], wide: 110 }, { skin: "grass", colours: ["#6f7238", "#98904e"], above: [0.6, 2], patch: [420, 0.36, 0.54], much: 0.9 }, { skin: "grass", colours: ["#4f6030", "#737c3e"], above: [0.8, 2.4], patch: [240, 0.46, 0.62], much: 0.85 }] },
  earth: { bank: ["#5f6c34", "#7c8044"], above: [0.24, 0.45, 0.70], low: [0.74, 0.78, 0.76], woods: 1, open: true, top: "#2f74b8", rim: "#a8cae2", far: 9000, warm: "#fff4da", shade: ["#b6d0ea", "#808a58", 1.15], clouds: { many: 30, high: [900, 1700], wide: [500, 1700], tall: 0.4 }, deep: 320, water: { colour: "#2c7486", drink: [0.20, 0.07, 0.06], foam: "#ffffff" },
    ground: [{ skin: "grass", colours: ["#66703c", "#8c9054"], wide: 130 }, { skin: "grass", colours: ["#4c5c30", "#68743e"], patch: [300, 0.44, 0.60], much: 0.85 }, { skin: "grass", colours: ["#9a9350", "#b8a768"], patch: [190, 0.60, 0.70], much: 0.6 }, { skin: "sand", colours: ["#b08058", "#d2aa7c"], below: [2.2, 0.8], much: 0.95 }] },
};
export const stageOf = (name) => STAGES[name];
/** The description of the land at a stage. */
export const landAt = (name) => {
  const it = STAGES[name], own = { ...land, street: undefined, land: [...land.land, ...VALLEYS], plumes: name === "dead" ? land.plumes : [] }; if (!it.water) return own;
  return { ...own, own: undefined, skins: ["sand", "grass", "rock", "gravel"], sea: { at: SEA, ...it.water }, ground: [...it.ground, { skin: "rock", colours: RED[name === "rain" ? 1 : 0], steep: [0.2, 0.34], strata: 12 }], sky: { ...land.sky, top: it.top, rim: it.rim, warm: it.warm, far: it.far || 5600, deep: it.deep, space: 0, through: 0.3, shade: it.shade, clouds: it.clouds, light: { ...land.sky.light, colour: "#fff0dc", strong: 5.2 } } };
};
