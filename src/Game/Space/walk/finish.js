/*! Open Historia — the last step of a picture of the city: soft shade in corners, a little glow, and the light brought into what a screen can show © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { AddEquation, CustomBlending, DepthTexture, HalfFloatType, LinearFilter, Mesh, NearestFilter, NoBlending, OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, UnsignedIntType, Vector2, Vector4, WebGLRenderTarget } from "three";

const FULL = "varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}";
const pass = (uniforms, fragmentShader, more = {}) => new ShaderMaterial({ uniforms, vertexShader: FULL, fragmentShader: `precision highp float;varying vec2 at;${fragmentShader}`, depthTest: false, depthWrite: false, blending: NoBlending, ...more });
// Light as a screen can show it. (The curve is Stephen Hill's fit of ACES, the film industry's; the last step hides the edges between one shade and the next.)
export const SHOWN = `vec3 film(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
vec3 shown(vec3 c){c=film(c);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));return c+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;}`;
export const createFinish = (renderer, { samples = 4, shade = true, over = false, fades = [120, 400] } = {}) => {
  const quad = new Mesh(new PlaneGeometry(2, 2)), own = new Scene(), flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1); own.add(quad); quad.frustumCulled = false;
  const half = (more = {}) => new WebGLRenderTarget(4, 4, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, ...more });
  const main = half({ depthBuffer: true, samples }); main.depthTexture = new DepthTexture(4, 4, UnsignedIntType); main.depthTexture.minFilter = main.depthTexture.magFilter = NearestFilter;
  const dim = [half(), half()], glow = Array.from({ length: 5 }, () => half()), size = new Vector2();
  const DEPTH = "uniform sampler2D deep;uniform vec4 lens;float far_(vec2 p){float z=texture2D(deep,p).r;return lens.x*lens.y/(lens.y-z*(lens.y-lens.x));}vec3 place(vec2 p){float z=far_(p);return vec3((p*2.-1.)*lens.zw*z,-z);}";
  const lens = { value: { x: 0.1, y: 1000, z: 1, w: 1, isVector4: true } }, deep = { value: main.depthTexture }, px = { value: new Vector2() };
  // How much of the sky each place sees, felt out with 14 tries round it.
  const corners = pass({ deep, lens, px }, `${DEPTH}uniform vec2 px;float dice(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec3 p=place(at);if(-p.z>420.){gl_FragColor=vec4(1.,min(-p.z,6e4),0.,1.);return;}vec3 r=place(at+vec2(px.x,0.))-p,l=p-place(at-vec2(px.x,0.)),u=place(at+vec2(0.,px.y))-p,d=p-place(at-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
  float sum=0.,turn=dice(gl_FragCoord.xy)*6.2832,wide=clamp(-p.z*.05,.5,2.2);for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,a=turn+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*wide*k/(lens.zw*2.*-p.z);vec3 v=place(at+o)-p;float dd=dot(v,v);sum+=max(dot(v,n)-.02-.0012*-p.z,0.)/(dd+.05)*smoothstep(wide*wide*2.5,wide*wide*.3,dd)*wide;}
  gl_FragColor=vec4(mix(clamp(1.-sum*.17,0.,1.),1.,smoothstep(${fades.map((v) => v.toFixed(1)).join()},-p.z)),-p.z,0.,1.);}`);
  const smooth_ = pass({ from: { value: null }, px, way: { value: new Vector2() } }, "uniform sampler2D from;uniform vec2 px,way;void main(){vec4 m=texture2D(from,at);float s=m.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 o=texture2D(from,at+way*px*float(i)*1.5);float k=exp(-float(i*i)*.12)*max(0.,1.-abs(o.g-m.g)/(m.g*.025+.05));s+=o.r*k;w+=k;}gl_FragColor=vec4(s/w,m.g,0.,1.);}");
  const down = pass({ from: { value: null }, px: { value: new Vector2() }, first: { value: 0 } }, "uniform sampler2D from;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=min(texture2D(from,at+vec2(float(x),float(y))*px).rgb,vec3(40.))*.25;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.9,2.6,l);}gl_FragColor=vec4(c,1.);}");
  const up = pass({ from: { value: null }, px: { value: new Vector2() } }, "uniform sampler2D from;uniform vec2 px;void main(){vec3 c=texture2D(from,at).rgb*.25;for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(from,at+vec2(cos(a),sin(a))*px*1.6).rgb*.09375;}gl_FragColor=vec4(c,1.);}", { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, transparent: true });
  // (`suit`: how far he has his helmet on; `much`: how much of it is seen over what is behind; `veil`: a colour of the air, and how much of it, between him and a ground far below.)
  const last = pass({ whole: { value: main.texture }, corner: { value: dim[0].texture }, bright: { value: glow[0].texture }, wide: { value: glow.at(-1).texture }, open: { value: 1 }, white: { value: null }, shaded: { value: shade ? 1 : 0 }, much: { value: 1 }, veil: { value: new Vector4() }, suit: { value: 0 }, lens }, `uniform vec4 veil,lens;uniform float suit;uniform sampler2D whole,corner,bright,wide;uniform float open,shaded,much;uniform vec3 white;
  ${SHOWN}
  // (The edge of his visor, much too near to be sharp, lit from above by what he looks at: only by its widest glow, spread wider still and never brighter than a grey, or a big star would stand in the rim a second time, cut off by it.)
  vec3 visor(vec3 c){vec2 p=(at*2.-1.)*(1.+.55*(1.-suit));p.y+=.03;float broad=min(1.,lens.z/lens.w/1.5),d=pow(pow(abs(p.x)*mix(1.12,1.,broad),4.2)+pow(abs(p.y),4.2),1./4.2),rim=smoothstep(.95,1.045,d);if(d<.80)return c*(1.-.05*suit);vec3 seen=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4,r=.17*sqrt((float(i)+.5)/12.);seen+=texture2D(wide,vec2(.5)+(at-.5)*.5+vec2(cos(a),sin(a)*1.4)*r).rgb;}seen*=.0065;seen=seen/(1.+max(seen.r,max(seen.g,seen.b))*5.)+.012;float up=clamp(p.y*.5+.5,0.,1.);
  c=c*(1.-.05*suit)+seen*smoothstep(.80,.97,d)*.35;return mix(c,seen*(.55+1.5*up*up)+vec3(.05,.052,.055)*smoothstep(.05,.0,abs(d-1.05))*(.3+up),rim);}
  void main(){vec4 all=texture2D(whole,at);vec3 c=all.rgb${over ? "/clamp(all.a,.004,1.)" : ""};float a=mix(1.,texture2D(corner,at).r,shaded);c*=mix(vec3(a),vec3(1.),smoothstep(.6,3.,max(c.r,max(c.g,c.b))));c+=texture2D(bright,at).rgb*.035;${over ? "c=mix(c,veil.rgb,veil.a);" : ""}c*=open*white;if(suit>0.)c=visor(c);gl_FragColor=vec4(shown(c),1.);${over ? "gl_FragColor*=clamp(all.a,0.,1.)*much;" : ""}}`, over ? { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, transparent: true } : {});
  const draw = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(own, flat); };
  return {
    main, last,
    /** Lighter or fuller: how many tries at each edge, and whether corners are shaded. */
    set({ samples: many = samples, shade: now = shade }) { samples = many; shade = now; last.uniforms.shaded.value = shade ? 1 : 0; main.samples = many; main.dispose(); },
    /** Settles once the graphics card has what these last steps are drawn with. */
    ready() { const was = renderer.getRenderTarget(), made = [[corners, dim[0]], [smooth_, dim[0]], [down, glow[0]], [up, glow[0]], [last, null]].map(([material, to]) => { quad.material = material; renderer.setRenderTarget(to); return renderer.compileAsync(own, flat); }); renderer.setRenderTarget(was); return Promise.all(made); },
    // (`behind`: draws what lies behind it, just before this is laid over that; it gets this picture, to know where it hides all.)
    render(scene, camera, open = 1, behind = null) {
      renderer.getDrawingBufferSize(size); const { x: W, y: H } = size;
      if (main.width !== W || main.height !== H) { main.setSize(W, H); for (const t of dim) t.setSize(W, H); glow.forEach((t, n) => t.setSize(Math.max(2, W >> (n + 1)), Math.max(2, H >> (n + 1)))); px.value.set(1 / W, 1 / H); }
      const t = Math.tan((camera.fov * Math.PI) / 360) / camera.zoom; Object.assign(lens.value, { x: camera.near, y: camera.far, z: t * camera.aspect, w: t }); last.uniforms.open.value = open;
      renderer.setRenderTarget(main); if (over) renderer.setClearColor(0, 0); renderer.clear(); if (over) renderer.setClearColor(0, 1); renderer.render(scene, camera); const own_ = renderer.autoClear; renderer.autoClear = false;
      if (shade) { draw(corners, dim[0]); smooth_.uniforms.from.value = dim[0].texture; smooth_.uniforms.way.value.set(1, 0); draw(smooth_, dim[1]); smooth_.uniforms.from.value = dim[1].texture; smooth_.uniforms.way.value.set(0, 1); draw(smooth_, dim[0]); }
      glow.forEach((to, n) => { const from = n ? glow[n - 1] : main; down.uniforms.from.value = from.texture; down.uniforms.px.value.set(0.5 / from.width, 0.5 / from.height); down.uniforms.first.value = n ? 0 : 1; draw(down, to); });
      for (let n = glow.length - 1; n > 0; n -= 1) { up.uniforms.from.value = glow[n].texture; up.uniforms.px.value.set(1 / glow[n].width, 1 / glow[n].height); draw(up, glow[n - 1]); }
      if (behind) { renderer.setRenderTarget(null); behind(main.texture); } draw(last, null); renderer.autoClear = own_;
    },
    /** Settles once the graphics card has ready what these steps are drawn with. It makes that beside the game. */
    async ready() {
      const was = renderer.getRenderTarget(), made = new Set();
      try { for (const [list, to] of [[[corners, smooth_, down, up], dim[0]], [[last], null]]) { renderer.setRenderTarget(to); for (const material of list) { quad.material = material; renderer.compile(own, flat); for (const one of renderer.properties.get(material).programs?.values() || []) made.add(one); } } } finally { renderer.setRenderTarget(was); }
      while ([...made].some((one) => !one.isReady())) await new Promise((done) => { setTimeout(done, 10); });
    },
    dispose() { quad.geometry.dispose(); for (const m of [corners, smooth_, down, up, last]) m.dispose(); for (const t of [main, ...dim, ...glow]) t.dispose(); },
  };
};
