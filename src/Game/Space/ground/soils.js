/*! Open Historia — the colours of each world's ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One set for each place he can settle, as its own pictures show it. `airless`: a black sky and white sunlight until there is air. The greens, the
// beach and the sea are the Earth's, a little changed: they are what he brings.
import { placeAt } from "../../../runtime/space/places.js";

const LIVING = { moss: "#77713a", olive: "#858b48", leaf: "#55753a", beach: "#d8c08e", rime: "#e6ecf4", shoal: "#3fa3a0", deep: "#0b3f63" };
const soil = (dust, sand, rust, cliff, more = {}) => Object.freeze({ ...LIVING, dust, sand, rust, cliff, ...more });
const SOILS = Object.freeze({
  mars: soil("#9c4a28", "#c67a48", "#5a3226", "#6e4433"),
  moon: soil("#77757a", "#a3a09c", "#55555a", "#67666a", { airless: true }),
  mercury: soil("#75695f", "#a4978a", "#544a43", "#695e55", { airless: true }),
  venus: soil("#a8763c", "#d0a060", "#7a5230", "#8a6038"),
  ceres: soil("#5f5b56", "#837e77", "#46433f", "#56524e", { airless: true }),
  jupiter: soil("#685c50", "#8f8274", "#463e37", "#5c5248", { airless: true }),
  saturn: soil("#a06c2c", "#c89448", "#6c4820", "#7e5830"),
  uranus: soil("#86888e", "#b4b8c0", "#62656c", "#767980", { airless: true }),
  neptune: soil("#a89890", "#d4c4ba", "#7c6e68", "#948680", { airless: true }),
  pluto: soil("#8e6c54", "#cdb49a", "#5e4434", "#7a5e4a", { airless: true }),
});
export const soilOf = (place) => SOILS[place] || SOILS[placeAt(place)?.soil] || SOILS.mars;
