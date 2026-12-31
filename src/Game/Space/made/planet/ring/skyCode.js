/*! Open Historia — the ring of docks in the sky over an island of the Liss: how a sky lays it over itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The picture of it is drawn once as he comes there (onSky.js): the very same ring as in the flight, from the very place where the island lies, in up to 16 pieces side by side. This only finds, for a way he looks, the point
// of that picture. Until it is there, the sky is what it was; then it comes up softly.
import { Vector3, Vector4 } from "three";

export const MOST = 16, COLUMNS = 4;
export const docksIn = () => ({ dkOn: { value: null }, dkMuch: { value: 0 }, dkFull: { value: 1 }, dkTint: { value: new Vector3(1, 1, 1) }, dkPole: { value: new Vector3(0, 1, 0) }, dkE1: { value: new Vector3(1, 0, 0) }, dkE2: { value: new Vector3(0, 0, 1) }, dkFrom: { value: new Vector4(0, 1, 0, 0.001) }, dkWay: { value: Array.from({ length: MOST }, () => new Vector4()) }, dkHigh: { value: new Array(MOST).fill(1) } });
const DOCKS = `uniform sampler2D dkOn;uniform float dkMuch,dkFull,dkHigh[${MOST}];uniform vec3 dkTint,dkPole,dkE1,dkE2;uniform vec4 dkFrom,dkWay[${MOST}];
float dkHide=0.;
vec3 docks(vec3 c,vec3 w){
  float px=length(fwidth(w));if(dkMuch<=0.||w.y<=0.)return c;float k=mod(atan(dot(w,dkE2),dot(w,dkE1))-dkFrom.x,6.2831853)/dkFrom.y;if(k>=dkFrom.z)return c;int i=int(k);vec4 f=dkWay[i];float z=dot(w,f.xyz);if(z<=0.)return c;
  vec3 r=normalize(cross(f.xyz,dkPole)),u=cross(r,f.xyz);vec2 p=vec2(dot(w,r),dot(w,u))/(z*vec2(f.w,dkHigh[i]));if(max(abs(p.x),abs(p.y))>.99)return c;
  vec4 t=textureLod(dkOn,(vec2(float(i%${COLUMNS}),float(i/${COLUMNS}))+p*.5+.5)*vec2(1.,dkFull)/${COLUMNS}.,clamp(log2(max(px*.7/dkFrom.w,1.)),0.,3.));if(t.a<.004)return c;
  // (Back from what a screen shows to light. The air before it takes its own share: low down and by day much of it.)
  vec3 d=pow(clamp(t.rgb/t.a,0.,1.),vec3(2.2));d*=1.+2.2*pow(max(d.r,max(d.g,d.b)),5.);float a=t.a*dkMuch,clear=1.-exp(-w.y*mix(8.,10.,lamps)-.02);dkHide=a*clear;
  return c*(1.-a*mix(.80,.95,lamps)*clear)+d*a*clear*dkTint*mix(vec3(1.,.90,.80),vec3(1.),clear);
}`;
/** A sky's own `hangs`, and the ring over it. (`dkHide`: how much of the suns is behind it there, look.js skyLook.) */
export const withDocks = (hangs) => `${(hangs || "vec3 hangs(vec3 c,vec3 w){return c;}").replace("vec3 hangs(", "vec3 hangs_(")}\n${DOCKS}\nvec3 hangs(vec3 c,vec3 w){return docks(hangs_(c,w),w);}`;
