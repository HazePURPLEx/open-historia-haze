/*! Open Historia — the ground of a world of glass © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He stands on glass and sees down into it: the light bends, goes past layers of colour that lie one below the other, and past the walls of old breaks. The sky, the star and the blades (blades.js) are
// mirrored in it. It lies on whatever ground groundLook.js gives, and where he has made that ground green, or where snow lies, it goes over into it.
// The breaks are worked out once, into pictures that come again after some ten metres; each of their points knows the line of the break nearest to it, so that a break is sharp from however near.
import { BufferAttribute, BufferGeometry, CubeCamera, DataTexture, FloatType, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NearestFilter, NoColorSpace, OrthographicCamera, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, TextureLoader, Vector3, Vector4, WebGLCubeRenderTarget, WebGLRenderTarget } from "three";
import { BANDS, STRUCK } from "../world/glassGl.js";
import { PERIOD } from "../open/tiles.js";
import { FAR, SKY } from "./air.js";

const FILES = import.meta.env?.BASE_URL || "/";
// How many metres each picture goes, and of how many points it is.
const PLATES = { wide: 40, cells: 12, dots: 512 }, BLOWS = { wide: 50, cells: 6, dots: 1024 }, FOLDS = 16;
// The open ground counts its metres anew after PERIOD of them (open/tiles.js), so all that lies in the floor has to come again after just so many, else it breaks off there along a straight line. Both pictures
// above fit; `fit` and `leant` give the nearest number, and the nearest slant, with which the folds do. `halved`: how often it may be made twice as wide and fit still.
const FIT = PERIOD / FOLDS, fit = (k, halved = 0) => ((Math.max(1, Math.round((k * FIT) / 2 ** halved)) * 2 ** halved) / FIT).toFixed(6), leant = (k, along, across, halved = 0) => { const [a, b] = [along, across].map((v) => ((Math.round((v * k * FIT) / 2 ** halved) * 2 ** halved) / FIT).toFixed(6)); return `mat2(${a},${b},${-b},${a})`; }, HALVED = 4;
const NUMBERS = `float hs(ivec3 p){uvec3 u=uvec3(p);uint n=u.x*374761393u+u.y*668265263u+u.z*2246822519u;n=(n^(n>>13))*1274126177u;return float((n^(n>>16))&0xffffffu)/16777216.;}
vec3 h3(ivec3 p){return vec3(hs(p),hs(p+ivec3(71,13,5)),hs(p+ivec3(17,131,47)));}`;
// Softly up and down, and the same again after `m` steps.
const WAVED = `float waved(vec2 p,int m,int k){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);ivec2 a=((i%m)+m)%m,b=(a+1)%m;return mix(mix(hs(ivec3(a,k)),hs(ivec3(b.x,a.y,k)),f.x),mix(hs(ivec3(a.x,b.y,k)),hs(ivec3(b,k)),f.x),f.y);}`;
// How far it is to where two plates meet, and whose plate it is; how far to the nearest crack of a blow, whose piece, and how far out.
const PLATE = `vec3 broke(vec2 g){vec2 p=g*${(PLATES.cells / PLATES.wide).toFixed(5)};p+=.10*vec2(waved(g,${PLATES.wide},3),waved(g,${PLATES.wide},4));ivec2 i=ivec2(floor(p));vec2 f=fract(p),to=vec2(0.);ivec2 by=ivec2(0);float best=9.,edge=9.;
#define AT(b) (h3(ivec3((((i+(b))%${PLATES.cells})+${PLATES.cells})%${PLATES.cells},3)).xy)
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 b=ivec2(x,y);vec2 r=vec2(b)+.1+.8*AT(b)-f;float d=dot(r,r);if(d<best){best=d;to=r;by=b;}}
for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 b=by+ivec2(x,y);vec2 r=vec2(b)+.1+.8*AT(b)-f;if(dot(to-r,to-r)>1e-5)edge=min(edge,dot(.5*(to+r),normalize(r-to)));}
return vec3(edge*${(PLATES.wide / PLATES.cells).toFixed(1)},hs(ivec3((((i+by)%${PLATES.cells})+${PLATES.cells})%${PLATES.cells},9))*.998+.001,0.);}`;
const swapped = (text, pairs) => pairs.reduce((all, [from, to]) => { if (!all.includes(from)) throw new Error(`The blows in the glass have changed: ${from}`); return all.replaceAll(from, to); }, text);
const BLOW = `float ends(ivec2 i,float lo,float n,float R_){return R_*(.35+.65*hs(ivec3(i*5,int(floor(mod(lo+.01,n)*5.+100.)))));}float n3(vec3 p){return waved(p.xy/1.1,${BLOWS.wide},6);}
${swapped(STRUCK, [["ivec2 i=c+ivec2(x,y);", `ivec2 i_=c+ivec2(x,y),i=((i_%${BLOWS.cells})+${BLOWS.cells})%${BLOWS.cells};`], ["(vec2(i)+k.xy)*9.", `(vec2(i_)+k.xy)*${(BLOWS.wide / BLOWS.cells).toFixed(6)}`], ["floor(g/9.)", `floor(g/${(BLOWS.wide / BLOWS.cells).toFixed(6)})`],
  // (A crack between a long piece and a short one is known on both its sides.)
  ["lo=-9.,hi=99.;", "lo=-9.,hi=99.,lo2=-9.;"], ["for(int s=-1;s<=2;s++){float w=floor(a)", "for(int s=-2;s<=2;s++){float w=floor(a)"], ["if(e<=a)lo=max(lo,e);", "if(e<=a){lo2=lo;lo=e;}"], ["side=d<out_?d*sin(min((a-lo),(hi-a))*turn_):9.,", "side=min(d<max(out_,ends(i,lo2,n,R_))?d*sin((a-lo)*turn_):9.,d<max(out_,ends(i,hi,n,R_))?d*sin((hi-a)*turn_):9.),"], ["d<out_?across:9.),d<out_?hs", "d<out_?across:9.),d<out_?hs"]])}
vec3 broke(vec2 g){return struck(g);}`;
// One point of such a picture: which way the nearest line lies and how far off, whose piece it is and whose lies beyond, and how far out of a blow.
const LINES = ({ wide, dots }) => `void main(){vec2 g=gl_FragCoord.xy*${(wide / dots).toFixed(8)};vec3 b=broke(g);float e=clamp(b.x*.4,.0004,${((wide / dots) * 0.25).toFixed(8)});vec2 n=vec2(broke(g+vec2(e,0.)).x-broke(g-vec2(e,0.)).x,broke(g+vec2(0.,e)).x-broke(g-vec2(0.,e)).x);float l=max(1e-6,length(n)),far=min(b.x*clamp(2.*e/l,.6,1.7),8.);n=-n/l;
// (Right on a line both sides are as far from it, and that tells nothing: there it is felt out all round. Else single points turn the wrong way, and rows of small triangles run along the line.)
if(b.x<.004){vec2 two=vec2(0.);for(int i=0;i<8;i++){float a=float(i)*.392699,s=broke(g+vec2(cos(a),sin(a))*.014).x;two+=s*s*vec2(cos(2.*a),sin(2.*a));}float a=.5*atan(two.y,two.x);n=vec2(cos(a),sin(a));if(broke(g-n*.014).x<broke(g+n*.014).x)n=-n;if(broke(g+n*(b.x+.008)).y==b.y)n=-n;far=b.x;}
float on=far>7.?b.y:broke(g+n*(far*1.12+.015)).y;
gl_FragColor=vec4(atan(n.y,n.x),far,min(b.y,.999)+floor(min(on,.999)*1000.),b.z);}`;
const OUT = `void main(){gl_FragColor=vec4(broke(gl_FragCoord.xy*${(BLOWS.wide / 256).toFixed(8)}).z);}`;
const FOLD = `void main(){vec2 p=gl_FragCoord.xy/${FOLDS}.;gl_FragColor=vec4(waved(p,${FOLDS},31),waved(p,${FOLDS},32),waved(p,${FOLDS},33),waved(p,${FOLDS},34));}`;

const drawn = (renderer, code, dots, how) => {
  const to = new WebGLRenderTarget(dots, dots, { depthBuffer: false, format: RGBAFormat, wrapS: RepeatWrapping, wrapT: RepeatWrapping, ...how }), shape = new BufferGeometry(), scene = new Scene(), was = renderer.getRenderTarget(), material = new ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: `precision highp float;precision highp int;${NUMBERS}${WAVED}${code}` });
  shape.setAttribute("position", new BufferAttribute(Float32Array.from([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const sheet = new Mesh(shape, material); sheet.frustumCulled = false; scene.add(sheet); renderer.setRenderTarget(to); renderer.render(scene, new OrthographicCamera()); renderer.setRenderTarget(was); shape.dispose(); material.dispose(); return to;
};
/** The colours of its bands in one line. `then()`: they are there, or couldn't be had. */
export const bandsPicture = (then) => { const bands = new TextureLoader().load(`${FILES}space/worlds/glass/bands.png`, then, undefined, then); bands.colorSpace = NoColorSpace; bands.wrapS = RepeatWrapping; bands.generateMipmaps = true; bands.minFilter = LinearMipmapLinearFilter; return bands; };
/** What everything of glass is drawn with, to be put among what the picture of a place shares (scene.js `all`), or nothing where the ground isn't glass. `theme`: worldThemes.js. */
export const glassOf = (renderer, theme) => {
  if (!theme?.glass) return {}; const exact = { type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter }, soft = { type: HalfFloatType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true }, blank = new DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
  const made = [drawn(renderer, PLATE + LINES(PLATES), PLATES.dots, exact), drawn(renderer, BLOW + LINES(BLOWS), BLOWS.dots, exact), drawn(renderer, FOLD, FOLDS * 16, soft), drawn(renderer, BLOW + OUT, 256, soft)], bands = bandsPicture();
  const sky = new WebGLCubeRenderTarget(256, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
  return { bands: { value: bands }, glPlates: { value: made[0].texture }, glBlows: { value: made[1].texture }, glFolds: { value: made[2].texture }, glOut: { value: made[3].texture }, glSky: { value: sky.texture }, glStar: { value: new Vector4(1, 1, 1, 0.02) },
    // (What blades.js draws beforehand: them in the mirror of the floor, and what is seen through them. `glMuch`: how much of the first and of the second there is, and how high the floor lies there.)
    glMirror: { value: blank }, glMirrorAt: { value: new Matrix4() }, glBehind: { value: blank }, glBehindAt: { value: new Matrix4() }, glMuch: { value: new Vector3() },
    glassy: { sky, dispose() { for (const one of [...made, bands, sky, blank]) one.dispose(); } } };
};
/** The sky as it is mirrored in glass: `mesh` of air.js createSky, to be drawn again whenever its sun has moved some way. Its stars and its sun are left out, the shaders have that one themselves. */
export const skyInGlass = (renderer, all, mesh) => {
  if (!all.glassy) return; const only = new Scene(), was = mesh.parent, { ball } = mesh.material.uniforms, seen = all.thins.value.z, to = renderer.getRenderTarget(); only.add(mesh); ball.value = 0; all.thins.value.z = 0; new CubeCamera(0.1, 10, all.glassy.sky).update(renderer, only); ball.value = 1; all.thins.value.z = seen; was?.add(mesh); renderer.setRenderTarget(to);
  starInGlass(all);
};

/** Its star as it is mirrored there: how wide and which colour. */
export const starInGlass = (all) => { const first = all.skSuns?.value[0], tint = all.skSunC?.value[0]; if (first?.w) all.glStar.value.set(tint.x, tint.y, tint.z, Math.max(0.006, first.w)); };

/** What both the floor and the blades ask for. It wants the names of air.js SKY. */
export const GLASS = `uniform sampler2D bands,glFolds;uniform samplerCube glSky;uniform vec4 glStar;uniform vec3 glMuch;
${NUMBERS}
${BANDS}
// Soft folds, k of them to a metre, for a point of the picture that is px metres wide.
vec4 folded(vec2 q,float k,float px){return textureLod(glFolds,q*${(1 / FOLDS).toFixed(5)},log2(max(1.,px*k*16.)));}
vec4 folds(vec2 p,float k,float px){return textureLod(glFolds,p*k*${(1 / FOLDS).toFixed(5)},log2(max(1.,px*k*16.)));}
// The picture's last step takes the paler part out of deep colours: so much of it is given back before (k: 1 for none).
vec3 lively(vec3 c,float k){float m=max(c.r,max(c.g,c.b))+1e-6;return m*pow(c/m,vec3(k))*1.7;}
// What is mirrored where nothing stands: the sky, and the star's own disc, as large as it is.
vec3 skyward(vec3 d,float soft){vec3 c=textureLod(glSky,d,soft*6.).rgb;float a=acos(clamp(dot(d,toSun),-1.,1.)),w=glStar.w;return c+glStar.rgb*smoothstep(-.02,.0,toSun.y)*(smoothstep(w*(1.+soft*3.)+.002,w*max(.1,1.-soft*3.),a)/(1.+soft*soft*18.)*14.+exp(-a/(w*.7+.012))*.35);}`;
const WET = `uniform sampler2D glPlates,glBlows,glOut,glMirror;uniform mat4 glMirrorAt;
// The nearest line of such a picture: how far off (under 0: he is beyond it), whose piece, whose is the other, how far out of a blow.
vec2 across_;vec4 line_(sampler2D m,vec2 g,float wide,float dots){vec2 q=g/wide,at=(floor(q*dots)+.5)/dots;vec4 t=textureLod(m,at,0.);across_=vec2(cos(t.x),sin(t.x));float s=t.y-dot(across_,(q-at)*wide),a=fract(t.z),b=floor(t.z)/1000.;return vec4(s,s<0.?b:a,s<0.?a:b,t.w);}
vec4 plate_(vec2 g){return line_(glPlates,g,${PLATES.wide}.,${PLATES.dots}.);}
vec4 blow_(vec2 g){return line_(glBlows,g,${BLOWS.wide}.,${BLOWS.dots}.);}
// How far along a way he comes through the line, from a first guess.
float meets(float s,float t,vec2 way){float v=dot(across_,way);return t+(abs(v)<.05?0.:clamp(s/v,-.25,.25));}
// Where on the line of bands a place v layers down is.
float layer(vec2 p,float v,float px){vec2 s=v*vec2(13.,7.);vec4 b=folded(${leant(0.171, 0.83, -0.56)}*p+.171*(s+v*3.),.171,px),c=folded(${leant(0.7, 0.83, -0.56)}*p+.70*(s-v*5.),.70,px);return .77*v+3.6*folded(${leant(0.047, 0.05, -1)}*p+.047*(s.yx+9.*(b.ba-.5)),.047,px).r+.80*b.g+.09*c.b+.28*c.a;}
// The same from far off, as wide folds as he can still see: at every height another size of them. (p: where, counted anew after so many metres; whole: counted on. The wide ones don't come again so soon, and needn't be so exact.)
vec3 broad(vec2 p,vec2 whole,float px){float s=log2(max(.02,px)*26.),k=floor(s);vec3 c=vec3(0.);for(int i=0;i<2;i++){float n=k+float(i),z=exp2(-n);vec2 u=(n>${HALVED}.5?whole:p)*z,o=n*vec2(5.3,2.1);vec4 g_=folded(u*${fit(0.17, HALVED)}+.17*o,.17,px*z);float at=3.4*folded(${leant(0.05, 0.6, 0.9, HALVED)}*u+.05*(o.yx+8.*(g_.ba-.5)),.05,px*z).r+.8*g_.g+.10*folded(u*${fit(0.7, HALVED)}+.7*o,.7,px*z).b;vec3 b=band(at,.006);b*=b;vec4 l=line_(glPlates,u*.128+o,${PLATES.wide}.,${PLATES.dots}.);b=mix(b,vec3(.22,.27,.62),.5*smoothstep(px*z*.128*1.6,.0,abs(l.x)-.01)*step(.5,fract((l.y+l.z)*7.31)));c+=b*(i==0?1.-fract(s):fract(s));}return c;}
vec3 mirrored(vec3 p,vec3 d,float soft){vec3 sky=skyward(d,soft*.22);if(glMuch.x<=0.)return sky;float t=clamp(26./max(.12,d.y+.1),20.,150.);vec4 q=glMirrorAt*vec4(p+d*t,1.);vec2 u=q.xy/q.w*.5+.5;if(q.w<=0.||any(lessThan(u,vec2(.004)))||any(greaterThan(u,vec2(.996))))return sky;vec4 s=textureLod(glMirror,u,soft*2.);return mix(sky,s.rgb+sky*(1.-min(1.,s.a)),glMuch.x);}
// The floor. g: where, in metres, and whole: the same, never counted anew; d: the way he looks, and S: the way to the star, both along the floor's own three directions; out_: what turns such a one back into the picture's; off: how far; sun_: how much sun lies there; hue: the world's own colour there from far off.
vec3 glassFloor(vec2 g,vec2 whole,vec3 d,vec3 S,mat3 out_,vec3 at,float off,float dot_,vec3 sun_,float open_,vec3 hue){
  float px=off*dot_,flat_=max(.02,-d.y),near_=smoothstep(.30,.03,px),wide_=px/sqrt(flat_);
  // Poured glass is never quite even: long slow swells in the mirror; and the pieces round a blow lie a hair aslant, each its own way.
  vec4 w1=folds(g,${fit(0.55)},wide_),w2=folds(g+9.,${fit(2.3)},wide_),blow=vec4(9.,0.,0.,1.),its=vec4(9.,0.,0.,0.);vec3 bend=vec3(w1.r-.5,0.,w1.g-.5)*.014+vec3(w2.r-.5,0.,w2.g-.5)*.0026;float there=0.;
  if(near_>0.){blow=blow_(g);blow.w=textureLod(glOut,g/${BLOWS.wide}.,0.).r;its=plate_(g);there=smoothstep(.40,.52,folds(g,${fit(0.041)},wide_).b)*near_;vec3 k=h3(ivec3(int(its.y*1000.),4,2))-.5;bend+=vec3(k.x,0.,k.y)*(k.z>.38?.075:.018)*smoothstep(.06,.012,px);if(blow.y>0.){k=h3(ivec3(int(blow.y*1000.),1,2))-.5;bend+=vec3(k.x,0.,k.y)*.075*(1.-.6*blow.w)*there;}
    vec2 c=floor(g/5.);vec3 l=h3(ivec3((ivec2(c)%${PERIOD / 5}+${PERIOD / 5})%${PERIOD / 5},77));vec2 r=g-(c+l.xy)*5.;float far=length(r);bend+=vec3(r.x,0.,r.y)/(far+1e-3)*cos(pow(far*3.,.8)*13.+4.*w2.b)*.085*step(.72,l.z)*smoothstep(1.7,.2,far)*smoothstep(.02,.004,px)*smoothstep(.35,.6,w1.b);}
  vec3 M=normalize(vec3(0.,1.,0.)+bend);if(dot(M,d)>-.004)M=normalize(M-d*(dot(M,d)+.004));float F=.04+.96*pow(1.-max(0.,-dot(M,d)),5.);vec3 up=reflect(d,M);up.y=abs(up.y);
  vec3 lit=mirrored(vec3(at.x,glMuch.z,at.z),out_*up,clamp(px*4.,0.,.7))*F,R=refract(d,M,1./1.5),T=vec3(1.-F),soak=vec3(.21,.165,.085),blue=mix(vec3(.10,.17,.62),vec3(1.),open_)*sun_;float down_=max(.05,-R.y),sunny=max(.34,sqrt(1.-(1.-S.y*S.y)/2.25));
  // The walls of the breaks that lie before the layers behind them: found first, from line to line.
  float hits[4];vec3 shine[4];int many=0;for(int i=0;i<4;i++){hits[i]=99.;shine[i]=vec3(0.);}
  if(px<.06){vec2 way=R.xz/down_+vec2(.36,-.27);float deep=2.6/max(.8,length(way)),before=0.;vec2 a=g;vec4 la=its;
    for(int i=1;i<=5&&many<2;i++){float f=deep*float(i)/5.;vec2 b=g+way*f;vec4 lb=plate_(b);if(lb.y!=la.y){float t=mix(before,f,clamp(abs(la.x)/max(1e-4,abs(la.x)+abs(lb.x)),0.,1.));t=meets(plate_(g+way*t).x,t,way);t=clamp(meets(plate_(g+way*t).x,t,way),before-.1*deep,f+.1*deep);vec2 e=g+way*t;float pair=la.y+lb.y,kept=step(.52,fract(pair*7.31));vec3 h=h3(ivec3(int(pair*1000.),3,1));vec4 r1=folds(e+vec2(t*1.7,-t*.8),${fit(1.1)},px),r2=folds(e+vec2(t*2.,t),${fit(4.3)},px);float ring=.5+.5*cos(length(vec3(e-h.xy*3.,t*1.4))*9.+3.*r1.g),torn=smoothstep(.42,.66,r1.r*.65+r2.r*.35)*smoothstep(.06,.02,px);
      t=max(t,.001);if(abs(plate_(e).x)>.03)kept=0.;hits[many]=t;shine[many]=vec3(.34,.42,.95)*(.16+.84*ring*ring*ring*ring)*exp(-soak*1.2*t/sunny)*1.2*torn*kept*.30;many++;}la=lb;a=b;before=f;}}
  if(there>0.&&blow.w<1.&&px<.02){vec2 way=R.xz/down_;float deep=(.62-.42*blow.w)*(.5+w1.a),before=0.;vec4 la=blow;for(int i=1;i<=4;i++){float f=deep*float(i)/4.;vec2 b=g+way*f;vec4 lb=blow_(b);if(lb.y!=la.y){float t=mix(before,f,clamp(abs(la.x)/max(1e-4,abs(la.x)+abs(lb.x)),0.,1.));t=meets(blow_(g+way*t).x,t,way);t=clamp(meets(blow_(g+way*t).x,t,way),before-.1*deep,f+.1*deep);vec2 e=g+way*t;if(abs(blow_(e).x)<.02&&t>0.){float ring=.35+.65*pow(.5+.5*cos(length(vec3(e-g,t))*34.+blow.w*60.+2.*folds(e+t,7.,px).r),2.);lit+=exp(-soak*t*2.)*vec3(.34,.42,.98)*blue*ring*(1.-t/deep)*.42*smoothstep(.02,.006,px)*there;}}la=lb;before=f;}}
  // Down past the layers, each of them a skin of colour, thick here and clear there.
  if(px<.11){float deeps[5];deeps[0]=.05;deeps[1]=.30;deeps[2]=.95;deeps[3]=2.4;deeps[4]=5.2;float before=0.;int seen_=0;
    for(int v=0;v<5;v++){float n=float(v),deep=deeps[v];for(int i=seen_;i<many;i++)if(hits[i]<deep){lit+=T*exp(-soak*(hits[i]-before)/down_)*shine[i]*blue;seen_=i+1;}T*=exp(-soak*(deep-before)/down_);before=deep;if(T.z<.02)break;vec2 q=g+R.xz/down_*deep;float w_=wide_*(1.+deep*.1);vec4 thick=folded(${leant(0.19, 0.4, -0.917)}*q+n*3.23,.19,w_);float body=smoothstep(.40,.62,thick.g*.70+thick.r*.30);
      float where_=layer(q,n,w_);vec3 c=band(where_,.0006+w_*.30);if(px<.02)c=mix(c,band(where_*9.7+n*.31,.004+w_*2.8),.42*smoothstep(.02,.004,px));c*=c;float hold=body*(.10+.76*smoothstep(.02,.20,bright(c)))*(v==0?.34:v==1?.7:1.);vec3 sunk=blue*exp(-soak*1.2*deep/sunny);lit+=T*pow(c,vec3(1.18))*(sunk*.98+.02)*hold;T*=1.-hold*.86;}
    lit+=T*vec3(.0012,.0022,.0085)*(.2+.8*open_);}
  // Where a break comes up it is a hair of light, and so is every crack of a blow.
  if(near_>0.){vec3 hair=vec3(.44,.52,1.)*blue*1.05+vec3(.004,.006,.018);float thin=px*.8/pow(flat_,.6);{float kept=step(.52,fract((its.y+its.z)*7.31))*smoothstep(.38,.62,w1.a*.65+w2.a*.35),wd=.003+.010*w2.g,l=abs(its.x);lit=mix(lit,hair,smoothstep(wd+thin,.0,l)*wd/(wd+thin)*kept*.8*near_);}
    if(blow.w<1.){float wd=.003+.011*w2.b*(1.-blow.w),l=abs(blow.x);lit=mix(lit,hair,smoothstep(wd+thin,.0,l)*wd/(wd+thin)*(.45+.55*w2.r)*.9*there);}}
  if(px>.02){vec3 far=broad(g,whole,wide_),own_=hue*mix(1.,bright(far)*6.,.55);far=mix(far,own_,.45)*(blue*.85+.012)*vec3(.82,.86,1.)*(1.-F);lit=mix(lit,far+skyward(out_*up,.5)*F,smoothstep(.02,.11,px));}
  return lit;}
`;
// Where on its square of the globe a point lies, in metres, as open/tiles.js counts it but never anew. (Which square: the one the middle of its piece lies in.)
const WHOLE = `vSpot=spot;{mat3 m=mat3(modelMatrix);vec3 q=normalize(modelMatrix[3].xyz+vec3(0.,globe,0.))*m,a=abs(q),p=normalize((modelMatrix*vec4(position,1.)).xyz+vec3(0.,globe,0.))*m;vec2 w;float f;if(a.z>=a.x&&a.z>=a.y){f=sign(q.z);w=vec2(p.x*f,p.y);f*=p.z;}else if(a.x>=a.y){f=sign(q.x);w=vec2(-p.z*f,p.y);f*=p.x;}else{f=sign(q.y);w=vec2(p.x,-p.z*f);f*=p.y;}vWhole=atan(w/f)*globe;}`;
/** Whether nothing at all covers the glass there: no green, no water, no snow. */
export const bareOn = (bars) => bars.life < 0.02 && bars.water < 0.1;
/**
 * The same ground as `material` (groundLook.js groundStuff or open/scene.js openStuff), of glass. `bare`: nothing grows there and no water stands, so that nothing of what is under the glass has to be drawn;
 * `open`: its points know where on the globe they lie (open/scene.js).
 */
export const glazed = (material, all, { bare = true, open = false } = {}) => {
  const own = material.onBeforeCompile, key = material.customProgramCacheKey, FLOOR = `{vec3 way_=vAt-cameraPosition;float off_=length(way_);way_/=off_;vec3 U_=normalize(vOut),A_=${open ? "vAlong" : "vec3(1.,0.,0.)"},B_=${open ? "vAcross" : "vec3(0.,0.,1.)"};A_=normalize(A_-U_*dot(A_,U_));B_=normalize(B_-U_*dot(B_,U_)-A_*dot(B_,A_));mat3 out_=mat3(A_,U_,B_);vec3 d_=normalize(vec3(dot(way_,A_),min(-.004,dot(way_,U_)),dot(way_,B_)));
  vec3 sun_=vec3(0.);float open_=0.;
  #if NUM_DIR_LIGHTS > 0
  sun_=directionalLights[0].color*.2;float lies_=max(dot(geometryNormal,directionalLights[0].direction),.002);open_=clamp(reflectedLight.directDiffuse.g/max(1e-6,directionalLights[0].color.g*lies_*RECIPROCAL_PI*material.diffuseColor.g),0.,1.);sun_*=.35+.65*smoothstep(0.,.35,dot(normalize(vOut),toSun));
  #endif
  vec3 glass_=lively(glassFloor(${open ? "vSpot,vWhole" : "vAt.xz,vAt.xz"},d_,vec3(dot(toSun,A_),dot(toSun,U_),dot(toSun,B_)),out_,vAt,off_,length(fwidth(way_))*.7,sun_+ambientLightColor*.05,open_,${open ? "vHue" : "band(.37,.2)"}),.72);outgoingLight=mix(outgoingLight,glass_,${bare ? "1." : "(1.-smoothstep(.05,.5,grow))*(1.-shore*step(-300.,sea))*(1.-white_)"});}`;
  material.onBeforeCompile = (s, renderer) => {
    const plain = s.fragmentShader; own(s, renderer); Object.assign(s.uniforms, all); const names = `varying vec3 vAt,vOut${open ? ",vHue,vAlong,vAcross;varying vec2 vSpot,vWhole;uniform float globe;" : ";"}`; if (open) s.vertexShader = swapped(s.vertexShader, [["varying vec2 vSpot;", "varying vec2 vSpot,vWhole;"], ["vSpot=spot;", WHOLE]]);
    if (bare) s.fragmentShader = plain.replace("#include <common>", `#include <common>\n${names}uniform sampler2D grain;${SKY}${FAR}${GLASS}${WET}`).replace("#include <color_fragment>", "diffuseColor.rgb=vec3(1.);").replace("#include <opaque_fragment>", `${FLOOR}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
    else s.fragmentShader = swapped(s.fragmentShader, [["void main() {", `${open ? "varying vec2 vWhole;" : ""}${GLASS}${WET}void main() {`], ["diffuseColor.rgb=c;", `float white_=${open ? "white" : "smoothstep(snow,snow+18.,vAt.y)"};diffuseColor.rgb=c;`], ["outgoingLight=seenFar(", `${FLOOR}outgoingLight=seenFar(`]]);
  };
  material.customProgramCacheKey = () => `${key()}-glass${bare ? "-bare" : ""}`; return material;
};
/** The land round a colony as its plan shows it (ground/scene.js), small and from above: bands, and the lines where it broke. It goes before what lies on the land there (water, green, snow). */
export const GLASS_PLAN = Object.freeze({
  head: `uniform sampler2D bands;
${NUMBERS}
${BANDS}
float n3(vec2 p,int k){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(ivec3(i,k)),hs(ivec3(i+ivec2(1,0),k)),f.x),mix(hs(ivec3(i+ivec2(0,1),k)),hs(ivec3(i+1,k)),f.x),f.y);}
float broke_(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2(x,y);float d=length(vec2(c)+.1+.8*h3(ivec3(i+c,3)).xy-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
vec3 plan_(vec2 g){vec2 q=mat2(.83,.56,-.56,.83)*g;float px=length(fwidth(g)),at=1.7*n3(q*.24+1.6*vec2(n3(q*.5,1),n3(q*.5,2)),3)+.45*n3(q*1.1,4)+.05*n3(q*5.,5);vec3 c=mix(band(at,.001+px*.5),band(at*7.,.004+px*3.),.35);c=pow(c,vec3(2.2))*vec3(.85,.72,.80);float l=broke_(g*.31+.02*vec2(n3(g*2.,6),n3(g*2.,7)));return mix(c,vec3(.34,.40,.86),smoothstep(.004+px*.4,.0,l)*.6*smoothstep(.42,.58,n3(g*.45,8)));}`,
  colour: "c=plan_(vAt.xz)*(.86+.28*ny*ny);",
});
