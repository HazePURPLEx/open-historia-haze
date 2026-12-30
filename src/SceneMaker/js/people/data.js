// Opens the people's packed files: gzip of [length][json][arrays]; whole numbers kept as differences, low bytes then high bytes.
const T = { u8: Uint8Array, i8: Int8Array, u16: Uint16Array, f32: Float32Array };
const un = (z) => (z >>> 1) ^ -(z & 1);

// A head made on the shared mesh (tools/scene-maker-heads/blend, made) has its triangles and its places on the picture in common with every other one of them: they are in the file of that mesh alone (`meta.mesh`), and each head gets its own copy.
const COMMON = ["uv", "I"], meshes = new Map();
const meshOf = (url, name, onBytes) => {
  const at = String(url).replace(/[^/]*$/, `${name}.bin`);
  if (!meshes.has(at)) meshes.set(at, openPack(at, onBytes).then((S) => Object.fromEntries(COMMON.map((k) => [k, S[k]]))).catch((e) => { meshes.delete(at); throw e; }));
  return meshes.get(at);
};

export const openPack = async (url, onBytes) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const packed = new Uint8Array(await res.arrayBuffer());
  onBytes?.(packed.length);
  // a server that unpacks .bin by itself gives the plain bytes
  const plain = packed[0] === 0x1f && packed[1] === 0x8b
    ? new Uint8Array(await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())
    : packed;
  const n = new DataView(plain.buffer, plain.byteOffset).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(plain.subarray(4, 4 + n)));
  const base = 4 + n, out = { meta: head.meta };
  for (const e of head.arrays) {
    const at = base + e.o, count = e.shape.reduce((a, b) => a * b, 1), b = plain.subarray(at, at + e.len);
    if (e.m === "raw") { out[e.n] = new T[e.t](b.slice().buffer); continue; }
    if (e.m === "tri") {
      const a = new Uint32Array(count);
      for (let i = 0, v = 0; i < count; i++) a[i] = v += un(b[i] | (b[i + count] << 8) | (e.b === 3 ? b[i + 2 * count] << 16 : 0));
      out[e.n] = a; continue;
    }
    const rows = e.shape[0], k = count / (rows || 1), a = e.s ? new Float32Array(count) : new Int32Array(count), s = e.s || 1;
    for (let c = 0, p = 0; c < k; c++) for (let i = 0, v = 0; i < rows; i++, p++) { v += un(b[p] | (b[p + count] << 8)); a[i * k + c] = v * s; }
    out[e.n] = a;
  }
  if (head.meta?.mesh) { const S = await meshOf(url, head.meta.mesh, onBytes); for (const k of COMMON) out[k] ??= S[k].slice(); }
  return out;
};

/** The later sliders (`{who}.faces.bin`, `{who}.faces-hand.bin`) put with the body they belong to. Each is one more end: it
    goes from its middle (`from`) as far as `per`. They move the skin of the head; only what is `always` there (her neck, made a
    little shorter) moves bones too. */
export const withFaces = (data, faces) => {
  if (!faces?.meta?.ends) return data; const { meta } = data, at = meta.ends.length, none = meta.radii.map(() => 0), thin = Object.values(meta.girth).map((g) => g.map(() => 0));
  const nj = data.joints.length, joints = new Float32Array((at + faces.meta.ends.length) * nj); joints.set(data.jointEnds); data.jointEnds = joints;
  faces.meta.ends.forEach(({ land, eyes, bones = {}, ...e }, i) => {
    for (const [b, [head, tail]] of Object.entries(bones)) { joints[(at + i) * nj + b * 6 + 1] = head; joints[(at + i) * nj + b * 6 + 4] = tail; }
    meta.ends.push(e); meta.radiiEnds.push(none); meta.girthEnds.push(thin); for (const [k, l] of Object.entries(meta.land)) l.ends.push(land[k] ?? [0, 0, 0]); for (const w of ["left", "right"]) meta.eyes[w].ends.push(eyes[w]);
    data[`m${at + i}i`] = faces[`m${i}i`]; data[`m${at + i}d`] = faces[`m${i}d`];
  }); for (const k of ["lidUL", "lidDL", "lidUR", "lidDR", "lashOn", "apart"]) if (faces[k]) data[k] = faces[k];   // (where the lids' edges are: lids.js)
  if (faces.nose) { data.headPart = data.headPart.slice(); for (const i of faces.nose) data.headPart[i] = 1; } return data;   // (inside the nostrils it is as dark as inside the mouth)
};

/** A picture holding four grey pictures (top left, top right, bottom left, bottom right) becomes one RGBA array. */
export const openQuads = async (url, onBytes) => {
  const blob = await (await fetch(url)).blob();
  onBytes?.(blob.size);
  const bmp = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const W = bmp.width, S = W / 2;
  const cv = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(W, W) : Object.assign(document.createElement("canvas"), { width: W, height: W });
  const cx = cv.getContext("2d", { willReadFrequently: true });
  cx.drawImage(bmp, 0, 0); bmp.close();
  const d = new Uint32Array(cx.getImageData(0, 0, W, W).data.buffer), n = S * S, out = new Uint32Array(n);   // (a whole corner at a time: red is the lowest byte)
  for (let y = 0, o = 0; y < S; y++) { let a = y * W, b = (y + S) * W; for (const end = o + S; o < end; o++, a++, b++) out[o] = (d[a] & 255) | ((d[a + S] & 255) << 8) | ((d[b] & 255) << 16) | (d[b + S] << 24); }
  return { data: new Uint8Array(out.buffer), size: S };
};

/** Where make-up goes on it: the edges of its eyes and lips (tools/scene-maker-heads/rims.py), and how light the lips are. Without that file it can wear none. */
export const openRims = (at, key, onBytes) => openPack(`${at}${key}.rims.bin`, onBytes).then(({ rims, sight, meta }) => ({ rims, lit: meta.lit, ...(sight && { sight, irises: meta.irises }) }), () => ({}));
/** The points of a picture as they are, for the graphics card: nothing of their colours is changed on the way. One that is made already stays as it is. */
export const bitmapOf = (from) => (typeof ImageBitmap === "function" && from instanceof ImageBitmap ? from : createImageBitmap(from, { colorSpaceConversion: "none", premultiplyAlpha: "none" }));
