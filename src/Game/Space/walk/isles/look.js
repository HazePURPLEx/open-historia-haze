/*! Open Historia — what a tide city of the Liss is made of, and how things look under water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Kinds that stuff.js draws besides its own: mother of pearl, paving laid in rings, bronze, coral stone, cloth, living coral. Whatever lies under the sea is
// dimmed and coloured by the water before it, and lit in moving lines by the waves above it: seenWet stands in for seenFar everywhere.
import { SEA } from "./plan.js";

export const PEARL = 20, RINGS = 21, BRONZE = 22, STONE = 23, CLOTH = 24, CORAL = 25, PLANKS = 26;
export const WET = `uniform vec3 drink,milk;
float netted(vec2 p){float a=texture2D(grain,p).g,b=texture2D(grain,p*1.37+.41).g;return pow(clamp(1.-abs(a-b)*4.6,0.,1.),5.);}
vec3 seenWet(vec3 c,vec3 at,vec3 eye){if(at.y<${SEA.toFixed(2)}&&eye.y>${SEA.toFixed(2)}){vec3 v=at-eye;float down=${SEA.toFixed(2)}-at.y,k=down/(eye.y-at.y),s=length(v.xz)/length(v)/1.333,run=down/sqrt(max(.05,1.-s*s)),off=length(v);
 vec2 g=at.xz+toSun.xz/max(toSun.y,.2)*down*.6;float net=netted(g*.062+vec2(seconds*.0062,-seconds*.0041))*.75+netted(g*.027-vec2(seconds*.0031,seconds*.0037))*.6;c*=1.+net*1.5*smoothstep(0.,1.2,down)*exp(-down*.13)*smoothstep(260.,30.,off)-.16;
 c*=exp(-drink*(run+down*.9));c+=milk*(1.-exp(-.13*run));at=eye+v*(1.-k);}return seenFar(c,at,eye);}
`;
const KINDS = `else if(k==20.){float r=q.x,a=abs(fract(r)-.5)*2.,lines=sin(q.y*9.+mid.r*7.)*.5+.5,w=fwidth(q.y)*9.;lines=mix(lines,.5,smoothstep(.35,1.4,w));float turn_=dot(N,-look),pearl=mid.r*1.6+wide.g*2.+turn_*2.2;vec3 sheen=vec3(.5+.5*cos(6.2832*pearl),.5+.5*cos(6.2832*(pearl+.36)),.5+.5*cos(6.2832*(pearl+.62)));c*=.90+.10*lines+.14*(wide.r-.5);c*=mix(1.,.80,smoothstep(.82,1.,a)*smoothstep(1.2,.2,fwidth(r)*3.));c=mix(c,c*(.80+.42*sheen),.30*(1.-turn_)+.08);c*=1.-.16*smoothstep(.52,.8,texture2D(grain,vec2(g.x*.17,g.y*.017)).r);float seam=max(line(fract(q.y/2.3+.5*mod(floor(r),2.))-.5,.0045),0.)*smoothstep(70.,14.,off);c*=1.-.42*seam;vec4 near_=texture2D(grain,g*2.3);c*=1.+.10*(near_.r-.5)*close;rough_=.24+.16*fine.r+.14*(near_.g-.5)*close;bump_=.05;lean.y=cos(q.y*9.+mid.r*7.)*.035*close;}
else if(k==21.){float r=length(q),a=atan(q.y,q.x),row=floor(r/.92),n=max(6.,floor(row*5.6)),t=a/6.2832*n+.5*mod(row,2.);float jr=min(fract(r/.92),1.-fract(r/.92))*.92,ja=min(fract(t),1.-fract(t))*6.2832*r/n,px=fwidth(r)+.0001,j=1.-min(smoothstep(0.,.016+px,jr),smoothstep(0.,.016+px,ja));j*=smoothstep(50.,12.,off);float id=dice(vec2(row,floor(t))+luck*31.),band=step(.5,dice(vec2(row,luck*7.)+3.))*step(mod(row,4.),.5);c*=.84+.20*id+.18*(mid.r-.5)+.14*(wide.r-.5);c=mix(c,mix(vec3(.10,.30,.30),vec3(.16,.40,.38),id)*(.8+.4*fine.r),band*.86);float gem=step(.93,id)*(1.-band);c=mix(c,vec3(.62,.36,.22)*(.8+.4*fine.r),gem*.55);c*=1.-.5*j;rough_=mix(.42,.22,band)+.28*fine.r;bump_=.06;}
else if(k==22.){float worn=smoothstep(.42,.72,mid.r*.6+wide.g*.4);c=mix(c*(.75+.4*fine.r),vec3(.13,.29,.25)*(.7+.6*fine.g),worn*.45);metal_=mix(1.,.15,worn*.45);rough_=.30+.35*worn+.1*fine.r;bump_=.05;}
else if(k==23.){float holes=smoothstep(.60,.72,fine.g)*close;c*=.80+.28*mid.r+.12*(fine.r-.5);c*=1.-.45*holes;float tide=vAt.y-(${SEA.toFixed(2)})+.5*(mid.r-.5);c=mix(c,mix(vec3(.055,.085,.045),vec3(.13,.12,.07),fine.r),smoothstep(.75,.1,tide)*.9);rough_=mix(.35,.9,smoothstep(.1,.7,tide));bump_=.5;}
else if(k==24.){float x=sin(q.x*900.)*sin(q.y*900.)*close*.05;c*=.86+.2*mid.r+x+.10*sin(q.x*7.+mid.r*3.);float through=max(0.,dot(-N,toSun));glow=c*through*.75;rough_=.9;lean.x=cos(q.x*7.+mid.r*3.)*.12;}
else if(k==25.){c*=.55+.6*fine.g+.25*mid.r;c=mix(c,vec3(.80,.74,.62),smoothstep(.62,.8,fine.r)*.4);rough_=1.;bump_=.9;}
else if(k==26.){float b=q.y/.42,id=floor(b),f=min(fract(b),1.-fract(b));c*=.80+.26*dice(vec2(id,luck*9.))+.22*(texture2D(grain,vec2(q.x*.11,id*.37+q.y*1.1)).r-.5);c*=1.-.6*smoothstep(.03+fwidth(b),.0,f)*smoothstep(45.,10.,off);rough_=.55+.25*fine.r;bump_=.08;}
`;
export const ISLES = Object.freeze({ key: "isles", head: WET, kinds: KINDS, seen: "seenWet" });
