/*! Open Historia — made worlds: everything that stands there, handed to the graphics card in one go © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A city is some 150 shapes at a time, each in up to four finenesses. Set up one after the other, and once more for the water's mirror, that is most of what the processor does for a picture. Here all of them lie in one
// heap of points, all that stands there in one picture of numbers, and one call draws the lot (WEBGL_multi_draw; where a browser hasn't got it, one short call for each shape). What it looks like is not changed.
//   piece = heap.piece(net of points)                     a shape in one fineness: { heap, start, count }
//   heap.begins(); heap.adds(list, n) → row number …      the rows (spread.js `ROW`) of all that is drawn
//   heap.draws(pass, piece, first row, how many, reach)    pass: PICTURE, MIRROR or SHADOW
//   heap.ends()
// In the shader (look.js, `MANY`) each point finds its row by itself: the number of the draw gives where its shape's rows begin.
import { BufferAttribute, DataTexture, DynamicDrawUsage, FloatType, InstancedBufferGeometry, Mesh, NearestFilter, RGBAFormat } from "three";

export const PICTURE = 0, MIRROR = 1, SHADOW = 2, LINE = 512, WIDTH = LINE * 3, HEADS = 2;   // (so many rows in a line of the picture; its first lines say where each draw begins)
const POINTS = 160000, CORNERS = 480000, DRAWS = 512, NUMBERS = 4;
/** The number that tells the shader how the picture of numbers is laid out. */
export const TOOK = `uniform highp sampler2D rows_;uniform highp int draws_;
#ifndef GL_ANGLE_multi_draw
uniform highp int draw_;
#define gl_DrawID draw_
#endif
vec4 dyeAt;vec2 sizes;vec4 dyes;vec2 reachOf;
void took(){int d=draws_+gl_DrawID;vec4 h=texelFetch(rows_,ivec2(d%${WIDTH},d/${WIDTH}),0);reachOf=h.yz;int r=int(h.x)+gl_InstanceID,x=(r%${LINE})*3,y=r/${LINE}+${HEADS};dyeAt=texelFetch(rows_,ivec2(x,y),0);vec4 b=texelFetch(rows_,ivec2(x+1,y),0);vec2 c=texelFetch(rows_,ivec2(x+2,y),0).xy;sizes=b.xy;dyes=vec4(b.zw,c);}`;

/** `look`, `shade`: what it is drawn with, and its shadow; `numbers`: { value }: the uniform both know as `rows_`; `lens`: the camera of the picture itself; `row`: how many numbers a row has. */
export const createHeap = ({ renderer, scene, look, shade, numbers, lens, row }) => {
  const gl = renderer.getContext(), many = renderer.extensions.has("WEBGL_multi_draw") ? renderer.extensions.get("WEBGL_multi_draw") : null, heaps = [], passes = [0, 1, 2].map(() => ({ from: 0, by: [], n: 0 })); let high = 16, picture = null, rows = 0, kept = 0, heads = 0, keptHeads = 0;
  const sized = (lines) => { const data = new Float32Array(WIDTH * lines * NUMBERS); if (picture) { data.set(picture.image.data.subarray(0, Math.min(data.length, picture.image.data.length))); picture.dispose(); } high = lines; picture = new DataTexture(data, WIDTH, lines, RGBAFormat, FloatType); picture.minFilter = picture.magFilter = NearestFilter; picture.generateMipmaps = false; picture.needsUpdate = true; numbers.value = picture; };
  sized(high + HEADS);
  // One heap of points: as large as it will ever be from the start, so that a new shape only adds its own.
  const made = (like) => {
    const g = new InstancedBufferGeometry(), own = {}; for (const [key, one] of Object.entries(like.attributes)) { const each = new BufferAttribute(new one.array.constructor(POINTS * one.itemSize), one.itemSize, one.normalized); own[key] = each; g.setAttribute(key, each); } g.setIndex(new BufferAttribute(new Uint32Array(CORNERS), 1)); g.instanceCount = 0;
    const mesh = new Mesh(g, look), it = { g, mesh, own, points: 0, corners: 0, lists: passes.map(() => ({ starts: new Int32Array(DRAWS), counts: new Int32Array(DRAWS), times: new Int32Array(DRAWS), orders: new Float64Array(DRAWS), names: [], n: 0, from: 0, triangles: 0 })) };
    Object.assign(mesh, { frustumCulled: false, matrixAutoUpdate: false, receiveShadow: Boolean(shade), castShadow: Boolean(shade), ...(shade ? { customDepthMaterial: shade } : {}), name: "heap" }); mesh.userData.parts = (camera) => { const list = it.lists[camera === lens ? PICTURE : camera.isOrthographicCamera ? SHADOW : MIRROR]; return list.names.slice(0, list.n).map((name, n) => [name, (list.counts[n] / 3) * list.times[n]]); };
    mesh.onAfterRender = (_, __, camera, ___, material) => drawn(it.lists[camera === lens ? PICTURE : MIRROR], material); mesh.onAfterShadow = (_, __, ___, ____, _____, material) => drawnPart(it.lists[SHADOW], material); scene.add(mesh); heaps.push(it); return it;
  };
  // (A part of what throws shadows, for inPieces.js. Shapes are told apart by their `order`, which stays the same from picture to picture whatever is in view, so that each falls into one part and no other.)
  let low = -Infinity, top = Infinity, ends_ = []; const inPart = (order) => order >= low && order < top;
  const share = (n, of) => {
    if (n < 0) { low = -Infinity; top = Infinity; return; }
    if (!n) { const all = []; let sum = 0; for (const { lists } of heaps) { const list = lists[SHADOW]; for (let k = 0; k < list.n; k += 1) { const much = (list.counts[k] / 3) * list.times[k]; all.push([list.orders[k], much]); sum += much; } } all.sort((a, b) => a[0] - b[0]); ends_ = []; let so = 0; for (const [order, much] of all) { if (so + much / 2 > (sum * (ends_.length + 1)) / of && ends_.length < of - 1) ends_.push(order); so += much; } while (ends_.length < of - 1) ends_.push(Infinity); }
    low = n ? ends_[n - 1] : -Infinity; top = n < of - 1 ? ends_[n] : Infinity;
  };
  // (three.js has set everything up by then, and has itself drawn nothing: `instanceCount` is 0.)
  const drawn = (list, material) => {
    if (!list.n) return; const uniforms = renderer.properties.get(material).currentProgram.getUniforms(); uniforms.setValue(gl, "draws_", list.from);
    if (many) many.multiDrawElementsInstancedWEBGL(gl.TRIANGLES, list.counts, 0, gl.UNSIGNED_INT, list.starts, 0, list.times, 0, list.n); else for (let n = 0; n < list.n; n += 1) { uniforms.setValue(gl, "draw_", n); gl.drawElementsInstanced(gl.TRIANGLES, list.counts[n], gl.UNSIGNED_INT, list.starts[n], list.times[n]); }
    renderer.info.update(list.triangles * 3, gl.TRIANGLES, 1);
  };
  const drawnPart = (list, material) => {
    if (low === -Infinity && top === Infinity) { drawn(list, material); return; } const uniforms = renderer.properties.get(material).currentProgram.getUniforms(); let sum = 0;
    for (let n = 0; n < list.n; n += 1) { if (!inPart(list.orders[n])) continue; let k = n; while (k < list.n && inPart(list.orders[k])) { sum += (list.counts[k] / 3) * list.times[k]; k += 1; }
      if (many) { uniforms.setValue(gl, "draws_", list.from + n); many.multiDrawElementsInstancedWEBGL(gl.TRIANGLES, list.counts, n, gl.UNSIGNED_INT, list.starts, n, list.times, n, k - n); } else { uniforms.setValue(gl, "draws_", list.from); for (; n < k; n += 1) { uniforms.setValue(gl, "draw_", n); gl.drawElementsInstanced(gl.TRIANGLES, list.counts[n], gl.UNSIGNED_INT, list.starts[n], list.times[n]); } } n = k; }
    if (sum) renderer.info.update(sum * 3, gl.TRIANGLES, 1);
  };
  const lines = (from, to) => { for (let y = from; y < to; y += 1) picture.addUpdateRange(y * WIDTH * NUMBERS, WIDTH * NUMBERS); };
  return {
    heaps, /** Only the n-th of so many parts of what throws shadows, or with -1 all of it. */ share, get picture() { return picture; },
    piece(like, name) {
      const points = like.attributes.position.count, corners = like.index.count; let it = heaps.at(-1); if (!it || it.points + points > POINTS || it.corners + corners > CORNERS) it = made(like); const { g, own } = it;
      for (const [key, one] of Object.entries(like.attributes)) { if (!own[key]) continue; own[key].array.set(one.array, it.points * one.itemSize); own[key].addUpdateRange(it.points * one.itemSize, points * one.itemSize); own[key].needsUpdate = true; } const { array } = g.index, from = like.index.array; for (let n = 0; n < corners; n += 1) array[it.corners + n] = from[n] + it.points; g.index.addUpdateRange(it.corners, corners); g.index.needsUpdate = true;
      const got = { it, name, start: it.corners * 4, count: corners }; it.points += points; it.corners += corners; return got;
    },
    /** `still`: what stands there is as it was for the last picture, and only what moves is put anew, after it. */
    begins(still = false) { rows = still ? kept : 0; for (const it of heaps) for (const list of it.lists) { list.n = still ? list.kept || 0 : 0; } void keptHeads; },
    /** What has been put so far stays when the next picture `begins(true)`. */
    stays() { rows = Math.ceil(rows / LINE) * LINE; kept = rows; for (const it of heaps) for (const list of it.lists) list.kept = list.n; lines(HEADS, HEADS + kept / LINE); },
    /** Room for so many rows more; gives the numbers and where in them the first goes: each row has 12, of which `row` are used. */
    room(n) { const need = HEADS + Math.ceil((rows + n) / LINE) + 1; if (need > high) { sized(Math.max(need, high * 2)); } return picture.image.data; }, get rows() { return rows; }, at: (n) => (n + LINE * HEADS) * 12,
    puts(list, from) { const { data } = picture.image, o = (rows + LINE * HEADS) * 12; for (let k = 0; k < row; k += 1) data[o + k] = list[from + k]; rows += 1; },
    draws(pass, { it, name, start, count, order = 0 }, first, times, a, b) { const list = it.lists[pass], n = list.n; if (n >= DRAWS || !times) return; list.starts[n] = start; list.counts[n] = count; list.times[n] = times; list.names[n] = name; list.orders[n] = order; (list.heads ||= new Float32Array(DRAWS * 3)).set([first, a, b], n * 3); list.n = n + 1; },
    ends() {
      heads = 0; const { data } = picture.image; if (rows > kept) lines(HEADS + kept / LINE, HEADS + Math.ceil(rows / LINE));
      for (const it of heaps) for (const list of it.lists) { list.from = heads; list.triangles = 0; for (let n = 0; n < list.n; n += 1) { const o = heads * NUMBERS; data[o] = list.heads[n * 3]; data[o + 1] = list.heads[n * 3 + 1]; data[o + 2] = list.heads[n * 3 + 2]; heads += 1; list.triangles += (list.counts[n] / 3) * list.times[n]; } } if (heads > WIDTH * HEADS) throw new Error(`Too many draws: ${heads}`);
      lines(0, Math.ceil(heads / WIDTH)); picture.needsUpdate = true; for (const it of heaps) it.mesh.visible = it.lists.some((list) => list.n > 0);
    },
    dispose() { for (const { g, mesh } of heaps) { g.dispose(); mesh.removeFromParent(); } picture.dispose(); },
  };
};
