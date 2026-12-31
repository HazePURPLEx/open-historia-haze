/*! Open Historia — made worlds: fish, how they are built and how they look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No fish of the Earth: none has a tail that beats. A soft body drives itself with ribbons of clear skin along its sides, in which waves run from front to back, and steers with its trailing ends. Seen from above, as people on a bank see them,
// that is what one notices: a slim back with a line of light, and two hems that ripple.
import { mix } from "../noise.js";
import { animalLook, clay, SEEN } from "./light.js";

const TURN = Math.PI * 2;
/** `kind`: { body: { wide, high, front }, ribbons: [{ angle, from, to, out, back, tail }] } in parts of its length, the nose at z = -0.5. `fine`: 1 near by, 0.4 far off. */
export const fishShape = ({ body, ribbons, feelers = 0 }, fine = 1) => {
  const net = clay(), full = (t) => Math.sin(Math.PI * Math.min(1, 0.02 + t ** body.front * 0.98)) ** 0.8 * (1 - 0.35 * t) + 0.012, skin = (t, a, k = 1) => [Math.cos(a) * full(t) * body.wide * k, Math.sin(a) * full(t) * body.high * k * (Math.sin(a) > 0 ? 1 : 0.82), t - 0.5], less = (n, least) => Math.max(least, Math.round(n * fine));
  net.sheet((u, v) => skin(v, u * TURN), less(10, 5), less(12, 5), (u, v) => [v, u, 0, 0], (u, v) => [0, 0, Math.min(0.42, Math.max(-0.42, v - 0.5))]);
  // (`on`: how far along the body, how far out, 1 + how strongly it waves, and which way it stands out.)
  for (const { angle, from, to, out, back = 0, tail = 0, waves = 1, peak = 0.5 } of ribbons) for (const s of [-1, 1]) {
    const a = s > 0 ? angle : Math.PI - angle, d = [Math.cos(a), Math.sin(a)], long = (u) => out * (Math.sin(Math.PI * u ** (Math.log(0.5) / Math.log(peak))) ** 0.7 * (1 - tail) + tail * u ** 1.6);
    net.sheet((u, v) => { const t = mix(from, to, u), [x, y, z] = skin(Math.min(1, t), a, 0.86), l = long(u) * v; return [x + d[0] * l, y + d[1] * l, z + back * l * (0.6 + 0.8 * v) * (0.5 + u)]; }, less(16, 5), less(3, 1), (u, v) => [mix(from, to, u), v, 1 + waves * 0.5, a]);
  }
  // (Feelers: two threads from its brow, each with a small light at its end.)
  for (const s of feelers && fine > 0.5 ? [-1, 1] : []) net.sheet((u, v) => { const w = (u - 0.5) * (v > 0.86 ? 0.030 : 0.007), [x, y, z] = skin(0.07, Math.PI / 2 - s * 0.7, 0.9); return [x + s * (0.10 * v + 0.12 * v * v) + w, y + 0.10 * Math.sin(v * 2.2), z - 0.10 * v + feelers * v * v]; }, 1, 9, (u, v) => [0.02 + v * 0.02, v, -v, u]);
  return net.done();
};

/** `how`: nose up, lean to its side, size (its length in metres), where its waves are; `own`: how far it bends (to turn), its own luck, the height of its water, how hard it swims (0 to 1; 2 more: water one can't see into). */
export const fishLook = (all, light, { back, side, belly, line, skin, edge, glow, bars = 0, clear = 0.55 }) => {
  const v = (hex) => { const n = parseInt(hex.slice(1), 16), f = (c) => ((c / 255) ** 2.2).toFixed(4); return `vec3(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  return animalLook({ ...all, ...light }, {
    vertex: `attribute vec4 on,at,how,own;varying vec4 vOn;varying vec3 vN,vOwn;${SEEN}
void main(){float t=on.x,go=how.w*6.2832,shut=step(1.5,own.w),hard=own.w-2.*shut;vec3 p=position,n=normal;float swing=(.018+.030*hard)*t*t*sin(go-t*3.2)+own.x*(t-.35)*(t-.35)*sign(t-.35)*.9;
if(on.z<-.001){p.xy+=vec2(sin(go*.5-on.y*3.),cos(go*.43-on.y*2.6))*.030*on.y*on.y;p.x+=own.x*on.y*.1;}if(on.z>.5){float w=(on.z-1.)*2.,b=sin(t*13.-go*1.15+own.y*6.),c=cos(t*13.-go*1.15+own.y*6.);vec2 d=vec2(-sin(on.w),cos(on.w))*(cos(on.w)>0.?1.:-1.);p.xy+=d*b*w*on.y*(.030+.030*hard);p.z+=on.y*on.y*.03*c*w;n=normalize(vec3(d.x,d.y,-c*w*on.y*.55));}
p.x+=swing;vec3 q=p*how.z;float a=how.y,s=sin(a),c=cos(a);q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);a=how.x;s=sin(a);c=cos(a);q.yz=vec2(q.y*c-q.z*s,q.y*s+q.z*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);a=at.w;s=sin(a);c=cos(a);q=vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z);vN=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);vOn=on;vOwn=vec3(own.y,how.w,hard);gl_Position=seen_(at.xyz+q,own.z,shut);}`,
    fragment: `varying vec4 vOn;varying vec3 vN,vOwn;
void main(){vec3 v=normalize(vAt-eye),n=normalize(vN);if(dot(n,v)>.05&&abs(vOn.z)<.001)discard;if(dot(n,v)>0.)n=-n;float t=vOn.x,luck=vOwn.x,solid=1.;vec3 c,glow=vec3(0.);vec3 h=normalize(toSun-v);float day=max(dot(n,toSun),0.);
if(abs(vOn.z)<.001){float up=sin(vOn.y*6.2832),flank=1.-abs(up);vec4 g=texture2D(grain,vec2(t*.9+luck*7.,vOn.y*.7+luck*3.));float w=max(fwidth(t),.004);
c=mix(mix(${v(side)},${v(back)},smoothstep(.05,.62,up+.35*(g.r-.5))),${v(belly)},smoothstep(-.15,-.7,up));
${bars ? `c=mix(c,${v(line)},smoothstep(.10,-.10,abs(fract(t*${bars.toFixed(1)}+.25*(g.g-.5))-.5)-.17)*smoothstep(.1,.3,t)*smoothstep(-.4,.2,up)*.85*smoothstep(.5,.1,w*${bars.toFixed(1)}));` : ""}
float seam=smoothstep(.10,.0,abs(vOn.y-.25)*6.2832*.16-.004)*smoothstep(.08,.2,t)*smoothstep(1.,.86,t),dots=mix(smoothstep(.34,.18,abs(fract(t*13.)-.5)),.45,smoothstep(.02,.07,w));c=mix(c,${v(line)},seam*${bars ? ".0" : ".8"});glow+=${v(glow)}*seam*dots;
float eye_=smoothstep(.030,.022,length(vec2((t-.115),(min(abs(vOn.y-.06),abs(vOn.y-.44)))*.55)));c=mix(c,vec3(.012),eye_);
// (Fine scales that throw the two suns back in two colours: blue where they stand to one side, green to the other.)
float f=1.-abs(dot(n,v)),tilt=dot(n,h);vec3 two=mix(vec3(.20,.55,1.),vec3(.25,1.,.62),smoothstep(-.3,.5,sin(t*5.+luck*6.+n.x*3.)));c+=two*(.05+.35*pow(flank,2.))*f*f*.5;vec3 light=wlSun*(day*.92+.08)*(1.+net_(vAt)*1.2*max(n.y,0.))+around_(n);vec3 shine=wlSun*(pow(max(tilt,0.),26.)*.8*(.4+flank)*two+pow(max(tilt,0.),160.)*1.6);c=c*light+shine+mfTeal*(.25+c)*1.5;}
else if(vOn.z<-.001){float tip=smoothstep(.84,.90,vOn.y);c=mix(${v(side)},${v(edge)},tip)*(wlSun*.7+around_(n));solid=.9;glow=${v(glow)}*tip*3.;}
else{float r=vOn.y,ray=smoothstep(.5,.12,abs(fract(t*34.)-.5))*smoothstep(.5,.16,fwidth(t)*34.);c=mix(${v(skin)},${v(edge)},smoothstep(.45,1.,r));solid=mix(.85,${clear.toFixed(2)},smoothstep(0.,.35,r))*(1.-.45*ray*smoothstep(.1,.6,r))+.25*smoothstep(.90,.99,r);solid=clamp(solid,0.,1.);float through=max(-dot(n,toSun),0.);c=c*(wlSun*(day*.8+through*.7+.10)*(1.+.8*net_(vAt)*max(n.y,0.))+around_(n)*1.1)+wlSun*pow(max(dot(n,h),0.),60.)*.5;glow+=${v(glow)}*(smoothstep(.70,.98,r)*.7+smoothstep(.15,.8,r)*(.10+.12*ray));}
glow*=lamps*(.35+.65*smoothstep(-.2,1.,sin(vOwn.y*1.3-t*5.)))*2.3;wet_(c,glow,solid);gl_FragColor=out_(c,glow,solid);}`,
  });
};
