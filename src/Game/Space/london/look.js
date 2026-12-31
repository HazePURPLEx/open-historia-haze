/*! Open Historia — London: how its streets, its river and its night are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One way to draw for everything solid: colour and relief from the skins (scripts/space-age/london/skins.py), light from the lamps or worked out beforehand, rain on it, and what it mirrors. The numbers of what a thing is made of are those of forms.py.
import { DataArrayTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix4, RepeatWrapping, RGBAFormat, ShaderMaterial, Vector2, Vector3, Vector4 } from "three";

export const MADE = Object.fromEntries("PAINT STOCK RED RENDER ASPHALT SLAB SLATE BOARDS TILE PLASTER GRANITE METAL SIGN PRINT GLOW PANES GLASS ROAD CLOTH FLOOD".split(" ").map((name, n) => [name, n]));
const WIDE = [1, 1.8, 1.8, 3, 2, 2.4, 2, 1.6, 1.2, 2.5, 1.6], DEEP = [0, .011, .011, .006, .007, .007, .008, .004, .002, .004, .0012], LAMPS = 12;

/** What all of it shares. */
export const createShared = () => ({
  eye: { value: new Vector3() }, seconds: { value: 0 }, raw: { value: 0 }, over: { value: -1e4 }, plane: { value: 0 }, dots: { value: new Vector2(1, 1) }, rain: { value: 1 }, stands: { value: 0 }, live: { value: 1 },
  lampAt: { value: Array.from({ length: LAMPS }, () => new Vector4(0, -1e4, 0, 0)) }, lampHue: { value: Array.from({ length: LAMPS }, () => new Vector3()) }, fireWay: { value: Array.from({ length: 3 }, () => new Vector3(0, 1, 0)) }, fireHue: { value: Array.from({ length: 3 }, () => new Vector3()) },
  shadeA: { value: null }, shadeB: { value: null }, shadeAs: { value: new Matrix4() }, shadeBs: { value: new Matrix4() }, shades: { value: 0 }, skins: { value: null }, grain: { value: null }, mirror: { value: null }, river: { value: null }, around: { value: null }, probed: { value: 0 },
  ringAt: { value: new Vector4(0, -1e4, 0, 0) }, above: { value: new Vector3(.034, .038, .050) }, below: { value: new Vector3(.018, .016, .015) }, haze: { value: new Vector3(.040, .037, .041) }, thick: { value: 1 / 820 }, foot: { value: -6 },
});

export const HEAD = `precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform vec3 eye,above,below,haze,fireWay[3],fireHue[3],lampHue[${LAMPS}];uniform vec4 lampAt[${LAMPS}],ringAt;uniform vec2 dots;uniform float foot,seconds,raw,over,plane,rain,live,shades,probed,thick;uniform mat4 shadeAs,shadeBs;
uniform sampler2DArray skins;uniform sampler2D grain,mirror,river;uniform highp samplerCube around;uniform sampler2DShadow shadeA,shadeB;
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float hash_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 press(vec3 c){if(!(c.r+c.g+c.b<1e6))c=vec3(0.);c=clamp(c,0.,400.);return raw>.5?min(c,vec3(60.)):c/(1.+.4*max(c.r,max(c.g,c.b)));}
vec3 open_(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
vec3 hazed(vec3 c,vec3 p){float d=length(p-eye),k=1.-exp(-d*thick);vec3 h=haze;vec3 v=(p-eye)/max(d,1e-3);for(int i=0;i<3;i++)h+=fireHue[i]*.10*pow(max(dot(v,fireWay[i]),0.),6.);return mix(c,h,k);}
vec3 seen(vec3 r,float rough){return probed>.5?textureLod(around,r,rough*5.5).rgb:above*mix(.6,1.6,smoothstep(-.3,.5,r.y));}
`;
const VERTEX = `attribute vec4 way,dye,light;attribute vec2 on;attribute float mat;varying vec3 vAt,vWay,vLight;varying vec4 vDye;varying vec2 vOn;varying float vMat,vWet;
void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;vAt=p;vWay=mat3(modelMatrix)*way.xyz;vMat=mat;vDye=vec4(dye.rgb*dye.rgb,abs(way.w));vWet=dye.a;vec3 l=light.rgb*light.a*8.;vLight=l*l;vOn=on;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const BODY = `${HEAD}varying vec3 vAt,vWay,vLight;varying vec4 vDye;varying vec2 vOn;varying float vMat,vWet;
const float WIDE[11]=float[11](${WIDE.map((v) => v.toFixed(2)).join()});const float DEEP[11]=float[11](${DEEP.map((v) => v.toFixed(4)).join()});
float shade(sampler2DShadow s,mat4 m,vec3 p,vec3 n){vec4 q=m*vec4(p+n*.02,1.);q.xyz/=q.w;if(q.w<0.||q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),t=0.;for(int i=0;i<6;i++){float r=.0016*sqrt((float(i)+.5)/6.),b=a+float(i)*2.39996;t+=texture(s,vec3(q.xy+vec2(cos(b),sin(b))*r,q.z-.0006));}return t/6.;}
float shine_(vec3 n,vec3 v,vec3 l,float a){vec3 h=normalize(v+l);float nh=max(dot(n,h),0.),a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(12.566*d*d*max(.12,max(dot(l,h),0.)*max(dot(l,h),0.)*(a+.5)))*max(dot(n,l),0.);}
void lit(vec3 p,vec3 n,vec3 g,vec3 v,float a,float through,out vec3 soft_,out vec3 hard){soft_=vec3(0.);hard=vec3(0.);float A=shades>.5?shade(shadeA,shadeAs,p,g):1.,B=shades>1.5?shade(shadeB,shadeBs,p,g):1.;
for(int i=0;i<${LAMPS};i++){if(lampAt[i].w<=0.)continue;vec3 l=lampAt[i].xyz-p;float d2=dot(l,l);l/=sqrt(d2);float e=lampAt[i].w/(d2+.05)*smoothstep(1.,.6,d2/3600.);if(i==0)e*=A;if(i==1)e*=B;/* (A street lamp's head throws its light down.) */e*=smoothstep(-.05,.45,l.y);float nl=dot(n,l);soft_+=lampHue[i]*e*(max(nl,0.)+through*max(-nl,0.));hard+=lampHue[i]*e*shine_(n,v,l,a);}
for(int i=0;i<3;i++){float nl=dot(n,fireWay[i]);soft_+=fireHue[i]*(max(nl,0.)+through*max(-nl,0.));hard+=fireHue[i]*shine_(n,v,fireWay[i],max(a,.12));}
if(ringAt.w>0.){vec3 l=ringAt.xyz-p;float d2=dot(l,l);l/=sqrt(d2);float e=ringAt.w/(d2+.0006);soft_+=vec3(.05,.42,1.)*e*max(dot(n,l),0.);hard+=vec3(.05,.42,1.)*e*shine_(n,v,l,a);}}
/* Windows of houses across the water: panes in frames, a room behind each, and on this night many of them lit. */
vec3 panes(vec3 n,vec3 look,float kind,vec3 thrown){float o=step(kind,.9),st=step(.9,kind)*step(kind,.97);vec2 cell=mix(mix(vec2(2.3,3.2),vec2(3.1,4.3),st),vec2(1.5,3.7),o),p=vOn/cell,w=fwidth(p),f=fract(p),id=floor(p);float h=hash_(floor(vDye.rg*97.));vec2 room=vec2(floor(id.x/mix(1.,4.,o)),id.y)+h*31.;float a=hash_(room),b=hash_(id+3.7+h),fl=hash_(vec2(id.y,7.)+h*13.),much=hash_(room+21.3),off=smoothstep(.5,2.,max(w.x,w.y));
float on_=mix(step(.74,a),max(step(.86,a),step(.90,fl)*step(.12,b)),o);vec3 hue=mix(mix(vec3(1.,.47,.17),vec3(1.,.66,.34),much),mix(vec3(1.,.74,.48),vec3(.82,.95,1.),step(.65,much)),o);
vec2 lo=mix(vec2(.27,.24),vec2(.05,.16),o),hi=mix(vec2(.73,.80),vec2(.95,.96),o);if(st>.5){hi.y=.70+.10*sqrt(max(0.,1.-pow((f.x-.5)/.23,2.)));}vec2 in_=smoothstep(lo-w,lo+w,f)*(1.-smoothstep(hi-w,hi+w,f));float pane=mix(in_.x*in_.y,mix(.28,.72,o),off);
float near_=1.-smoothstep(.35,.9,max(w.x,w.y));vec3 T=normalize(cross(vec3(0.,1.,0.),n));float into=max(-dot(look,n),.08);vec2 go=vec2(dot(look,T)*sign(dot(dFdx(vAt),T)*dFdx(vOn.x)+dot(dFdy(vAt),T)*dFdy(vOn.x)),look.y)/into;
/* (The pane stands back in the wall: from the side one sees the stone of its frame.) */float back_=mix(mix(.16,.30,st),.10,o)*near_;vec2 in3=f+go*back_/cell;float deep=step(lo.x,in3.x)*step(in3.x,hi.x)*step(lo.y,in3.y)*step(in3.y,hi.y);
/* (And behind it a room: floor, ceiling, walls and what stands there, found by following the look inwards.) */vec2 size=vec2(cell.x*mix(1.,4.,o),cell.y),at0=vec2(fract((p.x)/mix(1.,4.,o))*size.x,in3.y*cell.y);float far1=4.2;vec2 t2=vec2(go.x>0.?(size.x-at0.x)/max(go.x,1e-3):at0.x/max(-go.x,1e-3),go.y>0.?(size.y-at0.y)/max(go.y,1e-3):at0.y/max(-go.y,1e-3));float t3=min(far1,min(t2.x,t2.y));vec3 q3=vec3(at0+go*t3,t3);vec3 rm=vec3(.75+.25*hash_(room*1.7),.70+.25*hash_(room*2.3),.62+.3*hash_(room*3.1));float bright_=t3>=far1?.62+.25*q3.y/size.y:t2.y<t2.x?(go.y>0.?1.05:.30):.55;
if(t3>=far1){vec2 c2=q3.xy/size;float g2=hash_(floor(c2*vec2(5.,1.))+room*5.);bright_*=c2.y<.22+.26*g2&&g2>.25?.28:1.;bright_*=abs(c2.x-.3-.4*much)<.09&&abs(c2.y-.58)<.12?.5:1.;}
if(go.y>0.&&t2.y<t2.x&&t3<far1&&o>.5)bright_+=5.*step(.38,fract(q3.x/1.6))*step(abs(fract(q3.z/1.8)-.5),.10);bright_/=1.+q3.z*.10;vec3 roomy=rm*bright_;float plain_=mix(.55+.45*(f.y-lo.y)/(hi.y-lo.y),.62,off);
float strong=on_*(.10+1.0*much*much);vec3 lit3=hue*mix(strong*plain_,mix(.10,.085,o),off);lit3=mix(lit3,hue*strong*roomy*1.25,near_);if(o<.5){float bar=min(abs(in3.x-.5),abs(in3.y-.5))/max(max(w.x,w.y),.012);lit3*=mix(1.,.20+.80*smoothstep(.6,1.4,bar),near_);/* (Curtains, drawn a little or almost shut.) */float cur=.16+.8*b*step(.45,b);float inside=abs(in3.x-.5)/(hi.x-.5);if(inside>1.-cur)lit3=mix(lit3,hue*strong*(.42+.18*sin(in3.x*120.))*mix(vec3(.9,.55,.4),vec3(.55,.6,.75),hash_(room+3.)),near_);}
vec3 r=reflect(look,n),glass=above*1.1+haze*.5*smoothstep(-.1,.4,r.y)+lit3;for(int i=0;i<3;i++)glass+=fireHue[i]*(.20*pow(max(dot(r,fireWay[i]),0.),16.)+.012);
float up=vAt.y-foot;vec3 street=vec3(1.,.66,.38)*.20*exp(-max(up,0.)/6.5);float rel=1.;/* (Piers and string courses, with their shade.) */if(o<.5){float pier=fract(vOn.x/(cell.x*3.)),e1=smoothstep(.0,.012,pier)*smoothstep(.10,.088,pier);rel=mix(1.,.80,(1.-e1)*near_)*mix(1.,.72,smoothstep(.135,.10,pier)*step(.10,pier)*near_);float c3=f.y;rel*=mix(1.,.62,smoothstep(.10,.06,c3)*step(.045,c3)*near_)*mix(1.,1.25,smoothstep(.045,.03,c3)*near_);/* (Its sill.) */rel*=mix(1.,1.35,step(abs(f.x-.5),.27)*step(abs(f.y-lo.y+.022),.018)*near_);}
vec4 dirt=texture2D(grain,vec2(vOn.x*.09,vOn.y*.035)+h);vec3 wall=vDye.rgb*(above*1.3+below+street+thrown)*rel*(.72+.5*dirt.r);glass=mix(wall*.55,glass,mix(1.,deep,near_));
/* (Shops and doors at its foot.) */if(up<4.2&&up>.3){vec2 q=vec2(vOn.x/4.6,(up-.3)/3.6);float s=hash_(vec2(floor(q.x),h));float in2=smoothstep(.05,.08,fract(q.x))*smoothstep(.95,.92,fract(q.x))*step(.12,q.y)*step(q.y,.82);glass=mix(glass,mix(vec3(1.,.62,.30),vec3(.9,.95,1.),step(.7,s))*step(.45,s)*(.12+.4*fract(s*7.))*(.5+.5*q.y),.85);pane=in2;}
return mix(wall,glass,pane);}
void main(){if(vAt.y<over)discard;vec3 look=normalize(vAt-eye),g=normalize(vWay);if(dot(g,look)>0.)g=-g;int m=int(vMat+.5);vec3 n=g,dye=vDye.rgb;float rough=vDye.a,wet=vWet*rain,off=length(vAt-eye),h=.5;
if(m==${MADE.GLOW}){gl_FragColor=vec4(press(hazed(vLight,vAt)),1.);return;}
if(m==${MADE.FLOOD}){vec4 q=texture2D(grain,vAt.xy*.21+vAt.z*.13);vec3 c=vLight*(.80+.4*q.r)+dye*above*1.5;gl_FragColor=vec4(press(hazed(c,vAt)),1.);return;}
if(m==${MADE.PANES}){vec3 c=panes(g,look,vDye.a,vLight);gl_FragColor=vec4(press(hazed(c,vAt)),1.);return;}
int skin=m==${MADE.ROAD}?4:m<=10?m:0;bool ground=(m==${MADE.ROAD}||m==${MADE.SLAB})&&g.y>.9&&abs(vAt.y-plane)<.4;
if(skin>0){vec3 at=vec3(vOn/WIDE[skin],float(skin-1));vec2 dx=dFdx(at.xy),dy=dFdy(at.xy);vec4 s=textureGrad(skins,at,dx,dy);dye*=pow(s.rgb*2.,vec3(1.35));h=s.a;float near_=smoothstep(26.,3.,off);
if(near_>0.){float e=1.5/1024.;float hx=textureGrad(skins,at+vec3(e,0.,0.),dx,dy).a-h,hy=textureGrad(skins,at+vec3(0.,e,0.),dx,dy).a-h;vec3 px=dFdx(vAt),py=dFdy(vAt);vec2 ux=dFdx(vOn),uy=dFdy(vOn);float det=ux.x*uy.y-ux.y*uy.x;vec3 T=normalize((px*uy.y-py*ux.y)*sign(det)+1e-9),B=normalize((py*ux.x-px*uy.x)*sign(det)+1e-9);float k=DEEP[skin]/(e*WIDE[skin])*near_;n=normalize(g-(T*hx+B*hy)*min(k,2.5));}}
vec4 fine=texture2D(grain,vAt.xz*.9+vAt.y*vec2(.61,.37)),wide=texture2D(grain,vAt.xz*.071);
/* Rain: what soaks it up gets darker, everything gets smoother, and in the low places it stands. */
float soak=m==${MADE.METAL}||m==${MADE.PAINT}||m==${MADE.GLASS}?.12:m==${MADE.CLOTH}?.45:.62;dye*=1.-soak*wet*(m==${MADE.GRANITE}?.7:1.);if(ground)dye*=1.-.35*wet;float film_=wet*(.55+.45*smoothstep(-.2,.6,g.y));rough=mix(rough,max(.10,rough*.42),film_);
if(!ground&&wet>.1&&off<9.&&(m==0||m>=11)){/* (Drops that sit on it.) */vec2 q=abs(g.y)>.6?vAt.xz:abs(g.x)>abs(g.z)?vAt.zy:vAt.xy;vec2 c=q*95.,id=floor(c),f=fract(c)-.5;float k=hash_(id);vec2 o=vec2(hash_(id+7.),hash_(id+13.))-.5;float r=.10+.28*k*k,d=length(f-o*.45);if(k>.45&&d<r&&fwidth(c.x)+fwidth(c.y)<1.2){vec3 a=abs(g.y)>.6?vec3((f-o*.45).x,0.,(f-o*.45).y):abs(g.x)>abs(g.z)?vec3(0.,(f-o*.45).y,(f-o*.45).x):vec3((f-o*.45),0.);n=normalize(n+a/r*.9*smoothstep(9.,4.,off));rough=.05;}}
vec3 v=-look,soft_,hard;
if(ground){float low=smoothstep(.33,.47,wide.r*.62+wide.g*.30+fine.r*.10-h*.10+(m==${MADE.ROAD}?.03:-.015)),pool=low*wet;
/* (Rings where drops have met the water.) */vec2 ring=vec2(0.);if(off<16.){for(int k=0;k<3;k++){float s=k==0?.23:k==1?.37:.55;vec2 c=vAt.xz/s+float(k)*3.7,id=floor(c),f=fract(c)-.5;float t=fract(hash_(id+float(k))+seconds*(1.1+.5*hash_(id+4.))),a=hash_(id+floor(seconds*(1.1+.5*hash_(id+4.))+hash_(id+float(k)))+9.);vec2 q=f-(vec2(a,fract(a*17.))-.5)*.4;float d=length(q),w=d-t*.32;ring+=q/max(d,1e-3)*sin(w*95.)*exp(-w*w*900.)*(1.-t)*(1.-t);}ring*=smoothstep(16.,7.,off);}
vec3 flat_=normalize(vec3((fine.ba-.5)*.012,1.).xzy+vec3(ring.x,0.,ring.y)*.22);n=normalize(mix(n,flat_,pool)+vec3(ring.x,0.,ring.y)*.07*(1.-pool));rough=mix(max(.24,rough*.9),.03,pool);dye*=mix(1.,.62,pool);
lit(vAt,n,g,v,max(rough,.16),0.,soft_,hard);vec3 base=dye*(soft_+mix(below,above,.5+.5*n.y)+(1.-live)*vLight);
/* What it mirrors is drawn out towards him, the more the rougher it is. */
vec2 u=gl_FragCoord.xy/dots,lean=vec2(n.x,-n.z)*mix(.35,.9,pool)*vec2(.55,.8);lean.y+=0.;lean=clamp(lean,-.12,.12);float long_=mix(.055+.16*rough,.004,pool),lod=mix(1.6+rough*4.,.4,pool);vec3 s=vec3(0.);float sum=0.;for(int i=-4;i<=4;i++){float k=float(i)/4.,q=exp(-k*k*1.8);vec2 a=u+lean+vec2(k*.004*rough*hash_(gl_FragCoord.xy+float(i)),k*long_);s+=min(open_(textureLod(mirror,clamp(vec2(a.x,1.-a.y),.003,.997),lod).rgb),vec3(9.))*q;sum+=q;}s/=sum;
float nv=clamp(dot(v,n),0.,1.),F=.022+.978*pow(1.-nv,5.);F=mix(.050+.70*pow(1.-nv,3.6),.03+.97*pow(1.-nv,4.4),pool)*wet;vec3 c=base*(1.-F)+s*F+hard*.045*(1.-pool*.7);gl_FragColor=vec4(press(hazed(c,vAt)),1.);return;}
if(m==${MADE.CLOTH}){vec2 w=vOn*900.;float t=.5+.5*sin(w.x)*sin(w.y);dye*=mix(1.,.8+.4*t,smoothstep(2.2,.6,max(fwidth(w.x),fwidth(w.y))));}
float a=max(.05,rough*rough);lit(vAt,n,g,v,a,m==${MADE.CLOTH}?.30:0.,soft_,hard);vec3 amb=mix(below,above,.5+.5*n.y)+(1.-live)*vLight;float nv=clamp(dot(v,n),0.,1.),F=.04+.96*pow(1.-nv,5.)*(1.-rough*.8);vec3 r=reflect(look,n),c;
if(m==${MADE.METAL}){c=dye*(hard*1.+seen(r,rough)*(.75+.5*pow(1.-nv,4.)))+dye*soft_*.10*rough;}
else{c=dye*(soft_+amb)+hard*.04+seen(r,rough)*F*mix(.35,1.,max(wet,1.-rough));}
gl_FragColor=vec4(press(hazed(c,vAt)),1.);}`;
export const createSolid = (all) => new ShaderMaterial({ side: 2, toneMapped: false, vertexShader: VERTEX, fragmentShader: BODY, uniforms: all });

/** Even noise that repeats, four of it: made once, from nothing. */
export const createGrain = (N = 256) => {
  let seed = 9; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, data = new Uint8Array(N * N * 4), soft = (t) => t * t * (3 - 2 * t);
  for (let c = 0; c < 4; c += 1) { const sum = new Float32Array(N * N); for (const [cells, strong] of [[8, 1], [16, .6], [32, .36], [64, .22], [128, .13]]) { const grid = Float32Array.from({ length: cells * cells }, go), k = cells / N; for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) { const u = x * k, v = y * k, i = Math.floor(u), j = Math.floor(v), a = soft(u - i), b = soft(v - j), at = (p, q) => grid[(q % cells) * cells + (p % cells)]; sum[y * N + x] += strong * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b); } }
    const order = Float32Array.from(sum).sort(), low = order[Math.floor(N * N * .01)], high = order[Math.floor(N * N * .99)]; for (let i = 0; i < N * N; i += 1) data[i * 4 + c] = Math.max(0, Math.min(255, ((sum[i] - low) / (high - low)) * 255)); }
  const t = new DataTexture(data, N, N, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
};
/** The skins, colour and height together, one layer for each. */
export const loadSkins = async (base) => {
  const read = async (name) => { const picture = await createImageBitmap(await (await fetch(`${base}${name}`)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }), { width: w, height: h } = picture, canvas = new OffscreenCanvas(w, h), ctx = canvas.getContext("2d", { willReadFrequently: true }); ctx.drawImage(picture, 0, 0); picture.close(); return ctx.getImageData(0, 0, w, h); };
  const [colour, relief] = await Promise.all([read("skins.webp"), read("relief.webp")]), data = new Uint8Array(colour.data.buffer), w = colour.width; for (let i = 0; i < data.length; i += 4) data[i + 3] = relief.data[i];
  const t = new DataArrayTexture(data, w, w, colour.height / w); t.format = RGBAFormat; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
};
