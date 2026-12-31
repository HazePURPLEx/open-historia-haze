/*! Open Historia — made worlds: jellyfish, how they are built and how they pulse © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A bell of clear skin with eight petals round a double heart, one half blue and one green like the suns it lives under. It closes fast and opens slowly; its hem follows a moment later, then the long bands below it, then the threads, each part
// carried by the one before. With each beat light runs from the heart along the ribs to the hem: by day one hardly sees it, at dusk it is what lights the water.
import { animalLook, clay, SEEN } from "./light.js";

/** `fine`: 1 near by. `on`: round it (or which one), along it, which part (0 bell, 1 its heart, 2 bands, 3 threads, 4 its light in the water), and what is its own or across. */
export const bellShape = (fine = 1) => {
  const net = clay(), less = (n, least) => Math.max(least, Math.round(n * fine)), lay = (nu, nv, own) => net.sheet((u, v) => [u, v, 0], nu, nv, own), many = fine > 0.6 ? 6 : 4;
  lay(1, 1, (u, v) => [u, v, 4, 0]);
  for (let k = 0; k < (fine > 0.6 ? 24 : 8); k += 1) lay(1, less(14, 5), (u, v) => [(k + 0.5) / (fine > 0.6 ? 24 : 8), v, 3, u * 2 - 1]);
  for (let k = 0; k < many; k += 1) lay(less(3, 1), less(26, 8), (u, v) => [k / many, v, 2, u * 2 - 1]);
  for (const k of [0, 1]) lay(less(10, 5), less(6, 3), (u, v) => [u, v, 1, k]);
  lay(less(64, 24), less(14, 6), (u, v) => [u, v, 0, 0]);
  return net.done();
};
// `at`: middle and which way it leans; `how`: how far it leans, its luck, size (across, metres), where in its beat it is; `own`: how it drifts (x, z), the height of its water, 1 where one can't see into the water.
const FORM = `float beat_(float p){p=fract(p);return p<.30?pow(sin(p/.30*1.5708),2.):pow(cos((p-.30)/.70*1.5708),1.5);}
vec3 bell_(float u,float v,float beat){float a=u*6.28318,lobe=cos(a*8.),c=beat_(beat-v*.13),late=beat_(beat-.20),w=v*(1.+.09*lobe*v*v*v*v),o=w*1.52,r=sin(o)*(1.-.30*c*smoothstep(.1,1.,v)),y=cos(o)*(.62+.17*c);r*=1.-.035*lobe*v*v*(1.+c);r+=.12*(.45-late)*smoothstep(.72,1.,v);y-=.10*smoothstep(.7,1.,v)*(.4+c);r+=.012*sin(a*32.+v*9.)*smoothstep(.75,1.,v);return vec3(cos(a)*r,y,sin(a)*r)*.5;}
vec2 sway_(float s,float luck,float go){return vec2(sin(go*.62-s*3.3+luck*40.)+.5*sin(go*1.1-s*6.1+luck*17.),cos(go*.53-s*2.9+luck*23.)+.5*sin(go*.97-s*5.3+luck*31.));}`;
export const bellLook = (all, light, { skin, rib, heart, heart2, band, glow, glow2 }) => {
  const v = (hex) => { const n = parseInt(hex.slice(1), 16), f = (c) => ((c / 255) ** 2.2).toFixed(4); return `vec3(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  return animalLook({ ...all, ...light }, { writes: false,
    vertex: `attribute vec4 on,at,how,own;varying vec4 vOn;varying vec3 vN,vOwn;uniform float lamps;${SEEN}${FORM}
void main(){float u=on.x,v=on.y,luck=how.y,go=seconds+luck*90.,beat=how.w,size=how.z,part=on.z,shut=step(.5,own.w);vec3 p,n=vec3(0.,1.,0.);vOn=on;vOwn=vec3(luck,beat,size);
if(part<.5){p=bell_(u,v,beat);vec3 a=bell_(u+.004,v,beat)-bell_(u-.004,v,beat),b=bell_(u,min(v+.02,1.),beat)-bell_(u,max(v-.02,0.),beat);n=normalize(cross(b,a)+vec3(0.,1e-6,0.));}
else if(part<1.5){float s=on.w*2.-1.,a=u*6.28318,o=v*3.14159;vec3 q=vec3(sin(o)*cos(a),cos(o),sin(o)*sin(a));float f=1.+.10*sin(a*5.+o*4.)*sin(o);p=q*vec3(.066,.085,.092)*f*(1.+.10*beat_(beat-.05))+vec3(s*.062,.155+.03*beat_(beat),0.);n=q;}
else if(part<2.5){float a=(u+.07*luck)*6.28318+v*1.1,c=beat_(beat-.18-v*.45);vec2 w=sway_(v,luck+u*.13,go);float wide=(.052+.03*sin(v*9.+u*30.))*pow(max(1.-v,0.),.55)*smoothstep(-.05,.08,v)+.003,ruff=sin(v*58.+on.w*1.8+u*20.-go*.8)*.030*abs(on.w)*(1.-v*.6);vec2 r=vec2(cos(a),sin(a)),t=vec2(-r.y,r.x);p=vec3(r*(.055+.10*v+.03*c*v)+t*(on.w*wide)+r*ruff+w*(.10*v*v+.02*v),0.).xzy;p.y=.10-v*(1.55+.35*fract(u*7.3+luck))+.11*c*v;n=normalize(vec3(r.x+t.x*cos(v*58.)*.7*on.w,.25,r.y+t.y*cos(v*58.)*.7*on.w));p.xz-=own.xy*v*v*.55/size;}
else if(part<3.5){float s=v,c=beat_(beat-.24-s*.55);p=bell_(u,1.,beat);vec2 w=sway_(s*1.2,luck+u*.31,go);float a=u*6.28318;p.xz+=vec2(cos(a),sin(a))*(.09*s-.10*c*s*(1.-s))+w*(.13*s*s+.015*s);p.xz-=own.xy*s*s*.9/size;p.y-=s*(1.9+.9*fract(u*57.+luck*3.))-.13*c*s;}
else p=vec3(0.,.12,0.);
float a=how.x,s=sin(a),c=cos(a),lag=part>1.5&&part<3.5?1.-.75*v:1.;s*=lag;c=sqrt(max(0.,1.-s*s));vec2 d=vec2(cos(at.w),sin(at.w));vec3 q=p;float along=dot(p.xz,d);q.xz+=d*(along*c+p.y*s-along);q.y=p.y*c-along*s;along=dot(n.xz,d);vec3 m=n;m.xz+=d*(along*c+n.y*s-along);m.y=n.y*c-along*s;vN=m;vec3 w_=at.xyz+q*size;
if(part>3.5||part>2.5){vec3 to=normalize(eye-w_);if(part>3.5){vec3 x=normalize(cross(vec3(0.,1.,0.),to)+vec3(1e-4,0.,0.)),y=cross(to,x);w_+=(x*(u*2.-1.)+y*(v*2.-1.))*size*(lamps>.3?1.7:0.);}else{vec3 x=normalize(cross(vec3(0.,1.,.1),to));float far_=distance(w_,eye);w_+=x*on.w*max(size*.0042*(1.-v*.7),far_*.0006);vOn.w=min(1.,size*.0042/(far_*.0006));}}
gl_Position=seen_(w_,own.z,shut);if(part>3.5&&lamps<=.3)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragment: `varying vec4 vOn;varying vec3 vN,vOwn;
void main(){vec3 v=normalize(vAt-eye),n=normalize(vN);float part=vOn.z,luck=vOwn.x,beat=vOwn.y,edge=1.-abs(dot(n,v)),solid=0.,night=smoothstep(.2,.9,lamps);vec3 c=vec3(0.),glow=vec3(0.),hue=mix(${v(glow)},${v(glow2)},smoothstep(.35,.65,luck));
vec3 light=wlSun*(.45+.55*abs(dot(n,toSun)))+around_(n)*1.2+wlSun*pow(max(dot(v,toSun),0.),4.)*.8;
if(part<.5){float a=vOn.x*16.,t=vOn.y,px=fwidth(a),rib=smoothstep(.10+px,.02,abs(fract(a)-.5)*(.35+t))*smoothstep(1.2,.3,px),fork=smoothstep(.09,.02,abs(abs(fract(a)-.5)-.5*smoothstep(.55,1.05,t)*.55))*smoothstep(.55,.7,t)*smoothstep(1.2,.3,px);vec4 g=texture2D(grain,vec2(vOn.x*2.,t*.5)+luck);float hem=smoothstep(.90,.985,t),run=exp(-pow((t-fract(beat*1.)*1.5+.05)*5.,2.));
c=mix(${v(skin)},${v(rib)},max(rib,fork)*.75+hem*.5)*(.85+.4*g.r);solid=clamp(.10+.55*pow(edge,2.2)+.22*max(rib,fork)+.38*hem+.10*g.g*smoothstep(.5,.0,t),0.,.88);c=c*light+wlSun*pow(max(dot(n,normalize(toSun-v)),0.),70.)*.7;
glow=hue*(pow(edge,2.5)*.35+max(rib,fork)*(.18+2.2*run)+hem*(.5+1.4*run)+.05);}
else if(part<1.5){vec3 h=vOn.w<.5?${v(heart)}:${v(heart2)};float g=texture2D(grain,vOn.xy*vec2(2.,1.)+luck).r;c=h*(.7+.6*g)*light;solid=.72;glow=h*(.7+.5*beat_(beat))*(1.5-edge*.7)*2.2;}
else if(part<2.5){float x=abs(vOn.w),g=texture2D(grain,vec2(vOn.y*3.+vOn.x,vOn.w*.3)).g,run=exp(-pow((fract(beat-.3)-vOn.y)*4.,2.));c=${v(band)}*(.7+.6*g)*light;solid=(.30+.30*smoothstep(.55,1.,x)+.25*edge)*(1.-vOn.y*.75);glow=mix(${v(band)},hue,.5)*(.16+.9*run+.3*smoothstep(.7,1.,x))*(1.-vOn.y);}
else if(part<3.5){float run=exp(-pow((fract(beat-.4)-vOn.y)*5.,2.));c=${v(skin)}*light;solid=.55*(1.-vOn.y)*vOn.w;glow=hue*(.25+1.6*run)*(1.-vOn.y)*vOn.w;}
else{vec2 p=vOn.xy*2.-1.;float r=dot(p,p);if(r>=1.)discard;glow=hue*pow(1.-r,3.)*.075*(1.+.5*beat_(beat-.1));}
glow*=night*1.25;wet_(c,glow,solid);gl_FragColor=out_(c,glow,solid);}`.replace("void main", `${FORM.split("\n")[0]}\nvoid main`),
  });
};
