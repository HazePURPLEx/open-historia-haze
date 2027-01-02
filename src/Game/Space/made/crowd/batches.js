/*! Open Historia — made worlds, crowds: submit looks sharing one rig together, AGPL-3.0-or-later (see LICENSE). */
import { atOnce } from "../../../../runtime/quiet.js";
import { BatchedMesh, DataArrayTexture, Matrix4, Sphere } from "three";

// Keep each original sheet's UVs, edges and mip chain. Build once when the pack opens.
function* sheets(looks) {
  const first = looks[0].sheet, { width, height } = first.image;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const stride = width * height * 4, data = new Uint8Array(stride * looks.length);
  for (const [i, { sheet }] of looks.entries()) {
    yield;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(sheet.image, 0, 0);
    data.set(ctx.getImageData(0, 0, width, height).data, stride * i);
  }
  const texture = new DataArrayTexture(data, width, height, looks.length);
  for (const key of ["colorSpace", "minFilter", "magFilter", "anisotropy", "generateMipmaps"]) texture[key] = first[key];
  texture.needsUpdate = true;
  return texture;
}

// The normal crowd cull and pose shader already handle space. Store the three
// instance rows in the batch matrix texture and leave the object transform alone.
export function batchShader(s) {
  s.vertexShader = s.vertexShader
    .replace("attribute vec4 aAt,aHow,aRows,bone,much;", "vec4 aAt,aHow,aRows;attribute vec4 bone,much;flat out float vSheet;")
    .replace("#include <batching_vertex>", `
      mat4 pose_ = getBatchingMatrix(getIndirectIndex(gl_DrawID));
      aAt = pose_[0]; aHow = pose_[1]; aRows = pose_[2]; vSheet = aHow.z;
      mat4 batchingMatrix = mat4(1.);
    `);
  s.fragmentShader = s.fragmentShader
    .replace("uniform sampler2D sheet;", "uniform highp sampler2DArray sheet;flat in float vSheet;")
    .replace("texture2D(sheet,vOnto*1.0000153)", "texture(sheet,vec3(vOnto*1.0000153,vSheet))");
}

function* batch(sets, levels, capacity, material, group, held, scene) {
  const shadow = material.isShadowMaterial;
  let vertices = 0, indices = 0;
  for (const { look } of sets) for (const level of levels) {
    const g = look.levels[level];
    vertices += g.attributes.position.count;
    indices += g.index.count;
  }
  const mesh = new BatchedMesh(capacity, vertices, indices, material);
  Object.assign(mesh, { visible: false, matrixAutoUpdate: false, frustumCulled: false, perObjectFrustumCulled: false,
    sortObjects: false, receiveShadow: true, boundingSphere: new Sphere() });
  mesh.userData.crowdBatch = true;
  mesh.userData.dry = Boolean(shadow);
  if (shadow) mesh.renderOrder = 2;
  group.push(mesh);
  held.push(mesh, material);
  scene.add(mesh);

  // Reuse a dense prefix of slots. A person can occupy two during an LOD fade.
  let used = 0, previous = 0;
  const matrix = new Matrix4();
  const stream = {
    mesh,
    put(to) {
      if (used === mesh.instanceCount) mesh.addInstance(to.id);
      else {
        if (used >= previous) mesh.setVisibleAt(used, true);
        if (mesh.getGeometryIdAt(used) !== to.id) mesh.setGeometryIdAt(used, to.id);
      }
      mesh.setMatrixAt(used++, matrix);
    },
    finish() {
      for (let i = used; i < previous; i++) mesh.setVisibleAt(i, false);
      mesh.visible = used > 0;
      previous = used;
      used = 0;
    },
  };
  for (const [layer, { look, nets, shades }] of sets.entries()) {
    const targets = shadow ? shades : nets;
    for (const level of levels) {
      yield;
      const g = look.levels[level];
      targets[shadow ? level - levels[0] : level] = { stream, id: mesh.addGeometry(g), layer, list: matrix.elements, triangles: g.index.count / 3 };
    }
  }
  return stream;
}

// In pieces, for whoever can wait (runtime/quiet.js).
export function* batchingLooks({ made, sets, most, group, held, skinOf, shadeOf }) {
  const streams = [];
  // Without the extension Three would issue one draw per person. Keep instancing there.
  if (!made.renderer?.extensions?.has("WEBGL_multi_draw")) return streams;
  const groups = new Map();
  for (const set of sets) {
    const { moves, sheet } = set.look;
    if (!groups.has(moves)) groups.set(moves, new Map());
    const sizes = groups.get(moves), key = sheet.image.width + "x" + sheet.image.height + "x" + set.look.levels.length;
    if (!sizes.has(key)) sizes.set(key, []);
    sizes.get(key).push(set);
  }
  for (const [moves, sizes] of groups) for (const same of sizes.values()) {
    if (same.length < 2) continue;
    // Four finenesses, or five with one for face to face; all of a group have as many.
    const last = same[0].look.levels.length - 1, near = Array.from({ length: last }, (_, n) => n);
    const sheet = yield* sheets(same.map(set => set.look));
    if (!sheet) continue;
    held.push(sheet);
    const skin = bones => skinOf(made.all, { moves, sheet }, bones);
    streams.push(yield* batch(same, near, most * 2, skin(4), group, held, made.scene),
      yield* batch(same, [last], most, skin(1), group, held, made.scene),
      yield* batch(same, [last - 2, last - 1], most, shadeOf(made.all, { moves }, true), group, held, made.scene));
  }
  return streams;
}
export const batchLooks = (how) => atOnce(batchingLooks(how));
