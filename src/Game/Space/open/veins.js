/*! Open Historia — light that runs through the ground by night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `veins` (runtime/space/age/worldThemes.js): the colours of its threads, of the web between them and of its points. What grows there is one living thing, and its roots
// lie just under the ground. By day one sees nothing of them; as it gets dark threads light up, and slow waves of light go along them. It is a part of the ground's own sums (scene.js), last of all.
import { Color } from "three";

const three = (hex) => { const { r, g, b } = new Color(hex); return `vec3(${[r, g, b].map((v) => v.toFixed(4)).join(",")})`; };
/** `veins`: [thread, web, points], each a colour. */
export const veinsOf = ([thread, web, points]) => `{float dark_=smoothstep(.10,-.05,toSun.y);if(dark_>0.){
  // (A line lies where a slow noise goes through its middle. It is never narrower than a point of the picture, and then as faint as it is narrow.)
  #define LINE_(n_,w_) {float d_=abs(n_-.5),p_=max(fwidth(n_),1e-4),r_=max(w_,p_);line_=w_/r_*(1.-smoothstep(r_*.35,r_*1.25,d_));halo_=exp(-d_/(w_*5.+p_));}
  float line_=0.,halo_=0.,n1_=texture2D(grain,g*.0061+.13).r*.72+texture2D(grain,g*.029+.4).g*.20+texture2D(grain,g*.11).r*.08,n2_=texture2D(grain,g*.0177+.71).g*.74+texture2D(grain,g*.083+.2).r*.26,n3_=texture2D(grain,g*.071+.35).r*.8+texture2D(grain,g*.31).g*.2;vec3 glow_=vec3(0.);
  float wave_=.45+.55*pow(.5+.5*sin(texture2D(grain,g*.0021+.5).r*26.-seconds*.55),3.),some_=smoothstep(.46,.64,wide.r*.6+vast.g*.4);
  LINE_(n1_,.0026)glow_+=${three(thread)}*(line_*1.1+halo_*.10)*wave_*smoothstep(.40,.56,vast.r*.5+wide.b*.5)*mix(1.,.45,smoothstep(150.,900.,off));
  LINE_(n2_,.0030)glow_+=${three(web)}*(line_*.42+halo_*.035)*some_*(.3+.7*wave_)*smoothstep(400.,60.,off);
  LINE_(n3_,.0040)glow_+=${three(web)}*(line_*.16+halo_*.012)*some_*smoothstep(60.,12.,off);
  float dot_=smoothstep(.72,.80,tiny.g*.55+fine.b*.45)*smoothstep(90.,15.,off);glow_+=${three(points)}*dot_*.8*some_;
  outgoingLight+=glow_*dark_*(1.-.8*bare);}}`;
