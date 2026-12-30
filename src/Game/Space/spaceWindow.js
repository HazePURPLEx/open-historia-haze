/*! Open Historia — what is outside a ship's window, as a picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The stars, and the world he is over, lit from one side: its own maps where the game has them, else the skin its globe has (globes.js, world/worldSkin.js),
// a giant as it is from space. On his way there is only a small one, where he comes from or where he is going. Drawn once, on a canvas of its own, a few rows at
// a time so that nothing waits for it.
import { placeAt } from "../../runtime/space/places.js";
import { sameDice } from "../../runtime/space/age/galaxyShape.js";
import { between } from "./ground/laidOut.js";
import { AIR, airOf, ballOf, LEAN, SKIN_KEYS, skinOf } from "./globes.js";
import { homeBars, typeOf } from "./world/worldTypes.js";
import { barsNow, rimOf } from "./world/worldLook.js";
import { FILES, loadGiantSkin, loadMaps } from "./world/worldMaps.js";
import { skinning } from "./world/worldSkin.js";
import { earthMaps } from "./zoom/earthMaps.js";
import { finished } from "./world/moltenMaps.js";
import { madeMaps } from "./zoom/madeMaps.js";

const TINTS = ["#ffffff", "#ffffff", "#dfe9ff", "#ffeccf", "#ffd9b8"];
const starsOn = (brush, w, h) => { const dice = sameDice(77); brush.fillStyle = "#04060a"; brush.fillRect(0, 0, w, h); for (let n = 0; n < 2600; n += 1) { const big = dice() ** 9, r = 0.5 + big * 1.9; brush.globalAlpha = 0.25 + 0.75 * dice() ** 2; brush.fillStyle = TINTS[Math.floor(dice() * TINTS.length)]; brush.beginPath(); brush.arc(dice() * w, dice() * h, r, 0, 7); brush.fill(); } brush.globalAlpha = 1; };
function* skinSlowly(key) { let given = null; const w = 1024, h = 512; for (let row = 0; row < h; row += 4) { given = skinOf(key, { w, h, given, row, end: row + 4 }); yield; } return given; }
// { skin, air, lean } of a world as it looks now. `bars`: 0 to 100, or null for a world nobody can change.
const looks = async (place, bars, home) => {
  const it = placeAt(place), key = place;
  if (place === "earth") { const maps = await earthMaps((await loadMaps("mars")).clouds); return { skin: await between(skinning(maps, "earth", barsNow([100, 100, 100, 100]), 768, 384)), air: AIR.earth, lean: LEAN.earth }; }
  if (it?.star && it.kind === "giant") { const { globe } = typeOf(it); return { skin: await loadGiantSkin(globe) || await between(skinSlowly(globe)), air: airOf(globe), lean: -12 }; }
  if (it?.star) { const { clouds } = await loadMaps("mars"), maps = await finished(it.key, await between(madeMaps({ ...it, home }, 512, 256))), now = homeBars(home)?.far || barsNow(bars || it.bars); return { skin: await between(skinning({ ...maps, clouds }, place, now, 768, 384, home)), air: rimOf(now), lean: -12 }; }
  if (FILES[place] && bars) return { skin: await between(skinning(await loadMaps(place), place, barsNow(bars), 768, 384)), air: rimOf(barsNow(bars)), lean: LEAN[place] ?? -12 };
  return { skin: await between(skinSlowly(SKIN_KEYS.includes(key) ? key : "ice")), air: AIR[key] || null, lean: LEAN[key] ?? -12 };
};
/** `place`: the world out there ("" for none), `bars`: how green it is, `home`: how it looks as the home of a people he has met, `far`: true where it is a long way off yet. Gives { image, wide, rim }. */
export const spaceWindow = async ({ place = "", bars = null, far = false, home = "" } = {}, { w = 2048, h = 820 } = {}) => {
  const image = document.createElement("canvas"); image.width = w; image.height = h; const brush = image.getContext("2d"); starsOn(brush, w, h);
  const it = place ? await looks(place, bars, home).catch((error) => { console.warn("window", error); return null; }) : null;
  if (it) {
    // (Over it, its edge fills the lower half of the window from one side to the other, as from a low orbit.)
    const r = Math.round(h * (far ? 0.055 : 0.62)), ball = ballOf(it.skin, r, { sun: [-0.62, 0.55, 0.56], spin: 0.12, lean: it.lean, air: it.air }), own = document.createElement("canvas"); own.width = own.height = ball.size;
    own.getContext("2d").putImageData(new ImageData(ball.data, ball.size, ball.size), 0, 0); const x = w * (far ? 0.40 : 0.56), y = h * (far ? 0.40 : 0.86); brush.drawImage(own, Math.round(x - ball.size / 2), Math.round(y - ball.size / 2));
  }
  return { image, wide: 100, rim: "#cfdcf2" };
};
