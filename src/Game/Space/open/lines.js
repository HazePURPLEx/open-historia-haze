/*! Open Historia — rivers of lava, drawn on the ground they lie in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Seen from the air a river is narrower than the ground's points lie apart, and made out of those it would have corners. So from there on every point of the picture works out for itself
// how far off the middle of a river it is: the same sums as `cracked` (bog.js) and `ripple` (height.js), in whole numbers, so that it lies where it lies when he comes down to it.
import { RUNS } from "../walk/lava.js";
import { RIVERS } from "./bog.js";

const four = (list) => `vec4(${list.map((v) => v.toFixed(3)).join(",")})`;
/** Before the ground's own sums. `vFrom`: a place in whole metres from the middle of the globe, the same for a whole piece; `vNear`: how far off it this point is; `vRill`: how much the map glows there, and how much of a molten land it is (height.js). */
export const RILLS = `varying vec3 vNear;varying vec2 vRill;flat varying vec3 vFrom;
float whole_(ivec3 p){uvec3 u=uvec3(p);uint n=u.x*374761393u+u.y*668265263u+u.z*2246822519u;n=(n^(n>>13))*1274126177u;return float((n^(n>>16))&0xffffffu)/16777216.;}
float ripple_(ivec3 i,vec3 f){ivec3 c=ivec3(floor(f)),o=ivec3(0,1,0);i+=c;f-=vec3(c);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(whole_(i),whole_(i+o.yxx),f.x),mix(whole_(i+o.xyx),whole_(i+o.yyx),f.x),f.y),mix(mix(whole_(i+o.xxy),whole_(i+o.yxy),f.x),mix(whole_(i+o.xyy),whole_(i+o.yyy),f.x),f.y),f.z)-.5;}
float middle_(int apart){int b=10000000/apart+1,t=apart*10,e=500000000/t+1;ivec3 from=ivec3(vFrom),s=from+b*apart,q=s/apart,s2=from*47+e*t,q2=s2/t;
  return (ripple_(q-b+ivec3(31,0,7),(vec3(s-q*apart)+vNear)/float(apart))+.09*ripple_(q2-e+ivec3(0,9,0),(vec3(s2-q2*t)+vNear*47.)/float(t)))*float(apart)*.6;}`;
// How much of a river lies under a point of the picture. A line is never narrower than such a point, and then as strong as it is wide.
const RIVER = `{float off_=smoothstep(200.,340.,off);if(off_>0.){vec4 to_=vec4(${RIVERS.map(([apart]) => `middle_(${apart})`).join(",")}),half_=mix(${four(RIVERS.map(([, narrow]) => narrow))},${four(RIVERS.map(([apart]) => apart * 0.17))},vRill.x),px=clamp(fwidth(to_),vec4(.05),vec4(400.));
  vec4 line=smoothstep(half_+px*.8,max(half_-px*.8,vec4(0.)),abs(to_)+(mid.r+fine.g-1.)*min(half_*.35,vec4(5.)))/(1.+px/half_);float river=max(max(line.x,line.y),max(line.z,line.w))*smoothstep(.16,.05,steep)*smoothstep(.70,.86,vRill.y);`;
/** In the ground's sums: how much each point glows, from where the lava's own surface goes. It is the same surface (walk/lava.js `melt`), in the same place. (Where two pieces of the ground meet, the graphics card takes a point for far larger than it is: so its size has a limit, by how far off it is and from how low he looks at it.) (under_: close by it is the bed of the lava, seen where that has no surface of its own.) */
export const RIVERS_FAR = `{float under_=smoothstep(.05,-.25,vDry)*(1.-smoothstep(200.,340.,off));lit_=mix(lit_,melt(g+${RUNS},max(length(gx),length(gy)),0.),under_);}${RIVER}
  river_=river*off_*smoothstep(9.,2.5,max(length(gx),length(gy)));lit_=mix(lit_,river*melt(g+${RUNS},min(max(length(gx),length(gy)),off*.003/max(.06,dot(normalize(cameraPosition-vAt),N))),river*off_),off_);}}`;
/** The same for a frozen sea (walk/ice.js, plates.js): the cracks of clear ice between its plates, and the shade of the walls where they meet. */
export const CRACKS_FAR = `{float off_=smoothstep(200.,340.,off);if(off_>0.){vec2 torn=torn_(vRill.x,mid.r+fine.g-1.)*smoothstep(.35,.75,vRill.y);
  ice_=mix(ice_,torn.x*.92,off_);clear_=mix(clear_,mix(beach,leaf,.30+.55*smoothstep(.35,.65,mid.r*.5+wide.r*.5)),off_*smoothstep(300.,1200.,off));wet_*=1.-off_;lit_=mix(lit_,torn.x*.5,off_);c=mix(c,cliff,torn.y*.55*off_*(1.-ice_));}}`;
