/*! Open Historia — the towns of the Naiun as they are seen from over the water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `isle` (runtime/space/age/worldThemes.js; open/isle.js has its ground). Beside the island stands the town somebody walks through (deep/), tree by tree where deep/plan.js has them and of the same stuff, but in simple shapes (coarse.js), and round it the rest
// of a great city, quarter by quarter down the slope into the deep. All of it is a picture of its own, taken from where he is each time before the sea is drawn: the sea's skin shows it bent by the waves, softer the deeper it lies. Water takes red first and blue last.
// Far out other towns are only a shine on the sea. Nobody dives into it from here: into the town he walks from his ship (Game/Space/cities/).
import { AdditiveBlending, Color, DataTexture, DirectionalLight, Group, HalfFloatType, HemisphereLight, InstancedBufferAttribute, InstancedMesh, LatheGeometry, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, PlaneGeometry, PointLight, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget } from "three";
import { hash } from "../ground/land.js";
import { coarse } from "./coarse.js";
import { createColumns } from "./columns.js";
import { NAIUN } from "./deep/look.js";
import { cityInSteps, groundHome, lampStalk, smallTrees, STALKS } from "./deep/parts.js";
import { BEYOND, HOMES, TREES } from "./deep/plan.js";
import { createStuff, OVER } from "./stuff.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), TURN = Math.PI * 2;
/** How far light comes through this sea, for red, green and blue: how much of it is gone after a metre; and what the water itself adds. */
const SEEN = `uniform vec4 seaAt;
float wayUnder(vec3 at,vec3 eye){vec3 v=eye-at;float under=max(0.,seaAt.x-at.y);return min(length(v)*clamp(under/max(.01,v.y),0.,1.),under*2.2+30.);}
vec3 seenUnder(vec3 c,vec3 at,vec3 eye){float l=wayUnder(at,eye);return c*exp(-vec3(.034,.0092,.0062)*l)+vec3(.0010,.0100,.0190)*(1.-exp(-.012*l));}
`;
// (A shine that hangs in the water round each light, and the same laid flat on the sea for what is too far off to be seen itself.)
const shineStuff = (tone, seaAt) => new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: AdditiveBlending, uniforms: { tone: { value: tone }, seaAt }, vertexShader: `${SEEN}attribute vec4 spot;attribute float bright;varying vec2 p;varying vec3 on;void main(){p=position.xy;vec4 w=modelMatrix*vec4(spot.xyz,1.),v=viewMatrix*w;float l=length(v.xyz),big=max(spot.w*2.3,l*.0060);v.xy+=position.xy*big;v.xyz*=1.-min(spot.w*.5,l*.3)/l;gl_Position=projectionMatrix*v;on=bright*5.3*spot.w*spot.w/(big*big)*exp(-vec3(.034,.0092,.0062)*wayUnder(w.xyz,cameraPosition));}`, fragmentShader: "uniform vec3 tone;varying vec2 p;varying vec3 on;void main(){float r=length(p);if(r>1.)discard;gl_FragColor=vec4(tone*((exp(-r*r*4.)-.0183)*.20+.045*exp(-r*r*14.)+.9*exp(-r*r*240.))*on,0.);}" });
const flatStuff = (tone) => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { tone: { value: tone } }, vertexShader: "attribute vec4 spot;attribute float bright;varying vec2 p;varying float on;void main(){p=position.xy;vec4 v=viewMatrix*modelMatrix*vec4(spot.x+position.x*spot.w,spot.y,spot.z+position.y*spot.w,1.);float l=length(v.xyz);v.xyz*=1.-min(3.,l*.002)/l;gl_Position=projectionMatrix*v;on=bright*exp(-l*.00006);}", fragmentShader: "uniform vec3 tone;varying vec2 p;varying float on;void main(){float r=length(p);if(r>1.)discard;gl_FragColor=vec4(tone*((exp(-r*r*3.4)-.033)*.16+.22*exp(-r*r*26.))*on,1.);}" });
/** Half across what is drawn of the bottom, in metres; how many squares it has; and how fine the light on it is. */
const SPAN = 1900, CUTS = 150, FINE = 256;
/** The rest of the city, round the town he can walk through: { spires: its towers, [{ x, z, y, tall, r, turn, luck }], trees: [{ x, z, y, turn, kind, s }], homes, lamps: [[x, y, z]] }, metres east and south of that town's middle. `deepAt(x, z)`: how deep the ground lies there. */
export const quarters = (deepAt) => {
  const spires = [], spire = (x, z, tall, r, seed) => { const deep = deepAt(x, z); if (deep < tall + 14 || Math.hypot(x, z) < 250 || spires.some((one) => Math.hypot(one.x - x, one.z - z) < one.r + r + 5)) return; spires.push({ x, z, y: -deep, tall, r, turn: TURN * hash(seed, 1, 88), luck: hash(seed, 2, 88) }); };
  const trees = [], homes = [], lamps = [], TALL = [36, 28, 47], free = (x, z, room) => trees.every((one) => Math.hypot(one.x - x, one.z - z) > (room + 11 * one.s)) && Math.hypot(x, z) > 235;
  const tree = (x, z, s, seed) => { const kind = Math.floor(hash(seed, 1, 81) * 3), deep = deepAt(x, z); if (deep < TALL[kind] * s + 12 || !free(x, z, 9 * s)) return; trees.push({ x, z, y: -deep, s, kind, turn: TURN * hash(seed, 2, 81) }); };
  const middles = Array.from({ length: 13 }, (_, n) => { const a = -Math.PI / 2 + (n % 2 ? 1 : -1) * (0.12 + 1.75 * (n / 13)) + 0.2 * (hash(n, 1, 82) - 0.5), r = 360 + 95 * n * (0.8 + 0.4 * hash(n, 2, 82)) % 1050; return { x: Math.sin(a) * r, z: -Math.cos(a) * r, big: 0.7 + 0.6 * hash(n, 3, 82) }; });
  middles.forEach((it, n) => {
    // (In its middle the towers stand close, the highest first; round them the trees.)
    for (let k = 0; k < 34; k += 1) { const a = k * 2.39996 + n * 1.7, r = 19 * Math.sqrt(k) * it.big; spire(it.x + Math.sin(a) * r + 8 * (hash(n, k, 86) - 0.5), it.z - Math.cos(a) * r + 8 * (hash(n, k, 87) - 0.5), (150 - 17 * Math.sqrt(k)) * it.big * (0.75 + 0.4 * hash(n, k, 89)), 8.5 + 5 * hash(n, k, 90) - 0.5 * Math.sqrt(k), n * 100 + k); }
    for (let k = 1; k < 15; k += 1) { const a = k * 2.39996 + n, r = (104 + 24 * Math.sqrt(k)) * it.big; tree(it.x + Math.sin(a) * r, it.z - Math.cos(a) * r, 0.8 + 1.1 * hash(n, k, 83) ** 2 + 0.5 / k, n * 100 + k); }
    for (let k = 0; k < 26; k += 1) { const a = k * 2.39996 + n + 1, r = (26 + 33 * Math.sqrt(k)) * it.big, x = it.x + Math.sin(a) * r, z = it.z - Math.cos(a) * r, deep = deepAt(x, z); if (deep > 30 && free(x, z, 9)) homes.push({ x, z, y: -deep, s: 1 + 0.9 * hash(n, k, 84), turn: TURN * hash(n, k, 85) }); }
    // (Lamps along the ways: a ring round each quarter, and one way to the next quarter and one to the town.)
    const line = (x0, z0, x1, z1, bend) => { const l = Math.hypot(x1 - x0, z1 - z0), many = Math.floor(l / 21); for (let k = 1; k < many; k += 1) { const t = k / many, side = Math.sin(t * Math.PI) * bend * l, x = x0 + (x1 - x0) * t - ((z1 - z0) / l) * side, z = z0 + (z1 - z0) * t + ((x1 - x0) / l) * side, deep = deepAt(x, z); if (deep > 20 && Math.hypot(x, z) > 108) lamps.push([x, 5 - deep, z]); } };
    const round = 84 * it.big; for (let k = 0; k < 22; k += 1) { const x = it.x + Math.sin((k / 22) * TURN) * round, z = it.z - Math.cos((k / 22) * TURN) * round; lamps.push([x, 5 - deepAt(x, z), z]); }
    line(0, 0, it.x, it.z, 0.16 * (hash(n, 5, 82) - 0.5)); const next = middles[n + 2]; if (next) line(it.x, it.z, next.x, next.z, 0.12);
  });
  return { trees, homes, lamps, spires };
};
// (How much light falls on the bottom at each place: wider the higher the light hangs.)
const lightMap = (lights, deepAt) => {
  const field = new Float32Array(FINE * FINE), step = (SPAN * 2) / FINE; for (const one of lights) { const wide = 9 + Math.max(0, one.y + deepAt(one.x, one.z)) * 0.75, much = one.much * Math.min(4, (one.big * one.big) / (wide * wide)), i0 = (one.x + SPAN) / step - 0.5, j0 = (one.z + SPAN) / step - 0.5, far = (wide * 2.6) / step + 1; for (let j = Math.max(0, Math.ceil(j0 - far)); j <= Math.min(FINE - 1, j0 + far); j += 1) for (let i = Math.max(0, Math.ceil(i0 - far)); i <= Math.min(FINE - 1, i0 + far); i += 1) field[j * FINE + i] += much * Math.exp((-((i - i0) ** 2 + (j - j0) ** 2) * step * step) / (wide * wide)); }
  const made = new Uint8Array(FINE * FINE * 4); field.forEach((v, n) => made.set([Math.round(255 * Math.sqrt(1 - Math.exp(-v * 0.55))), 0, 0, 255], n * 4)); const map = new DataTexture(made, FINE, FINE); map.minFilter = map.magFilter = LinearFilter; map.needsUpdate = true; return map;
};
// (A tower: grown like a horn shell, with floors of lit windows between its ribs. Its shape is one across and one high.)
const spireShape = () => { const at = [[0.0, 1.10], [0.02, 1.02], [0.10, 0.80], [0.22, 0.86], [0.34, 0.92], [0.46, 0.84], [0.60, 0.70], [0.72, 0.62], [0.82, 0.52], [0.90, 0.38], [0.95, 0.22], [1.0, 0.03]]; return new LatheGeometry(at.map(([y, r]) => new Vector2(r, y)), 16); };
const spireStuff = (tone, all, seaAt) => new ShaderMaterial({ uniforms: { tone: { value: tone }, grain: all.grain, seaAt }, vertexShader: "attribute vec2 its;varying vec3 w_,n_,p_;varying vec4 k_;void main(){float a=atan(position.z,position.x),rib=.5+.5*cos(a*8.+position.y*5.),big=length(instanceMatrix[0].xyz),tall=length(instanceMatrix[1].xyz);vec3 p=position;p.xz*=1.+.10*rib;p.x+=.16*sin(position.y*4.+its.x*6.)*position.y;vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);w_=w.xyz;n_=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(normal.x/big/big,normal.y/tall/tall,normal.z/big/big));p_=vec3(a*big,position.y*tall,rib);k_=vec4(its,tall,big);gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `${SEEN}uniform vec3 tone;uniform sampler2D grain;varying vec3 w_,n_,p_;varying vec4 k_;
float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+k_.x*91.)*43758.5453);}
void main(){vec3 n=normalize(n_);float y=p_.y/k_.z,a=texture2D(grain,vec2(p_.x*.02+k_.x,p_.y*.013)).r;
vec3 c=mix(vec3(.050,.072,.092),vec3(.15,.17,.20),a)*(.35+.65*p_.z);
// (Lit from above by what is left of the evening, and by the lamps at its foot.)
vec3 light=vec3(.05,.12,.17)*(.45+.55*n.y)+tone*(.55*exp(-p_.y*.045)*(1.-.4*n.y)+.05+.16*max(0.,dot(n,normalize(vec3(.5,.1,.25)))));
vec2 q=vec2(p_.x/2.3,p_.y/3.6),px=fwidth(q),i=floor(q),f=fract(q);float on=h_(i),floor_=h_(vec2(3.,i.y)),fine=smoothstep(.75,.25,max(px.x,px.y)),there=smoothstep(.03,.07,y)*smoothstep(.96,.90,y);
float pane=smoothstep(.08,.20,f.x)*smoothstep(.92,.80,f.x)*smoothstep(.18,.28,f.y)*smoothstep(.86,.76,f.y),lit=step(.50+.28*floor_-.16*k_.y,on);
vec3 room=mix(tone,vec3(1.,.86,.66),step(.80,h_(i+17.)))*(.45+1.3*h_(i+5.));float much=mix(.20,pane*lit,fine)*there*(.35+.65*smoothstep(.75,.25,p_.z));
float crown=smoothstep(.955,.985,y),band=smoothstep(.10,.0,abs(fract(y*5.+k_.x)-.5))*.0;c=c*light+room*much*.95+tone*crown*1.7;gl_FragColor=vec4(seenUnder(c,w_,cameraPosition),1.);}` });
const bottomStuff = (tone, map, all, seaAt) => new ShaderMaterial({ uniforms: { tone: { value: tone }, map: { value: map }, grain: all.grain, seconds: all.seconds, seaAt }, vertexShader: "varying vec3 at;varying vec3 w_;varying vec3 n_;void main(){at=position;n_=normal;vec4 w=modelMatrix*vec4(position,1.);w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `${SEEN}uniform vec3 tone;uniform sampler2D map,grain;uniform float seconds;varying vec3 at;varying vec3 w_;varying vec3 n_;
void main(){float m=texture2D(map,at.xz/${(SPAN * 2).toFixed(1)}+.5).r;m*=m;vec2 g=at.xz;float a=texture2D(grain,g*.0061).r*.5+texture2D(grain,g*.031).g*.3+texture2D(grain,g*.17).b*.2,steep=1.-normalize(n_).y;vec3 c=mix(vec3(.06,.10,.13),vec3(.20,.27,.28),smoothstep(.35,.65,a))*(1.-.5*smoothstep(.02,.25,steep));
c*=tone*(m*5.+.02)+vec3(.012,.026,.034)*exp(-max(0.,seaAt.x-w_.y)*.02);float there=smoothstep(3.,26.,seaAt.x-w_.y)*smoothstep(.95,.35,length(at.xz)/${SPAN.toFixed(1)});gl_FragColor=vec4(seenUnder(c,w_,cameraPosition)*there,there);}` });
// (The sea's skin over it: what the picture shows there, bent by the same waves that glitter on it, and the less of it the flatter he looks along the water.)
const skinStuff = (picture, all, map, tone) => new ShaderMaterial({ ...OVER, transparent: true, depthWrite: false, uniforms: { picture: { value: picture }, map: { value: map }, tone: { value: tone }, wide: { value: new Vector2(1, 1) }, seconds: all.seconds }, vertexShader: "varying vec3 w_,at,eye;void main(){vec4 w=modelMatrix*vec4(position,1.);w_=w.xyz;at=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vec4 v=viewMatrix*w;float l=length(v.xyz);v.xyz*=1.-min(2.,l*.003)/l;gl_Position=projectionMatrix*v;}", fragmentShader: `uniform sampler2D picture,map;uniform vec3 tone;uniform vec2 wide;uniform float seconds;varying vec3 w_,at,eye;
// (How the waves lean there: a few long ones across each other and small ones on them, each only as long as the picture can show it.)
vec2 leans_(vec2 g,float px_){vec2 s=vec2(0.);g+=6.*vec2(sin(g.y*.037+seconds*.11),sin(g.x*.031-seconds*.09))+2.2*vec2(sin(g.y*.131+1.),sin(g.x*.117+2.));float a=.35,l=33.;for(int i=0;i<8;i++){vec2 d=vec2(cos(a),sin(a));s+=d*cos(dot(g,d)*6.2832/l+seconds*7.8/sqrt(l)*.55+float(i)*1.7+.9*sin(dot(g,d.yx)*2.6/l+float(i)))*(.045+.02*float(i&1))*smoothstep(.26,.06,px_/l);a+=2.15+.37*float(i);l*=.66;}return s;}
void main(){vec3 v=cameraPosition-w_;float off=length(v),up=abs(v.y)/off;vec2 g=w_.xz;
vec2 s=leans_(g,max(length(dFdx(g)),length(dFdy(g))));
vec2 uv=gl_FragCoord.xy/wide,bent=s*vec2(.34,.40)*min(.075,7./off)*mix(.16,1.,smoothstep(.04,.45,up));// (The flatter he looks and the further it lies, the more water he looks through, and the softer it gets, until only its light is left.)
float soft_=3.1*smoothstep(.13,.035,up)*smoothstep(110.,420.,off)+.5;vec2 px=vec2(.0011,.0011*wide.x/wide.y)*exp2(soft_);vec4 c=vec4(0.);for(int i=0;i<7;i++){float a=float(i)*.8976+.3;vec2 o=i==6?vec2(0.):vec2(cos(float(i)*1.0472),sin(float(i)*1.0472));c+=textureLod(picture,uv+bent*(1.+.10*float(i-3))+px*o,soft_)*(i==6?.22:.13);}
// (The water itself is full of the city's light, and passes it on wherever a wave stands steep enough.)
vec3 to=eye-at;vec2 slant=to.xz/max(.02,abs(to.y))*46.;slant*=min(1.,130./max(1.,length(slant)));float lit_=textureLod(map,(at.xz-slant+s*40.)/${(SPAN * 2).toFixed(1)}+.5,0.).r;c.rgb+=tone*lit_*lit_*vec3(.10,.17,.17)*smoothstep(620.,220.,off)*(1.+clamp(s.x-s.y,-.35,.6)*2.6*smoothstep(900.,60.,off));
float through=1.-pow(1.-min(1.,up+.10),5.),glint=1.+clamp(s.x+s.y,-.3,.5)*2.2*smoothstep(700.,60.,off);float much=clamp(c.a,0.,1.)*through;float rim_=smoothstep(.96,.55,length(at.xz)/${SPAN.toFixed(1)});gl_FragColor=vec4(c.rgb*glint*through,much*.5)*rim_;
#include <tonemapping_fragment>
}` });
/** Where the other towns lie, in metres east and south of this one, each with its lights: they follow the edges of the deeps, in long bent chains. */
export const chains = () => {
  const spots = []; for (let n = 0; n < 15; n += 1) {
    let a = hash(n, 1, 71) * TURN; const off = 1500 + 21000 * hash(n, 2, 71) ** 1.35, way = (n / 15) * TURN + 0.5 * hash(n, 3, 71); let x = Math.sin(way) * off, z = -Math.cos(way) * off; const many = 9 + Math.floor(20 * hash(n, 4, 71)), size = 0.75 + 0.9 * hash(n, 5, 71);
    for (let k = 0; k < many; k += 1) { a += (hash(n, k, 72) - 0.5) * 0.9; const step = (90 + 190 * hash(n, k, 73)) * size; x += Math.sin(a) * step; z -= Math.cos(a) * step; if (Math.hypot(x, z) < 1100) continue; spots.push({ x, z, big: (34 + 120 * hash(n, k, 74) ** 3) * size, much: 0.45 + 0.85 * hash(n, k, 75) }); if (hash(n, k, 76) > 0.55) spots.push({ x: x + 60 * (hash(n, k, 77) - 0.5) * 3, z: z + 60 * (hash(n, k, 78) - 0.5) * 3, big: 24 * size, much: 0.8 }); }
  }
  return spots;
};
/** `all`: what the rest of the picture is drawn with (scene.js); `heights`: open/height.js; `theme`. It is made a piece at a time, so that the game goes on meanwhile. Put `group` in the scene and say with `from({ site })` where everything is counted from (land/way.js siteOn). */
export const createDrownedTown = function* (all, heights, theme) {
  const its = theme.isle, group = new Group(), town = new Group(), below = new Scene(), under = new Group(), seaAt = { value: new Vector4(0, 0, 0, 0) }, held = [], lights = [], put = new Matrix4(), here = V(0, -1e9, 0), tone = new Color("#7cd8f5"); below.matrixWorldAutoUpdate = false; below.add(under);
  const first = heights.isles.all[0], deepAt = (x, z) => { const e = its.town[0] + x, s = its.town[1] + z, [a, b, c] = [0, 1, 2].map((k) => first.up[k] + (first.east[k] * e + first.south[k] * s) / heights.radius), l = Math.hypot(a, b, c), found = heights.isles.at(a / l, b / l, c / l, 6); return found ? Math.max(0.2, -found.high + 150 * found.far) : 700; };
  const stuff = createStuff({ ...all, day: { value: 0.25 }, seaAt }, { extra: { ...NAIUN, key: "deep-under", head: `${NAIUN.head}${SEEN}`, kinds: `${NAIUN.kinds}\nglow*=2.6;c*=1.3;`, seen: "seenUnder" } }); held.push(stuff);
  const add = (shape, rows = null) => { const mesh = rows ? new InstancedMesh(shape, stuff, rows.length) : new Mesh(shape, stuff); mesh.frustumCulled = false; if (rows) rows.forEach((one, n) => mesh.setMatrixAt(n, put.makeRotationY(-one.turn).scale(V(one.s || 1, one.s || 1, one.s || 1)).setPosition(one.x, one.y || 0, one.z))); under.add(mesh); held.push(shape); return mesh; };
  const lit = (from, one) => { const k = one.s || 1, c = Math.cos(-one.turn) * k, s = Math.sin(-one.turn) * k; for (const shine of from) lights.push({ big: shine.big * k, much: shine.much, x: one.x + shine.x * c + shine.z * s, y: shine.y * k + (one.y || 0), z: one.z - shine.x * s + shine.z * c }); };
  // (The town itself, at the depth it lies in; and the rest of the city.)
  const down = (one) => ({ ...one, y: -its.floor }), more = quarters(deepAt), near = BEYOND.filter(({ x, z }) => Math.hypot(x, z) < 205 && deepAt(x, z) > its.floor - 9);
  yield; { const made = yield* cityInSteps(1.05); yield; const mesh = add(coarse(made.shapes, 0.8)); mesh.position.y = -its.floor; lit(made.lights, { x: 0, y: -its.floor, z: 0, turn: 0 }); }
  for (let kind = 0; kind < 3; kind += 1) { yield; const [made] = smallTrees(1, true, kind); for (const [rows, cell] of [[[...TREES, ...near].map(down), 0.9], [more.trees, 3.4]]) { const some = rows.filter((one) => one.kind === kind); if (!some.length) continue; yield; add(coarse(made.shapes, cell), some); for (const one of some) lit(made.lights, one); } }
  yield; { const made = groundHome(0.4, true); yield; for (const [rows, cell] of [[HOMES.map(down), 0.7], [more.homes, 2.6]]) { add(coarse(made.shapes, cell), rows); for (const one of rows) lit(made.lights, one); } } { const made = lampStalk(true); add(made.shapes[0], STALKS.map(down)); for (const one of STALKS.map(down)) lit(made.lights, one); }
  yield; { const shape = spireShape(), made = spireStuff(tone, all, seaAt), rows = more.spires, its_ = new Float32Array(rows.length * 2), mesh = new InstancedMesh(shape, made, rows.length); rows.forEach((one, n) => { mesh.setMatrixAt(n, put.makeRotationY(one.turn).scale(V(one.r, one.tall, one.r)).setPosition(one.x, one.y, one.z)); its_[n * 2] = one.luck; its_[n * 2 + 1] = hash(n, 1, 90); lights.push({ x: one.x, y: one.y + one.tall * 0.98, z: one.z, big: 9, much: 0.8 }, { x: one.x, y: one.y + one.tall * 0.45, z: one.z, big: 34, much: 0.55 }, { x: one.x, y: one.y + 6, z: one.z, big: 24, much: 0.9 }); }); shape.setAttribute("its", new InstancedBufferAttribute(its_, 2)); mesh.frustumCulled = false; under.add(mesh); held.push(shape, made, mesh); }
  for (const [x, y, z] of more.lamps) lights.push({ x, y, z, big: 7, much: 0.9 });
  const shine = (rows, made, order, into) => { const card = new PlaneGeometry(2, 2), spot = new Float32Array(rows.length * 4), bright = new Float32Array(rows.length); rows.forEach((one, n) => { spot.set([one.x, one.y, one.z, one.big], n * 4); bright[n] = one.much; }); card.setAttribute("spot", new InstancedBufferAttribute(spot, 4)); card.setAttribute("bright", new InstancedBufferAttribute(bright, 1)); const mesh = new InstancedMesh(card, made, rows.length); mesh.frustumCulled = false; mesh.renderOrder = order; into.add(mesh); held.push(card, made, mesh); };
  shine(chains().map((one) => ({ ...one, y: 0.5 - (one.x * one.x + one.z * one.z) / (2 * heights.radius) })), flatStuff(tone), 6, town); shine(lights, shineStuff(tone, seaAt), 3, under);
  yield; const light = lightMap(lights, deepAt); held.push(light);
  yield; { const flat = new PlaneGeometry(SPAN * 2, SPAN * 2, CUTS, CUTS).rotateX(-Math.PI / 2), at = flat.attributes.position; for (let n = 0; n < at.count; n += 1) at.setY(n, -deepAt(at.getX(n), at.getZ(n))); flat.computeVertexNormals(); const made = bottomStuff(tone, light, all, seaAt), mesh = new Mesh(flat, made); mesh.frustumCulled = false; under.add(mesh); held.push(flat, made); }
  { const from = new HemisphereLight("#7fd0f0", "#0a3040", 0.9), key = new DirectionalLight("#9fdcff", 0.5); key.position.set(-0.4, 1, 0.3); below.add(from, key); below.updateMatrixWorld(true); }
  // The picture of it, taken each time just before the skin of the sea is drawn.
  const picture = new WebGLRenderTarget(8, 8, { type: HalfFloatType, samples: 0, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), skin = new PlaneGeometry(SPAN * 2, SPAN * 2, 24, 24).rotateX(-Math.PI / 2), size = new Vector2(), clear = new Color(), look = skinStuff(picture.texture, all, light, tone); { const at = skin.attributes.position; for (let n = 0; n < at.count; n += 1) at.setY(n, 0.2 - (at.getX(n) ** 2 + at.getZ(n) ** 2) / (2 * heights.radius)); }
  const top = new Mesh(skin, look); top.renderOrder = 7; top.frustumCulled = false; town.add(top); held.push(picture, skin, look);
  top.onBeforeRender = (renderer, _, camera) => {
    const into = renderer.getRenderTarget(); if (into) size.set(into.width, into.height); else renderer.getDrawingBufferSize(size); look.uniforms.wide.value.copy(size); if (size.x < 32) return; const x = Math.ceil(size.x / 2), y = Math.ceil(size.y / 2); if (picture.width !== x || picture.height !== y) picture.setSize(x, y);
    const alpha = renderer.getClearAlpha(), was = renderer.autoClear, shadows = renderer.shadowMap.autoUpdate; renderer.getClearColor(clear); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(picture); renderer.setClearColor(0x000000, 0); renderer.autoClear = true; renderer.render(below, camera); renderer.autoClear = was; renderer.setClearColor(clear, alpha); renderer.shadowMap.autoUpdate = shadows; renderer.setRenderTarget(into);
  };
  // (And the black columns on the shore, which stand where he walks.)
  const landAt = (e, s) => { const [a, b, c] = [0, 1, 2].map((k) => first.up[k] + (first.east[k] * e + first.south[k] * s) / heights.radius), l = Math.hypot(a, b, c); return heights.isles.at(a / l, b / l, c / l, 1) || { high: -200, out: 9999 }; };
  yield; const shore = yield* createColumns(all, landAt), ways = { e: V(1), s: V(0, 0, 1), at: V() }, own = (x, z) => [(x - ways.at.x) * ways.e.x + (z - ways.at.z) * ways.e.z, (x - ways.at.x) * ways.s.x + (z - ways.at.z) * ways.s.z]; held.push(shore);
  // (What shines up from the town falls on the rocks too.)
  { const up = new PointLight("#5fd0ff", 58, 900, 1); up.position.set(its.town[0] + 60, 26, its.town[1]); shore.group.add(up); }
  group.add(town, shore.group);
  return {
    group, ready: true,
    from({ site }) {
      const back = site.turn.clone().invert(), it = heights.isles.nearest(...V(0, 1, 0).applyQuaternion(site.turn)), [y, e, s] = [it.up, it.east, it.south].map((way) => V(...way).applyQuaternion(back));
      here.copy(y).multiplyScalar(heights.radius + heights.sea).addScaledVector(e, its.town[0]).addScaledVector(s, its.town[1]).y -= site.radius; seaAt.value.x = here.y; group.visible = here.length() < 60000 && y.y > 0;
      for (const one of [town, under]) { one.position.copy(here); one.quaternion.setFromRotationMatrix(put.makeBasis(e, y, s)); one.updateMatrixWorld(true); }
      ways.e.copy(e); ways.s.copy(s); ways.at.copy(y).multiplyScalar(heights.radius + heights.sea).y -= site.radius; shore.group.position.copy(ways.at); shore.group.quaternion.copy(town.quaternion); shore.group.updateMatrixWorld(true); shore.group.visible = ways.at.length() < 9000;
    },
    /** (The city lies under water: only the columns are in anybody's way.) */
    stands: (x, z) => shore.stands(...own(x, z)),
    clear(x, z, size = 0.35) { const [e, s] = own(x, z), to = shore.clear(e, s, size); return to ? { x: x + ways.e.x * to[0] + ways.s.x * to[1], z: z + ways.e.z * to[0] + ways.s.z * to[1] } : { x, z }; },
    dispose() { for (const one of held) one.dispose(); },
  };
};
