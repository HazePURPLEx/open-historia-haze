/*! Open Historia — what the inside of a ship is made of, and its light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The material of a walk (walk/stuff.js) with what only a ship has: quilted walls, a rubber deck, screens that show something, cloth, rows of keys, the core's light.
import { AdditiveBlending, BackSide, BoxGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial, MeshStandardMaterial, PMREMGenerator, Scene, ShaderMaterial } from "three";
import { createGrain, createStuff } from "../walk/stuff.js";
import { OWN } from "./hull.js";

// (`core`: how far aft the engine's core stands.)
const kindsOf = (core) => `
else if(k==${OWN.padding}.){vec2 p=g/vec2(.6,.52);p.x+=.0;vec2 f=fract(p),e=min(f,1.-f)*vec2(.6,.52);float m=min(e.x,e.y),seam=smoothstep(.0,.03,m);vec2 id=floor(p);c*=.90+.10*dice(id+3.)+.10*(mid.r-.5);c*=mix(.42,1.,seam);vec2 toward=vec2(e.x<e.y?sign(.5-f.x):0.,e.x<e.y?0.:sign(.5-f.y));lean=toward*exp(-m*26.)*.55*close;vec2 pin=abs(e-vec2(.045));float dot_=smoothstep(.014,.010,length(e-vec2(.05)));c=mix(c,vec3(.30,.31,.32),dot_*close);metal_=dot_*.7*close;c*=1.-.22*smoothstep(.5,.0,vAt.y)*(.4+mid.g);rough_=.72+.2*fine.r;bump_=.12;}
else if(k==${OWN.deck}.){vec2 p=g/vec2(.55,.6);vec2 f=fract(p),e=min(f,1.-f)*vec2(.55,.6);float s=smoothstep(.0,.008+fwidth(p.x)*.3,min(e.x,e.y));vec2 q2=fract(g/.05)-.5;float bump2=smoothstep(.36,.22,length(q2))*close;c*=.80+.22*mid.r+.12*bump2;c*=mix(.4,1.,s);float worn=exp(-vAt.x*vAt.x*3.)*smoothstep(.35,.8,mid.r*.6+wide.r*.4);c=mix(c,c*1.55,worn*.5);lean=-q2*bump2*.5;rough_=.62-.2*worn+.15*fine.g;bump_=.10;}
else if(k==${OWN.screen}.){vec2 p=q;float kind=floor(luck*6.),t=seconds;vec3 lit=vec3(0.);vec2 G=abs(fract(p/.05)-.5);float grid=step(.47,max(G.x,G.y))*.10;
 if(kind<1.){float y=.17+.05*sin(p.x*31.+t*.9)+.03*sin(p.x*73.-t*1.7);lit+=vTint*(smoothstep(.006,.001,abs(p.y-y))*1.6+step(p.y,y)*.10);}
 else if(kind<2.){float n=floor(p.x/.035),h=.05+.2*dice(vec2(n,floor(t*1.5)));lit+=vTint*step(fract(p.x/.035),.7)*step(p.y,h)*(.35+.65*step(.14,p.y));}
 else if(kind<3.){float d=length(p-vec2(.26,.17));float a=atan(p.y-.17,p.x-.26),s=fract((a+3.1416)/6.2832-t*.12);lit+=vTint*(smoothstep(.004,.001,abs(fract(d/.05)-.5)*.05)*.45+pow(s,7.)*step(d,.16)*.9)+vec3(1.,.4,.2)*smoothstep(.007,.003,length(p-vec2(.33,.21)));}
 else if(kind<4.){float r=floor(p.y/.022),w=.04+.3*dice(vec2(r,3.+floor(t*.2+r*.37)));lit+=vTint*step(.45,fract(p.y/.022))*step(p.x,w)*step(.02,p.x)*.75;}
 else if(kind<5.){vec2 d=p-vec2(.34,.22);float l=length(d*vec2(1.,1.5));lit+=vTint*(smoothstep(.005,.001,abs(l-.15))+smoothstep(.004,.001,abs(d.x))*.4+smoothstep(.004,.001,abs(d.y))*.4+smoothstep(.004,.001,abs(l-.06)))+vec3(1.,.25,.12)*smoothstep(.013,.009,length(d-vec2(.07*sin(t*.6),.05*cos(t*.43))));}
 else{float s=0.;for(float i=0.;i<26.;i++){vec2 at=vec2(dice(vec2(i,1.)),dice(vec2(i,2.)))*vec2(1.14,.6)+.03;s+=smoothstep(.011,.004,length(p-at))*(.4+dice(vec2(i,5.)));if(i<8.){vec2 b=vec2(dice(vec2(i+9.,1.)),dice(vec2(i+9.,2.)))*vec2(1.14,.6)+.03,v=b-at;float h=clamp(dot(p-at,v)/dot(v,v),0.,1.);s+=smoothstep(.0035,.0008,length(p-at-v*h))*.3;}}lit+=vTint*s;}
 glow=(lit+vTint*(grid+.045))*1.35;c=vec3(.012);rough_=.12;}
else if(k==${OWN.cloth}.){vec2 w=sin(g*900.);c*=.80+.32*mid.r+.07*w.x*w.y*smoothstep(3.,.6,off);c*=1.-.25*smoothstep(.5,.75,wide.g);rough_=.95;bump_=.35;}
else if(k==${OWN.core}.){float n=texture2D(grain,vec2(atan(vAt.z-(${core.toFixed(2)}),vAt.x)*.5+seconds*.10,vAt.y*.5-seconds*.32)).r*.6+texture2D(grain,vec2(atan(vAt.z-(${core.toFixed(2)}),vAt.x)*1.2-seconds*.2,vAt.y*1.3-seconds*.7)).r*.4;float edge=pow(abs(dot(N,look)),1.3);glow=mix(vec3(.10,.42,1.),vec3(.75,.93,1.),smoothstep(.35,.75,n)*edge)*(1.1+3.4*smoothstep(.3,.8,n)*edge);c=vec3(0.);}
else if(k==${OWN.keys}.){vec2 p=g/.052;vec2 id=floor(p),f=abs(fract(p)-.5);float there=step(.42,dice(floor(id/vec2(4.,3.))+7.)),key=smoothstep(.40,.34,max(f.x,f.y))*there*step(.5,an.y+step(vAt.y,2.4)*0.+step(2.2,vAt.y));float r=dice(id+1.7),on=step(.86,r);c=mix(c,vec3(.13,.14,.15)*(1.+.6*dice(id)),key);vec3 col=r>.965?vec3(1.,.30,.10):r>.92?vec3(1.,.62,.18):vec3(.30,.75,1.);glow=col*key*on*(.55+.45*step(.3,fract(seconds*.3+r*19.)));lean=(fract(p)-.5)*key*.25;rough_=.5;}
`;
const NEAR = "vec3 asItIs(vec3 c,vec3 at,vec3 eye){return c;}";

/** What everything in there throws back: a long pale room with its lamps, made once. */
const around = (renderer) => {
  const room = new Scene(), box = new BoxGeometry(1, 1, 1), add = (hex, power, side, [w, h, d], [x, y, z]) => { const one = new Mesh(box, new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(power), side })); one.scale.set(w, h, d); one.position.set(x, y, z); room.add(one); };
  add("#8a8780", 0.3, BackSide, [6, 3.4, 14], [0, 0, 0]); for (const x of [-1, 1]) add("#ffe2bd", 5, DoubleSide, [0.3, 0.05, 9], [x, 1.6, 0]); add("#5fb8ff", 2, DoubleSide, [1.6, 1.2, 0.1], [0, 0.2, 6.8]); add("#0a0d12", 1, DoubleSide, [3.4, 1.2, 0.1], [0, 0.2, -6.8]); add("#1d1f20", 1, DoubleSide, [6, 0.1, 14], [0, -1.6, 0]);
  const pm = new PMREMGenerator(renderer), made = pm.fromScene(room, 0.03, 0.1, 30); pm.dispose(); room.traverse((one) => one.material?.dispose()); box.dispose(); return made;
};

export const createLook = (renderer, { core = 8.45 } = {}) => {
  const v4 = (x, y, z, w) => ({ value: { x, y, z, w, isVector4: true } }), v3 = (x, y, z) => ({ value: { x, y, z, isVector3: true } });
  const all = { dustLow: v3(0, 0, 0), dustHigh: v3(0, 0, 0), toSun: v3(0, 1, 0), sunTint: v3(1, 1, 1), airy: v4(1, 0, 0, 0), thins: v3(0, 1, 0), late: { value: 0 }, seconds: { value: 0 }, grain: { value: createGrain() }, soil: { value: new Color(0) }, sandy: { value: 0 }, indoors: { value: 0.3 }, lamps: { value: 0 } };
  const stuff = createStuff(all, { extra: { key: `aboard ${core}`, head: NEAR, kinds: kindsOf(core), seen: "asItIs" } }), env = around(renderer);
  return { all, stuff, env: env.texture, dispose() { stuff.dispose(); all.grain.value.dispose(); env.dispose(); } };
};

/** What is seen through a window: the picture of outside (outside.js), and a little of the room on the glass. */
export const paneStuff = (picture, size) => new ShaderMaterial({ side: DoubleSide, uniforms: { picture: { value: picture }, size }, vertexShader: "varying vec3 at,n;void main(){vec4 q=modelMatrix*vec4(position,1.);at=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}",
  fragmentShader: "uniform sampler2D picture;uniform vec2 size;varying vec3 at,n;void main(){vec3 c=texture2D(picture,gl_FragCoord.xy/size).rgb;c=pow(max(c,0.),vec3(2.2));c*=1.15+1.4*dot(c,vec3(.33));vec3 v=normalize(at-cameraPosition);float f=.02+.5*pow(1.-abs(dot(v,normalize(n))),5.);gl_FragColor=vec4(c+vec3(1.,.82,.62)*f*.10+vec3(.0025,.003,.0035),1.);}" });
/** Light in the air round the core. */
export const haloStuff = () => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { much: { value: 1 } }, vertexShader: "varying vec2 p;void main(){p=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy;gl_Position=projectionMatrix*m;}", fragmentShader: "varying vec2 p;uniform float much;void main(){float d=length(p*vec2(1.,.8));gl_FragColor=vec4(vec3(.16,.42,.85)*pow(max(0.,1.-d),2.6)*.5*much,1.);}" });
export const plainPaint = (hex) => new MeshStandardMaterial({ color: hex, roughness: 0.6 });
