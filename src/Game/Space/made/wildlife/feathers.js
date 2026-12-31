/*! Open Historia — made worlds: birds, how they are built and how they look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A sea bird with two pairs of wings: long narrow ones before, shorter ones behind, which beat a moment after the first; and instead of a broad tail two long quills with a small vane at each end. One net with two poses, in flight and sitting, and
// each point goes from one to the other: so it lands and takes off without a second model. All in metres for a bird of size 1 (its wings 1.5 across), the beak to -z; sitting it stands on y = 0.
import { BufferAttribute } from "three";
import { clamp, mix } from "../noise.js";
import { animalLook, clay, SEEN } from "./light.js";

const TURN = Math.PI * 2, soft = (k) => k * k * (3 - 2 * k);
// Along its middle from the tail's root to the tip of the beak: [where, z, y, half as wide, half as high].
const FLIES = [[0, 0.20, 0.004, 0.012, 0.010], [0.12, 0.14, 0.002, 0.034, 0.030], [0.30, 0.04, 0.000, 0.047, 0.040], [0.48, -0.065, -0.002, 0.052, 0.049], [0.62, -0.155, 0.008, 0.037, 0.037], [0.71, -0.205, 0.016, 0.026, 0.027], [0.80, -0.248, 0.024, 0.029, 0.031], [0.87, -0.280, 0.021, 0.019, 0.019], [0.905, -0.295, 0.016, 0.0088, 0.0098], [0.95, -0.342, 0.010, 0.0044, 0.005], [1, -0.402, -0.006, 0.0007, 0.0007]];
const SITS = [[0, 0.130, 0.122, 0.012, 0.010], [0.12, 0.100, 0.148, 0.031, 0.028], [0.30, 0.050, 0.196, 0.050, 0.047], [0.48, 0.002, 0.258, 0.054, 0.054], [0.62, -0.030, 0.328, 0.035, 0.037], [0.71, -0.030, 0.392, 0.0225, 0.024], [0.80, -0.042, 0.446, 0.0275, 0.0295], [0.87, -0.074, 0.456, 0.019, 0.019], [0.905, -0.089, 0.452, 0.0088, 0.0098], [0.95, -0.136, 0.446, 0.0044, 0.005], [1, -0.194, 0.430, 0.0007, 0.0007]];
const along = (rows) => { const at = (t) => { let n = 1; while (n < rows.length - 1 && t > rows[n][0]) n += 1; const a = rows[Math.max(0, n - 2)], b = rows[n - 1], c = rows[n], d = rows[Math.min(rows.length - 1, n + 1)], k = clamp((t - b[0]) / (c[0] - b[0])), m = c[0] - b[0]; return [1, 2, 3, 4].map((q) => { const p = ((c[q] - a[q]) / (c[0] - a[0] || 1)) * m, r = ((d[q] - b[q]) / (d[0] - b[0] || 1)) * m; return (2 * k ** 3 - 3 * k * k + 1) * b[q] + (k ** 3 - 2 * k * k + k) * p + (-2 * k ** 3 + 3 * k * k) * c[q] + (k ** 3 - k * k) * r; }); }; return (t) => { const [z, y, w, h] = at(t), a = at(Math.max(0, t - 0.01)), b = at(Math.min(1, t + 0.01)), dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy) || 1; return { z, y, w: Math.max(0.0008, w), h: Math.max(0.0008, h), uz: dy / l, uy: -dz / l }; }; };
/** Its front wing and its hind wing: where they are joined, how long, how deep, how far back they reach. */
const WINGS = [{ from: [0.036, 0.022, -0.105], long: 0.715, deep: 0.165, fore: -0.050, back: 0.20, low: -0.40, high: 1.46, out: 1.12, end: 0.20 }, { from: [0.034, 0.012, 0.022], long: 0.50, deep: 0.135, fore: -0.018, back: 0.20, low: -0.85, high: 0.65, out: 1.05, end: 0.13 }];
const pose = (sits, fine) => {
  const net = clay(), spine = along(sits ? SITS : FLIES), less = (n, least) => Math.max(least, Math.round(n * fine)), on = (t, a, k = 1) => { const s = spine(t), x = Math.cos(a) * s.w * k, u = Math.sin(a) * s.h * k; return [x, s.y + u * s.uy, s.z + u * s.uz]; };
  // (Closer rings at its head than along its back.)
  const far = (v) => (v < 0.45 ? v / 0.45 * 0.60 : 0.60 + ((v - 0.45) / 0.55) * 0.40); net.sheet((u, v) => on(far(v), u * TURN), less(14, 7), less(28, 10), (u, v) => [far(v), u, 0, 0], (u, v) => { const s = spine(far(v)); return [0, s.y, s.z]; });
  for (const [n, one] of WINGS.entries()) for (const s of [-1, 1]) {
    const fore = (u) => one.fore * Math.sin(Math.PI * Math.min(1, u * 1.25)) + one.back * Math.max(0, (u - 0.34) / 0.66) ** 1.7, deep = (u) => one.deep * (1 - 0.18 * u) * (1 - u ** 3.2) ** 0.72 + 0.006;
    const open = (u, v) => [s * (one.from[0] + one.long * u), one.from[1] + 0.020 * Math.sin(Math.PI * Math.min(1, v * 1.2)) * (1 - u), one.from[2] + fore(u) + deep(u) * v];
    // (Folded: it lies along the flank, its tip past the root of the tail.)
    const shut = (u, v) => { const t = mix(0.66, -0.02 - 0.0, Math.min(1, u * 1.35)), past = Math.max(0, u * 1.35 - 1) / 0.35, r = spine(Math.max(0, t)), wide = soft(Math.min(1, u * 5 + 0.25)) * (1 - 0.86 * clamp((u - 0.35) / 0.65) ** 1.3), a = mix(0.72, mix(one.low, one.high, v), wide), k = one.out, w = Math.max(r.w, 0.026), h = Math.max(r.h, 0.028), x = Math.cos(a) * w * k + 0.003, q = Math.sin(a) * h * k; return [s * x * (1 - 0.35 * past), r.y + q * r.uy - 0.20 * one.end * past, r.z + q * r.uz + one.end * past]; };
    net.sheet(sits ? shut : open, less(12, 5), less(4, 2), (u, v) => [u, v, 1 + n, s], sits ? (u) => { const r = spine(Math.max(0, mix(0.66, 0, Math.min(1, u * 1.35)))); return [0, r.y, r.z]; } : (u, v) => { const p = open(u, v); return [p[0], p[1] - 1, p[2]]; });
  }
  const root = spine(0.02); for (const s of [-1, 1]) {
    // The two quills of its tail, and the short fan over them.
    const wide = (v) => 0.0046 + 0.024 * Math.exp(-(((v - 0.90) / 0.055) ** 2)), quill = (u, v) => { const x = s * (0.010 + (sits ? 0.035 : 0.12) * v * v) + (u - 0.5) * 2 * wide(v); return sits ? [x, Math.max(0.014, root.y * (1 - soft(Math.min(1, v * 1.5))) + 0.014 - 0.10 * Math.sin(Math.PI * Math.min(1, v * 1.5)) * 0.1), root.z + 0.40 * v] : [x, root.y + 0.012 * Math.sin(v * 4), root.z + 0.56 * v]; };
    net.sheet(quill, 2, less(16, 6), (u, v) => [u, v, 3, s], (u, v) => { const p = quill(u, v); return [p[0], p[1] - 1, p[2]]; });
    // (Its crest: five thin plumes that fan out over the back of its head, each with a small eye at its end.)
    if (fine > 0.6 && s > 0) for (const k of [0, 1, 2, 3, 4]) { const e = k - 2, p = on(0.815 - 0.006 * Math.abs(e), Math.PI / 2 + e * 0.34), long = 0.150 - 0.013 * e * e, plume = (u, v) => { const w = (u - 0.5) * 2 * (0.0019 + 0.0090 * Math.exp(-(((v - 0.89) / 0.075) ** 2)) * (v > 0.995 ? 0.2 : 1)), a = 0.42 + 0.95 * v, l = long * v; return [p[0] + e * (0.010 * v + 0.013 * v * v) + w, p[1] + Math.cos(a) * l * 1.12 - 0.003, p[2] + Math.sin(a) * l]; }; net.sheet(plume, 2, 14, (u, v) => [u, v, 5, k]); }
    if (fine > 0.6) { const hip = sits ? [s * 0.024, 0.165, 0.040] : [s * 0.020, -0.045, 0.075], knee = sits ? [s * 0.027, 0.075, 0.052] : [s * 0.018, -0.050, 0.130], foot = sits ? [s * 0.027, 0.006, 0.004] : [s * 0.016, -0.036, 0.185], leg = (a, b, r, r2, many) => net.sheet((u, v) => { const c = u * TURN, k = mix(r, r2, v), dy = Math.abs(b[1] - a[1]), dz = Math.abs(b[2] - a[2]), up = dy > dz; return [mix(a[0], b[0], v) + Math.cos(c) * k, mix(a[1], b[1], v) + (up ? 0 : Math.sin(c) * k), mix(a[2], b[2], v) + (up ? Math.sin(c) * k : 0)]; }, 5, many, (u, v) => [u, v, r > 0.01 ? 4 : 4.2, s], (u, v) => [0, 1, 2].map((q) => mix(a[q], b[q], v)));
      leg(hip, knee, 0.013, 0.0036, 3); leg(knee, foot, 0.0036, 0.0030, 2); for (const a of [-0.5, 0, 0.5, Math.PI]) { const far_ = a > 3 ? 0.018 : 0.034, end = sits ? [foot[0] + Math.sin(a) * far_, 0.003, foot[2] - Math.cos(a) * far_] : [foot[0] + Math.sin(a) * 0.008, foot[1], foot[2] + 0.024]; leg(foot, end, 0.0032, 0.0014, 1); } }
  }
  const fan = (u, v) => { const a = (u - 0.5) * (sits ? 0.34 : 0.95), l = 0.135 * v * (1 - 0.18 * Math.abs(u - 0.5)); return sits ? [Math.sin(a) * l, root.y - 0.30 * l * 0.7 + 0.006, root.z + Math.cos(a) * l * 0.9] : [Math.sin(a) * l, root.y + 0.006, root.z - 0.02 + Math.cos(a) * l]; }; net.sheet(fan, less(6, 3), less(4, 2), (u, v) => [u, v, 6, 0], (u, v) => { const p = fan(u, v); return [p[0], p[1] - 1, p[2]]; });
  return net;
};
export const birdShape = (fine = 1) => { const open = pose(false, fine), shut = pose(true, fine), g = open.done(); g.setAttribute("sit", new BufferAttribute(new Float32Array(shut.pos), 3)); g.setAttribute("sitN", new BufferAttribute(new Float32Array(shut.nor), 3)); return g; };

/** `how`: nose up, lean to its side, size, where its beat is (0 to 1); `own`: how far it sits (0 flies, 1 sits), how strongly it beats, its luck, how far its head is turned. */
export const birdLook = (all, light, { white, back, tip, band, neck, neck2, beak, leg, glow }) => {
  const v = (hex) => { const n = parseInt(hex.slice(1), 16), f = (c) => ((c / 255) ** 2.2).toFixed(4); return `vec3(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }, WING = WINGS.map((one) => `vec4(${one.from.map((c) => c.toFixed(3)).join(",")},${one.long.toFixed(3)})`);
  return animalLook({ ...all, ...light }, {
    vertex: `attribute vec4 on,at,how,own;attribute vec3 sit,sitN;varying vec4 vOn;varying vec3 vN,vOwn;${SEEN}
void main(){vec3 p=position,n=normal,s=sit,m=sitN;float part=on.z,go=how.w*6.28318,beat=own.y,sits=own.x;
if(part>.5&&part<2.5){vec4 w=part<1.5?${WING[0]}:${WING[1]};float f=go-(part<1.5?0.:1.25),l=abs(p.x)-w.x,k=l/w.w,a=.10+.02*sin(seconds*1.7+own.z*20.)+beat*(.60*sin(f)+.10),b=-.13+beat*(.55*sin(f-1.0)-.10),up=max(cos(f),0.)*beat,j=w.w*.40,z=p.z-w.z;float in_=min(l,j),out_=max(l-j,0.)*(1.-.24*up);z+=max(k-.4,0.)*up*.17;float x=w.x+in_*cos(a)+out_*cos(a+b),y=w.y+(p.y-w.y)+in_*sin(a)+out_*sin(a+b);y+=(z-.03)*(-.42*cos(f)*beat)*k;float t=a+b*smoothstep(.25,.6,k);n=vec3(-sin(t)*on.w,cos(t),.42*cos(f)*beat*k);p=vec3(x*on.w,y,z+w.z);}
else if(part>2.5&&part<3.5){float w=on.y*on.y;p.y+=w*(.035*sin(seconds*4.1-on.y*5.+own.z*30.)+.03*sin(go-on.y*2.)*beat);p.x+=w*.030*sin(seconds*3.1-on.y*4.+own.z*50.+on.w);s.x+=w*.012*sin(seconds*1.3+own.z*40.+on.w);s.y+=w*.012*(1.+sin(seconds*1.7+own.z*30.));}
p.y-=.035*beat*sin(go-.3)*(1.-sits);
// (Sitting it turns its head, and breathes.)
bool head=part<.5&&on.x>.70||part>4.5&&part<5.5;if(head){float a=own.w*(part<.5?smoothstep(.70,.79,on.x):1.),c=cos(a),e=sin(a),z=s.z+.034;s=vec3(c*s.x-e*z,s.y,e*s.x+c*z-.034);m=vec3(c*m.x-e*m.z,m.y,e*m.x+c*m.z);}
if(part<.5)s.xz*=1.+.018*sin(seconds*2.6+own.z*40.)*smoothstep(.1,.4,on.x)*smoothstep(.62,.5,on.x);
float k=smoothstep(0.,1.,sits);p=mix(p,s,k);n=normalize(mix(n,m,k)+vec3(0.,1e-5,0.));vec3 q=p*how.z;float a=how.y,e=sin(a),c=cos(a);q.xy=vec2(q.x*c-q.y*e,q.x*e+q.y*c);n.xy=vec2(n.x*c-n.y*e,n.x*e+n.y*c);a=how.x;e=sin(a);c=cos(a);q.yz=vec2(q.y*c-q.z*e,q.y*e+q.z*c);n.yz=vec2(n.y*c-n.z*e,n.y*e+n.z*c);a=at.w;e=sin(a);c=cos(a);q=vec3(c*q.x-e*q.z,q.y,e*q.x+c*q.z);vN=vec3(c*n.x-e*n.z,n.y,e*n.x+c*n.z);vOn=on;vOwn=vec3(own.z,k,own.y);gl_Position=seen_(at.xyz+q,-1e4,0.);}`,
    fragment: `varying vec4 vOn;varying vec3 vN,vOwn;
// (Rows of small feathers, each a rounded scale that throws a thin shade on the next: x how far across, y how far down. Gives how light it is there.)
float down_(vec2 p){float w=max(fwidth(p.x),fwidth(p.y));p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p);float r=length(vec2((f.x-.5)*1.1,f.y-.15));return mix(1.,.86+.19*smoothstep(1.,.3,r)-.05*smoothstep(.03,.0,abs(f.x-.5)),smoothstep(.9,.25,w));}
void main(){vec3 v=normalize(vAt-eye),n=normalize(vN);bool under=dot(n,v)>0.;float part=vOn.z,luck=vOwn.x,thin=0.,shine=.10;if(part<.5&&dot(n,v)>.35)discard;if(under)n=-n;vec3 c,glow=vec3(0.);vec4 g=texture2D(grain,vOn.xy*vec2(1.3,.9)+luck);
if(part<.5){float t=vOn.x,up=sin(vOn.y*6.28318),side=abs(abs(vOn.y-.5)-.25)*4.;c=mix(${v(white)},${v(back)},smoothstep(.10,.62,up+.4*(g.r-.5))*smoothstep(.02,.12,t));c*=down_(vec2(vOn.y*22.+.6*g.b,-t*44.+.8*g.a))*(.93+.14*g.g);
float ring=smoothstep(.62,.67,t+.02*(g.g-.5))*smoothstep(.785,.75,t);vec3 h_=normalize(toSun-v);float play=.5+.5*sin(vOn.y*12.+dot(n,v)*7.+t*30.);c=mix(c,mix(${v(neck)},${v(neck2)},play)*(.30+.85*pow(1.-abs(dot(n,v)),1.5)),ring*.92);shine+=ring*.25;
// (Mother of pearl: where one looks along its feathers they turn rose, then green.)
float slant=1.-abs(dot(n,v));c*=mix(vec3(1.),.62+.62*cos(6.2832*(slant*.9+t*.7+vec3(.0,.36,.62))),.42*slant*(1.-ring));
// (The head: a dark line from the beak through the eye, the eye itself with a ring of gold, the beak.)
float face=smoothstep(.775,.79,t),ey=length(vec2((t-.823)*1.65,(min(abs(vOn.y-.05),abs(vOn.y-.45)))*1.05));c=mix(c,mix(${v(white)},${v(back)},smoothstep(.25,.7,up))*(.9+.2*g.g),face);c=mix(c,${v(tip)}*.6,face*smoothstep(.055,.02,min(abs(vOn.y-.05),abs(vOn.y-.45))+.12*max(0.,.80-t))*.9);c=mix(c,${v(band)},smoothstep(.026,.023,ey));c=mix(c,vec3(.006),smoothstep(.0195,.017,ey));if(ey<.018){shine=.35;c+=vec3(.9)*smoothstep(.0085,.0055,length(vec2((t-.829)*1.65,(min(abs(vOn.y-.05),abs(vOn.y-.45))-.012)*1.05)));}float b=smoothstep(.893,.899,t);c=mix(c,mix(${v(beak)},${v(tip)}*.30,smoothstep(.905,.955,t+.03*up)),b);shine+=b*.15;}
else if(part<2.5||part>5.5){float s=vOn.x,k=vOn.y,shut=vOwn.y;if(part>5.5){s=.35+.3*abs(s-.5);}
// (Flight feathers: long, side by side, each with its quill; at the wing's end they stand apart. Over them two rows of shorter ones, then small down.)
float many=part>5.5?9.:part<1.5?24.:18.,q=(part>5.5?vOn.x:mix(s,s*.86+k*.14*(1.-s),1.-shut))*many,w=fwidth(q),f=fract(q),near=smoothstep(.8,.2,w),edge=1.-.075*pow(abs(f-.42)*2.,2.)*near-.05*smoothstep(.55,1.,s)*step(.72,f)*near;if(k>edge&&shut<.6)discard;
float gap=smoothstep(.60,.95,s)*smoothstep(.45,.8,k)*smoothstep(.93,.985,f)*near*(1.-shut);if(gap>.5)discard;
float vane=1.-near*(.20*smoothstep(.06,.0,abs(f-.42)-.01)-.16*smoothstep(.85,1.,f)+.24*smoothstep(.12,.0,f));vec3 far_=mix(${v(white)},${v(tip)},clamp(smoothstep(.30,.95,s+.30*(k-.5))*1.05,0.,1.));far_=mix(far_,${v(white)},smoothstep(.90,.97,k)*.55*near);far_*=vane*(.93+.14*fract(sin(floor(q)*12.9)*437.5));
float row=smoothstep(.40,.37,k+.03*abs(f-.5));far_=mix(far_,mix(${v(back)},mix(${v(tip)},mix(${v(neck2)},${v(neck)},s)*(.55+.6*pow(1.-abs(dot(n,v)),1.3)),.75),smoothstep(.10,.55,s))*vane,shut*smoothstep(.06,.35,s)*.92);vec3 near_=mix(${v(white)},${v(back)},smoothstep(.0,.55,s)*.75)*down_(vec2(s*many*1.6,k*16.));c=mix(far_,near_,row);c*=1.-.28*smoothstep(.06,.0,k-.385)*step(.385,k)*near;c=mix(c,${v(band)},smoothstep(.022,.010,abs(k-.345))*smoothstep(.18,.3,s)*.75);if(under)c=mix(c,${v(white)}*(.80+.2*vane),.55*(1.-smoothstep(.7,1.,s)));thin=(1.-shut)*(.75-.45*row);if(part<1.5)glow=${v(glow)}*smoothstep(.16,.06,length(vec2(f-.42,(k-.345)*9.)))*smoothstep(.12,.3,s)*smoothstep(.98,.8,s)*1.6*near;
if(shut>.5){c*=1.-.35*smoothstep(.10,.0,k)*smoothstep(.0,.2,s);}}
else if(part<3.5){float k=vOn.y;c=mix(${v(white)},${v(tip)},smoothstep(.2,.8,k));float vane=smoothstep(.80,.86,k);c=mix(c,mix(${v(neck)},${v(neck2)},.5+.5*sin(k*40.)),vane*.8);c=mix(c,${v(band)},smoothstep(.10,.03,abs(vOn.x-.5))*vane);thin=.5;glow=${v(glow)}*vane*(.5+.5*smoothstep(.16,.03,abs(vOn.x-.5)))*1.1;}
else if(part<4.5){c=mix(${v(leg)}*(.7+.5*g.r),${v(white)}*.9,step(vOn.z,4.1)*smoothstep(.75,.45,vOn.y));}
else{float r=length(vec2((vOn.x-.5)*1.5,(vOn.y-.89)*8.));c=mix(${v(tip)},mix(${v(neck2)},${v(neck)},smoothstep(.75,.35,r))*1.25,smoothstep(.76,.82,vOn.y));c=mix(c,${v(band)}*1.2,smoothstep(.34,.24,r));thin=.4;glow=${v(glow)}*smoothstep(.55,.2,r)*2.;}
float sun=max(dot(n,toSun),0.),through=max(-dot(n,toSun),0.);vec3 h=normalize(toSun-v),light=wlSun*(sun*.95+.05)+around_(n)*1.08,warm=vec3(1.02,.95,.84);c=c*(light+wlSun*through*thin*.62*warm)+wlSun*pow(max(dot(n,h),0.),38.)*shine;
c+=c*lamps*vec3(.16,.13,.09);glow*=lamps*(.75+.25*sin(seconds*1.1+luck*40.));gl_FragColor=out_(c,glow,1.);}`,
  });
};
