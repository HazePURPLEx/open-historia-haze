/*! Open Historia — made worlds: what the high graphics add to every material © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pieces of shader that only stand in a program while `FINE` is set (scene.js `graphics("high")`): the shade of far towers, the light and the reflections of what stands around,
// polished stone, metal, glass one sees through and rooms behind the windows. With low graphics none of it is compiled. film.js turns the light into colours afterwards.
import { ShaderChunk, ShaderMaterial } from "three";

/** What these pieces ask for, beside what every world has: far.js and film.js fill it in. */
export const fineOf = () => ({ mfShade: { value: null }, mfInto: { value: null }, mfCity: { value: null }, mfMirror: { value: null }, mfDots: { value: null }, mfSun: { value: 1 }, mfDim: { value: 1 } });
/** Before anything else in a program: is a far tower between here and the sun? Nine soft looks into the wide picture. */
export const FINE_HEAD = `
#ifdef FINE
uniform highp sampler2DShadow mfShade;uniform mat4 mfInto;uniform highp samplerCube mfCity;uniform float mfSun,mfDim;float mfLit=1.;
float mfFar(vec3 at,vec3 n){vec3 p=(mfInto*vec4(at+n*1.6,1.)).xyz;if(p.x<.004||p.y<.004||p.x>.996||p.y>.996||p.z>1.)return 1.;vec2 t=vec2(1.7/4096.);float s=texture(mfShade,p)*2.;s+=texture(mfShade,p+vec3(t.x,0.,0.))+texture(mfShade,p-vec3(t.x,0.,0.))+texture(mfShade,p+vec3(0.,t.y,0.))+texture(mfShade,p-vec3(0.,t.y,0.));s+=(texture(mfShade,p+vec3(t,0.))+texture(mfShade,p-vec3(t,0.))+texture(mfShade,p+vec3(t.x,-t.y,0.))+texture(mfShade,p+vec3(-t.x,t.y,0.)))*.5;float e=max(abs(p.x-.5),abs(p.y-.5));return mix(s*.125,1.,smoothstep(.44,.49,e));}
vec3 mfSeen(vec3 r,float rough){return textureLod(mfCity,r,rough*6.).rgb;}
#endif`;
/** Three's own list of lights, with the first (the sun) kept back where a far tower stands before it. */
export const fineLights = (at) => ShaderChunk.lights_fragment_begin.replace("RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_RECT", "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_RECT").replace(/(vDirectionalShadowCoord\[ i \] \) : 1\.0;)/, `$1\n#ifdef FINE\n#if UNROLLED_LOOP_INDEX == 0\nmfLit=dot(directLight.color,vec3(1.))/max(dot(directionalLight.color,vec3(1.)),.001);if(mfLit>.004){float far_=mfFar(${at},inverseTransformDirection(normal,viewMatrix));mfLit*=far_;directLight.color*=far_;}\n#endif\n#endif`);
/** The light that comes from all around: what the city, the sky and the sea send there. */
export const fineAround = (diffuse) => `\n#ifdef FINE\n{vec3 n_=inverseTransformDirection(normal,viewMatrix);reflectedLight.indirectDiffuse+=${diffuse}*(mfSeen(n_,.93)*.55+mfSeen(vec3(n_.x,abs(n_.y)*.5+.5,n_.z),1.)*.18);}\n#endif\n`;

// What a surface throws back: the city around it, as sharp as it is smooth, and the sun. `F0`: how much it does head on.
export const SHEEN = `
#ifdef FINE
vec3 sheen(vec3 n,vec3 v,vec3 F0,float rough){float nv=clamp(-dot(n,v),.03,1.);vec3 r=reflect(v,n),F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.),h=normalize(toSun-v);float a=max(rough*rough,.003),a2=a*a,nh=max(dot(n,h),0.),d=nh*nh*(a2-1.)+1.,nl=max(dot(n,toSun),0.);return mfSeen(r,rough)*F+sunlit*mfSun*mfLit*nl*min(a2/(3.1416*d*d)*.25/mix(max(nl*nv,.02),1.,a),24.)*F;}
// (Slabs of polished stone, 2.4 by 1.2, each a little of its own: its colour, how it leans and how smooth it is.)
void slabs(vec3 at,vec4 s,inout vec3 c,out vec3 lean,out float rough){vec2 g=at.xz/vec2(2.4,1.2);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g),w=fwidth(g);float n=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5),m=fract(n*57.31);vec2 j=min(f,1.-f)*vec2(2.4,1.2);float px=max(w.x*2.4,w.y*1.2),seam=1.-smoothstep(.004,.010+px,min(j.x,j.y)),near=smoothstep(.55,.06,px);
vec4 vein=texture2D(grain,at.xz*.31+n*7.),fleck=texture2D(grain,at.xz*2.7+m*5.);c*=mix(1.,.90+.17*n,near)*(1.+.12*(vein.r-.5))*(1.+.22*(fleck.g-.5)*smoothstep(.10,.01,px))*(1.+s.b*.35*near);c=mix(c,c*vec3(1.03,1.,.95),step(.8,m)*near);c*=1.-.55*seam*near*min(1.,.02/max(px,.004)+.25);
lean=vec3((n-.5)*.006+(vein.b-.5)*.012,0.,(m-.5)*.006+(vein.a-.5)*.012)*near;rough=mix(.30,.20+.16*m+.22*(vein.g-.5)+.10*(fleck.g-.5),near)+.4*seam*near;}
// (A room behind each pane: floor, ceiling with its lights, walls, a blind here and there. \`q\`: where on the wall, in panes and storeys; \`d\`: the look, the same way, and inwards.)
vec3 rooms(vec2 q,vec3 d,float own,float lamps_){vec2 id=floor(q),p=fract(q);float n=fract(sin(dot(id,vec2(12.9898,78.233))+own*91.)*43758.5),m=fract(n*71.7),deep=.7+.9*m;vec3 t=vec3((step(0.,d.x)-p.x)/(abs(d.x)<1e-4?1e-4:d.x),(step(0.,d.y)-p.y)/(abs(d.y)<1e-4?1e-4:d.y),deep/max(d.z,.02));float k=min(t.x,min(t.y,t.z));vec3 h=vec3(p,0.)+d*k;float in_=h.z/deep,on_=step(.45,m);vec3 wall=mix(vec3(.62,.60,.55),mix(vec3(.30,.52,.54),vec3(.66,.50,.34),step(.5,fract(n*13.))),.55*step(.4,fract(n*31.))),c;
if(k==t.y)c=d.y>0.?wall*.8+vec3(1.,.86,.66)*(1.1+2.4*lamps_)*on_*step(abs(fract(h.x*2.)-.5),.17)*step(abs(fract(h.z*2.5)-.5),.30):mix(vec3(.34,.30,.26),vec3(.52,.50,.47),step(.5,fract(n*7.)));else if(k==t.z){c=wall;c*=1.-.6*step(abs(h.x-.3-.4*n),.10)*step(h.y,.62);c=mix(c,vec3(.14,.42,.44),step(abs(h.x-.7+.3*m),.13)*step(abs(h.y-.55),.17));}else c=wall*.86;
float day=mix(.85,.16,smoothstep(0.,.8,in_));c*=day+on_*(.30+.9*lamps_);c*=.55+.45*smoothstep(0.,.10,min(h.y,1.-h.y));float blind=step(1.-.75*fract(n*23.)*step(.68,fract(n*5.)),p.y);return mix(c,vec3(.66,.66,.62)*(.75+.25*step(.5,fract(p.y*14.))),blind*.9);}
#endif`;

/** What far.js draws the whole city with, for reflections: as plain as it can be. Everything a reflection still shows is there: windows, light, sun and shade, the air. */
export const farLook = (all, { set, turned, put, air }) => new ShaderMaterial({
  side: 2, uniforms: { ...all, over: { value: -1e4 } }, vertexShader: `${set}attribute vec3 dye;attribute vec4 stuff;varying vec3 vAt,vDye,vN;varying vec4 vStuff;varying float vWide;uniform float seconds,wind;void main(){vec3 transformed=position,n=normal;${turned}n=normalize(n/vec3(sizes.x,sizes.y,sizes.x));vN=vec3(ca_*n.x-sa_*n.z,n.y,sa_*n.x+ca_*n.z);${put}vAt=transformed;vDye=dye*dye*(stuff.x>2.5?dyes.rgb:vec3(1.));vStuff=vec4(stuff.xyz,dyes.w);vWide=sizes.x;gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}`,
  fragmentShader: `precision highp float;varying vec3 vAt,vDye,vN;varying vec4 vStuff;varying float vWide;uniform float over,mfSun,lamps;uniform highp sampler2DShadow mfShade;uniform mat4 mfInto;${air}
  void main(){if(vAt.y<over)discard;vec3 look=normalize(vAt-eye),N=normalize(vN);if(dot(N,look)>0.)N=-N;float kind=floor(vStuff.x+.5),s_=floor(vStuff.z+.5);vec3 p=(mfInto*vec4(vAt+N*2.5,1.)).xyz;float lit=p.x<.01||p.y<.01||p.x>.99||p.y>.99?1.:texture(mfShade,p);
  vec3 light=sunlit*mfSun*max(dot(N,toSun),0.)*lit*.3183+mix(milk*.5+rim*.12,mix(rim,top,.35),N.y*.5+.5)*.62,c=vDye*light,r=reflect(look,N);r.y=abs(r.y);vec3 glass=skyAt(r)*(.12+.75*pow(1.-abs(dot(N,look)),3.))+vec3(.02,.10,.11)*light+sunlit*pow(max(dot(r,toSun),0.),90.)*lit*2.;
  if(kind==10.){float x=vStuff.y*vWide/6.,y=vAt.y/4.4,open_=s_<.5?smoothstep(.40,.52,texture2D(grain,vec2(vStuff.y*.11+vStuff.w*3.7,vAt.y*.0016+vStuff.w)).r+.10*sin(vAt.y*.021+vStuff.w*40.)):s_==2.?0.:1.;float px=fwidth(y),band=mix(smoothstep(.1,.25,fract(y)),s_<.5?.62:.93,smoothstep(.2,.6,px));c=mix(c,glass,open_*band);}else if(kind==1.)c=mix(glass,vDye*light,.25);else if(kind==11.||kind==2.)c=vDye*mix(1.5,3.4,lamps);else if(kind==13.)c=vDye*(skyAt(r)*.8+sunlit*mfSun*pow(max(dot(r,toSun),0.),14.)*lit*.5);
  gl_FragColor=vec4(hazed(c,vAt)*thick.z,1.);}`,
});
/** The same, only how far from the sun. */
export const farDepth = (all, { set, turned, put }) => new ShaderMaterial({ side: 2, uniforms: all, vertexShader: `${set}attribute vec4 stuff;uniform float seconds,wind;void main(){vec3 transformed=position;${turned}${put}gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.);}`, fragmentShader: "void main(){gl_FragColor=vec4(1.);}" });
/** What lies under all of it, to the horizon, in a reflection: the sea, or the ground's own colour. */
export const belowLook = (all, air, ground) => new ShaderMaterial({ side: 2, uniforms: { ...all, ground: { value: ground } }, vertexShader: "varying vec3 vAt;void main(){vAt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}", fragmentShader: `precision highp float;varying vec3 vAt;uniform vec3 ground;${air}void main(){vec3 v=normalize(vAt-eye);float f=.03+.97*pow(1.-abs(v.y),5.);vec3 c=mix(ground,skyAt(vec3(v.x,abs(v.y),v.z)),min(f,.8));gl_FragColor=vec4(hazed(c,vAt)*thick.z,1.);}` });
