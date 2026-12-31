/*! Open Historia — the ring of docks in the sky over an island of the Liss: how a sky lays it over itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The picture of it is drawn once as he comes there (onSky.js): the very same ring as in the flight, from the very place where the island lies, in up to 16 pieces side by side. This only finds, for a way he looks, the point
// of that picture. Until it is there, the sky is what it was; then it comes up softly.
import { Vector3, Vector4 } from "three";

export const MOST = 16, COLUMNS = 4;
/** What each hour makes of it. By day a pale band, at dusk gold where its suns still reach it, by night a thread of small lights. */
export const AIRS = Object.freeze({
  day: { fill: [0.55, 0.55, 0.55], sunny: 1, tint: [1, 1, 1], pale: [0.80, 0.92, 1.05], air: [0.80, 0.34, 1.0, 3.4] },
  dusk: { fill: [0.03, 0.03, 0.05], sunny: 1, tint: [1.75, 0.76, 0.20], pale: [0.13, 0.17, 0.40], air: [0.76, 0.66, 1.3, 3.4] },
  night: { fill: [0.01, 0.015, 0.025], sunny: 0.26, tint: [1, 1, 1], pale: [0.03, 0.06, 0.12], air: [0.95, 0.92, 0.2, 5] },
});
/** `dkAir`: how much of it is seen straight overhead, how much of its own shades is left, how much softer it is than it could be, and how fast it clears up over the horizon. `dkPale`: what the air makes of it. */
export const docksIn = () => ({ dkOn: { value: null }, dkMuch: { value: 0 }, dkFull: { value: 1 }, dkTint: { value: new Vector3(1, 1, 1) }, dkPale: { value: new Vector3(0.40, 0.55, 0.78) }, dkAir: { value: new Vector4(0.6, 0.3, 1.2, 2.4) }, dkPole: { value: new Vector3(0, 1, 0) }, dkE1: { value: new Vector3(1, 0, 0) }, dkE2: { value: new Vector3(0, 0, 1) }, dkFrom: { value: new Vector4(0, 1, 0, 0.001) }, dkWay: { value: Array.from({ length: MOST }, () => new Vector4()) }, dkHigh: { value: new Array(MOST).fill(1) } });
const DOCKS = `uniform sampler2D dkOn;uniform float dkMuch,dkFull,dkHigh[${MOST}];uniform vec3 dkTint,dkPale,dkPole,dkE1,dkE2;uniform vec4 dkAir,dkFrom,dkWay[${MOST}];
float dkHide=0.;
vec3 docks(vec3 c,vec3 w){
  float px=length(fwidth(w));if(dkMuch<=0.||w.y<=0.)return c;float k=mod(atan(dot(w,dkE2),dot(w,dkE1))-dkFrom.x,6.2831853)/dkFrom.y;if(k>=dkFrom.z)return c;int i=int(k);vec4 f=dkWay[i];float z=dot(w,f.xyz);if(z<=0.)return c;
  vec3 r=normalize(cross(f.xyz,dkPole)),u=cross(r,f.xyz);vec2 p=vec2(dot(w,r),dot(w,u))/(z*vec2(f.w,dkHigh[i]));if(max(abs(p.x),abs(p.y))>.99)return c;
  vec4 t=textureLod(dkOn,(vec2(float(i%${COLUMNS}),float(i/${COLUMNS}))+p*.5+.5)*vec2(1.,dkFull)/${COLUMNS}.,clamp(log2(max(px*.7/dkFrom.w,1.))+dkAir.z,0.,4.));if(t.a<.004)return c;
  // (At dusk the side towards the sun is gold, the other already blue. Back from what a screen shows to light. It hangs thousands of kilometres away: the air before it takes most of its shades, the more of it the lower it stands, and lends it the sky's own blue.)
  vec3 d=pow(clamp(t.rgb/t.a,0.,1.),vec3(2.2));float l=dot(d,vec3(.25,.6,.15)),clear=1.-exp(-w.y*dkAir.w);float to=dot(normalize(w.xz+1e-5),normalize(toSun.xz+1e-5))*.5+.5,warm_=mix(smoothstep(.06,.52,to),1.,step(.999,dkTint.g));d=mix(dkPale*(.55+.6*l),mix(d*vec3(.42,.46,.72),d,warm_)*mix(vec3(1.),dkTint,warm_),dkAir.y*mix(.4,1.,clear));d*=1.+3.4*lamps*pow(max(d.r,max(d.g,d.b)),3.);
  float a=t.a*dkMuch*clear*dkAir.x;dkHide=a;return mix(c,d,a);
}`;
/** A sky's own `hangs`, and the ring over it. (`dkHide`: how much of the suns is behind it there, look.js skyLook.) */
export const withDocks = (hangs) => `${(hangs || "vec3 hangs(vec3 c,vec3 w){return c;}").replace("vec3 hangs(", "vec3 hangs_(")}\n${DOCKS}\nvec3 hangs(vec3 c,vec3 w){return docks(hangs_(c,w),w);}`;
