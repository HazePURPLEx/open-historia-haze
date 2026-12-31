/*! Open Historia — opens the files of shops, halls and homes, made small by squeeze.py © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every value comes back exactly as it was baked. A file that was never squeezed is given back as it is.
const TWOS = [0, 2, 4, 6, 12, 14, 24, 26], ONES = [8, 9, 10, 11, 16, 17, 18, 19, 20, 21, 22, 23, 28, 29, 30, 31];

/** `file`: an ArrayBuffer as fetched. Gives { head, body, from }: what is written at its beginning, the buffer, and where its parts begin in it. */
export const openFile = async (file) => {
  const first = new Uint8Array(file, 0, 2), raw = first[0] === 0x1f && first[1] === 0x8b ? await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : file;
  const long = new Uint32Array(raw, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, long))); if (!head.squeezed) return { head, body: raw, from: 4 + long };
  const rows = Object.values(head.parts), body = new ArrayBuffer(rows.reduce((all, [, many, , count]) => all + many * 32 + count * 4, 0)), src = new Uint8Array(raw, 4 + long); let s = 0;
  for (const [at, many, second, count] of rows) {
    const twos = new Uint16Array(body, at, many * 16), ones = new Uint8Array(body, at, many * 32), faces = new Uint32Array(body, second, count);
    for (const byte of TWOS) { for (let n = 0, k = byte / 2, v = 0; n < many; n += 1, k += 16) { const z = src[s + n] | (src[s + many + n] << 8); v += (z >> 1) ^ -(z & 1); twos[k] = v; } s += many * 2; }
    for (const byte of ONES) { for (let n = 0, k = byte, v = 0; n < many; n += 1, k += 32) { v += src[s + n]; ones[k] = v; } s += many; }
    for (let n = 0, next = 0; n < count; n += 1) { const point = next - (src[s + n] | (src[s + count + n] << 8) | (src[s + count * 2 + n] << 16)); faces[n] = point; if (point === next) next += 1; } s += count * 3;
  }
  return { head, body, from: 0 };
};
