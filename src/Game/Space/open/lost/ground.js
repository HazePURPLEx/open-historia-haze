/*! Open Historia — the ground of the lost world: plates that nobody asked for, half under the dust © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A part of the ground's own sums (open/scene.js): `g` is where on the world a point lies, in metres. Plates of worn steel lie in rows, whole fields of them or a few alone; oil has run out here and there, and wheels
// have gone the same way so often that their ruts cross everything.
// Where the yards lie (scene.js) is written into `YARDS`, so that their roads, heaps and frames are seen on the ground from as high up as one can make them out, long before the things themselves are drawn; and the
// ground near each is trodden and black with soot. Beyond `CELLS` yards it begins again from the other side.
import { DataTexture, FloatType, NearestFilter, RepeatWrapping, RGBAFormat } from "three";

export const YARD = 470, CELLS = 64;
const map = new DataTexture(new Float32Array(CELLS * CELLS * 4), CELLS, CELLS, RGBAFormat, FloatType); map.wrapS = map.wrapT = RepeatWrapping; map.magFilter = map.minFilter = NearestFilter; map.needsUpdate = true;
/** For whoever draws this ground: a dot to each yard, where in its square it lies (0 to 1), how wide its ring road is (0: no yard) and which way it is turned. */
export const YARDS = { value: map };
/** Every yard within reach of the square i, j is written in: `lies(i, j)` gives those four numbers. */
export const writeYards = (i, j, lies) => { const half = CELLS / 2, { data } = map.image; for (let b = j - half; b < j + half; b += 1) for (let a = i - half; a < i + half; a += 1) data.set(lies(a, b), ((((b % CELLS) + CELLS) % CELLS) * CELLS + (((a % CELLS) + CELLS) % CELLS)) * 4); map.needsUpdate = true; };
// (From so high up that a yard is only a dot, the dots would stand in rows like the spots on a hide: there whole stretches are darker instead, and the roads are all that is left of each.)
/** How far a point is from the way between two others. */
export const TRODDEN = `uniform highp sampler2D yards;float way_(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}`;
const YARDED = `{float w=max(length(fwidth(vAt.xz)),.01),pale_=0.,soot_=0.,rust_=0.,steel_=0.;vec2 at_=vAt.xz/${YARD}.,o_=floor(at_-.5),mid_[4];bool on2_[4];float wob=(wide.r-.5)*14.+(mid.r-.5)*5.;
  for(int n=0;n<4;n++){vec2 k=o_+vec2(n&1,n>>1);vec4 y=texelFetch(yards,ivec2(mod(k,${CELLS}.)),0);mid_[n]=(k+y.xy)*${YARD}.;on2_[n]=y.z>1.;if(y.z<1.)continue;vec2 d=vAt.xz-mid_[n];float r=length(d),R=y.z,c1=cos(y.w),s1=sin(y.w);vec2 l=vec2(c1*d.x-s1*d.y,s1*d.x+c1*d.y);
    pale_=max(pale_,smoothstep(R+2.-w,R+9.+w,r+wob*.3)*(1.-smoothstep(R+30.-w,R+42.+w,r+wob)));rust_=max(rust_,1.-smoothstep(1.7,2.6+w,abs(r-R)));
    float heaps=min(min(r-29.,length(l-vec2(0.,-R-58.))-17.),min(length(l-vec2(-R-52.,22.))-14.,length(l-vec2(R+56.,-26.))-16.));soot_=max(soot_,1.-smoothstep(-1.-w,7.+w,heaps+wob*.4));
    vec2 f1=abs(l-vec2(-46.,R+62.)),f2=abs(l-vec2(34.,R+74.));float frames=min(max(f1.x,f1.y),max(f2.x,f2.y))-17.;soot_=max(soot_,.75*(1.-smoothstep(0.,46.,frames+wob)));steel_=max(steel_,(1.-smoothstep(-w,w,frames))*step(6.,w));}
  float ways=1e4;if(on2_[0]&&on2_[1])ways=min(ways,way_(vAt.xz,mid_[0],mid_[1]));if(on2_[0]&&on2_[2])ways=min(ways,way_(vAt.xz,mid_[0],mid_[2]));if(on2_[1]&&on2_[3])ways=min(ways,way_(vAt.xz,mid_[1],mid_[3]));if(on2_[2]&&on2_[3])ways=min(ways,way_(vAt.xz,mid_[2],mid_[3]));pale_=max(pale_,.8*(1.-smoothstep(3.,11.+w,ways+wob*.6)));
  float far_=smoothstep(5.,24.,w),field2_=smoothstep(.36,.66,vast.r*.6+vast.g*.4);pale_*=1.-.75*far_;rust_*=1.-far_;soot_*=(1.-.9*far_)*(.55+.9*vast.g);steel_*=1.-far_;c*=1.-far_*.42*field2_;
  c=mix(c,vec3(.30,.255,.19)*(.85+.3*fine.r),pale_*.55*(1.-soot_));c=mix(c,vec3(.045,.036,.028),soot_*.72);c=mix(c,vec3(.10,.045,.022),rust_*.8);c=mix(c,vec3(.19,.12,.085),steel_*.8);}`;
export const PLATED = `float wet_=0.;${YARDED}{vec2 cell_=vec2(5.2,3.4),q_=g/cell_;q_.x+=.5*mod(floor(q_.y),2.);vec2 id_=floor(q_),in_=(fract(q_)-.5)*cell_,to_=cell_*.5-abs(in_);float w_=max(length(fwidth(g)),1e-3);vec3 luck_=fract(sin(vec3(dot(id_,vec2(12.99,78.23)),dot(id_,vec2(39.35,11.14)),dot(id_,vec2(73.16,52.24))))*43758.5453);
  float edge_=min(to_.x,to_.y),field_=smoothstep(.44,.60,vast.r*.55+wide.g*.45),there_=step(luck_.x,field_*1.15-.12)*smoothstep(.05,.05+w_,edge_);
  float drift_=smoothstep(.40,.58,wide.r*.45+mid.r*.35+luck_.y*.32-.05-.18*exp(-edge_*3.)*-1.);float on_=there_*(1.-drift_),off_=smoothstep(1.5,8.,w_);on_=mix(on_,.30*smoothstep(.40,.64,vast.r),off_);
  vec3 iron_=mix(vec3(.055,.036,.026),vec3(.19,.075,.030),smoothstep(.35,.75,mid.r*.5+fine.r*.5));iron_=mix(iron_,vec3(.17,.165,.155)*(.7+.6*luck_.z),smoothstep(.45,.62,mid.g*.6+fine.g*.4));vec3 old_=luck_.z<.25?vec3(.28,.19,.05):luck_.z<.5?vec3(.10,.17,.145):vec3(.24,.225,.19);iron_=mix(iron_,old_,smoothstep(.56,.66,mid.r*.5+wide.b*.3+fine.b*.2)*.8);
  vec2 bolt_=abs(in_)-cell_*.5+.22;float bolts_=(1.-smoothstep(.05,.07+w_,length(bolt_)))*smoothstep(.10,.02,w_);iron_*=1.-.5*bolts_;
  c=mix(c,iron_*(.85+.3*tiny.r),on_*.92);c*=1.-.55*step(luck_.x,field_*1.15-.12)*(1.-smoothstep(.0,.10+w_,edge_))*(1.-drift_*.7)*(1.-off_);
  float rut_=smoothstep(.030,.012+w_*.002,abs(texture2D(grain,g*.0043+.3).r*.7+texture2D(grain,g*.019).g*.3-.5));c*=1.-.28*rut_*(.6+.4*fine.r)*(1.-off_);
  float oil_=smoothstep(.665,.70,texture2D(grain,g*.011+.61).r*.62+mid.g*.38)*(1.-off_);c=mix(c,vec3(.012,.011,.010),oil_*.85);wet_=max(oil_,on_*.35);bare=max(bare,on_);}`;
