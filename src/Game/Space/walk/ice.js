/*! Open Historia — the ground of a frozen sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Plates of old ice under wind-packed snow, and between them the cracks where the sea froze over again: dark, clear ice with white breaks in it, and a little of the light of what lives below. One can walk on it.
// `ice_`: how much of it is clear ice here; `clear_`: its colour. (groundLook.js; from the air open/lines.js.)
export const FROZEN = `{c/=mix(1.,max(.35,grit.z),.75*(1.-bare));grit.z=mix(1.,grit.z,.3);vec3 rock_=c;float up_=vDry-.3+.10*(fine.r-.5);
  vec2 q_=g+(mid.ba-.5)*6.+(fine.ba-.5)*.8,big_=plates(q_*.055),small_=plates(q_*.27+3.);float near_=smoothstep(160.,40.,off),t1_=min(fwidth(big_.x),.4),t2_=min(fwidth(small_.x),.4);
  float breaks=max(smoothstep(.022+t1_,.0,big_.x)/(1.+50.*t1_),smoothstep(.020+t2_,.0,small_.x)/(1.+50.*t2_)*.7*near_),cloudy_=smoothstep(.36,.66,mid.r*.45+wide.r*.35+fine.g*.2),drift=smoothstep(.53,.62,wide.g*.4+mid.g*.45+fine.g*.15);
  ice_=smoothstep(.34,.04,up_)*smoothstep(.20,.08,steep);clear_=mix(beach,leaf,cloudy_*.75+.15*small_.y*near_);clear_=mix(clear_,sand,clamp(breaks*.8+.10*smoothstep(.55,.75,tiny.r)*near_,0.,1.));
  float seam=smoothstep(.016+t1_,.0,big_.x)/(1.+60.*t1_)*smoothstep(.44,.56,wide.r*.5+mid.b*.5);c=mix(c,leaf,seam*.55*(1.-ice_));c*=.90+.16*wide.g;
  wet_=ice_*(1.-breaks)*(1.-drift);float deep_=wide.b*.5+mid.g*.5,veil_=smoothstep(.42,.70,wide.g*.4+mid.g*.45+fine.g*.15);lit_=ice_*(1.-.72*veil_)*(.05+.34*exp(-big_.x*7.)*(.35+1.1*deep_)+.16*exp(-small_.x*9.)*near_+.12*smoothstep(.40,.74,deep_))*(.80+.4*fine.r);lies*=.16*(1.-ice_*.8);ice_*=1.-drift*.85;
  // (Where it is steep one sees into it: old clear ice low down, in layers, no two alike, that end, lean, and jump where the wall is cracked, and snow pressed white above.)
  wall_=smoothstep(.10,.26,steep);float high_up=smoothstep(.3,7.5,up_+2.6*(wide.r-.5)+1.2*(mid.g-.5)),line_=up_*.95+.55*sin(up_*1.9+4.*wide.b)+1.6*wide.g+.7*mid.b+dot(g,vec2(.021,-.016))+1.7*(plates(q_*.07+5.).y-.5),nth_=floor(line_+.5),own_=torn_(vec2(nth_,7.)).x,bed_=abs(fract(line_)-.5)*2.,shows_=smoothstep(.40,.60,torn_(vec2(nth_,3.)).y*.55+.9*(wide.r*.4+mid.b*.6)-.14);face_=mix(mix(beach,leaf,.35+.5*mid.r),mix(leaf,sand,.72),high_up);face_=mix(face_,sand,.55*smoothstep(.35,.62,mid.g*.5+wide.b*.5)*smoothstep(mix(.45,.82,own_),.99,bed_)*shows_);face_*=mix(1.,.80+.34*smoothstep(.0,.35,bed_),.35+.65*shows_)*(.86+.28*fine.g);
  rock_=face_;c=mix(c,rock_,bare);}`;
/** What is put in where the ground's colour is ready, so that no snow and no haze of its colour from space lies over the clear ice and the walls. */
export const CLEAR = "c=mix(c,face_,wall_*.92);c=mix(c,clear_,ice_*(1.-wall_));";
/** By night the snow is dark and blue, and so are the stones on it: the light is in the ice. */
export const COLD_NIGHT = "mix(vec3(.26,.36,.42),vec3(1.),smoothstep(-.10,.12,toSun.y))";
