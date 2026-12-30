// Where a scene of the game is seen from: near enough for faces, from the side that shows most of them, with nobody and nothing standing in front of a head. Pure, and in metres and degrees.
//   shotOf({ people, tall, shape, lens, was }) -> { on: [x, y, z], far, yaw, pitch }, as stage.js lookAt is told it
//   people: [{ head: [x, y, z], faces: [x, z], root: [x, y, z], hands: [[x, y, z], …], knees: [[x, y, z], …], feet: [[x, y, z], …] }]; tall: [{ x, z, r, top }], what is high enough to hide a face;
//   shape: how wide the picture is for its height; lens: how many degrees it sees from top to bottom; was: the yaw it is seen from now, or null; ways: the yaws to choose from
const RAD = Math.PI / 180, WAYS = [-44, -36, -28, -20, -12, 0, 12, 20, 28, 36, 44], PITCH = 4;
const STANDS = .72, SITS = .5, OVER = .27, AIR = 1.12, STAY = .3, NEAREST = 1.9, FURTHEST = 8;
// What has to be in it of somebody: the head and what the hands do; of whoever sits, the knees too; of whoever is lower than that, everything.
const partsOf = (p) => { const [x, y, z] = p.head, up = y - p.root[1], top = [x, y + OVER, z], wide = [[x - .22, y - .2, z], [x + .22, y - .2, z], [x, y - .2, z - .22], [x, y - .2, z + .22]];
  if (p.root[1] > STANDS && up > SITS * .8) return [top, ...wide, ...p.hands, [p.root[0], p.root[1] - .16, p.root[2]]]; if (up > SITS * .8) return [top, ...wide, ...p.hands, ...p.knees, p.root]; return [top, ...wide, ...p.hands, ...p.knees, p.root, ...p.feet]; };
export const shotOf = ({ people, tall = [], shape = 2, lens = 30, was = null, ways = WAYS, pitch = PITCH }) => {
  if (!people.length) return null; const pts = people.flatMap(partsOf), th = Math.tan(lens * RAD / 2), tw = th * shape, P = pitch * RAD; let best = null;
  for (const yaw of was === null || ways !== WAYS ? ways : [...ways, was]) {
    const y = yaw * RAD, f = [Math.sin(y) * Math.cos(P), Math.sin(P), Math.cos(y) * Math.cos(P)], r = [Math.cos(y), 0, -Math.sin(y)], u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // The middle of the picture and how far off: nobody cut, a little more air to the sides than above.
    const across = pts.map((q) => dot(q, r)), high = pts.map((q) => dot(q, u)), deep = pts.map((q) => dot(q, f)), a = (Math.min(...across) + Math.max(...across)) / 2, b = (Math.min(...high) + Math.max(...high)) / 2, d = deep.reduce((s, v) => s + v, 0) / deep.length;
    let far = NEAREST; pts.forEach((q, i) => { far = Math.max(far, (Math.abs(across[i] - a) + .16) * AIR / tw + deep[i] - d, (Math.abs(high[i] - b) + .03) * AIR / th + deep[i] - d); }); far = Math.min(FURTHEST, far);
    const on = [0, 1, 2].map((i) => r[i] * a + u[i] * b + f[i] * d), eye = on.map((v, i) => v + f[i] * far); let score = -Math.abs(yaw) * .004 + (was !== null && Math.abs(yaw - was) < 1 ? STAY : 0);
    for (const p of people) {
      const to = [eye[0] - p.head[0], eye[2] - p.head[2]], long = Math.hypot(...to) || 1, seen = (p.faces[0] * to[0] + p.faces[1] * to[1]) / long; score += (Math.min(.8, seen) + (seen < .15 ? (seen - .15) * 2 : 0)) / people.length;
      const near = (x, z) => { const k = (x - p.head[0]) * to[0] / long + (z - p.head[2]) * to[1] / long, off = Math.abs((x - p.head[0]) * to[1] / long - (z - p.head[2]) * to[0] / long); return k > .02 && k < long ? [off, k] : null; };
      for (const o of people) if (o !== p) { const n = near(o.head[0], o.head[2]); if (n && o.head[1] + OVER > p.head[1] - .1) score -= Math.max(0, 1 - n[0] / .42) * 1.6 / people.length; }
      for (const t of tall) { const n = near(t.x, t.z); if (n && t.top > p.head[1] + (eye[1] - p.head[1]) * n[1] / long - .15) score -= Math.max(0, 1 - Math.max(0, n[0] - t.r) / .2) * 1.2 / people.length; }
    }
    if (!best || score > best.score) best = { score, on, far, yaw, pitch };
  }
  return best;
};
