// How far up the covers of a scene are, as it is kept: { up }, 0 at their waists .. 1 over their heads. Pure (bedding.js lays them).
export const BED = { x: 0, z: -1.34, half: .93, foot: -.27, top: .585, throw: .035 }, LOW = -1.22, HIGH = -2.24;   // (a bed as it stands in the bedroom; how far up it they go, along it)
export const edgeOf = (up) => LOW + (HIGH - LOW) * Math.min(1, Math.max(0, up)), upOf = (edge) => Math.round(Math.min(1, Math.max(0, (edge - LOW) / (HIGH - LOW))) * 1000) / 1000;
// From where a scene is first looked at, if not from the front: [point, how far, yaw, pitch], as the stage's lookAt takes it.
export const mendView = (v) => (Array.isArray(v) && v.length === 4 && Array.isArray(v[0]) && v[0].length === 3 && [...v[0], ...v.slice(1)].every(Number.isFinite) ? [v[0].map((c) => Math.min(9, Math.max(-9, c))), Math.min(9, Math.max(.5, v[1])), v[2] % 360, Math.min(78, Math.max(-12, v[3]))] : null);
export const mendCovers = (o) => (o && typeof o === "object" && !Array.isArray(o) ? { up: typeof o.up === "number" && Number.isFinite(o.up) ? Math.min(1, Math.max(0, o.up)) : .55 } : null);
