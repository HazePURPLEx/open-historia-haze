/*! Open Historia — made worlds: the sea bloom, the one large animal, how it is built and how it looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lies at the top of the open sea like a low island, and out of its back stand two rows of petals of clear skin, higher than a house, with which it drinks the light. Before it dives it lays them down along its back, one after the other.
// Two nets: the body (solid, with its hems, its feelers and its lamps on stalks), and what is clear (the petals, the foam round it). Measures in parts of its length, its nose at z = -0.5, the water at y = 0.
import { BufferAttribute } from "three";
import { hash, mix } from "../noise.js";
import { animalLook, clay, SEEN } from "./light.js";

const TURN = Math.PI * 2, LOW = -0.022, WIDE = 0.150, HIGH = 0.082, full = (t) => Math.sin(Math.PI * Math.min(1, 0.05 + t ** 0.52 * 0.95)) ** 0.62 * (1 - 0.36 * t) + 0.004;
// (Its back isn't smooth: folds run along it, and it lies higher in the middle.)
const skin = (t, a, k = 1) => { const f = full(t), up = Math.sin(a), fold = 1 + (0.045 * Math.cos(a * 11 + 3 * t) * Math.max(0, up) + 0.050 * Math.sin(t * 31 + 2 * Math.cos(a)) * Math.max(0, up) + 0.030 * Math.sin(t * 19 + a * 3)) * Math.sin(Math.PI * t); return [Math.cos(a) * f * WIDE * k * fold, LOW + up * f * HIGH * k * (up > 0 ? 1 : 0.9) * fold + 0.012 * Math.max(0, up) * Math.sin(t * 9), t - 0.5]; };
export const PETALS = [[0.20, 0.27, 0.20], [0.30, 0.37, 0.25], [0.41, 0.42, 0.28], [0.52, 0.39, 0.26], [0.63, 0.30, 0.22], [0.73, 0.20, 0.16]];
const RIBBONS = [{ angle: -0.05, from: 0.10, to: 0.97, out: 0.13, back: 0.16, peak: 0.42 }, { angle: -0.55, from: 0.30, to: 0.95, out: 0.10, back: 0.30, peak: 0.6 }, { angle: 0.15, from: 0.84, to: 1, out: 0.10, back: 3.6, tail: 1 }];

/** `on`: how far along, how far out (or up), what it is (0 body, 1 hem, 2 feeler, 3 stalk), which way it stands out. */
export const bloomBody = (fine = 1) => {
  const net = clay(), less = (n, least) => Math.max(least, Math.round(n * fine));
  net.sheet((u, v) => skin(v, u * TURN), less(56, 10), less(48, 10), (u, v) => [v, u, 0, 0], (u, v) => [0, LOW, Math.min(0.42, Math.max(-0.42, v - 0.5))]);
  for (const { angle, from, to, out, back, tail = 0, peak = 0.5 } of RIBBONS) for (const s of [-1, 1]) {
    const a = s > 0 ? angle : Math.PI - angle, d = [Math.cos(a), Math.sin(a)], long = (u) => out * (Math.sin(Math.PI * u ** (Math.log(0.5) / Math.log(peak))) ** 0.7 * (1 - tail) + tail * (0.5 + 0.5 * u));
    net.sheet((u, v) => { const t = mix(from, to, u), [x, y, z] = skin(Math.min(1, t), a, 0.9), l = long(u) * v; return [x + d[0] * l * (tail ? 0.35 + 0.4 * Math.sin(v * 2) : 1), y + d[1] * l * (tail ? 0.2 : 1), z + back * l * (0.6 + 0.8 * v) * (tail ? 1 : 0.5 + u)]; }, less(tail ? 5 : 54, tail ? 2 : 9), less(tail ? 26 : 5, tail ? 6 : 1), (u, v) => [tail ? v : mix(from, to, u), tail ? u : v, tail ? 1.5 : 1, a]);
  }
  if (fine > 0.5) for (let n = 0; n < 14; n += 1) { const a = Math.PI * (1 + (n + 0.5) / 14), l = 0.13 + 0.12 * hash(n, 1, 9); net.sheet((u, v) => { const w = (u - 0.5) * (v > 0.93 ? 0.010 : 0.0035), [x, y, z] = skin(0.06, a, 0.9); return [x * (1 + v) + w, y - 0.05 * v - 0.05 * v * v, z - l * v * (1 - 0.35 * v)]; }, 1, 10, (u, v) => [0.05, v, 2, n]); }
  // (Lamps on stalks, all along the middle between the petals.)
  for (let n = 0; n < (fine > 0.5 ? 9 : 5); n += 1) { const t = fine > 0.5 ? 0.17 + n * 0.075 : 0.2 + n * 0.14, tall = 0.05 + 0.05 * Math.sin(Math.PI * t) + 0.02 * hash(n, 2, 9), foot = skin(t, Math.PI / 2 + (n % 2 ? 0.12 : -0.12), 0.97), wide = (v) => (v < 0.80 ? 0.0022 - 0.0006 * v : 0.0100 * Math.sin(Math.PI * Math.min(1, 0.08 + (v - 0.80) / 0.218)) ** 0.6); net.sheet((u, v) => { const a = u * TURN, w = wide(v); return [foot[0] * (1 + v) + Math.cos(a) * w, foot[1] + tall * v, foot[2] + 0.02 * v * v + Math.sin(a) * w]; }, less(8, 4), less(14, 7), (u, v) => [t, v, 3, n], (u, v) => [foot[0] * (1 + v), foot[1] + tall * v, foot[2] + 0.02 * v * v]); }
  return net.done();
};

/** The petals and the foam. `on`: across (0 to 1), how far up, which petal it is (or -1: foam), its side; `root`: where it stands and how far it leans out when it is open. */
export const bloomPetals = (fine = 1) => {
  const net = clay(), roots = [], less = (n, least) => Math.max(least, Math.round(n * fine)), mark = (root) => { while (roots.length < (net.pos.length / 3) * 4) roots.push(...root); };
  for (const [n, [t, tall, wide]] of PETALS.entries()) for (const s of [-1, 1]) {
    const a = Math.PI / 2 - s * (0.55 + 0.10 * (n % 2)), foot = skin(t, a, 0.96), half = (v) => wide * 0.5 * (0.10 + 0.90 * Math.sin(Math.PI * v ** 0.78 * 0.985 + 0.012) ** 0.62) * Math.sqrt(Math.max(0, 1 - v ** 7)), luck = hash(n, s + 2, 5);
    net.sheet((u, v) => { const w = (u - 0.5) * 2, ruffle = Math.abs(w) ** 3 * v; return [s * (0.10 * tall * Math.sin(v * 2.4) - 0.44 * half(v) * w * w * (1 - 0.4 * v)) + ruffle * 0.009 * Math.sin(v * 22 + w * 4 + luck * 9), tall * (v - 0.06 * w * w * v * (1 - v)), w * half(v) + 0.16 * tall * v * v + 0.007 * v * Math.sin(v * 12 + luck * 6)]; }, less(20, 6), less(26, 7), (u, v) => [u, v, n, s]); mark([...foot, 0.42 + 0.20 * (n % 2) + 0.10 * luck]);
  }
  // (Foam: a collar where the water stands against its body, drawn out behind it.)
  net.sheet((u, v) => { const a = u * TURN, t = 0.5 - 0.5 * Math.cos(a), x = Math.sin(a) * (full(Math.min(1, t * 0.98 + 0.01)) * WIDE * mix(0.80, 1, v) + 0.075 * v * (0.35 + t)), z = t - 0.5 + (t > 0.5 ? (t - 0.5) * 2 : (t - 0.5) * 0.16) * v * 0.35; return [x, 0, z]; }, less(64, 20), 4, (u, v) => [u, v, -1, 0]); mark([0, 0, 0, 0]);
  const g = net.done(); g.setAttribute("root", new BufferAttribute(new Float32Array(roots), 4)); return g;
};

// `how`: nose up, how far it bends, its length in metres, where its waves are; `own`: how far it is open (0 to 1), its luck, the height of its water, how hard it swims.
const HEAD = `attribute vec4 on,at,how,own;varying vec4 vOn;varying vec3 vN,vOwn;${SEEN}
vec3 bent(vec3 p){p.x+=how.y*(p.z+.1)*(p.z+.1)*sign(p.z+.1)*.7;return p;}
void out3(vec3 p,vec3 n){vec3 q=bent(p)*how.z;float a=how.x,s=sin(a),c=cos(a);q.yz=vec2(q.y*c-q.z*s,q.y*s+q.z*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);a=at.w;s=sin(a);c=cos(a);q=vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z);vN=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);vOn=on;vOwn=vec3(own.x,own.y,own.w);gl_Position=seen_(at.xyz+q,own.z,0.);}`;
const v3 = (hex) => { const n = parseInt(hex.slice(1), 16), f = (c) => ((c / 255) ** 2.2).toFixed(4); return `vec3(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
export const bodyLook = (all, light, { back, moss, belly, line, hem, edge, glow, glow2 }) => animalLook({ ...all, ...light }, {
  vertex: `${HEAD}
void main(){vec3 p=position,n=normal;float go=how.w*6.2832,part=on.z;
if(part>.9&&part<1.2){float k=on.x*26.-go*1.1,w=on.y*(.55+.45*on.y);p.y+=.020*sin(k)*w;p.z+=.006*cos(k)*w;n=normalize(vec3(0.,1.,-.62*cos(k)*w)+.25*n);}
else if(part>1.2&&part<1.7){float q=on.x;p.x+=q*(.05*sin(q*5.-go*.7+on.w)+.03*sin(q*9.-go*1.3));p.y+=q*(.018*sin(q*7.-go+on.w*2.)-.02);n=normalize(vec3(.3*sin(q*5.-go*.7),1.,-.4*cos(q*7.-go)));}
else if(part>1.7&&part<2.5){float q=on.y*on.y;p.x+=q*.03*sin(go*.5+on.w*1.7);p.y+=q*.022*sin(go*.37+on.w*2.3);}
else if(part>2.5){float q=on.y*on.y;p.x+=q*.010*sin(seconds*.8+on.w*1.9);p.z+=q*(.008*sin(seconds*.63+on.w)+.09*(1.-own.x));p.y-=on.y*.05*(1.-own.x);}
out3(p,n);}`,
  fragment: `varying vec4 vOn;varying vec3 vN,vOwn;
void main(){vec3 v=normalize(vAt-eye),n=normalize(vN);float part=vOn.z,t=vOn.x,solid=1.;if(part<.5&&dot(n,v)>.25)discard;if(dot(n,v)>0.)n=-n;vec3 c,glow=vec3(0.),h=normalize(toSun-v);float wetness=0.,run=fract(seconds*.09+vOwn.y);
if(part<.5){float up=sin(vOn.y*6.2832),a=vOn.y;vec4 g=texture2D(grain,vec2(t*1.7,a*2.2)),f=texture2D(grain,vec2(t*7.,a*8.)),e=texture2D(grain,vec2(t*23.,a*26.));vec3 b=normalize(cross(n,vec3(0.,0.,1.)+1e-4));n=normalize(n+((f.r-.5)*.55+(e.r-.5)*.40)*b+((f.g-.5)*.55+(e.g-.5)*.40)*vec3(0.,.3,1.));
// (Dark slate that goes over into sea green, with pale spots in swarms, larger ones along its middle, and moss in its folds where it lies dry.)
vec2 s_=vec2(t*34.,a*30.)+(g.rg-.5)*2.2,c_=floor(s_);vec2 j_=fract(sin(vec2(dot(c_,vec2(12.9,78.2)),dot(c_,vec2(39.3,11.1))))*43758.5);float spot=smoothstep(.34,.20,length(fract(s_)-.5-(j_-.5)*.35)/(.45+.75*j_.x))*step(.30,j_.y+.35*(g.b-.5))*smoothstep(.55,.2,fwidth(s_.x)),fold=.5+.5*cos(a*6.2832*14.+3.*t);c=mix(${v3(back)},${v3(hem)}*.55,smoothstep(.35,.75,g.g+.25*(1.-up)));c=mix(c,${v3(line)},spot*smoothstep(-.1,.5,up)*(.45+.4*f.b));c=mix(c,${v3(moss)},smoothstep(.45,.75,g.b+.35*(1.-fold)-.10)*smoothstep(.45,.8,up)*.75);c=mix(c,${v3(belly)},smoothstep(-.05,-.6,up));c*=.62+.38*smoothstep(.1,.8,fold)+.25*(e.b-.5);
wetness=.55+.45*smoothstep(.55,.35,g.r);
float side=min(abs(a-.03),abs(a-.47)),row_=t*74.+3.*g.r,lot_=fract(sin(floor(row_)*12.9)*437.5),dots=smoothstep(.011,.003,length(vec2((fract(row_)-.5)*.016,side-.030*lot_+.006)))*step(.25,lot_)*(.4+.6*lot_)*smoothstep(.05,.12,t)*smoothstep(.96,.80,t);c=mix(c,${v3(edge)},dots*.7);glow+=${v3(glow)}*dots*(1.2+3.*exp(-pow((t-run*1.6+.3)*6.,2.)))+${v3(glow2)}*spot*smoothstep(.1,.6,up)*.30;
float sun=max(dot(n,toSun),0.);c=c*(wlSun*(sun*.92+.06)*(1.+net_(vAt)*.8*step(0.001,vWet.x))+around_(n)*1.1);c+=(wlSun*(pow(max(dot(n,h),0.),44.)*.55+pow(max(dot(n,h),0.),300.)*2.)+around_(reflect(v,n))*.30*pow(1.-abs(dot(n,v)),3.))*wetness;}
else if(part<1.7){float r=part<1.2?vOn.y:abs(vOn.y-.5)*2.,ray=smoothstep(.40,.10,abs(fract(t*90.)-.5))*smoothstep(.5,.2,fwidth(t)*90.);c=mix(${v3(hem)},${v3(edge)},smoothstep(.55,1.,r));solid=mix(.92,.42,smoothstep(0.,.5,part<1.2?r:t*2.))+.20*ray*(1.-r)+.35*smoothstep(.90,1.,r);solid=clamp(solid,0.,.96);float through=max(-dot(n,toSun),0.);c=c*(wlSun*(max(dot(n,toSun),0.)*.8+through*.6+.1)*(1.+.7*net_(vAt))+around_(n)*1.1);glow+=${v3(glow)}*(smoothstep(.72,1.,r)*(.5+1.6*exp(-pow((t-run*1.6+.3)*5.,2.)))+.10*ray);}
else if(part<2.5){float tip=smoothstep(.93,.96,vOn.y);c=mix(${v3(hem)},${v3(edge)},tip)*(wlSun*.6+around_(n));solid=.85;glow=${v3(glow)}*tip*3.;}
else{float bulb=smoothstep(.79,.82,vOn.y);c=mix(${v3(moss)},${v3(line)},smoothstep(.2,.8,vOn.y));c=mix(c,${v3(edge)},bulb);c=c*(wlSun*(max(dot(n,toSun),0.)+.12)+around_(n))+wlSun*pow(max(dot(n,h),0.),80.)*bulb;glow=${v3(glow2)}*bulb*(2.2+.8*sin(seconds*.9+vOn.w*2.1));}
glow*=lamps*1.7;wet_(c,glow,solid);gl_FragColor=out_(c,glow,solid);}`,
});
export const petalLook = (all, light, { line, hem, edge, petal, petal2, heart, glow, glow2 }) => animalLook({ ...all, ...light }, { writes: false,
  vertex: `attribute vec4 root;${HEAD}
void main(){vec3 p=position,n=normal;if(on.z<-.5){float s=how.z;vec3 q=bent(p)*s;float a=at.w,e=sin(a),c=cos(a);vN=vec3(0.,1.,0.);vOn=vec4(on.x,on.y,-1.,smoothstep(-.050*s,-.012*s,at.y-own.z));vOwn=own.xyw;vec3 w=vec3(at.x+c*q.x-e*q.z,own.z+.05,at.z+e*q.x+c*q.z);w.y+=(sin(w.x*.21+seconds*.9)+sin(w.z*.27-seconds*1.1+w.x*.07))*.045;gl_Position=seen_(w,-1e4,0.);return;}
float k=on.z,h=on.y,o=smoothstep(k*.07,k*.07+.62,own.x),wind=seconds+own.y*40.+k*1.3;p.x+=h*h*(.020*sin(wind*.55+h*2.)+.008*sin(wind*1.3-h*5.+on.x*3.))*(.3+.7*o);p.z+=h*h*.014*sin(wind*.47+1.)*o;
// (Laid down it wraps itself round the back; open it stands, and leans out.)
p.x+=on.w*(1.-o)*(-.55)*(on.x-.5)*(on.x-.5)*.30;
float a=mix(1.50,-.05+.05*sin(wind*.31),o),s=sin(a),c=cos(a);p.yz=vec2(p.y*c-p.z*s*(o*2.-1.>0.?1.:.35),p.y*s+p.z*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);a=-on.w*mix(.34,root.w+.05*sin(wind*.4),o);s=sin(a);c=cos(a);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);p+=root.xyz;p.y+=(1.-o)*.004*k;out3(p,n);vOwn.x=o;}`,
  fragment: `varying vec4 vOn;varying vec3 vN,vOwn;
// (The water mirrors what stands out of it, not what has dived: while it is drawn the eye lies under it.)
void main(){if(eye.y<waterAt&&vAt.y<waterAt)discard;vec3 v=normalize(vAt-eye),n=normalize(vN);if(dot(n,v)>0.)n=-n;vec3 c,glow=vec3(0.),h_=normalize(toSun-v);float solid;
if(vOn.z<-.5){vec4 g=texture2D(grain,vAt.xz*.21+vec2(seconds*.03,-seconds*.02)),f=texture2D(grain,vAt.xz*.71-vec2(seconds*.05,seconds*.04));float r=vOn.y;solid=smoothstep(.42+.5*r,.86+.25*r,g.r*.6+f.g*.5+.22*(1.-r)+.10*sin(seconds*1.1+vAt.x*.3))*smoothstep(1.,.55,r)*smoothstep(0.,.10,r)*.85*vOn.w;c=foam*(wlSun*(max(toSun.y,0.)*.8+.1)+around_(vec3(0.,1.,0.))*.9);gl_FragColor=out_(c,vec3(0.),solid);return;}
float x=(vOn.x-.5)*2.,y=vOn.y,k=vOn.z,o=vOwn.x,ax=abs(x),slant=1.-abs(dot(n,v));vec4 g=texture2D(grain,vec2(x*.35+k*.37,y*.8+vOn.w*.21)),f=texture2D(grain,vec2(x*1.9+k,y*3.7));
// (Veins: one up the middle, from it others that run up and outwards and fork.)
float q=(y-.42*ax-.10*ax*ax+.03*(g.r-.5))*13.,w=fwidth(q),vein=smoothstep(.10+w*.6,.03,abs(fract(q)-.5))*smoothstep(1.1,.3,w)*smoothstep(1.,.75,ax),q2=(y*1.6+.5*ax+.07*(g.g-.5))*31.,w2=fwidth(q2),fork=smoothstep(.16+w2*.6,.04,abs(fract(q2)-.5))*smoothstep(.9,.25,w2)*smoothstep(.10,.45,ax),mid=smoothstep(.030+fwidth(x),.008,ax)*(1.-.6*y),px=fwidth(ax)+fwidth(y),rim_=max(smoothstep(.90-px,.985,ax),smoothstep(.95-px,.99,y)),root=smoothstep(.34,.02,y+.10*(g.b-.5));
vec3 a=mix(${v3(petal)},${v3(petal2)},smoothstep(.25,.95,y+.30*(ax-.4)+.35*(g.r-.5)+.06*(k-2.5)));a=mix(a,${v3(heart)},root);c=mix(a,${v3(line)},max(vein*.45,mid*.7)+.18*fork);c=mix(c,${v3(edge)},rim_*.75);c*=mix(vec3(1.),.72+.62*cos(6.2832*(slant*.7+y*.6+vec3(.0,.33,.66))),.26*slant);
solid=clamp(.36+.22*vein+.10*fork+.30*mid+.45*root+.32*rim_+.32*pow(slant,3.)+.20*(g.r-.5)+.10*(f.r-.5)+.22*(1.-o),0.,.95);
float sun=max(dot(n,toSun),0.),through=max(-dot(n,toSun),0.);c=c*(wlSun*(sun*.60+.10)+around_(n)*.95)+mix(a,a*a*1.4,.4)*wlSun*(through*1.05+.6*pow(max(dot(v,toSun),0.),5.))+wlSun*pow(max(dot(n,h_),0.),70.)*.35;
float run=exp(-pow((y-fract(seconds*.11+k*.07)*1.7+.3)*4.,2.));glow=${v3(glow)}*(rim_*(.22+1.0*run)*(.5+.9*f.g)+vein*(.02+.34*run)*(.35+1.1*g.b)+fork*(.01+.08*run))+${v3(glow2)}*(root*.50+mid*.30)+a*.10*(1.-y*.5);glow*=lamps*1.6*(.35+.65*o);if(vWet.x>0.){/* (Laid down they lie many deep: each counts for less there, or together they would hide the water.) */solid*=mix(.22,1.,o);glow*=mix(.5,1.,o);wet_(c,glow,solid);}gl_FragColor=out_(c,glow,clamp(solid,0.,1.));}`,
});
