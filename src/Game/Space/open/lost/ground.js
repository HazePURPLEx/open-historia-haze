/*! Open Historia — the ground of the lost world: plates that nobody asked for, half under the dust © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A part of the ground's own sums (open/scene.js): `g` is where on the world a point lies, in metres. Plates of worn steel lie in rows, whole fields of them or a few alone; oil has run out here and there, and wheels
// have gone the same way so often that their ruts cross everything.
export const PLATED = `float wet_=0.;{vec2 cell_=vec2(5.2,3.4),q_=g/cell_;q_.x+=.5*mod(floor(q_.y),2.);vec2 id_=floor(q_),in_=(fract(q_)-.5)*cell_,to_=cell_*.5-abs(in_);float w_=max(length(fwidth(g)),1e-3);vec3 luck_=fract(sin(vec3(dot(id_,vec2(12.99,78.23)),dot(id_,vec2(39.35,11.14)),dot(id_,vec2(73.16,52.24))))*43758.5453);
  float edge_=min(to_.x,to_.y),field_=smoothstep(.44,.60,vast.r*.55+wide.g*.45),there_=step(luck_.x,field_*1.15-.12)*smoothstep(.05,.05+w_,edge_);
  float drift_=smoothstep(.40,.58,wide.r*.45+mid.r*.35+luck_.y*.32-.05-.18*exp(-edge_*3.)*-1.);float on_=there_*(1.-drift_);
  vec3 iron_=mix(vec3(.055,.036,.026),vec3(.19,.075,.030),smoothstep(.35,.75,mid.r*.5+fine.r*.5));iron_=mix(iron_,vec3(.17,.165,.155)*(.7+.6*luck_.z),smoothstep(.45,.62,mid.g*.6+fine.g*.4));vec3 old_=luck_.z<.25?vec3(.28,.19,.05):luck_.z<.5?vec3(.10,.17,.145):vec3(.24,.225,.19);iron_=mix(iron_,old_,smoothstep(.56,.66,mid.r*.5+wide.b*.3+fine.b*.2)*.8);
  vec2 bolt_=abs(in_)-cell_*.5+.22;float bolts_=(1.-smoothstep(.05,.07+w_,length(bolt_)))*smoothstep(.10,.02,w_);iron_*=1.-.5*bolts_;
  c=mix(c,iron_*(.85+.3*tiny.r),on_*.92);c*=1.-.55*step(luck_.x,field_*1.15-.12)*(1.-smoothstep(.0,.10+w_,edge_))*(1.-drift_*.7);
  float rut_=smoothstep(.030,.012+w_*.002,abs(texture2D(grain,g*.0043+.3).r*.7+texture2D(grain,g*.019).g*.3-.5));c*=1.-.28*rut_*(.6+.4*fine.r);
  float oil_=smoothstep(.665,.70,texture2D(grain,g*.011+.61).r*.62+mid.g*.38);c=mix(c,vec3(.012,.011,.010),oil_*.85);wet_=max(oil_,on_*.35);bare=max(bare,on_);}`;
