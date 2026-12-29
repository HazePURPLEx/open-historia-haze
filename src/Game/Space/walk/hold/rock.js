/*! Open Historia — the broken rock that lies in the canyon of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (The canyon itself comes out of casts.js.)
import { hash } from "../../ground/land.js";
import { axis, built, bulge, half, LANDING, RING } from "./plan.js";

const footAt = (z, side) => half(z) - bulge(z, side);
/** Where broken rock lies: at the foot of the walls, most of it where nobody has built, and a little on the ledges nobody uses. */
export const fallen = () => { const out = []; for (let n = 0; n < 1500; n += 1) { const side = n % 2 ? 1 : -1, z = -120 + 510 * hash(n, 1, 411), wild = 1 - built(z, side, 0); if (hash(n, 2, 411) > 0.10 + 0.9 * wild) continue; const big = 0.35 + 5.5 * hash(n, 3, 411) ** 5, away = 1.5 + 17 * hash(n, 4, 411) ** 2.2 * (big > 2 ? 0.6 : 1), x = axis(z) + side * (footAt(z, side) - away - big * 0.2); if (Math.hypot(x - axis(RING.z), z - RING.z) < RING.r + 9 || Math.hypot(x - axis(LANDING.z), z - LANDING.z) < LANDING.r + 6 || Math.abs(x - axis(z)) < 16) continue; out.push({ kind: n % 3, x, y: big * 0.12, z, turn: 6.28 * hash(n, 5, 411), s: big }); } return out; };
