/*! Open Historia — made worlds: how the inside of a house is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sun and the sky of the world don't reach in here: a room has lamps of its own, up to fourteen, worked out at every point, so that they can be moved and coloured while he watches and cost the same everywhere.
// What is polished throws the lamps back; the floor shows the whole room once more, upside down (rooms.js). One program for all rooms of all worlds.
import { DoubleSide, ShaderMaterial, Vector3, Vector4 } from "three";
import { rgb } from "../noise.js";

/** What something is made of, as a room draws it (given to net.js as its kind). */
export const MADE = Object.freeze({ stone: 20, pearl: 21, gold: 22, cloth: 23, light: 24, pulse: 25, glass: 26, floor: 27, dance: 28, dark: 29, water: 30, sea: 31, ray: 32, lacquer: 33, steam: 34, flame: 35 });
export const LAMPS = 14;
const HEAD = `precision highp float;varying vec3 vIn;varying vec3 vAt;varying vec3 vUp;varying vec3 vDye;varying vec3 vHow;`;
const VERTEX = `attribute vec3 dye;attribute vec4 stuff;${HEAD.replace("precision highp float;", "")}
void main(){vIn=position;vDye=dye*dye;vHow=stuff.xyz;vUp=normal;vec4 at=modelMatrix*vec4(position,1.);vAt=at.xyz;gl_Position=projectionMatrix*viewMatrix*at;}`;
const FRAGMENT = `${HEAD}uniform vec4 lampAt[${LAMPS}];uniform vec3 lampOf[${LAMPS}];uniform vec3 calm,room,eyeIn,rays;uniform vec4 beat;uniform float film,through,seconds;uniform sampler2D grain;
vec3 shown(vec3 c){if(film>.5)return max(c,vec3(0.));float l=max(c.r,max(c.g,c.b)),k=(l*(1.+l*.045))/(1.+l*.62);c*=k/max(l,1e-4)*1.32;float m=dot(c,vec3(.25,.6,.15));return clamp(mix(vec3(m),c,1.10),0.,1.);}
vec3 lit(vec3 p,vec3 n,vec3 v,vec3 base,float rough,float metal){vec3 sum=vec3(0.),shine=vec3(0.);float tight=mix(420.,10.,sqrt(rough));for(int i=0;i<${LAMPS};i++){vec3 d=lampAt[i].xyz-p;float r=length(d),k=clamp(1.-pow(r/lampAt[i].w,2.),0.,1.);if(k<=0.)continue;d/=r;k=k*k/(1.+.22*r*r);float a=max(0.,dot(n,d)*.82+.18);sum+=lampOf[i]*k*a;vec3 h=normalize(d+v);shine+=lampOf[i]*k*pow(max(0.,dot(n,h)),tight)*(tight+8.)*.035*step(0.,dot(n,d));}
float fres=pow(1.-max(0.,dot(n,v)),5.);vec3 f0=mix(vec3(.045),base,metal);return base*(1.-metal*.8)*(sum+calm*(.62+.38*n.y))+shine*(f0+(1.-f0)*fres*.5);}
// (What the room itself throws back on smooth things: light from above, a bright band where the walls are, dark below.)
vec3 around(vec3 r){float y=r.y;vec3 c=calm*(1.3+1.7*smoothstep(.1,.9,y));c+=(lampOf[0]*.05+lampOf[1]*.05)*smoothstep(.16,.0,abs(y-.32));return c*mix(.35,1.,smoothstep(-.4,.2,y));}
// (A wall of water with the sea behind it: light nets that wander, weed, and fish going by. p: 0 to 1 along the wall and up.)
vec3 deepSea(vec2 p,float wide,float t){vec2 q=vec2(p.x*wide,p.y);float a=texture2D(grain,q*vec2(.10,.35)+vec2(t*.006,-t*.004)).r,b=texture2D(grain,q*vec2(.13,.42)+vec2(-t*.005,t*.005)+.4).g,net=pow(clamp(1.-abs(a-b)*4.,0.,1.),6.);vec3 c=mix(vec3(.004,.055,.080),vec3(.05,.52,.56),pow(p.y,1.6))+vec3(.35,.9,.85)*net*.55*p.y;float ray=pow(max(0.,texture2D(grain,vec2(q.x*.045+p.y*.05+t*.003,.3)).r-.35)*2.,2.);c+=vec3(.25,.75,.70)*ray*p.y*.6;
float w=texture2D(grain,vec2(q.x*.21,.7)).g,top=.10+.42*w*w,lean=sin(q.x*1.3+t*.5+p.y*3.)*.05;float weed=smoothstep(.30,.42,texture2D(grain,vec2((q.x+lean)*1.1,p.y*.12)).r)*smoothstep(top,top*.55,p.y);c=mix(c,vec3(.01,.09,.075)*(.5+1.6*p.y),weed*.9);
for(int i=0;i<9;i++){float k=float(i),h=fract(sin(k*12.99)*437.58),s=(h>.5?1.:-1.)*(.25+.45*fract(h*7.)),x=mod(k*wide*.23+t*s,wide+4.)-2.,y=.26+.60*fract(h*13.)+.03*sin(t*.4+k),z=.13+.15*fract(h*29.);vec2 d=vec2((q.x-x)*sign(s),(p.y-y)*4.6)/z;float body=smoothstep(1.06,.94,length(d*vec2(.62,1.9+.5*d.x))),tail=smoothstep(.10,.0,abs(d.y+.10*sin(t*5.+k))-(-d.x-1.35)*.62)*step(d.x,-1.35)*step(-2.15,d.x);vec3 dye=mix(vec3(1.,.62,.22),vec3(.72,1.,.97),step(.45,fract(h*5.)));c=mix(c,dye*(.35+.75*p.y)*(1.-.45*smoothstep(-.2,.5,-d.y)),clamp(body+tail,0.,1.)*.92);}
return c;}
void main(){float of_=floor(vHow.x+.5);vec3 v=normalize(eyeIn-vIn),n=normalize(vUp);if(dot(n,v)<0.)n=-n;vec3 base=vDye,c;float alpha=1.;
float g=texture2D(grain,vIn.xz*.23+vIn.y*.17).r,fine=texture2D(grain,vIn.xz*1.7+vIn.yy*1.3).g;
// (Darker where walls, floor and ceiling meet.)
vec3 off=vec3(room.x-abs(vIn.x),min(vIn.y,room.y-vIn.y),min(vIn.z,room.z-vIn.z));float shut=mix(.55,1.,smoothstep(0.,1.1,abs(n.y)>.6?min(off.x,off.z):off.y))*mix(.8,1.,smoothstep(0.,.35,max(off.y,.0)));
if(of_==24.){c=base*(2.6);}
else if(of_==25.){c=base*(.35+2.9*beat.x*(.55+.45*sin(vHow.y*6.2832-beat.z*3.1)));}
else if(of_==22.){base*=.9+.2*fine;c=lit(vIn,n,v,base,.22,1.)*1.2+around(reflect(-v,n))*base*2.2;c*=shut;}
else if(of_==21.){float f=pow(1.-max(0.,dot(n,v)),3.);vec3 sheen=mix(vec3(.93,.98,1.),vec3(1.,.93,.90),.5+.5*sin(n.x*4.+n.y*3.+vIn.y*.8));base*=(.94+.10*g)*mix(vec3(1.),sheen,.6);c=lit(vIn,n,v,base,.28,0.)+around(reflect(-v,n))*(.05+.35*f);c*=shut;}
else if(of_==23.){base*=.82+.36*fine;c=lit(vIn,n,v,base,.95,0.)*shut;}
else if(of_==29.){c=lit(vIn,n,v,base,.30,.3)+around(reflect(-v,n))*(.05+.4*pow(1.-max(0.,dot(n,v)),4.));c*=shut;}
else if(of_==31.){c=deepSea(vHow.yz,room.x*2.,seconds)*(1.15+.6*beat.x)+around(reflect(-v,n))*.5*pow(1.-max(0.,dot(n,v)),4.);}
else if(of_==32.){float k=vHow.z;c=base*(.35+.65*beat.x);alpha=.20*pow(1.-k,1.5)*pow(max(0.,abs(dot(n,v))),1.6);}
// (Steam over a pot and a small flame, each on a sheet that knows how far across and up it is: 0 to 1. The steam wanders up and thins out.)
else if(of_==34.){float u=vHow.y,k=vHow.z,o=vIn.x*.7+vIn.z*.3,a=texture2D(grain,vec2(u*.16+o+k*.05*sin(seconds*.3+o*9.),k*.20-seconds*.055)).r,b=texture2D(grain,vec2(u*.31-o,k*.34-seconds*.085)).g,side=(u-.5+.16*(b-.5)*k*4.)*mix(3.4,2.1,k);c=vec3(1.,.93,.84)*.62;alpha=.62*smoothstep(.34,.72,a*.6+b*.5)*smoothstep(1.,.15,abs(side))*smoothstep(0.,.12,k)*pow(1.-k,1.3);}
else if(of_==35.){float u=(vHow.y-.5)*2.,k=vHow.z,w=texture2D(grain,vec2(vIn.x*3.1+vIn.z*2.3,k*.12-seconds*.30)).r-.5,tall=.62+.30*sin(seconds*9.+vIn.x*40.+vIn.z*23.)*.5+.3*w,f=k/max(tall,.2),body=smoothstep(1.,.45,abs(u+w*k*1.2)/max(.02,(1.-f)*(.55+1.1*f)))*step(f,1.);c=mix(vec3(.12,.42,1.)*1.3,vec3(1.,.55,.16)*2.6,smoothstep(.12,.55,f));alpha=body*.85;}
else if(of_==33.){float f=pow(1.-max(0.,dot(n,v)),5.);c=lit(vIn,n,v,base,.12,0.)+around(reflect(-v,n))*(.06+.6*f);c*=shut;}
else if(of_==26.){float f=pow(1.-max(0.,dot(n,v)),4.);c=around(reflect(-v,n))*(.3+1.6*f)+lit(vIn,n,v,base*.2,.04,0.);alpha=.10+.55*f;}
else if(of_==27.||of_==28.||of_==30.){float f=pow(1.-max(0.,dot(n,v)),5.),back=.30+.60*f;base*=.90+.16*g;float line=1.;
 if(of_==28.){vec2 q=vIn.xz/1.15,i=floor(q),w=abs(fract(q)-.5);float id=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),on=pow(max(0.,sin(id*6.2832+beat.z*(.8+id)*3.1416)),5.);float ring=smoothstep(1.2,.0,abs(length(vIn.xz-rays.xz)-mod(beat.z*4.,16.)));vec3 dye=mix(vec3(.05,.65,.75),vec3(1.,.52,.16),step(.62,id));dye=mix(dye,vec3(.85,.95,1.),step(.86,id));float cell=smoothstep(.485,.455,max(w.x,w.y));base=mix(vec3(.012,.02,.025),base*.2,.2);c=lit(vIn,n,v,base,.10,0.)*shut+dye*cell*(on*1.5*(.35+.65*beat.x)+ring*.7*beat.y+.03);back=.10+.5*f;alpha=1.;gl_FragColor=vec4(shown(c),1.-back*.75);return;}
 float vein=smoothstep(.035,.0,abs(texture2D(grain,vIn.xz*.045+g*.06).r-.5))*.35+smoothstep(.02,.0,abs(texture2D(grain,vIn.xz*.11+.3+g*.05).g-.5))*.2;base=mix(base,base*2.2+.04,vein);c=lit(vIn,n,v,base,.10+.10*g,0.)*shut;alpha=1.-back;}
else c=lit(vIn,n,v,base*(.86+.24*g),.75,0.)*shut;
if(through>.0){c*=mix(vec3(.62,.80,.84),vec3(.25,.4,.42),clamp(vIn.y/room.y,0.,1.));}
gl_FragColor=vec4(shown(c),alpha);}`;

/** What a room is drawn with: { solid, clear, below, lamps, set }. `all`: the world's shared values (look.js); `size`: [half as wide, high, deep]; `lamps`: [{ at, colour, strong, reach }] in the room's own measures; `calm`: the light that is everywhere. */
export const createRoomLook = (all, { size, lamps, calm = "#2b3338", dim = 1 }) => {
  const at = Array.from({ length: LAMPS }, () => new Vector4(0, 0, 0, 0.001)), of = Array.from({ length: LAMPS }, () => new Vector3());
  const shared = { lampAt: { value: at }, lampOf: { value: of }, calm: { value: new Vector3(...rgb(calm).map((v) => v * dim)) }, room: { value: new Vector3(...size) }, eyeIn: { value: new Vector3() }, rays: { value: new Vector3() }, beat: { value: new Vector4() }, film: all.film, seconds: all.seconds, grain: all.grain };
  const look = (more, own = {}) => new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...shared, through: { value: 0 }, ...own }, side: DoubleSide, toneMapped: false, ...more });
  const light = (n, { at: [x, y, z], colour, strong = 1, reach = 12 }) => { at[n].set(x, y, z, reach); of[n].set(...rgb(colour).map((v) => v * strong)); }; lamps.slice(0, LAMPS).forEach((one, n) => light(n, one));
  return { shared, light, solid: look({}), clear: look({ transparent: true, depthWrite: false }), floor: look({ transparent: true }), below: look({}, { through: { value: 1 } }), dispose() { this.solid.dispose(); this.clear.dispose(); this.floor.dispose(); this.below.dispose(); } };
};
