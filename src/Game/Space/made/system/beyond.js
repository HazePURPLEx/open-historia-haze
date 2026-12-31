/*! Open Historia — made worlds: the sky of the star a great portal leads to, seen through its door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Drawn once, all round, into a cube: gas, stars, a sun and a world with seas. The door (door.js) only looks things up in it. Bright things are packed: c / (1 + 0.4 * the brightest).
import { BackSide, Color, CubeCamera, HalfFloatType, Mesh, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLCubeRenderTarget } from "three";

const FRAGMENT = `precision highp float;varying vec3 d;uniform vec3 at,sun,seaA,seaB,land,air;uniform float r;
float dice(vec3 q){q=fract(q*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}float wave(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(dice(i),dice(i+vec3(1,0,0)),f.x),mix(dice(i+vec3(0,1,0)),dice(i+vec3(1,1,0)),f.x),f.y),mix(mix(dice(i+vec3(0,0,1)),dice(i+vec3(1,0,1)),f.x),mix(dice(i+vec3(0,1,1)),dice(i+vec3(1,1,1)),f.x),f.y),f.z);}float cloudy(vec3 p){float s=0.,b=.5;for(int i=0;i<7;i++){s+=wave(p)*b;b*=.5;p=p*2.03+17.3;}return s;}
vec3 stars(vec3 n,float many,float size,float px){vec3 a=abs(n);vec3 q=a.x>a.y&&a.x>a.z?vec3(n.yz/a.x,n.x>0.?1.:2.):a.y>a.z?vec3(n.xz/a.y,n.y>0.?3.:4.):vec3(n.xy/a.z,n.z>0.?5.:6.);vec2 g=q.xy*many,i=floor(g);float h=dice(vec3(i,q.z)),h2=dice(vec3(i,q.z+9.)),h3=dice(vec3(i,q.z+17.));vec2 to=i+vec2(.2+.6*h2,.2+.6*h3);float l=pow(h,22.)*step(.55,h2),w=max(size*(.5+l),px),far=length(g-to)/many;return mix(vec3(1.,.80,.60),vec3(.70,.86,1.),h3)*l*exp(-far*far/(w*w))*size*size/(w*w);}
void main(){
  vec3 n=normalize(d),b=vec3(cloudy(n*2.1+31.),cloudy(n*2.1+37.),cloudy(n*2.1+43.))-.5;float band=exp(-pow(abs(dot(n,normalize(vec3(.3,.9,-.5)))+b.x*.4)/.40,1.5));
  vec3 c=mix(vec3(.10,.16,.30),vec3(.55,.30,.12),smoothstep(.35,.65,cloudy(n*1.6+3.)))*pow(cloudy(n*3.+b*2.6),2.)*band*.9+vec3(.004,.007,.012);c+=stars(n,60.,.0012,.0014)*5.+stars(n,150.,.0010,.0013)*2.5;
  c+=vec3(1.,.86,.62)*(12.*smoothstep(.9994,.9997,dot(n,sun))+.5*pow(max(dot(n,sun),0.),900.)+.10*pow(max(dot(n,sun),0.),60.));
  vec3 m=normalize(at);float k=dot(n,m),q=sqrt(max(0.,1.-k*k));
  if(k>0.&&q<r*1.06){vec3 s=(n-m*k)/r;float z=sqrt(max(0.,1.-dot(s,s)));vec3 f=normalize(s-m*z);
    if(q<r){vec3 w=f*2.2;float h=cloudy(w+vec3(cloudy(w*1.7),cloudy(w*1.7+5.),0.)*.9),cl=smoothstep(.50,.66,cloudy(f*3.1+vec3(cloudy(f*2.3+9.)*1.6))),isl=smoothstep(.555,.575,h),shal=smoothstep(.46,.56,h);vec3 g=mix(mix(seaA,seaB,shal),land*(.45+1.1*cloudy(f*22.)),isl);g=mix(g,vec3(.80,.86,.90)*(.55+.7*cloudy(f*16.+3.)),cl*.88);
      float l=dot(f,sun),day=smoothstep(-.08,.35,l)*max(l,.05);vec3 hv=normalize(sun-n);g=g*day*1.15+vec3(1.,.9,.7)*pow(max(dot(f,hv),0.),120.)*(1.-isl)*(1.-cl)*.9;g+=air*pow(1.-z,3.)*smoothstep(-.25,.4,l)*.7;g+=vec3(1.,.66,.32)*smoothstep(.62,.95,cloudy(f*60.))*3.*step(.35,dice(floor(f*260.)))*isl*smoothstep(.02,-.15,l);c=mix(g,c,smoothstep(r-.0015,r,q));}
    else c+=air*exp(-(q-r)/(r*.018))*smoothstep(-.3,.4,dot(normalize(s),sun))*.6;}
  gl_FragColor=vec4(c/(1.+.4*max(c.r,max(c.g,c.b))),1.);
}`;
/** In the portal's own frame (ships leave along -z). `at`: where the world stands in that sky, `r`: how wide. Gives the target; dispose of it. */
export const beyondOf = (renderer, { at = [-0.45, 0.04, -1], r = 0.24, sun = [-0.25, 0.42, 0.85], side = 1024 } = {}) => {
  const to = new WebGLCubeRenderTarget(side, { type: HalfFloatType }), camera = new CubeCamera(0.1, 10, to), scene = new Scene(), c = (v) => ({ value: new Color(...v) }), ball = new Mesh(new SphereGeometry(1, 32, 20), new ShaderMaterial({ side: BackSide, uniforms: { at: { value: new Vector3(...at) }, r: { value: r }, sun: { value: new Vector3(...sun).normalize() }, seaA: c([0.012, 0.09, 0.13]), seaB: c([0.06, 0.42, 0.42]), land: c([0.20, 0.22, 0.09]), air: c([0.25, 0.62, 1]) }, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: FRAGMENT }));
  scene.add(ball); camera.update(renderer, scene); ball.geometry.dispose(); ball.material.dispose(); return to;
};
