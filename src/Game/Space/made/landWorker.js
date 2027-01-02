/*! Open Historia — made worlds: the land is worked out beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { answer } from "./asked.js";

let world = null;
self.onmessage = ({ data }) => { if (data.say) { world = answer(data.say); return; } const out = world(data.ask); self.postMessage({ id: data.id, out }, out.pos ? [out.pos.buffer, out.nor.buffer, out.tint.buffer, out.skin.buffer] : Object.values(out.rows).map((row) => row.buffer)); };
