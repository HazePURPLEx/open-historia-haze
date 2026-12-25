// The place they are in: a room, its furniture, its light, the camera, and the picture of it all. Nothing here knows about the page.
//   const stage = await createStage(canvas, { base: "assets/", quality: "auto" })
import * as THREE from "three";
import { createPortrait } from "./close.js";
import { createGlass } from "./glass.js";
import { createMaterials, loadRooms } from "./load.js";
import { NAMED, STEPS, createPace } from "./pace.js";
import { PIECES, PLACES } from "./places.js";

const rad = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), V = (a) => new THREE.Vector3(...a);
export const createStage = async (canvas, { base = "assets/", quality = "auto" } = {}) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
  renderer.debug.checkShaderErrors = false; renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .78;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .05, 40), back = new THREE.Color("#15110e"); scene.background = back;
  const rooms = await loadRooms(base), materials = createMaterials(base, renderer), lights = new THREE.Group(), here = new THREE.Group(); scene.add(lights, here);

  // --- Light -------------------------------------------------------------------------------------------------------------------------
  const key = new THREE.SpotLight("#ffefdf", 48, 12, 44 * rad, .85, 2); key.position.set(-2.0, 3.35, 3.5); key.target.position.set(.1, .7, -.1); key.castShadow = true; key.shadow.bias = -.0009; key.shadow.normalBias = .05; key.shadow.radius = 6; key.shadow.camera.near = 1; key.shadow.camera.far = 9;
  const rim = new THREE.DirectionalLight("#9fc0ff", 1.5); rim.position.set(1.2, 2.7, -4.6); rim.target.position.set(0, .6, .2); Object.assign(rim.shadow.camera, { left: -2.6, right: 2.6, top: 2.4, bottom: -1.6, near: 1, far: 9 }); rim.shadow.bias = -.0012; rim.shadow.normalBias = .06; rim.shadow.radius = 9;
  const fill = new THREE.HemisphereLight("#d4d6da", "#6a5a50", .35), side = new THREE.DirectionalLight("#ffe0c0", .45); side.position.set(3.2, 1.5, 1.6); side.target.position.set(0, 1, 0);
  // Light for faces: large and soft, from beside whoever is looking, a little above, so that a face always has a lit side and a shaded one, and a
  // small bright point in each eye. It goes round with the camera, slowly, so it is never seen to move. (The room itself takes a sixth of it: load.js.)
  const face = new THREE.DirectionalLight("#ffe9d6", 1.5); face.target.position.set(0, 1.2, 0);
  lights.add(face, face.target, key, key.target, rim, rim.target, fill, side, side.target); const lamps = [];
  const pmrem = new THREE.PMREMGenerator(renderer), portrait = createPortrait(renderer, scene, camera); let around = null;

  // --- The place ------------------------------------------------------------------------------------------------------------------------
  let gone = false, place = null, wanted = "", waiting = false, shell = null, glass = null, pieces = new Map(), changed = true; const baked = new Map();
  const dark = new THREE.PlaneGeometry(1, 1), shadowOf = (b) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { map: { value: b.texture } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "uniform sampler2D map; varying vec2 u; void main(){ vec2 e = smoothstep(vec2(0.), vec2(.14), u) * smoothstep(vec2(0.), vec2(.14), 1. - u); gl_FragColor = vec4(.045, .028, .018, texture2D(map, u).r * .92 * e.x * e.y); }" }); const [x0, x1, z0, z1] = b.box, p = new THREE.Mesh(dark, m); p.rotation.x = -Math.PI / 2; p.scale.set(x1 - x0, z1 - z0, 1); p.position.set((x0 + x1) / 2, .004, (z0 + z1) / 2); p.renderOrder = 1; return p; };
  const made = new Map(), kept = new Map();   // (each piece and each room is made once and kept for the next time it is wanted)
  const pieceOf = (id) => { if (made.has(id)) return made.get(id); const what = PIECES[id], name = what.as || id; let b = baked.get(name); if (!b) baked.set(name, b = { d: rooms.meta.pieces[name], blob: rooms.blob(rooms.meta.pieces[name]) }); const g = new THREE.Group(), m = rooms.mesh(b.d, materials.get); m.castShadow = !what.flat; m.receiveShadow = true; g.add(m); if (b.blob) g.add(shadowOf(b.blob)); const [x0, x1, za, zb, y0, y1] = b.d.box, p = { id, what, g, box: [x0, x1, Math.min(za, zb), Math.max(za, zb), y0, y1], away: false }; made.set(id, p); return p; };   // (baked with its front edge first)
  const settle = (p) => { p.g.position.set(p.x, 0, p.z); p.g.rotation.y = p.yaw * rad; p.g.visible = !p.away; p.g.updateMatrixWorld(); };
  const lampsOn = () => { for (const l of lamps.splice(0)) lights.remove(l); for (const p of pieces.values()) if (p.what.lamp && !p.away) { const [x, y, z, power, far] = p.what.lamp, l = new THREE.PointLight("#ffb877", power, far, 1.9); l.position.copy(p.g.localToWorld(V([x, y, z]))); lights.add(l); lamps.push(l); } };
  const studio = () => { const pts = [[-9, 0], [3, 0]], n = 14, prof = [[6, 0], [-2.0, 0]]; for (let i = 1; i <= n; i += 1) { const a = i / n * Math.PI / 2; prof.push([-2.0 - Math.sin(a) * 1.7, 1.7 - Math.cos(a) * 1.7]); } prof.push([-3.7, 6]); void pts; const p = [], ix = []; prof.forEach(([z, y]) => p.push(-9, y, z, 9, y, z)); for (let i = 0; i < prof.length - 1; i += 1) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#b9b4ac", roughness: .97, envMapIntensity: .5 })); m.receiveShadow = true; return m; };
  // A room's own walls, floor, window and what is fixed to them.
  const shellOf = (p) => { let k = kept.get(p.id); if (k) return k; if (!p.room) { kept.set(p.id, k = { shell: studio(), glass: null, fixed: null }); return k; }
    const d = rooms.meta.rooms[p.room], light = lightOf(p.room), walls = rooms.mesh(d, (kind) => materials.lit(kind, light, d.top, p.tint)), fixed = rooms.mesh(rooms.meta.fixed[p.room], (kind) => materials.lit(kind, light, d.top)); walls.receiveShadow = fixed.receiveShadow = true; kept.set(p.id, k = { shell: walls, glass: createGlass(materials.texture("city.webp"), d.window), fixed }); return k; };
  const setPlace = (id) => {
    const next = PLACES.find((p) => p.id === id) || PLACES[0]; wanted = next.id; waiting = false; if (place === next) return; place = next; here.clear(); pieces = new Map(); ({ shell, glass } = shellOf(place)); here.add(shell); if (glass) here.add(glass.mesh, kept.get(place.id).fixed);
    if (place.room) { key.intensity = place.id === "bedroom" ? 40 : 48; rim.intensity = 2.1; fill.intensity = place.fill ?? .35; } else { key.intensity = 54; rim.intensity = 1.7; fill.intensity = .75; }
    for (const [pid, x, z, yaw] of place.pieces) add(pid, x, z, yaw, false); for (const pid of place.extra || []) add(pid, 0, 0, 0, true); lampsOn(); if (!making) light(); changed = true; kick();
  };
  const lightOf = (room) => materials.light(`light-${room}.webp`, () => { if (place?.room === room) late(); });
  const late = () => { if (place && !making) { light(true); kick(); } };
  const add = (id, x, z, yaw, away) => { const p = Object.assign(pieceOf(id), { x, z, yaw, away }); pieces.set(id, p); here.add(p.g); settle(p); };
  // What the room itself looks like from its middle is what shines on everybody in it.
  // Every one of these pictures is worked out again only when what it shows has changed: which place, what stands where, and its light when that comes in (`late`).
  let shone = "", making = true; const light = (anew = false) => {
    const now = JSON.stringify([place.id, [...pieces.values()].map((p) => [p.id, p.x, p.z, p.yaw, p.away])]); if (now === shone && !anew) return; shone = now;
    bare(() => { const env = scene.environment; scene.environment = null; const was = around; around = pmrem.fromScene(scene, .03, .1, 30, { position: V([0, 1.15, .3]) }); was?.dispose(); scene.environment = around.texture || env; }); scene.environmentIntensity = place.room ? .4 : .55; };
  // The room by itself: nobody in it, nor the dark under anybody's feet, and no shadows.
  const bare = (f) => { const eyes = [key, rim].map((l) => l.castShadow), all = [...people.values()].flatMap((p) => [p.root, ...p.under]), seen = all.map((o) => o.visible); key.castShadow = rim.castShadow = false; for (const o of all) o.visible = false; try { return f(); } finally { all.forEach((o, i) => { o.visible = seen[i]; }); [key, rim].forEach((l, i) => { l.castShadow = eyes[i]; }); } };
  // What draws the room, for that picture and for the screen, is made ready all at once before the first of them is wanted, and not one after another while everything waits.
  const readyRoom = async () => {
    const to = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }), env = pmrem.fromScene(new THREE.Scene(), .03, .1, 30);   // (of nothing, but of the kind it will be: what draws the room depends on that)
    try { const one = bare(() => { renderer.setRenderTarget(to); return renderer.compileAsync(scene, camera); }); renderer.setRenderTarget(null); scene.environment = env.texture; const two = renderer.compileAsync(scene, camera); await Promise.race([Promise.all([one, two]), new Promise((done) => setTimeout(done, 6000))]); } catch { /* they are made when they are wanted, then */ }
    renderer.setRenderTarget(null); scene.environment = null; to.dispose(); env.dispose();
  };

  // Lights like the ones there are, with so many lamps; `flat`: as they are for the picture of the room that shines on everybody, and, with one more that only says that there are shadows, for those.
  const bareLights = (n = lamps.length, flat = true, shadow = false) => { const all = new THREE.Scene(); for (const l of [face, key, rim, fill, side]) { const c = l.clone(); c.castShadow = l.castShadow && !flat; all.add(c); } for (let i = 0; i < n; i += 1) all.add(new THREE.PointLight("#ffb877", 1, 5, 1.9)); all.environment = flat ? null : scene.environment; if (shadow) all.add(Object.assign(new THREE.Light(), { castShadow: true })); return all; };
  // Makes the programs that draw these, lit as `lit` is, into `to` (or the screen), without anything waiting for them; and then asks each for what three.js would otherwise ask at the first picture, where the page
  // would have to wait for the graphics card. `shades`: the same things as they are drawn for their shadows.
  const asked = new WeakSet(), depth = new THREE.MeshDepthMaterial(), shades = (list) => list.filter((m) => m.castShadow).map((m) => { const d = m.customDepthMaterial || depth, own = [].concat(m.material)[0]; d.side = [THREE.BackSide, THREE.FrontSide, THREE.DoubleSide][own.side]; d.alphaTest = own.alphaToCoverage ? .5 : own.alphaTest; return Object.create(m, { material: { value: d } }); });   // (as three.js itself sets them, just before)
  const makeReady = async (list, lit, to = null) => { const o = new THREE.Object3D(); o.traverse = (f) => list.forEach(f); o.traverseVisible = () => {}; let all = null; try { renderer.setRenderTarget(to || null); all = renderer.compileAsync(o, camera, lit); } finally { renderer.setRenderTarget(null); } await all; for (const p of renderer.info.programs) if (!asked.has(p) && !gone && p.isReady()) { asked.add(p); p.getUniforms(); await pause(0); } };
  // A place he hasn't been to yet: its light is fetched and what draws it is made ready beforehand, a few things at a time, so that going there is not one long stop in front of dark walls. (Every place has
  // a number of lamps of its own, and by three.js's way each number of lamps wants everything drawn by programs of its own, the people's too.)
  const known = new Map(), pause = (ms) => new Promise((done) => setTimeout(done, ms)), prepare = (id, hurry = false) => {
    const p = PLACES.find((q) => q.id === id); if (!p) return Promise.resolve(); const was = known.get(id); if (was) { was.hurry ||= hurry; return was.all; } const k = { hurry, done: false }; known.set(id, k);
    k.all = (async () => {
      const { shell: walls, glass: pane, fixed } = shellOf(p), own = [walls, fixed, ...p.pieces.map(([q]) => pieceOf(q).g)].filter(Boolean), to = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
      const lampsThere = p.pieces.filter(([q]) => PIECES[q].lamp).length, as = (flat, shadow) => bareLights(lampsThere, flat, shadow);
      const meshes = (list) => { const out = []; for (const g of list) g.traverse((o) => { if (o.isMesh) out.push(o); }); return out; };
      const make = async (list, flat, shadow = false) => { for (let i = 0; i < list.length && !gone; i += 4) { await makeReady(list.slice(i, i + 4), as(flat, shadow), flat && to); if (!k.hurry) await pause(30); } };
      const walled = meshes([...own, ...(pane ? [pane.mesh] : [])]), all = meshes([...people.values()].flatMap((q) => [q.root, ...q.under])); await make(walled, true); await make(shades([...walled, ...all]), true, true); await make([...walled, ...all], false); await materials.ready(); if (p.room && !gone) renderer.initTexture(lightOf(p.room)); to.dispose();
    })().catch(() => {}).then(() => { k.done = true; }); return k.all; };
  /** To a place: at once where it is ready; otherwise as soon as it is (a few seconds at most), and till then the picture stands still, as whoever sits is already moved to a seat of the new place. Gives a promise only where he has to wait. */
  const goTo = (id) => { const p = PLACES.find((q) => q.id === id) || PLACES[0]; wanted = p.id; if (place === p || known.get(p.id)?.done) { setPlace(p.id); return null; } waiting = true; return Promise.race([prepare(p.id, true), pause(4000)]).then(() => { if (!gone && wanted === p.id) setPlace(p.id); }); };
  // The others are made ready while he does something else.
  const getOthersReady = async (textures = []) => {
    // (first whatever the next picture of where they are now still wants: the people's own pictures, and them as they are dressed by now)
    for (const t of textures) { if (gone) return; renderer.initTexture(t); await pause(15); }
    const all = [], to = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); scene.traverse((o) => { if (o.isMesh) all.push(o); }); for (let i = 0; i < all.length && !gone; i += 4) { const some = all.slice(i, i + 4); await makeReady(some, scene).catch(() => {}); await makeReady(shades(some), bareLights(lamps.length, true, true), to).catch(() => {}); await pause(15); } to.dispose();
    for (const p of PLACES) { if (gone) return; if (p !== place) await prepare(p.id); await pause(200); } };

  // --- The two of them ----------------------------------------------------------------------------------------------------------------
  // For what is pressed, and for the soft dark under their feet and wherever they touch the floor.
  const people = new Map(), foot = new THREE.TextureLoader(); void foot;
  const soft = (() => { const n = 32, a = new Uint8Array(n * n); for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) a[y * n + x] = 255 * Math.max(0, 1 - Math.hypot(x - 15.5, y - 15.5) / 15.5) ** 1.5; const t = new THREE.DataTexture(a, n, n, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
  const TOUCH = [["foot.L", .20, .34], ["foot.R", .20, .34], ["root", .46, .46], ["spine02", .46, .42], ["lowerleg01.L", .22, .30], ["lowerleg01.R", .22, .30]];
  const setPerson = (who, person) => { const was = people.get(who); if (was) { scene.remove(was.root, ...was.under); for (const m of was.under) m.material.dispose(); people.delete(who); } if (!person) return; const under = TOUCH.map(([bone, w, l]) => { const m = shadowOf({ texture: soft, box: [-w / 2, w / 2, -l / 2, l / 2] }); m.material.fragmentShader = "uniform sampler2D map; uniform float k; varying vec2 u; void main(){ gl_FragColor = vec4(.04, .025, .016, texture2D(map, u).r * k); }"; m.material.uniforms.k = { value: 0 }; m.userData.bone = bone; scene.add(m); return m; }); scene.add(person.root); people.set(who, { person, root: person.root, under }); person.root.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; o.frustumCulled = false; } }); changed = true; };
  const at = new THREE.Vector3(), to = new THREE.Vector3(), under = () => { for (const { person, root, under: list } of people.values()) for (const m of list) { const b = person.bones?.[m.userData.bone]; if (!b || !root.visible) { m.visible = false; continue; } b.getWorldPosition(at); const g = ground(at.x, at.z), up = at.y - g; m.visible = up < .42 && up > -.2; m.position.set(at.x, g + .006, at.z); if (/foot/.test(m.userData.bone)) { to.set(0, 0, .09).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion())); m.position.x += to.x; m.position.z += to.z; m.rotation.z = Math.atan2(to.x, to.z); } m.material.uniforms.k.value = .72 * clamp(1 - (up - .06) / .34, 0, 1); } };

  // How close a face is looked at (0 not, 1 so that it fills the picture), and where, seen from the eye, what is behind it begins. Closer by, the soft light draws a face more clearly, and the light from behind is cooler.
  const dim = [key, rim, fill, side, face], portraitOf = () => {
    let close = 0, deep = 0; camera.getWorldDirection(gaze); for (const { person, root } of people.values()) { const b = person.bones?.head; if (!b || !root.visible) continue; b.getWorldPosition(at); at.y += .08; const off = at.distanceTo(view.on), z = at.sub(camera.position).dot(gaze); if (z < .1 || off > .55) continue; const k = clamp((1.75 - z) / .85, 0, 1) * clamp((.55 - off) / .2, 0, 1); close = Math.max(close, k * k * (3 - 2 * k)); deep = Math.max(deep, z); }
    return { close, from: deep + .30 }; };
  const draw = () => { const { close, from } = portraitOf(), was = dim.map((l) => l.intensity); [.90, 1.75, 1.15, .60, 1.08].forEach((k, i) => { dim[i].intensity *= 1 + (k - 1) * close; }); portrait.draw(pace.step > 0 || resting ? close : 0, from); dim.forEach((l, i) => { l.intensity = was[i]; }); };

  // --- Furniture --------------------------------------------------------------------------------------------------------------------------
  const inside = (p, x, z) => { const a = -p.yaw * rad, dx = x - p.x, dz = z - p.z, c = Math.cos(a), s = Math.sin(a); return [dx * c + dz * s, -dx * s + dz * c]; };
  const ground = (x, z) => { let h = 0; for (const p of pieces.values()) { if (p.away || !p.what.top) continue; const [a, b] = inside(p, x, z); for (const [x0, x1, z0, z1, y] of p.what.top) if (a > x0 && a < x1 && b > z0 && b < z1) h = Math.max(h, y); } return h; };
  const outOf = (p, [x, y, z]) => { const a = p.yaw * rad, c = Math.cos(a), s = Math.sin(a); return [p.x + x * c + z * s, y, p.z - x * s + z * c]; };
  // Whether somebody can stand here: on nothing, in nothing, and `r` clear of whatever stands near.
  const free = (x, z, r = .3) => { if (Math.abs(x) > 3.1 - r || z < -2.5 + r || z > 3.3 - r) return false; for (const p of pieces.values()) { if (p.away || p.what.flat) continue; const [a, b] = inside(p, x, z), [x0, x1, z0, z1] = p.box; if (Math.hypot(a - clamp(a, x0, x1), b - clamp(b, z0, z1)) < r) return false; } return true; };
  const spots = () => [...place.spots, ...[...pieces.values()].filter((p) => !p.away).flatMap((p) => p.what.spots.map((s) => ({ ...s, piece: p.id, at: outOf(p, s.at), yaw: s.yaw + p.yaw })))];
  const furniture = (list) => {
    if (list === undefined) return [...pieces.values()].map((p) => ({ id: p.id, label: p.what.label, x: +p.x.toFixed(3), z: +p.z.toFixed(3), yaw: Math.round(p.yaw), away: p.away }));
    if (list === null) { for (const [id, x, z, yaw] of place.pieces) Object.assign(pieces.get(id), { x, z, yaw, away: false }); for (const id of place.extra || []) Object.assign(pieces.get(id), { x: 0, z: 0, yaw: 0, away: true }); } else for (const one of Array.isArray(list) ? list : []) if (pieces.has(one?.id)) move(one.id, one);
    for (const p of pieces.values()) settle(p); lampsOn(); light(); changed = true; kick(); return furniture();
  };
  const move = (id, { x, z, yaw, away } = {}) => { const p = pieces.get(id); if (!p) return; if (Number.isFinite(x)) p.x = clamp(x, -3.1, 3.1); if (Number.isFinite(z)) p.z = clamp(z, -2.3, 3.1); if (Number.isFinite(yaw)) p.yaw = ((yaw % 360) + 360) % 360; if (typeof away === "boolean") p.away = away; settle(p); };
  const moveFurniture = (id, how) => { move(id, how); lampsOn(); changed = true; kick(); };

  // --- The camera -----------------------------------------------------------------------------------------------------------------------------
  const view = { yaw: 0, pitch: 5, far: 5.6, on: V([0, .95, 0]) }, want = { yaw: 0, pitch: 5, far: 5.6, on: V([0, .95, 0]) }, insets = { left: 0, right: 0, top: 0, bottom: 0 }; let W = 0, H = 0, easing = 0;
  const kick = () => { changed = true; };
  // A piece the camera stands in, or looks at from its wrong side, isn't there either: it would be seen cut open.
  const corner = new THREE.Vector3(), gaze = new THREE.Vector3(), unCut = () => { camera.getWorldDirection(gaze); const deep = place?.room && camera.near > .06 ? camera.near : 0; for (const p of pieces.values()) { p.cut = false; if (!p.away && !p.what.flat && deep) { const [x0, x1, z0, z1, y0, y1] = p.box; for (let i = 0; i < 8 && !p.cut; i += 1) p.cut = corner.set(i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0).applyMatrix4(p.g.matrixWorld).sub(camera.position).dot(gaze) < deep; } if (!p.away && !p.cut && !p.what.flat && !p.what.top) { const [a, b] = inside(p, camera.position.x, camera.position.z), [x0, x1, z0, z1, , y1] = p.box, m = .12; p.cut = a > Math.min(x0, x1) - m && a < Math.max(x0, x1) + m && b > Math.min(z0, z1) - m && b < Math.max(z0, z1) + m && camera.position.y < y1 + m; }   // (nor is a counter or a bookcase the camera has got into: what one sits or lies on stays)
    p.g.visible = !p.away && !p.cut; } };
  const eye = () => { const y = view.yaw * rad, p = view.pitch * rad; camera.position.set(view.on.x + Math.sin(y) * Math.cos(p) * view.far, Math.max(.12, view.on.y + Math.sin(p) * view.far), view.on.z + Math.cos(y) * Math.cos(p) * view.far); camera.lookAt(view.on); camera.near = .05; if (place?.room) { // from outside the room, the wall between isn't there
      const o = camera.position, d = to.copy(view.on).sub(o).normalize(); let enter = 0; for (const [a, lo, hi] of [["x", -3.4, 3.4], ["z", -2.6, 3.6]]) { if (o[a] < lo && d[a] > 0) enter = Math.max(enter, (lo - o[a]) / d[a] + .34); if (o[a] > hi && d[a] < 0) enter = Math.max(enter, (hi - o[a]) / d[a] + .34); } camera.near = Math.max(.05, Math.min(enter, view.far - .7)); } camera.updateProjectionMatrix(); camera.updateMatrixWorld(); unCut(); const f = (view.yaw - 40) * rad; face.position.set(face.target.position.x + Math.sin(f) * 2.6, face.target.position.y + 1.75, face.target.position.z + Math.cos(f) * 2.6); };
  const ease = (dt) => { const k = 1 - Math.exp(-dt * 7), turn = want.yaw - view.yaw; view.yaw += turn * k; view.pitch += (want.pitch - view.pitch) * k; view.far += (want.far - view.far) * k; view.on.lerp(want.on, k); easing = Math.abs(turn) / 60 + Math.abs(want.pitch - view.pitch) / 60 + Math.abs(want.far - view.far) + view.on.distanceTo(want.on); if (easing < .002) { Object.assign(view, { yaw: want.yaw, pitch: want.pitch, far: want.far }); view.on.copy(want.on); easing = 0; } };
  const bones = (who) => { const out = []; for (const [w, { person, root }] of people) if ((!who || who === w) && root.visible) for (const n of ["head", "root", "wrist.L", "wrist.R", "foot.L", "foot.R", "spine01", "lowerleg01.L", "lowerleg01.R", "lowerarm01.L", "lowerarm01.R"]) { const b = person.bones?.[n]; if (b) { const p = b.getWorldPosition(new THREE.Vector3()); if (n === "head") p.y += .24; out.push(p); } } return out; };
  const clear = () => [W - insets.left - insets.right, H - insets.top - insets.bottom];
  // How far back to stand so that all of `pts` can be seen from this way.
  const fitTo = (pts, yaw, pitch, [w, h], pad = 1.18) => { const box = new THREE.Box3().setFromPoints(pts), mid = box.getCenter(new THREE.Vector3()), y = yaw * rad, p = pitch * rad, f = V([Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)]), r = V([Math.cos(y), 0, -Math.sin(y)]), u = f.clone().cross(r), th = Math.tan(camera.fov * rad / 2), tw = th * w / Math.max(1, h); let far = 1; let lo = 1e9, hi = -1e9, l = 1e9, rr = -1e9; for (const q of pts) { const d = q.clone().sub(mid), a = d.dot(r), b = d.dot(u); l = Math.min(l, a); rr = Math.max(rr, a); lo = Math.min(lo, b); hi = Math.max(hi, b); } mid.addScaledVector(r, (l + rr) / 2).addScaledVector(u, (lo + hi) / 2); for (const q of pts) { const d = q.clone().sub(mid), z = d.dot(f); far = Math.max(far, (Math.abs(d.dot(r)) + .12) * pad / tw + z, (Math.abs(d.dot(u)) + .06) * pad / th + z); } return { mid, far }; };
  const short = (y) => { while (y - view.yaw > 180) y -= 360; while (y - view.yaw < -180) y += 360; return y; };
  const fit = (yaw = want.yaw, pitch = want.pitch, who = "") => { const pts = bones(who); if (!pts.length) return; const { mid, far } = fitTo(pts, yaw, pitch, clear()), full = H / Math.max(80, clear()[1]); want.yaw = short(yaw); want.pitch = pitch; want.on.copy(mid); want.far = clamp(far * full, 1.2, 9); kick(); };
  // Everybody's face: two of them from beside, so that neither hides the other; more than two from the front, all of them in the picture.
  const faces = () => {
    const heads = [...people].filter(([, p]) => p.root.visible && p.person.bones?.head).sort(([a], [b]) => /her$/.test(a) - /her$/.test(b)).map(([, p]) => p.person.bones.head.getWorldPosition(new THREE.Vector3())); if (!heads.length) return; const [w, h] = clear(), th = Math.tan(camera.fov * rad / 2), full = H / Math.max(80, h); want.pitch = 3;
    if (heads.length > 2) { const { mid, far } = fitTo(heads.flatMap((p) => [V([p.x - .1, p.y + .2, p.z]), V([p.x + .1, p.y - .14, p.z])]), 0, 3, [w, h]); want.yaw = short(0); want.on.copy(mid); want.far = clamp(far * full, .9, 9); kick(); return; }
    const mid = heads.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(heads.length); mid.y += .06; let yaw = 0, gap = .25; if (heads.length > 1) { const [a, b] = heads; gap = Math.max(.25, a.distanceTo(b)); yaw = Math.hypot(b.x - a.x, b.z - a.z) < .05 ? 0 : Math.atan2(-(b.z - a.z), b.x - a.x) / rad; }
    while (yaw > 90) yaw -= 180; while (yaw < -90) yaw += 180; want.yaw = short(yaw); want.on.copy(mid); want.far = clamp(Math.max(.30 / th, (gap / 2 + .22) / (th * w / Math.max(1, h))) * full, .9, 9); kick();
  };
  const setView = (name) => { if (name === "faces") faces(); else fit({ front: 0, side: 90, left: -90, back: 180, corner: 35 }[name] ?? 0, { corner: 14 }[name] ?? 4); };
  const lookAt = (p, far, yaw, pitch) => { want.on.set(...p); if (Number.isFinite(far)) want.far = clamp(far, .5, 9); if (Number.isFinite(yaw)) want.yaw = short(yaw); if (Number.isFinite(pitch)) want.pitch = pitch; kick(); };
  const orbit = (dx, dy) => { want.yaw -= dx * .32; want.pitch = clamp(want.pitch + dy * .25, -12, 78); kick(); }, zoom = (k) => { want.far = clamp(want.far / k, .5, 9); kick(); };
  const pan = (dx, dy) => { const k = 2 * want.far * Math.tan(camera.fov * rad / 2) / Math.max(1, H), y = view.yaw * rad; want.on.x -= Math.cos(y) * dx * k; want.on.z += Math.sin(y) * dx * k; want.on.y = clamp(want.on.y + dy * k, .1, 2.2); want.on.x = clamp(want.on.x, -3, 3); want.on.z = clamp(want.on.z, -2.4, 3); kick(); };
  const setInsets = (i) => { Object.assign(insets, i); size(true); kick(); };

  // --- From the screen into the room and back -----------------------------------------------------------------------------------------------
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), aim = (px, py) => { eye(); mouse.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(mouse, camera); return ray.ray; };
  const toScreen = (p) => { eye(); at.set(...p).project(camera); return [(at.x + 1) / 2 * W, (1 - at.y) / 2 * H, at.z]; };
  const flat = new THREE.Plane(), hitOn = (r) => { const p = r.intersectPlane(flat, new THREE.Vector3()); return p ? p.toArray() : null; };
  const toWorld = (px, py, through) => { const r = aim(px, py); flat.setFromNormalAndCoplanarPoint(camera.getWorldDirection(to).negate(), at.set(...through)); return hitOn(r); };
  const toFloor = (px, py) => { const r = aim(px, py); flat.set(to.set(0, 1, 0), 0); return hitOn(r); };
  const NEXT = { root: "spine04", spine05: "spine04", spine04: "spine03", spine03: "spine02", spine02: "spine01", spine01: "neck01", neck01: "head", "clavicle.L": "upperarm01.L", "upperarm01.L": "lowerarm01.L", "lowerarm01.L": "wrist.L", "wrist.L": "finger3-1.L", "upperleg01.L": "lowerleg01.L", "lowerleg01.L": "foot.L", "foot.L": "toe.L" }; for (const k of Object.keys(NEXT)) if (k.endsWith(".L")) NEXT[k.replace(".L", ".R")] = NEXT[k].replace(".L", ".R");
  const a1 = new THREE.Vector3(), b1 = new THREE.Vector3(), on = new THREE.Vector3(), near = new THREE.Vector3();
  const pick = (px, py, { only = "" } = {}) => {
    const r = aim(px, py); let best = null, dist = 1e9; const from = r.origin;
    if (only !== "furniture") for (const [who, { person, root }] of people) { if (!root.visible) continue; const test = (bone, radius) => { const d2 = r.distanceSqToSegment(a1, b1, near, on); if (d2 > radius * radius) return; const d = near.distanceTo(from) - Math.sqrt(Math.max(0, radius * radius - d2)); if (d < dist && d > camera.near) { dist = d; best = { who, bone, point: r.at(d, new THREE.Vector3()).toArray() }; } };
      for (const [bone, next] of Object.entries(NEXT)) { const a = person.bones?.[bone], b = person.bones?.[next]; if (!a || !b) continue; a.getWorldPosition(a1); b.getWorldPosition(b1); test(bone, (person.radii?.[bone] || .07) * 1.05); } const h = person.bones?.head; if (h) { h.getWorldPosition(a1); b1.set(0, .17, .02).applyMatrix4(h.matrixWorld); test("head", .105); } }
    if (only !== "people") for (const p of pieces.values()) { if (p.away || p.cut) continue; const m = p.g.matrixWorld.clone().invert(), l = r.clone().applyMatrix4(m), [x0, x1, z0, z1, y0, y1] = p.box, box = new THREE.Box3(V([x0, y0, z0]), V([x1, Math.max(y1, y0 + .02), z1])), q = l.intersectBox(box, near); if (!q) continue; const w = q.clone().applyMatrix4(p.g.matrixWorld), d = w.distanceTo(from) + (p.what.flat ? .05 : 0); if (d < dist && d > camera.near) { dist = d; best = { furniture: p.id, point: w.toArray() }; } }
    return best;
  };

  // --- The picture ------------------------------------------------------------------------------------------------------------------------------
  const auto = quality === "auto", screen_ = globalThis.devicePixelRatio || 1, small = Math.min(globalThis.screen?.width || 1280, globalThis.screen?.height || 800) < 500, finest = Math.max(1.5, Math.min(2, screen_)), most = STEPS.findLastIndex((s) => s.dpr <= finest + .01);
  const pace = createPace(most, auto ? (small ? 1 : Math.min(most, 3)) : NAMED[quality] ?? 3); let drawn = -1, lively = false, t = 0, lastAt = 0, resting = false, every = 1000 / 60;
  const setLevel = (n) => { pace.step = n; const q = STEPS[pace.step]; if (drawn >= 0 && STEPS[drawn].shadow === q.shadow && STEPS[drawn].rim === q.rim) { drawn = pace.step; size(true); return; } drawn = pace.step; for (const l of [key, rim]) { l.shadow.mapSize.setScalar(l === rim ? q.shadow / 2 : q.shadow); l.shadow.map?.dispose(); l.shadow.map = null; } rim.castShadow = q.rim; size(true); changed = true; };
  const size = (force = false) => { const w = canvas.clientWidth || canvas.width || 1, h = canvas.clientHeight || canvas.height || 1; if (!force && w === W && h === H) return; W = w; H = h; renderer.setPixelRatio(resting ? finest : STEPS[pace.step].dpr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.setViewOffset(W, H, Math.round((insets.right - insets.left) / 2), Math.round((insets.bottom - insets.top) / 2), W, H); camera.updateProjectionMatrix(); changed = true; };
  // Shadows only change when somebody or something has moved, not when it is only looked at from elsewhere: drawn again when the bones, the clothes or the furniture say so.
  let shade = NaN, since = 0; const shadeNow = () => { let sum = pieces.size; for (const p of pieces.values()) sum += p.away ? .5 : p.x * 3.1 + p.z * 7.7 + p.yaw; for (const { person, root } of people.values()) { if (!root.visible) continue; sum += 11 + (person.version || 0) + (person.nudged || 0) * .37; for (const m of person.meshes || []) if (m.visible) sum += m.id * .013; for (const b of Object.values(person.bones || {})) { const e = b.matrixWorld.elements; sum += e[12] * 1.7 + e[13] * 2.3 + e[14] * 3.1 + e[0] * .7 + e[5] * .9 + e[9] * .4; } } return sum; };
  const shadows = () => { const now = shadeNow(); since += 1; if (Math.abs(now - shade) > 1e-6 || changed || since > 12) { shade = now; since = 0; renderer.shadowMap.needsUpdate = true; } };
  // Draws one picture. True while something still moves by itself (the camera easing), so that the page knows when it may stop.
  const render = (dt = 1 / 60) => {
    if (waiting) { lastAt = 0; return true; } if (resting) { resting = false; size(true); lastAt = 0; } size(); if (!place) setPlace("living"); ease(dt); eye(); under(); if (lively) t += dt; glass?.set(t, pace.step > 0 ? 1 : .8); shadows(); draw(); changed = false;
    const now = performance.now(), took = lastAt ? now - lastAt : 0; lastAt = now; if (auto && pace.took(took, every)) setLevel(pace.step);
    return easing > 0 || changed;
  };
  // All is still: one more picture, as fine as this screen can show, which then stands. (The first that moves again is drawn at the pace the machine can keep.)
  const rest = () => { if (resting || waiting || !place) return; if (STEPS[pace.step].dpr < finest) { resting = true; size(true); } renderer.shadowMap.needsUpdate = true; under(); draw(); changed = false; lastAt = 0; };
  // A small still of them as they are now, without moving the camera he sees.
  const still = document.createElement("canvas");
  const picture = (w, h, { who = "", type = "image/webp", yaw = view.yaw, pitch = 5, at: from = null } = {}) => {
    for (const { person } of people.values()) person.finish?.(); if (!place) setPlace("living"); if (waiting) setPlace(wanted);   /* (whoever sits is already moved to a seat there) */ const hide = who ? [...people].filter(([k]) => k !== who).map(([, p]) => p) : [], was = hide.map((p) => p.root.visible); hide.forEach((p) => { p.root.visible = false; p.under.forEach((m) => { m.visible = false; }); }); const pts = bones(who); if (!pts.length) pts.push(V([-.8, 0, 0]), V([.8, 1.8, 0]));
    const keep = { yaw: view.yaw, pitch: view.pitch, far: view.far, on: view.on.clone() }, dpr = renderer.getPixelRatio(), { mid, far } = fitTo(pts, yaw, pitch, [w, h], 1.12); Object.assign(view, { yaw, pitch, far }); view.on.copy(mid); if (from) { Object.assign(view, { far: from[1], yaw: from[2], pitch: from[3] }); view.on.set(...from[0]); }   // (`at`: from there, as lookAt is told it)
    camera.clearViewOffset(); camera.aspect = w / h; renderer.setPixelRatio(1); const s = Math.min(1, W / (w * 2), H / (h * 2)) < 1 ? 1 : 2; renderer.setSize(w * s, h * s, false); eye(); under(); renderer.shadowMap.needsUpdate = true; draw(); still.width = w; still.height = h; const g = still.getContext("2d", { alpha: false }); g.imageSmoothingQuality = "high"; g.drawImage(canvas, 0, 0, w, h); const url = still.toDataURL(type, .82);
    Object.assign(view, { yaw: keep.yaw, pitch: keep.pitch, far: keep.far }); view.on.copy(keep.on); renderer.setPixelRatio(dpr); hide.forEach((p, i) => { p.root.visible = was[i]; }); size(true); eye(); under(); renderer.shadowMap.needsUpdate = true; draw(); return url;
  };
  const dispose = () => { gone = true; depth.dispose(); for (const who of [...people.keys()]) setPerson(who, null); for (const p of made.values()) here.add(p.g); for (const k of kept.values()) { here.add(k.shell, ...(k.fixed ? [k.fixed] : [])); k.glass?.dispose(); } dark.dispose(); soft.dispose(); for (const b of baked.values()) b.blob?.texture.dispose(); around?.dispose(); pmrem.dispose(); portrait.dispose(); materials.dispose(); scene.traverse((o) => { o.geometry?.dispose?.(); for (const m of [].concat(o.material || [])) m.dispose?.(); }); key.shadow.map?.dispose(); rim.shadow.map?.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); };

  setLevel(pace.step); materials.texture("city.webp"); lightOf("living"); await materials.ready(); setPlace("living"); await readyRoom(); making = false; light();
  setTimeout(() => { if (!gone) for (const p of PLACES) if (p.room) lightOf(p.room); }, 1500);   // (the other rooms' light is fetched once all is up, so that none of them opens dark)
  return {
    lights: { key, rim, fill, side, face, scene, renderer },
    scene, camera, renderer, dispose, render, rest, ready: (most = 6000) => Promise.race([renderer.compileAsync(scene, camera).catch(() => {}), pause(most)]), picture, ground, free, furniture, moveFurniture, setPlace, goTo, getOthersReady, setPerson, setView, setInsets, orbit, pan, zoom, fit, lookAt, toScreen, toWorld, toFloor, rayAt: (x, y) => aim(x, y).clone(), pick,
    pickAt: pick, setLively: (on2) => { lively = Boolean(on2); }, frame: (pts) => { const [w, h] = clear(), { mid, far } = fitTo(pts.map((p) => (p.isVector3 ? p : V(p))), want.yaw, want.pitch, [w, h]); want.on.copy(mid); want.far = clamp(far * H / Math.max(80, h), .5, 9); kick(); }, snap: () => { Object.assign(view, { yaw: want.yaw, pitch: want.pitch, far: want.far }); view.on.copy(want.on); kick(); },
    relight: () => light(true), get every() { return every; }, set every(ms) { every = Math.max(1000 / 60, ms || 0); }, get place() { return place?.id; }, get places() { return PLACES.map((p) => (p === place ? { id: p.id, label: p.label, spots: spots() } : { id: p.id, label: p.label, spots: p.spots })); }, get spots() { return spots(); }, get view() { return { yaw: view.yaw, pitch: view.pitch, far: view.far, on: view.on.toArray() }; }, get level() { return pace.step === 0 ? "low" : pace.step < 3 ? "medium" : "high"; }, set level(n) { setLevel(NAMED[n] ?? 1); }, get moving() { return easing > 0 || changed; }, get waiting() { return waiting; },
  };
};
export { PLACES, PIECES };
