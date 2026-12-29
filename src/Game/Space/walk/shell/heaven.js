/*! Open Historia — what is seen from the edge of the unfinished shell: the dim star, the shell's inner side and the ribs of what is missing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The shell is a ball of radius 1 with the star at its middle, and whoever looks stands on it, at the edge of what is built. All below that edge is there, all above it only the ribs. Drawn from the same numbers as from space
// (world/homesGl.js, look 17): the star is 0.4 as wide as the shell.
import { BackSide, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry } from "three";
import { FAR, SKY } from "../air.js";

const HEAVEN = `uniform sampler2D grain;uniform vec3 heart;uniform float full;
float dice3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float skin_(vec3 w,float s){vec3 a=pow(abs(w),vec3(4.));a/=a.x+a.y+a.z;return texture2D(grain,w.yz*s).r*a.x+texture2D(grain,w.zx*s+.31).r*a.y+texture2D(grain,w.xy*s+.67).r*a.z;}
vec3 stars_(vec3 w){vec3 c=vec3(0.);for(int k=0;k<2;k++){float n=k==0?95.:210.;vec3 p=w*n,id=floor(p);float r=dice3(id+float(k)*17.);if(r>.985){vec3 at=id+.3+.4*vec3(dice3(id+3.),dice3(id+5.),dice3(id+7.));float d=length(p-at);c+=mix(vec3(1.,.82,.62),vec3(.75,.84,1.),dice3(id+11.))*smoothstep(.16,.0,d)*(k==0?1.6:.7)*(.3+pow(dice3(id+13.),3.)*2.);}}
 vec3 pole=normalize(vec3(.45,.62,.64));float band=exp(-pow(dot(w,pole)*3.4,2.)),cl=skin_(w,.55)*.6+skin_(w,1.4)*.4;c+=vec3(.060,.052,.085)*band*smoothstep(.34,.70,cl)+vec3(.05,.03,.025)*band*smoothstep(.56,.72,cl);return c;}
// The dim star: grains that boil slowly, spots with a frayed edge, bright threads round them, and darker and redder toward its rim. v: on it, from its middle; m: how squarely it is seen.
vec3 ember_(vec3 v,float m){vec3 o=vec3(.0004*seconds,0.,.0003*seconds),y=v+.035*(vec3(skin_(v,1.1),skin_(v+.3,1.1),skin_(v+.6,1.1))-.5);float a=skin_(v+.17,.33)*.6+skin_(v+.31,.9)*.4,g=1.-abs(2.*skin_(y+o,4.7)-1.),f=1.-abs(2.*skin_(y-o,11.)-1.),t=skin_(y+.5,26.);
 float s=skin_(v+.71,.62)*.62+skin_(y+.13,2.3)*.26+skin_(y,7.)*.12,spot=smoothstep(.375,.315,s),half_=smoothstep(.43,.37,s),net_=pow(max(0.,1.-abs(2.*skin_(y+.8,1.9)-1.)),7.)*smoothstep(.50,.62,skin_(v+.45,.7));
 float h=a*.50+g*.24+f*.16+t*.10;vec3 c=mix(vec3(.42,.075,.014),vec3(1.22,.46,.115),smoothstep(.36,.70,h));c*=.74+.34*f*g+.22*t;c+=vec3(1.1,.62,.24)*net_*.30;c=mix(c,vec3(.42,.095,.020)*(.6+.6*t),half_*.75);c=mix(c,vec3(.085,.016,.006),spot*.88);
 float rim=pow(clamp(m,0.,1.),.62);return c*vec3(.80,.66,.60)*mix(vec3(.20,.075,.045),vec3(1.),rim);}
vec3 heaven(vec3 w){
 float px=max(length(fwidth(w)),1e-5),s=dot(w,heart);vec3 c=stars_(w)*full;float cw=cos(.4119),near_=0.;vec3 warm=vec3(1.,.42,.13);
 float out_=acos(clamp(s,-1.,1.))-.4119;c+=warm*(exp(-max(out_,0.)*11.)*.30+exp(-max(out_,0.)*3.4)*.055);{vec3 r_=normalize(w-heart*s);float o=max(out_,0.),fl=skin_(r_+.02*seconds*.01,1.7),fm=skin_(r_+vec3(o*2.5),6.);c+=vec3(1.,.30,.07)*(exp(-o*70.)*.50+exp(-o*(110.-70.*smoothstep(.50,.75,fl)))*smoothstep(.40,.80,fm*.6+fl*.5)*.45);}
 // (Where this ray meets the shell again, and the star before it.)
 if(s>.02){float t=2.*s;vec3 p=w*t-heart;float lat=asin(clamp(p.y,-1.,1.)),a=atan(p.z,p.x),w2=px*t/max(.12,s);
  vec3 lit=vec3(.115,.125,.150)*warm*.95;
  if(p.y<0.){float n=64.;vec2 g=vec2(a,lat)*n/6.2832;g.x*=1.;vec2 f=fract(vec2(g.x-g.y*.5,g.y));vec2 id=floor(vec2(g.x-g.y*.5,g.y));float up_=step(1.,f.x+f.y);float e=min(min(f.x,f.y),abs(1.-f.x-f.y)),one=dice3(vec3(id,up_));float seam=smoothstep(.030+w2*10.,.010,e)*min(1.,.02/(w2*10.+.001));float r_=skin_(p,1.7),r2=skin_(p,8.),r3=skin_(p,23.);vec2 f4=fract(vec2(g.x-g.y*.5,g.y)*4.);float e4=min(min(f4.x,f4.y),abs(1.-f4.x-f4.y)),fine_=smoothstep(.05+w2*40.,.02,e4)*min(1.,.05/(w2*40.+.001)),own4=dice3(vec3(floor(vec2(g.x-g.y*.5,g.y)*4.),7.));c=lit*(.40+.75*one*r_+.30*r_)*(.55+.55*r2+.35*r3)*(.86+.28*own4)*(1.-.35*fine_)*(1.-.6*seam)*(.55+.45*smoothstep(0.,-.35,p.y))+warm*.05*exp(-max(out_,0.)*6.);
  // (Over the middle of it lies the star's own glow.)
  }
  else{float n=24.;vec2 g=vec2(a,lat)*n/6.2832;float col=floor(g.x+.5),far_=dice3(vec3(col,3.,9.));float reach_=.16+1.25*far_*far_;float rib=abs(fract(g.x+.5)-.5)*6.2832/n*cos(lat),on_=smoothstep(reach_+.02,reach_,lat);float line_=smoothstep(.0085+w2,.0085,rib)*min(1.,.017/(w2+.004))*on_;
   float sect=.5*(smoothstep(.0,.05,reach_-lat));vec2 f2=fract(g*2.+vec2(g.y,0.));float hoop=abs(fract(g.y*2.+.5)-.5)*3.1416/n,nb=max(dice3(vec3(floor(g.x+.5),3.,9.)),0.);float there=step(lat,.12+.9*min(dice3(vec3(floor(g.x),3.,9.)),dice3(vec3(floor(g.x)+1.,3.,9.)))*1.1);float thin_=smoothstep(.0032+w2,.0032,hoop)*min(1.,.0064/(w2+.002))*there;
   float dg=min(abs(fract(g.x*2.+g.y*2.+.5)-.5)*.7,abs(fract(g.x*2.+.5)-.5)*cos(lat))*3.1416/n;thin_=max(thin_,.7*smoothstep(.0022+w2,.0022,dg)*min(1.,.0044/(w2+.002))*there);
   // (Plates that were hung already.)
   vec2 id=floor(g*2.);float plate_=step(.86-.7*smoothstep(.25,.0,lat),dice3(vec3(id,21.)))*there*step(1.,fract(g.x*2.)+fract(g.y*2.));float gr_=.55+.55*skin_(p,8.)+.35*skin_(p,23.);
   float cover=max(max(line_,thin_*.9),plate_*.96)*smoothstep(.55,1.05,t);c=mix(c,lit*gr_*(.55+.6*skin_(p,1.9))*(1.+.5*line_),cover);}
 }
 float inside=s>cw?1.:0.;if(s>cw-.01){float b=s,h=b*b-1.+.16;if(h>0.){float t=b-sqrt(h);vec3 v=(w*t-heart)/.4;float m=max(0.,-dot(v,w));c=mix(c,ember_(v,m),smoothstep(0.,px*.35+.0006,h));}}
 return c;}`;
export const createHeaven = (all) => {
  const stuff = new ShaderMaterial({ side: BackSide, depthWrite: false, depthTest: false, uniforms: { ...all, full: { value: 1 } }, vertexShader: "varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}", fragmentShader: `precision highp float;varying vec3 d;${SKY}${FAR}${HEAVEN}void main(){vec3 w=normalize(d);vec3 c=heaven(w);c+=skyBare(vec3(w.x,abs(w.y),w.z))*pow(1.-abs(w.y),6.)*.22;gl_FragColor=vec4(c,1.);}` });
  const mesh = new Mesh(new SphereGeometry(1, 64, 40), stuff); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, around(renderer) { const only = new Scene(), was = mesh.parent; only.add(mesh); stuff.uniforms.full.value = 0; const pm = new PMREMGenerator(renderer), made = pm.fromScene(only, 0.01, 0.1, 10); pm.dispose(); stuff.uniforms.full.value = 1; was?.add(mesh); return made; }, dispose() { mesh.geometry.dispose(); stuff.dispose(); } };
};
