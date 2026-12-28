// Hard armour: plates cut to an outline and laid on a body with bevelled edges, creases and fine panel lines. For the Ordin.
import { abs, both, clamp, hypot, max, min } from "../sculpt.mjs";
// How far a point of a flat drawing is from an outline, below 0 inside.
export const inside = (u, v, P) => { let d = 1e9, s = 1; for (let i = 0, j = P.length - 1; i < P.length; j = i, i += 1) { const ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], wx = u - P[i][0], wy = v - P[i][1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)), bx = wx - ex * t, by = wy - ey * t; d = min(d, bx * bx + by * by); const a = v >= P[i][1], b = v < P[j][1], c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; } return s * Math.sqrt(d); };
// The nearest thing so far: `now.part` what it is made of, `now.edge` how near its rim a point is (bare metal there), and where on the sheet of panels it lies (`now.u`, `now.v`, in metres; `now.on` 0: none). The panels are a picture, film/panels.py, so their lines stay thin whatever the mesh.
export const now = { near: 1e9, part: "", edge: 1, u: 0, v: 0, on: 0 }; export const start = () => { now.near = 1e9; now.part = ""; };
export const take = (d, part, edge = 1, u = 0, v = 0, on = 0) => { if (d < now.near) { now.near = d; now.part = part; now.edge = edge; now.u = u; now.v = v; now.on = on; } };
// `fine`: where on the sheet this plate's panels are cut from, [across, along, how large].
export const drawn = (d, part, edge, fine, u, v) => take(d, part, edge, u * (fine[2] || 1) + fine[0], v * (fine[2] || 1) + fine[1], 1);
// `d` from the body; `g` from the outline (below 0 inside); `off` how high. `lip`: a raised rim that wide.
export const lay = (d, g, off, part, { bevel = 0.004, fine = null, u = 0, v = 0, lip = 0, lipPart = null } = {}) => { if (d - off > now.near + 0.03) return; const e = both(d - off, g, bevel) * 0.8; if (fine) drawn(e, part, -g, fine, u, v); else take(e, part, -g); if (lip) take(both(d - off - 0.0035, max(g, -g - lip), 0.002) * 0.8, lipPart || part, min(-g, g + lip)); };
export const ridge = (u, v, a, b, high, wide) => { const ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((u - a[0]) * ex + (v - a[1]) * ey) / (ex * ex + ey * ey)); return high * max(0, 1 - hypot(u - a[0] - ex * t, v - a[1] - ey * t) / wide); };
