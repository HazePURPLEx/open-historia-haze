/*! Open Historia — made worlds: the night of an empty world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is otherwise when the sun is gone (scene.js atHour): on a moon its giant stands full in the sky and lights the ground; elsewhere it is the stars that do, and what air there is keeps a faint glow of its own
// low over the land; where the ground glows, that is the lamp. A kind may give a night of its own instead (`night`). Pure.
import { between, by, SHINE } from "./parts.js";

const DEG = Math.PI / 180, LARGE = 5;
/** `made`: the finished description (parts.js `settled`). */
export const nightOf = (made) => {
  const { sky, own, sea, start, seed } = made, looks = start.turn / DEG, side = seed % 2 ? 1 : -1, giant = sky.heavens.bodies.find((one) => one.wide > LARGE), glows = own?.look === "molten", none = [{ from: [30, looks], colour: "#000000", wide: 0.0001 }];
  // (The giant's own light comes from it, a little higher and from the side, so that things keep a lit face. The sun itself is behind him and under the ground.)
  const lamp = giant ? { colour: between(SHINE[giant.skin.split(":")[0]] || "#b8b0a4", "#ffffff", 0.35), strong: 2.2, from: [Math.min(58, giant.from[0] + 16), giant.from[1] + side * 38] } : glows ? { colour: "#ff8a4a", strong: 1.9, from: [12, looks + side * 48] } : { colour: "#a9bfe8", strong: 1.5, from: [40, looks + side * 62] };
  const heavens = { ...sky.heavens, bright: 1, ...(giant ? { sun: [2, giant.from[1] + 180 - side * 24] } : { sun: [20, looks + 180 - side * 40] }) }, common = { heavens, light: lamp, suns: none, film: { bright: (sky.film?.bright ?? 0.8) * 1.12 }, clouds: null };
  if (sky.airless) return { ...common, shade: [glows ? "#5a3628" : "#53678f", glows ? "#6a2c14" : by(sky.shade[1], 0.5), 0.42] };
  const rim = glows ? "#5e2412" : between(by(sky.rim, 0.16), "#1d3358", 0.62), top = between(by(sky.top, 0.05), "#04060e", 0.5);
  return { ...common, top, rim, warm: rim, fall: 5, space: 0.9, through: 0.95, shade: [glows ? "#6a4030" : between("#4c63a0", by(sky.rim, 0.5), 0.3), glows ? "#7a3216" : by(sky.shade[1], 0.4), 0.62], ...(sea && sea.look !== "lava" ? { sea: { colour: by(sea.colour, 0.22), ...(sea.foam ? { foam: by(sea.foam, 0.3) } : {}) } } : {}) };
};
