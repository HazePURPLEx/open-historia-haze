/*! Open Historia — what is built, drawn on the land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The tiles a province's character is drawn with over its country's colour (runtime/provinces.js provinceCharacter;
// the map redesign): dark, half-clear ink, so the colour beneath still reads.
//   industrial   diagonal hatching, like a works drawn on a staff map
//   fortified    a cross-hatch, the old mark for fortified ground
//   urban        a close grid of dots, the built-up town
// Raw RGBA pictures for MapLibre's addImage, as the ice's are (mapPatterns.js). Import-free.

export const PROVINCE_PATTERN_SIZE = 16;
export const provincePatternId = (character) => `province-${character}`;
const INK = [8, 10, 14];

const tile = (size = PROVINCE_PATTERN_SIZE) => ({ width: size, height: size, data: new Uint8Array(size * size * 4) });
const ink = (image, x, y, alpha) => {
  const at = ((((y % image.height) + image.height) % image.height) * image.width + (((x % image.width) + image.width) % image.width)) * 4;
  image.data[at] = INK[0];
  image.data[at + 1] = INK[1];
  image.data[at + 2] = INK[2];
  image.data[at + 3] = Math.max(image.data[at + 3], alpha);
};

export const provincePattern = (character) => {
  const image = tile();
  const size = image.width;
  if (character === "industrial") {
    // Two diagonal strokes a tile, a pixel and a half wide: seamless at the edges.
    for (let i = 0; i < size; i += 1) for (const offset of [0, size / 2]) { ink(image, i, i + offset, 120); ink(image, i + 1, i + offset, 60); }
  } else if (character === "fortified") {
    for (let i = 0; i < size; i += 1) {
      ink(image, i, i, 125); ink(image, i + 1, i, 55);
      ink(image, i, size - 1 - i, 125); ink(image, i + 1, size - 1 - i, 55);
    }
  } else if (character === "urban") {
    for (let y = 2; y < size; y += 5) for (let x = 2; x < size; x += 5) { ink(image, x, y, 150); ink(image, x + 1, y, 110); ink(image, x, y + 1, 110); ink(image, x + 1, y + 1, 90); }
  } else {
    return null;
  }
  return image;
};
