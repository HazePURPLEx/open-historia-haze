// The horns, spikes or crest of a head whose face is put together (mixed.js): the shared mesh is too coarse for them, so they are pieces of the head itself (tools/scene-maker-heads/mixing/horns.py), set back on the skull where they grew. Pure.

/** `data`: a head as mixShape or withEars gives it; `S`: the shared mesh; `B`: the head it is, opened by mixShape; `K`: its horns (<head>.horns.bin). Gives the same head with them. Each goes along with the skin it stands on, where another's features moved that. */
export const withHorns = (S, data, B, K) => {
  const first = S.first ??= (() => { const f = new Int32Array(S.at.length / 3).fill(-1); S.place.forEach((p, i) => { if (f[p] < 0) f[p] = i; }); return f; })();
  const n = data.pos.length / 3, k = K.on.length, pos = new Float32Array((n + k) * 3), nor = new Int8Array((n + k) * 3), uv = new Uint16Array((n + k) * 2), dark = new Uint8Array(n + k), I = new Uint32Array(data.I.length + K.I.length); pos.set(data.pos); nor.set(data.nor); nor.set(K.nor, n * 3); uv.set(data.uv); uv.set(K.uv, n * 2); if (data.dark) dark.set(data.dark); I.set(data.I);
  for (let i = 0; i < k; i++) for (let c = 0; c < 3; c++) pos[(n + i) * 3 + c] = K.at[i * 3 + c] + data.pos[first[K.on[i]] * 3 + c] - B.places[K.on[i] * 3 + c];
  for (let t = 0; t < K.I.length; t++) I[data.I.length + t] = K.I[t] + n;
  return { ...data, pos, nor, uv, dark, I, skull: data.skull ?? { I: S.I, many: S.place.length, far: new Uint8Array(0) } };   // (hair and hats lie on the head as if it had none)
};
/** Their pictures (`colour`, `slopes`: ImageData of <head>.horns-c and -n) put into those of the face, `base`, below everything the shared mesh has there. */
export const hornsOn = ({ meta: { row } }, base, { colour, slopes }) => { for (const [to, of] of [[base.colour, colour], [base.slopes, slopes]]) to.data.set(of.data, row * to.width * 4); if (base.scaly) for (let o = row * base.slopes.width * 4 + 3; o < base.slopes.data.length; o += 4) base.slopes.data[o] = 115; };
