/*! Open Historia — made worlds: shops one looks into from the street © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shaped and lit beforehand (scripts/space-age/made-worlds/inside/), so that they cost no lamp and no shadow: near him a shop is all there; further off its front stands before one flat pane with a picture and how deep
// everything in it lies; far off front and room are one such pane. A shop is a kind and stands as often as one likes; which stand where is the world's (`insides` in its description: { folder, bright, units: [[shop, x, z, turn], …], cars: [shape, …] }; x, z: the middle of its front).
// `halls`: rooms as wide as a house, [[name, x, z, turn, how much its floor mirrors (0 to 1, or nothing)], …] (x, z: their own middle): all there as far as one sees into them, behind a front that is the street's own.
// `homes`: whole houses, outside and inside, [[name, x, z, turn, how high they stand (or nothing: 0)], …] (x, z: their own middle): all there until `box.near`; after that the street's own kit has a simple one (kitHomes.js). One may have only its inside here, and its outside all from the kit (kitLissCottages.js).
// `cars`: what is made the same way but goes along the city's lanes (city.js): near him it is drawn in place of the simple shape of that name. Its doors open on the side of `quay`, [x, z], the way from the line to where one waits.
import { BufferAttribute, DataArrayTexture, Group, InstancedBufferAttribute, InstancedBufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, SRGBColorSpace, Texture, UnsignedByteType, Vector2, Vector3, Vector4 } from "three";
import { plainerRoom } from "./plainRoom.js";
import { drawsAs, TRUE, WET } from "./seen.js";
import { openFile } from "./squeezed.js";
import { noted, PARTS } from "../look.js";
import { FINE_HEAD } from "../fine.js";
import { BEAT } from "../doings/music.js";

/** Until where a shop is all there, until where its front is, and until where one sees it at all: metres. */
export const NEAR = 26, FRONT = 44, SEEN = 270;
/** And until where a hall is mirrored in its own floor, from its middle. */
const BELOW = 30;
/** What a shop's smooth things mirror: its walls, and from where they were seen; and how many carriages can be near him at once. */
const BOX = { lo: [-4.65, 0, 1.85], hi: [4.65, 4.3, 10.2], mid: [0, 1.75, 5.6] }, CARS = 6;
const RANGE = "6.", DEEP = "8.9", BACK = "7.", PANES = { seen: [1.94, 4.94, 3.98], whole: [1.35, 5, 4.94] };
const PUT = "attribute vec4 stood;uniform vec3 eye;uniform float seconds,under,raised;varying vec3 vAt,vIn,vEye;varying vec2 vTurn;varying float vOff,vShop;void put_(vec3 p){vIn=p;vTurn=vec2(cos(stood.z),sin(stood.z));vShop=stood.w;vAt=vec3(vTurn.x*p.x-vTurn.y*p.z+stood.x,p.y+raised*stood.w,vTurn.y*p.x+vTurn.x*p.z+stood.y);vec3 e=eye-vec3(stood.x,raised*stood.w,stood.y);if(under>.5){vAt.y=-vAt.y;e.y=-e.y;}vEye=vec3(vTurn.x*e.x+vTurn.y*e.z,e.y,-vTurn.y*e.x+vTurn.x*e.z);vOff=length(e.xz);gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}";
const VERTEX = `attribute vec4 at;attribute vec3 way;uniform vec4 moves[32];uniform vec3 doors;uniform float grain_;attribute vec2 on,lay;attribute vec4 dye,how,light;varying vec3 vWay,vDye;varying vec4 vHow,vLight;varying vec2 vOn,vLay;varying float vShow;${PUT}
// (What floats: it turns round its own spot and goes gently up and down; what takes turns with others is there only in its turn. The leaves of a train's doors slide apart on the side of the quay: doors: how far, 0 to 1, and where that side is, x, z.)
void main(){vec3 p=at.xyz/grain_,w=way;vShow=1.;int m=int(at.w+.5);if(m>0){vec4 a=moves[m*2-2],b=moves[m*2-1];float t=seconds*a.z,c=cos(t),s=sin(t);vec2 q=p.xz-a.xy;p.xz=a.xy+vec2(c*q.x-s*q.y,s*q.x+c*q.y);w.xz=vec2(c*w.x-s*w.z,s*w.x+c*w.z);p.y+=a.w*sin(seconds*.8+b.x);if(b.w!=0.&&(cos(stood.z)*doors.y+sin(stood.z)*doors.z)*a.x>0.){p.x+=sign(a.x)*.05*smoothstep(0.,.25,doors.x);p.z+=b.w*smoothstep(.12,1.,doors.x);}if(b.z>0.){float u=mod(seconds/8.,b.z)-b.y;vShow=smoothstep(0.,.08,u)*smoothstep(1.,.92,u);if(vShow<=0.)p=vec3(0.,-9.,0.);}}put_(p);vWay=w;vOn=on*(floor((how.z*255.+.5)/32.)==2.?1.:32.);vDye=dye.rgb*dye.rgb;vHow=vec4(how.xy,how.z*255.,how.w);vLight=light;vLay=lay;}`;
// (Which dots a thing keeps while it changes into another: comes between `from_`, goes between `to_`, metres. And under the water nothing is drawn for its mirror.)
const HEAD = `precision highp float;varying vec3 vAt,vIn,vEye;varying vec2 vTurn;varying float vOff,vShop;uniform vec2 from_,to_;uniform float bright;${PARTS.air}${FINE_HEAD}
void fade_(){float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(from_.y>0.&&d>=smoothstep(from_.x,from_.y,vOff))discard;if(d<smoothstep(to_.x,to_.y,vOff))discard;
#ifdef FINE
if(vAt.y<mfOver)discard;
#endif
}
vec3 out_(vec3 v){return vec3(vTurn.x*v.x-vTurn.y*v.z,v.y,vTurn.y*v.x+vTurn.x*v.z);}
// (What stands around in the street, as smooth or rough things show it. Its picture is small: on a wide front, however smooth, it is shown soft.)
vec3 street_(vec3 r,float rough){
#ifdef FINE
return mfSeen(r,rough);
#else
return skyAt(vec3(r.x,abs(r.y),r.z))*.5;
#endif
}`;
const FRAGMENT = `${HEAD}varying vec3 vWay,vDye;varying vec4 vHow,vLight;varying vec2 vOn,vLay;varying float vShow;uniform sampler2D painted,laid,around;uniform float clear,outer,airy;uniform vec3 pale,low,high_,middle,dance,inlaid;uniform float under,wet;
// (pale: what his lamps are made whiter by; airy: how much of the evening comes in at the windows, 1 as in a shop and on all that stands outside: both from the file's box.)
// (What the room throws back: the look goes on to its walls, and there one sees what was seen from its middle.)
vec3 room_(vec3 r,float rough){vec3 lo=low,hi=high_,p=clamp(vIn,lo+.02,hi-.02),k=max((lo-p)/r,(hi-p)/r),d=normalize(p+r*min(k.x,min(k.y,k.z))-middle);vec3 c=textureLod(around,vec2(.5+atan(-d.x,d.z)/6.28318,acos(clamp(d.y,-1.,1.))/3.14159),rough*5.5+min(1.,rough*5.)*log2(float(textureSize(around,0).x)/256.)).rgb;return c*c*8.*pale;}
// (wet: how much a hall's floor shows of the hall itself, which is drawn once more upside down under it, "under"; from further off only its shine is left. inlaid: x, z and how wide: there the floor has another laid into it, which would else show this one too.)
void main(){fade_();if(under>.5?vIn.y<.03:vIn.y<.004&&length(vIn.xz-inlaid.xy)<inlaid.z)discard;float shine=wet*(1.-under)*step(vIn.y,.025)*step(vHow.x,.1)*step(low.z,vIn.z)*step(.9,vWay.y)*(1.-smoothstep(23.,27.,vOff));vec3 look=normalize(vIn-vEye),n=normalize(vWay),c=vDye;if(dot(n,look)>0.)n=-n;float kind=floor((vHow.z+.5)/32.),skin=mod(floor(vHow.z+.5),32.)-1.,rough=vHow.x,metal=vHow.y,a=1.;
if(kind==4.){c*=.06+.95*pow(1.-abs(dot(n,look)),1.5);if(vHow.w>.5)c=vDye*texture2D(painted,vOn).rgb;c*=(.78+.22*sin(vIn.y*330.-seconds*5.))*(1.+.8*pow(max(0.,sin(vIn.y*2.1-seconds*.9)),30.))*bright*vShow;a=clamp(max(c.r,max(c.g,c.b))*.8,.001,.85);c/=a;}
else if(clear>.5){float f=.04+.96*pow(1.-abs(dot(n,look)),5.);vec3 r=reflect(look,n);a=clamp(f+.05,0.,1.);c=((outer>.5?street_(out_(r),.05):room_(r,.05)*bright)*f+vDye*.012)/a;}
else{vec4 p=kind==2.?texture2D(painted,vOn):vec4(1.);
if(kind==1.||(kind==2.&&vHow.w>.5))c*=p.rgb*pale*vLight.x*16.*bright*(kind==2.?1.+1.1*pow(max(0.,sin(vIn.y*1.9+seconds*.7)),40.):1.);
else{vec4 l=vLight*vLight;if(vLay.x>0.){vec3 q=texture2D(laid,vec2(vLay.x*.5,vLay.y)).rgb,w=texture2D(laid,vec2(vLay.x*.5+.5,vLay.y)).rgb;l=vec4(q*q,w.g*w.g);}c*=p.rgb;metal=max(metal,1.-p.a);rough=mix(rough,.25,1.-p.a);
if(skin>=0.){vec4 s=texture(skins,vec3(vOn,skin))-.5;float k=vHow.w*smoothstep(26.,3.,vOff);c*=1.+s.b*vHow.w*1.7;vec3 px=dFdx(vIn),py=dFdy(vIn);vec2 ux=dFdx(vOn),uy=dFdy(vOn);vec3 q1=cross(py,n),q0=cross(n,px),T=q1*ux.x+q0*uy.x,B=q1*ux.y+q0*uy.y;float m=max(dot(T,T),dot(B,B));if(m>0.)n=normalize(n+(T*s.r+B*s.g)/sqrt(m)*.7*k);rough=clamp(rough+s.b*.3*k,.05,1.);}
vec3 r=reflect(look,n),F=mix(vec3(.04),c,metal),got=l.rgb*pale*${RANGE}*bright+l.a*mix(rim,top,.4)*mix(1.4,.35*airy,lamps),seen;F+=(max(vec3(1.-rough),F)-F)*pow(1.-max(-dot(n,look),0.),5.);
if(kind==2.&&vHow.w>.2)got+=vec3(.25,.85,.85)*(netted(vIn.xy*.16+vec2(seconds*.012,-seconds*.02))+.6*netted(vIn.xy*.09-vec2(seconds*.009,seconds*.015)))*bright*.55;
// (Where they dance: three coloured lamps that go round over the floor and beat with the music, doings/music.js.)
if(dance.z>0.)for(int k=0;k<3;k++){float q=seconds*.2+float(k)*2.0944;vec3 to=vec3(dance.x+cos(q)*dance.z,4.6,dance.y+sin(q)*dance.z)-vIn;float o=dot(to,to);got+=(k==0?vec3(1.5,.62,.16):k==1?vec3(.10,1.1,1.25):vec3(.16,1.05,.62))*(.25+exp(-fract(seconds/${BEAT.toFixed(2)})*3.6))*max(0.,dot(n,to)/sqrt(o)*.8+.2)*5./(4.+o*.35);}
if(outer>.5&&(n.z<.3||outer>1.5)){vec3 w=out_(n);got+=mfLamps(vAt,w)+street_(w,.93)*.35;seen=street_(out_(r),max(rough,.5-.4*metal));}else seen=room_(r,rough)*bright*clamp(dot(l.rgb,vec3(4.))+mix(.12,.5,metal),0.,1.);seen+=got*metal*.9;
if(shine>0.&&metal<.5){a=1.-shine*(.22+.78*pow(1.-max(-dot(n,look),0.),4.));seen*=0.;}c=c*(1.-metal)*got+seen*F;}}
gl_FragColor=vec4(shown(hazed(c,vAt)),a);
#include <colorspace_fragment>
}`;
const FLAT = `uniform vec3 pane;${PUT}void main(){put_(vec3(position.x*pane.y,position.y*pane.z,pane.x));}`;
// (One flat pane: the look goes on behind it, step by step, until it is deeper than what lies there. Never at more than a certain slant: the picture knows only what one sees from the front, and things would tear.)
const BEHIND = `${HEAD}uniform vec3 pane;uniform sampler2DArray seen;
vec2 on_(vec3 q){vec2 p=(q.xy-vec2(0.,pane.z*.5))*${BACK}/(${BACK}+q.z-pane.x);return vec2(.5-p.x/(2.*pane.y),.5-p.y/pane.z);}
float deep_(vec2 u){ivec2 m=textureSize(seen,0).xy;return texelFetch(seen,ivec3(clamp(int(u.x*float(m.x)),1,m.x-2),m.y/2+clamp(int(u.y*float(m.y/2)),1,m.y/2-2),int(vShop+.5)),0).r;}
void main(){fade_();vec3 d=normalize(vIn-vEye);if(d.z<.02)discard;vec3 go=vec3(d.xy/d.z,1.);go.xy*=min(1.,.7/max(length(go.xy),1e-3));go*=${DEEP};vec2 u=on_(vIn),gx=dFdx(u)*vec2(1.,.5),gy=dFdy(u)*vec2(1.,.5);float a=0.,b=1.;
// (What stands in the way is taken for no more than so thick: behind it the room goes on. If the look comes out nowhere, it is the last that was seen that far in.)
for(int i=1;i<=36;i++){float t=float(i)/36.,z=deep_(on_(vIn+go*t));if(z<=t&&t-z<.075){b=t;break;}a=t;}
if(b-a<.05)for(int i=0;i<4;i++){float t=(a+b)*.5;if(deep_(on_(vIn+go*t))<=t)b=t;else a=t;}
u=on_(vIn+go*b);vec3 c=textureGrad(seen,vec3(clamp(u.x,.001,.999),clamp(u.y,.004,.99)*.5,vShop),gx,gy).rgb;gl_FragColor=vec4(shown(hazed(c*c*${RANGE}*bright,vAt)),1.);
#include <colorspace_fragment>
}`;

const pictured = async (url) => createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
const flat = (bitmap, more = {}) => { const t = new Texture(bitmap); t.flipY = false; t.premultiplyAlpha = false; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; Object.assign(t, more); t.needsUpdate = true; return t; };
/** Several pictures of one size, one over the other. */
const heaped = (bitmaps) => { const { width: w, height: h } = bitmaps[0], data = new Uint8Array(w * h * 4 * bitmaps.length), c = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true }); bitmaps.forEach((one, n) => { c.drawImage(one, 0, 0); data.set(c.getImageData(0, 0, w, h).data, n * w * h * 4); one.close(); }); const t = new DataArrayTexture(data, w, h, bitmaps.length); t.format = RGBAFormat; t.type = UnsignedByteType; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
/** One part of a shop's file as the points the graphics card reads: 32 bytes each (bake.py `packed`). */
const pointsOf = (buffer, from, [at, many, index, count]) => {
  const g = new InstancedBufferGeometry(), kinds = new Map(), as = (Type) => { if (!kinds.has(Type)) kinds.set(Type, new InterleavedBuffer(new Type(buffer, from + at, (many * 32) / Type.BYTES_PER_ELEMENT), 32 / Type.BYTES_PER_ELEMENT)); return kinds.get(Type); }, put = (name, Type, size, byte, even) => g.setAttribute(name, new InterleavedBufferAttribute(as(Type), size, byte / Type.BYTES_PER_ELEMENT, even));
  put("at", Int16Array, 4, 0, false); put("way", Int8Array, 3, 8, true); put("on", Uint16Array, 2, 12, true); put("dye", Uint8Array, 4, 16, true); put("how", Uint8Array, 4, 20, true); put("lay", Uint16Array, 2, 24, true); put("light", Uint8Array, 4, 28, true); g.setIndex(new BufferAttribute(new Uint32Array(buffer, from + index, count), 1)); return g;
};
/** The same shape once more, to stand in other places. */
const again = (shape) => { const g = new InstancedBufferGeometry(); for (const [name, one] of Object.entries(shape.attributes)) if (name !== "stood") g.setAttribute(name, one); g.setIndex(shape.index); return g; };
/** Whether the water can show a room that stands there ([x, z, turn, how high], `box`: from where to where it reaches, metres) to who looks from `eye`: `sheet` = { at, over, water }, the water, how high and where it lies. */
export const waterShows = ([x, z, turn, high = 0], { lo, hi }, eye, { at, over, water: where = over }) => {
  if (!where) return true; const c = Math.cos(turn), s = Math.sin(turn), up = eye.y - at, all = [Infinity, Infinity, -Infinity, -Infinity], WAVES = 3;
  for (const u of [lo[0], hi[0]]) for (const v of [lo[2], hi[2]]) for (const y of [lo[1], hi[1]]) { const k = up / (up + Math.max(0.01, y + high - at)), px = eye.x + (c * u - s * v + x - eye.x) * k, pz = eye.z + (s * u + c * v + z - eye.z) * k; all[0] = Math.min(all[0], px); all[1] = Math.min(all[1], pz); all[2] = Math.max(all[2], px); all[3] = Math.max(all[3], pz); }
  return all[0] - WAVES < where[2] && all[2] + WAVES > where[0] && all[1] - WAVES < where[3] && all[3] + WAVES > where[1];
};
/** A list that says where something stands: x, z, turn, which shop (a home: how high). */
const listOf = (most) => new InstancedBufferAttribute(new Float32Array(Math.max(1, most) * 4), 4).setUsage(35048);

export const createInsides = ({ say, all, base = "/", noted, ask = null }) => {
  const { folder, units, bright = 1, cars = [], halls = [], homes = [], quay = [0, 0] } = say, doors = { value: new Vector3(0, ...quay) }, fixed = [...new Set(units.map(([name]) => name))], open = [...new Set(halls.map(([name]) => name))], whole = [...new Set(homes.map(([name]) => name))], names = [...fixed, ...open, ...whole, ...cars], group = new Group(), held = [], solids = [], at = (file) => `${base}${folder}${file}`; let gone = false, last = null, wet_ = false;
  const look = (own, more) => { const m = noted(new ShaderMaterial({ side: 2, toneMapped: false, uniforms: { ...all, bright: { value: bright }, under: { value: 0 }, raised: { value: 0 }, wet: { value: 0 }, from_: { value: new Vector2() }, to_: { value: new Vector2() }, ...own }, ...more }), all); held.push(m); return m; }, flatly = (pane, seen, from, to) => look({ pane: { value: new Vector3(...pane) }, seen: { value: seen }, from_: { value: new Vector2(...from) }, to_: { value: new Vector2(...to) } }, { vertexShader: FLAT, fragmentShader: BEHIND });
  const near = [NEAR - 4, NEAR], front = [FRONT - 8, FRONT], seen = [SEEN - 20, SEEN], put = (g, m, stood, order = 0) => { g.setAttribute("stood", stood); g.instanceCount = 0; const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = order; group.add(mesh); held.push(g); return mesh; };
  const plain = async (...what) => (ask ? ask(["room", ...what], -1) : plainerRoom(...what));
  /** All of it is fetched and laid out before he walks: nothing is made as he comes near. */
  const loaded = (async () => {
    const [sheet, ...shops] = await Promise.all([pictured(at("art.webp")), ...names.map((name) => Promise.all([fetch(at(`${name}.bin`)).then((got) => got.arrayBuffer()).then(openFile), ...["light", "round", ...(fixed.includes(name) ? ["seen", "whole"] : [])].map((one) => pictured(at(`${name}-${one}.webp`)))]))]); if (gone) return; const painted = flat(sheet, { colorSpace: SRGBColorSpace }); held.push(painted);
    // (And beside the page: in which plainer orders each part may be drawn from further off, seen.js.)
    const waits = []; shops.forEach(([file, light, round], n) => {
      const { head: { parts, moves = [], box = BOX }, body, from } = file, moved = { value: Array.from({ length: 32 }, (_, m) => new Vector4(...(moves[m >> 1] || [0, 0, 0, 0, 0, 0, 0, 0]).slice(m % 2 ? 4 : 0, m % 2 ? 8 : 4))) }, laid = flat(light, { generateMipmaps: false, minFilter: LinearFilter }), around = flat(round), car = cars.includes(names[n]), many = car ? CARS : [...units, ...halls, ...homes].filter(([name]) => name === names[n]).length, it = { rooms: listOf(many), fronts: listOf(many), below: listOf(many), inside: [], outside: [], under: [], near: box.near, box }, wet = halls.find(([name]) => name === names[n])?.[4] || 0; held.push(laid, around);
      for (const [part, own] of Object.entries(parts)) { const outer = part.startsWith("front"), clear = part.endsWith("Glass"); const drawn = (under) => look({ moves: moved, doors, grain_: { value: box.grain || 2048 }, bright: { value: bright * (box.bright || box.dim || 1) }, painted: { value: painted }, laid: { value: laid }, around: { value: around }, clear: { value: clear ? 1 : 0 }, pale: { value: new Vector3(...(box.pale || [1, 1, 1])) }, airy: { value: outer ? 1 : box.airy || 1 }, outer: { value: outer ? (car || whole.includes(names[n]) ? 2 : 1) : 0 }, low: { value: new Vector3(...box.lo) }, high_: { value: new Vector3(...box.hi) }, middle: { value: new Vector3(...box.mid) }, dance: { value: new Vector3(...(box.dance || [0, 0, 0])) }, inlaid: { value: new Vector3(...(box.inlaid || [0, 0, 0])) }, to_: { value: new Vector2(...(under ? [BELOW - 3, BELOW] : box.near || (outer ? front : near))) }, under: { value: under }, raised: { value: whole.includes(names[n]) ? 1 : 0 }, wet: { value: wet } }, { vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: clear || (wet > 0 && !under), depthWrite: !clear }), shape = pointsOf(body, from, own);
        const meshes = [put(shape, drawn(0), outer ? it.fronts : it.rooms, clear ? (outer ? 2 : 1) : 0)]; (outer ? it.outside : it.inside).push(shape); if (wet) { meshes.push(put(again(shape), drawn(1), it.below, clear ? -1 : 0)); it.under.push(meshes[1].geometry); }
        waits.push(plain(body.slice(from + own[0], from + own[0] + own[1] * 32), new Uint32Array(body.slice(from + own[2], from + own[2] + own[3] * 4)), box.grain || 2048).then(({ rows, steps, lo, hi }) => { if (gone) return; const index = new BufferAttribute(rows.index, 1); meshes.forEach((mesh, k) => { mesh.geometry.setIndex(index); drawsAs(mesh, { lo, hi, steps, front: !car && !whole.includes(names[n]), over: k > 0, raised: whole.includes(names[n]) }, () => (wet_ ? WET : TRUE)); }); })); } solids.push(it);
    }); await Promise.all(waits); if (gone) return;
    const panes = (fixed.length ? [[PANES.seen, 3, near, front], [PANES.whole, 4, front, seen]] : []).map(([pane, which, from, to]) => { const g = new InstancedBufferGeometry(), stood = listOf(units.length), pictures = heaped(shops.slice(0, fixed.length).map((shop) => shop[which])); held.push(pictures); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return { mesh: put(g, flatly(pane, pictures, from, to), stood), g, stood }; }); solids.panes = panes; last = null;
  })();
  const fill = (list, shapes, rows) => { rows.forEach((row, n) => list.array.set(row, n * 4)); list.needsUpdate = true; for (const g of shapes) g.instanceCount = g.userData.many = rows.length; };
  return {
    group, ready: () => loaded,
    /** Which of them are drawn how, from where he is and where he looks (`way`: x, z). */
    step(eye, way) {
      if (!solids.panes || (last && Math.hypot(last[0] - eye.x, last[1] - eye.z) < 0.3 && last[2] * way.x + last[3] * way.z > 0.999)) return; last = [eye.x, eye.z, way.x, way.z]; const lists = solids.map(() => [[], [], []]), panes = [[], []];
      for (const [name, x, z, turn] of units) { const dx = x - eye.x, dz = z - eye.z, off = Math.hypot(dx, dz), n = names.indexOf(name), row = [x, z, turn, n]; if (off > SEEN) continue; const ahead = dx * way.x + dz * way.z > -12; if (ahead && off < NEAR) lists[n][0].push(row); if (ahead && off < FRONT) lists[n][1].push(row); if (off > NEAR - 4 && off < FRONT) panes[0].push(row); panes[1].push(row); }
      for (const [name, x, z, turn] of halls) { const dx = x - eye.x, dz = z - eye.z, n = names.indexOf(name); if (dx * way.x + dz * way.z > -14 && Math.hypot(dx, dz) < solids[n].near[1]) { lists[n][0].push([x, z, turn, n]); if (Math.hypot(dx, dz) < BELOW) lists[n][2].push([x, z, turn, n]); } }
      for (const [name, x, z, turn, y = 0] of homes) { const dx = x - eye.x, dz = z - eye.z, n = names.indexOf(name); if (dx * way.x + dz * way.z > -22 && Math.hypot(dx, dz) < solids[n].near[1]) for (const list of lists[n]) list.push([x, z, turn, y]); }
      solids.forEach((it, n) => { if (n < names.length - cars.length) { fill(it.rooms, it.inside, lists[n][0]); fill(it.below, it.under, lists[n][2]); } if (n < fixed.length || whole.includes(names[n])) fill(it.fronts, it.outside, lists[n][1]); }); solids.panes.forEach(({ g, stood }, n) => fill(stood, [g], panes[n]));
    },
    /** How far the doors of the trains are open, 0 to 1. */ opens(k) { doors.value.x = k; },
    /** What goes along a lane, as the lanes give it (city.js, `row` numbers each): those near him are drawn here, and are taken out of the list the simple shape is drawn from. */
    goes(name, list, many, row, eye) { const it = solids[names.indexOf(name)]; if (!it || !cars.includes(name) || !solids.panes) return; const [close, gone_] = it.near, here = []; for (let o = 0; o < many * row && here.length < CARS; o += row) { if (!list[o + 4]) continue; const off = Math.hypot(list[o] - eye.x, list[o + 2] - eye.z); if (off > gone_) continue; here.push([list[o], list[o + 2], list[o + 3], 0]); if (off < close) list[o + 4] = list[o + 5] = 0; } fill(it.rooms, it.inside, here); fill(it.fronts, it.outside, here); },
    /** For the water's mirror each shop is only its pane from afar: near ones too. A hall has none and stays, where the water can show it (`sheet`: the water, `eye`: from where). */
    mirrored(on, eye, sheet) {
      wet_ = on; if (!solids.panes) return; const whole_ = solids.panes[1]?.mesh, stays = new Set(); if (on) for (const [name, ...stood] of [...halls.map((one) => one.slice(0, 4)), ...homes]) { const it = solids[names.indexOf(name)]; if (waterShows(stood, it.box, eye, sheet)) for (const g of [...it.inside, ...it.outside]) stays.add(g); }
      for (const mesh of group.children) mesh.visible = !on || mesh === whole_ || stays.has(mesh.geometry); whole_?.material.uniforms.from_.value.set(...(on ? [0, 0] : front));
    },
    dispose() { gone = true; for (const one of held) one.dispose(); },
  };
};
