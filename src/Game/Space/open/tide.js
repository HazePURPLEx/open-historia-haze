/*! Open Historia — black rock that stood in the sea, and the small lights in its pools © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `isle` (runtime/space/age/worldThemes.js). ownGround.js puts these lines into the ground's sums. `vOwn.x`: 1 at the edge of the water, 0 further up; `vOwn.y`: 1 on an island (open/height.js).
// (`still_` is always 0: with it in a loop Windows' compiler leaves the loop as it is and doesn't write it out, which takes it seconds.)
export const TIDE_HEAD = `uniform highp int still_;
float lump_(vec2 p){vec2 i=mod(floor(p),512.),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
// (Stones that broke as the lava cooled: how far from the joint, 0 to about .5, and which one it is.)
vec2 joint_(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int k=0;k<9+still_;k++){vec2 o=vec2(k-k/3*3-1,k/3-1),q=mod(i+o,512.),r=fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453),v=o+.18+.64*r-f;float d=length(v);if(d<a){b=a;a=d;id=r.x;}else if(d<b)b=d;}return vec2(b-a,id);}
// (Points of light, one in some of the squares: how bright.)
float spark_(vec2 p,float size,float many){vec2 i=mod(floor(p),512.),r=fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.5453);float d=length(fract(p)-.2-.6*r),on=step(1.-many,fract(r.x*57.3+r.y*13.1));return on*(.35+.65*r.y)*exp(-d*d/(size*size));}`;
export const TIDE = `{vec3 look_=normalize(vAt-cameraPosition);float px_=max(length(gx),length(gy)),near_=smoothstep(.16,.03,px_),low_=1.-smoothstep(.006,.030,steep);
  #define hollow_(q) (lump_((q)/27.+3.)*.50+lump_((q)/9.5+7.)*.30+lump_((q)/3.6)*.15+lump_((q)/1.1+5.)*.05)
  #define worn_(q) (lump_((q)*.42+2.)*1.5+lump_((q)*1.3+8.)*.52+lump_((q)*3.7)*.17*near_)
  // (Here, and a step to either side.)
  float where_=0.,high_=0.;vec2 slope_=vec2(0.),fall_=vec2(0.);for(int k=0;k<5+still_;k++){vec2 to_=k==0?vec2(0.):k<3?vec2(3-2*k,0.):vec2(0.,7-2*k);float low1_=hollow_(g+to_*.2),worn1_=worn_(g+to_*.12);if(k==0){where_=low1_;high_=worn1_/2.2;}else{fall_+=to_*low1_;slope_+=to_*worn1_;}}
  fall_/=.4;slope_*=smoothstep(.55,.12,px_)/.24;
  vec2 bent_=g+.9*(vec2(lump_(g*.7),lump_(g.yx*.7+9.))-.5),stone_=joint_(bent_*.92);float paved_=smoothstep(.40,.50,lump_(g/38.+21.)*.7+lump_(g/12.)*.3),gap_=mix(.16,1.-smoothstep(.02,.13,stone_.x),near_);
  vec3 rock_=mix(vec3(.170,.202,.232),vec3(.400,.446,.486),fine.r*.35+mid.g*.25+high_*.40)*(.72+.62*tiny.r*some+.31*(1.-some));rock_*=mix(1.,.45+.85*high_,smoothstep(.55,.12,px_));
  // (A cliff is the side of such columns as stand along the shore: their edges run up it, and each is a little lighter or darker.)
  float wall_=smoothstep(.16,.34,steep);rock_*=mix(1.,mix(1.,.72+.62*stone_.y,near_)*(1.-.80*gap_),paved_*(1.-wall_));
  if(wall_>0.){bool turned_=abs(N.x)>abs(N.z);float t_=(turned_?g.y:g.x)/1.06+.25*lump_(vec2(vAt.y*.3,3.)),k_=floor(t_),luck_=fract(sin(mod(k_,512.)*127.1+(turned_?7.:0.))*43758.5453),edge_1=.5-abs(fract(t_)-.5),fine_=smoothstep(.5,.12,px_);float break_=smoothstep(.03,.0,abs(fract(vAt.y*(.13+.21*luck_)+luck_*5.)-.5))*fine_;vec3 side_=vec3(.118,.137,.160)*(.50+.85*mix(.5,luck_,fine_))*(.75+.5*lump_(vec2(t_*2.3,vAt.y*.8)))*mix(.72,smoothstep(.0,.13,edge_1)*.75+.25,fine_)*(1.-.20*break_);rock_=mix(rock_,side_,wall_);slope_=mix(slope_,(turned_?vec2(0.,1.):vec2(1.,0.))*(fract(t_)-.5)*1.1*fine_,wall_);}
  // (Wet: near the water always, further up in the hollows and round the pools.)
  float damp_=clamp(smoothstep(.15,.8,vOwn.x+.4*(lump_(g/5.)-.5))+.75*smoothstep(.585,.622,where_)*(1.-smoothstep(.03,.10,steep))+.45*smoothstep(.50,.28,high_),0.,1.)*vOwn.y;rock_*=mix(1.,.48,damp_);
  // (A pool: a rim worn round, still water in it, and what lives at its bottom.)
  float pool_=smoothstep(.636,.641,where_)*low_*(1.-smoothstep(.1,.4,vOwn.x))*vOwn.y,edge_=smoothstep(.616,.636,where_)*(1.-pool_)*low_*vOwn.y,deep_=smoothstep(.641,.690,where_);
  slope_=mix(slope_,-fall_*34.*near_+slope_*.35,edge_);rock_*=1.-.45*edge_;
  float seen_=smoothstep(.12,.02,px_);vec2 in_=g+look_.xz/max(.12,-look_.y)*.30*pool_;float many_=mix(.010,spark_(in_*1.7,.055,.40)+.7*spark_(in_*4.3+3.7,.075,.30),seen_),mist_=smoothstep(.50,.85,lump_(in_*.75+1.3))+.6*smoothstep(.55,.9,lump_(in_*1.6+4.));
  vec3 bed_=mix(vec3(.016,.042,.062),vec3(.004,.012,.024),deep_)*(.6+.8*fine.g)+vec3(.02,.30,.52)*mist_*.15*mix(.3,1.,seen_)+mix(vec3(.08,.66,.95),vec3(.24,.42,.95),step(.5,lump_(floor(in_*1.7)*7.3)))*many_*1.5;
  vec3 up_=normalize(vOut),n_=normalize(up_-vec3(slope_.x,0.,slope_.y)*mix(.55,0.,pool_)),r_=reflect(look_,n_);float turn_=1.-clamp(-dot(look_,n_),0.,1.),f_=mix(.03,1.,pow(turn_,5.));vec3 sky_=skyBare(normalize(vec3(r_.x,abs(r_.y)+.01,r_.z)));
  glow_+=pool_*(bed_*(1.-f_)+sky_*f_)+(1.-pool_)*sky_*f_*damp_*1.5*smoothstep(-.2,.3,r_.y);
  glow_+=vec3(.10,.55,.70)*(spark_(g*3.1,.08,.28)*seen_*.9+.0015)*smoothstep(.55,.95,vOwn.x+.35*(lump_(g/6.)-.5))*vOwn.y;
  c=mix(rock_,vec3(0.),pool_);lies=mix(lies*.8+slope_*.55,vec2(0.),pool_);flat_=mix(flat_,0.,pool_);rough_=1.;}`;
