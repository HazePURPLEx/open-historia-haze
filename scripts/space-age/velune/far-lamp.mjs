// The First Lamp of the Velune's town (walk/dusk/parts.js) made simple for whoever sees it from the shore: writes public/space-age/wild/first-lamp.bin, which walk/floatTown.js reads. To be run again when the lamp has changed.
//   node scripts/space-age/velune/far-lamp.mjs
import { writeFileSync } from "node:fs";
import { coarse } from "../../../src/Game/Space/walk/coarse.js";
import { townParts } from "../../../src/Game/Space/walk/dusk/parts.js";

const shape = coarse(townParts().shapes.slice(1), 0.75), { position, normal, tint, stuff } = shape.attributes, many = position.count, index = shape.index.array; if (many > 65535) throw new Error(`too many corners: ${many}`);
const data = Buffer.alloc(8 + many * 28 + index.length * 2); let at = 0; const put = (kind, v) => { at = data[`write${kind}LE`](v, at); };
put("UInt32", many); put("UInt32", index.length); for (const v of stuff.array) put("Float", v); for (const v of position.array) put("Int16", Math.round(v * 400)); for (const n of index) put("UInt16", n);
for (const v of normal.array) at = data.writeInt8(Math.round(v * 127), at); for (const v of tint.array) at = data.writeUInt8(Math.round(Math.sqrt(Math.min(1, v)) * 255), at);
const file = new URL("../../../public/space-age/wild/first-lamp.bin", import.meta.url); writeFileSync(file, data.subarray(0, at)); console.log(many, "corners,", index.length / 3, "triangles,", at, "bytes");
