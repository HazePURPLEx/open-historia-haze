/*! Open Historia — made worlds: a street's file, opened © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. bake.py writes each piece column after column, every number as its step from the one before, and packs the whole (a third of the size). This puts it back as the graphics card reads it.
const BLOCKS = [[3, 2], [2, 1], [4, 1], [4, 1], [4, 1], [2, 2]]; // (how many numbers a point has, and of how many bytes: place, sway and kind, way, colour, light, place on the pane)
/** What the file says of itself, and where its pieces begin. */
export const headOf = (file) => { const long = new Uint32Array(file, 0, 1)[0]; return { say: JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, long))), from: 4 + long }; };
/** `file`: the unpacked bytes, changed in place. */
export const opened = (file) => {
  const bytes = new Uint8Array(file), { say, from } = headOf(file);
  for (const { at, many, count } of say.parts) {
    let start = from + at; for (const [each, wide, n] of [...BLOCKS.map(([a, b]) => [a, b, many]), [1, 2, count]]) {
      const size = n * each * wide, was = bytes.slice(start, start + size), to = wide === 2 ? new Uint16Array(file, start, n * each) : new Uint8Array(file, start, size), high = n * each;
      for (let k = 0; k < each; k += 1) { let now = 0; for (let i = 0, from = k * n, put = k; i < n; i += 1, from += 1, put += each) { now += wide === 2 ? was[from] | (was[from + high] << 8) : was[from]; to[put] = now; } }
      start += size;
    }
  }
  return file;
};
/** From what the server sent, still as it was packed: `opened` puts it back. */
export const whole = async (got) => { if (!got.ok) throw new Error(`street: ${got.status}`); return new Response(got.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); };
