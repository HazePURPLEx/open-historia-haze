/*! Open Historia — made worlds: from light to a picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only with high graphics. The world is drawn as light, brighter than a screen can show; then come: the shade where things meet and in corners, the glow of what is very
// bright, and the film that turns light into colours, with deep shadows and soft whites.
import { DepthStencilFormat, DepthTexture, HalfFloatType, LinearFilter, Mesh, BufferGeometry, BufferAttribute, NearestFilter, OrthographicCamera, ShaderMaterial, UnsignedInt248Type, Vector2, WebGLRenderTarget } from "three";

const V = "varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}", STEPS = 5;
const HOLLOW = `precision highp float;varying vec2 vUv;uniform highp sampler2D deep;uniform vec2 lens,dots,ends;
float far_(vec2 u){float d=textureLod(deep,u,0.).r;return ends.x*ends.y/(ends.y-d*(ends.y-ends.x));}
vec3 at_(vec2 u,float z){return vec3((u*2.-1.)*lens.xy*z,z);}
void main(){float z=far_(vUv);if(z>900.){gl_FragColor=vec4(1.,z,0.,1.);return;}vec3 p=at_(vUv,z);vec2 e=1./dots;vec3 l=at_(vUv-vec2(e.x,0.),far_(vUv-vec2(e.x,0.))),r=at_(vUv+vec2(e.x,0.),far_(vUv+vec2(e.x,0.))),b=at_(vUv-vec2(0.,e.y),far_(vUv-vec2(0.,e.y))),t=at_(vUv+vec2(0.,e.y),far_(vUv+vec2(0.,e.y)));
vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p,n=normalize(cross(dy,dx));if(n.z>0.)n=-n;float turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),near=0.,wide=0.;
for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,a=turn+float(i)*2.39996;bool small=i<7;float s=small?(k*2.)*.75:(k*2.-1.)*7.+.6;vec2 o=vec2(cos(a),sin(a))*s/(z*lens.xy)*.5;float m=max(abs(o.x),abs(o.y));o*=min(1.,.16/max(m,1e-4));float w=s*min(1.,.16/max(m,1e-4));vec2 u=vUv+o;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec3 q=at_(u,far_(u))-p;float d=length(q),h=max(0.,dot(q/max(d,1e-3),n)-.10-.012*z/max(d,.05)*.2)*smoothstep(w*2.6+.1,w*.9,d);if(small)near+=h;else wide+=h;}
float ao=pow(clamp(1.-near/7.*1.7,0.,1.),1.25)*clamp(1.-wide/7.*1.35,0.,1.);gl_FragColor=vec4(mix(ao,1.,smoothstep(350.,900.,z)),z,0.,1.);}`;
const EVEN = `precision highp float;varying vec2 vUv;uniform sampler2D from;uniform vec2 dots;void main(){vec2 c=texture2D(from,vUv).rg,e=1./dots;float s=0.,w=0.;for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){vec2 q=texture2D(from,vUv+(vec2(float(i),float(j))+.5)*e).rg;float k=exp(-abs(q.g-c.g)/(c.g*.02+.05))+1e-3;s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`;
const DOWN = `precision highp float;varying vec2 vUv;uniform sampler2D from;uniform vec2 dots;uniform float first;vec3 g(vec2 o){vec3 c=min(texture2D(from,vUv+o/dots).rgb,vec3(24.));if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,2.4,l)*.9+.10;c/=1.+l*.10;}return c;}void main(){gl_FragColor=vec4(g(vec2(0.))*.25+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125+(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625,1.);}`;
const UP = `precision highp float;varying vec2 vUv;uniform sampler2D from;uniform vec2 dots;void main(){vec2 e=1./dots;vec3 c=texture2D(from,vUv).rgb*4.;c+=(texture2D(from,vUv+vec2(e.x,0.)).rgb+texture2D(from,vUv-vec2(e.x,0.)).rgb+texture2D(from,vUv+vec2(0.,e.y)).rgb+texture2D(from,vUv-vec2(0.,e.y)).rgb)*2.;c+=texture2D(from,vUv+e).rgb+texture2D(from,vUv-e).rgb+texture2D(from,vUv+vec2(e.x,-e.y)).rgb+texture2D(from,vUv+vec2(-e.x,e.y)).rgb;gl_FragColor=vec4(c/16.,1.);}`;
const FILM = `precision highp float;varying vec2 vUv;uniform sampler2D from,hollow,glow;uniform vec2 dots;uniform float bright,shine,wet;
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(from,vUv).rgb;float l=dot(c,vec3(.2126,.7152,.0722)),ao=texture2D(hollow,vUv).r;vec3 a=vec3(mix(ao,1.,smoothstep(1.6,4.,l)*.8));a=mix(a,pow(a,vec3(.86,1.,1.08)),.6);c*=a;c+=texture2D(glow,vUv).rgb*shine;c*=bright;
c=mix(c,c*vec3(.93,1.,1.09),smoothstep(.30,.0,l*bright)*.55);c=mix(c,c*vec3(1.05,1.,.94),smoothstep(.25,1.2,l*bright)*.6);vec3 each=film(c);float m=max(max(c.r,c.g),max(c.b,1e-4));vec3 whole=c/m*film(vec3(m));c=mix(each,whole,.35);float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,1.12);
vec2 q=vUv-.5;c*=1.-.22*dot(q,q)*1.6;c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`;
export const createFilm = ({ renderer, bright = 0.62, shine = 0.10 }) => {
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const lens = new OrthographicCamera(), quad = new Mesh(g); quad.frustumCulled = false; const made = (code, uniforms) => new ShaderMaterial({ vertexShader: V, fragmentShader: code, uniforms, depthTest: false, depthWrite: false, toneMapped: false }), of = (value = null) => ({ value }), dots = () => of(new Vector2());
  const m = { hollow: made(HOLLOW, { deep: of(), lens: of(new Vector2()), dots: dots(), ends: of(new Vector2()) }), even: made(EVEN, { from: of(), dots: dots() }), down: made(DOWN, { from: of(), dots: dots(), first: of(0) }), up: made(UP, { from: of(), dots: dots() }), film: made(FILM, { from: of(), hollow: of(), glow: of(), dots: dots(), bright: of(bright), shine: of(shine) }) }; m.up.blending = 2; m.up.transparent = true;
  const soft = (type = HalfFloatType) => new WebGLRenderTarget(8, 8, { type, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }), light = new WebGLRenderTarget(8, 8, { type: HalfFloatType, samples: 4, stencilBuffer: true }); light.depthTexture = new DepthTexture(8, 8, UnsignedInt248Type); light.depthTexture.format = DepthStencilFormat; light.depthTexture.minFilter = light.depthTexture.magFilter = NearestFilter; const hollow = [soft(), soft()], glow = Array.from({ length: STEPS }, () => soft());
  const pass = (material, to, clear = true) => { quad.material = material; renderer.setRenderTarget(to); const was = renderer.autoClear; renderer.autoClear = clear; renderer.render(quad, lens); renderer.autoClear = was; };
  return {
    light, looks: m,
    size(w, h) { light.setSize(w, h); for (const one of hollow) one.setSize(w >> 1, h >> 1); glow.forEach((one, n) => one.setSize(Math.max(2, w >> (n + 1)), Math.max(2, h >> (n + 1)))); },
    /** `draw`: draws the world into what is set. */
    render(camera, draw) {
      const was = renderer.getRenderTarget(), shade = renderer.shadowMap.autoUpdate; renderer.setRenderTarget(light); draw(); renderer.shadowMap.autoUpdate = false;
      const { width: w, height: h } = light, u = m.hollow.uniforms; u.deep.value = light.depthTexture; const t = Math.tan((camera.fov * Math.PI) / 360); u.lens.value.set(t * camera.aspect, t); u.dots.value.set(w >> 1, h >> 1); u.ends.value.set(camera.near, camera.far); pass(m.hollow, hollow[0]); m.even.uniforms.from.value = hollow[0].texture; m.even.uniforms.dots.value.set(w >> 1, h >> 1); pass(m.even, hollow[1]);
      let from = light; glow.forEach((to, n) => { m.down.uniforms.from.value = from.texture; m.down.uniforms.dots.value.set(from.width, from.height); m.down.uniforms.first.value = n ? 0 : 1; pass(m.down, to); from = to; }); for (let n = STEPS - 1; n > 0; n -= 1) { m.up.uniforms.from.value = glow[n].texture; m.up.uniforms.dots.value.set(glow[n].width, glow[n].height); pass(m.up, glow[n - 1], false); }
      const f = m.film.uniforms; f.from.value = light.texture; f.hollow.value = hollow[1].texture; f.glow.value = glow[0].texture; f.dots.value.set(w, h); pass(m.film, was); renderer.shadowMap.autoUpdate = shade;
    },
    dispose() { for (const one of [g, light, light.depthTexture, ...hollow, ...glow, ...Object.values(m)]) one.dispose(); },
  };
};
