/*! Open Historia — what a fight leaves on walls and floors: holes, cracks, broken panes, dead lamps, soot and blood © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A mark is cut out of the very triangles it lies on (surface.js), so it bends round corners and never hangs in the air. All of them are two drawings for the graphics card: one makes darker or
// lighter what is there already, so a mark is lit as its wall is, whatever the place; the other adds what shines: cracks in glass, what is wet, what still glows. There are never more than MOST:
// the oldest fade, and the newest take their room.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DstColorFactor, DynamicDrawUsage, Mesh, ShaderMaterial, SrcColorFactor } from "three";

export const MOST = 260; const CORNERS = 3 * 9000, EACH = 3 * 90, WAITS = 60, A_PICTURE = 3;
export const MARK = Object.freeze({ hole: 0, dent: 1, star: 2, pane: 3, soot: 4, splash: 5, pool: 6, drip: 7, dead: 8, crater: 9, slash: 10, melt: 11, seam: 12 });

const NOISE = `float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}`;
// How thick the blood lies at a point, 0 to 1 and more. A splash: one large blot, and drops thrown on along +y; a pool grows; what runs down a wall runs along -y.
const BLOOD = `
float splash(vec2 q,float l){float r=length(q-vec2(0.,-.18)),a=atan(q.x,q.y+.18),k=.30+.09*sin(a*3.+l*40.)+.07*sin(a*7.+l*91.)+.05*sin(a*13.+l*17.);float d=smoothstep(k,k-.10,r)*1.1;for(int i=0;i<16;i++){float f=float(i),u=h1(f+l*71.),w=h1(f*3.7+l*23.),go=.25+.72*w*w,s=(u-.5)*(1.1+.9*(1.-go));vec2 c=vec2(sin(s)*go,cos(s)*go-.18*(1.-go)),e=normalize(c+vec2(0.,.2)),p=q-c;float size=.075*(1.-go*.72)*(.5+h1(f*9.1+l));p=vec2(dot(p,vec2(e.y,-e.x)),dot(p,e)*.42);d=max(d,smoothstep(size,size*.45,length(p)));}for(int i=0;i<10;i++){float f=float(i)+40.;vec2 c=(vec2(h1(f+l*13.),h1(f*1.9+l*7.))*2.-1.)*.9;d=max(d,.9*smoothstep(.022,.010,length(q-c))*step(length(c),.95));}return d;}
float pool(vec2 q,float l,float t){float g=1.-exp(-t*.26);float a=atan(q.y,q.x),r=length(q),k=(.12+.72*g)*(1.+.16*sin(a*2.+l*30.)+.10*sin(a*3.+l*77.)+.05*sin(a*5.+l*11.)+.10*(ns(q*4.+l*50.)-.5));return smoothstep(k,k-.05,r)*(1.+.5*smoothstep(k,0.,r));}
float drip(vec2 q,float l,float t){float d=0.;for(int i=0;i<6;i++){float f=float(i),x=(h1(f+l*31.)-.5)*1.5,long_=(.25+1.6*h1(f*2.3+l*9.))*(1.-exp(-t*(.10+.22*h1(f+l*3.)))),w=.055*(.5+h1(f*5.+l)),wob=.02*sin(q.y*7.+f*4.);float y=1.-q.y;float in_=smoothstep(w,w*.4,abs(q.x-x-wob))*step(0.,y)*smoothstep(long_,long_-.05,y);float end=smoothstep(w*1.7,w*.7,length(vec2(q.x-x-wob,(y-long_)*.7)));d=max(d,max(in_*.8,end));}return d;}`;
// How far a point is from the middle of a long cut, 0 there and 1 at its rim: thin at both ends, a little crooked.
// (A melted line is as wide all along, so that the next piece of it goes on where it ends.)
const SLASH = `float seam(vec2 q,float l){return abs(q.x+.22*(1.-q.y*q.y)*(ns(vec2(q.y*3.,l*50.))-.5))/(.82+.18*ns(vec2(q.y*7.,l*30.))*(1.-q.y*q.y));}float slash(vec2 q,float l){float y=clamp(q.y,-1.,1.),wide=pow(max(0.,1.-y*y),.55)*(.72+.28*ns(vec2(y*6.,l*30.)));return abs(q.x+.10*sin(y*2.3+l*6.)+.05*(ns(vec2(y*22.,l*50.))-.5))/max(wide,.001);}`;
// Cracks: rays that bend a little and rings between them.
const CRACKS = `float cracks(vec2 q,float l,float many,float px){float r=length(q),a=atan(q.y,q.x),d=0.,w=.0035+px*.8;for(int k=0;k<17;k++){float f=float(k);if(f>=many)break;float t=6.2832*(f+.8*h1(f+l*19.))/many,far=.40+.62*h1(f+9.+l*7.),kink=(h1(f+3.+l)-.5)*.16*step(.3+.2*h1(f+l*3.),r)*(r-.3);d=max(d,step(0.,cos(a-t))*smoothstep(w,w*.25,abs(sin(a-t)*r-kink))*smoothstep(far,far*.6,r));}
// (The rings are chords from ray to ray, not circles.)
for(int k=1;k<4;k++){float f=float(k),n=7.+f*2.,s=6.2832/n,b=a+l*20.+f,i=floor(b/s),m=(fract(b/s)-.5)*s,R=(.10+.17*f)*(.86+.28*h1(i+f*31.+l*5.));d=max(d,.6*smoothstep(w,w*.25,abs(r*cos(m)-R*cos(s*.5)))*step(.5,h1(i*1.7+f*17.+l*5.)));}return d;}
// How far a point is inside the hole of a broken pane (below 0) or outside it: a ring of long and short teeth with straight edges.
vec2 tooth(float i,float n,float l){float a=6.2832*(i+.9*(h1(i+l*41.)-.5))/n,r=.27+.58*h1(i*1.3+l*13.)*(.55+.45*h1(i+l*29.));return vec2(cos(a),sin(a))*r;}
float gap(vec2 q,float l){const float n=16.;float d=9.,s=1.;vec2 b=tooth(n-1.,n,l);for(float i=0.;i<n;i++){vec2 a=tooth(i,n,l),e=b-a,w=q-a,m=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(m,m));bvec3 c=bvec3(q.y>=a.y,q.y<b.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;b=a;}return s*sqrt(d);}`;
const VERTEX = "attribute vec4 on;attribute vec4 say;attribute vec3 tint;varying vec4 vOn;flat varying vec4 vSay;varying vec3 vTint;varying vec3 vAt;uniform vec3 eye_;void main(){vOn=on;vSay=say;vTint=tint;vAt=position;vec3 to=eye_-position;float d=length(to);gl_Position=projectionMatrix*viewMatrix*vec4(position+to/d*min(.10,.0015+d*.0011),1.);}";
const HEAD = `precision highp float;varying vec4 vOn;flat varying vec4 vSay;varying vec3 vTint;varying vec3 vAt;uniform float now,newest,flat_;uniform vec3 eye_,sun_;${NOISE}`;
// (`vSay` is the same all over a mark, to the last digit: its luck is multiplied up into noise, and the least difference would show as speckles.)
// (`fade`: the last quarter of those there may be fade away; far off they are not worth drawing.)
const START = `vec2 q=vOn.xy;float kind=floor(vOn.z+.5),much=vOn.w,luck=vSay.z,age=now-vSay.y,off=distance(vAt,eye_),fade=(1.-smoothstep(${(MOST * 0.72).toFixed(1)},${(MOST - 6).toFixed(1)},newest-vSay.x))*(1.-smoothstep(55.,80.,off));if(fade<=0.||kind<-.5)discard;float r=length(q),px=clamp(fwidth(q.x)+fwidth(q.y),0.,.5);`;
const dimStuff = (own) => new ShaderMaterial({ name: "marks-dim", transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: own, vertexShader: VERTEX, fragmentShader: `/* (it changes what is there, so it has no colorspace_fragment of its own) */
${HEAD}${BLOOD}${CRACKS}${SLASH}
void main(){${START}vec3 c=vec3(1.);
if(kind<.5){float a=atan(q.y,q.x),k=.50+.10*sin(a*3.+luck*20.)+.09*sin(a*5.+luck*51.)+.06*sin(a*9.+luck*7.),pit=.155+.03*sin(a*4.+luck*33.);float g=ns(q*11.+luck*40.),chip=smoothstep(k,k-.04-px,r+.06*(g-.5)),deep=smoothstep(pit+.09+px,pit-.02,r);vec2 e=q/max(r,.01);float slope=dot(e,vec2(-.45,-.85));c*=mix(1.,.86,smoothstep(1.,.45,r)*(.3+.7*g));vec3 bare=vec3(1.42+.42*slope*smoothstep(.1,.45,r)+.55*(g-.5));bare*=1.-.45*smoothstep(k-.13,k-.01,r)*smoothstep(-.1,.7,-slope);c=mix(c,bare,chip);c=mix(c,vec3(.05),deep);float a2=0.;for(int i=0;i<4;i++){float f=float(i),t=6.2832*(f+h1(f+luck*9.))/4.;a2=max(a2,step(0.,cos(a-t))*smoothstep(.012+px*.6,.002,abs(sin(a-t+.2*sin(r*9.+f)))*r)*smoothstep(.70+.3*h1(f+luck),.4,r));}c*=1.-.5*a2*(1.-chip);}
else if(kind<1.5){float hole=smoothstep(.20+px,.13,r),lip=smoothstep(.10+px,.0,abs(r-.25)),burnt=smoothstep(.95,.2,r);c*=1.-.45*burnt*(.7+.6*ns(q*5.+luck*9.));c*=1.+lip*(.9+.7*dot(q/max(r,.01),vec2(.3,.9)));c=mix(c,vec3(.02),hole);}
else if(kind<2.5){c*=1.-.92*(1.-vTint.x)*smoothstep(.045+px,.02,r);c*=1.-.25*cracks(q,luck,13.,px*.5);}
else if(kind<3.5){float gone=smoothstep(px*.6+.004,-px*.6-.004,gap(q,luck));c*=1.-.62*gone*(1.-vTint.x);}
else if(kind<4.5){float a=atan(q.y,q.x),ray=.5+.5*sin(a*9.+luck*31.+sin(a*4.+luck*17.)*2.),far=mix(.62,1.,ray*h1(floor(a*5.)+luck));c*=1.-.9*smoothstep(far,far*.2,r)*(.75+.5*ns(q*6.+luck*20.));}
else if(kind<7.5){float d=kind<5.5?splash(q,luck):kind<6.5?pool(q,luck,age):drip(q,luck,age);float dry=smoothstep(8.,70.,age),thick=clamp(d,0.,1.5);vec3 wet=mix(vec3(1.),vTint*(1.-.35*dry),smoothstep(.02,.65,thick));wet*=1.-.35*smoothstep(.8,1.45,thick);c=wet;}
else if(kind>11.5){float w=seam(q,luck),g=ns(vec2(q.x*4.,vAt.x*31.+vAt.y*37.+vAt.z*29.));c*=1.-.62*smoothstep(1.,.45,w)*(.6+.5*g);c*=1.+smoothstep(.14,.0,abs(w-.46))*.7*(g-.2);c=mix(c,vec3(.03),smoothstep(.42+px,.30,w));}
else if(kind>10.5){float a=atan(q.y,q.x),k=.40+.05*sin(a*3.+luck*20.)+.04*sin(a*7.+luck*51.),g=ns(q*9.+luck*40.);c*=1.-.80*smoothstep(1.,.35,r+.12*(g-.5));float lip=smoothstep(.09,.0,abs(r-k));c*=1.+lip*1.1*(g-.15);c=mix(c,vec3(.02),smoothstep(k-.02+px,k-.09,r));}
else if(kind>9.5){float w=slash(q,luck),g=ns(vec2(q.x*5.,q.y*26.)+luck*40.);c*=1.-.72*smoothstep(1.,.15,w)*(.55+.6*g);float lip=smoothstep(.12,.0,abs(w-.40));c*=1.+lip*.8*(g-.25);c=mix(c,vec3(.03),smoothstep(.36+px,.26,w));}
else if(kind>8.5){float a=atan(q.y,q.x),k=.66+.13*sin(a*3.+luck*20.)+.10*sin(a*5.+luck*47.)+.07*sin(a*9.+luck*13.)+.10*(ns(q*7.+luck*30.)-.5);vec2 p=q*6.+luck*40.;float lump=ns(p)*.6+ns(p*2.3)*.3+ns(p*5.1)*.1,up_=ns(p+vec2(.10,.22))*.6+ns(p*2.3+vec2(.23,.5))*.3+ns(p*5.1+vec2(.5,1.1))*.1,in_=smoothstep(k+px,k-.025-px,r),deep=smoothstep(k,k*.35,r);vec3 raw=vec3(1.18+(lump-up_)*3.2+.35*(lump-.5))*mix(1.,.62,deep*lump);float lip=smoothstep(k-.13,k-.01,r),side=dot(q/max(r,.01),vec2(.25,.97));raw*=1.-lip*max(side,0.)*.72;raw*=1.+lip*max(-side,0.)*.45;c*=mix(1.,.80,smoothstep(1.,k,r)*(.4+.6*ns(q*9.+luck*17.)));c=mix(c,raw,in_);float a2=0.;for(int i=0;i<6;i++){float f=float(i),t=6.2832*(f+h1(f+luck*9.))/6.;a2=max(a2,step(0.,cos(a-t))*smoothstep(.007+px*.6,.001,abs(sin(a-t+.12*sin(r*12.+f)))*r)*smoothstep(.80+.2*h1(f+luck),.6,r));}c*=1.-.6*a2*(1.-in_);}
else{float on_=smoothstep(1.,.86,max(abs(q.x)*.0,r));float flick=age<.7?step(.45,h1(floor(age*34.)+luck*70.))*(1.-age*.6):0.;c*=mix(1.,mix(.035,.9,flick),on_);}
c=mix(vec3(1.),c,much*fade);c=mix(c,pow(max(c,0.),vec3(.4545)),flat_);gl_FragColor=vec4(clamp(c*.5,0.,1.),1.);}` });
const shineStuff = (own) => new ShaderMaterial({ name: "marks-shine", transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3, uniforms: own, vertexShader: VERTEX, fragmentShader: `${HEAD}${BLOOD}${CRACKS}${SLASH}
void main(){${START}vec3 c=vec3(0.);
if(kind<1.5){float hot=exp(-age*(kind<.5?9.:4.))*smoothstep(.34,.05,r);c=vec3(6.,1.7,.35)*hot*(kind<.5?.35:1.);}
else if(kind<2.5){c=sun_*(cracks(q,luck,13.,px*.5)*.55+smoothstep(.13,.04,r)*(.25+.5*h2(floor(q*70.)))*.7);}
else if(kind<3.5){float d=gap(q,luck),edge=smoothstep(.007+px*.8,.001,abs(d))*(.25+.75*ns(q*9.+luck*9.));c=sun_*(edge*.55+cracks(q,luck+.31,13.,px*.5)*.30*step(0.,d));}
else if(kind>11.5){float w=seam(q,luck),g=ns(vec2(q.x*5.,vAt.x*33.+vAt.y*29.+vAt.z*35.)),hot=exp(-age*(.55+.5*g));c=(mix(vec3(1.6,.10,.01),vec3(8.,3.1,.7),smoothstep(.25,.95,hot))*smoothstep(.50,.12,w)+vec3(2.,.36,.04)*smoothstep(.95,.35,w)*.5)*hot*(.55+.9*g);}
else if(kind>10.5){float a=atan(q.y,q.x),k=.40+.05*sin(a*3.+luck*20.)+.04*sin(a*7.+luck*51.),g=ns(q*9.+luck*40.),hot=exp(-age*(.55+.4*g));c=(mix(vec3(1.7,.11,.01),vec3(9.,3.6,.9),smoothstep(.2,.95,hot))*(smoothstep(.13,.02,abs(r-k))+.55*smoothstep(k,.0,r))+vec3(2.2,.40,.05)*smoothstep(k+.30,k,r)*.5)*hot*(.6+.8*g);}
else if(kind>9.5){float w=slash(q,luck),g=ns(vec2(q.x*7.,q.y*31.)+luck*17.),cold=age*(.75+.5*ns(q*vec2(2.,9.)+luck*5.)),hot=exp(-cold*1.05);c=(mix(vec3(1.6,.10,.01),vec3(9.,3.6,.9),smoothstep(.25,.95,hot))*smoothstep(.34,.10,w)+vec3(2.2,.42,.05)*smoothstep(.62,.25,w)*.6)*hot*(.55+.9*g);}
else if(kind>4.5&&kind<7.5){float e=.012+px*.5;float d=kind<5.5?splash(q,luck):kind<6.5?pool(q,luck,age):drip(q,luck,age);if(d<.35)discard;vec3 X=dFdx(vAt),Y=dFdy(vAt),n=normalize(cross(X,Y)),v=normalize(eye_-vAt);if(dot(n,v)<0.)n=-n;vec2 s=vec2(ns(q*6.+luck*9.+e)-ns(q*6.+luck*9.),ns(q*6.+luck*9.+vec2(0.,.05))-ns(q*6.+luck*9.))*(kind<6.5&&kind>5.5?.25:1.6);n=normalize(n+vec3(s.x,0.,s.y));float wet=1.-smoothstep(20.,90.,age),f=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 h=normalize(v+normalize(vec3(.35,1.,.25)));c=sun_*wet*(f*.10+.30*pow(max(dot(n,h),0.),120.))*smoothstep(.35,.8,d)*(kind<6.5&&kind>5.5?1.:.6);}
else discard;gl_FragColor=vec4(c*much*fade,1.);}` });

/** `surface`: surface.js's; `sun`: { value } the light there, for what shines; `film`: { value } 1 where the whole picture is turned into colours at the end (null: always so). */
export const createMarks = ({ scene, surface, camera, sun, film = null, dice = Math.random }) => {
  const g = new BufferGeometry(), at = new Float32Array(CORNERS * 3), on = new Float32Array(CORNERS * 4), say = new Float32Array(CORNERS * 4), tint = new Float32Array(CORNERS * 3), put = { position: new BufferAttribute(at, 3), on: new BufferAttribute(on, 4), say: new BufferAttribute(say, 4), tint: new BufferAttribute(tint, 3) }; for (const [key, one] of Object.entries(put)) { one.setUsage(DynamicDrawUsage); g.setAttribute(key, one); } g.setDrawRange(0, 0);
  const own = { now: { value: 0 }, newest: { value: 0 }, flat_: { value: 0 }, eye_: { value: camera.position }, sun_: sun }, dim = dimStuff(own), shine = shineStuff(own), meshes = [dim, shine].map((stuff, n) => { const mesh = new Mesh(g, stuff); Object.assign(mesh, { frustumCulled: false, matrixAutoUpdate: false, renderOrder: 6 + n }); Object.assign(mesh.userData, { unshot: true, dry: true }); scene.add(mesh); return mesh; });
  let next = 0, used = 0, serial = 0, born = 0, waits = []; const kept = [];
  // One triangle, cut off at the edges of the mark: each corner [u, v] and the three measures of where it is.
  const poly = [], cut = (axis, sign) => { const from = poly.splice(0); for (let n = 0; n < from.length; n += 1) { const a = from[n], b = from[(n + 1) % from.length], da = 1 - sign * a[axis], db = 1 - sign * b[axis]; if (da >= 0) poly.push(a); if (da >= 0 !== db >= 0) { const t = da / (da - db); poly.push(a.map((v, k) => v + (b[k] - v) * t)); } } };
  const touched = (first, many) => { for (const one of Object.values(put)) { one.addUpdateRange(first * one.itemSize, many * one.itemSize); one.needsUpdate = true; } };
  const wipes = (one) => { for (let n = 0; n < one.many; n += 1) on[((one.first + n) % CORNERS) * 4 + 2] = -1; const end = one.first + one.many; touched(one.first, Math.min(one.many, CORNERS - one.first)); if (end > CORNERS) touched(0, end - CORNERS); one.many = 0; };
  const lay = ({ kind, at: p, n, wide, long, turn, up, much, tint: dye, only, luck, stays }) => {
    // (u and v: across it and along it. `up`: [x, y, z], where v goes; else it lies as it falls, turned by `turn`.)
    let a = up || (Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]); const dot = a[0] * n[0] + a[1] * n[1] + a[2] * n[2]; let v = a.map((q, k) => q - n[k] * dot), l = Math.hypot(...v); if (l < 1e-3) { a = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1]; v = a.map((q, k) => q - n[k] * (a[0] * n[0] + a[1] * n[1] + a[2] * n[2])); l = Math.hypot(...v); } v = v.map((q) => q / l); let u = [v[1] * n[2] - v[2] * n[1], v[2] * n[0] - v[0] * n[2], v[0] * n[1] - v[1] * n[0]];
    if (turn) { const c = Math.cos(turn), s = Math.sin(turn), w = u.map((q, k) => q * c + v[k] * s); v = v.map((q, k) => q * c - u[k] * s); u = w; }
    const first = next, big = Math.hypot(wide, long), deep = Math.max(0.05, Math.min(0.2, big * 0.6)); let many = 0; serial += 1; const mine = serial;
    const point = (q) => { const o = (first + many) % CORNERS; at.set([q[2], q[3], q[4]], o * 3); on.set([q[0], q[1], kind, much], o * 4); say.set([mine, born, luck, 0], o * 4); tint.set(q.paint, o * 3); many += 1; };
    const tell = (c) => { const x = c[0] - p[0], y = c[1] - p[1], z = c[2] - p[2]; return [(x * u[0] + y * u[1] + z * u[2]) / wide, (x * v[0] + y * v[1] + z * v[2]) / long, c[0], c[1], c[2], x * n[0] + y * n[1] + z * n[2]]; };
    surface.near(p, n, big, (A, B, C, of, under) => {
      if (many > EACH - 21) return true; if (only && of !== only) return false; poly.length = 0; poly.push(tell(A), tell(B), tell(C)); cut(0, 1); cut(0, -1); cut(1, 1); cut(1, -1); if (poly.length < 3) return false; let mid = 0; for (const q of poly) mid += q[5]; mid /= poly.length; if (Math.abs(mid) > deep) return false;
      /* (Blood has its own colour whatever it lies on: so much darker or lighter than that is it made there.) */ const paint = kind >= MARK.splash && kind <= MARK.drip ? dye.map((v, k) => Math.min(1.3, v / Math.max(0.10, under[k]))) : dye; for (const q of poly) q.paint = paint; for (let k = 1; k < poly.length - 1; k += 1) { point(poly[0]); point(poly[k]); point(poly[k + 1]); } return false;
    }, deep + 0.02); if (!many) { serial -= 1; return false; }
    // (Whatever lay in the room it took is gone, and whoever is too old.)
    for (const one of kept) { if (!one.many) continue; const from = (one.first - first + CORNERS) % CORNERS; if (from < many || (CORNERS - from < one.many)) one.many = 0; } while (kept.length && (!kept[0].many || mine - kept[0].serial >= MOST)) { if (kept[0].many) wipes(kept[0]); kept.shift(); }
    kept.push({ first, many, kind, at: p, serial: mine, stays, asked: born + 0.05 }); const end = first + many; touched(first, Math.min(many, CORNERS - first)); if (end > CORNERS) touched(0, end - CORNERS); next = end % CORNERS; used = end > CORNERS ? CORNERS : Math.max(used, end); g.setDrawRange(0, used); return true;
  };
  return {
    /** How many of a kind lie within `r` of a point, those still to come among them. */
    near(p, r, kind) { const by = (one) => one.kind === kind && Math.hypot(...one.at.map((v, k) => v - p[k])) < r; let many = 0; for (const one of kept) if (one.many && by(one)) many += 1; for (const one of waits) if (by(one)) many += 1; return many; },
    /** Those kinds are gone that lie within `r` of a point. */
    lifts(p, r, kinds) { for (const one of kept) if (one.many && kinds.includes(one.kind) && Math.hypot(...one.at.map((v, k) => v - p[k])) < r) wipes(one); waits = waits.filter((one) => !(kinds.includes(one.kind) && Math.hypot(...one.at.map((v, k) => v - p[k])) < r)); },
    meshes, get many() { return kept.length; }, get corners() { return used; },
    /** Somewhere on something: `kind` of MARK; `at`, `n`: where and which way that faces; `wide`, `long`: half of it, in metres; `up`: where its top goes; `only`: on what alone; `stays`: surface.js's. It is laid in this picture or one of the next. */
    put(kind, spot, n, wide, { long = wide, turn = dice() * 6.283, up = null, much = 1, tint: dye = [0, 0, 0], only = "", stays = null, after = 0 } = {}) { if (waits.length < WAITS) waits.push({ kind, at: spot, n, wide, long, turn: up ? 0 : turn, up, much, tint: dye, only, stays, luck: dice(), due: born + after }); },
    step(dt) {
      born += dt; own.now.value = born; own.newest.value += (serial - own.newest.value) * (1 - Math.exp(-dt * 3)); own.flat_.value = film && film.value < 0.5 ? 1 : 0;
      let many = 0; for (let n = 0; n < waits.length && many < A_PICTURE; n += 1) { if (waits[n].due > born) continue; const [one] = waits.splice(n, 1); n -= 1; many += one.wide > 1 ? A_PICTURE : 1; lay(one); }
      for (const one of kept) if (one.many && one.stays && one.asked < born) { if (!one.stays()) wipes(one); one.stays = null; }
    },
    clear() { waits = []; kept.length = 0; next = used = 0; g.setDrawRange(0, 0); },
    dispose() { for (const mesh of meshes) mesh.removeFromParent(); g.dispose(); dim.dispose(); shine.dispose(); },
  };
};
