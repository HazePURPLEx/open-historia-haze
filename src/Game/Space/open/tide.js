/*! Open Historia — black rock that stood in the sea, and the small lights in its pools © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `isle` (runtime/space/age/worldThemes.js). ownGround.js puts these lines into the ground's sums. `vOwn.x`: 1 at the edge of the water, 0 further up; `vOwn.y`: 1 on an island (open/height.js).
export const TIDE_HEAD = `
float lump_(vec2 p){vec2 i=mod(floor(p),512.),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
// (Stones that broke as the lava cooled: how far from the joint, 0 to about .5, and which one it is.)
vec2 joint_(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),q=mod(i+o,512.),r=fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453),v=o+.18+.64*r-f;float d=length(v);if(d<a){b=a;a=d;id=r.x;}else if(d<b)b=d;}return vec2(b-a,id);}
// (Points of light, one in some of the squares: how bright.)
float spark_(vec2 p,float size,float many){vec2 i=mod(floor(p),512.),r=fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.5453);float d=length(fract(p)-.2-.6*r),on=step(1.-many,fract(r.x*57.3+r.y*13.1));return on*(.35+.65*r.y)*exp(-d*d/(size*size));}`;
export const TIDE = `{float px_=max(length(gx),length(gy)),near_=smoothstep(.16,.03,px_),low_=1.-smoothstep(.006,.030,steep);
  vec2 bent_=g+.9*(vec2(lump_(g*.7),lump_(g.yx*.7+9.))-.5);float where_=lump_(g/27.+3.)*.52+lump_(g/9.5+7.)*.30+lump_(g/3.6)*.18;
  vec2 stone_=joint_(bent_*.92);float paved_=smoothstep(.40,.50,lump_(g/38.+21.)*.7+lump_(g/12.)*.3),gap_=mix(.16,1.-smoothstep(.02,.13,stone_.x),near_);
  vec3 rock_=mix(vec3(.110,.142,.168),vec3(.215,.255,.288),fine.r*.5+mid.g*.5)*(.72+.62*tiny.r*some+.31*(1.-some));rock_=mix(rock_,rock_*vec3(1.22,1.10,1.14),smoothstep(.45,.7,wide.g));
  rock_*=mix(1.,mix(1.,.72+.62*stone_.y,near_)*(1.-.80*gap_),paved_);rock_=mix(rock_,rock_*.5,smoothstep(.25,.95,vOwn.x));
  float pool_=smoothstep(.590,.612,where_)*low_*(1.-smoothstep(.1,.4,vOwn.x))*vOwn.y,edge_=smoothstep(.560,.600,where_)*smoothstep(.72,.62,where_)*low_*vOwn.y;
  rock_=mix(rock_,vec3(.012,.026,.036),pool_);rock_*=mix(1.,.55,edge_*(1.-pool_));
  float seen_=smoothstep(.12,.02,px_),many_=spark_(g*2.3,.075,.42)+.8*spark_(g*5.1+3.7,.085,.30)*smoothstep(.05,.012,px_),mist_=.5*spark_(g*.8+1.3,.30,.6);many_=mix(.012,many_,seen_);
  float wash_=smoothstep(.55,.95,vOwn.x+.35*(lump_(g/6.)-.5))*vOwn.y;
  glow_+=vec3(.10,.62,.78)*(many_*2.2+mist_*.05)*(edge_+pool_*.35)*mix(1.,.5,smoothstep(20.,120.,off))+vec3(.12,.50,.80)*(many_*1.7+.001)*wash_;
  c=rock_;flat_=mix(flat_,.04,pool_);rough_=mix(1.,.10,pool_);}`;
