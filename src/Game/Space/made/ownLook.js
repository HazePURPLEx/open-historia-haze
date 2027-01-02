/*! Open Historia — made worlds: what some worlds' ground does by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A description may say `own: { look: "molten" | "flowing" | "ice" | "glass" | "layered" | "dry", colours: [two], drift: colour, blows: [which way, how much] }`. Where that lies is told by the rows of `ground` (`own`: 0 to 1, land.js).
//   molten  the cracks of its skin glow, and lava that lies near throws its light up the rock (with `sea.look: "lava"`, which is lavaLook here)
//   ice     one sees into it: white cracks at two depths under a shining face; the snow beside it glitters
//   glass   smooth and clear: poured layers deep down, cracks in it at two depths, its face without a grain, so that the sun lies on it in one clean streak
//   layered its walls show the beds they are made of, from the one of the two colours to the other, as sharp far off as close by
//   flowing rivers of fire down a mountain, and a lake of it in its mouth (ownFire.js; `of`: which of `land` it is)
//   dry     nothing but what the wind carries over it
// Pieces of shader for look.js landLook, one more program for a world and no loops in it.
import { ShaderMaterial, Vector3, Vector4 } from "three";
import { rgb } from "./noise.js";
import { FLOWING, fireUniforms } from "./ownFire.js";
import { SKINS, WIDE } from "./skins.js";

const vec = (hex) => new Vector3(...rgb(hex));
export const HEAT = "vec3 heat(float t){return vec3(1.,.13,.012)*t*1.5+vec3(1.,.40,.05)*t*t*2.6+vec3(.8,.75,.35)*t*t*t*t*2.2;}";
const HEAD = `uniform vec3 ownA,ownB,ownDrift;uniform vec4 ownK;varying float vOwn;${HEAT}
float blown(vec2 p,float off){vec2 w=ownK.xy,u=vec2(dot(p,w),dot(p,vec2(-w.y,w.x)));u.y+=9.*(texture2D(grain,u*.0035,3.).r-.5);float s=texture2D(grain,vec2(u.x*.006-seconds*.045,u.y*.030),1.).r*.7+texture2D(grain,vec2(u.x*.013-seconds*.13,u.y*.11),1.).g*.3;return smoothstep(.44,.80,s)*smoothstep(3.,14.,off)*smoothstep(240.,60.,off);}`;
const DRIFT = "if(ownK.z>0.){float b_=blown(vAt.xz,off)*(1.-steep_)*ownK.z;c=mix(c,ownDrift,b_);got.rg*=1.-.7*b_;}";
const LOOKS = {
  flowing: { ...FLOWING, colour: `${DRIFT}${FLOWING.colour}`, needs: fireUniforms },
  dry: { colour: DRIFT, last: "" },
  layered: { colour: `{float wall_=smoothstep(.95,.76,up_.y),y_=vAt.y+16.*(texture2D(grain,vAt.xz*.0011).r-.5)+2.4*(wide_.g-.5),a_=texture2D(grain,vec2(y_*.0052,.37)).r,b_=texture2D(grain,vec2(y_*.021,.71)).g,line_=smoothstep(.60,.68,texture2D(grain,vec2(y_*.034,.13)).b),run_=texture2D(grain,vec2(side_.x*.035,y_*.0042)).r;vec3 rock_=mix(ownA,ownB,smoothstep(.34,.66,a_*.62+b_*.38))*(1.-.42*line_)*(.72+.56*run_)*(1.+.55*got.b);c=mix(c,rock_,wall_*.88);}${DRIFT}`, last: "" },
  molten: {
    colour: `${DRIFT}float beat_=mix(texture2D(grain,vAt.xz*.012+seconds*.0016).r,texture2D(grain,vAt.xz*.00093+.3).r*1.25-.12+.5*(texture2D(grain,vAt.xz*.0051).g-.5),smoothstep(120.,700.,off)),hot_=vOwn*smoothstep(.62-.25*vOwn,.10,got.a+.9*(.52-beat_))*(1.-.75*smoothstep(50.,170.,off));float web_=1.-abs(2.*texture2D(grain,vAt.xz*.0052+.06*(texture2D(grain,vAt.xz*.019).ba-.5)).r-1.),wide_w=1.-abs(2.*texture2D(grain,vAt.xz*.0013+.4).b-1.);hot_=max(hot_,vOwn*smoothstep(50.,170.,off)*max(smoothstep(.90,.99,web_+.10*(texture2D(grain,vAt.xz*.031).g-.5))*smoothstep(.42,.60,texture2D(grain,vAt.xz*.0083+.6).g),smoothstep(.93,.99,wide_w)*.8)*.62);hot_=max(hot_,smoothstep(.80,1.,vOwn)*(.30+.5*beat_));hot_*=max(smoothstep(.62,.84,up_.y),smoothstep(.86,.97,vOwn));c*=1.-.6*hot_;`,
    last: `{float up_l=max(shore,0.),wall_=(1.-up_.y)*.9+.10;outgoingLight+=(diffuseColor.rgb*.8+.012)*vec3(1.,.27,.045)*(exp(-up_l*.13)*1.5+exp(-up_l*.022)*.35)*wall_*step(-1e3,waterAt)*(.8+.4*beat_);outgoingLight+=heat(hot_)*1.25;outgoingLight+=diffuseColor.rgb*vec3(1.,.27,.05)*vOwn*mix(3.2,.5,smoothstep(.55,.9,up_.y));}`,
  },
  ice: {
    colour: `${DRIFT}vec3 v_=(vAt-eye)/off,T_=steep_<.5?vec3(1.,0.,0.):abs(up_.x)>abs(up_.z)?vec3(0.,0.,1.):vec3(1.,0.,0.),B_=steep_<.5?vec3(0.,0.,1.):vec3(0.,-1.,0.);vec2 base_=steep_<.5?flat_:side_,in_=vec2(dot(v_,T_),dot(v_,B_))/max(dot(-v_,up_),.28);float fine_=smoothstep(160.,20.,off);
      vec2 g0_=dFdx(base_)*ICE_W,g1_=dFdy(base_)*ICE_W;vec4 i0_=textureGrad(skins,vec3(base_*ICE_W,ICE_N),g0_,g1_),i1_=textureGrad(skins,vec3((base_+in_*.55)*ICE_W*.83+.31,ICE_N),g0_,g1_),i2_=textureGrad(skins,vec3((base_+in_*1.9)*ICE_W*.47+.67,ICE_N),g0_*.6,g1_*.6);
      float deep_=.5+.5*smoothstep(.35,.65,wide_.r),clear_=vOwn;vec3 ice_=mix(ownA,ownB,.18+.55*(1.-deep_)+.25*steep_*(.5+got.b));ice_+=(ownB*.9+.06)*(i0_.b*.34*(.4+.6*fine_)+i1_.a*.42+i2_.a*.26+max(i1_.b-.42,0.)*.35);c=mix(c,mix(ice_,mix(ownA,ownB,.42),.6*smoothstep(300.,1600.,off)),clear_);got.rg*=1.-.72*clear_;
      float cell_=0.;if(off<16.){vec2 s_=floor(vAt.xz*46.);float h_=fract(sin(dot(s_,vec2(12.9898,78.233)))*43758.5),k_=fract(sin(dot(s_,vec2(39.346,11.135)))*24634.6);cell_=step(.988,h_)*smoothstep(.93,1.,sin(k_*40.+dot(v_,vec3(31.,17.,23.)))) *smoothstep(16.,4.,off)*(1.-clear_)*(1.-steep_);}`,
    last: `{vec3 n_=inverseTransformDirection(normal,viewMatrix);float f_=pow(1.-max(dot(n_,-v_),0.),4.);vec3 h_=normalize(toSun-v_);float shade_=clamp(dot(outgoingLight,vec3(.33))/max(dot(diffuseColor.rgb,vec3(.33)),.02),0.,1.2),g_=pow(max(dot(n_,h_),0.),180.);outgoingLight=mix(outgoingLight,skyAt(reflect(v_,vec3(n_.x,abs(n_.y),n_.z)))*.9,vOwn*(.05+.50*f_)*(1.-.5*steep_));outgoingLight+=sunlit*shade_*(g_*3.*vOwn+cell_*5.);outgoingLight+=ownB*vOwn*.05;}`,
  },
  glass: {
    colour: `vec3 v_=(vAt-eye)/off,T_=steep_<.5?vec3(1.,0.,0.):abs(up_.x)>abs(up_.z)?vec3(0.,0.,1.):vec3(1.,0.,0.),B_=steep_<.5?vec3(0.,0.,1.):vec3(0.,-1.,0.);vec2 base_=steep_<.5?flat_:side_,in_=vec2(dot(v_,T_),dot(v_,B_))/max(dot(-v_,up_),.24);
      vec2 g0_=dFdx(base_)*ICE_W,g1_=dFdy(base_)*ICE_W;float i1_=textureGrad(skins,vec3((base_+in_*.35)*ICE_W*.93+.31,ICE_N),g0_*.93,g1_*.93).a,i2_=textureGrad(skins,vec3((base_+in_*1.7)*ICE_W*.47+.67,ICE_N),g0_*.47,g1_*.47).a;
      float pour_=texture2D(grain,(base_+in_*2.4)*.0065).r*.62+texture2D(grain,(base_+in_*1.2)*.021+.4).g*.38,bed_=smoothstep(.40,.60,pour_),line_=smoothstep(.030,.0,abs(pour_-.5)),close_=smoothstep(420.,60.,off);vec3 deep_=mix(ownA,ownB,bed_*.85)*mix(vec3(1.),c/max(dot(c,vec3(.30,.35,.35)),.004)*.5,.24);
      deep_+=ownDrift*(smoothstep(.45,.85,i1_)*.34+smoothstep(.45,.85,i2_)*.15+line_*.05)*close_;c=mix(c,mix(deep_,mix(c,mix(ownA,ownB,.45),.5),smoothstep(300.,1800.,off)),vOwn);got.rg*=1.-.96*vOwn;near_.ba=mix(near_.ba,vec2(.5),.96*vOwn);wide_.ba=mix(wide_.ba,vec2(.5),.7*vOwn);
#ifdef ON_BALL
lie_*=1.-vOwn;some_.ba=mix(some_.ba,vec2(.5),.9*vOwn);
#endif
`,
    last: `{vec3 n_=inverseTransformDirection(normal,viewMatrix);float f_=.04+.96*pow(1.-max(dot(n_,-v_),0.),5.),shade_=clamp(dot(outgoingLight,vec3(.33))/max(dot(diffuseColor.rgb,vec3(.33)),.01)*1.4,0.,1.);vec3 h_=normalize(toSun-v_);float nh_=max(dot(n_,h_),0.);outgoingLight=mix(outgoingLight,skyAt(reflect(v_,vec3(n_.x,abs(n_.y),n_.z)))*.9,vOwn*f_*.6*(1.-.5*steep_));outgoingLight+=sunlit*shade_*vOwn*(f_*.5+.05)*(pow(nh_,1400.)*22.+pow(nh_,90.)*.55);outgoingLight+=ownB*vOwn*.03;}`,
  },
};
const known = new Map();
/** What landLook takes, or null: { key, head, colour, last, uniforms }. */
export const ownOf = (say) => {
  if (!say.own) return null; const { look, colours = ["#000000", "#000000"], drift = "#ffffff", blows = [0, 0] } = say.own, way = (blows[0] * Math.PI) / 180, it = LOOKS[look], ice = (code) => code.replaceAll("ICE_W", (1 / WIDE.ice).toFixed(4)).replaceAll("ICE_N", `${SKINS.indexOf("ice")}.`);
  if (!known.has(look)) known.set(look, { key: look, head: HEAD + (it.head || ""), colour: ice(it.colour), last: it.last });
  const more = it.needs?.(say); return { ...known.get(look), held: more?.held || [], uniforms: { ...more?.uniforms, ownA: { value: vec(colours[0]) }, ownB: { value: vec(colours[1]) }, ownDrift: { value: vec(drift) }, ownK: { value: new Vector4(Math.sin(way), -Math.cos(way), blows[1], 0) } } };
};

/** Lava in place of water, on the same nets (look.js seaLook): plates of black crust that drift on it, seams of light between them, and open places where it is still white. `air`: look.js AIR. */
export const lavaLook = (all, air) => new ShaderMaterial({
  uniforms: { ...all, ownB: { value: new Vector3() } },
  vertexShader: "attribute float low;varying vec3 vAt;varying float vDeep;uniform float waterAt;void main(){vec3 p=position+modelMatrix[3].xyz;vDeep=waterAt-p.y;p.y=waterAt;vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
  fragmentShader: `precision highp float;varying vec3 vAt;varying float vDeep;${air}${HEAT}
  void main(){if(vDeep<-.4)discard;vec3 v=vAt-eye;float off=length(v);v/=off;vec2 g=vAt.xz,w=vec2(.18,.11)*seconds;vec4 a=mix(texture2D(grain,g*.0045+w*.0009),texture2D(grain,g*.00071+.2)*.9+.05+.35*(texture2D(grain,g*.0031)-.5),smoothstep(300.,1200.,off)),b=texture2D(grain,g*.021-w*.004);vec2 bend=(a.ba-.5)*5.+(b.ba-.5)*1.6,p=(g+bend-w*.8)/19.,q=(g*1.0+bend*.6-w*1.1)/6.3;
  vec4 s=texture(skins,vec3(p,${SKINS.indexOf("plates")}.)),t=texture(skins,vec3(q,${SKINS.indexOf("crust")}.));float far_=smoothstep(60.,420.,off),web=1.-abs(2.*texture2D(grain,g*.0031+w*.0006+.05*(b.ba-.5)).r-1.),wide_=1.-abs(2.*texture2D(grain,g*.00062+w*.0002+.03*(a.ba-.5)).b-1.),open_=max(max(smoothstep(.62,.80,a.r+.22*(b.r-.5)),smoothstep(.88,.99,web+.12*(b.g-.5))*(.35+.55*far_)*smoothstep(.40,.60,b.g*.4+a.g*.6)),smoothstep(.90,.985,wide_)),seam=1.-smoothstep(.18,.72,s.a),thin=1.-smoothstep(.20,.62,t.a);float hot=max(seam,.55*thin*(.4+open_));hot=mix(hot,.10,far_*.85);hot=max(hot,open_*(.55+.45*b.g));hot*=smoothstep(-.4,.9,vDeep)*.75+.25;float skin=1.-hot;
  vec3 n=normalize(vec3((s.r-.5)*1.4+(t.r-.5)*.9,1.,(s.g-.5)*1.4+(t.g-.5)*.9));vec3 c=vec3(.021,.017,.016)*(.6+1.1*t.b+.5*s.b)*(sunlit*max(dot(n,toSun),0.)*1.8+rim*.9+vec3(.5,.13,.03));c*=skin;c+=heat(clamp(hot*(.82+.36*sin(seconds*.35+a.g*19.)*.5),0.,1.))*1.15;
  gl_FragColor=vec4(shown(hazed(c,vAt)),1.);\n#include <colorspace_fragment>\n}`,
});
