/*! Open Historia — how the lamps of his space port light it by night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every lamp that stands there gives its light where it stands: worked out for each point of what is built, so that it costs nothing by day and no lamp is ever left out. The ships throw shadows in it.
import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from "three";
import { ADDED } from "../works/real/kit.js";
import { BEAMS, OVER_IT, PAD } from "./launchPlan.js";
import { BERTHS, FLOOD, FLOODS, HALL, MAST, MASTS, PIT } from "./plan.js";

const f = (n) => `(${n.toFixed(2)})`, V = BERTHS[0][1];
/** The most lamps on masts there can be: the field's own, and those round each ship. */
export const MANY = MASTS().length + BERTHS.length * FLOODS.length;
/** The same for his launch site: those round the pad shine up at the rocket. */
export const launchLamps = () => { const at = [], to = []; for (const [x, z] of OVER_IT) { at.push(x, MAST - 1.5, z, 760); to.push(0, 0, 0, 0); } for (const [u, v, y] of BEAMS) { at.push(PAD.x + u, y, PAD.z + v, 9000); to.push(PAD.x, PAD.high + 42, PAD.z, 1); } const many = at.length / 4; while (at.length < MANY * 4) { at.push(0, 0, 0, 0); to.push(0, 0, 0, 0); } return { many, at, to }; };
/** For so many ships: { many, at: [x, y, z, how strong], to: [x, y, z it shines at, 1; or 0: all round] }, four numbers for each. */
export const lampsOf = (ships) => {
  const at = [], to = []; for (const [x, z] of MASTS(ships)) { at.push(x, MAST - 1.5, z, 760); to.push(0, 0, 0, 0); }
  for (const [X] of BERTHS.slice(0, Math.max(1, ships))) for (const [u, v, lx, lz] of FLOODS) { at.push(X + u + lx, FLOOD + 1.5, V + v + lz, 2300); to.push(X + u * 0.45, PIT.ship, V, 1); }
  const many = at.length / 4; while (at.length < MANY * 4) { at.push(0, 0, 0, 0); to.push(0, 0, 0, 0); } return { many, at, to };
};
// The rows of lamps before the hall, and the light that falls out of its glass front.
const HALL_LIT = ` vec2 h=p.xz-vec2(${f(HALL.x)},${f(HALL.z)});if(h.y>20.&&h.y<190.&&abs(h.x)<230.){for(int r=0;r<2;r++)for(int m=0;m<2;m++){float x=clamp((floor((h.x+135.)/90.)+float(m))*90.-135.,-135.,135.);vec3 d=vec3(x,9.9,r==0?119.:139.)-vec3(h.x,p.y,h.y);float far=dot(d,d);sum+=70.*max(0.,dot(n,d/sqrt(far)))/(far+8.)*(1.+1.4*smoothstep(20.,300.,far))*smoothstep(3600.,900.,far)*vec3(1.,.90,.74);}
  for(int m=0;m<2;m++){float x=clamp((floor((h.x+111.)/24.)+float(m))*24.-111.,-111.,129.);vec3 d=vec3(x,7.3,86.)-vec3(h.x,p.y,h.y);float far=dot(d,d);sum+=26.*max(0.,dot(n,d/sqrt(far)))/(far+6.)*smoothstep(900.,200.,far)*vec3(1.,.76,.48);}
  float u=h.x/135.,front=27.+24.*max(0.,1.-u*u),away=h.y-front;if(away>0.)sum+=vec3(1.,.74,.46)*.55*exp(-away*.045)*smoothstep(1.12,.9,abs(u))*exp(-max(0.,p.y)*.05)*(.35+.65*max(0.,-n.z));}`;
/** `lampsOn(p, n)`: the light of all of them at `p`, on what faces `n`, both in the port's own directions. Needs `lying` (stuff.js). `hall`: his port's hall stands there. */
export const litBy = (hall) => `uniform vec4 lampAt[${MANY}],lampTo[${MANY}];uniform int lampMany;
float behindShip(vec3 a,vec3 b){vec3 d=b-a;for(int n=0;n<3;n++){if(n>=lying)break;vec3 half_=vec3(94.,13.5,14.5),o=a-vec3(vec3(${BERTHS.map(([x]) => f(x - 1)).join()})[n],${f(PIT.ship)},${f(V)}),i=1./(d+vec3(1e-4)),t0=(-half_-o)*i,t1=(half_-o)*i,lo=min(t0,t1),hi=max(t0,t1);float in_=max(max(lo.x,lo.y),lo.z),out_=min(min(hi.x,hi.y),hi.z);if(out_>max(in_,.02)&&in_<.98&&max(in_,0.)<.98&&in_>.02)return 0.;}return 1.;}
vec3 lampsOn(vec3 p,vec3 n){vec3 sum=vec3(0.);for(int k=0;k<${MANY};k++){if(k>=lampMany)break;vec4 a=lampAt[k],to=lampTo[k];vec3 d=a.xyz-p;float far=dot(d,d);if(far>62500.)continue;float l=sqrt(far);d/=l;float on=dot(n,d);if(on<=0.)continue;float e=a.w*on/(far+30.)*(1.-smoothstep(150.,250.,l));if(to.w>.5)e*=pow(max(0.,dot(-d,normalize(to.xyz-a.xyz))),5.);else e*=.75+.25*d.y;if(e<.002)continue;e*=behindShip(p,a.xyz);sum+=e*(to.w>.5?vec3(.92,.97,1.):vec3(1.,.90,.74));}${hall ? HALL_LIT : ""}
 return sum;}`;

/** The glow round each lamp on a mast, as the air and the eye spread it: wide as it is in truth, and never smaller than a point of the picture. */
export const createGlows = (all, { many, at, to }) => {
  const spots = []; for (let n = 0; n < many; n += 1) spots.push([at[n * 4], at[n * 4 + 1] + 0.5, at[n * 4 + 2], to[n * 4 + 3] ? 1.25 : 1]); const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(Float32Array.from(spots.flatMap(([x, y, z]) => [x, y, z])), 3)); shape.setAttribute("strong", new BufferAttribute(Float32Array.from(spots.map((one) => one[3])), 1));
  const dots = { value: 1000 }, material = new ShaderMaterial({ ...ADDED, uniforms: { lamps: all.lamps, dots }, vertexShader: "attribute float strong;uniform float lamps,dots;varying float much;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float l=length(p.xyz);p.xyz*=1.-2.5/max(l,5.);much=strong*lamps*smoothstep(4.,30.,l);float s=24.*dots/l;gl_PointSize=clamp(s,3.,dots*.5);much*=min(1.,s/3.);gl_Position=projectionMatrix*p;}", fragmentShader: "varying float much;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float out_=1.-d;gl_FragColor=vec4(vec3(1.,.88,.70)*much*(1.6*exp(-d*d*70.)+.55*exp(-d*7.)*out_+.10*out_*out_),0.);}" });
  const points = new Points(shape, material); points.frustumCulled = false; points.renderOrder = 8; points.onBeforeRender = (renderer, _, camera) => { dots.value = (renderer.getRenderTarget()?.height || renderer.domElement.height) * camera.projectionMatrix.elements[5] * 0.5; };
  return { points, dispose() { shape.dispose(); material.dispose(); } };
};
