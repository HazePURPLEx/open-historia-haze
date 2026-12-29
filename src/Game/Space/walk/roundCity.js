/*! Open Historia — the round city of the Kessari as it is seen from the desert © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `town` (runtime/space/age/worldThemes.js): { lng, lat } of its middle. Only its outline, with the measures of the city itself: a drum of stone a hundred metres to the rim, arches all round it, two rings of houses in steps, and in the middle the House of Shares, more than a hundred
// metres high, with a collar on each of its steps and a lamp at the top. Its road runs down to the south. It is one shape with a few thousand corners, drawn in one go, and nobody can walk or land in it. (Its way through the desert: caravanWay.js.) Inside, a city is drawn by its own scene.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { ARCHES, HOUSES, LOW, RIM, ROAD } from "./brass/plan.js";
import { FAR, SKY } from "./air.js";
import { OUTSIDE } from "./outside.js";
import { createWay } from "./caravanWay.js";

const TURN = Math.PI * 2, HUES = { sand: "#c4a577", clay: "#b98d5e", dark: "#4a3426", brass: "#b8893f", eave: "#6b4a2c", stone: "#8c6e4e", rust: "#8a4526", ochre: "#94703e", blue: "#3f5558", cream: "#c9a978", light: "#ffa347" };
/** How high its drum stands over the desert, and how far from its middle nobody can land, in metres. */
export const DRUM = -LOW, KEEP = 262;
/** The House of Shares, step by step from the ground: [half as wide, from how high, to how high]. */
export const TOWER = Object.freeze([[15, 0, 17], [12.4, 17, 37], [9.7, 37, 58], [7, 58, 77], [4.6, 77, 92], [2.7, 92, 103]]);
/** Its shape: `position` in metres from the middle of its paving, `color`, and `lit`: [how high up its storeys it is, how far round, whether a wall with windows (1), a lamp (2), cloth that lets light through (3), glazed scales with slits (4) or none of them (0)]. */
export const cityShape = () => {
  const at = [], normal = [], hue = [], lit = [], index = [], c = new Color(), put = (x, y, z, nx, ny, nz, h, a = 0, b = 0, k = 0) => { c.set(h); at.push(x, y, z); normal.push(nx, ny, nz); hue.push(c.r, c.g, c.b); lit.push(a, b, k); return at.length / 3 - 1; };
  const quad = (a, b, d, e) => index.push(a, b, d, a, d, e);
  /** Rings one over the other round the middle: [[radius, height]], going up. `round`: how wide it counts as for what is drawn on it, where that must run through from one ring to the next. */
  const lathe = (rows, h, sides, k = 0, wave = 0, round = 0) => { for (let m = 1; m < rows.length; m += 1) { const [r0, y0] = rows[m - 1], [r1, y1] = rows[m], l = Math.hypot(r1 - r0, y1 - y0) || 1, up = (r0 - r1) / l, out = (y1 - y0) / l; let last = null; for (let n = 0; n <= sides; n += 1) { const a = (n / sides) * TURN, s = Math.sin(a), q = -Math.cos(a), w = 1 + wave * Math.cos(a * 12), row = [put(s * r0 * w, y0, q * r0 * w, s * out, up, q * out, h, y0, a * (round || r0), k), put(s * r1 * w, y1, q * r1 * w, s * out, up, q * out, h, y1, a * (round || r0), k)]; if (last) quad(last[0], last[1], row[1], row[0]); last = row; } } };
  const disc = (r0, r1, y, h, sides) => lathe([[r1, y], [r0, y + 0.001]], h, sides);
  /** A piece of a ring, standing up: a house's step. */
  const block = (r0, r1, a0, a1, y0, y1, h, roof) => {
    const p = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r], N = 4; for (const [r, way] of [[r1, 1], [r0, -1]]) { let last = null; for (let n = 0; n <= N; n += 1) { const a = a0 + ((a1 - a0) * n) / N, [x, z] = p(r, a), row = [put(x, y0, z, (x / r) * way, 0, (z / r) * way, h, y0, a * r, 1), put(x, y1, z, (x / r) * way, 0, (z / r) * way, h, y1, a * r, 1)]; if (last) quad(last[0], last[1], row[1], row[0]); last = row; } }
    for (const [a, way] of [[a0, -1], [a1, 1]]) { const [x0, z0] = p(r0, a), [x1, z1] = p(r1, a), nx = Math.cos(a) * way, nz = Math.sin(a) * way; quad(put(x0, y0, z0, nx, 0, nz, h, y0, 0, 1), put(x0, y1, z0, nx, 0, nz, h, y1, 0, 1), put(x1, y1, z1, nx, 0, nz, h, y1, r1 - r0, 1), put(x1, y0, z1, nx, 0, nz, h, y0, r1 - r0, 1)); }
    // (Every step ends in an eave of dark scales with an edge of old wood.)
    const o = 0.9, b0 = a0 - o / r0, b1 = a1 + o / r1; let last = null; for (let n = 0; n <= N; n += 1) { const a = b0 + ((b1 - b0) * n) / N, i = a0 + ((a1 - a0) * n) / N, [x0, z0] = p(r0 - o, a), [x1, z1] = p(r1 + o, a), [u0, v0] = p(r0 + 0.4, i), [u1, v1] = p(r1 - 0.4, i), s = Math.sin(a), q = -Math.cos(a), row = [put(x0, y1 - 0.6, z0, -s * 0.7, 0.7, -q * 0.7, HUES.eave), put(u0, y1 + 0.6, v0, -s * 0.4, 0.9, -q * 0.4, roof), put(u1, y1 + 0.6, v1, s * 0.4, 0.9, q * 0.4, roof), put(x1, y1 - 0.6, z1, s * 0.7, 0.7, q * 0.7, HUES.eave)]; if (last) for (let k = 0; k < 3; k += 1) quad(last[k], last[k + 1], row[k + 1], row[k]); last = row; }
  };
  // The drum, with buttresses, windows and a wall round its terrace.
  lathe([[RIM + 0.9, -DRUM - 6], [RIM + 0.9, -DRUM + 1.6]], HUES.dark, 96); lathe([[RIM + 0.3, -DRUM + 1.6], [RIM + 0.3, -1]], HUES.stone, 96, 1); lathe([[RIM + 0.9, -1], [RIM, 0], [RIM, 1], [RIM - 0.6, 1]], HUES.sand, 96); disc(0, RIM, 0, HUES.sand, 96);
  for (let n = 0; n < 60; n += 1) { const a = ((n + 0.5) / 60) * TURN; if (Math.abs(a - Math.PI) < 0.09) continue; const s = Math.sin(a), q = -Math.cos(a), w = 0.75, p = (r, y, d) => put(s * r - q * d, y, q * r + s * d, s, 0.1, q, HUES.sand); quad(p(RIM + 2.4, -DRUM - 3, -w), p(RIM + 1, -1, -w * 0.6), p(RIM + 1, -1, w * 0.6), p(RIM + 2.4, -DRUM - 3, w)); }
  // The arches: pillars, and the wall over them.
  for (let n = 0; n < 72; n += 1) { const a = (n / 72) * TURN, s = Math.sin(a), q = -Math.cos(a), w = 0.5; for (const [ox, oz] of [[s, q], [-q, s], [q, -s], [-s, -q]]) { const p = (e, y) => put(s * ARCHES + (ox + e * -oz) * w, y, q * ARCHES + (oz + e * ox) * w, ox, 0, oz, HUES.sand); quad(p(-1, 0), p(-1, 4.6), p(1, 4.6), p(1, 0)); } }
  for (const [r, way] of [[ARCHES + 0.4, 1], [ARCHES - 0.4, -1]]) { let last = null; for (let n = 0; n <= 288; n += 1) { const a = (n / 288) * TURN, s = Math.sin(a), q = -Math.cos(a), low = 4.5 + 1.9 * Math.sqrt(Math.max(0, 1 - (Math.abs((n % 4) / 2 - 1)) ** 2)), row = [put(s * r, low, q * r, s * way, 0, q * way, HUES.sand), put(s * r, 7.4, q * r, s * way, 0, q * way, HUES.sand)]; if (last) quad(last[0], last[1], row[1], row[0]); last = row; } } lathe([[99.2, 7.2], [98.2, 8.1], [97.4, 8.1], [97, 7.2]], HUES.dark, 96);
  // The houses.
  for (const { r0, r1, a0, a1, steps, luck } of HOUSES) {
    const hue_ = [HUES.clay, HUES.sand, HUES.stone][Math.floor(luck * 2.99)]; let y = 0, first = true;
    steps.forEach((storeys, m) => { const to = y + storeys * 3.4 + (first ? 1.2 : 0), i = m * 2.6; block(r0 + i, r1 - i, a0 + i / r0, a1 - i / r1, y, to, hue_, HUES.dark); y = to; first = false; });
    const mid = (a0 + a1) / 2, r = (r0 + r1) / 2, s = Math.sin(mid), q = -Math.cos(mid); if (luck > 0.5) { const top = y + 3.4, fan = (e) => put(s * r - q * Math.sin(e) * 4, y + 0.5 + Math.cos(e) * (top - y), q * r + s * Math.sin(e) * 4, s, 0.2, q, HUES.rust), foot = put(s * r, y + 0.2, q * r, s, 0.2, q, HUES.dark); let was = fan(-1.25); for (let m = 1; m <= 8; m += 1) { const one = fan(-1.25 + (2.5 * m) / 8); index.push(foot, was, one); was = one; } }
  }
  // What was built outside its wall (outside.js): pods in glazed scales, slits for windows, a frill of folded cloth round the neck, and sails from one to the next.
  const about = (x, z, make) => { const from = at.length; make(); for (let n = from; n < at.length; n += 3) { at[n] += x; at[n + 2] += z; } }, GLAZE = ["#7a4a30", "#94703e", "#4c5650", "#a07850", "#5e4434"];
  OUTSIDE.forEach(({ x, z, r, tall, luck }, n) => {
    const h = GLAZE[Math.floor(luck * 5)], own = new Color([HUES.ochre, HUES.rust, HUES.blue][Math.floor(luck * 91) % 3]), y = (u) => -DRUM + u * tall; about(x, z, () => {
      lathe([[r * 0.8, -DRUM - 2.5], [r * 0.86, y(0.06)], [r * 0.97, y(0.2)], [r, y(0.34)], [r * 0.95, y(0.5)], [r * 0.8, y(0.66)], [r * 0.6, y(0.8)], [r * 0.43, y(0.91)], [r * 0.36, y(1)]], h, 26, 4, 0, r); lathe([[r * 0.36, y(1)], [r * 0.4, y(1.04)], [r * 0.3, y(1.12)], [r * 0.1, y(1.2)], [0.02, y(1.34)]], HUES.brass, 12);
      // (The frill: every other fold set back, its edge dark.)
      const F = 30, rim = r * (0.95 + 0.5 * hash(n, 10, 86)), p = (k, q, c_) => { const a = (k / F) * TURN, out = r * 0.34 + (rim - r * 0.34) * q, up = y(0.94) + q * q * r * 0.75 + (k % 2) * 0.13 * r * q; return put(Math.sin(a) * out, up, -Math.cos(a) * out, Math.sin(a) * 0.4, 0.9, -Math.cos(a) * 0.4, c_, q, k / 2 + 1, 3); };
      for (let k = 0; k < F; k += 1) { const one = own.clone().multiplyScalar(k % 2 ? 0.62 : 0.4); quad(p(k, 0, one), p(k, 0.55, one), p(k + 1, 0.55, one), p(k + 1, 0, one)); quad(p(k, 0.55, one), p(k, 1, one), p(k + 1, 1, one), p(k + 1, 0.55, one)); }
    });
    const near = OUTSIDE.slice(n + 1).find((one) => { const d = Math.hypot(one.x - x, one.z - z) - one.r - r; return d > 0.4 && d < 6; }); if (!near || hash(n, 9, 86) < 0.3) return;
    // (A sail over the lane, hanging a little in the middle.)
    const sail = own.clone().multiplyScalar(0.7), l = Math.hypot(near.x - x, near.z - z), dx = (near.x - x) / l, dz = (near.z - z) / l, r0 = r * 0.9, r1 = l - near.r * 0.9, y0 = -DRUM + tall * 0.52, y1 = -DRUM + near.tall * 0.52, p = (t, e) => { const d = r0 + (r1 - r0) * t; return put(x + dx * d - dz * e * 2.1, y0 + (y1 - y0) * t - 1.1 * Math.sin(t * Math.PI) + e * 0.2, z + dz * d + dx * e * 2.1, 0, 1, 0, sail, 0, 0, 3); }; for (let k = 0; k < 4; k += 1) quad(p(k / 4, -1), p(k / 4, 1), p((k + 1) / 4, 1), p((k + 1) / 4, -1));
  });
  // Sails over the street of the bazaar.
  for (let n = 0; n < 40; n += 1) { const a = ((n + 0.5) / 40) * TURN, off = Math.abs((((a / (TURN / 4)) % 1) + 1.5) % 1 - 0.5); if (off < 0.07 || hash(n, 9, 82) < 0.22) continue; const h = 0.052, y = 7.2 + hash(n, 8, 82), one = [HUES.rust, HUES.cream, HUES.clay][Math.floor(hash(n, 7, 82) * 3)], p = (r, e, up) => put(Math.sin(e) * r, y + up, -Math.cos(e) * r, 0, 1, 0, one); quad(p(56, a - h, 0), p(56, a + h, 0.4), p(68, a + h, 0), p(68, a - h, 0.4)); }
  // The House of Shares.
  TOWER.forEach(([r, y0, y1], n) => { lathe([[r, y0 ? y0 - 0.5 : 0], [r, y1]], n % 2 ? HUES.stone : HUES.clay, 48, 1, 0.045); lathe([[r + 0.9, y1 - 0.6], [r - 0.2, y1 + 0.6], [0, y1 + 0.61]], HUES.dark, 48); if (n < 5) { const reach = [5.4, 4.6, 3.8, 3, 2.2][n]; lathe([[r * 0.97, y1 + 0.5], [r * 0.97 + reach * 0.36, y1 + 0.5 + reach * 0.42], [r * 0.97 + reach * 0.7, y1 + 0.5 + reach * 0.72]], HUES.rust, 48); } });
  lathe([[2.2, 103.5], [1.4, 105], [1.5, 106]], HUES.dark, 12); lathe(Array.from({ length: 8 }, (_, n) => { const a = (n / 7) * Math.PI; return [Math.max(0.01, Math.sin(a) * 2.1), 108.4 - Math.cos(a) * 2.1]; }), HUES.light, 14, 2); lathe([[0.7, 110.5], [0.12, 118]], HUES.brass, 6);
  // The road down to the south, with its walls.
  const down = (z) => -((z - RIM) / 74) * DRUM; { const p = (x, z, up, nx, ny) => put(x, down(Math.max(RIM, z)) + up, z, nx, ny, 0, ny ? HUES.sand : HUES.eave); quad(p(-5, ROAD.to, 0, 0, 1), p(-5, RIM - 1, 0, 0, 1), p(5, RIM - 1, 0, 0, 1), p(5, ROAD.to, 0, 0, 1)); for (const s of [-1, 1]) { quad(p(s * 5, RIM - 1, 0, -s, 0), p(s * 5, RIM - 1, 0.9, -s, 0), p(s * 5, ROAD.to, 0.9, -s, 0), p(s * 5, ROAD.to, 0, -s, 0)); quad(p(s * 5.6, RIM - 1, -14, s, 0), p(s * 5.6, RIM - 1, 0.9, s, 0), p(s * 5.6, ROAD.to, 0.9, s, 0), p(s * 5.6, ROAD.to, -4, s, 0)); } }
  const shape = new BufferGeometry(); for (const [name, rows] of [["position", at], ["normal", normal], ["color", hue], ["lit", lit]]) shape.setAttribute(name, new BufferAttribute(new Float32Array(rows), 3)); shape.setIndex(index); return shape;
};
const cityStuff = (all) => {
  const m = new MeshStandardMaterial({ roughness: 0.82, metalness: 0.05, vertexColors: true, side: DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 lit;varying vec3 vAt,vLit;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vLit=lit;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vLit;uniform sampler2D grain;float own_=0.,sheer_=0.;${SKY}${FAR}`)
      // (Windows, dark by day but for a few, in rows of a storey each; gone into one tone where they are smaller than a point.)
      .replace("#include <color_fragment>", `#include <color_fragment>
{float n=texture2D(grain,vLit.yx*.043+vAt.y*.01).r,near_=smoothstep(140.,20.,distance(vAt,cameraPosition));diffuseColor.rgb*=.66+.46*n;
if(vLit.z<1.5){ // Clay put on by hand: patches, a grain, runs of rust and dust from above, sand blown against the foot.
float p_=texture2D(grain,vLit.yx*.13+.37).g,g_=texture2D(grain,vLit.yx*vec2(.9,.8)+vAt.xz*.21).r,r_=texture2D(grain,vec2(vLit.y*.31,vLit.x*.022)).b;
diffuseColor.rgb*=mix(1.,(.66+.62*p_)*(.7+.6*g_)*(.78+.42*r_),near_);
if(vLit.z>.5){float f_=vLit.x+${DRUM.toFixed(1)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.38,.2)*(.7+.6*g_),smoothstep(1.5,.1,f_+p_*1.3-.5)*.8);
// Windows, narrow and round at the top, one here and there left out, set deep in the wall under a worn edge of brass; gone into one tone where they are smaller than a point.
vec2 q=vec2(vLit.y/2.3,(vLit.x+100.)/3.4),i=floor(q),f=fract(q)-.5;float r=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),px=max(fwidth(q.x),fwidth(q.y));
f*=vec2(2.3,3.4);float w=.42,t=.62,e=f.y>t?length(vec2(f.x,f.y-t))-w:max(abs(f.x)-w,-.78-f.y),k=px*2.6,here_=step(.2,r)*step(.4,f_),see_=smoothstep(1.4,.4,px);
float in_=smoothstep(k,-k,e)*here_,rim_=smoothstep(.17+k,.17-k,e)*here_-in_;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.19,.09)*(.6+.8*g_),rim_*see_*.75);
float bar_=smoothstep(.05+k,.05-k,abs(f.x))+smoothstep(.05+k,.05-k,abs(f.y-.1));
diffuseColor.rgb*=1.-mix(.16,in_*(.9-.25*clamp(bar_,0.,1.)),see_);own_=in_*see_*step(.8,r)*.3*(1.-clamp(bar_,0.,1.)*.8);}}
else if(vLit.z>2.5&&vLit.z<3.5){sheer_=1.;float w_=texture2D(grain,vAt.xz*.21+vAt.y*.17).g,t_=texture2D(grain,vec2(dot(vAt.xz,vec2(.31,.27)),vAt.y*.05)).r;diffuseColor.rgb*=.62+.5*w_+.35*t_;
if(vLit.y>.5){// Marked like the frill on their own heads: a dark edge, a row of pale eyes under it, and bars that fade out towards the hub.
float v=vLit.x,u=fract(vLit.y)-.5,pv=max(fwidth(v),.004),pu=max(fwidth(vLit.y),.01);float bar_=smoothstep(.10,.03,abs(fract(v*5.+u*u*.9+.25)-.5))*smoothstep(.15,.6,v)*(1.-smoothstep(.3,.8,pv*5.));diffuseColor.rgb*=1.-.34*bar_*(.4+.6*w_);
float cell_=floor(vLit.y),d_=fract(sin(cell_*7.13)*431.7),worn_=.35+.65*smoothstep(.3,.65,w_),eye_=length(vec2(u*1.05,(v-.80-.05*d_)*4.4))+.10*(t_-.5);diffuseColor.rgb*=1.-.55*smoothstep(.36+pu,.26-pu,eye_)*worn_;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(3.0,2.7,2.2)+.02,smoothstep(.17+pu,.11-pu,eye_)*worn_*.8);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.03,.026),smoothstep(.93-pv,.93+pv,v+.02*cos(u*6.283)));}}
else if(vLit.z>3.5){// Glazed scales, each row half a scale on from the last and lying over the one below; slits like the pupils of their eyes, lit from inside.
float hi=vLit.x+${DRUM.toFixed(1)};vec4 big_=texture2D(grain,vLit.yx*.06+.2),g4=texture2D(grain,vLit.yx*.5),g5=texture2D(grain,vLit.yx*1.9);vec2 q=vec2(vLit.y/.62,hi/.44)+(g4.rg-.5)*.16;float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 id=vec2(floor(q.x),row),f=vec2(fract(q.x)-.5,fract(q.y));float px=max(fwidth(q.x),fwidth(q.y)),see_=smoothstep(1.,.25,px),lucky=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453),g_=g4.r;
// (Each a little shield, thickest at its lower edge; some are chipped or gone, and the glaze has run and crazed.)
float lip=f.y-.62*pow(abs(f.x)*2.,2.4)*.7,under_=smoothstep(.0,.05+px,lip),swell=smoothstep(0.,.35,lip)*.35+.65,gone_=step(.955,lucky);vec3 glaze=diffuseColor.rgb*(.62+.55*lucky)*(.62+.62*big_.g)*(.70+.5*g_)*(.86+.25*g5.r);glaze=mix(glaze,vec3(.33,.21,.12)*(.6+.7*g_),max(gone_,smoothstep(.60,.74,big_.b*.6+g_*.45)*.7));
diffuseColor.rgb=mix(diffuseColor.rgb*(.70+.5*big_.g),glaze*mix(.34,1.,under_)*mix(1.12,.74,smoothstep(.05,.9,lip))*swell*1.25,see_);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.32,.16)*(.7+.6*g_),(smoothstep(2.6,.1,hi+g_*1.8)*.85+.22*smoothstep(.5,.75,big_.r)));
vec2 w=vec2(vLit.y/2.7,(hi-2.6)/4.3),wi=floor(w),wf=fract(w)-.5;float r_=fract(sin(dot(wi,vec2(39.35,11.13)))*24634.6345),wp=max(fwidth(w.x),fwidth(w.y)),slit=abs(wf.x)*2.7-.30*max(0.,1.-pow(abs(wf.y)*2.75,2.)),k=wp*3.4,here_=step(.66,r_)*step(0.,wi.y)*step(hi,${(24).toFixed(1)});float in_=smoothstep(k*.6+.02,-k*.6-.02,slit)*step(abs(wf.y),.362)*here_*smoothstep(1.2,.4,wp),rim_=smoothstep(.20+k,.16,slit)*step(abs(wf.y),.40)*here_*smoothstep(1.,.3,wp)-in_;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.25,.10),max(0.,rim_)*.85);diffuseColor.rgb*=1.-.9*in_;own_=in_*(.10+.38*step(.84,r_))*(1.-1.1*abs(wf.y));}
else own_=5.;}`)
      .replace("#include <opaque_fragment>", "outgoingLight-=.85*(reflectedLight.directSpecular+reflectedLight.indirectSpecular);outgoingLight+=diffuseColor.rgb*(step(3.5,vLit.z)+(1.-step(.5,vLit.z))*.55)*vec3(.42,.26,.13)*smoothstep(-.02,.2,toSun.y);outgoingLight+=diffuseColor.rgb*sheer_*vec3(1.5,1.15,.72)*(.10+.9*pow(max(0.,dot(normalize(vAt-cameraPosition),toSun)),2.))*smoothstep(-.02,.2,toSun.y);outgoingLight+=vec3(1.,.42,.12)*own_*(.35+1.4*smoothstep(.22,-.06,toSun.y));outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "round-city"; return m;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js; `town`: the theme's. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). */
export const createRoundCity = (all, heights, town) => {
  const group = new Group(), way = createWay(all, heights, town, cityStuff), shape = cityShape(), stuff = cityStuff(all), mesh = new Mesh(shape, stuff), k = Math.PI / 180, la = town.lat * k, lo = town.lng * k, up = new Vector3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)), here = new Vector3(0, -1e9, 0), pods = OUTSIDE.map(() => new Vector3(0, -1e9, 0)); mesh.castShadow = false; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.add(way.group); group.add(mesh);
  const stands = (x, z) => (Math.hypot(x - here.x, z - here.z) < KEEP ? 225 : way.stands(x, z));
  return {
    group,
    from({ site }) {
      const back = site.turn.clone().invert(), high = heights.at(up.x, up.y, up.z, 1, false).high + DRUM, y = up.clone().applyQuaternion(back), east = new Vector3(Math.cos(lo), 0, -Math.sin(lo)).applyQuaternion(back), south = new Vector3().crossVectors(east, y); mesh.position.copy(y).multiplyScalar(heights.radius + high).y -= site.radius; here.copy(mesh.position);
      group.visible = here.length() < 60000 && y.y > 0; mesh.matrixAutoUpdate = true; mesh.quaternion.setFromRotationMatrix(mesh.matrix.makeBasis(east, y, south)); mesh.updateMatrix(); mesh.updateMatrixWorld(true); way.from(mesh.matrixWorld); OUTSIDE.forEach(({ x, z }, n) => pods[n].set(x, -DRUM, z).applyMatrix4(mesh.matrixWorld));
    },
    stands,
    /** Where somebody `size` across can be who wants to be at x, z: outside its drum and the houses round it. */
    clear(x, z, size) { const dx = x - here.x, dz = z - here.z, off = Math.hypot(dx, dz), least = RIM + 4 + size; if (off >= least) { if (off < 230) for (let n = 0; n < pods.length; n += 1) { const p = pods[n], ex = x - p.x, ez = z - p.z, r = OUTSIDE[n].r + size, e = Math.hypot(ex, ez); if (e < r) { const k = r / Math.max(e, 1e-6); return { x: p.x + ex * k, z: p.z + ez * k }; } } return way.clear(x, z, size); } const j = least / Math.max(off, 1e-6); return { x: here.x + dx * j, z: here.z + dz * j }; },
    dispose() { way.dispose(); shape.dispose(); stuff.dispose(); },
  };
};
