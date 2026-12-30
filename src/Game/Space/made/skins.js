/*! Open Historia — made worlds: real surfaces, for whatever stands there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One picture (scripts/space-age/made-worlds/skins.py): a row for each surface, and in it four grey squares: how it leans, how light it is, how high it lies.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from "three";

export const SKINS = Object.freeze(["sand", "grass", "rock", "gravel", "stone", "plaster", "wood", "bark", "cloth", "snow", "ice", "salt", "plates", "crust", "slate"]);
/** How many metres of the world one picture of it covers. */
export const WIDE = Object.freeze({ sand: 2.6, grass: 2.0, rock: 5.5, gravel: 2.8, stone: 2.4, plaster: 3.2, wood: 1.5, bark: 1.4, cloth: 0.9, snow: 7, ice: 8, salt: 7, plates: 6, crust: 9, slate: 5 });
const made = (data, size) => { const t = new DataArrayTexture(data, size, size, SKINS.length); t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 6; t.needsUpdate = true; return t; };
/** Even everywhere, until the picture is there (or if it never comes). */
export const evenSkins = () => made(new Uint8Array(4 * SKINS.length).fill(128), 1);
/** `url`: where the picture lies, or the picture itself as a Blob. */
export const loadSkins = async (url) => {
  const picture = await createImageBitmap(typeof url === "string" ? await (await fetch(url)).blob() : url), size = picture.width / 4, c = new OffscreenCanvas(picture.width, size).getContext("2d", { willReadFrequently: true }), out = new Uint8Array(size * size * 4 * SKINS.length);
  for (let n = 0; n < SKINS.length; n += 1) { c.drawImage(picture, 0, -n * size); const from = new Uint32Array(c.getImageData(0, 0, size * 4, size).data.buffer); for (let y = 0; y < size; y += 1) for (let k = 0; k < 4; k += 1) for (let x = 0, a = (y * 4 + k) * size, o = (n * size + y) * size * 4 + k; x < size; x += 1, a += 1, o += 4) out[o] = from[a] & 255; if (n % 2) await new Promise((go) => { setTimeout(go, 0); }); }
  picture.close(); return made(out, size);
};
