/*! Open Historia — made worlds: the kinds of empty worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the names world/worldTypes.js gives them.
import blackBasalt from "./blackBasalt.js";
import blueGlaciers from "./blueGlaciers.js";
import copperHills from "./copperHills.js";
import crackedShell from "./crackedShell.js";
import crateredPlains from "./crateredPlains.js";
import darkWater from "./darkWater.js";
import dirtyIce from "./dirtyIce.js";
import frozenPlains from "./frozenPlains.js";
import greenWater from "./greenWater.js";
import ironPlains from "./ironPlains.js";
import layeredCanyons from "./layeredCanyons.js";
import redDesert from "./redDesert.js";
import riversOfFire from "./riversOfFire.js";
import saltFlats from "./saltFlats.js";
import slate from "./slate.js";
import snowball from "./snowball.js";
import sulphur from "./sulphur.js";
import yellowSands from "./yellowSands.js";

export const KINDS = Object.freeze({
  "rivers of fire": riversOfFire, "blue glaciers": blueGlaciers, "salt flats": saltFlats, "yellow sands": yellowSands, "grey-blue slate": slate, "green water": greenWater,
  "red desert": redDesert, "cratered plains": crateredPlains, "copper hills": copperHills, "layered canyons": layeredCanyons, "black basalt": blackBasalt, "iron plains": ironPlains,
  snowball, "cracked shell": crackedShell, "frozen plains": frozenPlains, "dirty ice": dirtyIce, "dark water": darkWater, sulphur,
});
