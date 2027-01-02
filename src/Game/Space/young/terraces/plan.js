/*! Open Historia — Berrotur water terraces, Aronax IV © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Metres. Angle zero is south. Each of the ten ways crosses two pool belts on its way uphill.
export const TURN = Math.PI * 2, BAY = TURN / 10, RIM = 86;
export const polar = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
export const belts = [
  { inner: 17, outer: 30, level: 1.6, gap: 0.14 },
  { inner: 50, outer: 63, level: 0, gap: 0.085 },
];
export const ground = (x, z) => {
  const r = Math.hypot(x, z);
  for (const { inner, outer, level } of belts) {
    if (r <= inner) return level + 1.6;
    if (r < outer) return level + 1.6 * (outer - r) / (outer - inner);
  }
  return 0;
};
export const homes = [40, 74].flatMap((r, ring) => {
  const count = ring ? 20 : 10;
  return Array.from({ length: count }, (_, i) => {
    const angle = (i + 0.5) * TURN / count;
    const [x, z] = polar(r, angle);
    // Opposite shoulders rise in pairs. The tallest roofs overlook the upper water.
    return { x, z, angle, r, high: (ring ? 3.1 : 6.2) + 1.4 * Math.cos(3 * angle), hand: i % 2 ? -1 : 1 };
  });
});
export const start = { x: 0, z: 83, turn: 0 };
