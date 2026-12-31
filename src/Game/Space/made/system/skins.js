/*! Open Historia — made worlds: the ice under the towns of the Liss and the clouds under their gatherers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The flight draws a world as it looks from far off; where one comes close to what hangs over it, that is a smear. So a thin skin lies over the ball there: on Calal IV plates of ice with cracks between them, lit from below round the cities;
// on Calal V a sea of clouds with hills and holes, which comes in only as he gets near. Lengths, sun and shadow are draw.js'.
import { CustomBlending, Data3DTexture, GLSL3, LinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, RepeatWrapping, RGBAFormat, SphereGeometry, Vector4 } from "three";
import { hash } from "../noise.js";
import { AIR, HEAD, OWN } from "./draw.js";

const SIDE = 32, dice = () => { const data = new Uint8Array(SIDE ** 3 * 4); for (let k = 0; k < data.length; k += 1) data[k] = hash(k % 8191, Math.floor(k / 8191), 71) * 255.99; const t = new Data3DTexture(data, SIDE, SIDE, SIDE); t.format = RGBAFormat; t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = t.wrapR = RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
const VERTEX = `${HEAD} in vec3 position;uniform mat4 whole;uniform float high;out vec3 vAt;void main(){vAt=normalize(position)*BALL*high;gl_Position=whole*vec4(vAt,1.);}`;
const NOISE = `uniform highp sampler3D dice;vec4 wave(vec3 p){vec3 i=floor(p),f=p-i;return textureLod(dice,(i+f*f*(3.-2.*f)+.5)/32.,0.);}
float heap(vec3 p,int many){float s=0.,b=.5;for(int i=0;i<many;i++){s+=wave(p).x*b;b*=.5;p=p*2.03+7.3;}return s;}`;
const ICE = `${HEAD}precision highp sampler2DShadow;in vec3 vAt;out vec4 done;uniform vec3 eye,sun;uniform float point,shaded,km;uniform highp sampler2DShadow shade;uniform mat4 into;uniform vec4 cities[CITIES];
${AIR}
${OWN}
${NOISE}
/* The plates of ice: how far to the nearest crack, which way it lies, and the plate's own lot. */
vec4 plates(vec3 p,out float lot){vec3 i=floor(p),f=p-i,a=vec3(0.),b=vec3(0.);float d1=9.,d2=9.;lot=0.;for(int k=0;k<27;k++){vec3 g=vec3(k%3,(k/3)%3,k/9)-1.;vec4 r=texelFetch(dice,ivec3(i+g+64.)&31,0);vec3 q=g+.12+.76*r.xyz-f;float d=dot(q,q);if(d<d1){d2=d1;b=a;d1=d;a=q;lot=r.w;}else if(d<d2){d2=d;b=q;}}vec3 to=normalize(b-a);return vec4(to,dot(.5*(a+b),to));}
void main(){
  float past_=seenPast(vAt);if(past_<.01)discard;vec3 n=normalize(vAt),to=normalize(eye-vAt);float near=0.,glow=0.,far=distance(eye,vAt)/BALL,nv=max(dot(n,to),.02),foot=far*point/sqrt(nv);
  for(int k=0;k<CITIES;k++){float d=distance(n,cities[k].xyz),r=cities[k].w;near=max(near,1.-d/(.24+r));glow+=exp(-pow(d/(r*.62+.01),2.))+.20*exp(-pow(d/(r*1.25+.02),2.));}
  vec3 bend=wave(n*9.).xyz-.5,torn=wave(n*31.).xyz-.5,frayed=wave(n*97.).xyz-.5;float cover=1.;
  /* No two plates alike: great ones, bent and torn at their edges, whose cracks run wide, grow thin and end; and only in some places a finer net between them. */
  float lot,lot2;vec4 a=plates(n*6.+bend*1.25+torn*.17+frayed*.11+(wave(n*230.).xyz-.5)*.045,lot),b=plates(n*23.+bend*3.1+torn*.8+frayed*.35,lot2);float px=foot*7.,py=foot*27.,runs=smoothstep(.30,.62,wave(n*4.3+1.).x),wide=(.0012+.021*pow(wave(n*6.+9.).y,3.)+.004*(wave(n*70.).y-.4))*runs,thin=.012*smoothstep(.50,.90,wave(n*5.1+2.).z)*smoothstep(.25,.7,wave(n*19.+6.).y);
  float lead=smoothstep(wide+max(px,.008),max(0.,wide-px*.5),a.w)*min(1.,max(wide,.0)*2./max(px,1e-4))*smoothstep(.0,.0022,wide),crack=smoothstep(thin+max(py,.010),max(0.,thin-py*.5),b.w)*step(.001,thin)*min(1.,thin*2./max(py,1e-4));
  /* Relief: ridges pressed up beside the cracks, drifts of snow in between. */
  float ridge=exp(-pow((a.w-wide-.035)/.030,2.))*(.3+1.0*wave(n*90.).x),fine=smoothstep(.012,.002,foot),finer=smoothstep(.0035,.0006,foot);vec3 e1=normalize(cross(n,vec3(.31,.8,.2))),e2=cross(n,e1);float s=.004,h0=heap(n*42.,3),hx=heap((n+e1*s)*42.,3),hy=heap((n+e2*s)*42.,3),u=.0009,g0=heap(n*240.,3),gx=heap((n+e1*u)*240.,3),gy=heap((n+e2*u)*240.,3);
  vec3 m=n-(e1*(hx-h0)+e2*(hy-h0))*.75*fine-(e1*(gx-g0)+e2*(gy-g0))*.40*finer;m-=a.xyz*ridge*((a.w-wide-.035)/.030)*-.55*smoothstep(.02,.004,foot);m+=a.xyz*lead*.25;m=normalize(m);
  float drift_=heap(n*11.+torn*.6+8.,4),bare=smoothstep(.50,.68,heap(n*13.+bend+5.,5)+.04*(lot-.5)),day=smoothstep(-.3,.5,dot(n,sun)),direct=max(dot(m,sun),0.)*own_(vAt,n)*past(vAt);
  vec3 c=mix(vec3(.56,.64,.72)*(.90+.10*lot)*(.80+.40*drift_),vec3(.13,.31,.41)*(.9+.2*lot2),bare*.62);c=mix(c,vec3(.08,.22,.30),crack*.7);c=mix(c,vec3(.004,.030,.050),lead);
  vec3 o=c*(vec3(1.34,1.25,1.10)*direct*.95+vec3(.10,.17,.27)*(.12+day)*.75);vec3 r=reflect(-to,m);o+=vec3(1.3,1.2,1.05)*pow(max(dot(r,sun),0.),60.)*(.10+.5*bare+.6*lead)*direct;
  /* Light that comes up from the cities: through the clear ice, and most of it through the cracks. */
  float up=min(glow,1.4)*mix(1.5,.62,day),core=smoothstep(0.,1.,1.-a.w/max(wide,.004)),core2=smoothstep(0.,1.,1.-b.w/max(thin,.004)),broad=smoothstep(1.2,.3,px/max(wide,.004));o+=vec3(.04,.58,.66)*up*(lead*mix(.55,.10+1.3*core,broad)+crack*(.15+.35*core2)+bare*.09+.012)+vec3(1.,.60,.28)*up*up*.022;
  o=mix(o,vec3(.16,.30,.52)*day,pow(1.-nv,5.)*.7);float hold=cover*smoothstep(.02,.16,nv)*past_;done=vec4(tone(o)*hold,hold);
}`;
const CLOUDS = `${HEAD}precision highp sampler2DShadow;in vec3 vAt;out vec4 done;uniform vec3 eye,sun;uniform float point,shaded,km,seconds,high;uniform highp sampler2DShadow shade;uniform mat4 into;
${AIR}
${OWN}
${NOISE}
const float DEEP=.045;
/* How high the clouds stand over a place, 0 to 1: wide banks with holes between them, and on the banks heaps that are round above. */
float tall(vec3 n){vec3 p=vec3(n.x+seconds*.00002,n.y*1.45,n.z)*5.5;vec4 w=wave(p*.72+3.);float bank=smoothstep(.36,.66,w.x*.6+w.y*.4);p=p*2.6+w.yzx*1.6;float a=abs(wave(p).z*2.-1.),b=abs(wave(p.yzx*2.3+5.).x*2.-1.);a=1.-(1.-a)*(1.-a);return bank*(.16+.62*a+.24*b);}
void main(){
  float past_=seenPast(vAt),far=distance(eye,vAt)/BALL,near=smoothstep(1.15,.42,far);if(past_*near<.01)discard;vec3 to=normalize(eye-vAt),n=normalize(vAt),p=(high<1.01?eye:vAt)/BALL;float nv=max(dot(n,to),.03);
  float whole=high<1.01?min(far,.24):min(DEEP/nv,.24),step_=whole/float(STEPS),mu=dot(n,sun),day=smoothstep(-.12,.35,mu),left=1.,shut=own_(vAt,n),grain=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),front=pow(max(dot(-to,sun),0.),4.);vec3 c=vec3(0.);
  /* Through the layer along his line of sight; what each part of a cloud lets through of the suns goes by how much of it lies between. */
  for(int k=0;k<STEPS;k++){vec3 at=p-to*step_*(float(k)+.22+.56*grain);float r=length(at),up=(r-1.)/DEEP;if(up<0.)break;if(up>1.)continue;vec3 u=at/r;vec4 f=wave(at*95.),g=wave(at*260.);float puff=(f.x-.5)*.20+(g.y-.5)*.10,own=tall(u),much=smoothstep(.0,.16,own-up+puff);if(much<.01)continue;
    vec3 s=at+sun*.011;float rs=length(s),there=tall(s/rs),over=there-(rs-1.)/DEEP,lit=clamp(.62-(there-own)*2.3,.0,1.)*exp(-max(0.,over+.02)*1.7)*clamp(.78+2.4*puff,.35,1.25)*smoothstep(0.,.35,mu+.10)*shut;vec3 one=vec3(1.36,1.10,.78)*lit*(1.+.8*front)+mix(vec3(.045,.075,.120),vec3(.150,.180,.225),smoothstep(.05,.75,up))*day;
    float a=1.-exp(-much*step_*620.);c+=one*a*left;left*=1.-a;if(left<.02)break;}
  /* Between them one looks down into the deep. */
  float deep=length(cross(p,to))<1.?.62:0.;c+=vec3(.060,.110,.150)*day*deep*left;float hold=(1.-left)+left*deep;c=mix(c,vec3(.40,.52,.64)*day*.70*hold,smoothstep(.25,1.05,far)*.42+pow(1.-nv,4.)*.35);hold*=near*past_;done=vec4(tone(c)*hold,hold);
}`;
const skinOf = (paint, high, fragmentShader, uniforms, defines) => {
  const own = dice(), look = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: { ...paint.all, ...uniforms, dice: { value: own }, high: { value: high } }, defines, vertexShader: VERTEX, fragmentShader, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }), mesh = new Mesh(new SphereGeometry(1, 192, 128), look);
  mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.userData.bare = true; return { mesh, look, dispose() { mesh.geometry.dispose(); look.dispose(); own.dispose(); } };
};
/** `cities`: [x, y, z, how far its domes reach], on a ball of 1. */
export const createIce = (paint, cities) => skinOf(paint, 1.0006, ICE, { cities: { value: cities.map((one) => new Vector4(...one)) } }, { CITIES: cities.length });
const TOP = 1.045;
export const createClouds = (paint) => {
  const its = skinOf(paint, TOP, CLOUDS, {}, { STEPS: 22 }); // (Once he is down among them they are walked through from where he is, to the ground of the layer.)
  its.mesh.onBeforeRender = () => { its.look.uniforms.high.value = paint.all.eye.value.length() < 1000 * TOP ? 1.0008 : TOP; }; return its;
};
