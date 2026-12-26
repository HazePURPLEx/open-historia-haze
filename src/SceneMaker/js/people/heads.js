// His own heads, made in Meshy, on our bodies (look.head). tools/scene-maker-heads/head.py makes the files.
// The whole head is one piece, hair and all: it blinks and smiles, its mouth stays shut and its eyes look ahead.
import { BufferGeometry, BufferAttribute, MeshStandardMaterial, SRGBColorSpace, Texture, Vector2, Vector3, LinearFilter, LinearMipmapLinearFilter } from "three";
import { openPack } from "./data.js";

/** Every head there is. (`who`: whose body it goes on. A head without a key is our own face.) */
export const WHOLE_HEADS = [{ key: "sophie", name: "Sophie", who: "her", picture: "sophie.head.webp" }];
/** The key of a head that this body can wear, or "". */
export const soundHead = (who, key) => (typeof key === "string" && WHOLE_HEADS.some((h) => h.key === key && h.who === who) ? key : "");

const hold = (v) => Math.min(1, Math.max(0, v)), soft = (a, b, x) => { const k = hold((x - a) / (b - a)); return k * k * (3 - 2 * k); };
// Files measure in half the distance between the eyes (u). UNIT: how much that is on somebody 168 cm tall (a woman) or 180 (a man); EYES: how far above the neck's last joint the eyes are.
const TALL = { her: 1.68, him: 1.8 }, UNIT = { her: .02864, him: .0312 }, EYES = .0204, CUT = .012, BAND = .040, FADE = .010;

/** The file and its two pictures. */
export const openHead = async (at, key, onBytes) => {
  const picture = async (name, colour) => { const res = await fetch(`${at}${key}.${name}.webp`); if (!res.ok) throw new Error(`${key}.${name}: ${res.status}`); const blob = await res.blob(); onBytes?.(blob.size); const t = new Texture(await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" })); t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; if (colour) t.colorSpace = SRGBColorSpace; t.needsUpdate = true; return t; };
  const [data, map, slopes] = await Promise.all([openPack(`${at}${key}.head.bin`, onBytes), picture("head-c", true), picture("head-n")]); return { data, map, slopes };
};

/** Where our neck's skin is, seen from its middle: `at(angle, y)`, how far out. From the triangles round the neck, cut level at some heights. */
const neckOf = (pos, tri, low, high, x0, z0) => {
  const ROWS = 14, ROUND = 72, out = new Float32Array(ROWS * ROUND), step = (high - low) / (ROWS - 1), near = []; for (let t = 0; t < tri.length; t += 3) { let lo = 9, hi = -9, wide = 0; for (let c = 0; c < 3; c++) { const p = tri[t + c] * 3; lo = Math.min(lo, pos[p + 1]); hi = Math.max(hi, pos[p + 1]); wide = Math.max(wide, Math.hypot(pos[p] - x0, pos[p + 2] - z0)); } if (hi > low - .001 && lo < high + .001 && wide < .11) near.push(t); }
  for (let r = 0; r < ROWS; r++) {
    const y = low + r * step; for (const t of near) {
      const cut = []; for (let c = 0; c < 3; c++) { const a = tri[t + c] * 3, b = tri[t + (c + 1) % 3] * 3, p = pos[a + 1] - y, q = pos[b + 1] - y; if (p < 0 === q < 0) continue; const k = p / (p - q); cut.push([pos[a] + (pos[b] - pos[a]) * k - x0, pos[a + 2] + (pos[b + 2] - pos[a + 2]) * k - z0]); } if (cut.length < 2) continue;
      const [[ax, az], [bx, bz]] = cut; let from = Math.atan2(ax, az), to = Math.atan2(bx, bz); if (to - from > Math.PI) to -= 2 * Math.PI; if (from - to > Math.PI) from -= 2 * Math.PI; const lo = Math.min(from, to), hi = Math.max(from, to);
      for (let i = Math.ceil(lo / (2 * Math.PI) * ROUND); i <= hi / (2 * Math.PI) * ROUND; i++) { const a = i / ROUND * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a), dx = bx - ax, dz = bz - az, den = s * dz - c * dx; if (Math.abs(den) < 1e-9) continue; const far = (ax * dz - az * dx) / den, o = r * ROUND + ((i % ROUND) + ROUND) % ROUND; if (far > out[o]) out[o] = far; }
    }
    for (let i = 0; i < ROUND; i++) if (!out[r * ROUND + i]) out[r * ROUND + i] = out[r * ROUND + (i + ROUND - 1) % ROUND] || (r ? out[(r - 1) * ROUND + i] : 0);
  }
  return (a, y) => { const v = Math.min(ROWS - 1.001, Math.max(0, (y - low) / step)), r = v | 0, f = v - r, q = (a / (2 * Math.PI) * ROUND + ROUND * 2) % ROUND, i = q | 0, g = q - i, j = (i + 1) % ROUND, one = (k) => out[k * ROUND + i] * (1 - g) + out[k * ROUND + j] * g; return one(r) * (1 - f) + one(r + 1) * f; };
};

/** The head on this body as it is now: { pos, si, sw (every corner, on the body's own bones), lies (the places of the face, in the head's own space), sunk(y, x) } and what was cut where.
    Nothing of the face changes: only the neck, below the jaw, is led onto the skin of ours. `hung`: the bones of the last time, where only the shape has changed a little. */
export const fitHead = (figure, head, hung = null) => {
  const { data: H } = head, { meta } = H, f = figure, B = f.data.meta.bones, J = (n) => { const o = B.indexOf(n) * 6; return [f.joints[o], f.joints[o + 1], f.joints[o + 2]]; }, k = 1 + .35 * (f.height - TALL[meta.who]), unit = UNIT[meta.who] * k, own = ["neck01", "neck02", "neck03", "head"], [n1, n2, n3, hd] = own.map(J), tall = (hd[1] - n1[1]) / .108;
  const cut = n1[1] + CUT * tall, band = BAND * tall, fade = FADE * tall, eye = hd[1] + EYES * k, D = f.data, near = []; for (const v of D.bodyV) { const p = v * 3; if (f.pos[p + 1] > cut - .03 && f.pos[p + 1] < cut + band + .02 && Math.abs(f.pos[p]) < .08) near.push(v); }
  let front = -9, back = 9; for (const v of near) if (Math.abs(f.pos[v * 3 + 1] - cut) < .012) { front = Math.max(front, f.pos[v * 3 + 2]); back = Math.min(back, f.pos[v * 3 + 2]); } const z0 = (front + back) / 2;
  const skin = D.neckTri ??= (() => { const T = [], Y = D.joints[B.indexOf("neck01") * 6 + 1]; for (let t = 0; t < D.bodyI.length; t += 3) { const p = D.bodyV[D.bodyI[t]] * 3; if (D.pos[p + 1] > Y - .06 && D.pos[p + 1] < Y + .13 && Math.abs(D.pos[p]) < .11) T.push(D.bodyV[D.bodyI[t]], D.bodyV[D.bodyI[t + 1]], D.bodyV[D.bodyI[t + 2]]); } return T; })(), neck = neckOf(f.pos, skin, cut - .005, cut + band * .6, 0, z0);
  const n = H.pos.length / 3, pos = new Float32Array(n * 3), si = hung?.si ?? new Uint8Array(n * 4), sw = hung?.sw ?? new Uint8Array(n * 4), jaw = (y, z) => soft(-.022, .004, (y - eye) / k + .0384 + Math.max(0, .007 + .75 * z / k));   // (the jaw and all above it: a slope from under the chin up to the ear)
  for (let i = 0; i < n; i++) {
    const o = i * 3; let x = H.pos[o] * unit, y = H.pos[o + 1] * unit + eye, z = H.pos[o + 2] * unit; const face = jaw(y, z + .012), w0 = 1 - soft(cut + fade, cut + band, y), r = Math.hypot(x, z);
    if (w0 > 0 && y > cut - .03 && r < .09 * k) { const w = w0 * (1 - face), to = w > 0 ? neck(Math.atan2(x, z), y) : 0; if (to) { const q = 1 + w * ((to + .0007) / r - 1); x *= q; z *= q; } }
    pos[o] = x; pos[o + 1] = y; pos[o + 2] = z + z0; if (hung) continue;
    // it bends with the neck: by height, all that is face with the head alone, and near the cut as the skin of the body there does
    let t = y < n2[1] ? 1 + (y - n2[1]) / (n2[1] - n1[1]) : y < n3[1] ? 1 + (y - n2[1]) / (n3[1] - n2[1]) : 2 + (y - n3[1]) / .030; t += (3 - Math.min(3, t)) * face; t = Math.min(3, Math.max(0, t));
    const a = Math.floor(Math.min(t, 2.999)), low1 = 1 - soft(cut + fade * 1.5, cut + band * 1.5, y), sum = new Map(), add = (b, w) => { if (w > 0) sum.set(b, (sum.get(b) || 0) + w); }, at = (e) => B.indexOf(own[e]); add(at(a), (1 - t + a) * (1 - low1)); add(at(a + 1), (t - a) * (1 - low1));
    if (low1 > 0) { const c = []; for (const v of near) { const d = (f.pos[v * 3] - x) ** 2 + (f.pos[v * 3 + 1] - y) ** 2 + (f.pos[v * 3 + 2] - pos[o + 2]) ** 2; if (c.length < 3 || d < c[2][0]) { c.push([d, v]); c.sort((p, q) => p[0] - q[0]); c.length = Math.min(3, c.length); } } let all = 0; for (const e of c) all += e[2] = 1 / (e[0] + 1e-7); for (const [, v, e] of c) for (let j = 0; j < 4; j++) add(D.si[v * 4 + j], low1 * e / all * D.sw[v * 4 + j] / 255); }
    const l = [...sum].sort((p, q) => q[1] - p[1]).slice(0, 4), all = l.reduce((s, e) => s + e[1], 0); let left = 255; l.forEach(([b, w], j) => { const v = j === l.length - 1 ? left : Math.min(left, Math.round(w / all * 255)); si[i * 4 + j] = b; sw[i * 4 + j] = v; left -= v; }); if (left) sw[i * 4] += left;
  }
  const lies = Object.fromEntries(Object.entries(meta.at).map(([name, [x, y, z]]) => [name, [x * unit, y * unit + eye - hd[1], z * unit + z0 - hd[2]]]));
  return { pos, si, sw, lies, cut, fade, band, unit, z0 };
};

/** Which of the body's own neck is under the head: `gone(v)`, not drawn; `sink(positions)`: what is just under the edge is drawn in a little, so that no turn of the head brings it through. */
export const underHead = (figure, fit) => {
  const { pos, data: { bodyV: V } } = figure, { cut, fade, z0 } = fit, mine = (p) => Math.abs(pos[p]) < .09;
  return { gone: (a, b, c) => { const p = V[a] * 3, q = V[b] * 3, r = V[c] * 3; return mine(p) && Math.min(pos[p + 1], pos[q + 1], pos[r + 1]) > cut + fade + .003; },
    sink: (to) => { for (let v = 0; v < V.length; v++) { const p = V[v] * 3, y = pos[p + 1]; if (y < cut + fade * .8 || y > cut + .16 || !mine(p)) continue; const k = -.16 * soft(cut + fade * .8, cut + fade * 2.2, y); to[v * 3] = pos[p] * (1 + k); to[v * 3 + 2] = pos[p + 2] + (pos[p + 2] - z0) * k; } } };
};

/** Everything of a head but where it stands: its shape for the graphics card. */
export const headGeometry = ({ data: H }) => {
  const g = new BufferGeometry(), n = H.pos.length / 3; g.setIndex(new BufferAttribute(n < 65536 ? Uint16Array.from(H.I) : H.I, 1)); g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new BufferAttribute(Int8Array.from(H.nor), 3, true)); g.setAttribute("uv", new BufferAttribute(Uint16Array.from(H.uv), 2, true)); g.setAttribute("hp", new BufferAttribute(Float32Array.from(H.pos), 3));
  g.setAttribute("skinIndex", new BufferAttribute(new Uint8Array(n * 4), 4)); g.setAttribute("skinWeight", new BufferAttribute(new Uint8Array(n * 4), 4, true)); return g;
};

/** Its skin and hair. The lids are painted over the open eyes as they shut (`blink`, his left and right); a smile lifts the corners of the mouth and the cheeks. The edge at the neck fades into the skin of the body. */
export const headMaterial = ({ data: { meta }, map, slopes }) => {
  const m = new MeshStandardMaterial({ map, normalMap: slopes, roughnessMap: slopes, metalness: 0, roughness: 1, transparent: true });
  const u = m.userData.u = { cut: { value: new Vector2(-9, .01) }, blink: { value: new Vector2() }, smile: { value: 0 }, unit: { value: .0286 }, lid: { value: new Vector3(...meta.lid) }, corner: { value: new Vector2(...meta.corner) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHead;varying float vUp;attribute vec3 hp;uniform float smile,unit;uniform vec2 corner;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
vHead=hp;vUp=position.y;if(smile>0.&&hp.z>2.){float side=sign(hp.x);vec2 q=vec2(abs(hp.x),hp.y)-corner;transformed+=smile*unit*exp(-dot(q,q)/.095)*vec3(side*.0768,.1257,-.0559);q-=vec2(.373,.990);transformed+=smile*unit*exp(-dot(q,q)/.178)*vec3(side*.014,.0489,.0384);}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHead;varying float vUp;uniform vec2 cut,blink;uniform vec3 lid;")
      .replace("#include <map_fragment>", `#include <map_fragment>
{float shut=vHead.x>0.?blink.x:blink.y,e=(abs(vHead.x)-1.)/.526;if(vHead.z>2.1&&abs(e)<1.&&shut>.01){float r=1.-e*e,mid=.0195*e,top=mid+.195*pow(r,.75),low=mid-.149*pow(r,.7),edge=mix(top+.013,low,shut),high=top+.117*r;
float in_=smoothstep(high,high-.0455,vHead.y)*smoothstep(1.,.90,abs(e)),on=smoothstep(edge-.0097,edge+.0097,vHead.y)*in_*smoothstep(0.,.25,shut);diffuseColor.rgb=mix(diffuseColor.rgb,lid*(.86+.22*smoothstep(low,top,vHead.y))*(1.-.18*smoothstep(.2,1.,e)),on);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.014,.011),smoothstep(.0357,.0097,abs(vHead.y-edge+.0065))*smoothstep(1.02,.86,abs(e))*.88*smoothstep(.05,.3,shut));}
diffuseColor.a*=smoothstep(cut.x,cut.x+cut.y,vUp);if(diffuseColor.a<.004)discard;}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=roughness*texture2D(roughnessMap,vRoughnessMapUv).b;")
      .replace("#include <normal_fragment_maps>", "{vec2 q=texture2D(normalMap,vNormalMapUv).xy*2.-1.;normal=normalize(tbn*vec3(q*normalScale,sqrt(max(.04,1.-dot(q,q)))));}");
  }; m.customProgramCacheKey = () => "whole-head"; return m;
};
