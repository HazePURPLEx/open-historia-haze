/*! Open Historia — made worlds in the game: the air of a world of another star © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game has its own sum for the sky (walk/air.js): how much air there is, where the sun stands, how late it is. Of a description it takes the two colours of thin, dusty air, low over the land and
// high up, and how far one sees through it. Where the air is as thick as ours the sky stays the game's blue, and only what hangs low in it is the description's.
import { Color } from "three";
import { step } from "../noise.js";

// (How much of the haze over a city is left where he can see for fifty kilometres: land/scene.js CLEARER. A description says after how many metres two thirds of what he looks at is haze.)
const CLEARER = 0.4, NEAREST = 4000;
/** `all`: airOf()'s; `say`: which.js. */
export const madeAir = (all, say) => {
  const { sky } = say, { airy } = all; if (!say.whole || !sky?.rim || sky.airless) return; const thin = 1 - step(0.3, 0.9, airy.value.x);
  const low = new Color(sky.rim), high = new Color(sky.top);
  // (Its own picture is made brighter afterwards than the game's is; and the dust it is full of gives some of its colour to all of the sky.)
  all.dustLow.value.copy(low).multiplyScalar(1.75); all.dustHigh.value.copy(high.lerp(low, 0.2)).multiplyScalar(1.25); all.halo.value.lerp(new Color(sky.warm), 0.8);
  airy.value.z += (1 / (Math.max(NEAREST, sky.far) * CLEARER * (1 + 0.6 * (1 - airy.value.x))) - airy.value.z) * thin;
};
