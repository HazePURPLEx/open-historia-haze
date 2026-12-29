/*! Open Historia — what the houses, quays and bridges of a real town are made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// walk/stuff.js draws what every city has: walls with rooms behind their windows, glass, paint. These are a town's own, by the numbers of houses.js MADE.
import { createStuff } from "../walk/stuff.js";
import { MADE } from "./houses.js";
import { PAVING } from "./paving.js";

const KINDS = `else if(k==${MADE.lead}.){c*=.72+.35*mid.r+.30*(wide.r-.5)+.12*(fine.r-.5);float s1=line(fract(q.x/2.6)-.5,.012);c*=1.-.25*s1*smoothstep(160.,20.,off);rough_=.85;bump_=.12;}
else if(k==${MADE.slate}.){float r_=q.y/.32,cl=q.x/.30+.5*mod(floor(r_),2.),row=fract(r_);c*=.78+.30*dice(floor(vec2(cl,r_)))*smoothstep(90.,15.,off)+.25*mid.r;c*=1.-.35*smoothstep(.16,.0,row)*smoothstep(70.,12.,off);rough_=.62;bump_=.1;}
else if(k==${MADE.plain}.){c*=.88+.16*mid.r+.16*(wide.r-.5);c*=1.-.14*smoothstep(.45,.75,texture2D(grain,vec2(g.x*.13,g.y*.014)).r);rough_=.92;bump_=.35;
 if(worn>.5&&an.y<.5){float clay=smoothstep(.10,.22,max(vTint.r,max(vTint.g,vTint.b))-min(vTint.r,min(vTint.g,vTint.b)));vec3 a;vec2 b;float e;worked(g,0.,2.);a=skin;b=lies;e=dull;worked(g+luck*5.,1.,2.);a=mix(vec3(dot(a,vec3(.333))),a,.4);skin=mix(skin,mix(vec3(1.),a,.75)*mix(vec3(1.),mix(vec3(dot(skin,vec3(.333))),skin,.4),.30),clay);lies=mix(lies*.8,b*.8,clay);c*=mix(vec3(1.),skin,.9);lean+=lies*.6;bump_=.15;float foot=smoothstep(1.25,.05,q.y+.7*(mid.r-.5));c*=1.-.35*foot*step(q.y,4.);}}
else if(k==${MADE.stone}.){vec2 p=vec2(q.x/1.25,q.y/.52);p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p),e=min(f,1.-f)*vec2(1.25,.52);c*=.74+.26*dice(floor(p))*smoothstep(120.,30.,off)+.30*mid.r+.2*(wide.r-.5);c*=1.-.45*smoothstep(.022+fwidth(q.x)*.5,.004,min(e.x,e.y))*smoothstep(70.,16.,off)*step(an.y,.5);rough_=.9;bump_=.3;}
else if(k==${MADE.leaf}.){c*=.55+.9*texture2D(grain,g*.31).r*smoothstep(1500.,300.,off)+.45*smoothstep(300.,1500.,off);rough_=1.;bump_=1.;}
else if(k==${MADE.paved}.){c=flags(q,off,rough_,lean);bump_=0.;}
else if(k==${MADE.road}.){c=asphalt(vec2(q.x,q.y),q.x,q.y,luck*16.,0.,99.,off,rough_,lean);bump_=0.;}
else if(k==${MADE.rails}.){c=rails(abs(q.y)>1.1?abs(q.y)-1.7:q.y,q.x,q,off,rough_,lean);bump_=0.;}
`;
/** `all`: what the picture of a place shares (walk/scene.js). (No red dust and no sand lies on it: that is another world's.) */
export const townStuff = (all) => createStuff({ ...all, dusted: { value: 0 }, sandy: { value: 0 } }, { extra: { key: "town", head: PAVING, kinds: KINDS } });
