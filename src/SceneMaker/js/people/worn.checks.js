// For the tests: a head's form as it is worn in the game. One whose skin is no human's is always put together on the shared mesh (mixes.js wornMix), the others are as they were made.
import { openPack } from "./data.js"; import { mixShape } from "./mixed.js"; import { wornMix } from "./mixes.js";
export const wornData = async ({ key, who }) => (wornMix(key) ? mixShape(await openPack(`shared.${who}.bin`), await openPack(`${key}.mix.bin`), {}) : openPack(`${key}.head.bin`));
