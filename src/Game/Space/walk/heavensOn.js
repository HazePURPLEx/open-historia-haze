/*! Open Historia — the heavens over a world, drawn behind its clouds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// heavens.js says what is there. This is air.js createSky's `beyond`: one sum for each dot of the sky, so there is nothing to sort and nothing that jumps as
// he turns. The bodies wear the skins their globes have on the map (globes.js), lit from where the first sun stands, so their phase is the right one.
import { BackSide, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix3, Mesh, RepeatWrapping, RGBAFormat, ShaderMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, Vector4 } from "three";
import { airOf as rimOf, isGiant, sparksOf } from "../globes.js";
import { pointsOf } from "../world/worldMaps.js";
import { worldSkin } from "../world/worldSkin.js";
import { earthMaps } from "../zoom/earthMaps.js";
import { eveningOf } from "./evening.js";
import { SHOWN } from "./finish.js";
import { createOddSky, ODD_DRAWN, ODD_HEAD } from "./oddSky.js";
import { skySkin } from "./skySkins.js";

export const MOST = 3; // (Bodies in one sky.)
const BODY = (n) => `{vec4 b=skBody[${n}];if(b.w>0.){float D=1./b.w,m=dot(w,b.xyz),ang=acos(clamp(m,-1.,1.)),R=asin(b.w),in_=clamp((R-ang)/pix+.5,0.,1.);vec3 p=skPole[${n}].xyz,lit=vec3(0.);float t=1e9,cover=0.;
if(ang<R+pix){float q=max(0.,1.-D*D*(1.-m*m));t=m*D-sqrt(q);vec3 N=normalize(w*t-b.xyz*D),ex=normalize(cross(p,vec3(.31,.2,.93))),ez=cross(p,ex);float la=asin(clamp(dot(N,p),-1.,1.)),lo=atan(dot(N,ez),dot(N,ex));vec2 uv=vec2(lo/6.2831853+skPole[${n}].w,.5-la/3.14159265);
float lod=log2(max(1.,pix*D*81./max(.25,dot(N,-w))));vec3 skin=textureLod(skSkin${n},uv,lod).rgb;float gas_=skHoop[${n}].w;if(gas_>.5){vec4 s=tri(vec3(N.x*.5,dot(N,p)*5.,N.z*.5)+3.),s2=tri(vec3(N.x*1.3,dot(N,p)*17.,N.z*1.3));skin*=.90+.13*s.r+.11*(s2.g-.5)*2.;}
float up=dot(N,toSun),day=smoothstep(-.06,.22,up)*(.22+.78*max(up,0.));float face=max(0.,dot(N,-w));lit=skin*(day*1.75+skFaint[${n}])*(.6+.4*sqrt(face));lit+=skRim[${n}]*pow(1.-face,3.)*smoothstep(-.2,.5,up)*1.1;if(skBolt[${n}].w>0.)lit+=bolted(vec3(dot(N,ez),dot(N,p),dot(N,ex)),skBolt[${n}],pix*D)*(.35+.4*face);
if(skHoop[${n}].z>0.){float k=dot(toSun,p),h=-dot(N,p)/k;if(h>0.){float r=length(N+toSun*h);lit*=1.-.85*hoop(r,skHoop[${n}].xyz,${n}.);}}cover=in_;}
vec3 seen_=lit;float all_=cover;
if(skHoop[${n}].z>0.){float k=dot(w,p),h=dot(b.xyz,p)*D/k;if(h>0.){vec3 q=w*h-b.xyz*D;float r=length(q),a=hoop(r,skHoop[${n}].xyz,${n}.);if(a>0.&&(h<t||cover<.5)){float s=dot(q,toSun),shade=s<0.&&length(q-toSun*s)<1.?.04:1.;vec3 rc=skHoopC[${n}]*(.75+.5*a)*shade*(.35+1.25*abs(dot(toSun,p))+.4*pow(max(0.,dot(w,toSun)),4.));seen_=mix(seen_*all_,rc,a);all_=max(all_,a);if(all_>0.)seen_/=max(all_,1e-3)<1.&&cover<.5?all_/a:1.;}}}
c=mix(c,c*(1.-skSpace)+seen_*skThrough,all_);}}`;
// One that is drawn already, from where he stands (`faced`: land/skies.js, by the picture round his ship): the very same picture, laid where it hangs. That one is ready for the screen, and this sky is not (finish.js SHOWN): so it is taken back by just as much.
const FACED = `if(skFaceX.w>0.){vec3 F=cross(skFaceY,skFaceX.xyz);float m=dot(w,F);if(m>0.){vec2 uv=.5+.5*vec2(dot(w,skFaceX.xyz),dot(w,skFaceY))*skFaceX.w/m;if(max(abs(uv.x-.5),abs(uv.y-.5))<.5){vec4 f=textureLod(skFace,uv,0.);if(f.a>.004)c=c*(1.-f.a*skSpace)+unshown(f.rgb)/skShown*skThrough;}}}`, FACED_HEAD = `uniform sampler2D skFace;uniform vec4 skFaceX;uniform vec3 skFaceY,skShown;
vec3 unshown(vec3 p){vec3 l=mix(p/12.92,pow((p+.055)/1.055,vec3(2.4)),step(.04045,p));l=clamp(inverse(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602))*l,0.,.78);vec3 a=.983729*l-1.,b=.4329510*l-.0245786,d=.238081*l+.000090537;return max(inverse(mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777))*((-b-sqrt(b*b-4.*a*d))/(2.*a)),0.);}`;
const BEYOND = `uniform float skSpace,skThrough,skVeil,skLow;uniform vec4 skBand,skMiddle,skGas,skBody[${MOST}],skPole[${MOST}],skHoop[${MOST}],skSuns[2];uniform vec3 skMilk,skGasA,skGasB,skSunC[2],skHoopC[${MOST}],skRim[${MOST}];uniform vec4 skBolt[${MOST}];uniform float skFaint[${MOST}];uniform sampler2D ${Array.from({ length: MOST }, (_, n) => `skSkin${n}`).join(",")};uniform float skGasMuch;
vec4 tri(vec3 p){vec3 k=vec3(.31,.29,.33);return texture2D(grain,p.xy*k.x+p.z*.11)*.36+texture2D(grain,p.zx*k.y+.37+p.y*.13)*.34+texture2D(grain,p.yz*k.z+.71+p.x*.09)*.30;}
// (The lightning in the clouds of a storm giant: as world/windsGl.js has it, out of the grain this sky has. b: its colour, and how fine its net is.)
float bolting(vec3 p,float thin,float foot){vec3 n=tri(p*.9+4.).rgb-.5;float a=abs(tri(p+n*.30).r*.7+tri(p*2.3+n*.5).g*.3-.5),w=max(thin,foot);return thin/w*exp(-a*a/(w*w))+.13*exp(-a/(thin*9.));}
vec3 bolted(vec3 q,vec4 b,float foot){vec3 p=q*b.w;float t=seconds*.004,wake=smoothstep(.42,.60,tri(p*.35+vec3(t,2.,-t)).r),some=smoothstep(.42,.60,tri(p*.45+vec3(5.,-t,t)).g);float net=bolting(p*.55,.010,foot*b.w*.3)*(.16+1.2*wake)+bolting(p*.95+3.,.009,foot*b.w*.5)*(.10+.9*some);return b.rgb*b.rgb*net+(b.rgb*.5+.5)*min(net*net,2.2)*.55;}
float thrown(float x){return fract(sin(x*91.7)*4375.5);}float wave(float x){float i=floor(x),f=fract(x);return mix(thrown(i),thrown(i+1.),f*f*(3.-2.*f));}
float hoop(float r,vec3 h,float seed){if(r<h.x||r>h.y)return 0.;float a=.25+.75*wave(r*34.+seed*7.)*wave(r*9.+3.+seed)+.18*wave(r*110.+seed);a*=smoothstep(h.x,h.x+.16,r)*(1.-smoothstep(h.y-.1,h.y-.02,r));float gap=mix(h.x,h.y,.62+.1*thrown(seed+7.));a*=1.-.92*smoothstep(.032,.012,abs(r-gap));return clamp(a*h.z,0.,.92);}
vec3 dice3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// Stars, one at most in each square of a cube round him; none is ever smaller than a dot of the screen, only fainter.
vec3 starry(vec3 w,float many,float part,float bright,float pix){vec3 a=abs(w);float f;vec2 u;if(a.x>a.y&&a.x>a.z){f=w.x>0.?0.:1.;u=w.yz/a.x;}else if(a.y>a.z){f=w.y>0.?2.:3.;u=w.xz/a.y;}else{f=w.z>0.?4.:5.;u=w.xy/a.z;}
vec2 g=(u*.5+.5)*many,i=floor(g);vec3 d=dice3(vec3(i,f*17.+many));if(d.x>part)return vec3(0.);vec3 e=dice3(vec3(i.yx+3.,f*31.+many));vec2 q=((i+.12+.76*e.xy)/many)*2.-1.;vec3 s;float o=mod(f,2.)<.5?1.:-1.;if(f<1.5)s=vec3(o,q);else if(f<3.5)s=vec3(q.x,o,q.y);else s=vec3(q,o);
float l=length(normalize(s)-w),big=max(pix*.80,.00042),power=bright*(.10+pow(d.y,9.)*2.6)*min(1.,.00000060/(pix*pix)+.35);vec3 tint=e.z<.12?vec3(1.,.70,.48):e.z<.35?vec3(1.,.90,.76):e.z<.75?vec3(1.):vec3(.76,.86,1.);return tint*power*(exp(-l*l/(big*big))+.05*pow(d.y,12.)*exp(-l/(big*3.2)));}
// (skTurn: from the place he stands at to the one the sky was worked out for: a world is round, and over the next hill it all stands a little lower.)
${"${ODD_HEAD}${FACED_HEAD}"}uniform mat3 skTurn;vec3 beyond(vec3 c,vec3 w){vec3 was=w;w=skTurn*w;vec3 toSun=skTurn*toSun;float pix=max(length(dFdx(w)),length(dFdy(w)));
if(skSpace>0.){vec3 s=vec3(0.);float lat=dot(w,skBand.xyz),mid=dot(w,skMiddle.xyz);vec4 g1=tri(w*2.1+5.),g2=tri(w*6.3+1.),g3=tri(w*17.);float cloud=g1.r*.5+g2.r*.32+g3.r*.18,wob=(g1.g-.5)*.16;
float heart=exp(-pow(max(0.,1.-mid),.8)*5.5)*skMiddle.w,broad=exp(-pow(abs(lat+wob*.4)/(.13+.13*heart),1.4)),core=exp(-abs(lat+wob*.3)/(.055+.10*heart));
float lane=smoothstep(.44,.60,g1.b*.0+g2.g*.45+g1.r*.35+g3.g*.20)*exp(-abs(lat+wob)/.075)*(.55+.45*smoothstep(-.6,.8,mid));vec3 milk=mix(vec3(.62,.68,.80),vec3(1.,.80,.56),clamp(.25+.35*mid+heart*.7,0.,1.));
s+=milk*skMilk*skVeil*skBand.w*(broad*.060+core*(.13+.34*heart)*smoothstep(.22,.75,cloud))*(1.-.90*lane)*(.55+.9*cloud);
float gd=acos(clamp(dot(w,skGas.xyz),-1.,1.))/skGas.w;if(gd<1.6){vec4 a=tri(w*3.1+skGasA*4.),b=tri(w*8.7+a.xyz*.5+2.),d=tri(w*23.+b.xyz*.3);float m=a.r*.5+b.r*.32+d.r*.18,fil=1.-abs(2.*(a.g*.5+b.g*.33+d.g*.17)-1.),edge=smoothstep(1.5,.15,gd+(a.r-.5)*1.5);float body_=edge*smoothstep(.42,.72,m);s+=(skGasA*body_*(.25+pow(fil,7.)*1.3)+skGasB*edge*smoothstep(.40,.8,b.g*.6+a.b*.4)*.30)*skGasMuch*.42;s*=1.-.55*edge*smoothstep(.55,.72,b.b)*smoothstep(.5,.3,m);}
float dense=.55+1.7*core*skBand.w;// (Not in what water and glass show: there each of them would be a white spot.)
s+=ball*(starry(w,20.,.34,1.5,pix)+starry(w,62.,.30*min(1.6,dense),.50,pix)+starry(w,150.,.26*min(2.6,dense),.20,pix));c=mix(c,c+s*mix(1.,smoothstep(.10,.62,w.y),skLow),skSpace);}
${"${BODIES}"}
for(int n=0;n<2;n++){vec4 b=skSuns[n];if(b.w<=0.)continue;float ang=acos(clamp(dot(w,b.xyz),-1.,1.)),r=b.w,x=ang/r;float disc=clamp((r-ang)/pix+.5,0.,1.)*(.55+.45*sqrt(max(0.,1.-x*x)));${"${ODD_GLOW}"}float glow=exp(-ang/(r*.55+.010))*1.6+exp(-ang/.05)*.22+.0016/(ang*ang+.004)*mix(1.,.35,skSpace);float lies=0.;${"${ODD_FAINT}"}
// (A small one only blinds. One that is wide in the sky is seen: white hot in its middle, in its own colour at the rim, and it boils. As bright as a small one it would be a white hole.)
vec3 own=skSunC[n],face=own*30.;if(disc>0.&&r>.008){vec3 q=(w-b.xyz)/r;float z=sqrt(max(0.,1.-x*x)),net=tri(q*1.3+3.).r*.6+tri(q*3.1+1.).g*.4,heat=clamp(.18+.72*z+(net-.5)*.55,0.,1.);face=mix(face,mix(own*own*own*own*1.2,own*own*3.6,heat*heat)*mix(2.4,1.,skSpace),smoothstep(.008,.022,r));}c+=ball*(face*disc+own*glow*(1.-disc)*(1.-lies));}
${"${ODD}"}return c;}`;

const skinTexture = ({ w, h, data }, tint = [1, 1, 1]) => { const four = new Uint8Array(w * h * 4); for (let n = 0; n < w * h; n += 1) { for (let k = 0; k < 3; k += 1) four[n * 4 + k] = Math.min(255, data[n * 3 + k] * tint[k]); four[n * 4 + 3] = 255; } const t = new DataTexture(four, w, h, RGBAFormat); t.colorSpace = SRGBColorSpace; return t; };
const smooth = (t) => { t.wrapS = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.flipY = false; t.needsUpdate = true; return t; };
/** The Earth as the map has it, with its seas and clouds: the skin it wears over the Moon. */
const EARTH = Object.freeze({ air: 0.72, warmth: 0.94, water: 1, life: 0 }), BASE = import.meta.env?.BASE_URL || "/";
export const earthNow = async () => worldSkin(await earthMaps(await pointsOf(`${BASE}mars/clouds.webp`)), "earth", EARTH, 1024, 512);
const three = () => new Vector3(), four = () => new Vector4(), many = (n, one) => Array.from({ length: n }, one), GAS = new Set(["jupiter", "saturn", "uranus", "neptune"]);
// A picture of its own comes a little later; until then it wears the skin it is most like.
const worn = (file, skin, textures) => { void new TextureLoader().loadAsync(`${BASE}${file}`).then((t) => { t.colorSpace = SRGBColorSpace; textures.push(smooth(t)); skin.value = t; }).catch((error) => console.warn("[sky]", error)); };
/** The numbers and pictures of heavensOf(), once for all who draw them. `pictures`: { earth: a skin }, in place of globes.js's own (earthNow gives the Earth's); `fine`: how many dots round a great body. */
export const paintHeavens = (heavens, { pictures = {}, fine = 1024 } = {}) => {
  const { suns, bodies, band, gas } = heavens, textures = [], odd = createOddSky(suns[0]), blank = smooth(new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)), flat = new Vector3(), up = new Vector3(0, 1, 0);
  const own = { skBand: { value: new Vector4(...band.pole, band.much) }, skMiddle: { value: new Vector4(...band.middle, band.heart) }, skGas: { value: new Vector4(...gas.dir, gas.wide) }, skGasA: { value: new Vector3(...gas.a) }, skGasB: { value: new Vector3(...gas.b) }, skGasMuch: { value: gas.much }, /** Whether its stars fade towards the rim of the world (evening.js). */ skLow: { value: heavens.air?.evening === undefined ? 0 : 1 }, skMilk: { value: new Vector3(...(band.tint || [1, 1, 1])) }, skBody: { value: many(MOST, four) }, skPole: { value: many(MOST, four) }, skHoop: { value: many(MOST, four) }, skHoopC: { value: many(MOST, three) }, skRim: { value: many(MOST, three) }, skBolt: { value: many(MOST, () => new Vector4(0, 0, 0, 0)) }, /** What is left of its night side: over a world with a twin that one is so near that the light of this one falls on it. */ skFaint: { value: many(MOST, (_, n) => bodies[n]?.faint || 0.0025) }, skSuns: { value: many(2, four) }, skSunC: { value: many(2, three) } };
  for (let n = 0; n < MOST; n += 1) {
    const one = bodies[n]; if (!one) { own[`skSkin${n}`] = { value: blank }; continue; } if (one.faced) { own[`skSkin${n}`] = { value: blank }; Object.assign(own, { skFace: { value: blank }, skFaceX: { value: four() }, skFaceY: { value: three() }, skShown: { value: new Vector3(1, 1, 1) } }); continue; } const t = smooth(skinTexture(pictures[one.skin] || skySkin(one, fine), one.tint)); textures.push(t); own[`skSkin${n}`] = { value: t }; if (one.picture) worn(one.picture, own[`skSkin${n}`], textures);
    own.skBody.value[n].set(...one.dir, Math.sin(one.wide)); own.skPole.value[n].set(...one.pole, one.spin); own.skHoop.value[n].set(...(one.rings ? one.rings.slice(1) : [0, 0, 0]), GAS.has(one.skin) || isGiant(one.skin) ? 1 : 0); if (one.rings) own.skHoopC.value[n].set(...one.rings[0]); const sparks = sparksOf(one.skin); if (sparks) own.skBolt.value[n].set(...sparks.bolt, sparks.fine * 1.15); const rim = one.rim || rimOf(one.skin); if (rim) own.skRim.value[n].set(...rim.map((c) => (c / 255) ** 2.2));
  }
  return {
    heavens, own, odd, /** GLSL of `beyond`, with the bodies there are but the first `without`; `star`: whether a star like no other is drawn too (else something else draws it, and here is only its glow). */ code: (without = 0, star = true) => BEYOND.replace("${ODD_HEAD}", odd && star ? ODD_HEAD : "").replace("${ODD}", odd && star ? ODD_DRAWN : "").replace("${ODD_FAINT}", odd ? `if(n==0)lies=${suns[0].look === "jewel" ? ".9" : ".6"};` : "").replace("${ODD_GLOW}", odd ? "if(n==0){disc=0.;ang=max(ang,r);}" : "").replace("${BODIES}", bodies.slice(0, MOST).map((_, n) => (n < without ? "" : bodies[n].faced ? FACED : BODY(n))).join("")).replace("${FACED_HEAD}", bodies[0]?.faced ? FACED_HEAD : ""),
    /** Where the first of its bodies hangs now, { dir, wide, pole, spin }: he has gone some way round the world, or it has. (land/skies.js.) */
    hang({ dir, wide, pole, spin }) { own.skBody.value[0].set(...dir, Math.sin(wide)); own.skPole.value[0].set(...pole, spin); },
    /** Where the suns stand, by where the first does: the other one rises and sets with it. Gives where that is, or null. */
    place(first) { let other = null; suns.forEach((one, n) => { flat.copy(first); if (n) { flat.applyAxisAngle(up, one.off[0]); flat.y += one.off[1]; other = flat.normalize().clone(); } own.skSuns.value[n].set(flat.x, flat.y, flat.z, one.wide); own.skSunC.value[n].set(...one.tint).multiplyScalar(n ? 0.4 + 0.6 * one.power : 1); }); return other; },
    dispose() { odd?.dispose(); for (const one of [...textures, blank]) one.dispose(); },
  };
};
/** How plainly what hangs there is seen: a little through air by day, all of it where the sky is dark. */
export const throughOf = ({ skSpace, skShows }) => skShows.value + (1 - skShows.value) * skSpace.value;
/**
 * The sky of somebody who stands there. `all`: air.js airOf()'s, which gets the numbers and the colours of the air; `painted`: paintHeavens().
 * Gives { beyond, sun: false } for createSky, `place()` to call whenever all.toSun has moved, and `second`: how the other sun lights the ground, or null.
 */
export const createHeavens = (all, painted) => {
  const { suns, air, bare } = painted.heavens, given = all.airy.value.x; if (air?.ring) all.ring.value = air.ring; if (air?.evening !== undefined) Object.assign(all.evening.value, eveningOf({ sky: air }));
  if (air) { const low = new Color(air.low), high = new Color(air.high); all.dustLow.value.lerpColors(low.multiplyScalar(1.12), all.dustLow.value, air.ours); all.dustHigh.value.lerpColors(high.multiplyScalar(1.05), all.dustHigh.value, air.ours); all.airy.value.x *= air.ours; if (!air.ours) all.airy.value.y = 1; if (air.thick) { all.airy.value.z *= 3 - 2 * air.ours; all.airy.value.w *= air.ours; } if (air.haze) { all.airy.value.z *= air.haze; all.airy.value.w = air.cover; all.cloudLit.value.set(air.lit).multiplyScalar(1.5); all.cloudDim.value.set(air.dim).multiplyScalar(1.5); } } // (Haze without a gap in it, over the two of the Sun's.)
  if (bare) { all.airy.value.y = 1 - 0.985 * (1 - given); all.airy.value.z *= given; } // (By the air it has been given, whatever colour that has: or its sky stays black by day.)
  const space = air?.evening === undefined ? Math.min(1, Math.max(0, (1 - all.airy.value.y) / 0.985)) : 0.5 + 0.3 * air.evening; // (As much of it as the air leaves.)
  all.sunTint.value.setRGB(...suns[0].tint).multiply(new Color(1, 0.96, 0.92)); if (air?.halo) all.halo.value.set(air.halo); if (air?.glow) all.rimGlow.value.set(air.glow); if (air?.veils) all.veils.value = 1; if (air?.soot) all.soot = { value: new Color(air.soot) }; if (air?.thick && air.ours < 1 && !air.haze) { const haze = new Color(air.low), most = Math.max(haze.r, haze.g, haze.b); all.sunTint.value.multiply(haze.multiplyScalar(0.62 / most).lerp(new Color(1, 1, 1), 0.12 + 0.88 * air.ours)); } /* (What comes through such haze has its colour, and is dim.) */ Object.assign(all, painted.own, painted.odd?.own, { skSpace: { value: space }, skShows: { value: air?.through || 0.3 }, skThrough: { value: 1 }, /* (Through air the band of the galaxy is faint: as bright as in space it looks like a cloud with stars before it.) */ skVeil: { value: 0.22 + 0.78 * space }, skTurn: { value: new Matrix3() } }); all.skThrough.value = throughOf(all); const second = suns[1] ? { tint: suns[1].tint, power: suns[1].power, dir: new Vector3() } : null;
  return { space, beyond: painted.code(), sun: false, second, /** To call ahead of each picture. */ before: (renderer, camera) => painted.odd?.before(renderer, camera, all.toSun.value, all.seconds.value), place() { const other = painted.place(all.toSun.value); if (other) second.dir.copy(other); } };
};
/**
 * The same sky without any air, for somebody who isn't on the ground yet: a ball round the eye, for a picture that isn't finished by finish.js (its colours are brought into what a screen can show here).
 * `grain`: { value: stuff.js createGrain() }; `without`: how many of the first bodies something else draws. Turn `mesh` as the place he comes down at is turned (its x east, y up, z south).
 */
export const createShell = (painted, { grain, without = 0, open = 1 }) => {
  const uniforms = { ...painted.own, grain, toSun: { value: new Vector3(0, 1, 0) }, ball: { value: 1 }, open: { value: open }, skSpace: { value: 1 }, skThrough: { value: 1 }, skVeil: { value: 1 }, skTurn: { value: new Matrix3() }, seconds: { value: 0 } };
  const material = new ShaderMaterial({ side: BackSide, depthWrite: false, depthTest: false, uniforms, vertexShader: "varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix)*mat3(modelMatrix))*vec4(position,1.);gl_Position=p.xyww;}", fragmentShader: `precision highp float;varying vec3 d;uniform float ball,open,seconds;uniform sampler2D grain;uniform vec3 toSun;${painted.code(without, false)}${SHOWN}void main(){gl_FragColor=vec4(shown(beyond(vec3(0.),normalize(d))*open),1.);}` });
  const mesh = new Mesh(new SphereGeometry(1, 48, 32), material); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, uniforms, /** `toSun`: where the first sun stands, as the mesh is turned. */ place(toSun) { uniforms.toSun.value.copy(toSun); painted.place(toSun); }, dispose() { mesh.geometry.dispose(); material.dispose(); } };
};
