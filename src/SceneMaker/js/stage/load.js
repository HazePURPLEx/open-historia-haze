// The rooms and the furniture, as baked by tools/scene-maker-rooms/bake.py: one file of numbers and one that says what is where.
import * as THREE from "three";
import { looseOf } from "./sitters.js";
const TAU8 = 8;  // a UV of 1 is eight metres

/** (A server that unpacks it by itself gives the plain bytes.) */
const unpacked = (b) => { const a = new Uint8Array(b, 0, 2); return a[0] === 0x1f && a[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : b; };

export const loadRooms = async (base) => {
  const [meta, bin] = await Promise.all([fetch(`${base}rooms.json`).then((r) => r.json()), fetch(`${base}rooms.bin`).then((r) => r.arrayBuffer()).then(unpacked)]);
  const geometry = (d) => {
    const g = new THREE.BufferGeometry(), n = d.n;
    g.setAttribute("position", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Uint16Array(bin, d.p, n * 4), 4), 3, 0, true));
    g.setAttribute("normal", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(bin, d.nn, n * 4), 4), 3, 0, true));
    g.setAttribute("uv", new THREE.BufferAttribute(new Int16Array(bin, d.u, n * 2), 2, true));
    g.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(bin, d.c, n * 4), 4, true));
    if (d.loose) g.setAttribute("loose", new THREE.BufferAttribute(looseOf(new Uint8Array(bin, d.c, n * 4), d.loose), 1));
    if (d.l !== null) g.setAttribute("uv1", new THREE.BufferAttribute(new Uint16Array(bin, d.l, n * 2), 2, true));
    g.setIndex(new THREE.BufferAttribute(d.wide ? new Uint32Array(bin, d.idx, d.i) : new Uint16Array(bin, d.idx, d.i), 1));
    d.groups.forEach(([, from, count], i) => g.addGroup(from, count, i));
    return g;
  };
  // Positions are whole numbers inside a box: the mesh is scaled and moved back to its size.
  const mesh = (d, materials) => { const m = new THREE.Mesh(geometry(d), d.groups.map(([kind]) => materials(kind))); m.scale.setScalar(d.size); m.position.set(...d.lo); return m; };
  const blob = (d) => { if (!d.blob) return null; const { w, h, box, at } = d.blob, t = new THREE.DataTexture(new Uint8Array(bin.slice(at, at + w * h)), w, h, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.flipY = false; t.needsUpdate = true; return { texture: t, box }; };
  return { meta, mesh, blob };
};

// What things are made of. The colour is on the corners (with each thing's own shade beside it); cloth, wood and floor add their grain.
export const createMaterials = (base, renderer, sitters = null) => {
  const loader = new THREE.TextureLoader(), all = [], most = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const map = (file, metres, { colour = false, offset = 0, aniso = most } = {}) => { const t = loader.load(base + file); t.wrapS = t.wrapT = THREE.RepeatWrapping; const [u, v] = [].concat(metres); t.repeat.set(TAU8 / u, TAU8 / (v ?? u)); t.offset.set(offset, offset); t.anisotropy = aniso; if (colour) t.colorSpace = THREE.SRGBColorSpace; all.push(t); return t; };
  const whole = (file) => { const t = loader.load(base + file); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = most; all.push(t); return t; }, art = whole("art.webp"), tile = map("tile.webp", [1.04, 1.04 / 1.3344], { colour: true });
  const cloth = map("cloth-n.webp", .12), knit = map("knit-n.webp", .16), oak = map("oak.webp", .6, { colour: true }), floor = map("floor.webp", 2.4, { colour: true }), floorN = map("floor-n.webp", 2.4), wall = map("wall-n.webp", .9), rug = map("rug.webp", [2.9, 1.95], { colour: true, offset: .5 }), rugB = map("rugB.webp", [2.9, 1.794], { colour: true, offset: .5 });
  const shade = (m) => {
    m.vertexColors = true;
    // (The light from the window is for the edges of the two of them: on the floor and the furniture it would only be a cold shine.)
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= .16;"));
      s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "diffuseColor.rgb *= pow(vColor.rgb, vec3(2.2)); float ownShade = vColor.a;")
        .replace("#include <aomap_fragment>", "#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= ownShade; reflectedLight.indirectSpecular *= ownShade * ownShade; reflectedLight.directDiffuse *= mix(1., ownShade, .45); reflectedLight.directSpecular *= ownShade;");
    }; m.customProgramCacheKey = () => "own-shade"; all.push(m); return m;
  };
  const S = (o, seat) => { const m = shade(new THREE.MeshStandardMaterial(o)); if (seat && sitters) { const was = m.onBeforeCompile; m.onBeforeCompile = (s) => { was(s); sitters.into(s); }; m.customProgramCacheKey = () => "own-shade-seat"; } return m; }, n = (k) => new THREE.Vector2(k, k);
  const kinds = {
    cloth: () => S({ roughness: .96, normalMap: cloth, normalScale: n(.55), envMapIntensity: .75 }, true), knit: () => S({ roughness: 1, normalMap: knit, normalScale: n(.9), envMapIntensity: .75 }), wood: () => S({ roughness: .52, map: oak }),
    solid: () => S({ roughness: .62 }), rug: () => S({ roughness: 1, map: rug, normalMap: knit, normalScale: n(.35), envMapIntensity: .7 }), rugB: () => S({ roughness: 1, map: rugB, normalMap: knit, normalScale: n(.35), envMapIntensity: .7 }),
    shade: () => S({ roughness: .9, side: THREE.DoubleSide, emissive: 0xffc178, emissiveIntensity: .95 }), bulb: () => S({ emissive: 0xffd9a0, emissiveIntensity: 5 }), leaf: () => S({ roughness: .48, side: THREE.DoubleSide }),
    wall: () => S({ roughness: .94, normalMap: wall, normalScale: n(.35), envMapIntensity: .3 }), floor: () => S({ roughness: .46, map: floor, normalMap: floorN, normalScale: n(.6), envMapIntensity: .55 }),
    metal: () => S({ roughness: .34, metalness: .75, envMapIntensity: 1.5 }), stone: () => S({ roughness: .24, envMapIntensity: .8 }), glass: () => S({ roughness: .06, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 }),
    art: () => S({ roughness: .7, map: art, envMapIntensity: .6 }), screen: () => S({ roughness: .3, color: 0x101010, emissive: 0xffffff, emissiveMap: art, emissiveIntensity: .75 }), tubes: () => S({ emissive: 0xfdfaf2, emissiveIntensity: 2.2 }),
    tile: () => S({ roughness: .38, map: tile, envMapIntensity: .55 }), carpet: () => S({ roughness: 1, normalMap: knit, normalScale: n(.5), envMapIntensity: .3 }),
  }, made = {}, kept = {};
  return {
    get: (kind) => (made[kind] ||= kinds[kind]()),
    // The same for a room's own walls and floor, with the light baked on them.
    lit: (kind, light, top, tint) => { const m = kinds[kind](); m.lightMap = light; m.lightMapIntensity = top * Math.PI * .8; if (tint && kind === "wall") m.color.set(tint); m.envMapIntensity *= .5; return m; },
    texture: (file, then) => (kept[file] ||= (() => { const t = loader.load(base + file, then); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; all.push(t); return t; })()),
    light: (file, then) => (kept[file] ||= (() => { const t = loader.load(base + file, then); t.channel = 1; t.colorSpace = THREE.SRGBColorSpace; all.push(t); return t; })()),
    ready: () => new Promise((done) => { const look = () => (all.every((t) => !t.isTexture || t.image) ? done() : setTimeout(look, 30)); look(); }),
    dispose: () => { for (const t of all) t.dispose(); },
  };
};
