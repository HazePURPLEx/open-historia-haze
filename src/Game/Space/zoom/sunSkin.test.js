/*! Open Historia — the skin of the stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { createOddSuns, ODD_SUNS } from "./oddSuns.js";
import { drawnOnce, createCoat, WORN } from "./sunCoat.js";
import { fireOf, LIGHT } from "./sky.js";
import { BOILS, skinNumbers, SUN_KINDS, sunTile, tileThere, wholeTile } from "./sunSkin.js";
import { createSun } from "../fly/system/sun.js";

test("every kind of star has a skin of its own", () => { for (const look of Object.keys(LIGHT)) assert.ok(SUN_KINDS[look], look); for (const look of Object.keys(ODD_SUNS)) assert.ok(SUN_KINDS[look], look); });
test("the picture of it goes on at its other side, and is there a little later, the same for all", async () => {
  const data = wholeTile(), side = Math.sqrt(data.length / 4), at = (x, y, k) => data[(y * side + x) * 4 + k]; let seam = 0, inside = 0;
  for (let n = 0; n < side; n += 1) for (const k of [0, 1, 3]) { seam += Math.abs(at(0, n, k) - at(side - 1, n, k)) + Math.abs(at(n, 0, k) - at(n, side - 1, k)); inside += Math.abs(at(200, n, k) - at(201, n, k)) + Math.abs(at(n, 200, k) - at(n, 201, k)); } assert.ok(seam < inside * 1.8, `${seam} against ${inside}`);
  const its = sunTile(), first = its.value; assert.equal(first.image.width, 1); assert.equal(sunTile(), its); for (let n = 0; n < 400 && its.value === first; n += 1) await new Promise((done) => { setTimeout(done, 25); }); assert.equal(its.value.image.width, side); assert.deepEqual(Buffer.compare(Buffer.from(its.value.image.data), Buffer.from(data)), 0);
});
test("no star has a loop that Windows' compiler would write out, and none asks for the picture without its size", () => {
  const suns = createOddSuns(0), one = fireOf("giant"), ball = createSun(1, [1, 1, 1], "white"), texts = [BOILS, WORN, one.sheet.material.fragmentShader, one.m.fragmentShader, ball.shell.material.fragmentShader, ball.fire.material.fragmentShader]; for (const look of Object.keys(ODD_SUNS)) suns.draw({ look, x: 0, y: 0, px: 20, w: 100, h: 100, much: 1, seconds: 0 }); suns.group.traverse((it) => { if (it.material) texts.push(it.material.fragmentShader); });
  assert.equal(texts.length, 6 + Object.keys(ODD_SUNS).length + 1); for (const text of texts) { for (const [loop] of text.matchAll(/for \(int[^{]*/g)) assert.match(loop, /\+ still/); assert.doesNotMatch(text, /texture2D\(tile|texture\(tile|\$\{/); } suns.dispose(); one.dispose(); ball.dispose();
});
test("each star close by is made as the kind it is", () => { for (const file of ["../fly/system/picture.js", "../fly/system/starPicture.js"]) assert.match(fs.readFileSync(new URL(file, import.meta.url), "utf8"), /createSun\([^\n]*(one\.light : undefined|one\.look)\)/); });
test("a star's skin is drawn once, a piece at a time, and again only for another star or a wider one", () => {
  const skin = skinNumbers(), coat = createCoat(skin), drawn = []; let to = null; skin.wear("giant", 3);
  const renderer = { autoClear: true, getRenderTarget: () => to, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0, initRenderTarget: () => {}, setRenderTarget: (next) => { to = next; }, render: () => { drawn.push([to.width, to.scissor.z * to.scissor.w, to.texture.generateMipmaps]); } }, pictures = (n, px) => { drawn.length = 0; for (let k = 0; k < n; k += 1) coat.dress(renderer, px); return drawn.length; };
  assert.equal(pictures(1, 100), 6); assert.ok(coat.uniforms.coat.value); assert.equal(coat.uniforms.face.value, 64); assert.equal(pictures(6, 100), 6); assert.equal(coat.uniforms.face.value, 256); assert.deepEqual(drawn.map((one) => one[2]), [false, false, false, false, false, true]); assert.equal(pictures(9, 100), 0);
  assert.equal(pictures(1, 900), 1); assert.equal(coat.uniforms.face.value, 256); assert.equal(pictures(40, 900), 23); assert.equal(coat.uniforms.face.value, 1024); assert.ok(drawn.every(([, dots]) => dots <= 512 * 512)); assert.equal(pictures(9, 400), 0); assert.equal(pictures(9, 20), 6); assert.equal(coat.uniforms.face.value, 128);
  skin.wear("giant", 4); assert.equal(pictures(1, 20), 6); assert.equal(to, null); assert.equal(renderer.autoClear, true); coat.dispose();
  // (For a picture that is drawn only once all of it is laid down at once.)
  const fresh = createCoat(skin); drawnOnce(() => { fresh.dress(renderer, 400); }); assert.equal(fresh.uniforms.face.value, 1024); fresh.dispose();
});
test("whoever draws a star only once can wait for its picture", async () => { await tileThere(); assert.equal(sunTile().value.image.width, 512); });
