/*! Open Historia — steel for the inside of a station, sharp from close by: a deck, wall plates, gratings, painted marks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for walk/stuff.js (its `extra`): worked out from where each point is, so nothing is fetched and nothing blurs. Give them to walk/shapes.js like its own KIND.
import { circle, KIND } from "../walk/shapes.js";
import { createStuff } from "../walk/stuff.js";
import { GROUND_FLOOR } from "../walk/plan.js";

/** `deck`: plates to walk on, with a tread; `plate`: a wall, one plate for each whole number of its two (flat ends: 3 by 2.2 m); `grate`: bars over the dark; `mark`: paint on the deck, worn; `hazard`: the same in slanting stripes; `cased`: thick painted steel; `front`: the front of a shop, all glass, with shelves, a counter and lamps behind it. */
export const STEEL = Object.freeze({ deck: 20, plate: 21, grate: 22, mark: 23, hazard: 24, cased: 25, front: 26 });

const KINDS = `
// The deck: plates of 3 by 1.5 m, each a little other than the next, bolted at the corners, with a tread one sees from near.
if(k==20.||k==23.||k==24.){vec2 p=g/vec2(3.,1.5);p.x+=.5*mod(floor(p.y),2.);vec2 id=floor(p),f=(fract(p)-.5)*vec2(3.,1.5),e=vec2(1.5,.75)-abs(f);float w=max(fwidth(g.x),fwidth(g.y)),edge=min(e.x,e.y),seam=(1.-smoothstep(.007,.012+w*.8,edge))*min(1.,.016/w),r=dice(id),near_=smoothstep(.05,.008,w);
vec3 bare=vTint;if(k!=20.)bare=vec3(.17,.18,.19);bare*=.84+.26*r;bare*=.82+.34*mid.r+.12*(fine.r-.5);
vec2 t=g/.075,ti=floor(t),tf=fract(t)-.5;float turn=mod(ti.x+ti.y,2.);tf=turn>.5?tf:vec2(tf.y,-tf.x);tf=mat2(.7071,.7071,-.7071,.7071)*tf;float inside_=step(.1,edge),bump=1.-length(tf*vec2(1.9,6.5)),on=smoothstep(0.,.35,bump)*near_*inside_;vec2 l=vec2(tf.x*3.6,tf.y*42.)*step(0.,bump)*(1.-smoothstep(.35,.75,bump));l=l*mat2(.7071,.7071,-.7071,.7071);l=turn>.5?l:vec2(-l.y,l.x);
lean+=l*.075*near_*inside_;lean+=vec2(sign(f.x)*step(e.x,.03),sign(f.y)*step(e.y,.03))*.5*smoothstep(.03,.01,w);
vec2 bq=abs(e-vec2(.05));float bolt=length(e-vec2(.05));bare*=1.-.5*smoothstep(.02,.016,abs(bolt-.018))*near_;
float worn=smoothstep(.42,.72,wide.g*.55+mid.r*.5);bare=mix(bare,bare*1.45+.02,worn*(.35+.65*on)*.6);float dirt=smoothstep(.55,.8,texture2D(grain,g*.031+.6).r);bare*=1.-.35*dirt;
c=bare*(1.-.75*seam);rough_=.52-.16*worn*on+.3*dirt+.12*fine.r;metal_=.55*(1.-dirt*.6);bump_=.05;
if(k!=20.){float s=k==24.?step(.5,fract((g.x+g.y)/.5)):1.;vec3 ink=k==24.?mix(vec3(.03,.032,.035),vTint,s):vTint;float gone=smoothstep(.50,.62,mid.r*.6+texture2D(grain,g*1.3+.2).r*.45+on*.10);c=mix(ink*(.82+.25*mid.r),c,max(gone*.9,seam*.8));metal_*=gone;rough_=mix(.55,rough_,gone);}}
// A wall of plates. Some are plain, some have a frame pressed into them, some a row of slits to breathe through.
else if(k==21.){bool end=an.x>.9;vec2 u=end?g/vec2(3.,2.2):q,size_=vec2(2.4,2.2);if(end){size_=vec2(3.,2.2);}vec2 id=floor(u),f=(fract(u)-.5)*size_,e=size_*.5-abs(f);float w=max(fwidth(u.x)*size_.x,fwidth(u.y)*size_.y),edge=min(e.x,e.y),near_=smoothstep(.06,.012,w),r=dice(id+luck*31.),r2=dice(id*1.7+3.+luck*17.);
vec2 way=end?vec2(1.,1.):vec2(an.y>an.z?-1.:(N.z<0.?1.:-1.),1.);vec2 l=vec2(0.);
c*=.90+.16*r;c*=.93+.14*mid.r;float seam=(1.-smoothstep(.010,.016+w*.8,edge))*min(1.,.022/w);l+=vec2(sign(f.x)*step(e.x,.04),sign(f.y)*step(e.y,.04))*.45*near_;
float in_=.26,ring=min(e.x,e.y)-in_;if(r>.42){float step_=smoothstep(.025,.0,abs(ring))*near_;l-=(e.x<e.y?vec2(sign(f.x),0.):vec2(0.,sign(f.y)))*step_*.6;c*=1.-.30*step_;if(ring>0.)c*=r>.8?.80:.94;}
if(r>.86&&ring>.08){float s=f.y/.09,slit=smoothstep(.12,.22,abs(fract(s)-.5));float a=mix(.6,slit,near_);c*=mix(.22,1.,a);l.y+=(fract(s)-.5)*1.4*near_;}
vec2 be=mod(e,vec2(.6,.55));float bolt=length(vec2(edge-.09,(e.x<e.y?be.y:be.x)-.28));float head_=smoothstep(.024,.018,bolt)*near_;c*=1.-.45*smoothstep(.012,.004,abs(bolt-.026))*near_;c*=1.+.10*head_;
if(r2>.90&&abs(f.y+.62)<.045&&f.x>-.7&&f.x<.1){float letter=step(.35,dice(vec2(floor(f.x/.07),id.y+id.x*3.)));c=mix(c,vec3(.10,.11,.12),letter*.75*step(.2,fract(f.x/.07))*near_);}
c*=1.-.75*seam;float drip=smoothstep(.5,.85,texture2D(grain,vec2((end?g.x:vAt.x)*.35,(end?g.y:q.x)*.03)).r);c*=1.-.22*drip;c=mix(c,vec3(.22,.21,.2),smoothstep(.72,.9,mid.g+fine.r*.25)*.35*near_);
lean+=end?l:vec2(l.y,l.x*way.x);rough_=.46+.2*drip+.12*fine.r;metal_=.15;bump_=.03;}
else if(k==22.){vec2 p=g/vec2(.16,.045),w=fwidth(p),f=abs(fract(p)-.5);float bars=max(smoothstep(.34,.40,f.y),smoothstep(.42,.46,f.x));bars=mix(bars,.42,smoothstep(.35,.9,w.y));c=mix(vec3(.012),vTint*(.7+.5*mid.r),bars);rough_=.45;metal_=.7*bars;}
else if(k==25.){float chip=smoothstep(.66,.74,mid.r*.55+fine.r*.5);c*=.88+.2*mid.r;c=mix(c,vec3(.30,.31,.32),chip*.8);rough_=.42+.2*fine.r;metal_=.7*chip;bump_=.05;}
// A shop: what stands in it is worked out from the way one looks, as the rooms of stuff.js are, but one sees what it is from the street.
else if(k==26.){vec3 T=normalize(cross(vec3(0.,1.,0.),N)),d=normalize(vec3(dot(look,T),look.y,max(.02,-dot(look,N))));float hi=${(GROUND_FLOOR - 0.75).toFixed(2)},wide_=11.;float id=floor(q.x/wide_);vec2 p=vec2(q.x-id*wide_,q.y);float r=dice(vec2(id,luck*91.)),w=max(fwidth(q.x),fwidth(q.y));
float m=2.2,bar=max(line(mod(p.x+m*.5,m)-m*.5,.035),max(line(p.y-hi+.62,.03),max(step(p.y,.47),step(hi-.07,p.y))));
if(bar>.5){c=vec3(.06,.063,.067);rough_=.4;metal_=.5;}
else{glass_=1.;rough_=.04;vec3 big=vec3(wide_,hi,6.),at=vec3(p,0.),t=vec3(((d.x>0.?big.x:0.)-p.x)/(abs(d.x)<1e-4?1e-4:d.x),((d.y>0.?big.y:0.)-p.y)/(abs(d.y)<1e-4?1e-4:d.y),big.z/d.z);float f=min(t.x,min(t.y,t.z)),far_=smoothstep(.02,.12,w);vec3 s=at+d*f,paint_=mix(vec3(.50,.40,.30),mix(vec3(.24,.34,.34),vec3(.52,.27,.17),step(.5,r)),step(.33,fract(r*7.3))),in_;
if(f==t.z){in_=paint_;float bay=fract(s.x/1.8),post=step(bay,.03);if(s.y>1.15&&s.y<2.85){float row=floor((s.y-1.15)/.425),u=fract((s.y-1.15)/.425)*.425,board=step(u,.03);vec2 g_=vec2(floor(s.x/.13),row+id*7.);float tall_=.10+.24*dice(g_+luck*13.),here=step(.14,dice(g_*1.3+5.))*step(u,tall_)*step(.02,abs(fract(s.x/.13)-.0)*.13);float hue=dice(g_+9.);vec3 thing=hue<.25?vec3(.55,.20,.12):hue<.45?vec3(.72,.55,.25):hue<.65?vec3(.20,.36,.34):hue<.85?vec3(.70,.66,.58):vec3(.16,.20,.30);
in_=mix(paint_*.55,thing,here)*(1.+1.1*smoothstep(.1,.42,u));in_=mix(in_,vec3(.36,.32,.27),far_*.6);in_=mix(in_,vec3(.30,.20,.12),max(board,post));}in_*=1.1;}
else if(f==t.y){if(d.y>0.){in_=vec3(.62,.60,.56);vec2 o_=abs(fract(s.xz/vec2(1.8,1.6))-.5)*vec2(1.8,1.6);in_+=vec3(2.6,2.1,1.4)*smoothstep(.13,.11,length(o_));}else{float b=s.x/.16;in_=vec3(.36,.24,.15)*(.75+.4*dice(vec2(floor(b),3.)));in_*=1.-.4*step(fract(b),.08)*(1.-far_);}}
else in_=paint_*.85;
in_*=.55+.45*exp(-s.z*.16);in_*=.75+.25*smoothstep(0.,.5,min(s.y,min(s.x,big.x-s.x)));
// (A counter stands across before the shelves, and lamps hang over it.)
float a=(3.7-0.)/d.z;vec3 e=at+d*a;if(a<f&&e.x>1.6&&e.x<8.9){if(e.y<1.02){in_=mix(vec3(.34,.21,.12),paint_*.6,.35)*(.62+.38*smoothstep(0.,.9,e.y));in_*=1.-.35*step(abs(fract(e.x/.9)-.5),.02);if(e.y>.95)in_=vec3(.55,.50,.44);}else{float x_=fract(e.x/1.46)-.5;vec2 l_=vec2(x_*1.46,e.y-2.28);float bell=step(abs(l_.x),.05+(.14-l_.y)*.75)*step(0.,l_.y)*step(l_.y,.14);if(abs(l_.x)<.008&&l_.y>0.)in_=vec3(.05);if(bell>.5)in_=vec3(.07,.075,.08);float bulb=smoothstep(.075,.05,length(l_+vec2(0.,.0)));in_=mix(in_,vec3(3.4,2.4,1.3),bulb*step(l_.y,.0));in_+=vec3(1.,.66,.34)*.20*exp(-dot(l_,l_)*7.);}}
glow=in_*vec3(.62,.58,.52);c=vec3(0.);lean=(texture2D(grain,vec2(id)*.37+q*.018).ba-.5)*.03;}}
`;
export const STEELS = Object.freeze({ key: "steel", kinds: KINDS });
/** As createStuff, with these kinds too. */
export const createSteel = (all) => createStuff(all, { extra: STEELS });

const { metal, lamp } = KIND, DARK = "#2c3135";
/** A lamp in its case: a shallow tray with its ends closed, two tubes in it and a guard across. From `a` to `b`, shining the way `out` points; put into `b_` (a builder). */
export const casedLamp = (b_, a, b, out, { wide = 0.32, hex = "#ffefd8", shell = "#454b50" } = {}) => {
  const d = b.map((v, n) => v - a[n]), long = Math.hypot(...d), w = d.map((v) => v / long), s = [w[1] * out[2] - w[2] * out[1], w[2] * out[0] - w[0] * out[2], w[0] * out[1] - w[1] * out[0]], at = (t, across, off) => a.map((v, n) => v + w[n] * t + s[n] * across + out[n] * off), face = (rows, kind, tint, more) => b_.quad(rows, kind, tint, { both: true, ...more });
  for (const k of [-1, 1]) { face([at(0, k * wide, 0.16), at(long, k * wide, 0.16), at(long, k * wide * 0.8, -0.1), at(0, k * wide * 0.8, -0.1)], STEEL.cased, shell); face([at(0, k * wide, 0.16), at(long, k * wide, 0.16), at(long, k * wide * 0.72, 0.03), at(0, k * wide * 0.72, 0.03)], metal, "#c9ccce"); b_.bar(at(0.18, k * wide * 0.34, 0.075), at(long - 0.18, k * wide * 0.34, 0.08), wide * 0.15, lamp, hex, { sides: 8 }); }
  face([at(0, -wide * 0.72, 0.03), at(long, -wide * 0.72, 0.03), at(long, wide * 0.72, 0.03), at(0, wide * 0.72, 0.03)], metal, "#b9bdbf");
  for (const t of [0, long]) { face([at(t, -wide, 0.17), at(t, wide, 0.17), at(t, wide * 0.8, -0.1), at(t, -wide * 0.8, -0.1)], STEEL.cased, shell); } for (const t of [0.1, long - 0.1]) b_.bar(at(t, -wide * 0.7, 0.09), at(t, wide * 0.7, 0.09), 0.075, metal, DARK, { sides: 8 });
  for (let t = 0.6; t < long - 0.3; t += 0.6) b_.bar(at(t, -wide, 0.17), at(t, wide, 0.17), 0.012, metal, DARK, { sides: 4 });
};
/** The foot of a lift: a round shaft of painted steel, `r` wide and `high` tall, with a door towards each of `sides` (1: to +x, -1: to -x) and a light over it. */
export const liftFoot = (b, x, r, high, sides, { hex = "#c9cbc9", dark = "#4c545b", band = "#c79a3f" } = {}) => {
  const door = 2.6, { cased } = STEEL, shaft = (wider) => circle(x, 0, r + wider, 48); b.walls(shaft(0), 0, high, cased, hex).walls(shaft(0.09), 0, 0.35, cased, dark).walls(shaft(0.05), high - 0.7, high - 0.44, cased, band);
  for (const s of sides) { const at = (off) => x + s * (r + off); b.box(at(0.02), 0, 0.14, 1.62, 0, door + 0.36, cased, dark).box(at(0.12), 0, 0.1, 1.25, 0, door, metal, "#b4babf").box(at(0.23), 0, 0.02, 0.025, 0, door, metal, DARK); for (const k of [-1, 1]) for (const y of [0.55, 1.35, 2.15]) b.box(at(0.23), k * 0.64, 0.02, 0.46, y - 0.24, y + 0.24, cased, "#8b9298"); b.bar([at(0.23), door + 0.18, -1.2], [at(0.23), door + 0.18, 1.2], 0.035, lamp, "#ffe2b8", { sides: 8 }); }
};
