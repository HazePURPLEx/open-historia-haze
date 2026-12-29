/*! Open Historia — ground under moss, and the gravel at a still lake's shore © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `moss` (runtime/space/age/worldThemes.js). ownGround.js puts these lines into the ground's sums. `vOwn.x`: 1 on the shore, `vOwn.y`: how much the land is the lake's own (open/height.js).
export const MOSSY_HEAD = `
// Cushions of moss: how high it stands there (0 between them, to 1), which way it falls off, and which cushion it is.
vec4 cushion_(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.;vec2 to=vec2(0.);float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),q=mod(i+o,512.),r=fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453),v=o+.1+.8*r-f;float d=dot(v,v)*(.8+.7*r.x);if(d<a){a=d;to=-v;id=r.y;}}return vec4(sqrt(max(0.,1.-a*1.75)),to,id);}`;
export const MOSSY = `{float px_=max(length(gx),length(gy)),shore_=smoothstep(.12,.75,vOwn.x+.5*(mid.g-.5)+.25*(fine.r-.5)),bare_=smoothstep(.16,.36,steep);
  // (Gravel, washed pale, darker where it is wet, with drifts of fallen petals.)
  vec3 gravel_=mix(vec3(.52,.49,.54),vec3(.30,.29,.36),smoothstep(.32,.70,fine.g*.6+mid.b*.4))*(.55+.75*tiny.r*some+.37*(1.-some))*mix(1.,grit.z,.9);gravel_=mix(gravel_,vec3(.74,.67,.74),smoothstep(.60,.72,tiny.b*.55+mid.g*.45)*some*.7);gravel_*=mix(1.,.42,smoothstep(.84,1.,vOwn.x+.10*(mid.r-.5)));
  // (Moss: great cushions with small ones on them, deep blue green between, silver sage and lilac on top, and pale where it has flowered.)
  vec2 at_=g+.30*(mid.rg-.5)+.10*(fine.rg-.5);float seen_=smoothstep(.45,.10,px_),near_=smoothstep(.13,.03,px_);vec4 big_=cushion_(at_*.85),small_=cushion_(at_*3.1+3.);float high_=mix(.68,big_.x,seen_)*.60+mix(.60,small_.x,near_)*.40;
  float bloom_=smoothstep(.44,.62,wide.r*.34+mid.g*.36+fine.b*.18+.14*big_.w);vec3 deep_=mix(vec3(.030,.052,.056),vec3(.056,.052,.086),wide.g),top_=mix(mix(vec3(.235,.335,.285),vec3(.370,.350,.470),smoothstep(.38,.62,mid.b*.6+wide.b*.4)),vec3(.60,.55,.62),bloom_*.75);
  vec3 moss_=mix(deep_,top_,smoothstep(.22,.92,high_+.22*(tiny.g-.5)*some))*(.66+.46*fine.r+.42*(tiny.r-.5)*some)*mix(1.,.72+.5*small_.w,near_)*mix(1.,.82+.36*big_.w,seen_);moss_=mix(moss_,vec3(.72,.66,.70),smoothstep(.66,.74,tiny.b+.10*bloom_)*bloom_*some*.6);
  float grown_=(1.-shore_)*(1.-bare_*.85);c=mix(mix(c*.8,gravel_,shore_),moss_,grown_);lies=mix(lies,(big_.yz*1.9*seen_+small_.yz*1.7*near_)+(tiny.ba-.5)*1.7*some,grown_);rough_=mix(mix(1.,.62,smoothstep(.9,1.,vOwn.x)),1.,grown_);}`;
