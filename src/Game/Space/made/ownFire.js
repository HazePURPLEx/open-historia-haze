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
const laid_ = (code) => code.replaceAll("PLATES", `${P}.`).replaceAll("CRUST", `${C}.`);
export const FLOWING = {
  head: `uniform sampler2D fireMap;uniform vec4 fireOn,fireK;
// (What floats on it: rafts of black crust with seams of light, more of them the farther it has run; the middle runs open and white.)
float molten_(vec2 q,float side,float old,float off){vec2 ax=dFdx(q),ay=dFdy(q);float a=texture2D(grain,q*vec2(.030,.0125)).r,b=texture2D(grain,q*vec2(.11,.045)+.3).g;vec4 s=textureGrad(skins,vec3(q/5.2,${P}.),ax/5.2,ay/5.2),t=textureGrad(skins,vec3(q/2.3+.4,${C}.),ax/2.3,ay/2.3);vec4 S_=textureGrad(skins,vec3(q/17.+.23,${P}.),ax/17.,ay/17.);float big_=smoothstep(.44,.56,texture2D(grain,q*.011+.61).b+.25*(b-.5)),low_=smoothstep(.40,.54,texture2D(grain,q*.017+.13).g);s.a=mix(s.a,min(S_.a,.72+.28*s.a),big_);float far_=smoothstep(70.,420.,off),crust=smoothstep(.50,.66,a*.72+b*.34+.30*side*side+.16*old-.10),seam=1.-smoothstep(.16,.62,s.a),fine_=1.-smoothstep(.15,.7,t.a);
seam*=mix(.42,1.,low_);float skin=mix(max(seam*.85,.30*fine_*(1.-.7*big_)),.30,far_);return mix(.56+.55*(b-.5)+.16*(1.-side)-.30*(1.-fine_)*(1.-far_)+.18*far_,skin,crust);}`,
  // (What lies on the bare slopes, close by: crust that broke to plates, ropes of rock that stiffened as they ran, ash the wind has laid in the hollows, small bright grains in the black sand.)
  colour: laid_(`float bare_=(vSkin.w+vSkin.x)*(1.-steep_),fine_=smoothstep(130.,45.,off),ash_=0.,grit_=0.;if(bare_>.02&&fine_>0.){vec4 m_=texture2D(grain,vAt.xz*.017+.2),b_=texture2D(grain,vAt.xz*.071);float pa_=m_.g*.68+b_.r*.36,pb_=m_.b*.66+b_.g*.38,k1_=smoothstep(.505,.555,pa_)*vSkin.w*(1.-steep_)*fine_,k2_=smoothstep(.505,.56,pb_)*(1.-k1_)*vSkin.w*(1.-steep_)*fine_;
      if(k1_>.01){vec2 a_=vAt.xz/3.7+(b_.ba-.5)*.10;vec4 s_=textureGrad(skins,vec3(a_,PLATES),dFdx(vAt.xz)/3.7,dFdy(vAt.xz)/3.7);c=mix(c,vDye*vec3(.80,.78,.78)*(.30+1.05*smoothstep(.12,.62,s_.a))*(1.+1.3*(s_.b-.5)),k1_);got.rg=mix(got.rg,(s_.rg-.5)*3.2+got.rg*.35,k1_);}
      if(k2_>.01){vec2 u_=vAt.xz+(b_.rg-.5)*1.7,a_=u_/4.6;vec4 s_=textureGrad(skins,vec3(a_,CRUST),dFdx(vAt.xz)/4.6,dFdy(vAt.xz)/4.6);c=mix(c,vDye*vec3(.62,.58,.57)*(.42+1.0*s_.a)*(1.+1.2*(s_.b-.5)),k2_*.9);got.rg=mix(got.rg,(s_.rg-.5)*3.0,k2_*.9);}
      float w_=sin(dot(vAt.xz+(b_.rg-.5)*2.6,vec2(2.6,1.5))*1.7);ash_=smoothstep(.535,.575,(1.-pa_)*.62+m_.r*.40+.16*(b_.b-.5)+.13*(near_.r-.5)+.05*(near_.g-.5)+.012*w_)*bare_*fine_;c=mix(c,ownDrift*(.80+.36*near_.r+.05*w_)*(1.+.35*got.b),ash_*.86);got.rg*=1.-.55*ash_;got.rg+=vec2(.15,.09)*cos(dot(vAt.xz+(b_.rg-.5)*2.6,vec2(2.6,1.5))*1.7)*ash_;
      if(off<13.){vec2 s_=floor(vAt.xz*58.);float h_=fract(sin(dot(s_,vec2(12.9898,78.233)))*43758.5),g_=fract(sin(dot(s_,vec2(39.346,11.135)))*24634.6);grit_=step(.994,h_)*(.06+.94*step(.90,sin(g_*40.+dot((vAt-eye)/off,vec3(31.,17.,23.)))))*smoothstep(13.,3.,off)*(1.-ash_)*vSkin.x*(1.-steep_);c*=1.+step(h_,.05)*.5*smoothstep(13.,3.,off)*(1.-ash_);}}
    vec2 fp_=vAt.xz-fireOn.xy;float fr_=length(fp_);vec4 fm_=texture2D(fireMap,fp_/fireOn.z*.5+.5);float fo_=(fm_.r-.5)*${FAR * 2}.,fa_=(fm_.g-.5)*${FAR * 2}.,fh_=smoothstep(.15,.75,fm_.b),fw_=max(fwidth(fo_),.05),old_=fr_/fireK.y;
    float river_=smoothstep(fw_+.35,-fw_-.35,fo_+1.4*(near_.r-.5)*mid_)*fh_*smoothstep(.02,.5,shore)*step(fireK.x*.5,fr_),lake_=step(fr_,fireK.x)*smoothstep(1.3,.5,vAt.y-fireOn.w+.8*(near_.r-.5)),fire_=max(river_,lake_),hot_=0.;
    if(fire_>.01){vec2 q_=lake_>.5?fp_+vec2(.5,.3)*seconds:vec2(fa_,fr_-seconds*mix(2.3,1.1,old_));hot_=molten_(q_,lake_>.5?.75:clamp(1.+fo_*.20,0.,1.),lake_>.5?.35:old_,off)*fire_;}
    float glow_l=fh_*(exp(-max(fo_,0.)*.55)*1.1+exp(-max(fo_,0.)*.17)*.26-.004)*step(fo_,23.)*smoothstep(-.5,2.,shore)+step(fr_,fireK.x*1.3)*smoothstep(-.05,.25,-dot(up_.xz,fp_)/max(fr_,1.)+step(fr_,fireK.x*.7)*.12)*exp(-max(vAt.y-fireOn.w,0.)*.055)*.55;
    float crack_=0.;if(fh_>.01&&fo_<9.){vec2 k_=(steep_<.5?flat_:side_)/9.;crack_=smoothstep(.36,.10,textureGrad(skins,vec3(k_,${C}.),dFdx(k_),dFdy(k_)).a);}
    hot_=max(hot_,fh_*smoothstep(8.,1.,fo_)*crack_*smoothstep(.45,.62,wide_.r)*.6*mid_*(1.-fire_)*step(.6,shore));c*=1.-.8*fire_;got.rg*=1.-.5*fire_;`),
  last: `outgoingLight+=(sunlit*.30+rim*.25)*grit_;outgoingLight+=(diffuseColor.rgb*.9+.006)*vec3(1.,.25,.04)*max(glow_l,0.)*(1.-fire_)*4.2*(.85+.3*texture2D(grain,vec2(seconds*.013,vAt.x*.002)).r);outgoingLight+=heat(clamp(hot_,0.,1.))*1.15;`,
};
