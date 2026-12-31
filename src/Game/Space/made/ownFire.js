/*! Open Historia — made worlds: rivers of fire that run down a mountain © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One more look for ownLook.js: `own: { look: "flowing", of: which of `land` the mountain is (landPeaks.js `fire`), drift, blows }`. Where the rivers lie is worked out once into a small picture from above: how far it is
// to the nearest bank, how far across from its middle, how hot it is. So their banks are sharp from any distance, and what floats on them runs down with them. The floor of the mouth is a lake of the same.
import { DataTexture, LinearFilter, RGBAFormat, UnsignedByteType, Vector4 } from "three";
import { createLand } from "./land.js";
import { fireAt } from "./landPeaks.js";
import { SKINS } from "./skins.js";

const MANY = 384, FAR = 24, byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
/** What this look needs of a description: { fireMap, fireAt_: [x, z, half as wide as the picture, height of the lake], fireK }. */
export const fireUniforms = (say) => {
  const it = say.land[say.own.of], seed = say.seed + 101 * (say.own.of + 1), half = it.wide * 1.25, data = new Uint8Array(MANY * MANY * 4); for (let j = 0; j < MANY; j += 1) for (let i = 0; i < MANY; i += 1) { const got = fireAt(it.at[0] + ((i + 0.5) / MANY - 0.5) * 2 * half, it.at[1] + ((j + 0.5) / MANY - 0.5) * 2 * half, it, seed), o = (j * MANY + i) * 4; data[o] = byte(127.5 + ((got ? got.off : 99) / FAR) * 127.5); data[o + 1] = byte(127.5 + ((got ? got.across : 0) / FAR) * 127.5); data[o + 2] = got ? byte(got.heat * 255) : 0; data[o + 3] = 255; }
  const map = new DataTexture(data, MANY, MANY, RGBAFormat, UnsignedByteType); map.magFilter = map.minFilter = LinearFilter; map.needsUpdate = true; const land = createLand({ ...say, finds: [] });
  return { held: [map], uniforms: { fireMap: { value: map }, fireOn: { value: new Vector4(it.at[0], it.at[1], half, land.height(...it.at)) }, fireK: { value: new Vector4(it.mouth, it.wide, 0, 0) } } };
};
const P = SKINS.indexOf("plates"), C = SKINS.indexOf("crust");
export const FLOWING = {
  head: `uniform sampler2D fireMap;uniform vec4 fireOn,fireK;
// (What floats on it: rafts of black crust with seams of light, more of them the farther it has run; the middle runs open and white.)
float molten_(vec2 q,float side,float old,float off){vec2 ax=dFdx(q),ay=dFdy(q);float a=texture2D(grain,q*vec2(.030,.0125)).r,b=texture2D(grain,q*vec2(.11,.045)+.3).g;vec4 s=textureGrad(skins,vec3(q/5.2,${P}.),ax/5.2,ay/5.2),t=textureGrad(skins,vec3(q/2.3+.4,${C}.),ax/2.3,ay/2.3);float far_=smoothstep(70.,420.,off),crust=smoothstep(.50,.66,a*.72+b*.34+.30*side*side+.16*old-.10),seam=1.-smoothstep(.16,.62,s.a),fine_=1.-smoothstep(.15,.7,t.a);
float skin=mix(max(seam*.85,.30*fine_),.30,far_);return mix(.56+.55*(b-.5)+.16*(1.-side)-.30*(1.-fine_)*(1.-far_)+.18*far_,skin,crust);}`,
  colour: `vec2 fp_=vAt.xz-fireOn.xy;float fr_=length(fp_);vec4 fm_=texture2D(fireMap,fp_/fireOn.z*.5+.5);float fo_=(fm_.r-.5)*${FAR * 2}.,fa_=(fm_.g-.5)*${FAR * 2}.,fh_=smoothstep(.15,.75,fm_.b),fw_=max(fwidth(fo_),.05),old_=fr_/fireK.y;
    float river_=smoothstep(fw_+.35,-fw_-.35,fo_+1.4*(near_.r-.5)*mid_)*fh_*smoothstep(.02,.5,shore)*step(fireK.x*.5,fr_),lake_=step(fr_,fireK.x)*smoothstep(1.3,.5,vAt.y-fireOn.w+.8*(near_.r-.5)),fire_=max(river_,lake_),hot_=0.;
    if(fire_>.01){vec2 q_=lake_>.5?fp_+vec2(.5,.3)*seconds:vec2(fa_,fr_-seconds*mix(2.3,1.1,old_));hot_=molten_(q_,lake_>.5?.75:clamp(1.+fo_*.20,0.,1.),lake_>.5?.35:old_,off)*fire_;}
    float glow_l=fh_*(exp(-max(fo_,0.)*.55)*1.1+exp(-max(fo_,0.)*.17)*.26-.004)*step(fo_,23.)*smoothstep(-.5,2.,shore)+step(fr_,fireK.x*1.3)*smoothstep(-.05,.25,-dot(up_.xz,fp_)/max(fr_,1.)+step(fr_,fireK.x*.7)*.12)*exp(-max(vAt.y-fireOn.w,0.)*.055)*.55;
    float crack_=0.;if(fh_>.01&&fo_<9.){vec2 k_=(steep_<.5?flat_:side_)/9.;crack_=smoothstep(.36,.10,textureGrad(skins,vec3(k_,${C}.),dFdx(k_),dFdy(k_)).a);}
    hot_=max(hot_,fh_*smoothstep(8.,1.,fo_)*crack_*smoothstep(.45,.62,wide_.r)*.6*mid_*(1.-fire_)*step(.6,shore));c*=1.-.8*fire_;got.rg*=1.-.5*fire_;`,
  last: `outgoingLight+=(diffuseColor.rgb*.9+.006)*vec3(1.,.25,.04)*max(glow_l,0.)*(1.-fire_)*4.2*(.85+.3*texture2D(grain,vec2(seconds*.013,vAt.x*.002)).r);outgoingLight+=heat(clamp(hot_,0.,1.))*1.15;`,
};
