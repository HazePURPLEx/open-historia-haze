/*! Open Historia — a shore of black rock that the sea has cut flat © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `skerries` (runtime/space/age/worldThemes.js). Where its map has a coast, the land runs out for kilometres hardly higher than the water: wide low shelves in steps, with pools on them and channels between, and shallow sea beyond. Pure.
import { changed } from "./changed.js";

const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/** How high one step of a shelf is, and the lowest of them over the water, in metres. */
export const STEP = 1.15, FIRST = 0.62;
/** `over`: how high the map has the land over the sea there, in metres; `ground`: how high it would lie over the sea; `fine`: how far apart the ground's points lie. Gives how high it lies over the sea. */
export const skerried = (ripple, X, Y, Z, fine, over, ground) => {
  const much = smooth(-420, -300, over) * smooth(210, 90, over); if (much <= 0) return ground;
  let s = clamp(over / 260, -1.2, 0.8) * 0.62 + 0.08; for (const [apart, high] of [[1900, 0.75], [720, 0.62], [260, 0.34], [96, 0.15], [34, 0.055], [12, 0.018]]) if (apart > fine * 1.5) s += ripple(X / apart + 11, Y / apart + 3, Z / apart) * high;
  // (The edge of a shelf is a step, not a beach: as steep as the ground's points can show.)
  const wide = Math.max(0.012, fine * 0.0032), shelf = smooth(0, wide, s), up = s * 9, k = Math.floor(Math.max(0, up)), stair = Math.min(9, k + smooth(0.86 - Math.min(0.5, fine * 0.05), 1, up - k));
  let top = FIRST + stair * STEP; if (fine < 6) top += ripple(X / 7.3, Y / 7.3 + 9, Z / 7.3) * 0.42 + ripple(X / 2.9, Y / 2.9, Z / 2.9 + 5) * 0.2;
  if (fine < 8) { const p = ripple(X / 31, Y / 31 + 21, Z / 31) + 0.5 * ripple(X / 13 + 4, Y / 13, Z / 13) + 0.22 * ripple(X / 5, Y / 5, Z / 5 + 2), pool = smooth(0.13, 0.2, p) * smooth(1.6, 0.9, stair); top = mix(top, -0.85 - 0.5 * smooth(0.2, 0.4, p), pool); }
  // (Off the shelf it goes down fast at first, then slowly.)
  const deep = -1.6 - 9 * smooth(0, -0.10, s) - 16 * smooth(-0.08, -0.5, s) - 25 * smooth(-0.5, -1, s) + (fine < 20 ? ripple(X / 19, Y / 19, Z / 19) * 1.6 : 0);
  return mix(ground, mix(deep, top, shelf), much);
};
// What the sea leaves on rock, by how high it lies over the water: weed and plum coloured crust where it is nearly always wet, a pale belt of barnacles, and above that bare black rock. In the pools lies pale grit of broken shells.
// (`mid_`, `fine_`: the grain begins anew every 48 metres, and the finer one every 6. From the air those squares would lie side by side like cloth, so from far off wider ones that don't fall together take their place. Their numbers are whole ten thousandths, because `g` begins anew every tiles.js PERIOD: with others a line would show there.)
export const TIDEMARKS = `{float high_=smoothstep(90.,650.,off),higher_=smoothstep(1500.,5000.,off);vec4 mid_=mix(mid,(mix(wide,texture2D(grain,mat2(.0004,.0003,-.0003,.0004)*g+.2),higher_)*.34+texture2D(grain,mat2(.0038,.0028,-.0028,.0038)*g+.3)*.33*(1.-higher_)+texture2D(grain,mat2(.0007,.0009,-.0009,.0007)*g+.8)*.33+texture2D(grain,mat2(.0003,.0001,-.0001,.0003)*g+.5)*.33*higher_-.5)*1.9+.5,high_),fine_=mix(fine,mix(texture2D(grain,mat2(.0248,.0186,-.0186,.0248)*g+.1),texture2D(grain,mat2(.0037,.0049,-.0049,.0037)*g+.4),high_),smoothstep(60.,350.,off));fine_=mix(fine_,vec4(.5),.8*higher_);float up_=vAt.y-sea+.55*(mid_.r-.5)+.35*(fine_.r-.5)+.16*(tiny.r-.5),near_=smoothstep(900.,120.,off);wet_=smoothstep(1.35,.35,up_);
  float speck=smoothstep(.50,.66,tiny.g*.62+fine_.b*.38),belt=smoothstep(.55,.9,up_)*smoothstep(1.75,1.15,up_)*smoothstep(.40,.58,mid_.g*.5+fine_.g*.5);c=mix(c,vec3(.44,.42,.37)*(.55+.7*tiny.r),belt*mix(.35,speck*.85,near_)*smoothstep(2600.,500.,off));
  float crust_=smoothstep(.62,.2,up_)*smoothstep(.42,.60,mid_.b*.45+fine_.g*.55);c=mix(c,rust*(.5+.9*tiny.g),crust_*.75);float weed=smoothstep(.95,.35,up_)*smoothstep(.46,.60,mid_.r*.4+fine_.b*.6);c=mix(c,moss*(.35+1.1*tiny.b)*(.6+.8*fine_.r),weed*.85);c*=1.55*mix(1.,.8,wet_*(1.-.4*weed));float grit=smoothstep(-.30,-.62,vAt.y-sea)*smoothstep(.30,.10,steep)*smoothstep(.42,.62,mid_.r*.45+fine_.g*.55);c=mix(c,vec3(.17,.23,.20)*(.45+1.1*tiny.r),grit*.7);film_=wet_*smoothstep(.52,.44,fine_.r*.45+mid_.g*.55)*smoothstep(.2,.05,steep)*smoothstep(.0,.05,vAt.y-sea)*smoothstep(1500.,250.,off);}`;
// By night there is hardly any sky for water to mirror.
export const DARK_SKY = "outgoingLight-=reflectedLight.indirectSpecular*.88*(1.-smoothstep(.02,.25,sunTint.g));";
/** The same, put into the ground's sums: `text` is the fragment program of open/scene.js. */
export const withTidemarks = (text) => changed(text, [["float bare=smoothstep(.09,.24,steep", "float bare=smoothstep(.09,.24,steep+.45*smoothstep(sea+14.,sea+9.,vAt.y)"], ["diffuseColor.rgb=c;", `float wet_=0.,film_=0.;${TIDEMARKS}diffuseColor.rgb=c;`], ["#include <roughnessmap_fragment>", "float roughnessFactor=mix(mix(.95,.55,wet_*smoothstep(-.12,.02,vAt.y-sea)),.07,film_);"], ["outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);", `${DARK_SKY}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);`], ["normal=normalize(normal+leans);", "normal=normalize(normal+leans*(1.-.45*wet_)*(1.-.92*film_));"]]);
