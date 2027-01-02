// The people: him and her. See CONTRACT.md for what each call does.
import { breathe, isQuiet, piece } from "../../../runtime/quiet.js";
import { BackSide, DoubleSide, Color, Group, Bone, SkinnedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, BufferGeometry, BufferAttribute, SphereGeometry, Matrix4, Vector2, Vector3, Quaternion, RepeatWrapping } from "three";
import { openPack } from "./data.js"; import { besideNeck, collarDown, rollDown, layDown, lieOn, strapsUp, without } from "./nape.js";
import { ballRound } from "./sphere.js";
import { atOnce } from "./steps.js";
import { DIP, Figure, Tie, normals, onPoints, spread, seatOf } from "./figure.js";
import { lids, lowLashes } from "./lids.js"; import { opened } from "./opening.js"; import { lining, OF_LIDS, apart, facesOf, whole } from "./expressions.js";
import { PeopleSkeleton } from "./skeleton.js";
import { alongJaw, beardGeometry, beardLength, faceBeard, fitBeard, fitWhole, stubbleOn, tuftsOn, wholeBeard } from "./beard.js";
import { skinMaterial, HIDES, clothMaterial, eyeMaterial, lashMaterial, hairMaterial, metalMaterial, glassMaterial, hairShadow, clothShadow, shadowMaterials, underSkirt, picture, flat, FABRICS, PATTERNS } from "./materials.js";
import { glasses, faceOf, earrings, clasp } from "./extras.js"; import { jewels } from "./jewels.js"; import { edgeOf, tuckedAway, gathered, IN_CODE, METALS, SMALL, made, skullOf, underHat, underHood } from "./wear.js";
import { createPress, pressOn } from "../move/press.js"; import { openPart } from "../parts/real.js";
import { aside, throughNeck } from "./drape.js"; import { beside, laying, readyBeside } from "./laying.js"; import { closer, overBelt, slanting, above, hoodOf, movedOut, placesOn, belowCuff, easeOut, endAt, hidden, inside, intoBoot, intoCuff, hanging, intoSkirt, laidWith, movesWith, calmed, pairUp, pairing, rims, sharing, skirtLap, weighed, wholePieces, slitShut, slitSat, sits, slitUnder, intoBand, evenly } from "./layers.js";
import { unpackSculpt } from "./sculpt.js"; import { between, plainFar, rounded } from "./round.js"; import { Clay, patchOf, withPatch } from "./clay.js";
import { layMix, onPillow } from "./pillow.js"; import { pictured, WHOLE_HEADS, soundHead, openHead, headFrom, jawOf, fitHead, fitting, underHead, slimOn, hatOn, headGeometry, headMaterial, headShadow, openMouth, lookOf, paintHead, seat, seating } from "./heads.js"; import { mixName, mixOf, wornMix } from "./mixed.js"; import { createMixing } from "./mixing.js"; import { toLay } from "./head-shape.js"; import { jawFor } from "./mouth.js"; import { again, spare } from "./spare.js";
import { bandsOn, dyeOf, dyeOn, limbsOf, mendStrips, newBands, packBands } from "./strips.js";
import { COLOURS, SKINS, HAIR_COLOURS, EYE_COLOURS, LIP_COLOURS, LID_COLOURS, WARDROBE, DEFAULT_LOOK, FACE_KEYS } from "./names.js";
import { drawnIn, facing, handsOf, placed } from "./hands.js";
export { WHOLE_HEADS } from "./heads.js";
export { SHAPES, WARDROBE, COLOURS, SKINS, HAIR_COLOURS, EYE_COLOURS, LIP_COLOURS, LID_COLOURS, PAINT, DEFAULT_LOOK } from "./names.js";

const { abs } = Math, OWN = new URL("../../assets/people/", import.meta.url).href;
const hexOf = (list, v, d) => (v?.[0] === "#" ? v : (list.find((c) => c.key === v) ?? list.find((c) => c.key === d) ?? list[0]).hex);
const JEWEL = { gem: { color: "#5b8df0", roughness: .06, metalness: .45, emissive: "#1c3f96", emissiveIntensity: .30, flatShading: true, side: DoubleSide }, silk: { color: "#b9cbf0", roughness: .42, side: DoubleSide }, green: { color: "#2f9a5c", roughness: .06, metalness: .4, emissive: "#0c4a28", emissiveIntensity: .35, flatShading: true }, leaf: { color: "#5f7d2c", roughness: .55, side: DoubleSide }, twig: { color: "#4d3b24", roughness: .8 }, bloom: { color: "#f2e9df", roughness: .5, side: DoubleSide } };   // (stones and ribbons in hair: jewels.js)
const FADED = "hair-fade";   // (his only style cut so that it thins out down the skin: its colour there goes over the whole of that, not over the last finger of it)
const attr = (a, k, norm) => new BufferAttribute(a, k, norm);

// A collar stays on the shoulders when the neck bends; a hem across the lap is one piece, not two legs of cloth.
// A jumpsuit's file ties each of its trouser legs to both legs, a good part to the other one, so it hung behind and the shin of whoever walked came out of it. From the crotch down each goes with its own, as other trousers do.
export const ownLegs = (f, d, { I, W }) => {
  if (d.meta.slot !== "onepiece" || !d.meta.legs) return { I, W }; const B = f.data.meta.bones, crotch = f.data.joints[B.indexOf("upperleg01.L") * 6 + 1] - .09, own = [".L", ".R"].map((q, k) => new Map(B.flatMap((n, i) => (/^(upper|lower)leg/.test(n) && n.endsWith(k ? ".L" : ".R") ? [[i, B.indexOf(n.slice(0, -2) + q)]] : [])))); I = Uint8Array.from(I); W = Uint8Array.from(W);
  for (let i = 0; i < d.pos.length / 3; i++) { const t = Math.min(1, Math.max(0, (crotch - d.pos[i * 3 + 1]) / .12)); if (!t) continue; const to = own[d.pos[i * 3] > 0 ? 0 : 1];
    for (let c = i * 4; c < i * 4 + 4; c++) { const bone = to.get(I[c]); if (bone === undefined || !W[c]) continue; let e = i * 4; while (e < i * 4 + 4 && !(I[e] === bone && W[e])) e++; if (e === i * 4 + 4) { if (t > .5) I[c] = bone; continue; } const m = Math.round(W[c] * t); W[e] += m; W[c] -= m; } }
  return { I, W };
};
const slotRules = (slot, f, pos, sleeveless, skirt) => {
  if (slot !== "top" && slot !== "onepiece" && slot !== "over" && !skirt) return null;
  const B = f.meta.bones, at = (n) => B.indexOf(n), root = at("spine01"), hip = f.data.joints[at("upperleg01.L") * 6 + 1] - .05, neck = [at("neck01"), at("neck02"), at("neck03"), at("head")], pair = ["upperleg01", "upperleg02", "lowerleg01", "lowerleg02"].map((n) => [at(n + ".L"), at(n + ".R")]);
  const arms = sleeveless ? ["L", "R"].map((q) => [at("shoulder01." + q), ["upperarm01.", "upperarm02.", "lowerarm01."].map((n) => at(n + q))]) : [];
  const J = f.data.joints, trunk = [...["root", "spine05", "spine04", "spine03", "spine02", "spine01"].map(at), ...["L", "R"].flatMap((q) => [at("upperleg01." + q), at("upperleg02." + q)])], feet = ["L", "R"].map((q) => [at("lowerleg02." + q), at("foot." + q), at("toe." + q)]);
  const limb = ["L", "R"].map((q) => ["upperarm01.", "lowerarm01.", "wrist."].map((n) => J.subarray(at(n + q) * 6, at(n + q) * 6 + 3))), on = ["L", "R"].map((q) => ["upperarm02.", "lowerarm01.", "lowerarm02."].map((n) => at(n + q)));
  /** How far down the arm a point of a sleeve is: 0 the shoulder, 1 the elbow, 2 the wrist. */
  const down = (i, [a, b, c]) => { let best = 9, t = 0; for (const [p, q, k] of [[a, b, 0], [b, c, 1]]) { const d = [0, 1, 2].map((e) => q[e] - p[e]), v = [0, 1, 2].map((e) => pos[i * 3 + e] - p[e]), u = Math.min(1.2, Math.max(0, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))), l = Math.hypot(v[0] - u * d[0], v[1] - u * d[1], v[2] - u * d[2]); if (l < best) { best = l; t = k + u; } } return best < .14 ? t : 0; };
  return (i, sum) => {
    for (const [leg, ...foot] of feet) for (const n of foot) { sum[leg] += sum[n]; sum[n] = 0; }
    // the lower half of a sleeve belongs to the arm alone, however near the ribs it hangs
    if (!sleeveless && !skirt) { const e = pos[i * 3] > 0 ? 0 : 1, x = Math.abs(pos[i * 3]) - limb[0][0][0]; if (x > .02) { const t = down(i, limb[e]), k = Math.min(1, Math.max(0, (t - .06) / .22)); if (k) for (const n of trunk) { const m = sum[n] * k; sum[n] -= m; sum[on[e][t < 1 ? 0 : t < 1.5 ? 1 : 2]] += m; } } }
    for (const [to, from] of arms) for (const n of from) { sum[to] += sum[n] * .3; sum[root] += sum[n] * .7; sum[n] = 0; }
    for (const n of neck) { sum[root] += sum[n]; sum[n] = 0; }
    const t = Math.min(1, Math.max(0, pos[i * 3] / (.26 + .5 * Math.max(0, hip - pos[i * 3 + 1])) + .5)), s = t * t * (3 - 2 * t);
    // below the hips a skirt goes by height alone, so its hem is one line and never a row of points
    if ((skirt || slot === "onepiece") && Math.abs(pos[i * 3]) < .32) {
      const y = pos[i * 3 + 1], soft = (v) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); }, leg = soft((hip + .03 - y) / .14), shin = soft((J[at("lowerleg01.L") * 6 + 1] + .03 - y) / .12);
      if (leg) { let legs = 0, rest = 0; for (const [l, r] of pair) { legs += sum[l] + sum[r]; sum[l] = sum[r] = 0; } for (const n of trunk) { rest += sum[n] * leg; sum[n] *= 1 - leg; } const all = legs + rest; sum[pair[1][0]] = all * (1 - shin); sum[pair[2][0]] = all * shin; }
    }
    for (const [l, r] of pair) { const w = sum[l] + sum[r]; sum[l] = w * s; sum[r] = w * (1 - s); }
  };
};

// Lets the page draw and answer before going on. Nothing without a page, or with one nobody looks at (a browser holds its clocks back there).
/** Runs what is done a little at a time (`work`, a generator) so that the page goes on meanwhile. */
const slowly = async (work, most = 10) => { let from = performance.now(), s = work.next(); while (!s.done) { if (performance.now() - from >= piece(most)) { const wait = breath(); if (wait) await wait; from = performance.now(); } s = work.next(); } return s.value; };
const breath = () => (globalThis.document && !document.hidden ? (isQuiet() ? breathe() : new Promise((done) => setTimeout(done, 0))) : null);

/** What shape a body has now, in two numbers: another one, however little, gives others. */
const onNow = (f) => { let a = 2166136261, b = 5381; for (const of of [f.pos, f.joints]) { const all = new Uint32Array(of.buffer, of.byteOffset, of.length); for (let i = 0; i < all.length; i++) { a = Math.imul(a ^ all[i], 16777619); b = Math.imul(b, 33) + all[i] | 0; } } return `${a} ${b}`; };

/** What of a look comes out of files of its own: { where it is worn: its key, or "none" }. */
const wantsOf = (L) => { const want = { under: L.wear.under, top: L.wear.top, bottom: L.wear.bottom, onepiece: L.wear.onepiece, over: L.wear.over ?? "none", shoes: L.wear.shoes, necklace: L.wear.necklace === "chain" ? "necklace" : "none", hair: L.hair === "none" ? "none" : `hair-${L.hair}` }; if (want.onepiece !== "none") { want.top = "none"; want.bottom = "none"; } return want; };
const HEM = .25;   // (how much of the way the hem of a top goes with the thighs of somebody who stands or walks: #part)
const PLAITED = /hair-(braid|sidebraids)$/, ROUNDED = /hair-(medium|straight|flowing|blunt)$/;   // (one plait, or two; and the hair that goes over her shoulder in a bend: in waves, plaits and short ends the same makes a knot or a tear there)
class Person {
  /** `as`: { shape, look } to begin with, in the place of the plain look everybody has: made once, not twice. */
  constructor(lib, who, data, as = null) {
    this.lib = lib; this.who = who; this.version = 0; this.press = createPress(); this.figure = new Figure(data);
    const { meta } = data, root = this.root = new Group(); root.name = who; root.visible = false;
    this.bones = {}; const list = meta.bones.map((n) => { const b = new Bone(); b.name = n; return this.bones[n] = b; });
    meta.parents.forEach((p, i) => (p < 0 ? root : list[p]).add(list[i]));
    this.skeleton = new PeopleSkeleton(list, list.map(() => new Matrix4()));
    this.raised = { value: new Vector2() }; this.pit = { value: new Vector3() };
    this.skeleton.before = () => this.#lap();   // also right before each picture, whoever moved the bones
    this.meshes = []; this.worn = {}; this.small = {}; this.settled = Promise.resolve();
    // Cloth, hair and skin give way to whatever presses on them; the movement says where that is.
    this.shadow = {}; for (const kind of ["cloth", "skin"]) { const s = shadowMaterials(); this.shadow[kind] = { depth: pressOn(s.depth, this.press, kind), dist: pressOn(s.dist, this.press, kind) }; } this.hairShade = hairShadow(lib.strips, this.press);
    this.skin = skinMaterial(lib.skin[who]); this.bodySkin = skinMaterial(lib.skin[who], this.skin.userData.u, this.press); Object.assign(this.bodySkin.userData.u, { raised: this.raised, pit: this.pit }); underSkirt(this.shadow.skin.depth, this.bodySkin.userData.u.skirted); this.bodySkin.userData.u.throat.value.set(...[1, 2].map((c) => data.joints[meta.bones.indexOf("neck01") * 6 + c])); this.lash = lashMaterial(this.skin.userData.u.tone); this.eyeMat = eyeMaterial(this.skin.userData.u.tone);
    // head, with the face's movements
    const head = this.head = this.#mesh(apart(data, lib.light && data.headL || data.headI), data.headV, this.skin);
    const uv = Float32Array.from(data.headUv, (v) => v / 65535); head.geometry.setAttribute("uv", attr(uv, 2)); head.geometry.setAttribute("part", attr(lining(data), 1, true)); head.geometry.setAttribute("scalpy", attr(data.headScalp, 1, true)); head.geometry.setAttribute("beardy", attr(data.headBeard, 1, true));
    const body = this.body = this.#mesh(data.bodyI, data.bodyV, this.bodySkin); if (data.lashGrow) this.grow = Float32Array.from(data.lashGrow, (v) => v * 5e-5);
    body.geometry.setAttribute("uv", attr(Float32Array.from(data.bodyUv, (v) => v / 65535), 2)); body.geometry.setAttribute("part", attr(new Uint8Array(data.bodyV.length), 1, true)); body.geometry.setAttribute("scalpy", attr(data.bodyPalm, 1, true)); body.geometry.setAttribute("beardy", attr(new Uint8Array(data.bodyV.length), 1, true));
    if (!lib.light && lib.hands !== false) this.#hands();
    const lash = this.lashes = this.#mesh(data.lashI, data.lashV, this.lash); lash.geometry.setAttribute("uv", attr(Float32Array.from(data.lashUv, (v) => v / 65535), 2)); lash.geometry.setAttribute("grow", attr(this.grow ?? new Float32Array(data.lashV.length * 3), 3)); lash.geometry.setAttribute("low", attr(data.lowLash ?? lowLashes(data), 1, true)); lash.castShadow = false;
    for (const m of [head, body]) m.geometry.setAttribute("rest", attr(spread(data.pos, m.V, 3, new Float32Array(m.V.length * 3)), 3));
    for (const m of [head, lash]) this.#faces(m, m === head ? data.headV : data.lashV);
    // eyes
    const eg = lib.eye; this.eyeL = new Mesh(eg, this.eyeMat); this.eyeR = new Mesh(eg, this.eyeMat); this.bones.head.add(this.eyeL, this.eyeR);
    this.throat = new Mesh(eg, new MeshBasicMaterial({ color: "#1c0806", side: BackSide })); this.throat.visible = false; this.bones.head.add(this.throat);   // the dark at the back of an open mouth
    this.face = Object.fromEntries(FACE_KEYS.map((k) => [k, 0]));
    this.setShape({}); this.setLook(as?.look ?? DEFAULT_LOOK[who], false, false, as?.shape ?? null);
  }
  #mesh(tri, V, mat) {
    const g = new BufferGeometry(), n = V.length, d = this.figure.data;
    g.setIndex(attr(n < 65536 ? Uint16Array.from(tri) : tri, 1)); g.setAttribute("position", attr(new Float32Array(n * 3), 3)); g.setAttribute("normal", attr(new Float32Array(n * 3), 3));
    g.setAttribute("skinIndex", attr(spread(d.si, V, 4, new Uint8Array(n * 4)), 4)); g.setAttribute("skinWeight", attr(spread(d.sw, V, 4, new Uint8Array(n * 4)), 4, true));
    g.setAttribute("arm", attr(this.#arm(g), 1, true)); return this.#add(g, mat, V);
  }
  /** Their hands as they are drawn (hands.js). They are no part of `meshes`: whatever asks where a hand is asks the body. */
  #hands() {
    const h = handsOf(this.figure.data, this.who), g = new BufferGeometry(), n = h.V.length, body = this.meshes.length; g.setIndex(attr(Uint16Array.from(h.I), 1)); for (const k of ["position", "normal"]) g.setAttribute(k, attr(new Float32Array(n * 3), 3));
    g.setAttribute("skinIndex", attr(spread(h.si, h.V, 4, new Uint8Array(n * 4)), 4)); g.setAttribute("skinWeight", attr(spread(h.sw, h.V, 4, new Uint8Array(n * 4)), 4, true)); g.setAttribute("arm", attr(this.#arm(g), 1, true)); g.setAttribute("uv", attr(h.uv, 2)); g.setAttribute("nail", attr(h.nail, 3));
    g.setAttribute("scalpy", attr(h.palm, 1, true)); for (const k of ["part", "beardy"]) g.setAttribute(k, attr(new Uint8Array(n), 1, true)); g.setAttribute("rest", attr(spread(placed(h, this.figure.data.pos, new Float32Array(h.n * 3)), h.V, 3, new Float32Array(n * 3)), 3));
    this.hands = { h, now: new Float32Array(h.n * 3), mesh: this.#add(g, this.bodySkin, h.V) }; this.meshes.length = body;
  }
  #placeHands() { if (!this.hands) return; const { h, now, mesh } = this.hands, a = mesh.geometry.attributes; placed(h, this.figure.pos, now); spread(now, h.V, 3, a.position.array); facing(h, now, a.normal.array, this.figure.nor); a.position.needsUpdate = a.normal.needsUpdate = true; }
  /** How much each corner belongs to an arm or a hand (or to the neck, which the face's own mesh has to go on meeting exactly). */
  #arm(g) { const B = this.figure.meta.bones, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, w = B.map((n) => (/^(upperarm02|lowerarm|wrist|finger|neck02|neck03|head)/.test(n) ? 1 : /^(upperarm01|neck01)/.test(n) ? .6 : 0)), o = new Uint8Array(si.length / 4); for (let i = 0; i < o.length; i++) { let s = 0; for (let c = 0; c < 4; c++) s += w[si[i * 4 + c]] * sw[i * 4 + c]; o[i] = Math.min(255, s * 1.6); } return o; }
  #add(g, mat, V) {
    const m = new SkinnedMesh(g, mat); m.V = V; m.bind(this.skeleton, new Matrix4()); m.computeBoundingSphere = ballRound; m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
    const shade = mat === this.skin || mat === this.lash ? this.lib.shadow : mat === this.bodySkin ? this.shadow.skin : this.shadow.cloth; m.customDepthMaterial = shade.depth; m.customDistanceMaterial = shade.dist;
    this.root.add(m); this.meshes.push(m); return m;
  }
  #faces(mesh, V) {
    const g = mesh.geometry, P = [], N = [];
    const all = facesOf(this.figure.data, this.figure.tri);
    all[mesh === this.head ? "head" : "lash"].forEach(([go, turn], i) => { const own = /^blink/.test(all.names[i]) || OF_LIDS.includes(all.names[i]); P.push(attr(own ? go.slice() : go, 3)); N.push(attr(own ? turn.slice() : turn, 3)); });   // (the lids are each face's own, see #lids; the rest is the same for everybody with this body)
    g.morphAttributes.position = P; g.morphAttributes.normal = N; g.morphTargetsRelative = true; mesh.updateMorphTargets();
  }
  setShape(shape = {}, byHand = false) {
    this.next = null; const f = this.figure, own = this.whole; f.jaw = own ? own.jaw ??= jawOf(own.got) : null; f.set(shape); this.shape = { ...shape }; this.skull = null;
    for (const m of [this.head, this.body, this.lashes]) this.#fill(m, f.pos, f.nor); this.#placeHands(); if (this.whole) this.#fitHead(this.along);
    for (const w of Object.values(this.worn)) if (!w.hair) this.#fit(w); else if (byHand && !this.lay && !this.#underHair(w)) this.#fit(w, true); else { w.lies = null; this.#stopLaying(); } this.#tuckIn(); this.#small(true); this.#shave();
    // While a slider is being drawn along, long hair goes with the head as it was laid, cloth keeps the way it lies on a lap, and the lids the way they shut; all are done anew once the slider rests, as that takes a moment.
    const now = performance.now(), along = this.along = now - (this.shapedAt ?? -9999) < 260, hair = this.worn.hair, later = along && hair?.laid && !hair.lies; clearTimeout(this.laying);
    if (later) this.#fit(hair, true); else if (!this.turning) this.#drape(); if (along) this.laying = setTimeout(() => { this.along = false; if (this.gone) return; if (this.whole) this.#seatAnew(); if (later) this.#drape(); this.#lids(); this.version++; this.lib.woke?.(); }, 170);
    this.shapedAt = performance.now();
    if (this.worn.top && this.worn.bottom?.lap && !this.#tucks()) this.worn.top.mat.userData.u.cutY.value = this.#waist(this.worn.bottom, this.worn.top);
    const w = f.want, lean = 1 - .55 * Math.max(0, w.weight) - .6 * Math.max(0, w.stomach);
    this.bodySkin.userData.u.muscle.value.set(Math.max(0, (.42 + .75 * w.muscle) * lean + (this.who === "her" ? -.10 : 0)), Math.max(0, Math.min(1.35, (.18 + 1.05 * w.abs + .28 * w.muscle) * lean + (this.who === "her" ? -.08 : 0))));
    this.skin.userData.u.brow.value = 1 + .45 * w.browThickness;
    const { bones, parents } = f.data.meta, J = f.joints; this.rest = {}; this.radii = {}; this.girth = f.girth; this.mouth = f.mouth; this.eyes = f.eyes;
    bones.forEach((n, i) => {
      const o = i * 6, p = parents[i] * 6, h = [J[o], J[o + 1], J[o + 2]]; this.rest[n] = { head: h, tail: [J[o + 3], J[o + 4], J[o + 5]] }; this.radii[n] = f.radii[i];
      this.bones[n].position.set(h[0] - (p >= 0 ? J[p] : 0), h[1] - (p >= 0 ? J[p + 1] : 0), h[2] - (p >= 0 ? J[p + 2] : 0)); this.skeleton.boneInverses[i].makeTranslation(-h[0], -h[1], -h[2]);
    });
    this.#eyes(); if (this.whole) this.#lieOn(); this.#lids();   // (that head itself was fitted above, on this same body)
    if (this.extras?.length) this.#extras();
    if (this.look) this.#strips();
    this.version++;
  }
  /** The eyes shut as this face's own lids do. (three.js keeps a mesh's movements on the graphics card until it is let go.) */
  #lids() {
    const f = this.figure; let l = lids(f, 1, undefined, this.along), r = lids(f, -1, undefined, this.along); if (!l && !r) return; if (!l || !r) { f.lids = null; l = lids(f, 1); r = lids(f, -1); if (!l || !r) return; }
    const put = (k, s) => { const at = FACE_KEYS.indexOf(k); for (const m of [this.head, this.lashes]) { const g = m.geometry; spread(s.move, m.V, 3, g.morphAttributes.position[at].array); spread(s.turn, m.V, 3, g.morphAttributes.normal[at].array); } }; put("blinkL", l.shut); put("blinkR", r.shut);
    for (const k of OF_LIDS) { const both = l[k], o = r[k]; for (const i of o.on) for (let c = i * 3; c < i * 3 + 3; c++) { both.move[c] += o.move[c]; both.turn[c] += o.turn[c]; } put(k, both); } for (const m of [this.head, this.lashes]) m.geometry.dispose();
  }
  #eyes() { const f = this.figure; this.eyeL.position.fromArray(f.eyes.left); this.eyeR.position.fromArray(f.eyes.right); this.eyeL.scale.setScalar(f.eyeSize.left * .985); this.eyeR.scale.setScalar(f.eyeSize.right * .985);
    const [, y, z] = f.mouth.lips, s = (f.eyes.left[1] - y) / .0625; this.throat.position.set(0, y - .005 * s, z - .038 * s); this.throat.scale.set(.028 * s, .021 * s, .020 * s); }
  /** What was shaped by hand. Whether it is another than before: the shape has to be made again then. */
  #from(L) {
    const s = typeof L.sculpt === "string" ? L.sculpt : "", f = this.figure; if (s === (this.sculpted ?? "")) return false;
    this.sculpted = s; f.sculpt = s ? unpackSculpt(s, f.n, f.n + (this.patch?.pts.length || 0)) : null; return true;
  }
  /** How high the shoes among `got` lift them, before they are on. */
  #heels(got) { const f = this.figure, shoes = (got.find(([slot, , g]) => slot === "shoes" && g)?.[2] ?? this.worn.shoes)?.data.meta; f.lift = shoes?.lift ?? 0; f.heel = shoes?.heel ?? 0; f.bends = Boolean(shoes?.bends); }
  /** Somebody else in their place, all of whose things are here (`got`, as setLook has them): what the last one wore comes off, and the body is made once for the new one's head, face and heels. What they wear is put on after it. */
  #anew(got, own, head) {
    const f = this.figure; this.#from(this.look); for (const [slot, key, g] of got) if ((g || key === "none") && this.worn[slot]?.key !== key) { this.#off(slot); if (slot === "hair") this.#dropOld(); }
    this.#heels(got);
    this.shape = this.next; this.shapedAt = -9999; if (!this.#ownHead(own, head)) { this.turning = true; this.setShape(this.shape); this.turning = false; } if (this.whole) this.whole.shaped = JSON.stringify(this.look.heads?.[own]?.shape ?? null);
  }
  /** One of his own heads (look.head, heads.js) in the place of ours, hair and all; null: ours again. The body takes its skin. */
  #ownHead(key, got) {
    const was = this.whole; if ((was?.key ?? "") === (got ? key : "") && (was?.got ?? null) === got) return false; if (was) { this.whole = null; this.meshes.splice(this.meshes.indexOf(was.mesh), 1); this.root.remove(was.mesh); was.mesh.geometry.dispose(); was.mesh.material.dispose(); this.#shorn(was); if (!got) this.meshes.unshift(this.head); }
    if (got) { const opens = openMouth(got), { hideKind, hideB, hideGlow, hideSet, scaled, scaleMap, scaleC } = this.skin.userData.u, mesh = this.#add(headGeometry(got), headMaterial(got, { hideKind, hideB, hideGlow, hideSet, scaled, scaleMap, scaleC }), null), shade = opens ? headShadow(mesh.material) : this.lib.shadow; mesh.customDepthMaterial = shade.depth; mesh.customDistanceMaterial = shade.dist; mesh.renderOrder = 5; this.whole = { key, got, mesh, opens }; for (const h of [this.worn.hair]) if (h) h.lies = null; if (!was) this.meshes.splice(this.meshes.indexOf(this.head), 1); }   // (what is not drawn is nothing a hand could come to lie on either)
    const own = !got; this.head.visible = own; this.lashes.visible = own; this.eyeL.visible = this.eyeR.visible = own; this.turning = true; this.setShape(this.shape); this.turning = false; this.setFace({}); return true;   // (the hair is laid once, when all of them is on: setLook)
  }
  /** Scales on all of them, where the skin of their head has them (skin.js): small down to the foot of the neck. */
  #scales(head) { const u = this.skin.userData.u, on = head?.data.meta.scaly; u.scaleMap.value = on ? head.scales : null; u.scaled.value = on ? this.figure.joints[this.figure.meta.bones.indexOf("neck01") * 6 + 1] : 0; }
  /** Only this head's own sliders have moved: the body and the clothes are as they were. The hair is set on the new face once the slider rests, as that takes a moment. */
  #reface() {
    const w = this.whole, seat = w.seat, now = performance.now(), along = now - (this.facedAt ?? -9999) < 260; this.facedAt = now; this.#fitHead(true); clearTimeout(this.facing); if (this.extras?.length) this.#extras();
    const rest = () => { if (this.gone || !this.whole) return; const h = this.worn.hair; if (h) h.lies = null; if (this.small.hat) this.#small(true); this.#seatAnew(); if (h) this.#drape(); this.version++; this.lib.woke?.(); }; if (!along) rest(); else { w.seat = seat; this.facing = setTimeout(rest, 170); }
  }
  /** For somebody whom nobody sees yet: how another head sits on the body they will have, worked out a little at a time before it is put on (#ownHead), which then has it (`ahead`). False: they are gone or somebody else by now. */
  async #fitAhead(got, own, head, past) {
    const f = this.figure, was = [f.lift, f.heel, f.bends, f.jaw], shaped = this.look.heads?.[own]?.shape; this.#from(this.look); this.#heels(got); f.jaw = jawOf(head); f.set(this.next ?? this.shape); const on = onNow(f), fit = await slowly(fitting(f, head, null, shaped)), over = await past(); if (onNow(f) === on) this.ahead = { got: head, shaped, on, fit };
    [f.lift, f.heel, f.bends] = was; if (over && !this.gone && !this.next) { f.jaw = was[3]; f.set(this.shape); } return !over;
  }
  #fitHead(live = false) {
    const w = this.whole, f = this.figure, shaped = this.look?.heads?.[w.key]?.shape, ahead = this.ahead, fit = !live && ahead?.got === w.got && ahead.shaped === shaped && ahead.on === onNow(f) ? ahead.fit : fitHead(f, w.got, live ? w.fit : null, shaped), g = w.mesh.geometry.attributes, u = w.mesh.material.userData.u; this.ahead = null; w.fit = fit; w.was = w.seat ?? w.was; w.seat = null; w.under = underHead(f, fit); this.skull = null;
    g.position.array.set(fit.pos); g.position.needsUpdate = true; g.normal.array.set(fit.turn); g.normal.needsUpdate = true; g.low.array.set(fit.low); g.low.needsUpdate = true; g.skinIndex.array.set(fit.si); g.skinWeight.array.set(fit.sw); g.skinIndex.needsUpdate = g.skinWeight.needsUpdate = true; u.cut.value.set(fit.cut, fit.fade); u.throat.value.set(...[1, 2].map((c) => f.joints[f.data.meta.bones.indexOf("neck01") * 6 + c])); u.unit.value = fit.unit;
    const p = this.body.geometry.attributes.position; if (!this.off?.bones.has("head")) w.under.sink(p.array); p.needsUpdate = true;
    this.#lieOn(); this.#shave();
  }
  /** How our hair sits on it. While a slider of the body is drawn along the skull is the last one's (it is the same to a ten thousandth of a millimetre, but where she grows taller); it is done anew once that rests. */
  #seatAnew() { const h = this.worn.hair; this.whole.seat = null; if (h) { this.#fit(h, Boolean(h.laid)); this.#tintHead(); } }
  #seat() { const w = this.whole; return w.seat ??= seat(this.figure, w.fit, w.got, this.along ? w.was : null); }
  /** Where the face of his own head is, for hands and lips to find, in the place of ours. */
  #lieOn() {
    const f = this.figure, { lobe: [x, y, z], eye, ...at } = this.whole.fit.lies; this.mouth = { ...f.mouth, ...at, lobeL: [x, y, z], lobeR: [-x, y, z], earL: [x, y + .030, z], earR: [-x, y + .030, z] }; this.eyes = { left: eye, right: [-eye[0], eye[1], eye[2]] }; this.eyeL.position.fromArray(this.eyes.left); this.eyeR.position.fromArray(this.eyes.right);
  }
  /** What is got hold of to shape them by hand; and what stands in for his skin where his underwear always is. */
  get clay() { return this.shapes ??= new Clay(this); }
  get patch() { const f = this.figure, d = f.data, g = d.trunks; if (d.patch !== undefined) return d.patch; if (!g) return d.patch = null; this.#ties(g, "trunks"); return d.patch = patchOf(d, g.data, g.tie, g.bones); }
  /** Some of the skin was moved by hand (clay.js): it is drawn again there, with all that is worn over it. What takes longer waits until setShape, when the hand lets go. */
  shaped(moved, ring, corners) {
    const f = this.figure, on = new Uint8Array(f.n); let head = false, patch = false; for (const i of moved) if (i < f.n) on[i] = 1; else patch = true;
    for (const [m, { start, of }] of [[this.head, corners.head], [this.body, corners.body], [this.lashes, corners.lashes]]) { const g = m.geometry.attributes, P = g.position.array, N = g.normal.array; let any = false; for (const i of ring) if (i < f.n) for (let j = start[i]; j < start[i + 1]; j++) { const c = of[j] * 3, p = i * 3; any = true; P[c] = f.pos[p]; P[c + 1] = f.pos[p + 1]; P[c + 2] = f.pos[p + 2]; N[c] = f.nor[p]; N[c + 1] = f.nor[p + 1]; N[c + 2] = f.nor[p + 2]; } if (any) { g.position.needsUpdate = g.normal.needsUpdate = true; head ||= m === this.head; } }
    for (const w of Object.values(this.worn)) { const uses = w.tie.uses ??= (() => { const u = new Uint8Array(f.n); for (const i of w.tie.ix) u[i] = 1; return u; })(); if ((patch && !w.hair) || moved.some((i) => i < f.n && uses[i])) this.#fit(w, true); }
    if (this.hands && moved.some((i) => this.hands.h.uses[i])) this.#placeHands();
    if (this.whole) this.#fitHead(true); else if (head) { this.#shave(); f.ride(); this.mouth = f.mouth; this.eyes = f.eyes; this.#eyes(); } this.nudged = (this.nudged || 0) + 1;
  }
  /** Cloth over his hips goes with the trunks there (`patch`), as there is no skin under it to go with. */
  #patched(w, to) {
    const f = this.figure, S = f.sculpt, n = f.n; if (!S || S.length === n * 3 || w.metal) return; let any = false; for (let i = n * 3; i < S.length && !any; i++) any = S[i] !== 0; if (!any) return; const p = this.patch;
    const t = w.data.wide ??= (() => { // tied once more, to both, as far as the trunks reach
      const both = withPatch(f, p);
      const P = w.data.pos, N = normals(P, w.tri, new Float32Array(P.length), w.few), ids = [], pts = [], nor = []; for (let i = 0; i < P.length / 3; i++) if (P[i * 3 + 1] > .74 && P[i * 3 + 1] < 1.12 && Math.abs(P[i * 3]) < .3) { ids.push(i); pts.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); nor.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); }
      return { ids, tie: ids.length ? new Tie(both, pts, nor, w.data.meta.tie) : null };
    })(); if (!t.tie) return; const sum = (tie, i, c) => { let v = 0; for (let j = tie.start[i]; j < tie.start[i + 1]; j++) v += S[tie.ix[j] * 3 + c] * tie.we[j]; return v; };
    t.ids.forEach((i, k) => { for (let c = 0; c < 3; c++) to[i * 3 + c] += sum(t.tie, k, c) - sum(w.tie, i, c); });
  }
  #fill(m, pos, nor) { const g = m.geometry; spread(pos, m.V, 3, g.attributes.position.array); spread(nor, m.V, 3, g.attributes.normal.array); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }
  /** Long hair comes down whole with her head (`always`, data.js), and is not pressed together beside her neck: how much further down than the skin near it each point goes. */
  #fall(w) {
    if (w.data.fall !== undefined) return w.data.fall; const f = this.figure, d = f.data, e = d.meta.ends.findIndex((x) => x.always && !x.hands); if (e < 0) return w.data.fall = null; const ix = d[`m${e}i`], m = d[`m${e}d`], down = new Float32Array(f.n), all = d.jointEnds[e * d.joints.length + d.meta.bones.indexOf("head") * 6 + 1]; for (let i = 0; i < ix.length; i++) down[ix[i]] = m[i * 3 + 1] * 1e-4;
    return w.data.fall = Float32Array.from({ length: w.tie.n }, (_, i) => { let v = all; for (let j = w.tie.start[i]; j < w.tie.start[i + 1]; j++) v -= down[w.tie.ix[j]] * w.tie.we[j]; return v; });
  }
  /** Which way the cloth faces. A skirt hangs from the hips: the edge of a belly, or of the thighs under it, does not draw itself on it in light and shade (`plain`: one with no folds of its own, which has none of the shape it was made on either). */
  #turned(w) {
    normals(w.pos, w.tri, w.nor, w.few); const { slot, legs, lined } = w.data.meta; if (!w.long || !w.out || legs || lined || !/bottom|onepiece/.test(slot)) return; const J = this.figure.data.joints, y = (n) => J[this.figure.data.meta.bones.indexOf(n) * 6 + 1];
    w.tie.calm(w.data.pos, w.nor, w.out, w.tri, y(w.key === "cocktail" ? "spine03" : "spine04"), /^(pencilskirt|miniskirt|cocktail)$/.test(w.key));
  }
  #fit(w, live = false) {
    if (w.hair) { const p = w.mesh.geometry.attributes.position, fall = this.#fall(w); w.tie.move(this.figure, w.data.pos, p.array); if (fall) for (let i = 0; i < fall.length; i++) p.array[i * 3 + 1] += fall[i]; if (this.whole) this.#seat().move(p.array, w.data.meta.close ? w.data.edge : null); if (live && w.laid) for (let i = 0; i < w.laid.length; i++) p.array[i] += w.laid[i]; p.needsUpdate = true; if (live) this.#underHat(w); return; }
    w.tie.move(this.figure, w.data.pos, w.pos); if (w.data.meta.hood) Tie.even(w.data.pos, w.pos); else if (w.out) w.tie.ease(w.data.pos, w.pos, w.out, w.tri); if (w.out && !w.metal) this.#hang(w); if (!w.metal && /top|onepiece/.test(w.data.meta.slot) && !w.data.free && !w.data.meta.lined) layDown(this.figure, w.tie, w.data, w.pos, w.tri); if (w.data.meta.split && w.key !== "mantle") this.#shuts(w); if (w.data.lies) lieOn(this.figure, w.tie, w.data, w.pos); if (!w.metal && /top|onepiece|under/.test(w.data.meta.slot) && w.data.meta.sleeveless) { strapsUp(this.figure, w.tie, w.data, w.pos); const u = w.mat.userData.u, thin = w.data.strap?.length && w.data.meta.slot !== "under"; u.straps.value = this.figure.joints[this.figure.meta.bones.indexOf("neck01") * 6 + 1] - (w.data.meta.slot === "under" ? .19 : thin ? .14 : .13); u.thin.value = thin ? .014 : .006; }   /* (from where they are on her, short or tall; what has a lining was fitted lying on her shoulders: laid down point by point its two sides came apart) */
    if (!w.metal && this.whole?.fit && this.who === "her" && w.data.meta.slot === "top") rollDown(this.whole.fit, w.pos); Tie.follow(w.data, w.pos, 3, w.data.pos); this.#patched(w, w.pos); this.#turned(w); this.#fill(w.mesh, w.pos, w.nor);
    if (w.lap && !live) w.lays = { pos: w.apart ? w.pos.map((v, i) => v + w.apart[i]) : w.pos.slice(), nor: w.nor.slice(), J: this.figure.joints.slice() };   // (how it lies on a lap: worked out when somebody sits down in it)
  }

  /** The front of a long coat hangs shut down to its hem (`slitShut`, layers.js), but for one that is cut away in front. On a lap it lies as it was made, so how far it was moved is kept. */
  #shuts(w) { const { joints, meta } = this.figure.data, o = meta.bones.indexOf("upperleg01.L") * 6; w.apart = w.pos.slice(); slitShut(w.data.pos, w.pos, joints[o + 2], joints[o + 1], w.data.meta, w.data); for (let i = 0; i < w.pos.length; i++) w.apart[i] -= w.pos[i]; }

  /** Whether what is laid out over the lap is their top: one cut loose, that hangs over what they wear below, with nothing over it (a jacket keeps it in). */
  #lying(w = this.worn.top) { return Boolean(w && w === this.worn.top && w.data.meta.falls && !this.worn.bottom?.lap && !this.#tucks() && !(this.worn.over && !this.worn.over.through)); }
  /** A skirt, the skirt of a dress and a top cut loose hang on down from a belly or hips that have grown: see Tie.hang. */
  #hang(w) {
    const { slot, legs, falls } = w.data.meta, { joints, meta } = this.figure.data, y = (n, c = 1) => joints[meta.bones.indexOf(n) * 6 + c], top = slot === "top" && falls; if (slot === "bottom" && !w.lap) return slanting(w.data.pos, w.pos, [y("upperleg01.L"), y("upperleg01.L", 2)], Tie.hang); if (!top && (!w.lap || legs || !/bottom|onepiece/.test(slot))) return;
    const sleeves = top && (w.sleeves ??= (() => { const arm = meta.bones.map((b) => /arm|wrist|finger|clavicle|shoulder/.test(b)), { I, W } = w.sk; return Uint8Array.from({ length: w.data.pos.length / 3 }, (_, i) => { let v = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (arm[I[k]]) v += W[k]; return v > 40 ? 1 : 0; }); })());
    Tie.hang(w.data.pos, w.pos, y("upperleg01.L", 2), y("upperleg01.L") + (top ? .30 : .16), top ? [.10, .35] : undefined, sleeves || null);
  }
  /** Whether a skirt stands out so far to the side that a hand hanging there goes into it: over 23 cm, at the height of the hands. */
  #hides(w) { const D = w.data; if (D.hides === undefined) { const { joints, meta } = this.figure.data, hip = joints[meta.bones.indexOf("upperleg01.L") * 6 + 1]; let x = 0; for (let i = 0; i < D.pos.length; i += 3) if (D.pos[i + 1] < hip - .06 && D.pos[i + 1] > hip - .16) x = Math.max(x, Math.abs(D.pos[i])); D.hides = x > .23; } return D.hides; }
  /** Whether these are short trousers: they end above the knee. */
  #short(w) { if (!w || w !== this.worn.bottom || w.lap) return false; const D = w.data; if (D.ends === undefined) { D.ends = 9; for (let i = 1; i < D.pos.length; i += 3) D.ends = Math.min(D.ends, D.pos[i]); } const { joints, meta } = this.figure.data; return D.ends > joints[meta.bones.indexOf("lowerleg01.L") * 6 + 1] + .04; }
  /** A top lies on short trousers, and further forward on the bare legs below them: those are put to `on`. */
  #andLegs(on, skin) {
    const ends = this.worn.bottom.data.ends + .01, at = this.figure.data.pos, take = []; for (let i = 0; i < at.length / 3; i++) if (at[i * 3 + 1] < ends && at[i * 3 + 1] > ends - .35 && Math.abs(at[i * 3]) < .24) take.push(i);
    for (const [k, c, T] of [["pos", 3, Float32Array], ["nor", 3, Float32Array], ["I", 4, Uint8Array], ["W", 4, Uint8Array]]) { const all = new T(on[k].length + take.length * c); all.set(on[k]); take.forEach((i, j) => { for (let e = 0; e < c; e++) all[on[k].length + j * c + e] = skin[k][i * c + e]; }); on[k] = all; }
  }
  /** Where a skirt or a top's front goes when they sit: see Tie.onLap and Tie.lap. */
  #lays(w) {
    const coat = this.worn.over, skirt = w.inSkirt && this.worn.bottom; if (w.led && w !== this.worn.onepiece && coat?.lays && !coat.long) this.#lays(coat); if (skirt?.lays) this.#lays(skirt);   // (first the jacket it moves with, and the skirt it goes in to)
    const low = w === coat ? this.worn.onepiece ?? this.worn.bottom : null; if (low?.long && low.lays) this.#lays(low); const o0 = this.figure.meta.bones.indexOf("upperleg01.L") * 6, beneath = low?.long && low.laidBy ? low.pos.map((v, i, P) => v + (P[i - i % 3 + 2] > w.lays.J[o0 + 2] ? low.laidBy[((i / 3) | 0) * 4 + i % 3] : 0)) : low?.pos ?? null;   // (a long coat lies on the skirt as that lies on the lap)
    const { pos, nor, J } = w.lays, a = w.mesh.geometry.attributes.lapv, over = !w.long, o = this.figure.meta.bones.indexOf("upperleg01.L") * 6; w.lays = null;   /* sitting down, a top's front goes into the lap and does not fold over on itself */
    const b = this.worn.bottom, falls = this.#lying(w), names = this.figure.meta.bones, skin = { pos: this.figure.pos, nor: this.figure.nor, I: this.figure.data.si, W: this.figure.data.sw }, on = falls && (b && !b.through ? { pos: b.pos, nor: b.nor, ...b.sk } : skin); if (falls && on !== skin && this.#short(b)) this.#andLegs(on, skin);
    const to = falls ? w.tie.rests(on, pos, nor, w.sk, names.map((k) => /^(upper|lower)leg/.test(k)), J[o + 1] + .07, w.tri, J.subarray(o, o + 3), w.data.behind, on.pos === this.figure.pos ? .008 : undefined, undefined, seatOf(J.subarray(o, o + 3), J.subarray(this.figure.meta.bones.indexOf("lowerleg01.L") * 6)), DIP[this.figure.meta.who]) : over ? w.tie.lap(this.figure, pos, nor, J[o + 1] + .07, w.tri, J[o + 2], -.04, w === coat ? .08 : 0) : w.tie.onLap(this.figure, pos, J[o + 1] + .02, w.tri, J[o + 2], J[this.figure.meta.bones.indexOf("lowerleg01.L") * 6 + 1], beneath, !!w.data.meta.split, false, w.data.meta.lap); if (w.apart) slitSat(w.data.pos, to, w.apart, this.figure.data.joints[o + 2], w.data.meta); if (w === coat || w === b || w === this.worn.onepiece) w.laidBy = to; else if (w.led && coat && !coat.long && w.beneath?.[coat.key]) laidWith(w.beneath[coat.key], w.side, to, coat.laidBy, this.#withJacket()); if (skirt?.laidBy) skirtLap(to, skirt.laidBy, w.inSkirt); Tie.follow(w.data, to, 4); if (falls) w.tie.under(w.data, to, nor); spread(to, w.data.V, 4, a.array); a.needsUpdate = true;
  }

  /** Whether their top goes inside their trousers: some are made to, and with a belt on any of them does, or there would be no belt to see. (Into a skirt every top goes, by another way: cutY.) */
  #tucks() { const { top, bottom } = this.worn; return Boolean(top && bottom && !bottom.lap && (top.data.meta.tucks || this.small.belt)); }
  /** What wear.js needs to know of them: the body as it is now, what is worn, and which points of the skin belong to what. */
  #body() {
    const f = this.figure, d = f.data, B = d.meta.bones, J = f.joints, one = (n) => B.indexOf(n), kept = d.places ??= {}, pick = (key, f_) => (kept[key] ??= (() => { const o = []; for (let i = 0; i < f.n; i++) if (f_(i, d.pos[i * 3], d.pos[i * 3 + 1], d.pos[i * 3 + 2])) o.push(i); return o; })()), of = (test) => { const on = B.map((n) => test.test(n)); return (i) => { let s = 0; for (let c = 0; c < 4; c++) if (on[d.si[i * 4 + c]]) s += d.sw[i * 4 + c]; return s; }; }, y0 = (n) => d.joints[one(n) * 6 + 1], head = of(/^head$/), arm = (q) => of(new RegExp(`^(lowerarm|wrist|finger).*\\.${q}$`));
    const here = Object.fromEntries(["top", "bottom", "onepiece", "over"].map((k) => [k, this.worn[k] && this.#shown(k) > .004 ? this.worn[k] : null])), me = this;
    return { figure: f, who: this.who, wear: this.look.wear, worn: here, at: (n) => [J[one(n) * 6], J[one(n) * 6 + 1], J[one(n) * 6 + 2]], bone: one, get skull() { return me.#skulled(); }, slim: me.whole ? (...of) => slimOn(me.whole.fit, ...of) : null, headPoints: () => pick("head", (i, x, y) => y > y0("head") + .03 && head(i) > 200), armPoints: (q) => { const w = arm(q); return pick(`arm${q}`, (i) => w(i) > 200); }, neckPoints: () => { const w = of(/arm|wrist|finger/); return pick("neck", (i, x, y) => abs(x) < .16 && y > y0("spine01") && y < y0("head") && head(i) < 128 && w(i) < 60); },
      get trunk() { return kept.trunk ??= f.tri.filter((_, i, T) => { const k = T[i - i % 3] * 3, y = d.pos[k + 1]; return abs(d.pos[k]) < .22 && y > y0("spine05") - .05 && y < y0("neck03"); }); } };
  }
  #skulled() {
    if (this.skull) return this.skull; const { figure: f } = this, at = (n) => { const k = f.meta.bones.indexOf(n) * 6; return Array.from(f.joints.subarray(k, k + 3)); }, on = this.whole && hatOn(this.whole.fit, at("head"), this.whole.got.data.meta.bald);
    return this.skull = skullOf({ figure: on ?? f, headPoints: () => on?.ids ?? this.#body().headPoints(), at, bone: (n) => f.meta.bones.indexOf(n) });
  }
  /** What is made in code (wear.js), as they are now: put on, changed or taken off. `anew`: their shape has changed. */
  #small(anew = false) {
    if (!this.look) return; const wear = this.look.wear, want = Object.fromEntries(SMALL.map((s) => [s, wear[s] && wear[s] !== "none" && (s !== "necklace" || IN_CODE.includes(wear[s])) && !(s === "hat" && this.#hood()) ? wear[s] : null]))   /* (no hat under a hood that is up) */, now = JSON.stringify([want, Object.entries(this.worn).map(([k, w]) => [k, w.key, w.hair ? 0 : this.#shown(k) > .004])]); const same = now === this.smallest; if (!anew && same) return; this.smallest = now; let body = null;
    for (const slot of SMALL) {
      const key = want[slot], was = this.small[slot]; if (!key) { if (was) this.#drop(slot); continue; } let parts = []; try { parts = made(slot, key, body ??= this.#body(), same && was?.key === key ? was : null); } catch (e) { console.warn("people:", slot, key, e.message); } if (was && (was.key !== key || was.parts.length !== parts.length)) this.#drop(slot); const old = this.small[slot]?.parts;
      this.small[slot] = { key, found: parts.found, hides: parts[0]?.hides, parts: parts.map((p, i) => {
        const n = p.pos.length / 3, g = new BufferGeometry(); g.setIndex(attr(n < 65536 ? Uint16Array.from(p.tri) : p.tri, 1)); for (const [k, v, w, norm] of [["position", p.pos, 3], ["normal", p.nor, 3], ["uv", p.uv, 2], ["part", p.part, 1, true], ["skinIndex", p.si, 4], ["skinWeight", p.sw, 4, true]]) g.setAttribute(k, attr(v, w, norm)); g.setAttribute("arm", attr(this.#arm(g), 1, true));
        if (old) { const o = old[i]; o.mesh.geometry.dispose(); o.mesh.geometry = g; return Object.assign(o, { pos: p.pos, nor: p.nor, whole: null, over: p.over }); }
        let mat; if (p.kind === "metal") mat = metalMaterial("#ffffff"); else { mat = clothMaterial(this.lib.plain ?? flat(128, 128, 255, 128), this.lib.weave, null, this.press, false); const u = mat.userData.u, [k, rough, fuzz] = FABRICS[p.fabric]; u.kind.value.set((k % 4) * .25, Math.floor(k / 4) * .25); u.rough.value = p.rough ?? rough; u.fuzz.value = fuzz; u.tile.value = p.tile; u.detail.value = p.detail; if (slot === "scarf") u.front.value = .014; }
        const mesh = this.#add(g, mat, null); mesh.userData.small = slot; mesh.userData.paint = p.kind === "metal" ? (p.own ? (slot === "watch" ? "watch2" : slot) : null) : p.plain ? null : slot; return { ...p, mesh, mat };
      }) };
    }
    this.#tones();
  }
  #drop(slot) { for (const { mesh, mat } of this.small[slot].parts) { this.root.remove(mesh); this.meshes.splice(this.meshes.indexOf(mesh), 1); mesh.geometry.dispose(); mat.dispose(); } delete this.small[slot]; }
  /** Gold or silver, or any colour, for what is of metal. */
  #metalOf(slot, d = METALS.gold) { const v = this.look.colours[slot]; return METALS[v] ?? (v?.[0] === "#" ? v : d); }
  #tones() {
    const { colours } = this.look, d = DEFAULT_LOOK[this.who].colours; for (const [slot, { parts }] of Object.entries(this.small)) for (const p of parts) {
      if (p.kind === "metal") { p.mat.color.set(p.own ? this.#metalOf(slot === "watch" ? "watch2" : slot, p.colour) : p.colour); if (p.shade) p.mat.color.multiplyScalar(p.shade); continue; }
      const u = p.mat.userData.u; u.tint.value.set(p.plain ?? hexOf(COLOURS, colours[slot], d[slot] ?? "black")); u.tint2.value.set(p.plain || !colours[slot + "2"] ? p.trim ?? "#e9e5dc" : hexOf(COLOURS, colours[slot + "2"], "white")); p.mat.color.copy(u.tint.value);   // (its own colour, for whoever asks what was pressed: parts/touch.js)
    }
  }
  /** What they have on with its hood up. */
  #hood() { const { over } = this.worn; return over?.data.meta.hood && !over.through ? over : null; }
  /** Hair under a hat lies flat, and what is well inside the hat is not drawn; without one it is whole again. */
  #underHat(w) {
    const g = w.mesh.geometry, a = g.attributes.ha, own = w.sway ?? w.data.ha, hood = this.#hood(), on = this.small.hat || hood; if (!on && !w.capped) return; const all = w.whole ??= g.index.array;
    if (!on) { w.capped = false; w.under = null; a.array.set(own); a.needsUpdate = true; g.setIndex(attr(all, 1)); if (w.data.meta.jewels) this.#extras(); return; }
    const J = (n) => { const k = this.figure.meta.bones.indexOf(n) * 6; return this.figure.joints.subarray(k, k + 3); }, [x, y, z] = J("head"), gone = hood ? underHood(hood.pos, [x, y + .085, z + .012], J("neck01")[1] + .03, g.attributes.position.array, a.array, own) : underHat(this.#skulled(), g.attributes.position.array, a.array, own, /^hair-(ponytail|tied)$/.test(w.key)); w.capped = true; w.under = gone; g.attributes.position.needsUpdate = a.needsUpdate = true; g.setIndex(attr(all.filter((_, i) => { const k = i - i % 3; const m = gone[all[k]] + gone[all[k + 1]] + gone[all[k + 2]]; return hood ? !m : m < 3; }), 1)); if (w.data.meta.jewels) this.#extras();
  }
  /** Whether trousers go inside their boots: into some all do, into others with a long leg only those that are as narrow as that (the rest hang over them). */
  #overLegs() {
    const { shoes, bottom } = this.worn; if (!shoes || !bottom || bottom.data.meta.guards) return false; if (shoes.data.meta.tall) return true; if (!shoes.data.meta.leg) return false;
    const wide = (P, y) => { let a = 9, b = -9; for (let i = 0; i < P.length; i += 3) if (P[i] > 0 && Math.abs(P[i + 1] - y) < .02) { a = Math.min(a, P[i]); b = Math.max(b, P[i]); } return b - a; }; let low = 9; for (let i = 1; i < bottom.data.pos.length; i += 3) low = Math.min(low, bottom.data.pos[i]);
    return (bottom.slim ??= {})[shoes.key] ??= low < .3 && wide(bottom.data.pos, low + .02) < wide(shoes.data.pos, low + .02) + .015;
  }
  /** The skirt or dress that stockings with a boot of their own (`leg` in its file) go up into: null without them, or without one, or where its hem is no lower than the band at their top, which is seen then. */
  #overStockings() {
    const { shoes, bottom, onepiece } = this.worn, w = shoes?.data.meta.leg && !shoes.through && [bottom?.lap && bottom, onepiece].find((g) => g && !g.through); if (!w) return null;
    if (shoes.data.band === undefined) { let high = -9; for (let i = 1; i < shoes.data.pos.length; i += 3) high = Math.max(high, shoes.data.pos[i]); shoes.data.band = high; } if (w.data.low === undefined) { let low = 9; for (let i = 1; i < w.data.pos.length; i += 3) low = Math.min(low, w.data.pos[i]); w.data.low = low; } return w.data.low < shoes.data.band - .06 ? w : null;
  }
  /** Which garment lies over which: [the inner one, the outer one]. */
  #pairs() { const { over, top, bottom, onepiece, shoes } = this.worn, out = []; if (shoes && bottom && !bottom.lap) { const tall = this.#overLegs(); if (tall ? !shoes.through : !bottom.through) out.push(tall ? [bottom, shoes] : [shoes, bottom]); } if (this.#tucks() && !bottom.through) out.push([top, bottom]); else if (top && bottom && !bottom.lap && !top.through && !this.#overTrousers()) out.push([bottom, top]); if (over && !over.through && !over.data.meta.hood) for (const w of [top, onepiece, bottom]) if (w && !w.data.meta.belted && !(w === bottom && over.data.meta.lined)) out.push([w, over]); return out; }   /* (a hooded cape hangs clear of what is worn under it, and a found jacket of the waistband) */
  /** Trousers that keep their belt, or a top with an uneven hem that lets their waist be seen: the top goes out over them, and they aren't pressed in under it. */
  #overTrousers() { const { top, bottom } = this.worn; return Boolean(bottom && !bottom.lap && (bottom.data.meta.belted || (top?.data.meta.uneven && !top.through && !this.#tucks()))); }
  /** How high up a loose top goes with the jacket over it. */
  #withJacket() { return this.figure.data.joints[this.figure.meta.bones.indexOf("spine03") * 6 + 1]; }
  /** A shirt's own collar under the collar of a found jacket is pressed flat on her neck and shoulders, as there is room for one collar only: what lies under the jacket goes to within a few millimetres of the skin, and what looks out in front stays as it is. The shirt's neck goes along, or one looked in between the two. */
  #underCollar(w) {
    const { free, pos: R } = w.data, ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), { start, ix, we } = w.tie, { pos: B, nor: N } = this.figure, P = w.pos;
    const nape = this.figure.data.joints[this.figure.meta.bones.indexOf("upperarm01.L") * 6 + 1];
    for (let i = 0; i < P.length / 3; i++) { const own = free[i >> 3] & (1 << (i & 7)), much = own ? 1 : ease((R[i * 3 + 1] - nape - .01) / .03) * ease((.13 - Math.abs(R[i * 3])) / .04); if (!much) continue; const b = [0, 0, 0], n = [0, 0, 0]; for (let j = start[i]; j < start[i + 1]; j++) for (let c = 0; c < 3; c++) { b[c] += B[ix[j] * 3 + c] * we[j]; n[c] += N[ix[j] * 3 + c] * we[j]; } const l = Math.hypot(...n) || 1, off = ((P[i * 3] - b[0]) * n[0] + (P[i * 3 + 1] - b[1]) * n[1] + (P[i * 3 + 2] - b[2]) * n[2]) / l - (own ? .005 : .003); if (off > 0) for (let c = 0; c < 3; c++) P[i * 3 + c] -= n[c] / l * Math.min(off, .05) * much * (1 - ease((R[i * 3 + 2] - .03) / .04) * ease((.085 - Math.abs(R[i * 3])) / .03)); if (own) P[i * 3 + 1] -= .05 * ease((.055 - R[i * 3 + 2]) / .05); }
  }
  /** And with any other jacket or coat over it a hood lies on that, on her back, and a wide collar under it (layers.js, `placesOn`). */
  #outside(top, side, calm, under, whole) {
    const { over } = this.worn, p = top?.data.free && over && !over.through && !top.through && !over.data.meta.hood && !over.data.meta.sleeveless && top.beneath?.[over.key]; if (!p) return;
    const { hood } = top.data; if (!hood && over.data.meta.lined) return; const { tie } = side(top), { pos: made, nor, rims: edge } = under(over), now = calm(over), n = top.data.pos.length / 3, { free } = top.data;
    const on = (top.data.places ??= {})[over.key] ??= placesOn(hood || Array.from({ length: n }, (_, i) => i).filter((i) => free[i >> 3] & (1 << (i & 7)) && !tie?.[i]), top.data.pos, made, nor, edge, !hood);
    if (hood) for (const i of hood) { p.draw[i] = 0; if (whole) for (let c = i * 3; c < i * 3 + 3; c++) top.pos[c] = whole[c]; }   /* (from where it was before the top was pressed in: going with that it had dents) */
    if (hood ? movedOut(on, top.pos, now.pos, now.nor, now === over ? undefined : .016) : movedOut(on, top.pos, now.pos, now.nor, .015, -1)) { top.pressed = true; this.#turned(top); this.#fill(top.mesh, top.pos, top.nor); }
  }
  /** The bones a garment moves with: its own, or those it has under a jacket. */
  #bones(w, led = null) { if (w.led === led) return; w.led = led; const { I, W } = led ?? w.sk, g = w.mesh.geometry.attributes; spread(I, w.data.V, 4, g.skinIndex.array); spread(W, w.data.V, 4, g.skinWeight.array); g.skinIndex.needsUpdate = g.skinWeight.needsUpdate = true; }
  /** What is worn under something else is kept inside it (layers.js). `again`: what was under something and no longer is goes back to its own shape first. */
  #tuckIn(again = false) { atOnce(this.#tucking(again)); }
  *#tucking(again) {
    this.tucks = (this.tucks ?? 0) + 1;
    const onArms = (w) => { const { I, W } = w.sk, names = this.figure.data.meta.bones, o = new Uint8Array(w.pos.length / 3); for (let i = 0; i < o.length; i++) { let s = 0; for (let c = 0; c < 4; c++) if (/^(upper|lower)arm/.test(names[I[i * 4 + c]])) s += W[i * 4 + c]; o[i] = s > 60 && !(w.data.hood && w.data.free[i >> 3] & (1 << (i & 7))) ? 1 : 0; } return o; };   // (a sleeve is not in a waistcoat; and a hood's ends, which go a little with the arms, are no sleeve)
    const pairs = this.#pairs(), side = (w) => (w.side ??= { ...this.#side(w), arm: onArms(w) }); const calm = (by) => (by === this.worn.over && by.data.meta.lined ? calmed(by.pos, by.nor, side(by)) : by), under = (by) => { const s = side(by); return by === this.worn.over && by.data.meta.lined ? (s.calm ??= { ...s, ...calmed(s.pos, s.nor, s), loose: true }) : s; };
    const paired = function* (w, by, how) { const p = (w.data.pairs ??= {})[by.key] ??= yield* pairing(side(w), how(by)); return { ...p, sure: p.sure.slice(), draw: p.draw.slice() }; };   // (worked out once for the two garments, whoever wears them: it takes a tenth of a second. How much is drawn in is changed by how each is built, and is their own)
    if (again) for (const w of Object.values(this.worn)) { if (w.pressed) { w.pressed = false; w.waist = null; this.#fit(w); } if (w.led) this.#bones(w); }
    const waist = this.#withJacket(), whole = this.worn.top?.data.meta.hooded && !this.worn.top.pressed && this.worn.top.pos.slice();
    { const { top, over } = this.worn; if (over?.data.meta.hood && !over.through && top?.data.meta.capped) { const names = this.figure.meta.bones, at = (n) => Array.from(this.figure.joints.subarray(names.indexOf(n) * 6, names.indexOf(n) * 6 + 3)), { I, W } = top.sk, share = ["L", "R"].map((q) => { const o = new Float32Array(top.pos.length / 3); for (let i = 0; i < o.length; i++) { let s = 0, all = 0; for (let c = 0; c < 4; c++) { const w = W[i * 4 + c]; all += w; if (/^(upper|lower)arm/.test(names[I[i * 4 + c]]) && names[I[i * 4 + c]].endsWith(q)) s += w; } o[i] = Math.min(1, 2 * s / (all || 1)); } return o; });   /* (a sleeve that ends high goes half with the shoulder) */
      weighed(top.pos, share, ["L", "R"].map((q) => [at("upperarm01." + q), at("lowerarm01." + q)])); top.pressed = true; Tie.follow(top.data, top.pos, 3, top.data.pos); normals(top.pos, top.tri, top.nor, top.few); this.#fill(top.mesh, top.pos, top.nor); } }
    if (this.#overTrousers()) for (const w of [this.worn.top, this.worn.bottom.data.meta.belted && this.worn.over]) if (w && !(w === this.worn.top && this.#tucks()) && overBelt(w.pos, this.worn.bottom.pos, this.figure.joints[this.figure.meta.bones.indexOf("spine04") * 6 + 2] + .012, side(w).arm, .003, this.worn.bottom.data.meta.straps ?? .20)) { w.pressed = true; Tie.follow(w.data, w.pos, 3, w.data.pos); this.#turned(w); this.#fill(w.mesh, w.pos, w.nor); }
    for (const [w, by] of pairs) { yield; if (w === this.worn.shoes) { (w.beneath ??= {})[by.key] ??= yield* paired(w, by, side); continue; }   /* (a shoe keeps its shape) */ const p = (w.beneath ??= {})[by.key] ??= yield* paired(w, by, under), smooth = calm(by), upTo = smooth === by ? waist : this.figure.data.joints[this.figure.meta.bones.indexOf("upperarm01.L") * 6 + 1] - .04;   /* (a jacket that stands off moves otherwise than a loose shirt right up to the shoulder) */ if (w === this.worn.top && by === this.worn.bottom && this.small.belt) continue;   /* (below: gathered) */ let short = false, high = -9; if (by === this.worn.shoes) { for (let i = 1; i < by.data.pos.length; i += 3) high = Math.max(high, by.data.pos[i]); short = endAt(w.data.pos, w.pos, w.tri, high - .035); }
      if (short) { intoBoot(w.pos, by.data.pos, by.pos, high); p.draw.fill(0); } const hung = by === this.worn.over && (w.data.meta.falls || ((w === this.worn.top || w === this.worn.onepiece) && smooth !== by)) && w.pos.slice(); if (hung) this.#bones(w, p.bones ?? Tie.behind(w.data, movesWith(p, side(w), w.sk, by.sk, upTo, [["root", "spine05"].map((n) => this.figure.meta.bones.indexOf(n))]))); const wide = w.data.meta.wide && by === this.worn.over && !by.data.meta.sleeveless && intoCuff(w.pos, side(w).arm, by.pos, side(by).arm, ["L", "R"].map((q) => ["lowerarm01.", "wrist."].map((n) => Array.from(this.figure.joints.subarray(this.figure.meta.bones.indexOf(n + q) * 6, this.figure.meta.bones.indexOf(n + q) * 6 + 3)))), this.figure.pos, (i) => { p.sure[i] = p.draw[i] = 0; });   // (a wide sleeve in a coat's)
      const before = smooth !== by && w.pos.slice(), pressed = inside(p, w.pos, smooth.pos, smooth.nor, smooth === by ? undefined : .0065); if (before && pressed) evenly(p, before, w.pos, side(w).nor, side(w).arm);
      if (pressed || short || wide || p.over) { if (hung) easeOut(p, side(w), hung, w.pos, upTo); w.pressed = true; Tie.follow(w.data, w.pos, 3, w.data.pos); if (hung) Tie.tuck(w.data, hung, w.pos, w.nor); above(p, w.pos, by.pos, by.nor); this.#turned(w); this.#fill(w.mesh, w.pos, w.nor); if (w.lap && w.long) w.lays = { pos: w.pos.slice(), nor: w.nor.slice(), J: this.figure.joints.slice() }; /* (a skirt lies on a lap from where it is now) */ } }
    const over = this.#overStockings(), boots = this.worn.shoes; if (over) { boots.pressed = true; closer(boots.pos, boots.data.pos, boots.tie, this.figure, over.data.low); Tie.follow(boots.data, boots.pos, 3, boots.data.pos); normals(boots.pos, boots.tri, boots.nor, boots.few); this.#fill(boots.mesh, boots.pos, boots.nor); }
    const { top, bottom, onepiece } = this.worn, still = (w) => { const { arm, tie } = side(w); return tie ? arm.map((v, i) => v || tie[i]) : arm; }, J = (n) => { const k = this.figure.meta.bones.indexOf(n) * 6; return this.figure.joints.subarray(k, k + 3); }, draw = (w, into, skirt) => { if (!w || w.through) return; const loose = w.data.meta.falls, snug = into && bottom.lap && loose, go = (even) => gathered(w.pos, into, J, this.small.belt?.key, still(w), w.tri, skirt, even, snug ? (bottom.data.meta.lined ? .0115 : .0085) : undefined, snug); if (!(w.waist = go(!loose || (snug && "eased")))) return; w.pressed = true; Tie.follow(w.data, w.pos, 3, w.data.pos); if (snug) go(false);   /* (the strips folded under it too) */ this.#turned(w); this.#fill(w.mesh, w.pos, w.nor); };
    if (this.small.belt) if (onepiece) draw(onepiece, null); else if (bottom && !bottom.through) { if (bottom.lap) draw(bottom, null, true); draw(top, bottom.pos); }
    if (!this.small.belt && top?.data.meta.falls && bottom && !bottom.through && (bottom.lap || top.data.meta.tucks)) draw(top, bottom.pos);   // (a loose top that is tucked in, as all are to a skirt, is drawn in to the waistband, or it would end in the air round it)
    { const over = this.worn.over; if (over?.data.meta.lined && !over.data.meta.sleeveless && !over.data.meta.hood && !over.through && top?.data.free && !top.data.hood && !top.through) { this.#underCollar(top); normals(top.pos, top.tri, top.nor, top.few); this.#fill(top.mesh, top.pos, top.nor); } }   // (last of all: a collar goes with the cloth under it whenever that is moved)
    if (top && !top.data.meta.falls && !top.through && bottom?.lap && bottom.data.meta.lined && !bottom.through && !this.small.belt) { const high = this.#waist(bottom) + .006; if (intoBand(top.pos, still(top), bottom.pos, J("spine04")[2] + .012, high)) { top.pressed = true; Tie.follow(top.data, top.pos, 3, top.data.pos); this.#turned(top); this.#fill(top.mesh, top.pos, top.nor); } }
    this.#outside(top, side, calm, under, whole);
    if (top) top.inSkirt = null; if (top?.data.meta.falls && !top.through && bottom?.lap && !bottom.through) this.#inSkirt(top, bottom, still(top), J("spine04")[2] + .012);
  }
  /** A loose top moves as the skirt it goes in to, from the waistband down. */
  #inSkirt(top, skirt, skip, z0) {
    const coat = this.worn.over, own = (coat && !coat.through && top.led && top.beneath?.[coat.key]?.bones) || top.sk, rim = edgeOf(skirt.pos, z0), list = top.inSkirt = intoSkirt(top.pos, skip, skirt.pos, (x, z) => rim(Math.atan2(x, z - z0))); this.#bones(top, Tie.behind(top.data, sharing(own, skirt.sk, list))); top.pressed = true;
    if (top.lap) top.lays = { pos: top.pos.slice(), nor: top.nor.slice(), J: this.figure.joints.slice() };
  }
  #side(w) { let tie = null; if (w.data.free && w.data.part) { tie = new Uint8Array(w.data.pos.length / 3); for (let v = 0; v < w.data.V.length; v++) if (w.data.part[v] === 1) tie[w.data.V[v]] = 1; }   // (of what is sewn on and keeps its place, the tie is in the second colour, collars are not)
    return { pos: w.data.pos, free: w.data.free, hood: (w.data.hood ??= hoodOf(w.data) ?? 0) && true, tie, behind: w.data.behind, lined: w.data.meta.lined && w.data.behindW, sleeveless: w.data.meta.sleeveless, tri: w.tri, nor: w.out ?? normals(w.data.pos, w.tri, new Float32Array(w.data.pos.length), w.few), rims: rims(w.data.pos, w.tri, w.data.behind?.filter((_, i) => i % 4 === 0)) }; }
  /** Which triangles of what is worn next to the skin lie under a garment whose file does not say so (`u_` and its name; tools/scene-maker-clothes/garment.py): worked out once
      for each two. Where shoulders are bare (`bare`) nothing of it shows on them. */
  #under(under, w) {
    if (w === under || w.hair || w.metal || w === this.worn.shoes) return null; const D = under.data, known = (w === this.worn.bottom && !w.lap && under.key === "boxers" ? null : w.data["u_" + under.key]) ?? w.data.under?.[under.key]; if (known) return known;   // (loose shorts hang lower than trousers are cut: of them nothing shows under trousers but what is by the waist)
    const pair = pairUp(this.#side(under), this.#side(w)), { gone } = hidden(pair, D.V, D.I, .008), low = (g) => g.data.meta.low ?? 0, in_ = w === this.worn.bottom && !w.lap && low(w) < low(under) + .02 ? tuckedAway(D.pos, D.V, D.I, w.data.pos) : null, out = new Uint8Array((gone.length + 7) >> 3), body = this.figure.data, bare = w.data.bare, on = bare && new Uint8Array(this.figure.n);
    if (bare) for (let i = 0; i < body.bodyI.length; i++) { const t = (i / 6) | 0; if (bare[t >> 3] & (1 << (t & 7))) on[body.bodyV[body.bodyI[i]]] = 1; }
    for (let t = 0; t < gone.length; t++) if (gone[t] || in_?.[t] || (bare && [0, 1, 2].some((k) => on[under.tie.ix[under.tie.start[D.V[D.I[t * 3 + k]]]]]))) gone[t] = 1;
    if (D.meta.pieces) wholePieces(gone, pair.deep, D.behind, D.behindW, D.V, D.I); for (let t = 0; t < gone.length; t++) if (gone[t]) out[t >> 3] |= 1 << (t & 7);
    return (w.data.under ??= {})[under.key] = out;
  }
  /** Make-up: `look.makeup` is one amount for all of it; `look.paint` sets any kind apart: liner, shadow, lashes, lips, cheeks (0..1), lipColour, shadowColour. */
  #paint() {
    const L = this.look, p = L.paint ?? {}, u = this.skin.userData.u, of = (k) => { const v = +(p[k] ?? L.makeup ?? 0); return Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0)); };
    u.paint.value.set(of("liner"), of("shadow"), of("cheeks"), of("lips")); u.lipTone.value.set(hexOf(LIP_COLOURS, p.lipColour, "rose")); u.lidTone.value.set(hexOf(LID_COLOURS, p.shadowColour, "taupe"));
    this.lash.userData.u.full.value = of("lashes"); this.lash.userData.u.lashTone.value.copy(u.hairTone.value).multiplyScalar(.7);
    { let h = 7; for (const c of `|${L.skin}|${L.eyes}`) h = (h * 31 + c.charCodeAt(0)) % 9973; u.own.value.set(h % 97 / 97, h % 89 / 89); }   // (no two faces have their marks in the same places)
  }
  /** What a look needs, slot by slot. */
  #wants(L) { return wantsOf(L); }
  /** The files of a look that aren't here yet, as a promise of all of them (one that can't be had counts as here); null when there is nothing to wait for. */
  coming(look) {
    const d = DEFAULT_LOOK[this.who], late = Object.values(this.#wants({ hair: look?.hair === "long" ? "wavy" : look?.hair ?? d.hair, wear: { ...d.wear, ...look?.wear } })).filter((key) => key && key !== "none" && !this.lib.here.has(`${this.who}.${key}`));
    const own = soundHead(this.who, look?.head), mix = look?.heads?.[own]?.mix, head = own && !this.lib.hasHead(own, mix) ? [this.lib.head(own, mix).catch(() => null)] : [];
    return late.length || head.length ? Promise.all(head.concat(late.map((key) => this.lib.garment(this.who, key).then(async (g) => { if (!g.tie) await this.#tiedSoon(g, key); }).catch(() => null)))) : null;   // (and fitted, or the face would be there before the clothes)
  }
  /** Changes clothes, hair and colours. The new things show when their files are in; the promise says when all of it is, long hair laid and all, or with `early` when they have the new things on. `whole`: it is somebody else, so nothing of the last one stays, not even their hair till the new is laid.
   * `shape`: theirs, for somebody else: they are shaped once, with their own head and heels on, and not first with the last one's, then for their face, their head and their heels. */
  setLook(look, early = false, whole = false, shape = null) {
    if (look?.hair === "long") look = { ...look, hair: "wavy" };   // (a style from before)
    const d = DEFAULT_LOOK[this.who], L = this.look = { ...d, ...look, wear: { ...d.wear, ...look?.wear }, colours: { ...d.colours, ...look?.colours }, show: { ...look?.show } };
    if (shape) this.next = shape; else { const next = this.next; this.next = null; if (this.#from(L) || next) this.setShape(next ?? this.shape, true); }
    if (!this.whole) this.skin.userData.u.tone.value.set(hexOf(SKINS, L.skin, d.skin)); this.skin.userData.u.hairTone.value.set(hexOf(HAIR_COLOURS, L.hairColour, d.hairColour)); this.skin.userData.u.beard.value = this.#beardOf(L); this.#paint(); this.eyeMat.userData.u.iris.value.set(hexOf(EYE_COLOURS, L.eyes, d.eyes));
    { const h = L.hide || {}, u = this.skin.userData.u, n = (v, lo, hi, or) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or); u.hideKind.value = Math.max(0, HIDES.indexOf(h.pattern)); u.hideB.value.set(hexOf(COLOURS, h.colour, "navy")); u.hideGlow.value.set(hexOf(COLOURS, h.light, "#7fe3ff")); u.hideSet.value.set(n(h.much, 0, 1, .7), n(h.size, .3, 3, 1), n(h.shine, 0, 1, .5), n(h.glow, 0, 1, 0)); }
    const want = this.#wants(L), own = soundHead(this.who, L.head); this.wanted = new Set(Object.values(want).map((key) => `${this.who}.${key}`)); this.headed = own ? this.lib.headName(own, L.heads?.[own]?.mix) : ""; for (const name of [this.headed, ...this.wanted]) this.lib.awaited.delete(name); const whole_ = own ? this.lib.head(own, L.heads?.[own]?.mix).then((h) => this.lib.shaped(this.who, h, L.heads?.[own]?.shape)).catch((e) => { console.warn("people: head", own, e.message); return null; }) : null;
    const turn = this.turn = {}, bring = (slot, key, tries = 3) => this.lib.garment(this.who, key).then(async (g) => { if (!g.tie && !(whole && this.root.visible)) await this.#tiedSoon(g, key); return [slot, key, g]; }).catch((e) => tries > 1 && slot === "under" ? bring(slot, key, tries - 1) : (console.warn("people:", key, e.message), [slot, key, null]));
    const on = Promise.all(Object.entries(want).map(([slot, key]) => key === "none" ? [slot, key, null] : bring(slot, key))).then(async (got) => {
      const head = whole_ && await whole_; if (this.gone) return; if (this.turn !== turn) return this.settled; const unseen = !this.root.visible;
      // (While nobody sees them yet: one thing at a time. True: they are gone or somebody else by now.)
      const past = async () => { const wait = unseen && breath(); if (wait) await wait; return this.gone || this.turn !== turn; }, instead = () => (this.gone ? undefined : this.settled);
      if (head && !head.data.meta.bald) got = got.map((g) => (g[0] === "hair" ? ["hair", "none", null] : g)); if (unseen && head && this.whole?.got !== head && !(await this.#fitAhead(got, own, head, past))) return instead(); if (this.next) this.#anew(got, own, head); { const on = head && L.heads?.[own], now = JSON.stringify(on?.shape ?? null); const f = this.figure, stood = [f.lift, f.heel, f.bends]; if (unseen) this.#heels(got); /* (their shoes are known already: the body is made once with the new head on, not again for its heels) */ if (!this.#ownHead(own, head)) { [f.lift, f.heel, f.bends] = stood; if (head && now !== this.whole.shaped) this.#reface(); } if (head) this.whole.shaped = now; this.skin.userData.u.tone.value.copy(head ? paintHead(this.whole.mesh.material, head, on ?? {}) : new Color(hexOf(SKINS, L.skin, d.skin))); this.#scales(head); if (head && await past()) return instead(); }   // (a head that can't be had: our own face, and the choice is kept)
      for (const [slot, key, g] of got) {
        if (key !== "none" && !g) continue;                  // it could not be fetched: what they had on stays on
        if (this.worn[slot]?.key === key) continue;
        if (unseen && slot === "hair" && g && this.whole && !this.whole.seat) { const w = this.whole, { fit } = w, on = await slowly(seating(this.figure, fit, w.got, this.along ? w.was : null)); if (w.fit === fit) w.seat ??= on; if (await past()) return instead(); }   // (first how it sits on this head)
        if (isQuiet() && unseen && g && !/hair|metal/.test(g.data.meta.kind)) { await slowly(this.#tiesOf(g, key)); if (await past()) return instead(); }
        this.#off(slot, slot === "hair" && Boolean(g) && !whole); if (g) this.#on(slot, key, g); else if (slot === "hair") this.#dropOld();
        if (await past()) return instead();
      }
      this.skin.userData.u.scalp.value = L.hair === "none" ? .34 : .5; // soles lift the whole person; the floor stays where it is
      const lift = this.worn.shoes?.data.meta.lift ?? 0, heel = this.worn.shoes?.data.meta.heel ?? 0, bends = Boolean(this.worn.shoes?.data.meta.bends); if (lift !== (this.figure.lift ?? 0) || heel !== (this.figure.heel ?? 0) || bends !== Boolean(this.figure.bends)) { if (await past()) return instead(); this.figure.lift = lift; this.figure.heel = heel; this.figure.bends = bends; this.turning = true; this.setShape(this.shape); this.turning = false; if (await past()) return instead(); }   // (their hair is laid once, below, with all of it on)
      const grows = this.#bearded(); this.#seen(); this.#small();
      // (Unseen, one thing tucked in to another at a time; from the beginning if they were given another shape between them.)
      if (!unseen) this.#tuckIn(true); else for (let work = this.#tucking(true), one = work.next(), mine = this.tucks; !one.done; one = work.next()) { if (await past()) return instead(); if (this.tucks !== mine) { work = this.#tucking(true); work.next(); mine = this.tucks; } }
      this.#small(true); if (await past()) return instead(); this.waits = unseen; this.#drape(whole); this.waits = false;
      if (unseen) while (this.lay) { await this.lay.ended; if (this.gone) return; if (this.turn !== turn) return this.settled; }   // (nobody sees them yet: they come with their hair laid)
      if (isQuiet() && unseen && await past()) return instead(); this.#colour(); if (isQuiet() && unseen && await past()) return instead(); this.#cover(); this.#extras();
      // Swimwear and the like is cut high and fits close: what is worn over it is drawn a little nearer, so that it doesn't show through
      { const u = this.worn.under, thick = u && !("u_" + u.key in (this.worn.top ?? this.worn.onepiece ?? this.worn.bottom ?? { data: {} }).data); const bow = this.worn.top && this.worn.bottom && !this.worn.bottom.lap && !this.#tucks(); /* (the cord or the button of trousers stays under a top that hangs over them) */ const { over, bottom: b } = this.worn;
        for (const [slot, by] of [["bottom", .010], ["top", .015], ["onepiece", .015], ["over", .019]]) { const f = this.worn[slot]?.mat?.userData.u.front; if (f) f.value = thick ? by : bow && (slot === "top" || slot === "over") ? over ? .008 : .012 : slot === "top" && b?.lap && !over ? .005 : 0; /* (tucked in to a skirt it keeps the skin by its neckline under it, and stays in the waistband) */ if (f && over && !over.through && (slot === "top" || slot === "onepiece")) f.value -= .006; if (f && slot === "top" && !this.worn.top.data.meta.sleeveless) { const u = this.worn.top.mat.userData.u, held = !thick && b?.lap && over && !over.through; u.straps.value = held ? this.figure.joints[this.figure.meta.bones.indexOf("upperarm01.L") * 6 + 1] - .015 : 9; u.thin.value = held ? .010 : .006; } }   // (and what is under a jacket a little farther off: it came through beside the lapels. Not its neckline over a skirt, `held`: that went in under the skin in rags)
        for (const p of this.small.necklace?.parts ?? []) { const m = p.mat.userData.u; m.front.value = p.over == null ? 0 : Math.max(0, ...["top", "onepiece"].map((k) => this.worn[k]?.mat?.userData.u.front.value ?? 0)) + .009; if (p.kind === "metal") m.cutY.value = p.over ?? 9; }   // (a necklace over a top is drawn before it too)
        for (const w of [b, this.worn.onepiece]) if (w?.lap) { let hem = 9; for (let i = 1; i < w.pos.length; i += 3) if (w.pos[i] < hem) hem = w.pos[i]; const J = (n) => this.figure.joints[this.figure.meta.bones.indexOf(n) * 6 + 1]; w.mat.userData.u.low.value.set(...(!over?.data.meta.long ? hem < J("upperleg01.L") - .24 ? [.075, Math.max(hem + .24, J("lowerleg01.L") + .10)] : [.016, hem + .14] : [0, 0])); }   // (no knee and no calf comes through a narrow hem in a step, nor anything of a leg through a long dress: further where no hand hangs beside it)
        if (b && over?.data.meta.long && !over.through && b.data.meta.belted) b.mat.userData.u.front.value = -.03;   // (what hangs from a belt stays in under a long coat)
        if (this.worn.shoes) this.worn.shoes.mat.userData.u.front.value = this.#overLegs() && b ? .014 : 0;   // (trousers stay in a long boot)
        if (over) over.mat.userData.u.low.value.set(over.data.meta.long && (b?.lap || this.worn.onepiece) ? .030 : 0, this.figure.joints[this.figure.meta.bones.indexOf("upperleg01.L") * 6 + 1] + .04); }
      this.standsIn = false; if (this.worn.under) this.root.visible = true;         // never seen before they are dressed
      return grows;
    });
    this.settled = on.then(async (grows) => { while (this.lay && !this.gone) await this.lay.ended; return grows; }); return early ? on : this.settled;
  }
  /** What it follows of the body, found once for each thing there is, by itself: the longest part of putting something on for the first time. */
  #tied(g, key) { return g.tie ?? atOnce(this.#tying(g, key)); }
  *#tying(g, key) {
    const { data: d } = g, f = this.figure; if (d.meta.kind === "hair") { const tie = yield* Tie.slowly(d.meta.heel ? this.#onHeels(d.meta.heel) : f, d.pos, Float32Array.from(d.nor, (v) => v / 127), { reach: .03, facing: -2, keep: 6 }); return g.tie ??= tie; } if (d.meta.kind !== "metal" && d.V && d.meta.tie) yield* this.#tiesOf(g, key); return g.tie;
  }
  /** The same while the page goes on; once for each thing, whoever else waits for it. */
  #tiedSoon(g, key) { return g.tying ??= slowly(this.#tying(g, key)).finally(() => { g.tying = null; }); }
  #hair(slot, key, g) {
    const f = this.figure, d = g.data, n = d.pos.length / 3, geo = new BufferGeometry(), f32 = (a, k) => Float32Array.from(a, (v) => v * k), i8 = (a) => Int8Array.from(a);
    const tie = this.#tied(g, key);
    const thin = this.lib.light ? d.I.filter((_, i) => d.ha[d.I[i - i % 3] * 4 + 2] < 130) : d.I;
    geo.setIndex(attr(Uint16Array.from(thin), 1)); geo.setAttribute("position", attr(new Float32Array(n * 3), 3)); geo.setAttribute("normal", attr(i8(d.nor), 3, true)); geo.setAttribute("tan", attr(i8(d.tan), 3, true));
    geo.setAttribute("uv", attr(f32(d.uv, 1 / 32767), 2)); geo.setAttribute("ha", attr(Uint8Array.from(d.ha), 4, true)); geo.setAttribute("skinIndex", attr(Uint8Array.from(d.si), 4)); geo.setAttribute("skinWeight", attr(Uint8Array.from(d.sw), 4, true));
    const from = d.meta.fine ? this.lib.fine : this.lib.strips, mat = hairMaterial(from, this.press), mesh = this.#add(geo, mat, null); mesh.customDepthMaterial = d.meta.fine ? this.fineShade ??= hairShadow(from, this.press) : this.hairShade; mat.userData.u.solid.value = d.meta.solid || 0; if (d.meta.glow) { const [colour, how, much] = d.meta.glow, u = mat.userData.u; u.glow.value.set(colour).multiplyScalar(much); u.glowHow.value = how; } if (d.short && !d.meta.solid && !d.meta.close) { let base = 0; while (base < n && d.ha[base * 4 + 2] === d.ha[2] && !d.ha[base * 4]) base++; if (base > 600) mat.userData.u.rooted.value.set(.22, base); } if (d.plain) plainFar(mesh, d.plain);
    const w = this.worn[slot] = { key, data: d, mat, tie, mesh, hair: true }; this.#edge(d.edge, d.meta); this.#fit(w);
  }
  /** How much beard a look has, 0 to 1: kept with the head it was chosen for (look.heads), as its skin and eyes are; without one, look.beard. */
  #beardOf(L) { const own = soundHead(this.who, L.head), v = +((own ? L.heads?.[own]?.beard : L.beard) ?? 0); return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0; }
  /** His beard (past its middle it has length): fetched when he first has one. */
  #bearded() {
    if (this.who !== "him") return; const much = this.#beardOf(this.look); this.long = beardLength(much); if (this.beard || !much) { this.#shave(); return; }
    return this.beardComing ??= this.lib.garment("him", "beard").then(({ data }) => { this.beardComing = null; if (this.gone) return; this.beard = { data }; this.#shave(); this.setFace({}); this.version++; this.lib.woke?.(); }).catch((e) => { this.beardComing = null; console.warn("people: beard", e.message); });
  }
  #tufts(geometry, mat) { const mesh = this.#add(geometry, mat, null); mesh.customDepthMaterial = this.hairShade; return { mat, mesh }; }
  /** The beard as it is now, on our own face or on his whole head. */
  #shave() {
    const b = this.beard, w = this.whole, there = !this.off?.bones.has("head"), { hairTone: { value: tone }, beard: { value: much } } = this.skin.userData.u, own = w && this.#hasOwn(), long = this.long > 0 && !own; if (this.who !== "him") return;
    const on = (t, seen) => { t.mesh.visible = seen && there; t.mat.userData.u.tint.value.copy(tone).multiplyScalar(.92); };
    if (w) { const u = w.mesh.material.userData.u; u.beard.value = b && !own ? much : 0; u.hairTone.value.set(tone.r, tone.g, tone.b); }
    if (!b) return; if (b.mesh) on(b, long && !w && this.head.visible); if (!much || own) { if (w?.beard) w.beard.mesh.visible = false; return; }
    if (!w) { if (!long) return; if (!b.mesh) { Object.assign(b, this.#tufts(beardGeometry(b.data, this.figure, this.figure.meta.bones.indexOf("head")), hairMaterial(this.lib.strips, this.press))); b.mesh.updateMorphTargets(); on(b, this.head.visible); } fitBeard(b.data, this.figure, b.mesh, this.long); return; }
    const H = w.got.data; if (!w.rooted) { w.rooted = tuftsOn(b.data, this.figure.data, H); const a = w.mesh.geometry.attributes.beardy; a.array.set(stubbleOn(H, w.rooted.at)); a.needsUpdate = true; }
    if (long) { w.beard ??= this.#tufts(wholeBeard(b.data, H, w.rooted), alongJaw(hairMaterial(this.lib.strips, this.press), w.mesh.material.userData.u)); fitWhole(b.data, w.beard.mesh, w.fit, this.long); } if (w.beard) on(w.beard, long);
  }
  #shorn({ beard }) { if (!beard) return; const i = this.meshes.indexOf(beard.mesh); if (i >= 0) this.meshes.splice(i, 1); this.root.remove(beard.mesh); beard.mesh.geometry.dispose(); beard.mat.dispose(); }
  /** Whether his head was made with a beard of its own: nothing is grown over that. */
  #hasOwn() { const w = this.whole, m = w.got.mixed && this.look?.heads?.[w.key]?.mix; return WHOLE_HEADS.some((h) => h.beard && h.key === (m?.jaw || w.key)); }
  /** How much of the hair's colour shows on the skin at its edge: each style brings its own (tools/soft-hairline.py), and one that brings none has none. */
  #edge(edge, { part, close } = {}) { const g = this.head.geometry, n = this.head.V.length, a = g.attributes.edge ?? g.setAttribute("edge", attr(new Uint8Array(n), 1, true)).attributes.edge; a.array.fill(0); if (edge?.length === n) a.array.set(edge); a.needsUpdate = true; this.skin.userData.u.edged.value = edge ? close ? this.worn.hair?.key === FADED ? 3 : 2 : 1 : 0;
    const h = this.figure.meta.bones.indexOf("head") * 6, J = this.figure.data.joints; this.skin.userData.u.parting.value.set(...(part ? [part[0], part[1], J[h + 2] - .045, J[h + 1] + .085] : [0, 0, 0, 0])); }
  /** Whether anything long hair lies on has been shaped since it was laid there. (Laying it takes a moment, so it is only done again where it matters.) */
  #underHair(h) {
    if (!h.laid) return true; const f = this.figure, S = f.sculpt, was = h.over, J = f.joints, P = h.mesh.geometry.attributes.position.array, top = J[f.meta.bones.indexOf("neck01") * 6 + 1] + .08; let low = 9; for (let i = 1; i < P.length; i += 3) if (P[i] < low) low = P[i]; low -= .07;
    for (let i = 0; i < f.n; i++) { const o = i * 3; if (f.pos[o + 1] > top || f.pos[o + 1] < low) continue; for (let c = o; c < o + 3; c++) if (Math.abs((S ? S[c] : 0) - (was ? was[c] : 0)) > 5e-4) return true; } return false;
  }
  /** Hair is laid on the head and then, below the neck, on the body and on what is worn. For long hair that is too much for one picture, so once they are seen it is done over several: till then it
      lies as it did (a style just chosen is not seen yet, and the one before it still is). `finish` does what is left at once, for a picture that is wanted now. */
  #drape(whole = false) {
    const h = this.worn.hair, f = this.figure; if (!h) return; const scarf = this.small.scarf?.parts[0], on = [scarf, this.#hood() ? null : this.worn.over, this.worn.top, this.worn.onepiece, this.worn.under].filter((w) => w?.pos), now = [h.key, ...on.map((w) => w.key), this.small.scarf?.key, Boolean(this.small.hat), this.#hood()?.key].join(); if (h.lies === now || (!whole && this.lay?.h === h && this.lay.now === now)) return;
    this.#stopLaying(); this.#fit(h); const hung = h.mesh.geometry.attributes.position.array.slice(), hair = hung.slice(), rests = new Float32Array(hung.length / 3), work = this.#toLay(h, on, hair, rests, scarf ? scarf.rises : f.joints[f.meta.bones.indexOf("neck01") * 6 + 1] + .04), lay = this.lay = { h, now, hung, hair, rests, over: f.sculpt?.slice() ?? null, work: laying(work) };
    lay.ended = new Promise((done) => { lay.end = done; }); if ((!this.root.visible && !this.waits) || !globalThis.document || document.hidden) { this.finish(); return; }
    const step = () => { if (this.lay !== lay) return; const from = performance.now(), long = Math.min(60, Math.max(6, (from - (lay.last ?? from)) / 3)); let r; do r = lay.work.next(); while (!r.done && (whole || document.hidden || performance.now() - from < long)); lay.last = performance.now();   // (a third of what a picture takes, where pictures are slow: it would go on for seconds otherwise)
      if (r.done) { h.bones = r.value; this.#laid(lay); } else lay.timer = setTimeout(step, 0); };
    // In a worker, beside the page (laying.js). `whole`: a new head, seen with its hair laid or not at all, so no picture is taken meanwhile (`held`, page.js): the one before stays.
    // (Short hair has nothing to lie on: that is done at once, or beside the page as well while nobody sees them yet.)
    let low = 9; for (let i = 1; i < hair.length; i += 3) if (hair[i] < low) low = hair[i]; lay.away = low < work.top + .05 || (work.nape && this.waits) ? beside(work) : null; if (lay.away) { this.held = whole && this.root.visible; lay.away.done.then((r) => { if (this.lay !== lay) return; lay.hair = r.hair; lay.rests = r.rests; h.bones = r.bones; this.#laid(lay); }, (e) => { console.warn("people: hair", e.message); lay.away = null; this.held = false; step(); }); } else step(); if (this.lay !== lay) return;
    if (h.laid) this.#fit(h, true); else if (!whole) h.mesh.visible = false;
  }
  #toLay(h, on, hair, rests, top) {
    const f = this.figure, d = f.data, names = f.meta.bones, as = names.map((n, i) => (/^(upper|lower)arm|^wrist|^finger/.test(n) ? names.indexOf(`shoulder01.${n.slice(-1)}`) : i));
    return { hair, rests, on: h.data.meta.close ? [] : [{ pos: f.pos, nor: f.nor }, ...on.map((w) => ({ pos: without(w.pos, w.data?.lip), nor: w.nor }))], /* (a close cut lies on the skin already: a shirt's collar behind it pushed it out into the air) */ top, skins: [{ pos: f.pos, I: d.si, W: d.sw }, ...on.filter((w) => w.sk).map((w) => ({ pos: w.pos, I: w.sk.I, W: w.sk.W }))], I: h.data.si, W: h.data.sw, ...(h.data.meta.close ? { nape: this.#napeOf() } : {}), as, tris: h.data.I, ...(ROUNDED.test(h.key) ? { tan: h.data.tan, nor: h.data.nor } : {}), head: names.indexOf("head"), plaited: PLAITED.test(h.key) };
  }
  /** The skin a close cut lies on, the whole head's where one is on: at the nape it goes with the bones of that, and elsewhere with its own. */
  #napeOf() {
    const f = this.figure, w = this.whole?.fit; return { skin: w ? { pos: w.pos, I: w.si, W: w.sw } : { pos: f.pos, I: f.data.si, W: f.data.sw }, top: f.joints[f.meta.bones.indexOf("head") * 6 + 1] + .05 };
  }
  #laid(lay) {
    const { h, hung, hair, rests } = lay, g = h.mesh.geometry.attributes; this.lay = null; this.held = false; clearTimeout(lay.timer); g.position.array.set(hair); g.position.needsUpdate = true; h.rests = rests; h.lies = lay.now; h.over = lay.over; h.laid = hair.map((v, i) => v - hung[i]); g.skinIndex.array.set(h.bones.I); g.skinWeight.array.set(h.bones.W); g.skinIndex.needsUpdate = g.skinWeight.needsUpdate = true; if (h.bones.tan) { g.tan.array.set(h.bones.tan); g.normal.array.set(h.bones.nor); g.tan.needsUpdate = g.normal.needsUpdate = true; }
    const a = g.ha; for (let i = 0; i < rests.length; i++) a.array[i * 4] = Math.round(h.data.ha[i * 4] * (1 - .92 * rests[i])); a.needsUpdate = true;   // (what rests on her does not swing into her)
    { const g2 = h.mesh.geometry, f = this.figure, root = f.joints[f.meta.bones.indexOf("neck01") * 6 + 1], far = aside(hung, hair, h.data.I, root - .08), deep = throughNeck(hung, f, root, h.data.I), off = far && deep ? far.map((v, i) => v | deep[i]) : far ?? deep, was = h.off; h.off = off; if (off || was) { h.all ??= g2.index.array; h.whole = off ? h.all.filter((_, i) => !off[h.all[i - i % 3]]) : h.all; g2.setIndex(attr(h.whole, 1)); } }
    h.sway = a.array.slice(); this.#underHat(h); h.mesh.visible = !this.headless; this.#dropOld(); this.nudged = (this.nudged || 0) + 1; lay.end(); this.lib.woke?.();
  }
  /** On her back, long hair lies beside her head and not up in the air (pillow.js). `k`: 0 upright .. 1 on her back. */
  #onPillow(h, k) {
    const g = h.mesh.geometry.attributes, old = h.pillow; if (!k && !old) return; const f = this.figure;
    if (!old || old.seen !== g.position.version) {   // (it was laid or fitted anew, standing up)
      const o = f.meta.bones.indexOf("head") * 6, hy = f.joints[o + 1], z0 = f.joints[o + 2] + .010, skull = this.whole ? this.whole.fit.pos : f.pos; let low = 9; for (let i = 0; i < skull.length; i += 3) if (skull[i + 1] > hy + .02 && Math.abs(skull[i]) < .05) low = Math.min(low, skull[i + 2]); const way = h.bones?.nor ? h.bones : h.data, /* (not the picture's own: laid anew while she lies down, that is turned for the pillow already) */ up = { pos: g.position.array.slice(), nor: Float32Array.from(way.nor), tan: Float32Array.from(way.tan), open: Uint8Array.from({ length: g.ha.count }, (_, i) => h.data.ha[i * 4 + 1]) }; h.pillow = { up, k: 0, lies: this.#laidBack(h, up, { uv: g.uv.array, I: h.all ?? h.mesh.geometry.index.array }, { hy, z0, low: low - .012, braided: PLAITED.test(h.key) }) }; }
    const w = h.pillow; if (Math.abs(w.k - k) < .004 && !(k === 0 && w.k) && w.seen) return; w.k = k; for (const [a, b] of [["position", "pos"], ["normal", "nor"], ["tan", "tan"]]) { layMix(g[a].array, w.up[b], w.lies[b], k); g[a].needsUpdate = true; } { const A = g.ha.array, O = w.up.open, L = w.lies.open; for (let i = 0; i < O.length; i++) A[i * 4 + 1] = O[i] + Math.max(0, 215 - O[i]) * L[i] / 255 * k; g.ha.needsUpdate = true; } w.seen = g.position.version; if (!k) h.pillow = null;
  }
  /** Hair as it lies on a pillow: its locks are found among the points it was made with, and those for its round bends come between them again. */
  #laidBack(h, up, { uv, I }, on) {
    const { ends, plain } = h.data; if (!ends) return onPillow({ ...up, uv, I }, on); const n = up.pos.length - ends.length / 2 * 3; return between(ends, onPillow({ pos: up.pos.subarray(0, n), nor: up.nor.subarray(0, n), tan: up.tan.subarray(0, n), uv, I: plain }, on));
  }
  /** Whatever is still being done over several pictures, done now. */
  finish() { const { lay } = this; if (!lay) return; lay.away?.drop(); let r = lay.work.next(); while (!r.done) r = lay.work.next(); lay.h.bones = r.value; this.#laid(lay); }
  #stopLaying() { const { lay } = this; if (!lay) return; this.lay = null; this.held = false; lay.away?.drop(); clearTimeout(lay.timer); lay.end(); }
  #dropOld() { const o = this.oldHair; if (!o) return; this.oldHair = null; this.root.remove(o.mesh); o.mesh.geometry.dispose(); o.mat.dispose(); }
  /** The skin of the face as it is now, his own head's where one is on, for glasses to sit on (extras.js). */
  #skinAt() { const f = this.figure, [a, b, c] = f.own.head, pos = this.whole ? this.whole.fit.pos : f.pos, n = this.whole ? pos.length : f.n * 3; const g = f.grown; return faceOf((put) => { for (let i = 0; i < n; i += 3) put((pos[i] - a) / g, (pos[i + 1] - b) / g, (pos[i + 2] - c) / g); }, this.#asMade()); }
  /** The places on their face as they would be on the head the body came with (build.js): glasses and earrings were made to that measure, and grow with the head after. */
  #asMade() { const g = this.figure.grown; return Object.fromEntries(Object.entries({ ...this.mouth, ...this.eyes }).map(([k, at]) => [k, at.map((v) => v / g)])); }
  /** Glasses and earrings sit on the head and are cut to the face it has now. */
  #extras() {
    for (const m of this.extras ?? []) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
    this.extras = []; const { glasses: g, earrings: e } = this.look.wear, at = this.#asMade(), large = this.figure.grown, put = (geo, mat) => { const m = new Mesh(geo.scale(large, large, large), mat); m.castShadow = !mat.transparent; if (mat.transparent) m.renderOrder = 6; /* (after a head of his own, which is painted at 5) */ this.bones.head.add(m); this.extras.push(m); };
    if (g && g !== "none") { const s = glasses({ ...at, face: this.#skinAt() }, g); put(s.frame, g === "round" || g === "aviator" ? metalMaterial("#b89a62", true) : new MeshStandardMaterial({ color: "#1b1512", roughness: .35 })); put(s.lens, glassMaterial(g === "aviator" || g === "shades")); }
    if (e && e !== "none") for (const [geo, way] of earrings(at, e)) put(geo, way === "pearl" ? new MeshStandardMaterial({ color: "#e9e1d3", roughness: .24 }) : metalMaterial(this.#metalOf("earrings"), true));
    const pin = this.worn.hair?.data.meta.clasp; if (pin && !this.headless) put(clasp({ at: this.#onHair(this.worn.hair, pin).map((v) => v / large), out: pin.out }), metalMaterial(METALS.gold, true));
    const own = !this.headless && !this.#hood() && this.worn.hair?.data.meta.jewels; if (own) { const h = this.worn.hair, on = (at) => this.#onHair(h, { at }).map((v) => v / large), out = (j) => { on(j.at); return !h.under || h.data.near.get(j.at.join()).filter((i) => h.under[i / 3]).length < 4; }; for (const [geo, what] of jewels(own.filter(out).map((j) => ({ ...j, at: on(j.at), ...(j.to && { to: on(j.to) }) })))) put(geo, what === "gold" ? metalMaterial(METALS.gold, true) : new MeshStandardMaterial(JEWEL[what])); }   // (what a style carries that is no hair keeps a colour of its own; under a hat it isn't seen, nor under a hood that is up)
  }
  /** Where a place on the hair as it was made (`at`) is on the head they have, in that head's own space. */
  #onHair(h, { at }) {
    const P = h.data.pos, Q = h.mesh.geometry.attributes.position.array, n = 24, all = h.data.near ??= new Map(), name = at.join(), near = all.get(name) ?? Array.from({ length: P.length / 3 }, (_, i) => [Math.hypot(P[i * 3] - at[0], P[i * 3 + 1] - at[1], P[i * 3 + 2] - at[2]), i * 3]).sort((a, b) => a[0] - b[0]).slice(0, n).map((q) => q[1]); all.set(name, near);
    return this.figure.own.head.map((o, c) => at[c] + near.reduce((s, i) => s + Q[i + c] - P[i + c], 0) / n - o);
  }
  #metal(slot, key, g) {
    const f = this.figure, d = g.data, n = d.pos.length / 3, geo = new BufferGeometry(), nor = normals(d.pos, d.I, new Float32Array(n * 3)), tie = g.tie ??= new Tie(f, d.pos, nor, d.meta.tie), sk = g.bones ??= tie.bones(f);
    geo.setIndex(attr(Uint16Array.from(d.I), 1)); geo.setAttribute("position", attr(new Float32Array(n * 3), 3)); geo.setAttribute("normal", attr(new Float32Array(n * 3), 3)); geo.setAttribute("uv", attr(new Float32Array(n * 2), 2)); geo.setAttribute("skinIndex", attr(sk.I, 4)); geo.setAttribute("skinWeight", attr(sk.W, 4, true));
    const mat = metalMaterial("#d9b871"), w = this.worn[slot] = { key, data: d, mat, tie, tri: d.I, metal: true, pos: new Float32Array(n * 3), nor, mesh: this.#add(geo, mat, Uint32Array.from({ length: n }, (_, i) => i)) }; this.#fit(w);
  }
  /** The skin as it stands on heels, for a shoe to be tied to. */
  #onHeels(angle) { const f = this.figure, up = f.heeled(angle), pos = Float32Array.from(f.data.pos); up.ids.forEach((i, k) => { pos[i * 3 + 1] += up.go[k * 2]; pos[i * 3 + 2] += up.go[k * 2 + 1]; }); return { data: { pos, guide: f.data.guide }, tri: f.tri, restNor: f.guided(normals(pos, f.tri, new Float32Array(pos.length))) }; }
  #ties(g, key) { return atOnce(this.#tiesOf(g, key)); }
  *#tiesOf(g, key) { const f = this.figure, d = g.data, tri = onPoints(d.I, d.V), few = onPoints(d.L, d.V); collarDown(d, tri); const nor = normals(d.pos, tri, new Float32Array(d.pos.length), few), tie = g.tie ??= yield* Tie.slowly(f, d.pos, d.tn ? Float32Array.from(d.tn, (v) => v / 127) : nor, d.meta.tie), sk = g.bones ??= d.si ? ownLegs(f, d, { I: d.si, W: besideNeck(f.data, d) }) : Tie.behind(d, yield* tie.boning(f, slotRules(d.meta.slot, f, d.pos, d.meta.sleeveless, /skirt/.test(key)), tri, d.meta.slot === "shoes" ? 2 : 14)); return { tri, few, nor, tie, sk }; }
  #on(slot, key, g) {
    if (g.data.meta.kind === "hair") return this.#hair(slot, key, g);
    if (g.data.meta.kind === "metal") return this.#metal(slot, key, g);
    const d = g.data, geo = new BufferGeometry(), n = d.V.length, { tri, few, nor, tie, sk } = this.#ties(g, key);
    geo.setIndex(attr(Uint16Array.from(this.lib.light && d.meta.slot !== "shoes" ? d.L : d.I), 1));   /* (shoes are never thinned: they lose their laces, and the sole its shoe) */ geo.setAttribute("position", attr(new Float32Array(n * 3), 3)); geo.setAttribute("normal", attr(new Float32Array(n * 3), 3));
    geo.setAttribute("uv", attr(Float32Array.from(d.uv, (v) => v / 32767), 2)); geo.setAttribute("part", attr(d.part ?? new Uint8Array(n), 1, true));
    geo.setAttribute("skinIndex", attr(spread(sk.I, d.V, 4, new Uint8Array(n * 4)), 4)); geo.setAttribute("skinWeight", attr(spread(sk.W, d.V, 4, new Uint8Array(n * 4)), 4, true));
    geo.setAttribute("arm", attr(this.#arm(geo), 1, true)); if (/top|bottom|onepiece|shoes/.test(slot) || slot === "under" && this.lib.light || d.meta.laps !== undefined) geo.setAttribute("inner", attr(new Uint8Array(n), 1, true)); const long = d.meta.slot === "onepiece" && !d.meta.legs || d.meta.long || /skirt/.test(key), lap = long || /top|over|onepiece/.test(d.meta.slot) && !d.meta.legs ? { value: new Vector2() } : null, loose = long && (d.meta.split ? "coat" : "skirt"), mat = clothMaterial(g.map, this.lib.weave, lap, this.press, loose, g.own), u = Object.assign(mat.userData.u, { raised: this.raised, pit: this.pit }), [k, rough, fuzz] = FABRICS[d.meta.fabric] ?? FABRICS.cotton;
    if (loose && d.meta.slot !== "bottom") { const hip = this.figure.data.joints[this.figure.meta.bones.indexOf("upperleg01.L") * 6 + 1]; geo.setAttribute("high", attr(Uint8Array.from(d.V, (v) => 255 * Math.min(1, Math.max(0, (d.pos[v * 3 + 1] - hip - .10) / .10))), 1, true)); }   // (from the waist up it gives way as a top does: materials.js)
    u.kind.value.set((k % 4) * .25, Math.floor(k / 4) * .25); u.rough.value = g.own && d.meta.fabric === "satin" ? .52 : /satin|crepe/.test(d.meta.fabric) ? Math.max(d.meta.rough ?? 0, rough) : d.meta.rough ?? rough; u.worn.value = d.meta.fabric === "leather" && slot === "over" && !g.own ? 1 : 0; if (u.worn.value) u.rough.value = Math.max(u.rough.value, .52); u.silk.value = d.meta.fabric === "satin" && !g.own ? 1 : 0; u.fuzz.value = g.own && d.meta.fabric === "satin" ? .08 : fuzz; u.tile.value = d.meta.tile ?? 12; u.side.value = d.meta.side ?? 1; u.ahead.value = { top: .009, over: .006 }[slot] ?? 0; /* (a tie always lies on its shirt) */ u.detail.value = d.meta.detail ?? .6; if (slot === "over" && d.meta.fabric === "satin" && !g.own) { u.kind.value.set(0, 0); u.rough.value = .76; u.silk.value = 0; u.detail.value = .9; }   /* (a jacket is of a close, dull weave: with a dress's satin on it it looked like smooth plastic) */ u.falls.value = u.hangs.value = d.meta.falls ? 1 : 0;   /* (hangs: under a jacket, drawn in more on a lap, where the jacket folds) */
    if (slot === "bottom" && !long) { let low = 9; for (let i = 1; i < d.pos.length; i += 3) low = Math.min(low, d.pos[i]); if (low < .20) u.folds.value = low + .08; }   // (long trousers)
    if (u.deep) u.deep.value = d.meta.lined ? -.003 : { under: .006, bottom: .0035 }[slot] ?? 0;   // (one with an inside of its own: pressed together by a hand its two sides keep apart, or the inside came out through the hem there)
    const w = this.worn[slot] = { key, data: d, mat, tie, sk, tri, few, long, out: g.out ??= /top|onepiece|bottom|over/.test(slot) && d.tn ? Float32Array.from(d.tn, (v) => v / 127) : null, pos: new Float32Array(d.pos.length), nor, lap, mesh: this.#add(geo, mat, d.V) };
    if (lap) geo.setAttribute("lapv", attr(new Float32Array(n * 4), 4)); w.shade = w.mesh.customDepthMaterial = clothShadow(lap, this.press, loose);
    this.#fit(w);
  }
  /** `keep`: hair that goes on being seen till the style in its place is laid. */
  #off(slot, keep = false) {
    const w = this.worn[slot]; if (!w) return; if (w.hair) { this.#edge(); if (this.lay?.h === w) this.#stopLaying(); } this.meshes.splice(this.meshes.indexOf(w.mesh), 1); delete this.worn[slot];
    if (keep && w.hair && w.mesh.visible) { this.#dropOld(); this.oldHair = w; return; } this.root.remove(w.mesh); w.mesh.geometry.dispose(); w.mat.dispose(); w.shade?.dispose();
  }
  #colour() {
    const { colours, hairColour } = this.look, d = DEFAULT_LOOK[this.who];
    for (const [slot, w] of Object.entries(this.worn)) {
      if (w.metal) { w.mat.color.set(this.#metalOf(slot)); continue; } const u = w.mat.userData.u, m = w.data.meta;
      if (slot === "hair") { u.tint.value.set(hexOf(HAIR_COLOURS, hairColour, d.hairColour)); continue; }
      u.tint.value.set(hexOf(COLOURS, colours[slot], d.colours[slot])); u.tint2.value.set(colours[slot + "2"] ? hexOf(COLOURS, colours[slot + "2"], "white") : m.trim ?? "#e9e5dc"); u.tint3.value.set(colours[slot + "3"] ? hexOf(COLOURS, colours[slot + "3"], "white") : m.hard ?? "#d8d2c4"); u.print.value = Math.max(0, PATTERNS.indexOf(this.look.patterns?.[slot])); u.ink.value.set(hexOf(COLOURS, colours[slot + "Ink"], "white"));
    }
    this.#tones(); this.#strips(); this.#tintHead();
  }
  #tintHead() { const w = this.whole; if (!w?.got.data.meta.bald) return; const g = w.mesh.geometry.attributes.under; if (this.worn.hair) { g.array.set(this.#seat().tint(this.worn.hair.data.edge, this.worn.hair.key === FADED ? .06 : .34, this.worn.hair.data.meta.close && this.worn.hair.key !== FADED ? this.worn.hair.mesh.geometry.attributes.position.array : null)); } else g.array.fill(0); g.needsUpdate = true; const c = this.skin.userData.u.hairTone.value, u = w.mesh.material.userData.u; u.hairTone.value.set(c.r, c.g, c.b); u.cropped.value = this.worn.hair?.data.meta.close ? 1 : 0; }
  /** Bands of another colour on clothes and skin, and streaks in the hair (look.strips, see strips.js). */
  #strips() {
    const all = mendStrips(this.look.strips), names = this.figure.data.meta.bones, limbs = (m, whole) => { const g = m.geometry, a = g.attributes; if (!a.limbs) g.setAttribute("limbs", attr(limbsOf(names, a.skinIndex.array, a.skinWeight.array, whole), 4, true)); };
    if (!this.bands) { this.bands = newBands(); for (const m of [this.skin, this.bodySkin]) bandsOn(m, ["tone"], this.bands); limbs(this.head); limbs(this.body); if (this.hands) limbs(this.hands.mesh); }
    this.bands.stripN.value = packBands(this.rest, all.skin, this.bands.stripU.value);
    for (const [slot, w] of Object.entries(this.worn)) {
      if (w.metal) continue; const list = all[slot], g = w.mesh.geometry;
      if (w.hair) { for (const m of this.meshes) if (m.geometry === g) dyeOn(m.material); const now = JSON.stringify(list ?? ""); if ((w.dyed ?? '""') === now) continue; w.dyed = now; const dye = dyeOf(w.data, list), a = g.attributes.dye; if (!a) g.setAttribute("dye", attr(dye, 4, true)); else { if (dye) a.array.set(dye); else a.array.fill(0); a.needsUpdate = true; } continue; }
      if (!w.bands) { w.bands = newBands(); bandsOn(w.mat, ["tint", "tint2"], w.bands); } if (list) limbs(w.mesh, slot !== "shoes" && (slot !== "bottom" || /skirt/.test(w.key)));
      w.bands.stripN.value = packBands(this.rest, list, w.bands.stripU.value);
    }
  }
  /** How much of a garment is seen, 0..1 (look.show, "all clothes to have a visibility from 0 to 100"): what is seen through is no cover, so the skin and the
      underwear beneath it are drawn. The underwear itself is always whole. */
  #shown(slot) { if (slot === "under" || slot === "hair") return 1; const v = this.look.show?.[slot]; return (typeof v !== "number" ? 1 : Math.min(1, Math.max(0, v))) * (this.worn[slot]?.metal ? 1 : 1 - (this.peeled || 0)); }
  /** Seen through as far as the skin, 0..1: what is worn over the underwear fades away, whatever they have on. Nothing about them is changed. */
  peel(k) { k = Math.min(1, Math.max(0, k)); if (k === (this.peeled || 0)) return; const was = this.peeled || 0; this.peeled = k; this.#seen(); if ((was === 0) !== (k === 0) || (was === 1) !== (k === 1)) this.#cover(); }
  #seen() {
    for (const [slot, w] of Object.entries(this.worn)) { const v = this.#shown(slot), through = v < 1; w.through = through; if (w.hair) continue; w.mesh.visible = v > .004; w.mesh.castShadow = v > .45; if (w.mat.transparent !== through) { w.mat.transparent = through; Object.assign(w.mat, { polygonOffset: through, polygonOffsetFactor: -3, polygonOffsetUnits: -60 }); w.mat.needsUpdate = true; } w.mat.opacity = v; w.mesh.renderOrder = through ? { shoes: 1, bottom: 2, top: 3, onepiece: 3, over: 4 }[slot] ?? 4 : 0; }
    for (const [slot, k] of [["belt", this.#shown(this.worn.onepiece ? "onepiece" : "bottom")], ["scarf", 1 - (this.peeled || 0)]]) for (const p of this.small[slot]?.parts ?? []) p.mesh.visible = k > .5;   // (a belt goes with what it holds up)
  }
  /** How high up a top that is tucked in to a skirt ends. (A loose one is drawn in to the waistband and goes on down inside it, #inSkirt.) */
  #waist(w, top) { let m = -9; for (let i = 1; i < w.pos.length; i += 3) if (w.pos[i] > m) m = w.pos[i]; return m - (top?.data.meta.falls ? .050 : top?.data.meta.lined ? .018 : top && w.data.meta.lined ? .022 : .006); }
  /** How low a top hangs, all the way round. */
  #hem(d) {
    if (d.hem) return d.hem; const h = d.hem = new Float32Array(48).fill(9), P = d.pos;
    for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i]) < .27) { const a = Math.floor((Math.atan2(P[i], P[i + 2]) / 6.2831853 + .5) * 48 + .5) % 48; if (P[i + 1] < h[a]) h[a] = P[i + 1]; }
    for (let k = 0; k < 48; k++) if (h[k] > 5) h[k] = Math.min(h[(k + 47) % 48], h[(k + 1) % 48]);
    return h;
  }
  /** How high the collar of a coat goes that is shut to the chin (null: no coat, or an open one). */
  #shut() { const { over } = this.worn; if (!over?.long || over.through) return null; const D = over.data; if (D.shut === undefined) { let front = -9, high = -9; const P = D.pos, { joints, meta } = this.figure.data, neck = joints[meta.bones.indexOf("neck01") * 6 + 1]; for (let i = 0; i < P.length; i += 3) { if (P[i + 1] > high) high = P[i + 1]; if (Math.abs(P[i]) < .02 && P[i + 2] > .03 && P[i + 1] > front) front = P[i + 1]; } D.shut = front > neck ? high : null; } return D.shut; }
  /** The body's corners that lie under a garment's collar, as both were made: found once for each. */
  #collared(g) {
    if (g.collared) return g.collared; const { pos, bodyV } = this.figure.data, P = g.pos, C = []; let low = 9; for (let i = 0; i < P.length / 3; i++) if (g.free[i >> 3] & (1 << (i & 7))) { C.push(i * 3); low = Math.min(low, P[i * 3 + 1]); } const under = new Map(), axis = this.figure.data.joints, n = this.figure.data.meta.bones.indexOf("neck01") * 6;
    const is = (v) => { const x = pos[v], y = pos[v + 1], z = pos[v + 2]; if (y < low - .03 || Math.abs(x) > .2) return 0; const r = Math.hypot(x, z - axis[n + 2]); for (const o of C) if ((x - P[o]) ** 2 + (y - P[o + 1]) ** 2 + (z - P[o + 2]) ** 2 < .0012 && r < Math.hypot(P[o], P[o + 2] - axis[n + 2]) + .004) return 1; return 0; };
    const list = []; for (let i = 0; i < bodyV.length; i++) { const v = bodyV[i] * 3; let k = under.get(v); if (k === undefined) under.set(v, k = is(v)); if (k) list.push(i); } return g.collared = Uint32Array.from(list);
  }
  /** Skin under cloth is not drawn, so it can never come through. */
  #cover() {
    { const b = this.worn.bottom ?? this.worn.onepiece, own = b && !b.through && b.data.meta.shorts, u = this.worn.under?.mat?.userData.u; for (const v of [this.bodySkin.userData.u.shorts, u?.shorts]) if (v) v.value.set(...(own || [0, 0, 0, 9])); }   // (a short skirt or dress with shorts sewn into it, `shorts`: [red, green, blue, how high up they end])
    const high = (P) => { let h = -9; for (let i = 1; i < P.length; i += 3) if (P[i] > h) h = P[i]; return h; }, low = (P) => { let h = 9; for (let i = 1; i < P.length; i += 3) if (P[i] < h) h = P[i]; return h; };
    const whole = Object.values(this.worn).filter((w) => !w.through), d = this.figure.data, all = d.bodyI, hide = new Uint8Array(all.length / 6 + 1), bares = whole.flatMap((w) => w.data.bare ?? []), bare = bares.length > 1 ? bares[0].map((v, i) => bares.reduce((m, b) => m | b[i], 0)) : bares[0], hip = d.joints[d.meta.bones.indexOf("upperleg01.L") * 6 + 1];   // (bare shoulders: no straps of what is worn beneath, so there is skin)
    const belly = this.across && this.#lying() ? high(this.worn.bottom.data.pos) + .10 : 0;   // (a loose top's hem lies out across the lap: from in front one looks in under it, and must see trousers and skin, not the inside of its back)
    const flares = (w) => { const D = w.data; if (!w.long || w === this.worn.over || D.meta.legs) return false; if (D.flares === undefined) { const e = low(D.pos); let x = 0; for (let i = 0; i < D.pos.length; i += 3) if (D.pos[i + 1] < e + .04) x = Math.max(x, D.pos[i]); D.flares = x > .21; } return D.flares; };   // (from below one looks up into a wide skirt, and must see a leg go on up there: more of it where they run, `strides`)
    // a crop top worn beneath a top or a dress is not seen above its neckline, nor through the collar where a jacket holds that in: there is skin
    const cut = this.worn.under?.key === "croptop" && [this.worn.top, this.worn.onepiece].some((w) => w && !w.through) ? d.joints[d.meta.bones.indexOf("upperarm01.L") * 6 + 1] - .2 : 9;
    // the skin of the chest goes on in under the front of an open jacket: with a fuller bust that parts further, and one would look in to the dark there
    const jacket = !this.worn.top?.data.free && this.worn.over, chest = d.joints[d.meta.bones.indexOf("upperarm01.L") * 6 + 1], beside = (v) => d.pos[v + 2] > .02 && Math.abs(d.pos[v]) < .125 && d.pos[v + 1] > chest - .17 && d.pos[v + 1] < chest + .04;
    // stockings that come with a boot (`leg` in its file) lie closer from the hem of a skirt or a dress up, and end a little above it: there is skin again there, or they would come through the cloth. In the legs of trousers they end just inside
    const legs = this.#overStockings(), into = legs ? legs.data.low : 9;
    const tight = legs && !legs.data.meta.legs && !this.lapped && !flares(legs) && this.#hem(legs.data), most = tight ? Array.from(tight).sort((a, b) => a - b)[40] : into, ends = !legs || tight ? 9 : into + (legs.data.meta.legs ? .04 : this.lapped ? this.worn.over?.long ? .28 : .16 : .10);   // (in a narrow skirt they end along its hem, and there is no skin above them, as there is none without them: a thigh comes out in front of it at every step)
    const short = (w) => this.#short(w);   // (and in to the leg of short trousers, which stands open from in front when they sit)
    const cuffs = this.worn.over, rolled = cuffs?.data.meta.lined && !cuffs.data.meta.sleeveless && !cuffs.through && cuffs.side?.arm ? belowCuff(cuffs.data.pos, cuffs.side.arm, ...["lowerarm01.L", "wrist.L"].map((n) => Array.from(d.joints.subarray(d.meta.bones.indexOf(n) * 6, d.meta.bones.indexOf(n) * 6 + 3)))) : null, bareArm = (w, i, more) => { const v = d.bodyV[all[i * 6]] * 3; return rolled && w !== cuffs && /top|onepiece/.test(w.data.meta.slot) && rolled(d.pos[v], d.pos[v + 1], d.pos[v + 2], more); };   // (a jacket whose sleeves are turned up: the arm below them is bare)
    for (const w of whole) { const c = this.lapped && w.data.cover2 || w.data.cover; const b = w === this.worn.under && bare, rim = w.data.meta.tall ? high(w.data.pos) - .05 : w === this.worn.shoes ? ends : 9, hem = this.lapped && w.lap && !w.data.meta.legs && w.data.meta.slot !== "top" ? w === this.worn.over && w.long ? hip : Math.min(hip - .06, low(w.data.pos) + (this.worn.over?.long ? .28 : this.strides ? .335 : .16)) : w === this.worn.over && w.data.meta.split ? hip - .04 : short(w) ? hip - .03 : flares(w) ? low(w.data.pos) + (this.strides ? .335 : .22) : -9, leg = (i) => { const y = d.pos[d.bodyV[all[i * 6]] * 3 + 1]; if (w === this.worn.under && (y > cut || y < hip - .03 && this.#short(this.worn.bottom))) return false; if (w === jacket && beside(d.bodyV[all[i * 6]] * 3)) return false; if (bareArm(w, i, .02)) return false; if (rim > 8 && hem < 0 && !(belly > 0 && w === this.worn.top)) return true; if (belly > 0 && w === this.worn.top && y < belly) return false; return y < rim && y > hem; }; /* (the leg goes on down into a long boot, and up under a hem that slides back on a lap, or there are ragged holes where it isn't drawn; a long coat falls open there, and covers no leg at all; nor does it standing: one looks in to its slit) */ if (c) for (let i = 0; i < hide.length; i++) if (c[i >> 3] & (1 << (i & 7)) && leg(i) && !(b && b[i >> 3] & (1 << (i & 7)))) hide[i] = 1; }
    { const w = this.worn.bottom ?? this.worn.onepiece, big = w?.long && !w.through && !this.lapped && this.#hides(w), k = d.meta.bones.indexOf("wrist.L") * 6; this.bodySkin.userData.u.beside.value.set(big ? Math.abs(d.joints[k]) : 9, big ? .12 : 0, hip); for (const g of [this.worn.top, this.worn.over]) if (g?.mat?.userData.u.arms) g.mat.userData.u.arms.value.set(hip, big ? .11 : 0); }
    { const { top, over } = this.worn, bare = over?.data.meta.sleeveless && !over.through; if (top?.mat?.userData.u.upper) top.mat.userData.u.upper.value.set(d.joints[d.meta.bones.indexOf("upperarm01.L") * 6 + 1] - .14, bare && !top.data.meta.sleeveless ? .035 : 0); }   // (an arm that hangs close by a waistcoat went into its side, and the sleeve looked bitten off there)
    const wide = this.strides && whole.find(flares); const lies = !wide && this.lapped ? Math.min(9, ...whole.filter((w) => w.lap && w.long && !w.data.meta.split).map((w) => low(w.data.pos))) : 9; this.bodySkin.userData.u.skirted.value.set(wide ? low(wide.data.pos) + .09 : lies - .02, wide ? .14 : lies < 9 ? .030 : 0);   // (sitting, a thigh comes up into the hem that lies on it)
    const gloved = this.small.gloves?.hides; if (gloved) for (let i = 0; i < hide.length; i++) if (gloved[i]) hide[i] = 1;
    // nor in the armpit of anything with sleeves: cloth folds there when an arm moves, and what is behind the fold is more cloth, never skin
    let pit = null; const open = this.worn.over?.data.meta.lined && !this.worn.over.data.meta.hood;   /* (a found jacket stands open in front: one looks in past the edge there, at the shirt or the skin) */
    const sleeved = whole.filter((w) => /top|onepiece|over/.test(w.data.meta.slot) && !w.data.meta.sleeveless), far = sleeved.some((w) => !w.data.meta.capped) ? .42 : -1; /* (a wide sleeve that ends just below the shoulder, `capped`, is looked into: the arm goes on up in it) */ if (sleeved.length) {
      const at = (n) => d.meta.bones.indexOf(n) * 6, J = d.joints, a = at("upperarm01.L"), b = at("lowerarm01.L"), e = [0, 1, 2].map((c) => J[b + c] - J[a + c]), l = e[0] ** 2 + e[1] ** 2 + e[2] ** 2;
      pit = (x, y, z) => { const t = ((x - J[a]) * e[0] + (y - J[a + 1]) * e[1] + (z - J[a + 2]) * e[2]) / l; return t > -.05 && t < far && x > J[a] - .08 && y < J[a + 1] + t * e[1] + .01 && y > J[a + 1] - .20 && !(open && z > J[a + 2] + .05 && x < J[a] - .03) || (open && x > J[a] - (z < J[a + 2] + .05 ? .05 : .03) && x < J[a] + .03 && y > J[a + 1] - .26 && y < J[a + 1]); };
      for (let i = 0; i < hide.length - 1; i++) { let x = 0, y = 0, z = 0; for (let k = 0; k < 6; k++) { const v = d.bodyV[all[i * 6 + k]] * 3; x += Math.abs(d.pos[v]) / 6; y += d.pos[v + 1] / 6; z += d.pos[v + 2] / 6; } if (pit(x, y, z) && !(jacket && beside(d.bodyV[all[i * 6]] * 3) && !(open && x > .11))) hide[i] = 1; }
    }
    // skin just under an edge of cloth is still drawn, but drawn in a little, so that no bend brings it through
    const tuck = this.body.geometry.attributes.beardy; tuck.array.fill(0);
    for (const w of Object.values(this.worn)) if (w.through) { const c = this.lapped && w.data.cover2 || w.data.cover; if (c) for (let t = 0; t < hide.length - 1; t++) if (c[t >> 3] & (1 << (t & 7))) for (let i = t * 6; i < t * 6 + 6; i++) tuck.array[all[i]] = 255; }   // and all of it under what is seen through
    for (const w of whole) { const c = w.data.tuck, b = w === this.worn.under && bare, open = this.lapped && w === this.worn.over && w.long ? hip : -9; if (c) for (let t = 0; t < hide.length - 1; t++) if (c[t >> 3] & (1 << (t & 7)) && !bareArm(w, t, .03) && !(open > 0 && d.pos[d.bodyV[all[t * 6]] * 3 + 1] < open) && !(b && b[t >> 3] & (1 << (t & 7)))) for (let i = t * 6; i < t * 6 + 6; i++) tuck.array[all[i]] = 255; }
    for (const w of whole) if (w.data.free) for (const i of this.#collared(w.data)) if (tuck.array[i] < 116) tuck.array[i] = 116;   // (the neck under a collar, less: it is seen there from above)
    if (whole.some((w) => /top|onepiece|over/.test(w.data.meta.slot))) { const low = d.joints[d.meta.bones.indexOf("upperarm01.L") * 6 + 1] - .16, next = []; for (let i = 0; i < all.length; i += 3) if (d.pos[d.bodyV[all[i]] * 3 + 1] > low && (tuck.array[all[i]] === 255 || tuck.array[all[i + 1]] === 255 || tuck.array[all[i + 2]] === 255)) next.push(all[i], all[i + 1], all[i + 2]); for (const i of next) if (tuck.array[i] < 116) tuck.array[i] = 116; }   // (and the skin beside an armhole or a neckline)
    if ([this.worn.top, this.worn.onepiece].some((w) => w && !w.data.free)) { const n = d.meta.bones.indexOf("neck01") * 6, [x0, y0] = d.joints.subarray(n, n + 2); for (let i = 0; i < tuck.array.length; i++) if (tuck.array[i]) { const v = d.bodyV[i] * 3; if (d.pos[v + 1] - y0 > -.055 && Math.abs(d.pos[v] - x0) < .16) tuck.array[i] = Math.round(tuck.array[i] / 32); } }   // (hardly at all under an edge that lies on the shoulders (layDown, nape.js): one would look into the dark between the two; further out, with an arm lifted, as far as anywhere: materials.js)
    const out = [];
    if (this.lib.light && d.bodyL) {
      const shows = new Uint8Array(d.bodyV.length); for (let i = 0; i < all.length; i++) if (!hide[(i / 6) | 0]) shows[all[i]] = 1;
      for (let i = 0, L = d.bodyL; i < L.length; i += 3) if (shows[L[i]] || shows[L[i + 1]] || shows[L[i + 2]]) { out.push(L[i], L[i + 1], L[i + 2]); for (let k = i; k < i + 3; k++) if (!shows[L[k]]) tuck.array[L[k]] = 255; }   // (its corners under cloth are drawn in)
    } else for (let i = 0; i < all.length; i++) if (!hide[(i / 6) | 0]) out.push(all[i]);
    if (this.hands) { // the finer hands in place of the body's, but where gloves or a sleeve hide them; an arm that something was taken off keeps the body's own
      const { h, mesh } = this.hands, own = new Uint8Array(all.length / 3), keep = [], gone = this.off?.body, fine = [!gloved, !gloved], side = (k) => (d.pos[d.bodyV[all[k * 3]] * 3] > 0 ? 0 : 1);
      if (gone) for (const k of h.gone) if (gone[all[k * 3]] || gone[all[k * 3 + 1]] || gone[all[k * 3 + 2]]) fine[side(k)] = false;
      if (mesh.visible = fine[0] || fine[1]) {
        for (const k of h.gone) if (fine[side(k)]) own[k] = 1; let n = 0; for (let i = 0, k = 0; i < all.length; i++) { if (hide[(i / 6) | 0]) continue; if (!own[(i / 3) | 0]) out[n++] = out[k]; k++; } out.length = n;
        for (let k = 0; k < h.from.length; k++) if (own[h.from[k]] && !hide[h.from[k] >> 1]) keep.push(h.I[k * 3], h.I[k * 3 + 1], h.I[k * 3 + 2]); mesh.geometry.setIndex(attr(Uint16Array.from(keep), 1)); const a = mesh.geometry.attributes.beardy; drawnIn(h, d.bodyV, tuck.array, a.array); a.needsUpdate = true;
      }
    }
    tuck.needsUpdate = true; if (this.whole && !this.off?.bones.has("head")) { const { gone } = this.whole.under; let n = 0; for (let i = 0; i < out.length; i += 3) if (!gone(out[i], out[i + 1], out[i + 2])) { out[n++] = out[i]; out[n++] = out[i + 1]; out[n++] = out[i + 2]; } out.length = n; }   // (our neck ends inside his)
    this.body.geometry.setIndex(attr(Uint16Array.from(out), 1));
    // what is well under a jumper's hem is not drawn either, so trousers never come through a top
    const { top, bottom } = this.worn, tucks = this.#tucks() && !bottom.through, tucked = top && !tucks && bottom?.lap && !bottom.through;
    if (top) top.mat.userData.u.cutY.value = tucked ? this.#waist(bottom, top) : -9;   // a top is tucked into a skirt
    if (bottom) {
      const d2 = bottom.data, I = this.lib.light ? d2.L : d2.I, hem = top && !top.through && !tucked && !tucks && !this.across && this.#hem(top.data), keep = [], P = d2.pos, V = d2.V;
      const over = (v) => { const p = V[v] * 3, a = (Math.atan2(P[p], P[p + 2]) / 6.2831853 + .5) * 48; return P[p + 1] > hem[Math.floor(a) % 48] * (1 - a % 1) + hem[(Math.floor(a) + 1) % 48] * (a % 1) + .045; };   // (well above it: a top rides up when they bend)
      // and what is left of them up there is drawn in a little
      const tuck2 = bottom.mesh.geometry.attributes.inner; if (tuck2 && this.#overTrousers()) { tuck2.array.fill(0); tuck2.needsUpdate = true; } else if (tuck2) { const hang = top && !tucks && !bottom.lap && this.#hem(top.data); for (let v = 0; v < V.length; v++) { const p = V[v] * 3, a = (Math.atan2(P[p], P[p + 2]) / 6.2831853 + .5) * 48, h = hang ? hang[Math.floor(a) % 48] * (1 - a % 1) + hang[(Math.floor(a) + 1) % 48] * (a % 1) : 9; tuck2.array[v] = 255 * Math.min(1, Math.max(0, (P[p + 1] - h + .055) / .045)); } tuck2.needsUpdate = true; }
      for (let i = 0; i < I.length; i += 3) if (!hem || !over(I[i]) || !over(I[i + 1]) || !over(I[i + 2])) keep.push(I[i], I[i + 1], I[i + 2]);
      bottom.mesh.geometry.setIndex(attr(Uint16Array.from(keep), 1));
    }
    const shut = this.#shut(), nape = this.figure.data.joints[this.figure.meta.bones.indexOf("upperarm01.L") * 6 + 1];
    for (const w of [top, bottom, this.worn.onepiece, this.worn.shoes]) if (w) {   // under a jacket, or tucked in: drawn in, and left out where it is well under
      const V = w.data.V, on = w.mesh.geometry.attributes.inner; let I = w === bottom ? w.mesh.geometry.index.array : this.lib.light && w !== this.worn.shoes ? w.data.L : w.data.I; if (w !== bottom) on.array.fill(0);
      { const hid = I === w.data.I ? w.data.hid : I === w.data.L ? w.data.hidL : null; if (hid) I = I.filter((_, i) => { const t = Math.floor(i / 3); return !(hid[t >> 3] & (1 << (t & 7))); }); }   // (the cloth right under a pocket)
      for (const [a, by] of this.#pairs()) if (a === w && w.beneath?.[by.key]) { const { inner, gone: g0 } = hidden(w.beneath[by.key], V, I, by === this.worn.shoes ? 9 : by === top ? this.across ? 9 : .045 : by.data.meta.sleeveless && w === top ? .05 : (w === bottom || w === this.worn.onepiece) && by.data.meta.long ? .16 : by.data.meta.lined && by === this.worn.over ? (v) => ((w.data.pos[v * 3 + 2] > .02 || w.data.pos[v * 3 + 1] > nape) && Math.abs(w.data.pos[v * 3]) < .17 ? 9 : w.data.pos[v * 3 + 2] > .06 || w.data.pos[v * 3 + 1] < by.data.meta.low + .10 ? .055 : .03) : .03);   /* (a lined jacket stands open: in front, beside the neck, `nape`, and in under its hem, one can look in further) */ if (this.lapped && by === this.worn.over && by.long && w !== top) { const P = w.data.pos, open = by.data.meta.split ? hip : hip - .06, below = (v) => P[V[v] * 3 + 1] < open; const { deep } = w.beneath[by.key], shuts = by.data.meta.laps !== undefined, fold = (v) => P[V[v] * 3 + 1] > hip - .23 && P[V[v] * 3 + 1] < hip + .2 && P[V[v] * 3 + 2] > .04 && (deep[V[v]] > .004 || P[V[v] * 3 + 1] > by.data.meta.slit - .12); for (let v = 0; v < V.length; v++) if (below(v)) inner[v] = 0; for (let t = 0; t < I.length; t += 3) if (shuts && fold(I[t]) && fold(I[t + 1]) && fold(I[t + 2])) g0[t / 3] = 1; else if (below(I[t]) || below(I[t + 1]) || below(I[t + 2])) g0[t / 3] = 0; else if (!by.data.meta.split) { if ([0, 1, 2].every((c) => P[V[I[t + c]] * 3 + 1] < hip + .2 && P[V[I[t + c]] * 3 + 2] > .06 && deep[V[I[t + c]]] > .004)) g0[t / 3] = 1; } }   /* (a long coat falls open on a lap: what is worn under it is whole there, but in the fold of the hip under one that laps over, which it came up through) */ for (let v = 0; v < V.length; v++) on.array[v] = Math.max(on.array[v], 255 * inner[v]); const loose = w === top && by === bottom && !this.small.belt && w.data.meta.falls, gone = w === top && by === bottom && (this.small.belt || loose) ? tuckedAway(w.data.pos, V, I, by.data.pos, loose ? (this.lapped || this.across ? .075 : .034) : .045) : g0; if (by === this.worn.shoes || (w === top && by === bottom && !this.small.belt && !loose)) { let high = -9; const Q = by.data.pos, P = w.data.pos; for (let i = 1; i < Q.length; i += 3) high = Math.max(high, Q[i]); high -= w === top ? .055 : .035; for (let t = 0; t < I.length; t += 3) if (P[V[I[t]] * 3 + 1] < high && P[V[I[t + 1]] * 3 + 1] < high && P[V[I[t + 2]] * 3 + 1] < high) gone[t / 3] = 1; }   /* (in a long boot there is no trouser leg to see, nor a shirt's tail in trousers) */ if (w === top && by === bottom && w.side?.arm) for (let t = 0; t < I.length; t += 3) if (w.side.arm[V[I[t]]] || Math.abs(w.data.pos[V[I[t]] * 3]) > .33) gone[t / 3] = 0;   /* (but for its sleeves, which were made hanging lower than a high waistband) */ if (pit && by === this.worn.over && !by.data.meta.sleeveless) { const P = w.data.pos, c = [0, 0, 0], hood = w.data.hood && w.data.free; for (let t = 0; t < I.length; t += 3) { if (hood && hood[V[I[t]] >> 3] & (1 << (V[I[t]] & 7))) continue; for (let e = 0; e < 3; e++) c[e] = (P[V[I[t]] * 3 + e] + P[V[I[t + 1]] * 3 + e] + P[V[I[t + 2]] * 3 + e]) / 3; if (pit(Math.abs(c[0]), c[1], c[2])) gone[t / 3] = 1; } }   /* (nor in the armpit of a coat what is worn under it, but for a hood, whose corners hang down to there on the outside) */ if (rolled && w !== bottom && by === this.worn.over) { const P = w.data.pos; for (let t = 0; t < I.length; t += 3) if ([0, 1, 2].every((c) => { const v = V[I[t + c]]; return w.side.arm[v] && rolled(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); })) gone[t / 3] = 1; }   /* (nor a long sleeve below the turned-up cuff of a jacket: it is pushed up in there) */ if (gone.some(Boolean)) I = I.filter((_, i) => !gone[(i / 3) | 0]); }
      { const o = this.worn.over, { free, pos: P } = w.data; if (w === top && free && !w.data.hood && o?.data.meta.lined && !o.through && !o.data.meta.sleeveless && !o.data.meta.hood) { const { tie } = w.side ?? {}, back = (v) => free[V[v] >> 3] & (1 << (V[v] & 7)) && !tie?.[V[v]] && P[V[v] * 3 + 2] < -.03; I = I.filter((_, i) => { i -= i % 3; return !(back(I[i]) && back(I[i + 1]) && back(I[i + 2])); }); } }   // (behind the neck a shirt's collar is lower than the collar of the jacket over it, and goes down out of sight on its way there, `#underCollar`: it came out between that and the skin in scraps)
      if (rolled && (w === top || w === this.worn.onepiece) && w.side?.arm) { const arm = w.side.arm; I = I.filter((_, i) => { i -= i % 3; return !(arm[V[I[i]]] && arm[V[I[i + 1]]] && arm[V[I[i + 2]]]); }); }   // (in sleeves that are turned up her arms are bare: a thick sleeve in there came out through them in splinters)
      if (shut && w !== bottom && w !== this.worn.shoes) { const P = w.data.pos, arm = w.side?.arm, { joints: J, meta: M } = this.figure.data, from = J[M.bones.indexOf("spine05") * 6 + 1] + .04, in_ = (v) => { const y = P[V[v] * 3 + 1]; return y > from && y < shut - .012 && !arm?.[V[v]]; }; I = I.filter((_, i) => { i -= i % 3; return !(in_(I[i]) && in_(I[i + 1]) && in_(I[i + 2])); }); }   // (nothing of a shirt is seen in a coat that is shut to the chin, and its collar lay out on the shoulders of it)
      if (w === this.worn.shoes && bottom && !bottom.through && !bottom.lap && !this.#overLegs()) { const P = w.data.pos, hem = low(bottom.data.pos) + .04, up = (v) => P[V[v] * 3 + 1] > hem; if (hem < .45) I = I.filter((_, i) => { i -= i % 3; return !(up(I[i]) && up(I[i + 1]) && up(I[i + 2])); }); }   // (nor what goes far up inside trouser legs: stockings, the leg of a boot)
      if (w === this.worn.shoes) { const u = w.mat.userData.u, into = !legs && bottom && !bottom.through && !bottom.lap && !this.#overLegs() ? low(bottom.data.pos) : 9; u.straps.value = legs ? most + (this.lapped ? -.02 : .05) : into + .03; u.thin.value = legs ? this.strides && flares(legs) ? -.14 : -.04 : -.02; }   // (from the hem up they are drawn that much further off, as the skin is; and the top of a boot in a narrow trouser leg, which it looked torn through)
      if (w === this.worn.shoes && legs) {
        const P = w.data.pos, end = (v) => { if (!tight) return ends; const p = V[v] * 3, a = Math.floor((Math.atan2(P[p], P[p + 2]) / 6.2831853 + .5) * 48 + .5); return Math.min(tight[(a + 47) % 48], tight[a % 48], tight[(a + 1) % 48]) + .015; }, up = (v) => P[V[v] * 3 + 1] - end(v);
        for (let v = 0; v < V.length; v++) on.array[v] = Math.max(on.array[v], 255 * Math.min(1, Math.max(0, (P[V[v] * 3 + 1] - most) / .03)));
        I = I.filter((_, i) => { i -= i % 3; const a = up(I[i]), b = up(I[i + 1]), c = up(I[i + 2]); return !(Math.min(a, b, c) > 0 || (tight && Math.max(a, b, c) > .02)); });
      }
      on.needsUpdate = true; if (w !== bottom || I !== w.mesh.geometry.index.array) w.mesh.geometry.setIndex(attr(Uint16Array.from(I), 1));
    }
    // under somebody who sits, the back of a dressing gown or a long coat is not drawn between the thighs where they wear something else under it: it would come up through a skirt there, and through the seat, and its hem would hang in tatters
    const gown = this.worn.over, skirt = this.worn.onepiece ?? bottom;
    if (bottom?.mat.userData.u.deep && !bottom.data.meta.lined) bottom.mat.userData.u.deep.value = gown?.long ? .012 : .0035;   // (a hand on a long coat presses the trousers under it well in, or they came up through it)
    if (gown?.lap && gown.long) {
      const edge = gown.data.meta.laps !== undefined && gown.mesh.geometry.attributes.inner; if (edge) { if (this.lapped) edge.array.set(slitUnder(gown.data.pos, gown.data.V, this.figure.data.joints[this.figure.data.meta.bones.indexOf("upperleg01.L") * 6 + 2], gown.data.meta)); else edge.array.fill(0); edge.needsUpdate = true; }   // (sitting, the side that goes in under the other is drawn behind it)
      const I = this.lib.light ? gown.data.L : gown.data.I, P = gown.data.pos, V = gown.data.V, mid = this.figure.data.joints[this.figure.data.meta.bones.indexOf("upperleg01.L") * 6 + 2], in_ = (v) => Math.abs(P[V[v] * 3]) < (gown.data.meta.split && P[V[v] * 3 + 1] < hip - .10 ? .19 : gown.data.meta.split ? .14 : .175) && P[V[v] * 3 + 1] < hip + (skirt.long ? .05 : .12) && P[V[v] * 3 + 2] < mid + .03, keep = (this.lapped || this.across) && this.bent && skirt && !skirt.through ? I.filter((_, i) => { i -= i % 3; return !(in_(I[i]) && in_(I[i + 1]) && in_(I[i + 2])); }) : I;
      if (keep.length !== gown.mesh.geometry.index.count) gown.mesh.geometry.setIndex(attr(Uint16Array.from(keep), 1));
    }
    const under = this.worn.under;
    if (under) { // whatever clothes do not cover, the underwear does: it is only left out where cloth lies over it (in the legs of short trousers it is there: one sees it when they sit; not on the seat, where they lie close)
      const D = under.data, full = D.I, over = whole.map((w) => ({ c: this.#under(under, w), low: short(w) ? hip - .11 : -9 })).filter((o) => o.c), keep = [], inLeg = (p, low) => D.pos[p + 1] < low - (D.pos[p + 2] < d.joints[d.meta.bones.indexOf("upperleg01.L") * 6 + 2] && Math.abs(D.pos[p]) > .03 ? .05 : 0), in_ = (t) => { if (!pit) return false; let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { const v = D.V[full[t * 3 + k]] * 3; x += Math.abs(D.pos[v]) / 3; y += D.pos[v + 1] / 3; z += D.pos[v + 2] / 3; } return pit(x, y, z); }, shows = new Uint8Array(D.V.length);
      for (let i = 0, t = 0; i < full.length; i += 3, t++) if (!(D.pos[D.V[full[i]] * 3 + 1] > cut) && !over.some(({ c, low }) => c[t >> 3] & (1 << (t & 7)) && !inLeg(D.V[full[i]] * 3, low)) && !in_(t)) { shows[full[i]] = shows[full[i + 1]] = shows[full[i + 2]] = 1; if (!this.lib.light) keep.push(full[i], full[i + 1], full[i + 2]); }
      if (this.lib.light) for (let i = 0; i < D.L.length; i += 3) if (shows[D.L[i]] + shows[D.L[i + 1]] + shows[D.L[i + 2]] > 1) keep.push(D.L[i], D.L[i + 1], D.L[i + 2]);   // (one corner alone is a chink between two of the cloth's own triangles: these are so much bigger that they came through it)
      const sunk = under.mesh.geometry.attributes.inner; if (sunk) { sunk.array.fill(255); for (let v = 0; v < shows.length; v++) if (shows[v]) sunk.array[v] = 0; sunk.needsUpdate = true; }   // (and their corners under cloth are drawn in, as the skin's are)
      under.mesh.geometry.setIndex(attr(Uint16Array.from(keep), 1)); under.mesh.visible = keep.length > 0;
    }
    this.#cut();
  }
  /** Parts of the body taken off (parts/pieces.js): null, or { bones: a Set of the bones gone, body, head: which points of each mesh are gone }. */
  takeOff(off = null) { const had = Boolean(this.off?.bones.has("head")), gone = Boolean(off?.bones.has("head")); this.off = off; if (this.whole && had !== gone) this.setShape(this.shape); this.#cover(); }   // (our neck, which ends inside a whole head, is there again without it)
  #cut() {
    const { off } = this, cut = (mesh, gone, whole) => { const from = whole ?? mesh.geometry.index.array, keep = []; for (let i = 0; i < from.length; i += 3) if (!gone || !(gone(from[i]) || gone(from[i + 1]) || gone(from[i + 2]))) keep.push(from[i], from[i + 1], from[i + 2]); mesh.geometry.setIndex(attr(from.constructor.from(keep), 1)); };
    if (off || this.wasOff) { this.wholeHead ??= this.head.geometry.index.array; cut(this.head, off?.head && ((v) => off.head[v]), this.wholeHead); if (off?.body) cut(this.body, (v) => off.body[v]); }
    const headless = Boolean(off?.bones.has("head")), ours = !headless && !this.whole; if (this.whole) this.whole.mesh.visible = !headless; this.lashes.visible = ours; if (this.beard?.mesh) this.beard.mesh.visible = this.long > 0 && ours; if (this.whole?.beard) this.whole.beard.mesh.visible = this.long > 0 && !headless && !this.#hasOwn(); this.eyeL.visible = ours && !off?.eyes?.has("L"); this.eyeR.visible = ours && !off?.eyes?.has("R"); this.headless = headless; if (headless) this.throat.visible = false; for (const m of this.extras ?? []) m.visible = !headless;
    for (const [slot, w] of Object.entries(this.worn)) {
      if (w.hair) { w.mesh.visible = !headless && (this.lay?.h !== w || Boolean(w.laid)); if (headless) this.#dropOld(); continue; } if (!off && !this.wasOff) continue;
      const own = /bottom|under|top|onepiece|shoes/.test(slot), I = w.mesh.geometry.attributes.skinIndex.array, W = w.mesh.geometry.attributes.skinWeight.array, bones = this.figure.data.meta.bones, k = W.BYTES_PER_ELEMENT === 1 ? 255 : 1;
      if (!own) w.whole ??= w.mesh.geometry.index.array; if (off) w.cutFrom = own ? w.mesh.geometry.index.array : w.whole; cut(w.mesh, off && slot !== "under" ? (v) => { let sum = 0; for (let c = 0; c < 4; c += 1) if (off.bones.has(bones[I[v * 4 + c]])) sum += W[v * 4 + c]; return sum / k > .5; } : null, own ? null : w.whole);
    }
    if (off || this.wasOff) for (const { parts } of Object.values(this.small)) for (const p of parts) { const g = p.mesh.geometry.attributes, I = g.skinIndex.array, W = g.skinWeight.array, names = this.figure.data.meta.bones; p.whole ??= p.mesh.geometry.index.array; cut(p.mesh, off && ((v) => { let s = 0; for (let c = 0; c < 4; c++) if (off.bones.has(names[I[v * 4 + c]])) s += W[v * 4 + c]; return s > 127; }), p.whole); }
    this.wasOff = Boolean(off);
  }
  /** The skin's own material, so that added parts can match it; and a bone to hang them on. */
  get skinMaterial() { return this.skin; }
  get skinHex() { return "#" + this.skin.userData.u.tone.value.getHexString(); }
  get hairHex() { const own = this.whole && WHOLE_HEADS.find((h) => h.key === this.whole.key); if (own?.hair && !own.bald) return own.hair; return "#" + this.skin.userData.u.hairTone.value.getHexString(); }
  anchor(bone) { return this.bones[bone]; }
  setFace(face) {
    const f = this.face; Object.assign(f, face); const all = whole(f, this.shown ??= {}), get = (k) => all[k] || 0;
    const lid = this.who === "her" ? .15 : .05; // at ease the upper lid lies over the top of the iris
    FACE_KEYS.forEach((k, i) => { let v = get(k); if (k.startsWith("blink")) v = lid * (1 - get("stare")) + (1 - lid) * v; if (!k.startsWith("blink") && !OF_LIDS.includes(k)) v *= this.figure.grown; this.head.morphTargetInfluences[i] = v; this.lashes.morphTargetInfluences[i] = v; });   // (the movements were made for the head as it came: they go as much further as it has grown, but for the lids', which are each face's own)
    if (this.beard?.mesh) faceBeard(this.beard.mesh, (k) => get(k) * this.figure.grown);
    if (this.whole) { const u = this.whole.mesh.material.userData.u; u.blink.value.set(get("blinkL"), get("blinkR")); u.look.value.set(...lookOf(f.lookX, f.lookY, f.lookIn)); u.smile.value = Math.max(get("smile"), .6 * get("smirk")); u.brow.value.set(get("browUp"), get("frown"), get("browIn"), get("browL")); u.downs.value = get("down") * (1 - u.smile.value); if (this.whole.opens) { u.jaw.value.set(...jawFor(get)); u.squint.value = Math.max(0, u.smile.value * 2 - 1) * Math.min(1, get("open") * 4); } }
    this.throat.visible = !this.headless && this.head.visible && get("teeth") > .02;
    const x = (f.lookX || 0) * .5, y = -(f.lookY || 0) * .38; this.eyeL.rotation.set(y, x + .02, 0); this.eyeR.rotation.set(y, x - .02, 0); this.eyeMat.userData.u.look.value.set(Math.sin(x), -Math.sin(y));
  }
  /** How far each arm is lifted from how it hung when the clothes were made: the shade in the armpit goes with it (clothMaterial). */
  #lifted() {
    const J = this.figure.joints, up = this.bones.spine01.matrixWorld.elements; ["L", "R"].forEach((q, i) => {
      const a = this.bones["upperarm01." + q].matrixWorld.elements, b = this.bones["lowerarm01." + q].matrixWorld.elements, m = this.figure.meta.bones.indexOf("upperarm01." + q) * 6, n = this.figure.meta.bones.indexOf("lowerarm01." + q) * 6, down = (x, y, z, u, v, w) => Math.acos(Math.max(-1, Math.min(1, -(x * u + y * v + z * w) / (Math.hypot(x, y, z) * Math.hypot(u, v, w) || 1))));
      const t = Math.min(1, Math.max(0, (down(b[12] - a[12], b[13] - a[13], b[14] - a[14], up[4], up[5], up[6]) - down(J[n] - J[m], J[n + 1] - J[m + 1], J[n + 2] - J[m + 2], 0, 1, 0) - .1) / .8)); this.raised.value.setComponent(i, t * t * (3 - 2 * t)); if (!i) this.pit.value.set(J[m] - .015, J[m + 1] - .07, J[m + 2]);
    });
  }
  /** How much of the way a hem goes with the thighs in it while they stand and walk (`part` in its file). The hem of a shirt, a jumper or a short jacket hangs from the shoulders, and the leg in front drew it down to a point.
      What goes in to a skirt, or under a long coat, moves as that does. */
  #part(g) { const { over, bottom, top } = this.worn, { part, falls, lined, slot } = g.data.meta; if (part) return part; if (g === top && g.inSkirt) return bottom.data.meta.part ?? 1; const coat = over && !over.through && !over.data.meta.hood ? over : null; return g === top && coat?.long ? 1 : falls || (slot === "over" && !g.long && !lined) ? HEM : 1; }
  /** A skirt that hangs from the waist (`part`), or the hem of a top: how far it goes with the legs, by how far they sit. */
  #hangs(g) { const part = this.#part(g), own = g.led ?? g.sk, v = Math.min(1, Math.max(0, (Math.max(g.lap.value.x, g.lap.value.y) - .16) / .40)), sat = part === 1 ? 1 : Math.round(v * v * (3 - 2 * v) * 32) / 32; if (g.sat === sat && g.hung === own && g.parted === part) return; g.sat = sat; g.hung = own; g.parted = part; const names = this.figure.meta.bones, { I, W } = hanging(own, names.map((n) => /^(upper|lower)leg/.test(n)), names.indexOf("root"), part, sat, !g.data.meta.part && part === HEM), a = g.mesh.geometry.attributes; spread(I, g.data.V, 4, a.skinIndex.array); spread(W, g.data.V, 4, a.skinWeight.array); a.skinIndex.needsUpdate = a.skinWeight.needsUpdate = true; }
  /** How far each garment lies on their lap. (A skirt or a dressing gown falls onto the legs of whoever lies down, too; a coat or a jacket, of stiffer cloth, only where they are bent.) */
  #lap() { this.#lifted(); for (const g of [this.worn.top, this.worn.bottom, this.worn.onepiece, this.worn.over]) if (g?.lap) { ["L", "R"].forEach((q, i) => g.lap.value.setComponent(i, Math.min(1, Math.max(0, (g === this.worn.over && (g.data.meta.split || !g.long) ? sits(this.bones.root.matrixWorld.elements, this.bones["upperleg02." + q].matrixWorld.elements) : 1 - this.bones["upperleg02." + q].matrixWorld.elements[5]) * 1.28 - .08)) * (g.data.meta.falls ? this.#ahead(q) : 1))); if (g.data.meta.part || g.hung || this.#part(g) < 1) this.#hangs(g); { const on = g.data.meta.falls ? `${this.#lying(g)} ${this.worn.bottom?.key}` : null; if (on && g.on !== on && !g.lays && g.pos) g.lays = { pos: g.pos.slice(), nor: g.nor.slice(), J: this.figure.joints.slice() }; g.on = on; }   /* (other trousers under a loose top: it lies on those) */ if (g.lays && (!this.along || Math.max(g.lap.value.x, g.lap.value.y) > 0)) this.#lays(g); } }
  /** How far a thigh goes ahead of them and not out to the side (1 to 0): a hem is laid out over a lap that lies ahead, and over one leg that lies sideways on the seat it stood off in rags. */
  #ahead(q) { const t = this.bones["upperleg02." + q].matrixWorld.elements, h = this.bones.root.matrixWorld.elements, k = Math.min(1, Math.max(0, (Math.abs(t[4] * h[0] + t[5] * h[1] + t[6] * h[2]) / Math.hypot(t[4], t[5], t[6]) / Math.hypot(h[0], h[1], h[2]) - .45) / .35)); return 1 - k * k * (3 - 2 * k); }
  /** Hair swings a little behind the head and hangs towards the floor however the head is turned. */
  update(dt = 0) {
    // a skirt lies on the legs when they are raised, seated or lying, and does not stand out from them
    for (const q of ["L", "R"]) this.bones["upperleg02." + q].updateWorldMatrix(true, false);
    this.#lap();
    const skirt = this.worn.onepiece?.lap ?? this.worn.bottom?.lap ?? (this.worn.over?.long ? this.worn.over.lap : null), lapped = !!skirt && Math.max(skirt.value.x, skirt.value.y) > .22;
    const top = this.worn.top, over = this.worn.over, raised = (g) => Math.max(g.lap.value.x, g.lap.value.y) > .22, across = !!top && !!this.worn.bottom && (this.#lying() ? raised(top) : Boolean(over?.long && over.lap) && !this.worn.bottom.lap && raised(over));   // (a loose top's hem lies across the lap. And under a dressing gown or a long coat, which parts there, what is worn beneath is whole)
    const bent = Boolean(over?.long && over.lap) && Math.max(...["L", "R"].map((q) => sits(this.bones.root.matrixWorld.elements, this.bones["upperleg02." + q].matrixWorld.elements))) * 1.28 - .08 > .22;   // (the back of a long coat or a dressing gown is left out only under somebody who really sits: lying on the side with straight legs, one saw a hole there)
    if (lapped !== !!this.lapped || across !== !!this.across || bent !== !!this.bent) { this.lapped = lapped; this.across = across; this.bent = bent; this.#cover(); }
    const w = this.worn.hair; if (!w) return;
    const s = this.swing ??= { at: new Vector3(), v: new Vector3(), last: null, q: new Quaternion(), d: new Vector3(), p: new Vector3() }, h = this.bones.head; h.updateWorldMatrix(true, false);
    h.getWorldQuaternion(s.q); s.d.set(0, -1, 0).applyQuaternion(s.q); s.d.set(-s.d.x, -1 - s.d.y, -s.d.z).multiplyScalar(.16); s.p.setFromMatrixPosition(h.matrixWorld);
    if (!s.last || dt <= 0 || dt > .3 || s.last.distanceTo(s.p) > .25) { s.last = (s.last ?? new Vector3()).copy(s.p); s.at.copy(s.d); s.v.set(0, 0, 0); }
    else {
      const n = Math.max(1, Math.ceil(dt / .017)), t = dt / n;
      s.at.addScaledVector(s.last.sub(s.p), 1 / .30 * .3); s.last.copy(s.p);
      for (let i = 0; i < n; i++) { s.v.x += ((s.d.x - s.at.x) * 70 - s.v.x * 9) * t; s.v.y += ((s.d.y - s.at.y) * 70 - s.v.y * 9) * t; s.v.z += ((s.d.z - s.at.z) * 70 - s.v.z * 9) * t; s.at.addScaledVector(s.v, t); }
      if (s.at.length() > .11) s.at.setLength(.11);
    }
    const faces = ({ matrixWorld: { elements: e } }) => e[9] / Math.hypot(e[8], e[9], e[10]), part = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a))), lying = Math.min(part(faces(h), -.15, .10), part(faces(this.bones.spine03), .80, .88));   // (her body lies too: a head that leans back on a sofa isn't on a pillow. She may turn her head to whoever lies beside her. And it is one or the other: halfway there, hair would go through her shoulders)
    if (w.laid) this.#onPillow(w, lying * lying * (3 - 2 * lying));
    w.mat.userData.u.fall.value.copy(s.at).multiplyScalar(1 - lying); this.oldHair?.mat.userData.u.fall.value.copy(s.at);
  }
  dispose() { this.gone = true; this.hands?.mesh.geometry.dispose(); clearTimeout(this.laying); clearTimeout(this.facing); this.#stopLaying(); this.#dropOld(); for (const m of this.extras ?? []) { m.geometry.dispose(); m.material.dispose(); } for (const s of Object.keys(this.worn)) this.#off(s); for (const s of Object.keys(this.small)) this.#drop(s); for (const m of this.meshes) m.geometry.dispose(); if (this.whole) { this.head.geometry.dispose(); this.whole.mesh.material.dispose(); this.whole.beard?.mat.dispose(); } for (const m of [this.skin, this.bodySkin, this.lash, this.eyeMat, this.throat.material, this.hairShade, ...(this.beard?.mat ? [this.beard.mat] : []), ...Object.values(this.shadow).flatMap((s) => [s.depth, s.dist])]) m.dispose(); this.skeleton.dispose(); this.root.removeFromParent(); this.lib.made.delete(this); }
}

// How many are kept that nobody wears: some two outfits, and two heads.
const SPARE_CLOTHES = 16, SPARE_HEADS = 2;
class People {
  constructor(light, base) { this.light = light; this.at = base ? base.replace(/\/?$/, "/") + "people/" : OWN; this.packs = new Map(); this.here = new Set(); this.made = new Set(); this.awaited = new Set(); this.textures = []; this.shadow = shadowMaterials(); this.bytes = 0; this.heads = new Map(); this.parts = new Map(); this.mixer = createMixing(this.at, (b) => { this.bytes += b; }); this.open = opened(this.at, (b) => { this.bytes += b; }); }
  async load(onProgress) {
    let done = 0; const step = (p) => p.then((v) => { onProgress?.(++done / 2); return v; });
    [this.him, this.her] = await Promise.all(["him", "her"].map((who) => step(this.open("body", who, !this.light && this.hands !== false))));
    const eye = this.eye = new SphereGeometry(1, 28, 20); eye.rotateX(Math.PI / 2);
    const p = eye.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), r = Math.hypot(p.getX(i), p.getY(i)); if (z > 0 && r < .5) p.setZ(i, z + .055 * (1 - (r / .5) ** 2)); } eye.computeVertexNormals();
    const [brows, grain] = (await Promise.all(["brows", "grain"].map((n) => this.open("quads", `${n}.webp`)))).map((q, i) => this.#tex(picture(q.data, q.size, i === 1)));   // (every brow, hair by hair; mottle, blood, short hairs and freckles, which repeat)
    const skin = async (who) => { const [a, b, c, m, d] = await Promise.all(["face", "face2", "skin", "muscle", "face3"].map((n) => this.open("quads", `${who}.${n}.webp`))); return { a: this.#tex(picture(a.data, a.size)), b: this.#tex(picture(b.data, b.size)), c: this.#tex(picture(c.data, c.size)), m: this.#tex(picture(m.data, m.size)), d: this.#tex(picture(d.data, d.size)), e: brows, f: grain, him: who === "him", eye: this[who].meta.eyes.left.at }; };
    const [sm, sf] = await Promise.all([skin("him"), skin("her")]); this.skin = { him: sm, her: sf };
    const [w, h, trunks] = await Promise.all([this.open("quads", "weave.webp"), this.open("quads", "hair.webp"), this.garment("him", "trunks").catch(() => null)]); this.him.trunks = trunks;   // (they stand in for his skin there: clay.js)
    this.weave = this.#tex(picture(w.data, w.size)); this.strips = this.#tex(picture(h.data, h.size));
    return this;
  }
  #tex(t) { this.textures.push(t); return t; }
  garment(who, key) {
    const n = `${who}.${key}`, old = again(this.packs, n); if (old) return old;
    this.packs.set(n, (async () => {
      let data = await openPack(`${this.at}${n}.bin`, (b) => { this.bytes += b; }); if (data.meta.kind === "hair" && !this.light) data = rounded(data);
      let map = this.plain ??= this.#tex(flat(128, 128, 255, 128));
      if (data.meta.fine) await (this.fineStrands ??= this.open("quads", "hair-fine.webp").then((q) => { this.fine = this.#tex(picture(q.data, q.size)); }));   // (hair of many thin layers has a picture of single hairs of its own: fetched with the first such style)
      if (data.meta.map) { const q = await this.open("quads", data.meta.map); map = this.#tex(picture(q.data, q.size)); }
      let own = null; if (data.meta.colours) { const res = await fetch(this.at + data.meta.colours); if (!res.ok) throw new Error(`${data.meta.colours}: ${res.status}`); const blob = await res.blob(); this.bytes += blob.size; own = this.#tex(await pictured(blob, true)); }   // (made from a finished model: it has a picture of its own colours)
      this.here.add(n); if (this.packs.has(n)) this.#sparePacks(); return { data, map, own };
    })().catch((e) => { this.packs.delete(n); throw e; })); return this.packs.get(n);
  }
  // The clothes nobody wears by now: the last SPARE_CLOTHES stay, for whoever goes back and forth between two of them, or presses Undo. The others are fetched again if they are wanted.
  #sparePacks() {
    const used = (n) => !this.here.has(n) || n === "him.trunks" || this.awaited.has(n) || [...this.made].some((p) => p.wanted?.has(n) || Object.values(p.worn).some((w) => `${p.who}.${w.key}` === n));
    spare(this.packs, SPARE_CLOTHES, used, (pack, n) => { this.here.delete(n); pack.then(({ map, own }) => { if (map !== this.plain) this.#letGo(map); if (own) this.#letGo(own); }, () => {}); });
  }
  #letGo(t) { const i = this.textures.indexOf(t); if (i >= 0) this.textures.splice(i, 1); t.dispose(); }
  /** An extra that was cut off a finished model (parts/real.js): only fetched when somebody wears it, and kept. `partNow`: if it is here. */
  part(key) { const old = this.parts.get(key); if (old) return old.coming; const one = {}; this.parts.set(key, one); return one.coming = openPart(this.at, key, (b) => { this.bytes += b; }).then((g) => { if (this.over) { g.map.dispose(); g.slopes.dispose(); } else this.textures.push(g.map, g.slopes); return one.got = g; }).catch((e) => { this.parts.delete(key); throw e; }); }
  partNow(key) { return this.parts.get(key)?.got; }
  /** One name for a head as somebody has it. */
  headName(key, mix) { const m = wornMix(key, mix); return m ? mixName(key, m) : key; }
  /** One of his own heads: only fetched when somebody wears it. `mix`: whose eyes, nose, mouth and jaw it has, where they are another's (mixed.js); if that can't be had, the head as it was made. */
  head(key, mix = null) { const m = wornMix(key, mix); return m ? this.#mixed(key, m).catch((e) => { console.warn("people: mixed", key, e.message); return mixOf(key, mix) ? this.head(key) : this.#head(key); }) : this.#head(key); }
  hasHead(key, mix) { const m = wornMix(key, mix); return Boolean(this.heads.get(m ? mixName(key, m) : key)?.got); }
  /** Heads, as they were made or put together: kept as long as somebody wears them, and the last few besides (each is two large pictures). */
  #kept(id, open) {
    const old = again(this.heads, id); if (old) return old.head; const one = {}, free = (h) => { h.map.dispose(); h.slopes.dispose(); };
    one.head = open().then((h) => { if (this.over) free(h); return one.got = h; }).catch((e) => { if (this.heads.get(id) === one) this.heads.delete(id); throw e; }); this.heads.set(id, one);
    spare(this.heads, SPARE_HEADS, (name, o) => !o.got || this.awaited.has(name) || [...this.made].some((p) => p.headed === name || p.whole?.got === o.got), (o) => free(o.got)); return one.head;
  }
  #mixed(key, mix) { return this.#kept(mixName(key, mix), () => this.mixer.open(WHOLE_HEADS.find((h) => h.key === key).who, key, mix).then(async (h) => ({ ...await headFrom(h), ...(h.data.meta.scaly && { scales: await this.scales() }) }))); }
  /** The picture of the scales, one for everybody who has any: only fetched then, and kept. */
  scales() { return this.scaly ??= fetch(`${this.at}scales.webp`).then((res) => { if (!res.ok) throw new Error(`scales: ${res.status}`); return res.blob(); }).then((b) => { this.bytes += b.size; return pictured(b); }).then((t) => { t.wrapS = t.wrapT = RepeatWrapping; if (this.over) t.dispose(); else this.textures.push(t); return t; }).catch((e) => { this.scaly = null; throw e; }); }
  /** `head`, once what these sliders do to it is worked out beside the page: where they are new to it, and there is a page to keep free. */
  async shaped(who, head, shape) {
    const H = (openMouth(head), head.data), ends = this.open.beside() ? toLay(this[who], H, shape) : []; if (!ends.length) return head; const { over } = H, { pos, nor, uv, I, dark, lips, skinned, meta } = H;
    try { const got = await this.open("laid", who, { pos, nor, uv, I, dark, lips, skinned, meta }, Boolean(head.mixed), ends, over && { ...over, fields: null }); H.over ??= { ...got, fields: new Map() }; for (const [e, go] of got.fields) if (!H.over.fields.has(e)) H.over.fields.set(e, go); } catch (e) { console.warn("people: sliders of a head", e.message); } return head;   // (then it is done as it is needed)
  }
  #head(key) { return this.#kept(key, () => openHead(this.at, key, (b) => { this.bytes += b; }, this.open)); }
  /** Opens what somebody will need who is to look like that (`look`: as `create` has it), before there is anybody: nearly all of that is done beside the page. It is kept until they are there. */
  async ahead(who, { look }) {
    const d = DEFAULT_LOOK[who], own = soundHead(who, look?.head), on = look?.heads?.[own], keys = Object.values(wantsOf({ hair: look?.hair === "long" ? "wavy" : look?.hair ?? d.hair, wear: { ...d.wear, ...look?.wear } })).filter((key) => key && key !== "none");
    if (own) this.awaited.add(this.headName(own, on?.mix)); for (const key of keys) this.awaited.add(`${who}.${key}`);
    await Promise.all([own && this.head(own, on?.mix).then((h) => this.shaped(who, h, on?.shape)), ...keys.map((key) => this.garment(who, key))].map((one) => Promise.resolve(one).catch(() => null)));
  }
  create(who, as) { const p = new Person(this, who, this[who], as); this.made.add(p); return p; }
  dispose() { for (const p of [...this.made]) p.dispose(); for (const t of this.textures) t.dispose(); this.over = true; for (const o of this.heads.values()) { o.got?.map.dispose(); o.got?.slopes.dispose(); } this.heads.clear(); this.eye.dispose(); this.shadow.depth.dispose(); this.shadow.dist.dispose(); this.packs.clear(); }
}

/** loadPeople(onProgress?, { light, base }) or loadPeople({ light, base, onProgress }). base: the folder the assets are served from. */
export const loadPeople = (a, b) => {
  readyBeside();   // (the worker that lays hair: there before it is asked for)
  const o = typeof a === "function" ? { onProgress: a, ...b } : { ...a, ...b };
  return new People(!!o.light, o.base).load(o.onProgress);
};
void WARDROBE;
