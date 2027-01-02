/*! Open Historia — made worlds: the furnished rooms behind the windows of its houses © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One picture for each people (scripts/space-age/made-worlds/inside/rooms.py): eight rooms, four in a row, as one sees them from outside, and below them how deep everything in them lies.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, UnsignedByteType } from "three";

export const ROOMS = 8;
/** `url`: where the picture lies. How light goes with how deep: the first three numbers are what is seen, the fourth is how far in. */
export const loadRooms = async (url) => {
  const picture = await createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }), w = picture.width / 4, h = picture.height / 4, c = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true }), out = new Uint8Array(w * h * 4 * ROOMS);
  const read = (n, row) => { c.drawImage(picture, -(n % 4) * w, -(Math.floor(n / 4) + row) * h); return c.getImageData(0, 0, w, h).data; };
  for (let n = 0; n < ROOMS; n += 1) { const seen = read(n, 0), deep = read(n, 2), from = n * w * h * 4; out.set(seen, from); for (let i = 0; i < seen.length; i += 4) out[from + i + 3] = deep[i]; await new Promise((go) => { setTimeout(go, 0); }); }
  picture.close(); const t = new DataArrayTexture(out, w, h, ROOMS); t.format = RGBAFormat; t.type = UnsignedByteType; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
};
