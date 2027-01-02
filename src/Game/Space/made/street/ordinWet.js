/*! Open Historia — made worlds: the wet ground and the rain of the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The engine has water that mirrors and stone that shines, but no polished ground that mirrors true; and its rain falls through roofs. Both are made here out of what the engine shares: its air, its lamps, the mirror it draws for water (scene.js `sheets`).
import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import { FINE_HEAD } from "../fine.js";
import { AIR, noted } from "../look.js";
import { hash } from "../noise.js";
import { SQUARE, STREET } from "./ordinPlan.js";
import { REAL } from "./real.js";
import { ROOF, roofs } from "./ordinSkin.js";

/** Black slabs, large, smooth and wet: the street and the square. */
export const createWet = (all, real) => {
  const g = new BufferGeometry(), y = 0.004, flat = (x0, z0, x1, z1) => [x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0]; const { x, z0, z1 } = SQUARE;
  g.setAttribute("position", new BufferAttribute(new Float32Array([...flat(STREET.kerb, -700, STREET.east + 0.6, z0), ...flat(STREET.east + 0.6, -700, 40, STREET.sight), ...flat(-44, -700, -9.65, STREET.sight), ...flat(-x - 3, z0, x + 3, z1 + 8)]), 3));
  const m = new ShaderMaterial({ uniforms: { ...all, ...roofs(), ...real.uniforms, stoneAt: { value: [real.layer("granite"), real.layer("smudges")] } }, defines: {}, side: 2,
    vertexShader: "varying vec3 vAt;void main(){vAt=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
    fragmentShader: `precision highp float;varying vec3 vAt;${AIR}precision highp sampler2DArray;${FINE_HEAD}\n${ROOF}\n${REAL}uniform vec2 stoneAt;
    #ifdef FINE
    uniform sampler2D mfMirror;uniform vec2 mfDots;uniform float mfFlat;vec3 opened(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
    vec3 tap(vec2 u){return opened(texture2D(mfMirror,clamp(u,.002,.998)).rgb);}
    #endif
    vec3 lot(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
    /* (A drop in each square of a net: its ring grows and fades.) */
    vec2 ring(vec2 p,float cell,float t){vec2 g=p/cell,i=floor(g);vec3 a=lot(i);float age=fract(t+a.z),n=floor(t+a.z);vec3 b=lot(i+n*7.3);vec2 d=(fract(g)-(.28+.44*b.xy))*cell;float l=length(d)+1e-4,r=age*cell*.27,w=cell*.030;float x=(l-r)/w;return d/l*(-x*exp(-x*x))*(1.-age)*(1.-age)*step(.45,b.z);}
    void main(){if(vAt.y>1e3)discard;vec3 v=vAt-eye;float off=length(v);v/=off;
    /* Slabs of 2.4 by 4.8, thin even seams; each a hair of its own. */
    vec2 g=vAt.xz/vec2(2.4,4.8);g.y+=.5*mod(floor(g.x),2.);vec2 id=floor(g),f=fract(g),w=fwidth(vAt.xz/vec2(2.4,4.8));vec3 own=lot(id+3.);vec2 j=min(f,1.-f)*vec2(2.4,4.8);float px=max(w.x*2.4,w.y*4.8),seam=(1.-smoothstep(.006,.008+px,min(j.x,j.y)))*min(1.,.014/max(px,.004)),near=smoothstep(.5,.05,px);
    vec4 wide=texture2D(grain,vAt.xz*.055),fleck=texture2D(grain,vAt.xz*1.3);float wet=open_(vec3(vAt.x,.05,vAt.z)),pool=smoothstep(.40,.60,wide.r+.10*(fleck.g-.5))*wet;
    vec3 base=mix(vec3(.0060,.0072,.0086),vec3(.0125,.0145,.0165),own.x)*(1.+.5*(fleck.r-.5)*near);base*=(1.-.75*seam)*.55;
    vec2 lean=(own.yz-.5)*.006*near+(fleck.ba-.5)*mix(.020,.004,pool)*near;
    /* (The stone itself, as photographed, each slab cut from another place: its grain breaks up what shines in it, where no water stands on it.) */
    vec3 from=vec3(vAt.x+own.x*7.,0.,vAt.z+own.y*9.);Real s=real_(stoneAt.x,from,vec3(0.,1.,0.),1.7,1.);Real m=real_(stoneAt.y,from.zyx,vec3(0.,1.,0.),3.1,0.);float dry=1.-pool;base*=mix(vec3(1.),s.dye,.9);lean+=s.way.xz*near*mix(.055,.008,pool);float trod=(m.dye.r*m.mean.r-.24);
    vec2 drops=vec2(0.);if(wet>.5&&off<20.){float k=smoothstep(20.,7.,off)*smoothstep(.030,.008,px);drops=(ring(vAt.xz,.34,seconds*1.5)+ring(vAt.xz+4.7,.55,seconds*1.15)+ring(vAt.xz*mat2(.8,.6,-.6,.8),.85,seconds*.9))*k;}
    lean+=drops*.10;vec3 n=normalize(vec3(lean.x,1.,lean.y));float nv=max(-v.y,.02),F=mix(.06,.14,pool)+mix(.54,.74,pool)*pow(1.-nv,3.1);float rough=mix(.42,.10,pool)+.25*seam+dry*(trod*.35+(s.rough-.5)*.25);rough=clamp(rough,.05,.9);F*=1.-dry*.35*smoothstep(.0,.35,trod);
    vec3 r=reflect(v,n);r.y=abs(r.y);vec3 back;
    #ifdef FINE
    if(abs(mfFlat)<.1){vec2 u=gl_FragCoord.xy/mfDots+vec2(n.x*.55,-n.z*.9)*mix(1.,.35,smoothstep(8.,50.,off));float long_=mix(.016,.055,rough)*mix(.55,1.5,smoothstep(2.,16.,off)),h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    /* (Rough and wet: what shines is drawn out up and down, far more than to the sides.) */
    back=tap(u)*.14;for(int k=1;k<8;k++){float s=(float(k)+h*.7)*.1428;vec2 e=vec2(.0018*s*rough*6.,long_*s);back+=(tap(u+e)+tap(u+vec2(-e.x,-e.y)))*(.0944-.0082*float(k));}}
    else back=mix(mfSeen(r,rough),skyAt(r),.2);
    #else
    back=skyAt(r)*.16;
    #endif
    vec3 lamp=mfLamps(vec3(vAt.x,.1,vAt.z),vec3(0.,1.,0.));
    #ifndef FINE
    back+=lamp*.34;
    #endif
    vec3 c=base*(rim*.8+sunlit*.5+lamp*3.)+back*F;
    /* (Each drop's ring catches what light there is.) */
    c+=(lamp*.10+rim*.06)*clamp(dot(drops,normalize(v.xz+1e-4)),0.,1.)*1.6;
    gl_FragColor=vec4(shown(hazed(c,vAt)),1.);\n#include <colorspace_fragment>\n}` });
  noted(m, all); const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.userData.dry = true; mesh.userData.what = "wet"; return { mesh, dispose() { g.dispose(); m.dispose(); } };
};

/** Rain in threads, straight down, a cloud of it that goes with him; none under a roof. */
export const createRain = (all, many = 9000) => {
  const g = new InstancedBufferGeometry(), seeds = new Float32Array(many * 4); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (let k = 0; k < seeds.length; k += 1) seeds[k] = hash(k, 7, 88); g.setAttribute("seed", new InstancedBufferAttribute(seeds, 4)); g.instanceCount = many;
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { ...all, ...roofs() },
    vertexShader: `attribute vec4 seed;uniform float seconds;uniform vec3 eye;uniform vec2 mfPoint;varying vec2 vOn;varying float vMuch;varying vec3 vAt;${ROOF}
    void main(){vec3 room=seed.w<.5?vec3(15.,11.,15.):vec3(56.,26.,56.);float fast=8.5+2.5*fract(seed.w*17.);vec3 goes=vec3(-.35,-fast,.12);vec3 p=seed.xyz*room+goes*seconds;p=mod(p-eye+room*.5,room)-room*.5;float off=length(p);p+=eye;vec3 along=normalize(goes),v=normalize(p-eye),side=normalize(cross(along,v));
    float long_=.16+.16*fract(seed.w*31.),w=.0016,least=.55*off/(mfPoint.y*1.55);vMuch=min(1.,w/least)*smoothstep(.5,.42,max(abs(p.x-eye.x)/room.x,max(abs(p.y-eye.y)/room.y,abs(p.z-eye.z)/room.z)))*smoothstep(.5,1.6,off)*open_(p)*step(.02,p.y);w=max(w,least);
    vOn=position.xy;p+=side*position.x*w+along*position.y*long_;vAt=p;gl_Position=vMuch<.004?vec4(0.,0.,9.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `precision highp float;varying vec2 vOn;varying float vMuch;varying vec3 vAt;${AIR}${FINE_HEAD}\nvoid main(){vec3 lamp=mfLamps(vec3(vAt.x,min(vAt.y,4.),vAt.z),vec3(0.,1.,0.));vec3 c=rim*1.15+lamp*2.2+vec3(.05,.06,.07);float a=(1.-vOn.x*vOn.x)*(1.-vOn.y*vOn.y)*vMuch*.62;gl_FragColor=vec4(shown(hazed(c,vAt)),a);\n#include <colorspace_fragment>\n}` });
  noted(m, all); const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 12; mesh.userData.dry = true; mesh.userData.what = "rain"; return { mesh, dispose() { g.dispose(); m.dispose(); } };
};
