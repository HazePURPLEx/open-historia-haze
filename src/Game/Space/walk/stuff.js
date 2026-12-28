/*! Open Historia — what a city is made of, drawn close © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One material for all that is built: each point says what it is made of (shapes.js KIND) and this works out its colour, its roughness and the small bumps on
// it from where it is. No picture is fetched. Light and shadow are three.js's own. Behind a window there is a room, worked out from the way he looks: a
// back wall, a floor, a lit ceiling, a blind. Nothing stands there.
import { CustomBlending, DataTexture, DoubleSide, FrontSide, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, RepeatWrapping, RGBAFormat } from "three";
import { NOISE, noiseNumbers } from "../ground/numbers.js";
import { FAR, SKY } from "./air.js";
import { FLOOR, GROUND_FLOOR } from "./plan.js";

/** Smooth noise that repeats: coarse, fine, and which way the fine one rises, for bumps. */
export const createGrain = () => {
  const work = noiseNumbers(); let made; do made = work.next(); while (!made.done); const from = made.value, n = NOISE, data = new Uint8Array(n * n * 4), at = (x, y) => from[(((y + n) % n) * n + ((x + n) % n)) * 2 + 1];
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) { const o = y * n + x; data[o * 4] = from[o * 2]; data[o * 4 + 1] = from[o * 2 + 1]; data[o * 4 + 2] = Math.max(0, Math.min(255, 128 + (at(x + 1, y) - at(x - 1, y)) * 3)); data[o * 4 + 3] = Math.max(0, Math.min(255, 128 + (at(x, y + 1) - at(x, y - 1)) * 3)); }
  const t = new DataTexture(data, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
};

const HEAD = `varying vec3 vAt;varying vec3 vOut;varying vec4 vStuff;varying vec3 vTint;uniform sampler2D grain;uniform vec3 soil;uniform float sandy,indoors,lamps;${SKY}${FAR}
float dice(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float line(float x,float w){float d=fwidth(x)*.75;return smoothstep(w+d,w-d,abs(x))*min(1.,w*2./max(d,.0001));}
// A room seen through a wall: p is where on the opening, big its size, d the way he looks (right, up, in).
vec3 room(vec2 p,vec3 big,vec3 d,float luck){vec3 t=vec3(((d.x>0.?big.x:0.)-p.x)/(abs(d.x)<1e-4?1e-4:d.x),((d.y>0.?big.y:0.)-p.y)/(abs(d.y)<1e-4?1e-4:d.y),big.z/max(d.z,1e-3));float m=min(t.x,min(t.y,t.z));vec3 q=vec3(p,0.)+d*m;
vec3 wall=mix(vec3(.72,.68,.62),mix(vec3(.60,.66,.66),vec3(.74,.58,.44),fract(luck*7.3)),.55),c;
if(m==t.z){c=wall*.8;float px=q.x/big.x;if(luck>.35&&abs(px-.3-luck*.3)<.13&&q.y>.9&&q.y<2.1)c=mix(vec3(.10,.16,.20),vec3(.62,.36,.20),fract(luck*13.));if(q.y<.85&&fract(px*2.+luck)<.6)c=vec3(.24,.18,.13)*(1.+luck);if(luck<.3&&fract(px*1.5+luck)<.18&&q.y<2.15)c=vec3(.16,.12,.09);}
else if(m==t.y)c=d.y>0.?vec3(.86,.85,.82)+step(abs(q.x-big.x*.5),.18)*step(.4,q.z)*step(.55,luck)*vec3(2.6,2.2,1.6):mix(vec3(.34,.25,.17),vec3(.42,.40,.38),step(.5,fract(luck*3.)));
else c=wall*(.75+.1*d.x);
float in_=exp(-q.z*.30)*.85+.12;in_*=.65+.35*smoothstep(0.,.7,min(q.y,big.y-q.y));return c*(in_*indoors+lamps*step(.6,luck)*vec3(1.,.72,.42)*.55);}
`;
const BODY = (more) => `
float k=floor(vStuff.x+.5),coat=step(15.5,k)*step(k,16.5);if(coat>.5)k=3.;float luck=floor(vStuff.y*4096.+.5)/4096.;vec2 q=vStuff.zw;vec3 N=normalize(vOut);if(!gl_FrontFacing)N=-N;vec3 look=vAt-cameraPosition;float off=length(look);look/=off;
vec3 an=abs(N);vec2 g=an.y>max(an.x,an.z)?vAt.xz:an.x>an.z?vec2(vAt.z,vAt.y):vec2(vAt.x,vAt.y);vec3 gu=an.y>max(an.x,an.z)?vec3(1.,0.,0.):an.x>an.z?vec3(0.,0.,1.):vec3(1.,0.,0.),gv=an.y>max(an.x,an.z)?vec3(0.,0.,1.):vec3(0.,1.,0.);
vec4 fine=texture2D(grain,g*.55),mid=texture2D(grain,g*.085+.37),wide=texture2D(grain,g*.013+.11);
vec3 c=vTint;float rough_=.8,metal_=0.,glass_=0.,bump_=.0;vec2 lean=vec2(0.);vec3 glow=vec3(0.);float close=smoothstep(60.,8.,off);
if(k==0.){float l=vAt.y/.14+mid.r*.8;float s=sin(l*6.2832);c*=.86+.18*mid.r+.16*(wide.r-.5)+.035*s*close;c*=1.-.16*smoothstep(.45,.75,texture2D(grain,vec2(g.x*.11,g.y*.012)).r);lean.y=cos(l*6.2832)*.13*close;rough_=.93;bump_=.5;}
else if(k==1.){vec2 p=q/vec2(2.4,1.7);float s=max(line(fract(p.x)-.5,.006),line(fract(p.y)-.5,.008));vec2 id=floor(p);c*=.95+.07*dice(id+luck*37.)+.08*(mid.r-.5);c*=1.-.55*s;c*=1.-.10*smoothstep(.5,.8,texture2D(grain,vec2(g.x*.21,g.y*.02)).r);rough_=.42+.18*fine.r;bump_=.04;}
else if(k==2.){c*=.85+.3*(mid.r-.3);rough_=.36+.25*mid.r;metal_=.82;bump_=.06;}
else if(k==3.||k==4.||k==11.){
 float low=k==4.&&q.y<${GROUND_FLOOR.toFixed(1)}?1.:0.;float hi=k==11.||low>.5?${GROUND_FLOOR.toFixed(1)}:${FLOOR.toFixed(1)},y=k==11.||low>.5?q.y:q.y-${GROUND_FLOOR.toFixed(1)};vec3 T=normalize(cross(vec3(0.,1.,0.),N));vec3 d=normalize(vec3(dot(look,T),look.y,max(.02,-dot(look,N))));
 vec2 cell=k==4.?vec2(3.1,hi):vec2(k==11.?6.:4.5,hi),p=vec2(q.x,y),id=floor(p/cell);p-=id*cell;float r=dice(id+luck*91.);float open_=1.;vec2 at=p;
 if(k==4.){vec2 lo=vec2(.72,.85),up=vec2(2.38,2.85);if(luck>.5){lo=vec2(.35,.32);up=vec2(2.75,2.9);}if(low>.5){lo.y=1.05;up.y=3.5;}float in_=step(lo.x,p.x)*step(p.x,up.x)*step(lo.y,p.y)*step(p.y,up.y);vec2 w=fwidth(p);in_*=1.-smoothstep(.35,1.4,max(w.x,w.y));
  if(in_>.5){at=p+d.xy/d.z*.24;float seen=step(lo.x,at.x)*step(at.x,up.x)*step(lo.y,at.y)*step(at.y,up.y);if(seen<.5){open_=0.;c*=.62+.1*fine.r;rough_=.9;}else{vec2 e=min(at-lo,up-at);float bar=max(step(min(e.x,e.y),.055),step(abs(at.x-(lo.x+up.x)*.5),.025));if(bar>.5){open_=0.;c=vec3(.055,.06,.066);rough_=.45;}}}
  else{open_=0.;float l=vAt.y/.14;c*=.88+.16*mid.r+.16*(wide.r-.5);c*=1.-.14*smoothstep(.45,.75,texture2D(grain,vec2(g.x*.13,g.y*.014)).r);c*=1.-.35*smoothstep(.35,1.4,max(w.x,w.y))*.8;rough_=.92;bump_=.35;}}
 else{float m=k==11.?3.:1.5;float bar=max(line(mod(p.x+m*.5,m)-m*.5,k==11.?.045:.035),max(line(p.y-.02,.05),line(p.y-(k==11.?3.5:.95),.02)));if(bar>.5){open_=0.;c=vec3(.07,.075,.08);rough_=.4;metal_=.5;}if(k==3.&&p.y>hi-.42){open_=0.;c=mix(vTint*.55,vec3(.06,.075,.085),.55);rough_=.25;}}
 if(open_>.5){glass_=1.;rough_=.05;vec3 in_=room(at,vec3(cell,k==11.?9.:5.5),d,r);if(k!=11.&&r>.74)in_=mix(in_,vec3(.72,.69,.63)*indoors*1.1,step(hi*(1.-(r-.74)*2.6),at.y)*.92);if(k==11.){in_*=1.25;in_+=vec3(1.,.78,.5)*lamps*.5;}
  float far_=smoothstep(.10,.5,max(fwidth(p.x),fwidth(p.y)));in_=mix(in_,vec3(.17,.17,.17)*indoors+lamps*step(.6,r)*vec3(.36,.26,.15),far_);glow=in_*mix(vec3(.80,.90,.88),vTint*1.7,coat*(1.-min(1.,lamps*1.4)));c=vec3(.0);lean=(texture2D(grain,id*.37+q*.018).ba-.5)*.035;}}
else if(k==5.){vec2 p=g/vec2(.6,.3);p.x+=.5*mod(floor(p.y),2.);vec2 id=floor(p),f=fract(p);float j=max(line(f.x-.5,.494),0.);j=1.-min(smoothstep(0.,.02+fwidth(p.x),min(f.x,1.-f.x)),smoothstep(0.,.035+fwidth(p.y),min(f.y,1.-f.y)));j*=smoothstep(45.,10.,off);c*=.86+.22*dice(id)+.20*(mid.r-.5)+.14*(wide.r-.5);c*=1.-.45*j;rough_=.66+.25*fine.r-.18*smoothstep(.55,.7,wide.g);bump_=.14;}
else if(k==6.){vec2 f=abs(fract(g/4.)-.5);float j=smoothstep(.492-fwidth(g.x)*.2,.497,max(f.x,f.y));c*=.82+.26*mid.r+.12*(fine.r-.5);c*=1.-.4*j*smoothstep(70.,14.,off);rough_=.62+.3*mid.g;bump_=.12;}
else if(k==7.){c=mix(c,c*vec3(1.5,1.25,.7),smoothstep(.45,.7,wide.r)*.5);c*=.55+.55*fine.g+.35*mid.r;rough_=1.;bump_=.8;}
else if(k==8.){glow=vTint*(2.+lamps*9.);c=vec3(.8);}
else if(k==9.){float b=fract(q.x/.14),id=floor(q.x/.14);c*=.75+.3*dice(vec2(id,3.))+.35*(texture2D(grain,vec2(q.x*1.3,q.y*.12)).r-.5);c*=1.-.6*smoothstep(.06,.0,min(b,1.-b))*close;rough_=.7;}
else if(k==10.){vec2 w=vec2(seconds*.012,seconds*.008);lean=(texture2D(grain,g*.16+w).ba+texture2D(grain,g*.37-w*1.3).ba-1.)*mix(.02,.16,smoothstep(160.,12.,off));c=vec3(.012,.045,.045);rough_=.03;glass_=.5;}
else if(k==12.){c*=.70+.45*mid.r+.30*(fine.g-.5);rough_=1.;bump_=1.;}
else if(k==13.){vec2 f=fract(q/vec2(.9,1.5)),e=min(f,1.-f);c=mix(vec3(.012,.022,.06),vec3(.35,.37,.4),max(line(min(e.x,e.y),.03),0.));vec2 h=abs(fract(q/.15)-.5);c+=.02*step(.47,max(h.x,h.y))*close;rough_=.12;}
else if(k==14.){c*=.94+.12*mid.r;rough_=.5;}
else if(k==15.){float r=abs(fract(g.x/1.4)-.5)*2.;c=mix(vec3(.10,.065,.04),c*(.6+.7*fine.g),smoothstep(.75,.35,r+.4*(fine.r-.5)));rough_=1.;bump_=.8;}
${more}if(sandy>0.&&N.y>.6&&glass_<.5&&k!=8.){float s=smoothstep(.62-.3*sandy,.86-.25*sandy,mid.r*.5+wide.r*.42+fine.g*.16);c=mix(c,soil*(.8+.4*fine.r),s*min(1.,sandy*1.4)*.85);rough_=mix(rough_,1.,s);}
if(sandy>0.&&an.y<.5&&glass_<.5)c=mix(c,soil,smoothstep(1.6,0.,vAt.y)*sandy*.45*(.4+mid.r));
diffuseColor.rgb=c;lean+=(fine.ba-.5)*bump_*(.3+.7*close);vec3 leans=(viewMatrix*vec4(-gu*lean.x-gv*lean.y,0.)).xyz;
`;
/** Where a dome is left open for the passages: `ways` has a bit for each of its six sides (city.js sideOf), `vFrom` is measured from its middle. Drawn in no place inside a passage. */
export const OPEN = `varying vec3 vFrom;varying float vWays;void opened(){float a=atan(vFrom.z,vFrom.x),k=floor((a-.5235988)/1.0471976+.5),t=a-(k*1.0471976+.5235988),l=length(vFrom.xz),w=abs(sin(t)*l)/2.92;k=mod(k+6.,6.);if(cos(t)*l>48.&&w<1.&&vFrom.y<sqrt(1.-w*w)*3.27&&mod(floor(floor(vWays+.5)/exp2(k)),2.)>.5)discard;}`;
// Land and water that end softly, so that what lies behind shows there: `rim` is where they begin to go and where they are gone, in metres from the middle.
export const RIM = "uniform vec2 rim;float within(vec3 at){return 1.-smoothstep(rim.x,rim.y,length(at.xz));}";
export const OVER = { blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, premultipliedAlpha: true };
/** `extra`: another world's own kinds: { key, head (GLSL before main), kinds (GLSL that goes on after the last kind), seen (what stands in for seenFar) }. */
export const createStuff = (all, { both = false, open = false, extra = null, rim = null } = {}) => {
  const m = new MeshStandardMaterial({ side: both ? DoubleSide : FrontSide, ...(rim ? OVER : {}) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 tint;attribute vec4 stuff;varying vec3 vAt;varying vec3 vOut;varying vec4 vStuff;varying vec3 vTint;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nvAt=(modelMatrix*q).xyz;vOut=normalize(mat3(modelMatrix)*n);vStuff=stuff;vTint=tint;\n#ifdef USE_INSTANCING_COLOR\nvTint*=instanceColor;\n#endif\n}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${HEAD}${extra?.head || ""}`).replace("#include <color_fragment>", BODY(extra?.kinds || ""))
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough_;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=metal_;")
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=glow;")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nif(glass_>.9){material.specularColor=mix(vec3(.10,.125,.13),vTint*.55,coat);material.specularColorBlended=material.specularColor;float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);totalEmissiveRadiance*=.86*(1.-fr);}")
      .replace("#include <opaque_fragment>", "if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=vec3(.1);outgoingLight=SEEN(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>".replace("SEEN", extra?.seen || "seenFar"));
    if (rim) { s.uniforms.rim = rim; s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${RIM}`).replace("#include <opaque_fragment>", "diffuseColor.a=within(vAt);\n#include <opaque_fragment>"); }
    if (open) { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float ways;varying vec3 vFrom;varying float vWays;").replace("#include <project_vertex>", "#include <project_vertex>\nvFrom=transformed;vWays=ways;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${OPEN}`).replace("#include <clipping_planes_fragment>", "opened();\n#include <clipping_planes_fragment>"); }
  };
  m.customProgramCacheKey = () => `walk-stuff${open ? "-open" : ""}${extra ? `-${extra.key}` : ""}${rim ? "-rim" : ""}`; return m;
};
