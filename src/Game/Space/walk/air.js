/*! Open Historia — the sky over a city, and what lies far off in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One sum for the colour of the sky, asked by the sky itself, by glass and water that show it, and by everything far off, which fades into it. Thin air is
// full of its world's dust and is blue only round the sun, as on Mars; thick air is ours. No air at all is black.
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import { step } from "../ground/land.js";
import { createAround } from "./around.js";
import { BANDS, EVENING } from "./evening.js";

// (`skyBare` gives its answer at its end alone: with a second way out half way, Windows' compiler warned of a value never set, in every program that asks.)
export const SKY = `uniform vec3 dustLow,dustHigh,toSun,sunTint,halo,rimGlow;uniform vec4 airy;uniform float seconds;uniform vec3 thins;uniform float late,town,veils,ring,hung;
${EVENING}
vec3 skyBare(vec3 d){vec3 c=vec3(0.);if(evening.x>0.)c=eveningTo(d);else{float up=clamp(d.y,0.,1.),s=clamp(dot(d,toSun),0.,1.),low=pow(1.-up,5.);
vec3 dusty=mix(dustHigh,dustLow,low)*(.72+.35*s)+halo*(pow(s,18.)*.32+pow(s,120.)*.7);if(hung>0.)dusty=mix(dusty,mix(dustLow,dustHigh,1.-exp(-up*3.4))+halo*(pow(s,6.)*.22+pow(s,48.)*.35)*(1.-.55*up),hung)*(1.+.40*hung*smoothstep(.22,.70,toSun.y));
vec3 blue=mix(vec3(.10,.235,.56),vec3(.50,.66,.86),pow(1.-up,3.2))+vec3(.85,.88,.9)*pow(1.-up,14.)*.30;blue+=vec3(1.,.86,.66)*(pow(s,8.)*.14+pow(s,90.)*.5);
// (Half way it is neither brown nor blue but pale.)
c=mix(dusty,blue,airy.x);c=mix(c,dot(c,vec3(.3,.5,.2))*vec3(1.02,1.02,1.03),2.9*airy.x*(1.-airy.x));// (Towards evening it gets darker, and where our own air is thick the Sun leaves its colour low in the west.)
if(late*(1.-hung)>0.){vec2 a=normalize(d.xz+1e-5),b=normalize(toSun.xz+1e-5);float w=.5+.5*dot(a,b);float to=w*w*w;c=mix(c,c*vec3(.13,.20,.29)*mix(vec3(1.),mix(vec3(1.,.64,.34),vec3(1.,.80,.84),veils),to)+(vec3(1.,.33,.03)*pow(1.-up,8.)*to*to*.62+vec3(1.,.50,.07)*pow(s,30.)*.40+vec3(.50,.25,.05)*pow(1.-up,4.)*(.06+.94*to)*.55)*airy.x+rimGlow*mix(vec3(.72,.80,2.3),vec3(1.),to)*(pow(1.-up,4.5)*(.16+.84*to*to)*.80+pow(s,24.)*.38),late*(1.-hung));}
// (Fine crystals of ice in the air: a ring round the Sun, red on its inner side, and a bright spot in it to the left and to the right, as high as the Sun.)
if(ring>0.){float a_=acos(clamp(dot(d,toSun),-1.,1.)),r_=a_-.384;vec3 edge_=vec3(smoothstep(-.012,.004,r_),smoothstep(-.004,.012,r_),smoothstep(.002,.020,r_))*exp(-max(r_,0.)*vec3(26.,19.,15.));vec2 h_=normalize(d.xz+1e-5),q_=normalize(toSun.xz+1e-5);float round_=acos(clamp(dot(h_,q_),-1.,1.))*max(.2,1.-toSun.y*toSun.y)-.40,high_=d.y-toSun.y;
c+=(edge_*.30+vec3(1.,.93,.86)*exp(-high_*high_*900.)*vec3(smoothstep(-.02,.0,round_),smoothstep(-.012,.008,round_),smoothstep(-.004,.016,round_))*exp(-max(round_,0.)*vec3(24.,20.,16.))*.85)*ring*smoothstep(-.03,.06,toSun.y)*smoothstep(-.02,.03,d.y);}}
return c*airy.y;}`;
/** What lies between him and a thing: `c` as it is seen from `eye`. */
export const FAR = `float hazeTo(float l,float y0,float y1){float k=1.;if(thins.x>0.){float a=max(y0,0.)*thins.x,b=max(y1,0.)*thins.x;k=abs(b-a)<1e-3?exp(-a):(exp(-a)-exp(-b))/(b-a);}float far_=l*k*airy.z*(1.+.6*(1.-airy.x));if(hung>0.)far_=pow(far_,1.+.35*hung);return (1.-exp(-far_))*(1.-thins.y);}
vec3 seenFar(vec3 c,vec3 at,vec3 eye){vec3 v=at-eye;float l=length(v);vec3 d=v/l;d.y=max(d.y,0.)*.4+.02;return mix(c,skyBare(normalize(d)),hazeTo(l,eye.y,at.y));}`;
/**
 * The Sun on water: a path of glints that is as wide as the waves are steep, so it widens towards him, and breaks up on them. `v`: from the water to him; `g`: where on the water, in metres.
 * The waves that are looked for are always a few points of the picture wide, near by and far off. From high up each point of the picture holds many of them, and one sees their light as one soft path. It stands in for the one highlight a smooth sheet would have.
 */
export const GLINT = `float waves(vec2 g,vec2 gx,vec2 gy,float size){vec2 p=g/(size*32.),w=vec2(seconds*.021,seconds*.013)/sqrt(size);return textureGrad(grain,p+w,gx/(size*64.),gy/(size*64.)).r*.55+textureGrad(grain,p.yx*1.37-w*1.2+.37,gx/(size*46.),gy/(size*46.)).r*.45;}
float glint(vec3 v,vec2 g){vec3 h=normalize(v+toSun);vec2 m=h.xz/max(h.y,.02),gx=dFdx(g),gy=dFdy(g);float r=dot(m,m),p=exp(-r/.022),q=1./(1.+r/.028),f=.02+.98*pow(1.-clamp(dot(v,h),0.,1.),5.);q=max(q*q*q-.004,0.);if(q<=0.)return 0.;
float size=log2(clamp(sqrt(length(gx)*length(gy))*1.7,.3,400.)),k=floor(size),n=mix(waves(g,gx,gy,exp2(k)),waves(g+17.,gx,gy,exp2(k+1.)),size-k),t=mix(.66,.45,p);float calm_=smoothstep(.5,3.5,sqrt(length(gx)*length(gy))*v.y),near_=p<.004?0.:f*(smoothstep(t,t+.07,n)*24.+p*p*.9);if(calm_<=0.)return near_;
mat2 turn_=mat2(.8,.6,-.6,.8);float fine=waves(turn_*g+5.,turn_*gx,turn_*gy,exp2(size-1.2))*.6+waves(g+9.,gx,gy,exp2(size+1.7))*.4,u=mix(.6,.47,sqrt(q)),lit=f*(q*(1.4+3.6*n)+smoothstep(u,u+.12,fine)*smoothstep(.2,.42,v.y)*sqrt(q)*8.);return mix(near_,lit/(1.+lit*.9),calm_);}`;
const CLOUDS = `uniform sampler2D grain;uniform float broad;uniform vec3 cloudLit,cloudDim;float bank(vec2 p){p=mix(p,vec2(.8*p.x+.6*p.y,1.9*(.8*p.y-.6*p.x))*vec2(.5,1.),veils);vec2 w=vec2(seconds*.0016,seconds*.0007);float a=texture2D(grain,p*.21+w).r*.55+texture2D(grain,p*.47+w*1.6+.3).r*.27+texture2D(grain,p*1.1+w*2.+.7).g*.13+texture2D(grain,p*2.9+w*3.).g*.07;return a;}`;
/**
 * What an eye that has been there for a while takes for white, as three factors for what it sees. `all`: airOf()'s, as the heavens over it have left them; `own`: an ordinary world (open/ordinary.js); `sunny`: the light of its sun by day, or white for the time that sun is down.
 * There it goes by the sunlight as well, or snow under a red sun looks like sand and blue slate is brown; and on dark ground it opens wider, on snow and salt less.
 */
export const whiteOf = (all, soil, own = false, sunny = all.sunTint.value) => {
  const toGrey = ({ r, g, b }) => { const even = r * 0.3 + g * 0.5 + b * 0.2; return new Vector3(even / r, even / g, even / b); }, none = new Vector3(1, 1, 1); if (own && all.airy.value.y < 0.1) return toGrey(sunny).lerp(none, 0.3);
  const x = all.airy.value.x, white = toGrey(all.dustHigh.value.clone().lerp(all.dustLow.value, 0.5)).lerp(none, own ? 0.88 + 0.12 * x : 0.45 + 0.55 * x), strong = Math.max(white.x, white.y, white.z) - 1; if (strong > 0.35) white.lerp(none, 1 - 0.35 / strong); if (!own) return white;
  const { r, g, b } = new Color(soil.sand); const pale = r * 0.3 + g * 0.5 + b * 0.2; return white.multiply(toGrey(sunny).lerp(none, 0.6)).multiplyScalar(1 + 0.6 * Math.max(0, 1 - pale / 0.2) - 0.22 * Math.min(1, Math.max(0, (pale - 0.4) / 0.3)));
};
export const airOf = (bars, soil, own = false) => {
  // (Dust hanging in the air is paler than dust on the ground.)
  const dusty = (hex, pale, bright) => new Color(hex).lerp(new Color(0.72, 0.6, 0.47), pale).multiplyScalar(bright), airy = step(0.12, 0.62, bars.air), none = soil.airless ? 1 - airy : 0;
  // (`own`: the dust over an ordinary world (open/ordinary.js) has the colour of that world, as light as it is elsewhere, and over dark ground it is thinner: from high up nothing of a black world was seen.)
  const light = ({ r, g, b }) => r * 0.3 + g * 0.5 + b * 0.2, hung = (pale, bright) => { const as = dusty(soil.sand, pale, bright); if (!own) return as; const its = dusty(soil.sand, 0.22, bright); return its.multiplyScalar(light(as) / light(its)); }, dim = own ? Math.min(1, 0.3 + 1.6 * light(new Color(soil.sand))) : 1;
  return {
    dustLow: { value: hung(0.62, 1.15) }, dustHigh: { value: hung(0.5, 0.62) },
    /** The light round the sun in thin air: pale blue as on Mars, or the theme's own (heavensOn.js). */ halo: { value: new Color(0.62, 0.7, 0.82) }, toSun: { value: null }, sunTint: { value: new Color(1, 0.9 + 0.03 * airy, 0.8 + 0.04 * airy) },
    // x: how much our own sky it is, y: how much sky there is at all, z: how thick it is far off, w: how many clouds
    airy: { value: { x: airy, y: 1 - 0.985 * none, z: (0.00028 - 0.00008 * airy) * (1 - none) * (dim + (1 - dim) * airy), w: step(0.25, 0.7, bars.air) * step(0.1, 0.5, bars.water), isVector4: true } }, seconds: { value: 0 }, cloudLit: { value: new Color(1.18, 1.13, 1.05) }, cloudDim: { value: new Color(0.46, 0.52, 0.62) },
    // For somebody coming down from space (land/scene.js), all 0 on foot. x: 1 / how high the haze goes, y: how much of haze and sky is taken away, z: whether what lies behind the sky shows
    thins: { value: { x: 0, y: 0, z: 0, isVector3: true } }, late: { value: 0 },
    /** What a low sun leaves along the horizon where a world's theme says so (heavensOn.js), else nothing. (Not plain "glow": the guns he carries have that already, arms/kit.js.) */ rimGlow: { value: new Color(0, 0, 0) },
    // How far the sky is that of a world made from a description (made/join/airs.js), 0 to 1: its two colours go over into one another, and its sun glows, as that says.
    hung: { value: 0 },
    // How much light a town throws at the sky, 0 to 1.
    town: { value: 0 },

    // 1 where clouds lie in wide fields, as over the real Earth.
    broad: { value: 0 },
    // x: 0, or 1 and how late it is where it is always dusk; y: how bright that is (evening.js).
    evening: { value: { x: 0, y: 0, isVector2: true } },
    // The colour, in light, of the land below, as it lights all that looks down: on the Earth that of green land.
    landLight: { value: new Color().setRGB(0.2, 0.22, 0.16) },
    // 1 where its clouds are long thin veils, 0 where they stand in heaps.
    veils: { value: 0 },
    // How plain the ring round its sun is that fine ice in the air makes, 0 where there is none.
    ring: { value: 0 },
  };
};
/** `beyond`: GLSL of `vec3 beyond(vec3 c,vec3 w)`, for what hangs in the sky behind the clouds; `sun`: false where that draws the sun itself. */
export const createSky = (all, { beyond = "", sun = true } = {}) => {
  const far = new ShaderMaterial({ side: BackSide, depthWrite: false, depthTest: false, uniforms: { ...all, ball: { value: 1 } }, vertexShader: "varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}",
    fragmentShader: `precision highp float;varying vec3 d;uniform float ball;uniform vec3 landLight;${SKY}${FAR}${CLOUDS}${beyond ? BANDS : ""}${beyond}
    void main(){vec3 w=normalize(d);vec3 bare=skyBare(normalize(vec3(w.x,max(w.y,.02),w.z))),c=bare;float s=dot(w,toSun);${beyond && "c=beyond(c,w);if(evening.x>0.)c=banded(c,w);"}vec3 behind_=c;
    // (The lamps of a town by night: a warm veil low over it, and its clouds are lit from below.)
    if(town>0.){vec3 veil=vec3(1.,.66,.40)*town*(1.-.8*min(1.,airy.y*3.));c+=veil*.035*pow(1.-clamp(w.y,0.,1.),4.);}
    if(w.y>.015&&airy.w>0.){vec2 p=w.xz/(w.y+.09);float n=bank(p),cover=mix(.62,.50,airy.w);/* (Over the Earth they lie in wide fields with clear sky between, and end softly.) */if(broad>0.){n=mix(n,(texture2D(grain,p*.21+vec2(seconds*.0016,seconds*.0007)).r*.62+texture2D(grain,p*.47+vec2(seconds*.0026,seconds*.0011)+.3).r*.38),.5*broad);cover+=broad*(.045+.55*(.5-texture2D(grain,p.yx*.043+.61).r));}float a=smoothstep(cover,cover+.16+.16*broad,n)*smoothstep(.015,.14,w.y)*airy.w;float lit=clamp((n-bank(p+toSun.xz*.10))*4.+.62,.0,1.);vec3 cl=mix(cloudDim,cloudLit,lit)*airy.y*mix(vec3(1.),mix(vec3(.36,.38,.46),mix(vec3(.62,.44,.30),vec3(.60,.50,.55),veils),lit),late);cl+=vec3(1.,.66,.40)*town*(1.-.8*min(1.,airy.y*3.))*(.030+.050*(1.-lit))*(.35+.65*pow(1.-w.y,2.));/* (Stars are the first to go behind a thin cloud.) */c=mix(bare+(c-bare)*pow(1.-a,3.),cl,a*.94);}
    if(w.y<0.)c=mix(c,mix(dustHigh,landLight,airy.x)*.5*airy.y,smoothstep(0.,-.12,w.y));
    ${sun ? "c+=ball*sunTint*(smoothstep(.99990,.99996,s)*30.+pow(max(s,0.),1800.)*3.);" : ""}float a=1.;if(thins.z>0.){a=(1.-thins.y)*airy.y;if(w.y<0.){float high_=max(cameraPosition.y,2.),t=hazeTo(high_/max(-w.y,1e-4),high_,0.);c=mix(c,behind_,min(1.,thins.z));a=mix(a,t,min(1.,thins.z));}}gl_FragColor=vec4(c*a,a);}` });
  const mesh = new Mesh(new SphereGeometry(1, 48, 32), far); mesh.frustumCulled = false; mesh.renderOrder = -10;
  const lights = createAround(); return { mesh, /** What everything in it is lit by, from all sides. */ around(renderer) { far.uniforms.ball.value = 0; const made = lights.of(renderer, mesh); far.uniforms.ball.value = 1; return made; }, dispose() { lights.dispose(); mesh.geometry.dispose(); far.dispose(); } };
};
