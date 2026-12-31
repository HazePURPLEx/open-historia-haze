/*! Open Historia — made worlds: what the great portals and the works of the Liss out in space are drawn with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One look for all that is built (shapes.js `what`), one for the door itself and one for the beams that draw it. Out here there is no air: one hard sun with its shadows, a weaker one, and what the world near by and the sky send back. Patterns are worked out for the size of
// a point of the screen, so that nothing far off flickers. No loops. The picture is left as light (made/film.js makes colours of it), or with `film` 0 finished at once, as in flight.
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, MeshStandardMaterial, ShaderMaterial, Vector3 } from "three";

/** What all of them share. `wide`: how many metres 1000 of the shapes' own are, `lamps`: how bright what glows is, `film`: whether film.js comes after, `awake`: how far light has run out over the shells (0 to 1). */
export const sharedOf = ({ film = 1, wide = 1 } = {}) => ({ seconds: { value: 0 }, film: { value: film }, wide: { value: wide }, lamps: { value: 1 }, awake: { value: 0 }, below: { value: new Vector3(0, 0, 0) }, belowWay: { value: new Vector3(0, -1, 0) } });
const LINES = "float mfLines(float x,float w,float p){p=max(p,1e-4);float a=x+w-.5*p,b=a+p;return clamp(((floor(b)-floor(a))*2.*w+min(fract(b),2.*w)-min(fract(a),2.*w))/p,0.,1.);}float lot(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}";
const OUT = "vec3 sent(vec3 c){if(film>.5){c=clamp(c,0.,300.);return c/(1.+.4*max(c.r,max(c.g,c.b)));}return pow(1.-exp(-max(c,0.)*1.35),vec3(1./2.05));}";

/** For everything that is built. Its light, its shadows and what it mirrors are three.js's own (`envMap` of the scene). */
export const builtLook = (all) => {
  const m = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.5, metalness: 0 }); m.toneMapped = false;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 tint;attribute vec4 what;varying vec3 vTint,vOwn;varying vec4 vWhat;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTint=tint;vWhat=what;vOwn=position;\n#ifdef USE_INSTANCING\nvWhat.yz+=vec2(instanceMatrix[3].x*7919.,instanceMatrix[3].y*6101.)*step(2.5,what.x)*step(what.x,4.5);\n#endif");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vTint,vOwn;varying vec4 vWhat;uniform float seconds,film,wide,lamps,awake;uniform vec3 below,belowWay;vec3 own_=vec3(0.);float rough_=.5,metal_=0.,high_=0.;${LINES}${OUT}`)
      .replace("#include <color_fragment>", `{int k=int(floor(vWhat.x+.5));vec2 q=vWhat.yz*wide,p=vec2(length(vec2(dFdx(q.x),dFdy(q.x))),length(vec2(dFdx(q.y),dFdy(q.y))));vec3 c=vTint;float edge=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
        // (The plates every hull is laid with: great ones, and small ones within them, each a little of its own. Far off only the great ones are left.)
        vec2 big=q/vec2(120.,84.);big.x+=.5*mod(floor(big.y),2.);vec2 small=q/vec2(24.,14.);float n1=smoothstep(.55,.12,max(p.x/120.,p.y/84.)),n2=smoothstep(.55,.12,max(p.x/24.,p.y/14.)),seam=max(mfLines(big.x,.007,p.x/120.),mfLines(big.y,.010,p.y/84.)),seam2=max(mfLines(small.x,.012,p.x/24.),mfLines(small.y,.02,p.y/14.)),own1=lot(floor(big)),own2=lot(floor(small)+7.);
        float plates=(1.+.13*(own1-.5)*n1+.10*(own2-.5)*n2)*(1.-.26*seam*n1)*(1.-.12*seam2*n2);
        high_=-1.6*seam*n1-.45*seam2*n2+.5*own1*n1;if(k==0){c*=plates;rough_=.42+.18*own1*n1;c*=vec3(1.)+.07*cos(6.2832*(edge*1.1+vec3(0.,.33,.67)));}
        else if(k==1){metal_=1.;rough_=.27;c*=.96+.04*plates;high_=0.;}
        else if(k==2){own_=vTint*mix(1.,2.4,awake)*2.2+vec3(1.)*awake*.9;c=vec3(0.);rough_=1.;}
        else if(k==3||k==4){
          // Storeys of 9 metres, a window each 7; in belts, with bare plates between them.
          vec2 w=q/vec2(7.,9.),pw=p/vec2(7.,9.);float belt=k==4?1.:smoothstep(.30,.42,lot(vec2(floor(q.y/63.),3.)))*mfLines(q.y/63.+.5,.36,p.y/63.),zone=step(.22,lot(floor(q/vec2(210.,63.))+3.)),fine=smoothstep(.9,.3,max(pw.x,pw.y));
          float pane=mfLines(w.x+.5,.36,pw.x)*mfLines(w.y+.5,k==4?.40:.28,pw.y),id=lot(floor(w)),on=step(k==4?.66:.52,id)*(.5+id),group=lot(floor(q/vec2(56.,63.))+11.);vec3 hue=mix(vec3(1.,.66,.34),vec3(.62,.94,1.),step(.86,fract(id*17.3)));
          float open=mix(.55,1.,fine)*(k==4?1.:belt*zone);c=mix(vTint*plates,vec3(.035,.085,.10),clamp(pane*open*(k==4?.92:.9),0.,1.));own_=hue*lamps*pane*open*mix(.20+.55*group*group,on,fine)*(k==4?.62:1.05);rough_=mix(.46,.16,pane*open);if(k==4){c=mix(c,vec3(.03,.10,.12),.4);metal_=.0;}}
        else if(k==5){own_=vTint*lamps*3.2;c=vec3(0.);rough_=1.;}
        else if(k==6){vec2 g=q/vec2(9.,9.);float t=lot(floor(g)),fine=smoothstep(.7,.2,max(p.x,p.y)/9.);c=mix(vTint*.42,mix(vec3(.05,.13,.05),vec3(.22,.33,.10),t),.75*fine+.0);c=mix(c,vec3(.05,.20,.20),.35);rough_=.10;own_=vec3(1.,.78,.44)*step(.93,t)*fine*lamps*1.1+vec3(.05,.12,.05)*lamps*.6;}
        else if(k==7){float grow=q.y/(210.*wide)+.35*sin(q.y*.0021),ring_=mfLines(grow,.03,p.y/(210.*wide));c*=mix(1.,plates,.55)*(1.-.20*ring_)*(1.+.10*(lot(vec2(floor(grow+.5),3.))-.5));rough_=.36;high_=-.5*seam*n1*n1-.12*seam2*n2*n2+34.*fract(grow+.5)*smoothstep(.30,.05,p.y/(210.*wide));float bead=mfLines(q.x/(24.),.07,p.x/24.)*mfLines(grow*4.,.020,p.y/(52.*wide));own_+=vec3(1.,.72,.42)*bead*lamps*1.3;c*=vec3(1.)+.10*cos(6.2832*(edge*1.0+q.y*.00016+vec3(0.,.33,.67)));own_+=vec3(1.,.62,.30)*vWhat.w*lamps*mix(.45,1.35,awake)*(.80+.20*plates)+vec3(.30,.95,1.)*awake*.05;}
        else{float facet=.35+.65*pow(1.-edge,2.);own_=(vec3(.16,.80,.90)*mix(.5,3.4,awake)+vec3(1.)*awake*1.5*pow(1.-edge,3.))*facet;c=vec3(.10,.42,.46);rough_=.08;high_=0.;}
        diffuseColor.rgb=c;}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough_;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=metal_;")
      .replace("#include <normal_fragment_maps>", "{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float each=length(dx)/max(length(vec2(dFdx(vWhat.y),dFdx(vWhat.z)))*wide,1e-4);vec2 h=clamp(vec2(dFdx(high_),dFdy(high_))*each,-vec2(length(dx),length(dy))*.9,vec2(length(dx),length(dy))*.9);vec3 a=cross(dy,normal),b=cross(normal,dx);float det=dot(dx,a);normal=normalize(abs(det)*normal-sign(det)*(h.x*a+h.y*b));}")
      .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance=own_;
#if NUM_DIR_LIGHTS>0
{/* (The shells are thin: a sun behind one shines through it, warm, and dark along its ribs.) */int k=int(floor(vWhat.x+.5));if(k==7||k==3){float through=max(0.,-dot(normal,directionalLights[0].direction));totalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*directionalLights[0].color*vec3(1.,.74,.46)*through*(k==7?.17:.0);}}
#endif
totalEmissiveRadiance+=diffuseColor.rgb*below*(.5+.5*dot(inverseTransformDirection(normal,viewMatrix),belowWay))*(1.-metal_);`)
      .replace("#include <opaque_fragment>", "outgoingLight=sent(outgoingLight);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "liss-space"; return m;
};

/** The door: a sheet of light like the skin of still water, and through it the sky of the place it leads to. `beyond`: that sky, as a cube. `open`: how far the light has run out from the middle. `rings`: where ships went through: x, y, when. */
export const doorLook = (all, beyond, radius) => new ShaderMaterial({
  side: DoubleSide, transparent: true, depthWrite: true, uniforms: { ...all, beyond: { value: beyond }, radius: { value: radius }, open: { value: 0 }, rings: { value: Array.from({ length: 4 }, () => new Vector3(0, 0, -99)) } },
  vertexShader: "varying vec3 vOwn,vTo;varying vec3 vN,vX,vY;void main(){vOwn=position;vec4 w=modelMatrix*vec4(position,1.);vTo=w.xyz-cameraPosition;vX=normalize(modelMatrix[0].xyz);vY=normalize(modelMatrix[1].xyz);vN=normalize(modelMatrix[2].xyz);gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader: `precision highp float;varying vec3 vOwn,vTo,vN,vX,vY;uniform samplerCube beyond;uniform float radius,open,seconds,film;uniform vec3 rings[4];${OUT}
    float dice(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float wave(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(dice(i),dice(i+vec2(1.,0.)),f.x),mix(dice(i+vec2(0.,1.)),dice(i+1.),f.x),f.y);}float net(vec2 p){float a=wave(p)+.5*wave(p*2.1+7.),b=wave(p*1.3+3.)+.5*wave(p*2.7-5.);return pow(clamp(1.-abs(a-b)*2.4,0.,1.),5.);}
    vec2 ring(vec2 q,vec3 one,out float lit){float t=seconds-one.z,d=length(q-one.xy),r=t*.16,k=exp(-pow((d-r)/.030,2.))*exp(-t*.7)*step(0.,t);lit=k;return normalize(q-one.xy+1e-4)*k;}
    void main(){vec2 q=vOwn.xy/radius;float r=length(q),front=open*1.25,edge=front-r;if(r>1.||edge<0.)discard;
      // It breathes a little everywhere, and rings run out from where a ship has gone through.
      float l0,l1,l2,l3;vec2 lean=ring(q,rings[0],l0)+ring(q,rings[1],l1)+ring(q,rings[2],l2)+ring(q,rings[3],l3);float lit=l0+l1+l2+l3;vec2 slow=vec2(wave(q*5.+seconds*.13),wave(q*5.+9.-seconds*.11))-.5,small=vec2(wave(q*21.+seconds*.3),wave(q*21.+4.-seconds*.27))-.5;
      vec3 d=normalize(vTo);float rim=pow(r,14.);lean=lean*.16+slow*.014*(1.-.4*r)+small*.0022+q*rim*-.42;vec3 to=normalize(d+vX*lean.x+vY*lean.y);vec3 c=textureLod(beyond,to,0.).rgb;c=c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);
      float flat_=1.-abs(dot(d,vN)),web=net(q*7.+slow*1.4+vec2(seconds*.05,0.));
      vec3 sea=vec3(.08,.62,.72);c*=1.25-.45*rim;c+=sea*(.018+.018*web*r*r+.30*pow(flat_,4.)+.50*pow(r,16.))+vec3(.55,.95,1.)*(1.7*pow(r,46.)+lit*.55);
      // (While it is drawn: white where the light still runs, and bright behind that.)
      float young=1.-smoothstep(.0,.42,edge)*smoothstep(.55,1.,open);c+=(vec3(.35,.95,1.)*exp(-edge*7.)*2.2+vec3(1.)*exp(-edge*34.)*6.)*young*(1.-smoothstep(.9,1.,open));c+=vec3(.6,.97,1.)*(1.-smoothstep(.3,1.,open))*exp(-r*5.)*3.;
      // (Fine threads of light drawn inward from the rim, as in the small gates: strong while it opens, a breath of them after that.)
      float way=atan(q.y,q.x)*98./6.2832,px=fwidth(way);px=min(px,fwidth(fract(way*.5)*2.)+1e-3);float thread=exp(-pow((fract(way)-.5)/.13,2.))*smoothstep(.9,.35,px),comes=.6+.4*sin(r*46.+seconds*2.2+floor(way)*2.4);c+=vec3(.25,.92,.98)*thread*comes*smoothstep(.30,1.,r)*mix(.95,.10,smoothstep(.8,1.,open));
      gl_FragColor=vec4(sent(c),1.);}`,
});

/** Beams of light, as flat strips that turn to whoever looks: rows of [from, to, half as wide, how bright] give the shape. */
export const beamShape = (rows) => { const pos = [], to = [], side = [], index = []; rows.forEach(([a, b, wide, much], n) => { for (const t of [0, 1]) for (const s of [-1, 1]) { pos.push(...(t ? b : a)); to.push(...a.map((v, k) => b[k] - v)); side.push(s, t, wide, much); } const f = n * 4; index.push(f, f + 1, f + 2, f + 1, f + 3, f + 2); }); const g = new BufferGeometry(), put = (name, all, size) => g.setAttribute(name, new BufferAttribute(new Float32Array(all), size)); put("position", pos, 3); put("along", to, 3); put("side", side, 4); g.setIndex(index); return g; };
export const beamLook = (all) => new ShaderMaterial({
  side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...all, strong: { value: 1 }, reach: { value: 1 } },
  vertexShader: "attribute vec3 along;attribute vec4 side;varying vec4 vSide;uniform float reach;void main(){vec3 p=position-along*side.y*(1.-reach);vec4 v=modelViewMatrix*vec4(p,1.);vec3 d=normalize((modelViewMatrix*vec4(along,0.)).xyz),s=normalize(cross(d,v.xyz));float k=length(modelMatrix[0].xyz);v.xyz+=s*side.x*side.z*k;vSide=side;gl_Position=projectionMatrix*v;}",
  fragmentShader: `precision highp float;varying vec4 vSide;uniform float strong,film,seconds;${OUT} void main(){float x=abs(vSide.x),core=exp(-x*x*420.),halo=exp(-x*5.5)*.20*(1.-x);vec3 c=(vec3(.80,1.,1.)*core*7.+vec3(.16,.84,.95)*halo*2.2)*vSide.w*strong;gl_FragColor=vec4(sent(c),1.);}`,
});
