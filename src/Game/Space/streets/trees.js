/*! Open Historia — the trees of a real town, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Those within some steps of him are whole, with a trunk that forks and leaves on its twigs; the rest are balls of leaves on a plain trunk (walk/green.js has the shapes). plants.js says where they stand.
import { CustomBlending, Matrix4, OneFactor, Quaternion, Vector3, ZeroFactor } from "three";
import { ball, createBroad, createTreeShapes, many, trunk } from "../walk/green.js";
import { offNet } from "./pieces.js";

const CLOSE = 72, WHOLE = 160;
export const createTrees = (all, shadows = true) => {
  const shapes = createTreeShapes(all), crown = ball(6, 44, 0.36), post = trunk(), broad = createBroad(), east = new Vector3(), up = new Vector3(), south = new Vector3(), put = new Matrix4();
  // (As land/scene.js has it for all leaves: in a picture laid over another they must hide what is behind.)
  Object.assign(shapes.leafy, { blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor });
  // (Leaves on the far side of a crown look away from him: the sky must not shine in them, or mist seems to hang in the tree.)
  const { onBeforeCompile, customProgramCacheKey } = shapes.leafy; shapes.leafy.onBeforeCompile = (s, r) => { onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace("outgoingLight=seenFar(", "outgoingLight-=reflectedLight.indirectSpecular*.92;outgoingLight=seenFar("); }; shapes.leafy.customProgramCacheKey = () => `${customProgramCacheKey()}-town`;
  const hue = ({ id }) => [0.8 + 0.24 * ((id % 7) / 7), 0.86 + 0.16 * ((id % 5) / 5), 0.8];
  return {
    /** The trees of one piece: { meshes, turn, middle, near(x, z) }: `near`: he is there, in the piece's metres from its middle: those round him are drawn whole. */
    piece({ trees, i, j, wide, radius }) {
      const rows = []; for (let n = 0; n < trees.length; n += 5) { const id = trees[n + 4], one = { x: trees[n] - wide / 2, z: trees[n + 1] - wide / 2, y: trees[n + 2], r: trees[n + 3], tall: 0.92 + 0.26 * ((id % 11) / 11), id }; one.hue = hue(one); rows.push(one); }
      const [x, y, z] = offNet(i + 0.5, j + 0.5), l = Math.hypot(x, z); up.set(x, y, z); east.set(z / l, 0, -x / l); south.crossVectors(east, up); const turn = new Quaternion().setFromRotationMatrix(put.makeBasis(east, up, south)), middle = [x * radius, y * radius, z * radius];
      const far = many(crown, shapes.leafy, rows.length, { shade: shadows, tone: 0.8 }), posts = many(post, shapes.bark, rows.length, { shade: false, plain: true }), near = broad.map(({ wood, leaves }) => [many(wood, shapes.bark, WHOLE, { shade: shadows, plain: true }), many(leaves, shapes.leafy, WHOLE, { shade: shadows, tone: 0.8 })]); let was = null;
      // (A ball stands with its middle where the crown of a whole one is.)
      const balls = (list) => { posts.fill(list.map((one) => ({ ...one, hue: undefined, r: one.r * 1.15, tall: one.tall * 1.45 }))); far.fill(list.map((one) => ({ ...one, y: one.y + one.r * 1.75 * one.tall, r: one.r * 1.12, tall: one.tall * 1.05 }))); }; balls(rows); for (const pair of near) for (const one of pair) one.fill([]);
      return { meshes: [far, posts, ...near.flat()].map(({ mesh }) => mesh), turn, middle, near(px, pz) { if (was && Math.hypot(px - was[0], pz - was[1]) < 9) return false; const reach = Math.hypot(Math.max(0, Math.abs(px) - wide / 2), Math.max(0, Math.abs(pz) - wide / 2)), had = was; was = [px, pz]; if (reach > CLOSE && had && had[2]) { was[2] = true; return false; } const close = [], rest = []; for (const one of rows) (Math.hypot(one.x - px, one.z - pz) < CLOSE && close.length < WHOLE ? close : rest).push(one); was[2] = !close.length; balls(rest); near.forEach(([wood, leaves], k) => { const its = close.filter(({ id }) => id % broad.length === k); wood.fill(its.map((one) => ({ ...one, hue: undefined }))); leaves.fill(its); }); return true; } };
    },
    dispose() { shapes.dispose(); crown.dispose(); post.dispose(); for (const { wood, leaves } of broad) { wood.dispose(); leaves.dispose(); } },
  };
};
