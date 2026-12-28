/*! Open Historia — reading one tile of the Atlas's street map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A vector tile (github.com/mapbox/vector-tile-spec, version 2) as plain data: the layers asked for, each feature with its fields and its lines.
// MapLibre keeps its own to itself, so the plots read the same tiles again, out of the browser's cache.
const text = new TextDecoder();

// One message's fields, one after another: `each(number, value)`, a number, or the bytes [from, to] of whatever has a length.
const fields = (bytes, from, to, each) => {
  let at = from;
  const number = () => { let value = 0, times = 1, byte; do { byte = bytes[at++]; value += (byte & 127) * times; times *= 128; } while (byte > 127); return value; };
  while (at < to) {
    const key = number(), kind = key & 7, field = Math.floor(key / 8);
    if (kind === 0) each(field, number());
    else if (kind === 2) { const long = number(); at += long; each(field, [at - long, at]); }
    else if (kind === 1) { at += 8; each(field, [at - 8, at]); }
    else if (kind === 5) { at += 4; each(field, [at - 4, at]); }
    else throw new Error("not a vector tile");
  }
};
const numbers = (bytes, [from, to]) => { const out = []; for (let at = from; at < to;) { let value = 0, times = 1, byte; do { byte = bytes[at++]; value += (byte & 127) * times; times *= 128; } while (byte > 127); out.push(value); } return out; };
const signed = (value) => (value % 2 ? -(value + 1) / 2 : value / 2);

const valueOf = (bytes, [from, to]) => {
  let out = null;
  const view = new DataView(bytes.buffer, bytes.byteOffset);
  fields(bytes, from, to, (field, value) => {
    if (field === 1) out = text.decode(bytes.subarray(...value));
    else if (field === 2) out = view.getFloat32(value[0], true);
    else if (field === 3) out = view.getFloat64(value[0], true);
    else if (field === 6) out = signed(value);
    else if (field === 7) out = Boolean(value);
    else out = value;
  });
  return out;
};
// Its lines, each a flat array x, y, x, y, … in parts of the tile, nought to one. A closed ring ends where it began.
const linesOf = (codes, extent) => {
  const lines = [];
  let line = null, x = 0, y = 0;
  for (let at = 0; at < codes.length;) {
    const what = codes[at] & 7, times = codes[at++] >> 3;
    if (what === 7) { line?.push(line[0], line[1]); continue; }
    for (let n = 0; n < times; n += 1) {
      x += signed(codes[at++]); y += signed(codes[at++]);
      if (what === 1) lines.push(line = []);
      line.push(x / extent, y / extent);
    }
  }
  return lines;
};

// `wanted`: { layer: [fields] }. Gives { layer: [{ kind: 1 points, 2 lines, 3 areas; field: value…; lines }] }.
export const readTile = (buffer, wanted) => {
  const bytes = new Uint8Array(buffer), out = Object.fromEntries(Object.keys(wanted).map((name) => [name, []]));
  fields(bytes, 0, bytes.length, (field, layer) => {
    if (field !== 3) return;
    let name = "", extent = 4096;
    const keys = [], values = [], features = [];
    fields(bytes, ...layer, (part, value) => {
      if (part === 1) name = text.decode(bytes.subarray(...value));
      else if (part === 2) features.push(value);
      else if (part === 3) keys.push(text.decode(bytes.subarray(...value)));
      else if (part === 4) values.push(value);
      else if (part === 5) extent = value;
    });
    const own = wanted[name];
    if (!own) return;
    for (const feature of features) {
      const one = { kind: 0, lines: [] };
      fields(bytes, ...feature, (part, value) => {
        if (part === 2) { const tags = numbers(bytes, value); for (let at = 0; at < tags.length; at += 2) if (own.includes(keys[tags[at]])) one[keys[tags[at]]] = valueOf(bytes, values[tags[at + 1]]); }
        else if (part === 3) one.kind = value;
        else if (part === 4) one.lines = linesOf(numbers(bytes, value), extent);
      });
      out[name].push(one);
    }
  });
  return out;
};
