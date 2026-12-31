/*! Open Historia — made worlds: a place whose light was worked out beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// scripts/space-age/made-worlds/street/ shapes it and lets the light bounce in it with a path tracer; every point keeps how bright it is. So shells that shine through, warm light on stone and shade under leaves cost nothing while drawing: no lamp, no
// shadow. Drawn are only what changes with where one stands: gold, glass, polish, and the stone floor that mirrors the street (a second, small picture of it from below). A world has it by `street: "folder/"`.
import { BufferAttribute, BufferGeometry, CubeCamera, DataTexture, DirectionalLight, Frustum, Group, HalfFloatType, HemisphereLight, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, RGBAFormat, ShaderMaterial, Sphere, Vector2, Vector3, Vector4, WebGLCubeRenderTarget, WebGLRenderTarget } from "three";
import { AIR, noted } from "../look.js";
import { cutOf } from "./plainer.js";
import { headOf, whole } from "./unpack.js";

const VERTEX = `attribute vec4 way,dye,light;attribute vec2 stuff,on;varying vec3 vAt,vWay,vLight;varying vec4 vDye;varying vec2 vOn;varying float vKind,vWet;uniform float seconds,wind;uniform vec4 onAs;
void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;if(stuff.x>0.){float t=seconds*1.3+dot(p.xz,vec2(.9,.7));p+=vec3(sin(t)+.4*sin(t*2.7+p.y*3.),.25*sin(t*1.7+p.x*4.),.6*cos(t*.83)+.3*sin(t*3.1))*stuff.x*wind*.028;}vAt=p;vWay=way.xyz;vKind=stuff.y*255.;vWet=dye.a;vDye=vec4(dye.rgb*dye.rgb,way.w);vec3 l=light.rgb*light.a*8.;vLight=l*l;vOn=onAs.xy+on*onAs.zw;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const HEAD = `precision highp float;varying vec3 vAt,vWay,vLight;varying vec4 vDye;varying vec2 vOn;varying float vKind;uniform float over_,probed;uniform highp samplerCube around0,around1,around2;uniform vec3 spots;${AIR}
float lum(vec3 c){return dot(c,vec3(.25,.6,.15));}
float hash_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}
// (What is around, seen from the nearest two of three spots along the street, as sharp as a thing is smooth.)
vec3 wide(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
vec3 seen(vec3 r,float rough){if(probed<.5)return skyAt(vec3(r.x,abs(r.y),r.z))*.6;float l=rough*6.,k=-vAt.z;if(k<spots.y)return wide(mix(textureLod(around0,r,l).rgb,textureLod(around1,r,l).rgb,smoothstep(spots.x,spots.y,k)));return wide(mix(textureLod(around1,r,l).rgb,textureLod(around2,r,l).rgb,smoothstep(spots.y,spots.z,k)));}
`;
const FRAGMENT = `${HEAD}
// (Glass towers: dark panes in thin frames, floors, and rooms behind them, a few lit from their ceiling, each a little otherwise. Far off a window is one even tone.)
vec3 panes(vec3 n,vec3 look){vec2 p=vOn/vec2(.95,1.6),w=fwidth(p),f=fract(p),id=floor(p);vec2 room=floor(vec2(p.x/2.,p.y));float a=hash_(room+floor(vDye.r*90.)),b=hash_(id+3.7),fl=hash_(vec2(room.y,7.+floor(vDye.r*90.))),much=hash_(room+21.3),hall=step(.90,fl),far_=smoothstep(.6,2.2,max(w.x,w.y)),lit=max(step(.66-.22*step(.6,fl),a)*step(.22,b)*(.16+1.5*much*much*much),hall*(.55+.35*b));/* (Most rooms have one small lamp, a few are bright, and now and then a whole floor is a lit hall.) */ lit=mix(lit,.20+.35*hall,far_);
float edge=min(min(f.x,1.-f.x)/max(w.x*1.2,.05),1.)*min(1.,min(f.y,1.-f.y)/max(w.y*1.5,.09)),F=.10+.60*pow(1.-abs(dot(n,look)),4.);vec3 r=reflect(look,n);float up=clamp(abs(r.y)+vOn.y*.0025,0.,1.);vec3 sky_=mix(vec3(.15,.19,.30),vec3(.03,.075,.16),smoothstep(0.,.6,up));
vec3 warm_=mix(vec3(1.,.26,.045),vec3(1.,.44,.13),much)*lit*(.25+1.*smoothstep(.1,.9,f.y))*step(.22,f.y)*step(f.y,.80);vec3 c=vec3(.003,.030,.044)*(.85+.3*b)+warm_*.60+sky_*(F*.85+.05*b);return mix(c,vec3(.05,.09,.12)+sky_*.25,(1.-edge)*(1.-far_)*.5);}
void main(){if(vAt.y<over_)discard;vec3 look=normalize(vAt-eye),n=normalize(vWay);float kind=floor(vKind+.5),off=length(vAt-eye);if(dot(n,look)>0.)n=-n;vec3 c=vLight;float rough=max(vDye.a,min(1.,length(fwidth(normalize(vWay)))*2.2)),nv=clamp(-dot(n,look),0.,1.),fr=pow(1.-nv,5.);
vec4 fine=texture2D(grain,vAt.xz*.9+vAt.y*vec2(.61,.37)),small,grit;float near_=smoothstep(14.,2.,off);{/* (Each side has its grain laid on from where it looks to, or it would be drawn out long.) */ vec3 a_=abs(n);vec2 q_=a_.y>a_.x&&a_.y>a_.z?vAt.xz:a_.x>a_.z?vAt.zy:vAt.xy;small=texture2D(grain,q_*3.1);grit=(texture2D(grain,q_*15.7+.31)-.5)*smoothstep(4.5,.8,off);}
/* (Lamp light on ivory is peach, not yellow.) */ if(kind==2.||kind==0.)c*=mix(vec3(1.),kind==2.?vec3(1.34,1.05,1.52):vec3(1.10,.97,1.10),smoothstep(1.4,3.2,vLight.r/max(vLight.b,1e-4)));
if(kind==2.){if(vLight.r>vLight.b*1.3)c*=mix(vec3(.85,.52,.24),vec3(1.05,1.02,.95),nv*nv);}
else if(kind==1.||kind==8.){vec3 F0=kind==1.?vec3(1.25,.80,.29):vDye.rgb;vec3 m=normalize(n+(vec3(fine.b,small.g,fine.a)-.5)*.035*near_);vec3 q=seen(reflect(look,m),rough*.8);c=vLight*(kind==1.?1.:.55)+(q*1.15+vec3(.035,.028,.022))*(F0+(1.-F0)*fr*.6);}
else if(kind==10.){/* (Mother-of-pearl: light goes in and comes back in many thin skins, so pale rose, green and blue wander over it as one passes, under a deep polish.) */ float open_=smoothstep(.0,.16,lum(vLight/max(vDye.rgb,vec3(.03)))),skin_=nv*.85+fine.r*.22+small.g*.05*near_+dot(vAt,vec3(.21,.33,.17));vec3 film_=.5+.5*cos(6.2832*(skin_+vec3(.0,.34,.67)));vec3 m=normalize(n+(vec3(fine.b,small.g,fine.a)-.5)*.030*near_+grit.rgb*.05);c*=1.+.12*(fine.r-.5)+.20*(small.g-.5)*near_+.34*grit.g;c*=mix(vec3(1.),vec3(.84)+film_*.32,.20+.55*(1.-nv));vec3 q=seen(reflect(look,m),rough*.9);c+=q*(vec3(.78)+film_*.40)*(.055+(1.-rough)*.80*pow(1.-nv,3.6))*open_;c+=vDye.rgb*.010*film_;}
else if(kind==5.)c=panes(n,look)+vLight;
else if(kind==3.){float l=lum(vLight);vec2 q=vec2(vOn.x-1.,vOn.y),wq=fwidth(q);float side_=abs(sin((q.y-abs(q.x)*1.1)*34.)),fine_=smoothstep(.030,.006,max(wq.x,wq.y)),vein_=(1.-smoothstep(.0,.22,side_))*.22+(1.-smoothstep(.008,.02,abs(q.x)))*.5;c=vDye.rgb*.11+vLight*1.45*(1.+vein_*fine_)*(.92+.30*fine.r)*(1.+.25*(small.r-.5));c+=seen(reflect(look,normalize(n+(vec3(small.g,fine.r,small.b)-.5)*.35*near_)),.6)*(.03+.22*fr)*smoothstep(.0,.10,l);}
else{vec3 m=normalize(n+(vec3(fine.b,small.g,fine.a)-.5)*.045*near_);float open_=smoothstep(.0,.22,lum(vLight/max(vDye.rgb,vec3(.03))));c*=1.+.10*(fine.r-.5)+.07*(small.g-.5)*near_;if(kind==9.){vec4 a=texture2D(grain,vec2(vAt.x*.013+vAt.z*.011,vAt.y*.004)),b=texture2D(grain,vAt.xy*.05);c*=.55+.6*a.r+.4*b.g;}else c+=seen(reflect(look,m),rough)*(.04+(1.-rough)*.75*fr)*open_;}
gl_FragColor=vec4(shown(hazed(c,vAt)),1.);
#include <colorspace_fragment>
}`;
// Clear things: domes over the wares, the boats' roofs. Almost only what they mirror.
const CLEAR = `${HEAD}void main(){if(vAt.y<over_)discard;vec3 look=normalize(vAt-eye),n=normalize(vWay);if(dot(n,look)>0.)n=-n;float f=.05+.95*pow(1.-clamp(-dot(n,look),0.,1.),4.);vec3 c=seen(reflect(look,n),.04)*1.2*f+vDye.rgb*.012;float a=clamp(f*.9+.05,0.,1.);gl_FragColor=vec4(shown(hazed(c/a,vAt)),a);
#include <colorspace_fragment>
}`;
// The floor: scales of pale stone, one over the other like those of a fish, each grown in rings, leaning by a hair and a little otherwise smooth, under a film of polish. What it mirrors is drawn out towards him, the more the flatter he looks at it.
const FLOOR = `${HEAD}uniform sampler2D ground,mirror;uniform vec4 lies;uniform vec2 dots_;vec3 open_(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
void main(){if(over_>-9e3)discard;vec3 look=vAt-eye;float off=length(look);look/=off;const float R=.80;vec2 p_=vec2(vAt.x+.3,-vAt.z),w=fwidth(p_);float row_=floor(p_.y/(R*.5)),edge_=9.,ring_=0.;vec2 id=vec2(0.);for(int i=0;i<3;i++){float k=row_-1.+float(i),o=.5*mod(k,2.),n_=floor(p_.x/(2.*R)-o);vec2 mid_=vec2((n_+.5+o)*2.*R,k*R*.5);float d=length(p_-mid_);edge_=min(edge_,abs(d-R));if(d<R){id=vec2(n_*2.+mod(k,2.),k);ring_=d/R;break;}}
float a=hash_(id),b=hash_(id+9.1),px=max(w.x,w.y),seam=1.-smoothstep(.004,.010+px,edge_),near_=smoothstep(.40,.04,px),bevel=smoothstep(.030,.0,edge_)*near_,grown_=pow(fract(ring_*6.+a*.5),2.5)*smoothstep(.14,.03,px);
vec4 vein=texture2D(grain,vAt.xz*.23+a*7.),fine=texture2D(grain,vAt.xz*1.7+b*5.),wide_=texture2D(grain,vAt.xz*.045);vec3 l=texture2D(ground,vec2((vAt.x-lies.x)/(lies.y-lies.x),(-vAt.z-lies.z)/(lies.w-lies.z))).rgb;
l=mix(vec3(lum(l))*vec3(.97,1.,1.06),l,.62);vec3 c=l*1.75*(.84+.26*a)*(1.+.16*(vein.r-.5)+.10*(fine.g-.5));c=mix(c,c*vec3(1.10,.97,.93),step(.72,b)*.7);c=mix(c,c*vec3(.90,1.03,1.05),step(b,.20)*.7);c*=.93+.13*ring_-.10*grown_;c*=1.-.62*seam*mix(.35,1.,near_)*min(1.,.012/max(px,.003)+.12);
vec2 lean=(vec2(a,b)-.5)*.010+(vein.ba-.5)*.016+(fine.ba-.5)*.010*near_;float rough=.13+.10*b+.16*(wide_.r-.5)+.10*(vein.g-.5);rough=clamp(rough+.35*seam*near_,.05,.6);vec2 u=gl_FragCoord.xy/dots_+vec2(lean.x*.8,lean.y*1.1);
float long_=(.050+.40*rough)*mix(.65,1.25,smoothstep(1.,14.,off));vec3 s=vec3(0.);float sum=0.,lod=1.7+rough*9.;for(int i=-5;i<=5;i++){float k=float(i)/5.,q=exp(-k*k*1.6);vec2 v=u+vec2(k*.10*rough*.12,k*long_);vec3 h_=open_(textureLod(mirror,clamp(v,.002,.998),lod*(.55+.45*abs(k))).rgb);s+=h_*mix(vec3(1.),vec3(7.,4.4,2.1),smoothstep(.30,1.9,lum(h_)))*q;sum+=q;}s/=sum;s=mix(vec3(lum(s)),s,mix(.62,1.,smoothstep(.0,.15,s.r-s.b)));
float nv=clamp(-look.y,0.,1.),F=.055+.80*pow(1.-nv,4.2);F*=1.-.45*rough;c=c*(1.-F*.55)+s*F*(1.-.55*seam*near_)+s*bevel*.03;gl_FragColor=vec4(shown(hazed(c,vAt)),1.);
#include <colorspace_fragment>
}`;

// How large a cube of plainer.js may be, in points of the screen: for him, and in the mirrors, which are blurred.
const TRUE = 1.7, BLURRED = 9;
/** A piece of the street that draws only those of its blocks that are in view, each as plain as it may be (three's own way to draw many parts of one shape at once). */
class Piece extends Mesh {
  constructor(g, material, blocks, own) { super(g, material); this.isBatchedMesh = true; this.blocks = blocks; this.own = own; this._multiDrawStarts = new Int32Array(blocks.length); this._multiDrawCounts = new Int32Array(blocks.length); this._multiDrawCount = 0; this._multiDrawInstances = this._matricesTexture = this._indirectTexture = this._colorsTexture = null; this.frustumCulled = false; }
  /** What of it that camera sees. `high`: how many points high its picture is; `may`: how many points a cube may be wide. */
  looks(camera, high, may) {
    const { own, goes = null } = this, over = own.over_.value, eye = seesFrom.setFromMatrixPosition(camera.matrixWorld), point = (2 * may) / (camera.projectionMatrix.elements[5] * high); sees.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); order.length = 0;
    for (const it of this.blocks) { if (it.top < over) continue; ball.center.set(it.x, it.y, it.z); ball.radius = it.r; if (goes) ball.center.applyMatrix4(goes); if (!sees.intersectsSphere(ball)) continue; it.off = Math.max(0.05, ball.center.distanceTo(eye) - it.r); order.push(it); }
    order.sort((a, b) => a.off - b.off); let n = 0; for (const { steps, off } of order) { let one = steps[0]; for (const next of steps) if (next[2] <= off * point) one = next; if (!one[1]) continue; this._multiDrawStarts[n] = one[0] * 2; this._multiDrawCounts[n] = one[1]; n += 1; } this._multiDrawCount = n;
  }
}
const sees = new Frustum(), both = new Matrix4(), seesFrom = new Vector3(), ball = new Sphere(), order = [];

// Whoever stands there is lit from three sides and from all round; other places say their own (`folk` of a world).
const FOLK = { from: [[-1, 0.55, 0.25, "#ffb478", 2.3], [0.8, 0.9, -0.5, "#7f9be0", 0.6], [0.5, 0.7, 1, "#ffd0a0", 0.42]], round: ["#8fa0c8", "#c98d5c", 0.5] };
// Other ways to draw a place, by the name its file gives.
const LOOKS = { wet: () => import("./wet.js") };
const even = (low, dots) => ({ ground: { value: null }, mirror: { value: low.texture }, lies: { value: new Vector4(0, 1, 0, 1) }, dots_: { value: dots }, of_: { value: new Vector2(0, 0) } });

export const createStreet = ({ folder, renderer, scene, all, base = "/", ask = null, folk: lit = FOLK }) => {
  const group = new Group(), held = [], own = { onAs: { value: new Vector4() }, over_: { value: -1e4 }, probed: { value: 0 }, around0: { value: null }, around1: { value: null }, around2: { value: null }, around3: { value: null }, spots: { value: new Vector3(4, 14, 34) } }; let gone = false, floor = null, made = null, wears = null, then = null; const parts = new Map(), turned = new Matrix4();
  /** Where on its way something that drives is at that second. */
  const drives = (one, seconds) => { const [from, to] = made.run, long = to - from, far = one.way > 0 ? one.start - from : to - one.start, went = (far + seconds * one.speed) % long; return one.way > 0 ? from + went : to - went; };
  /** What of it moves by itself, a door or a car: a group of its own, which `step` puts where it belongs. */
  const loose = (zone) => { if (!parts.has(zone)) { const it = new Group(); it.matrixAutoUpdate = false; group.add(it); parts.set(zone, it); } return parts.get(zone); };
  const look = (fragmentShader, more = {}, uniforms = {}) => { const m = noted(new ShaderMaterial({ side: 2, toneMapped: false, vertexShader: VERTEX, fragmentShader, uniforms: { ...all, ...own, ...uniforms }, ...more }), all); held.push(m); return m; };
  const low = new WebGLRenderTarget(8, 8, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }), twin = new PerspectiveCamera(), flip = new Matrix4().set(1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), dots = new Vector2(1, 1); twin.matrixAutoUpdate = twin.matrixWorldAutoUpdate = false; held.push(low);
  // (Whoever stands there is lit warm from the shops and cool from the water; nothing else in the street looks at these.)
  const folk = lit.from.map(([x, y, z, colour, strong]) => { const l = new DirectionalLight(colour, strong); l.position.set(x, y, z); return l; }); folk.push(new HemisphereLight(...lit.round)); all.soaked = { value: lit.soaked || 0 }; /* (how wet their clothes are) */ if (lit.dims) all.dims = { value: new Vector3(...lit.dims) }; /* (what is left of the light in their shadows) */ for (const l of folk) group.add(l);
  const loaded = (async () => {
    const packed = await whole(await fetch(`${base}${folder}street.bin`)); if (gone) return; const { rows, blocks } = await (ask ? ask(["street", packed], -1) : cutOf(packed)); if (gone) return; const file = rows.file.buffer, { say, from } = headOf(file); if (say.look) { wears = await (await LOOKS[say.look]()).wear({ base, folder, say, all }); held.push(...wears.held); if (gone) { for (const one of wears.held) one.dispose(); return; } own.spots.value.set(...wears.spots); for (const mesh of wears.meshes) group.add(mesh); }
    const worn = wears?.uniforms, solid = look(wears?.SOLID || FRAGMENT, {}, worn), clear = look(wears?.CLEAR || CLEAR, { transparent: true, depthWrite: false, forceSinglePass: true }, worn), paved = wears ? look(wears.FLOOR, {}, { ...worn, ...even(low, dots) }) : null; floor = new Group(); const moves = new Set([...(say.doors || []), ...(say.moves || [])].map((one) => one.zone)); for (const one of say.moves || []) if (one.lamps && wears?.glow) { const mesh = wears.glow(one.lamps); loose(one.zone).add(mesh); held.push(mesh.geometry, mesh.material); }
    for (const [n, { zone, clear: seeThrough, flat, at: byte, many, count, low: corner, size, on, r }] of say.parts.entries()) {
      const g = new BufferGeometry(), start = from + byte, bytes = (o, size, Type = Uint8Array) => new BufferAttribute(new Type(file, start + many * o, many * size), size, true); g.setAttribute("position", new BufferAttribute(new Uint16Array(file, start, many * 3), 3, true)); g.setAttribute("stuff", bytes(6, 2)); g.setAttribute("way", bytes(8, 4, Int8Array)); g.setAttribute("dye", bytes(12, 4)); g.setAttribute("light", bytes(16, 4));
      g.setAttribute("on", new BufferAttribute(new Uint16Array(file, start + many * 20, many * 2), 2, true)); g.setIndex(new BufferAttribute(rows[n], 1)); g.boundingSphere = new Sphere(new Vector3(0.5, 0.5, 0.5), r / Math.max(...size));
      const drawn = seeThrough ? clear : flat ? paved : solid, mesh = new Piece(g, drawn, blocks[n], own); mesh.renderOrder = seeThrough ? 12 : zone; mesh.matrixAutoUpdate = false; mesh.matrix.makeScale(...size).setPosition(...corner); mesh.userData.zone = zone; mesh.onBeforeRender = (_, __, camera) => { mesh.looks(camera, renderer.getRenderTarget()?.height || renderer.domElement.height, own.over_.value > -9e3 ? BLURRED : TRUE); own.onAs.value.set(...on); drawn.uniformsNeedUpdate = true; }; const free = moves.has(zone) ? loose(zone) : null; if (free) mesh.goes = free.matrix; (free || (flat ? floor : group)).add(mesh); held.push(g);
    }
    for (const { at: byte, size: [x0, x1, y0, y1, w, h], high = 0, kind } of say.grounds) { const t = new DataTexture(new Uint16Array(file, from + byte, w * h * 4), w, h, RGBAFormat, HalfFloatType); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; const plane = new PlaneGeometry(x1 - x0, y1 - y0, 1, 1).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, high, -(y0 + y1) / 2); for (const [name, size] of [["way", 4], ["dye", 4], ["light", 4], ["stuff", 2], ["on", 2]]) plane.setAttribute(name, new BufferAttribute(new Float32Array(4 * size), size));
    const one = new Mesh(plane, look(wears?.FLOOR || FLOOR, {}, { ...worn, ground: { value: t }, mirror: { value: low.texture }, lies: { value: new Vector4(x0, x1, y0, y1) }, dots_: { value: dots }, of_: { value: new Vector2(1, kind) } })); one.renderOrder = 3; floor.add(one); held.push(t, plane); }
    group.add(floor); made = say;
  })();
  return {
    group, drives, /** The head of its file: where its shops are, its lanes and doors. */ get placed() { return made; }, get lamps() { return made?.lamps || []; }, ready: () => loaded,
    /** Doors open for whoever comes near and close after him; what drives is where it is at that second. */
    step(seconds, eye) {
      if (!made) return; const dt = then === null ? 1 : Math.min(0.1, Math.max(0, seconds - then)); then = seconds; const blind = wears?.blind?.(eye) || false;
      for (const mesh of group.children) if (mesh.userData.zone !== undefined) mesh.visible = !blind || mesh.userData.zone === 2; if (floor) floor.visible = !blind;
      for (const one of made.doors || []) { const [x, z] = one.hinge, near = Math.hypot(eye.x - x, eye.z - z) < 1.75 && Math.abs(eye.y - (one.zone === 3 ? 5.2 : 1.8)) < 1.5; one.open = Math.max(0, Math.min(1, (one.open || 0) + (near ? dt * 1.7 : -dt * 1.1))); const k = one.open * one.open * (3 - 2 * one.open); loose(one.zone).matrix.makeTranslation(x, 0, z).multiply(turned.makeRotationY(one.swing * k)).multiply(turned.makeTranslation(-x, 0, -z)); loose(one.zone).matrixWorldNeedsUpdate = true; }
      for (const one of made.moves || []) { const y = drives(one, seconds); const it = loose(one.zone); it.visible = !blind; it.matrix.makeTranslation(0, 0, -(y - one.at)); it.matrixWorldNeedsUpdate = true; }
      wears?.sound?.at(wears.indoors(eye) && !(made.doors || []).some((one) => one.zone !== 3 && one.open > 0.4));   // (An open front door lets it in.)
    },
    /** What stops him there, as made/stops.js `fixed` has it. */
    get stops() { return [...(made?.stops || []).map(([x, z, r, y, high]) => ({ x, z, r, y, high: y + high })), ...(made?.boxes || []).map(([x, z, w, d, y, high]) => ({ x, z, w, d, y, high }))]; },
    /** Rain, how much of it falls (0: none), where a place has rain. */
    rain(much) { wears?.rain(much); wears?.sound?.falls(much); }, /** What it sounds like there: { start(), loud(0 to 1) }, silent until `start` comes from a key or a press. */ get sound() { return wears?.sound || null; }, get indoors() { return wears?.indoors(all.eye.value) || false; },
    /** How high he stands: on the bridge over it, else on the stone. */
    ground(x, z, from) { if (wears) return wears.ground(x, z, from); const [x0, x1, y, half, rise] = made?.bow || [0, 0, 0, 0, 0], k = (x - x0) / (x1 - x0 || 1); return k > 0 && k < 1 && Math.abs(-z - y) < half + 0.2 ? 0.02 + rise * Math.sin(Math.PI * k) ** 1.15 : 0; },
    /** Looks once all round from three spots: that is what gold and glass mirror from then on. */
    around() { if (!floor || own.probed.value) return; const was = all.eye.value.clone(), film = all.film.value, shade = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; for (const mesh of wears?.meshes || []) mesh.visible = false; const cubes = (wears?.from || [[-0.2, 1.7, -4], [-0.2, 1.7, -14], [1.2, 2.2, -34]]).map((spot) => { const t = new WebGLCubeRenderTarget(256, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), c = new CubeCamera(0.1, 16000, t); c.position.set(...spot); all.eye.value.set(...spot); all.film.value = 1; c.update(renderer, scene); held.push(t); return t.texture; }); all.eye.value.copy(was); all.film.value = film; renderer.shadowMap.autoUpdate = shade; for (const mesh of wears?.meshes || []) mesh.visible = true; for (const [n, one] of cubes.entries()) own[`around${n}`].value = one; own.probed.value = 1; },
    /** The street from under its floor, for the floor to mirror. */
    mirror(camera, w, h, sky) {
      const at = wears?.plane || 0; if (!floor || camera.position.y < at || wears?.blind?.(camera.position)) return; wears?.look(all.eye.value); const mw = Math.max(8, w >> 1), mh = Math.max(8, h >> 1); if (low.width !== mw || low.height !== mh) low.setSize(mw, mh); dots.set(w, h); const was = renderer.getRenderTarget(), eye = all.eye.value, y = eye.y, shade = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; const hidden = scene.children.filter((one) => one.visible && (one.userData.land || one.userData.wet));
      flip.elements[13] = 2 * at; twin.matrixWorld.multiplyMatrices(flip, camera.matrixWorld); twin.matrixWorldInverse.copy(twin.matrixWorld).invert(); twin.projectionMatrix.copy(camera.projectionMatrix); twin.projectionMatrixInverse.copy(camera.projectionMatrixInverse); eye.y = 2 * at - y; sky?.position.copy(eye); own.over_.value = all.mfOver.value = at + 0.004; for (const one of hidden) one.visible = false; floor.visible = false; renderer.setRenderTarget(low); renderer.clear(); renderer.render(scene, twin); renderer.setRenderTarget(was); floor.visible = true; for (const one of hidden) one.visible = true; own.over_.value = all.mfOver.value = -1e4; eye.y = y; sky?.position.copy(eye); renderer.shadowMap.autoUpdate = shade;
    },
    /** For the water's mirror (scene.js): everything that lies under it is left out. */
    under(at_) { own.over_.value = at_; },
    dispose() { gone = true; for (const one of held) one.dispose(); },
  };
};
