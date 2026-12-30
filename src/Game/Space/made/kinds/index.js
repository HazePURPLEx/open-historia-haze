/*! Open Historia — made worlds: the kinds of empty worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the names world/worldTypes.js gives them.
import ourMoon from "./ourMoon.js";
import mercury from "./mercury.js";
import venus from "./venus.js";
import mars from "./mars.js";
import ceres from "./ceres.js";
import titan from "./titan.js";
import titania from "./titania.js";
import triton from "./triton.js";
import pluto from "./pluto.js";
import amberMoon from "./amberMoon.js";
import scorchedMoon from "./scorchedMoon.js";
import struckMoon from "./struckMoon.js";
import furrowedMoon from "./furrowedMoon.js";
import dyedMoon from "./dyedMoon.js";
import blackBasalt from "./blackBasalt.js";
import blackCrust from "./blackCrust.js";
import blueGlaciers from "./blueGlaciers.js";
import copperHills from "./copperHills.js";
import crackedShell from "./crackedShell.js";
import crateredPlains from "./crateredPlains.js";
import darkShores from "./darkShores.js";
import darkWater from "./darkWater.js";
import deepBlue from "./deepBlue.js";
import dirtyIce from "./dirtyIce.js";
import dryPlains from "./dryPlains.js";
import frozenPlains from "./frozenPlains.js";
import greenWater from "./greenWater.js";
import halfDark from "./halfDark.js";
import halfMelted from "./halfMelted.js";
import ironPlains from "./ironPlains.js";
import layeredCanyons from "./layeredCanyons.js";
import mild from "./mild.js";
import redDesert from "./redDesert.js";
import redSoil from "./redSoil.js";
import riversOfFire from "./riversOfFire.js";
import saltFlats from "./saltFlats.js";
import slate from "./slate.js";
import snowball from "./snowball.js";
import sulphur from "./sulphur.js";
import turquoise from "./turquoise.js";
import yellowSands from "./yellowSands.js";

export const KINDS = Object.freeze({
  "rivers of fire": riversOfFire, "blue glaciers": blueGlaciers, "salt flats": saltFlats, "yellow sands": yellowSands, "grey-blue slate": slate, "green water": greenWater,
  "red desert": redDesert, "cratered plains": crateredPlains, "copper hills": copperHills, "layered canyons": layeredCanyons, "black basalt": blackBasalt, "iron plains": ironPlains,
  snowball, "cracked shell": crackedShell, "frozen plains": frozenPlains, "dirty ice": dirtyIce, "dark water": darkWater, sulphur,
  "a black crust": blackCrust, "half melted": halfMelted, "half dark, half bright": halfDark, mild, "red soil": redSoil, "dry plains": dryPlains, "dark shores": darkShores, "deep blue": deepBlue, turquoise,
  "amber moon": amberMoon, "scorched moon": scorchedMoon, "struck moon": struckMoon, "furrowed moon": furrowedMoon, "dyed moon": dyedMoon,
  // Round our own Sun each has its own, by the name of the place he goes to (runtime/space/places.js). Callisto is a struck moon.
  moon: ourMoon, mercury, venus, mars, ceres, saturn: titan, uranus: titania, neptune: triton, pluto, jupiter: struckMoon,
});
