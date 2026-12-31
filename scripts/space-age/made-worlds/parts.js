/*! Open Historia — made worlds: what each part of a picture costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Listens in on a made world while it draws, in a page: for every pass (the shadow of the sun, of the sky, the far shade, what glass sees around it, the water's mirror, the picture itself, the film)
// and for every kind of thing in it: pieces drawn, triangles, and how long the processor was at it. Never part of the game. parts.mjs plays with it; made-worlds.md says how to read it.
const PLANTS = /^(parasol|weeper|silver|tree|fern|grass|reed|bush|flower|bed|hedge|palm|lily|moss|vine|garden|planted|pot|bloom|roof[01])/i;
/** `made`: scene.js's world. `what(object)`: a name for things that aren't its own (people, rooms). Gives { take(draw), stop }: `take` draws one picture and says what it was made of. */
export const partsOf = (made, what = () => "") => {
  const { renderer, scene, camera, rows } = made, real = { render: renderer.render, one: renderer.renderBufferDirect, shadows: renderer.shadowMap.render, update: renderer.info.update }, large = (row) => Math.max(...row.far) >= 900; let sums = null, pass = "", inside = 0, shadowed = 0; const kinds = new Map();
  const kindOf = (object) => {
    if (kinds.has(object)) return kinds.get(object); let kind = what(object); const row = rows[object.name.split("/")[0]];
    if (!kind) kind = object.userData.land ? "ground" : / moving$/.test(object.name) ? "ships and trains" : PLANTS.test(object.name) ? "plants" : row ? (large(row) ? "city, large" : "city, small") : object.material?.name || object.material?.type || "other";
    kinds.set(object, kind); return kind;
  };
  const add = (key, calls, triangles, ms) => { const it = (sums.all[key] ||= [0, 0, 0]); it[0] += calls; it[1] += triangles; it[2] += ms; };
  const nameOf = (scene_, camera_) => (camera_ === camera ? "picture" : scene_ === scene ? "mirror" : camera_.isPerspectiveCamera ? "around" : camera_.right > 100 ? "far shade" : "film");
  renderer.render = function (scene_, camera_) { if (!sums) return real.render.call(this, scene_, camera_); const was = pass, before = inside, dark = shadowed, from = performance.now(); pass = nameOf(scene_, camera_); inside = 0; shadowed = 0; real.render.call(this, scene_, camera_); const all = performance.now() - from; add(`${pass}|`, 0, 0, all - shadowed); inside = before; shadowed = dark; pass = was; };
  renderer.shadowMap.render = function (...a) { if (!sums) return real.shadows.apply(this, a); const from = performance.now(), was = pass; real.shadows.apply(this, a); shadowed += performance.now() - from; pass = was; add("shadows|", 0, 0, performance.now() - from); };
  renderer.renderBufferDirect = function (camera_, scene_, g, material, object, group) {
    if (!sums) return real.one.call(this, camera_, scene_, g, material, object, group); const { calls, triangles } = renderer.info.render; real.one.call(this, camera_, scene_, g, material, object, group);
    const own = scene_ ? pass : camera_.position.distanceTo(made.light.position) < 1 ? "sun's shadow" : "sky's shadow", more = renderer.info.render.calls - calls, dots = renderer.info.render.triangles - triangles; add(`${own}|${kindOf(object)}`, more, dots, 0); const name = object.name || kindOf(object); const it = (sums.names[`${own}|${name}`] ||= [0, 0]); it[0] += more; it[1] += dots; const at = `${own} in ${pass}`; if (!scene_) sums.names[at] = [(sums.names[at]?.[0] || 0) + more, (sums.names[at]?.[1] || 0) + dots];
  };
  // (heap.js: all that stands there is one piece, drawn after three.js has set it up; `inside it`: how many shapes that one call draws.)
  let direct = false, heap = null; const one = renderer.renderBufferDirect; renderer.renderBufferDirect = function (...a) { direct = true; one.apply(this, a); direct = false; heap = a[4].userData.parts ? a : null; };
  renderer.info.update = function (count, mode, times) { real.update.call(this, count, mode, times); if (!sums || direct || !heap) return; const [camera_, scene_, , , object] = heap, own = scene_ ? pass : camera_.position.distanceTo(made.light.position) < 1 ? "sun's shadow" : "sky's shadow", parts = object.userData.parts(camera_); add(`${own}|city in one go`, 1, (count * times) / 3, 0); add(`${own}|(shapes inside it)`, 0, 0, 0); sums.all[`${own}|(shapes inside it)`][3] = (sums.all[`${own}|(shapes inside it)`][3] || 0) + parts.length; for (const [name, t] of parts) { const it = (sums.names[`${own}|${name}`] ||= [0, 0]); it[0] += 1; it[1] += t; } };
  return {
    take(draw) { sums = { all: {}, names: {} }; const from = performance.now(); draw(); const ms = performance.now() - from, got = sums; sums = null; return { ms, ...got }; },
    stop() { renderer.render = real.render; renderer.renderBufferDirect = real.one; renderer.shadowMap.render = real.shadows; renderer.info.update = real.update; },
  };
};
/** Many pictures together: the means by pass and kind, and the worst of a hundred. */
export const together = (list) => {
  const passes = {}, n = list.length, ms = list.map((one) => one.ms).sort((a, b) => b - a), calls = (one) => Object.values(one.all).reduce((sum, it) => sum + it[0], 0), all = list.map(calls).sort((a, b) => b - a);
  for (const one of list) for (const [key, [c, t, m, inside = 0]] of Object.entries(one.all)) { const [pass, kind] = key.split("|"), it = (passes[pass] ||= { pieces: 0, triangles: 0, ms: 0, kinds: {} }); it.pieces += c / n; it.triangles += t / n; it.ms += m / n; if (kind) { const k = (it.kinds[kind] ||= [0, 0]); k[0] += c / n; k[1] += (t + inside * 1000) / n; } }
  const names = {}; for (const one of list) for (const [key, [c, t]] of Object.entries(one.names)) { const it = (names[key] ||= [0, 0]); it[0] += c / n; it[1] += t / n; }
  return { pictures: n, pieces: all.reduce((a, b) => a + b, 0) / n, most: all[0], triangles: Object.values(passes).reduce((sum, it) => sum + it.triangles, 0), ms: ms.reduce((a, b) => a + b, 0) / n, usual: ms[n >> 1], worst: ms[0], hundredth: ms[Math.floor(n / 100)], passes, names };
};
/** Names for what a walk through a city adds (doings/cityWalk.js): its people, its rooms, its law. */
export const namesOf = (walk) => {
  const known = new Map(), all = (root, name) => root?.traverse?.((one) => known.set(one, name)); let count = 0;
  const learn = () => { const { crowd, rooms, law } = walk; count = walk.made.scene.children.length; for (const set of crowd?.figures.sets || []) { set.nets.forEach(({ mesh }, n) => known.set(mesh, `people, step ${n}`)); set.shades.forEach(({ mesh }) => known.set(mesh, "people, shadows")); } for (const { one } of crowd?.near?.bodies || []) if (one) all(one.view.group, "people, whole"); for (const { it } of rooms?.all || []) if (it) all(it.group, "rooms"); void law; };
  return (object) => { if (count !== walk.made.scene.children.length) learn(); if (known.has(object)) return known.get(object); for (let up = object; up; up = up.parent) if (known.has(up)) return known.get(up); let top = object; while (top.parent && top.parent !== walk.made.scene) top = top.parent; return object.name && walk.made.rows[object.name.split("/")[0]] ? "" : top !== object ? "groups (shops, law, keepers)" : ""; };
};
if (typeof window !== "undefined") window.partsOf_ = { partsOf, together, namesOf };
