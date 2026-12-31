/*! Open Historia — many things at once, as they lie in a shop, in a hold or on the shelves at home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One by one each would be a drawing or two of its own, with pictures as sharp as if he held it. Here all of them are one shape and share one set of small pictures (public/space-age/things/small/,
// made by scripts/space-age/things/small.py): three drawings at most, however many lie there. What he stands close to gives way to the whole thing (things.js), and comes back when he has gone on.
import { BufferAttribute, BufferGeometry, Color, DataArrayTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Quaternion, SRGBColorSpace, Vector2, Vector3 } from "three";
import { createThing, glassy, isShaped, loader, PEARL, SHAPED } from "./things.js";

const WIDE = 128, KINDS = 256, PICTURES = ["map", "roughnessMap", "emissiveMap"];   // (how wide a small picture is; how many kinds of things one shelf can hold: what every graphics card can do)
// Which of the three drawings a part belongs to.
const LAID = { solid: "solid", pearl: "solid", glass: "glass", glow: "glow" };

/** The shape of all of them in one. `rows`: [{ kind: its number, parts: [{ skin, geometry }], matrix, glow, glass }]. Gives { solid, glass, glow }: geometry or null, and `shows(n, yes)`: the n-th of them is there or not. */
export const joined = (rows) => {
  const out = {}, places = rows.map(() => []), v = new Vector3(), tint = new Color(), edge = new Color();
  for (const name of ["solid", "glass", "glow"]) {
    const own = rows.flatMap((row, n) => row.parts.filter(({ skin }) => LAID[skin] === name).map((part) => ({ ...part, row, n }))); if (!own.length) { out[name] = null; continue; }
    const points = own.reduce((sum, { geometry }) => sum + geometry.attributes.position.count, 0), corners = own.reduce((sum, { geometry }) => sum + geometry.index.count, 0), at = new Float32Array(points * 3), to = new Int8Array(points * 4), order = new Uint32Array(corners), skin_ = name === "solid" ? new Float32Array(points * 4) : null, dye = skin_ ? null : new Float32Array(points * 3), rim = name === "glow" ? new Float32Array(points * 3) : null; let p = 0, c = 0;
    for (const { skin, geometry, row, n } of own) {
      const { position, normal, uv } = geometry.attributes, turn = row.matrix, flat = new Matrix4().extractRotation(turn); if (dye) { tint.set(name === "glow" ? row.glow.color : row.glass || "#e3f4ef"); if (name === "glow") { tint.multiplyScalar(row.glow.bright); edge.set(row.glow.edge).multiplyScalar(row.glow.bright * 0.32); } }
      for (let k = 0; k < position.count; k += 1) {
        v.fromBufferAttribute(position, k).applyMatrix4(turn).toArray(at, (p + k) * 3); v.fromBufferAttribute(normal, k).applyMatrix4(flat).normalize(); const o = (p + k) * 4; to[o] = Math.round(v.x * 127); to[o + 1] = Math.round(v.y * 127); to[o + 2] = Math.round(v.z * 127);
        if (skin_) { skin_[o] = uv.getX(k); skin_[o + 1] = uv.getY(k); skin_[o + 2] = row.kind; skin_[o + 3] = skin === "pearl" ? 1 : 0; } else tint.toArray(dye, (p + k) * 3); if (rim) edge.toArray(rim, (p + k) * 3);
      }
      for (let k = 0; k < geometry.index.count; k += 1) order[c + k] = geometry.index.getX(k) + p; places[n].push([name, c, geometry.index.count, order.slice(c, c + geometry.index.count)]); p += position.count; c += geometry.index.count;
    }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(at, 3)); g.setAttribute("normal", new BufferAttribute(to, 4, true)); if (skin_) g.setAttribute("skin_", new BufferAttribute(skin_, 4)); else g.setAttribute("color", new BufferAttribute(dye, 3)); if (rim) g.setAttribute("rim_", new BufferAttribute(rim, 3)); g.setIndex(new BufferAttribute(order, 1)); g.computeBoundingSphere(); out[name] = g;
  }
  // (Whatever isn't there has all its corners in one point, and nothing of it is drawn, in no picture and no shadow.)
  out.shows = (n, yes) => { for (const [name, from, many, was] of places[n]) { const { index } = out[name]; if (yes) index.array.set(was, from); else index.array.fill(0, from, from + many); index.addUpdateRange(from, many); index.needsUpdate = true; } };
  return out;
};

// What all solid parts are drawn with: as what GLTFLoader gives, but each point says which of the pictures is its own.
const covered = (pictures) => {
  const m = new MeshStandardMaterial({ side: DoubleSide, roughness: 1, metalness: 1 });
  m.onBeforeCompile = (s) => {
    for (const [name, one] of Object.entries(pictures)) s.uniforms[`${name}_`] = { value: one };
    s.vertexShader = `attribute vec4 skin_;varying vec4 ofIt_;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nofIt_=skin_;")}`;
    s.fragmentShader = `uniform highp sampler2DArray map_,roughnessMap_,emissiveMap_;varying vec4 ofIt_;\n${s.fragmentShader
      .replace("#include <map_fragment>", "vec3 where_=vec3(ofIt_.xy,floor(ofIt_.z+.5)),surface_=texture(roughnessMap_,where_).rgb;diffuseColor*=vec4(texture(map_,where_).rgb,1.);")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=surface_.g;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=surface_.b;")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\nif(ofIt_.w>.5)${PEARL}`)
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=texture(emissiveMap_,where_).rgb*2.2;")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse*=surface_.r;reflectedLight.indirectSpecular*=surface_.r;")}`;
  };
  m.customProgramCacheKey = () => "thing-shelf"; return m;
};
const clear = () => { const m = glassy("#ffffff"); m.vertexColors = true; return m; };
const burning = () => { const m = new MeshBasicMaterial({ vertexColors: true, toneMapped: false }); m.onBeforeCompile = (s) => { s.vertexShader = `attribute vec3 rim_;varying vec3 edge_;varying float face_;\n${s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nedge_=rim_;face_=abs(dot(normalize(normalMatrix*normal),normalize(-mvPosition.xyz)));")}`; s.fragmentShader = `varying vec3 edge_;varying float face_;\n${s.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight=mix(edge_,outgoingLight,face_*face_);\n#include <opaque_fragment>")}`; }; m.customProgramCacheKey = () => "thing-shelf-glow"; return m; };

const read = async (id, from) => { const { scene } = await loader.loadAsync(`${from}small/${id}.glb`), parts = []; scene.updateMatrixWorld(true); scene.traverse((one) => { if (one.isMesh) parts.push({ skin: one.material.name, geometry: plainOf(one), material: one.material }); }); return parts; };
// (The file keeps its points as small whole numbers, and says how large they are in the node above them, and where they lie on the pictures with each picture.)
const flat_ = new Vector2(), plainOf = ({ geometry, matrixWorld, material: { map } }) => { const { position, normal, uv } = geometry.attributes, g = new BufferGeometry(), at = new Float32Array(position.count * 3), v = new Vector3(); for (let k = 0; k < position.count; k += 1) v.fromBufferAttribute(position, k).applyMatrix4(matrixWorld).toArray(at, k * 3); g.setAttribute("position", new BufferAttribute(at, 3)); g.setAttribute("normal", normal); if (uv) { const on = new Float32Array(uv.count * 2); if (map) map.updateMatrix(); for (let k = 0; k < uv.count; k += 1) { flat_.fromBufferAttribute(uv, k); if (map) flat_.applyMatrix3(map.matrix); flat_.toArray(on, k * 2); } g.setAttribute("uv", new BufferAttribute(on, 2)); } g.setIndex(geometry.index); return g; };

/** `rows`: [{ id, at: [x, y, z] it stands on, turn, size: how long its longest side is (or as large as it is) }]. `fit(material)`: as for createThing. `close`: from how near one sees the whole thing, in metres; `most`: how many of them at once.
 *  Gives { group, sizes, near(eye), whole(): the numbers of those that are whole now, materials, dispose() }. `near`: to call now and then, with where he looks from, in the world. Something without a shape is left out. */
export const createShelf = async (rows, { from = "/space-age/things/", fit, close = 1.2, most = 6 } = {}) => {
  const ids = [...new Set(rows.map(({ id }) => id).filter(isShaped))]; if (ids.length > KINDS) throw new Error(`${ids.length} kinds of things on one shelf, and there is room for ${KINDS}`);
  const read_ = await Promise.all(ids.map((id) => read(id, from))), group = new Group(), v = new Vector3(), up = new Vector3(0, 1, 0), data = Object.fromEntries(PICTURES.map((name) => [name, new Uint8Array(WIDE * WIDE * 4 * Math.max(1, ids.length))])), brush = new OffscreenCanvas(WIDE, WIDE).getContext("2d", { willReadFrequently: true });
  for (const [n, parts] of read_.entries()) { const m = parts.find(({ material }) => material.map)?.material; for (const name of PICTURES) { const picture = m?.[name]; if (!picture) continue; brush.drawImage(picture.image, 0, 0, WIDE, WIDE); data[name].set(brush.getImageData(0, 0, WIDE, WIDE).data, n * WIDE * WIDE * 4); picture.dispose(); picture.image.close?.(); } }
  const pictures = Object.fromEntries(PICTURES.map((name) => { const one = new DataArrayTexture(data[name], WIDE, WIDE, Math.max(1, ids.length)); one.minFilter = LinearMipmapLinearFilter; one.magFilter = LinearFilter; one.generateMipmaps = true; one.anisotropy = 4; if (name !== "roughnessMap") one.colorSpace = SRGBColorSpace; one.needsUpdate = true; return [name, one]; }));
  const boxes = read_.map((parts) => { const low = new Vector3(1e9, 1e9, 1e9), high = low.clone().negate(); for (const { geometry } of parts) { geometry.computeBoundingBox(); low.min(geometry.boundingBox.min); high.max(geometry.boundingBox.max); } return high.sub(low); });
  const all = rows.filter(({ id }) => isShaped(id)).map((row) => { const kind = ids.indexOf(row.id), box = boxes[kind], k = row.size ? row.size / Math.max(box.x, box.y, box.z) : 1; return { ...row, k, kind, parts: read_[kind], size: [box.x * k, box.y * k, box.z * k], middle: new Vector3(row.at[0], row.at[1] + (box.y * k) / 2, row.at[2]), matrix: new Matrix4().compose(new Vector3(...row.at), new Quaternion().setFromAxisAngle(up, row.turn || 0), new Vector3(k, k, k)), glow: SHAPED[row.id].glow, glass: SHAPED[row.id].glass, own: null }; });
  const shape = joined(all), looks = { solid: covered(pictures), glass: clear(), glow: burning() }, meshes = Object.keys(looks).filter((name) => shape[name]).map((name) => { fit?.(looks[name]); const mesh = new Mesh(shape[name], looks[name]); mesh.name = `shelf-${name}`; mesh.castShadow = mesh.receiveShadow = name === "solid"; if (name === "glass") mesh.renderOrder = 5; group.add(mesh); return mesh; });
  for (const parts of read_) for (const { geometry, material } of parts) { geometry.dispose(); material.dispose(); } let gone = false;
  const away = (one, n) => { one.own.then((thing) => { thing?.dispose(); }, () => {}); one.own = null; one.here = false; if (!gone) shape.shows(n, true); };
  return {
    group, materials: meshes.map(({ material }) => material), sizes: all.map(({ id, at, size }) => ({ id, at, size })), whole: () => all.flatMap((one, n) => (one.here ? [n] : [])),
    near(eye) {
      group.updateWorldMatrix(true, false); group.worldToLocal(v.copy(eye)); for (const one of all) one.off = one.middle.distanceTo(v); const wanted = new Set(all.filter((one) => one.off < close * (one.own ? 1.15 : 1)).sort((a, b) => a.off * (a.own ? 0.9 : 1) - b.off * (b.own ? 0.9 : 1)).slice(0, most));
      for (const [n, one] of all.entries()) {
        if (one.own && !wanted.has(one)) away(one, n); if (one.own || !wanted.has(one)) continue;
        const own = createThing(one.id, { from, fit }); one.own = own; own.then((thing) => { if (one.own !== own || gone) return; thing.group.position.set(...one.at); thing.group.rotation.y = one.turn || 0; thing.group.scale.setScalar(one.k); group.add(thing.group); one.here = true; shape.shows(n, false); }, () => { if (one.own === own) one.own = null; });
      }
    },
    dispose() { if (gone) return; gone = true; for (const [n, one] of all.entries()) if (one.own) away(one, n); group.removeFromParent(); for (const { geometry, material } of meshes) { geometry.dispose(); material.dispose(); } for (const one of Object.values(pictures)) one.dispose(); },
  };
};
