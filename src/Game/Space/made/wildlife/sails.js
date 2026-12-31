/*! Open Historia — made worlds: gliders, how they are built and how they look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No bird: no feathers, no beak, no legs. A slim soft body, kin to the fish below it (fish.js), hangs between two pairs of sails of clear skin that the sun shines through, with a low sail along its back, two feelers and one long ribbon for a tail.
// It hardly beats: a slow wave runs out through its sails, and between two waves it only glides. At rest it lies on its belly across whatever holds it, its sails furled upright over its back, and its ribbon hangs down.
// One net with two poses, in flight and at rest, and each point goes from one to the other: so it lands and takes off without a second model. In metres for one of size 1 (its sails 1.6 across), its front to -z; at rest its belly lies on y = 0.
import { BufferAttribute } from "three";
import { clamp } from "../noise.js";
import { animalLook, clay, SEEN } from "./light.js";

const TURN = Math.PI * 2, HALF = 0.26;
/** Its sails: how far from the middle and how high they begin, how long, where their front edge lies and how deep they are (`k`: 0 at the body, 1 at the tip). The tip runs out into a thin trail. */
const SAILS = [
  { x: 0.034, y: 0.012, long: 0.76, fore: (k) => -0.170 - 0.075 * Math.sin(Math.PI * k ** 0.8) + 0.36 * k ** 2.3, deep: (k) => 0.270 * (1 + 0.32 * Math.sin(Math.PI * k ** 0.9)) * (1 - k ** 3) ** 0.75 + 0.004, trail: (k) => 0.34 * Math.max(0, (k - 0.80) / 0.20) ** 2.6 * (k > 0.985 ? 0.92 : 1), tall: 0.33, lean: 0.30 },
  { x: 0.026, y: 0.004, long: 0.33, fore: (k) => 0.095 + 0.24 * k ** 1.3, deep: (k) => 0.135 * (1 + 0.25 * Math.sin(Math.PI * k)) * (1 - k ** 3) ** 0.75 + 0.003, trail: (k) => 0.17 * Math.max(0, (k - 0.76) / 0.24) ** 2.4, tall: 0.15, lean: 0.24 },
];
const full = (t) => Math.sin(Math.PI * Math.min(1, 0.03 + t ** 0.62 * 0.97)) ** 0.75 * (1 - 0.30 * t) + 0.03;
/** The middle of its body at t (0 its front, 1 where the ribbon begins): [height, z]. At rest it lifts its front a little and its end bends down over the edge. */
const spine = (t, rest) => (rest ? [0.036 + 0.075 * (1 - t) ** 2.2 - 0.085 * Math.max(0, t - 0.55) ** 1.6 * 2.0, (t * 2 - 1) * HALF * 0.96] : [0.012 * Math.sin(Math.PI * t), (t * 2 - 1) * HALF]);
const pose = (rest, fine) => {
  const net = clay(), less = (n, least) => Math.max(least, Math.round(n * fine)), skin = (t, a) => { const [y, z] = spine(t, rest), low = Math.sin(a) < 0 ? 0.80 : 1; return [Math.cos(a) * full(t) * 0.050, y + Math.sin(a) * full(t) * 0.040 * low, z]; };
  net.sheet((u, v) => skin(v, u * TURN), less(12, 6), less(16, 7), (u, v) => [v, u, 0, 0], (u, v) => { const [y, z] = spine(Math.min(0.94, Math.max(0.06, v)), rest); return [0, y, z]; });
  for (const [n, one] of SAILS.entries()) for (const s of [-1, 1]) {
    const at = rest
      // (Furled: both sails of a pair stand side by side over its back, drawn together in pleats and swept behind.)
      ? (k, v) => { const z = one.fore(0) + 0.03 + (n ? -0.03 : 0), [y] = spine(clamp((z / HALF + 1) / 2), true), d = one.deep(k) * (0.66 - 0.10 * k) * (1 - k ** 2.2) ** 0.8 + 0.002; return [s * (0.006 + 0.016 * Math.sin(Math.PI * Math.min(1, k * 1.1)) + 0.0045 * Math.sin(v * 26 + n) * Math.min(1, k * 4)), y + 0.018 + one.tall * Math.sin(k * 1.35) ** 0.95 - 0.16 * d * v, z + one.lean * k ** 1.7 + d * v]; }
      : (k, v) => [s * (one.x + one.long * k), one.y, one.fore(k) + (one.deep(k) + one.trail(k)) * v];
    // (More points towards the tip, where it runs out into its trail.)
    const k = (u) => u * (1.35 - 0.35 * u); net.sheet((u, v) => at(k(u), v), less(24, 9), less(5, 2), (u, v) => [k(u), v, 1 + n, s], rest ? (u, v) => { const p = at(k(u), v); return [p[0] - s, p[1], p[2]]; } : (u, v) => { const p = at(k(u), v); return [p[0], p[1] - 1, p[2]]; });
  }
  // The low sail along its back, and the ribbon: [how far across, how far along].
  const back = (u, v) => { const t = 0.20 + 0.62 * u, [y, z] = spine(t, rest), h = (rest ? 0.035 : 0.085) * Math.sin(Math.PI * u ** 1.4) ** 0.8; return [0, y + full(t) * 0.036 + h * v, z + 0.09 * v * (0.3 + u)]; }; net.sheet(back, less(10, 4), less(2, 1), (u, v) => [u, v, 3, 0], (u, v) => { const p = back(u, v); return [-1, p[1], p[2]]; });
  const wide = (v) => 0.030 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, v * 1.6 + 0.12)) ** 0.8) * (1 - v ** 4) + 0.012 * Math.exp(-(((v - 0.94) / 0.04) ** 2)) + 0.002, [endY, endZ] = spine(0.97, rest);
  const ribbon = (u, v) => { const x = (u - 0.5) * 2 * wide(v); return rest ? [x, endY - 0.80 * v * (0.35 + 0.65 * Math.min(1, v * 3)) * 0.92, endZ + 0.055 * Math.sin(Math.min(1, v * 4) * Math.PI / 2)] : [x, endY, endZ + 1.02 * v]; }; net.sheet(ribbon, 2, less(30, 10), (u, v) => [u, v, 4, 0], (u, v) => { const p = ribbon(u, v); return rest ? [p[0], p[1], p[2] - 1] : [p[0], p[1] - 1, p[2]]; });
  if (fine > 0.6) for (const s of [-1, 1]) { const [x, y, z] = skin(0.05, Math.PI / 2 - s * 0.9), feeler = (u, v) => { const w = (u - 0.5) * 2 * (0.0028 + 0.0050 * Math.exp(-(((v - 0.95) / 0.05) ** 2))); return [x + s * (0.10 * v ** 0.8) + w, y + (rest ? 0.12 : 0.045) * v ** 0.8, z - 0.05 * Math.sin(v * 2.2) + 0.12 * v * v]; }; net.sheet(feeler, 1, 10, (u, v) => [u, v, 5, s], (u, v) => { const p = feeler(u, v); return [p[0], p[1] - 1, p[2]]; }); }
  return net;
};
export const sailShape = (fine = 1) => { const open = pose(false, fine), shut = pose(true, fine), g = open.done(); g.setAttribute("sit", new BufferAttribute(new Float32Array(shut.pos), 3)); g.setAttribute("sitN", new BufferAttribute(new Float32Array(shut.nor), 3)); return g; };

/** `how`: front up, lean to its side, size, where its beat is; `own`: how far it is at rest (0 flies, 1 rests), how strongly it beats, its luck, where it turns its front. */
export const sailLook = (all, light, { back, side, belly, line, sail, sail2, hem, glow, glow2 }) => {
  const v = (hex) => { const n = parseInt(hex.slice(1), 16), f = (c) => ((c / 255) ** 2.2).toFixed(4); return `vec3(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }, [A, B] = SAILS.map((one) => `vec3(${one.x.toFixed(3)},${one.y.toFixed(3)},${one.long.toFixed(3)})`);
  return animalLook({ ...all, ...light }, {
    vertex: `attribute vec4 on,at,how,own;attribute vec3 sit,sitN;varying vec4 vOn;varying vec3 vN,vOwn;${SEEN}
void main(){vec3 p=position,n=normal,s=sit,m=sitN;float part=on.z,go=how.w*6.28318,beat=own.y,rest=own.x,luck=own.z,wind=seconds+luck*40.;
// (The sails: a wave runs from the body out to the tips; the skin behind the front edge follows it a moment later, and its hem ripples in the wind.)
if(part>.5&&part<2.5){vec3 w=part<1.5?${A}:${B};float f=go-(part<1.5?0.:1.1),k=on.x,x=w.x,y=w.y,a=0.;for(int i=0;i<5;i++){float q=(float(i)+.5)/5.*k;a=.17-.34*q*q+.03*sin(wind*1.3)+beat*(.62*sin(f-1.9*q)*(.55+.45*q)+.08);x+=w.z*k/5.*cos(a);y+=w.z*k/5.*sin(a);}float c=on.y,late=cos(f-1.9*k-.5)*beat*k,wave=sin(k*17.+c*2.5-wind*6.5),r=(.007+.012*beat)*c*c*(.4+k);
y+=.028*sin(3.1416*c)*sin(3.1416*min(1.,k*1.15))-c*.11*late+r*wave;p=vec3(x*on.w,y,p.z+.05*max(cos(f),0.)*beat*k*k);n=normalize(vec3(-sin(a)*on.w-r*cos(k*17.+c*2.5-wind*6.5)*17.*.8*on.w,cos(a),.36*late-.30*cos(3.1416*c)*sin(3.1416*k)));s.x+=on.w*k*(.010*sin(wind*2.1+k*3.+c*4.));s.x+=k*k*.030*sin(wind*.9);s.z+=k*k*.018*sin(wind*1.2+1.);}
else if(part>2.5&&part<3.5){p.x+=on.y*.020*sin(on.x*9.-wind*6.);n.z+=.5*cos(on.x*9.-wind*6.)*on.y;}
// (The ribbon: it swings behind in long waves, and turns about itself.)
else if(part>3.5&&part<4.5){float q=on.y,b=min(1.,q*2.2),h=p.x,t=2.6*q*sin(wind*.7+q*2.)+.5;p.x=h*cos(t)+b*(.055*sin(wind*2.6-q*7.)+.05*q*sin(wind*1.1-q*3.));p.y+=h*sin(t)+b*(.060*sin(wind*2.2-q*6.+1.)-.05*q)+b*.06*beat*sin(go-q*5.);n=normalize(vec3(-sin(t),cos(t),.4*cos(wind*2.4-q*6.)));s.x+=q*q*.10*sin(wind*1.1-q*3.)+q*.02*sin(wind*2.3-q*6.);s.z+=q*q*(.05+.07*sin(wind*.8-q*2.));}
else if(part>4.5){float q=on.y*on.y;p.y+=q*.015*sin(wind*3.);s.x+=q*.022*sin(wind*1.3+on.w);s.y+=q*.014*sin(wind*1.7+on.w*2.);}
p.y-=.030*beat*sin(go-.4)*(1.-rest);
// (At rest it looks about with its front, and breathes.)
float front=smoothstep(.02,-.24,s.z)*step(part,.5)+step(4.5,part);s.x+=front*own.w*.050;if(part<.5)s.y=max(s.y,.002)*(1.+.05*sin(wind*1.9)*(1.-front))-(s.y<.002?.002-s.y:0.);
float k_=smoothstep(0.,1.,rest);p=mix(p,s,k_);n=normalize(mix(n,m,k_)+vec3(0.,1e-5,0.));vec3 q=p*how.z;float a=how.y,e=sin(a),c=cos(a);q.xy=vec2(q.x*c-q.y*e,q.x*e+q.y*c);n.xy=vec2(n.x*c-n.y*e,n.x*e+n.y*c);a=how.x;e=sin(a);c=cos(a);q.yz=vec2(q.y*c-q.z*e,q.y*e+q.z*c);n.yz=vec2(n.y*c-n.z*e,n.y*e+n.z*c);a=at.w;e=sin(a);c=cos(a);q=vec3(c*q.x-e*q.z,q.y,e*q.x+c*q.z);vN=vec3(c*n.x-e*n.z,n.y,e*n.x+c*n.z);vOn=on;vOwn=vec3(luck,k_,how.w);gl_Position=seen_(at.xyz+q,-1e4,0.);}`,
    fragment: `varying vec4 vOn;varying vec3 vN,vOwn;
void main(){vec3 v=normalize(vAt-eye),n=normalize(vN);float part=vOn.z,luck=vOwn.x,rest=vOwn.y,solid=1.;if(part<.5&&dot(n,v)>.30)discard;if(dot(n,v)>0.)n=-n;vec3 c,glow=vec3(0.),h=normalize(toSun-v),hue=mix(${v(glow)},${v(glow2)},smoothstep(.45,.75,luck));float sun=max(dot(n,toSun),0.),through=max(-dot(n,toSun),0.),slant=1.-abs(dot(n,v));
// (Light runs along it now and then, from its front to the end of its ribbon and out through its sails.)
float run=fract(seconds*.22+luck*7.);
if(part<.5){float t=vOn.x,up=sin(vOn.y*6.28318);vec4 g=texture2D(grain,vec2(t*1.3+luck*5.,vOn.y*.8+luck));c=mix(mix(${v(side)},${v(back)},smoothstep(.0,.75,up+.5*(g.r-.5))),${v(belly)},smoothstep(-.05,-.75,up));
// (Mother of pearl: where one looks along its skin it turns rose, then green.)
c*=mix(vec3(1.),.65+.65*cos(6.2832*(slant*.9+t*.8+vec3(.0,.36,.62))),.55*slant);float seam=smoothstep(.034,.010,abs(abs(vOn.y-.25)-.135))*smoothstep(.10,.25,t)*smoothstep(1.,.85,t),dots=mix(.25+.75*smoothstep(.34,.10,abs(fract(t*26.)-.5)),.6,smoothstep(.01,.03,fwidth(t)));c=mix(c,${v(line)},seam*dots*.6);
// (Two small dark eyes on each side, one behind the other.)
float b=min(abs(vOn.y-.04),abs(vOn.y-.46));float ey=min(length(vec2((t-.085)*1.7,b*.75)),length(vec2((t-.150)*1.7,b*.75))*1.5);c=mix(c,vec3(.010,.012,.016),smoothstep(.022,.017,ey));
c=c*(wlSun*(sun*.92+.08+.22*through)+around_(n)*1.25)+wlSun*(pow(max(dot(n,h),0.),30.)*.35+pow(max(dot(n,h),0.),220.)*1.2);glow=hue*seam*dots*(1.0+2.2*exp(-pow((t-run*3.)*3.,2.)));}
else if(part<3.5){float k=vOn.x,d=vOn.y,big=part<1.5?1.:part<2.5?.6:.35,q=(k+.09*d*d*(1.-k))*46.*big,w=fwidth(q),ray=smoothstep(.30,.06,abs(fract(q)-.5))*(.55+.45*fract(sin(floor(q)*12.9)*437.5))*smoothstep(.9,.25,w)+.22*smoothstep(.25,.9,w),px=fwidth(d);vec4 g=texture2D(grain,vec2(k*1.6*big+luck*3.,d*.5+luck));
float cross_=smoothstep(.10,.02,abs(fract(d*5.+.8*g.r+k*2.)-.5))*smoothstep(.25,.08,px*5.)*step(part,2.5),front=smoothstep(.085+px,.02,d)*(1.-.5*k),hem_=smoothstep(.90-px,.985,d),root=smoothstep(.42,.0,k+.12*(g.g-.5));if(part>2.5){root*=.5;front=0.;}
vec3 a=mix(${v(sail)},${v(sail2)},smoothstep(.1,.85,luck+.35*(k-.5)));c=mix(a,${v(hem)},max(hem_*.8,front*.7)+.20*ray);c=mix(c,${v(side)},root*.55);c*=mix(vec3(1.),.7+.7*cos(6.2832*(slant*.8+k*.7+d*.25+vec3(.0,.33,.66))),.30*slant);
solid=clamp(.31+.15*ray+.10*cross_+.40*root+.50*front+.34*hem_+.35*pow(slant,3.)+.16*(g.r-.5)+.22*rest,0.,.95);
// (The sun through its skin: that is what one sees of it from below.)
c=c*(wlSun*(sun*.62+.10)+around_(n)*.95)+mix(a,a*a*1.3,.35)*wlSun*(through*.95+.55*pow(max(dot(v,toSun),0.),6.))+wlSun*pow(max(dot(n,h),0.),60.)*.40;
float far_=exp(-pow((k-fract(run*1.)*1.6+.2)*4.5,2.));glow=hue*(hem_*(.60+1.4*far_)+front*(.16+.8*far_)+ray*(.05+.35*far_)+root*.10);}
else if(part<4.5){float q=vOn.y,x=abs(vOn.x-.5)*2.,far_=exp(-pow((q-run*1.7+.4)*5.,2.));c=mix(mix(${v(side)},${v(sail2)},smoothstep(.0,.35,q)),${v(hem)},smoothstep(.45,.95,x)*.7);solid=mix(.62,.34,smoothstep(.0,.3,q))+.35*smoothstep(.6,1.,x)+.25*smoothstep(.86,.95,q);c=c*(wlSun*(sun*.7+through*.75+.10)+around_(n));glow=hue*(smoothstep(.45,1.,x)*(.35+1.7*far_)+.30*far_+1.6*smoothstep(.88,.94,q));}
else{float tip=smoothstep(.86,.93,vOn.y);c=mix(${v(side)},${v(hem)},tip)*(wlSun*.6+around_(n));solid=.9;glow=hue*tip*2.6;}
glow*=lamps*1.15;solid=clamp(solid,0.,1.);gl_FragColor=out_(c,glow,solid);}`,
  });
};
