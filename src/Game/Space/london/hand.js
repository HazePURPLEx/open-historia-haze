/*! Open Historia — London: his own hand, seen from near © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The folds over the joints, knuckles, sinews and veins of a hand held before one's eyes. Where they go is read from the hand itself (which skin belongs to which bone), in the measures it was made in (`rest`).
import { Vector3 } from "three";

const measured = (person, side) => {
  const { geometry, skeleton } = person.hands.mesh, { rest, normal, scalpy, skinIndex: I, skinWeight: W } = geometry.attributes, names = skeleton.bones.map((bone) => Object.keys(person.bones).find((name) => person.bones[name] === bone)), sum = () => ({ at: new Vector3(), much: 0 }), p = new Vector3(), n = new Vector3(), joints = Array.from({ length: 15 }, sum), wrist = sum(), out = new Vector3(), last = Array.from({ length: 5 }, () => []);
  const add = (one, much) => { one.at.addScaledVector(p, much); one.much += much; };
  for (let i = 0; i < rest.count; i += 1) {
    const had = {}; for (let k = 0; k < 4; k += 1) { const w = W.getComponent(i, k), name = names[I.getComponent(i, k)]; if (w > .01 && name) had[name] = (had[name] || 0) + w; } if (!Object.keys(had).some((name) => name.endsWith(`.${side}`))) continue; p.fromBufferAttribute(rest, i); n.fromBufferAttribute(normal, i); out.addScaledVector(n, scalpy.getX(i) > .5 ? -1 : 1);
    for (let f = 0; f < 5; f += 1) for (let j = 0; j < 3; j += 1) { const own = had[`finger${f + 1}-${j + 1}.${side}`] || 0, before = j ? had[`finger${f + 1}-${j}.${side}`] || 0 : Math.max(0, 1 - own - (had[`finger${f + 1}-2.${side}`] || 0)); if (own * before > .08) add(joints[f * 3 + j], own * before); if (j === 2 && own > .9) last[f].push(p.clone()); }
    const w = had[`wrist.${side}`] || 0, arm = Object.entries(had).reduce((a, [name, v]) => a + (name.startsWith("lowerarm") ? v : 0), 0); if (w * arm > .08) add(wrist, w * arm);
  }
  const J = joints.map(({ at, much }) => at.divideScalar(much || 1)), T = last.map((all, f) => all.reduce((a, b) => (b.distanceTo(J[f * 3 + 1]) > a.distanceTo(J[f * 3 + 1]) ? b : a), J[f * 3 + 2])); return { J, T, W: wrist.at.divideScalar(wrist.much || 1), D: out.normalize() };
};
const CODE = `uniform vec3 hJ[15],hT[5],hW,hD;
float h3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.));vec4 l=fract(sin(a)*43758.5453),r=fract(sin(a+1.)*43758.5453);vec4 m=mix(l,r,f.x);vec2 q=mix(m.xz,m.yw,f.y);return mix(q.x,q.y,f.z);}
float handly(vec3 p,vec3 nn,out float red,out float blue){float h=0.,back=smoothstep(-.05,.45,dot(nn,hD));red=0.;blue=0.;float z=h3(p*260.);
for(int f=0;f<5;f++){vec3 a=hJ[f*3],b=hJ[f*3+1],c=hJ[f*3+2],t=hT[f];for(int k=0;k<2;k++){vec3 J=k==0?b:c,ax=normalize(k==0?c-a:t-b);float d=dot(p-J,ax),r=length(p-J-ax*d);if(r<.018&&abs(d)<.013){float w=exp(-d*d/(k==0?2.4e-5:1.1e-5)),w2=exp(-d*d/(k==0?7e-5:3e-5));h+=back*(w2*.00055-w*.00019*pow(.5+.5*cos((d+(z-.5)*.0011)*(k==0?3300.:4100.)),2.2));red+=back*w2*(k==0?.75:.45);h-=(1.-back)*exp(-d*d/1.2e-6)*.0005;}}
float d=distance(p,a);if(d<.03&&f>0){float w=exp(-d*d/8e-5);h+=back*w*.0016;red+=back*w*.55;h-=back*w*.00016*abs(sin(dot(p,normalize(b-a))*2300.+z*4.));}
if(f>0){vec3 ab=a-hW;float s=clamp(dot(p-hW,ab)/dot(ab,ab),0.,1.);vec3 q=p-hW-ab*s;q-=hD*dot(q,hD);float e=length(q);h+=back*smoothstep(.25,.6,s)*smoothstep(1.,.9,s)*.0009*exp(-e*e/4.5e-6);}
if(f>0&&f<4){vec3 m=mix(a,hJ[f*3+3],.5),o=mix(hW,m,.12)+(m-hJ[6])*.10,ab=m-o;float s=dot(p-o,ab)/dot(ab,ab);if(s>0.&&s<1.02){vec3 q=p-o-ab*s,sd=normalize(cross(hD,ab));float e=dot(q,sd)+.0032*sin(s*8.+float(f)*2.4)*s*(1.05-s)*3.+(z-.5)*.0012;float w=exp(-e*e/2.4e-6)*smoothstep(0.,.2,s)*smoothstep(1.02,.8,s);h+=back*w*.00055;blue+=back*w;}}}
float cell=abs(h3(p*1150.)-.5)+abs(h3(p*1150.+31.)-.5);h+=.00010*cell*mix(.6,1.,back)+.00016*h3(p*430.);return h;}`;
/** What folk.js puts into a skin's own shader: { head, body, uniforms }. */
export const handOf = (person, side = "L") => {
  const { J, T, W, D } = measured(person, side); return {
    uniforms: { hJ: { value: J }, hT: { value: T }, hW: { value: W }, hD: { value: D } }, head: CODE,
    body: `if(distance(vRest3,hJ[6])<.16){float red_,blue_,h_=handly(vRest3,normalize(vFaces),red_,blue_);vec3 px_=dFdx(-vViewPosition),py_=dFdy(-vViewPosition),a_=cross(py_,normal),b_=cross(normal,px_);float det_=dot(px_,a_);vec3 g_=sign(det_)*(dFdx(h_)*a_+dFdy(h_)*b_);normal=normalize(abs(det_)*normal-g_*1.25);float l_=dot(diffuseColor.rgb,vec3(.3,.6,.1)),m_=h3(vRest3*95.)-.5+.6*(h3(vRest3*230.)-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l_)*vec3(1.06,.99,.96),.30);diffuseColor.rgb*=1.+.16*m_;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.06,.76,.72),min(1.,red_)*.5);diffuseColor.rgb*=mix(vec3(1.),vec3(.80,.92,.98),min(1.,blue_)*.62);}`,
  };
};
