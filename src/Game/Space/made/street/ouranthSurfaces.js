/*! Open Historia — made worlds: what the Ouranth's avenue is made of, close up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pieces of shader for made/street/street.js. Everything here has hard edges of its own, worked out for each point of the screen: veins, the lines a shell grows by, the small plates of mother-of-pearl, the bars of a window and the room behind it, the joints
// of the floor. Each fades out before it would be finer than the screen can show, so that nothing flickers.

const head = `
vec3 h3_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// (A place pushed about by soft waves: what veins and lines follow. The same from every side, so no seam on round things.)
vec3 flows(vec3 p){p+=.34*sin(p.yzx*1.3+vec3(0.,1.7,4.1));p+=.12*sin(p.zxy*2.9+vec3(2.3,.4,5.2));return p+.018*sin(p.yzx*6.7+vec3(1.1,3.9,.6));}
// (A line wherever v is a whole number: w how broad it is, in the measure of v; never thinner than the screen shows, and then fainter.)
float line_(float v,float w){float a=max(fwidth(v),1e-5),d=abs(fract(v+.5)-.5);return(1.-smoothstep(w,w+a*1.3,d))*min(1.,w/a*1.5+.12)*smoothstep(.55,.18,a);}
float vein_(float v,float w){float a=max(fwidth(v),1e-5);return(1.-smoothstep(w*.35,w+a*1.2,abs(v)))*min(1.,w/a+.15);}
// (The little plates mother-of-pearl is laid of: how near the joint, and two numbers of its own.)
vec3 plates_(vec3 p){vec3 i=floor(p),f=p-i,own=vec3(0.);float a=9.,b=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(float(x),float(y),float(z)),o=h3_(i+g),t=g+o-f;float d=dot(t,t);if(d<a){b=a;a=d;own=o;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),own.xy);}
vec3 film_of(float t){return .5+.5*cos(6.2832*(t+vec3(.0,.33,.64)));}
`;

// Pearl: white, with grey and rose veins, the fine lines it grew by, and colour that flashes where plates lean towards the light.
const pearl = `
float S_=off>230.?.09:off>90.?.33:1.;vec3 w=flows(vAt*.9*S_),w2=flows(vAt.zxy*2.1*S_+7.);float px=length(fwidth(vAt)),a=dot(w,vec3(1.3,2.1,.8)),b_=dot(w2,vec3(.9,-1.1,1.7)),open_=smoothstep(.0,.16,lum(vLight/max(vDye.rgb,vec3(.03))));
float big_=vein_(sin(a*1.1+.8*sin(b_*.7)),.030),thin_=vein_(sin(b_*2.3+a),.022)*.7,grown=line_(a*1.9,.030),hair=line_(a*9.5+b_*.3,.07);
float cloud=smoothstep(-.35,.75,sin(a*.7+1.)*sin(b_*.45+2.)),lean_=0.;vec3 m=n;float joint=0.;
if(off<11.&&kind>9.5){float k=smoothstep(11.,5.,off);vec3 t=plates_(vAt*vec3(34.,15.,34.)+w*4.);joint=(1.-smoothstep(.02,.07+px*30.,t.x))*k;lean_=(t.y-.5)*k*.6;m=normalize(n+(vec3(t.y,t.z,fract(t.y*7.3))-.5)*.08*k);}
m=normalize(m+(vec3(small.g,fine.r,small.b)-.5)*.02*near_);
float t_=dot(reflect(look,m),vec3(.9,1.3,.7))*.55+a*.21+nv*.5+lean_*.9;vec3 film_=film_of(t_);float flash=smoothstep(.30,.95,cloud)*(.45+.55*smoothstep(.2,.9,.5+.5*sin(b_*3.1+a*2.)));
c*=mix(vec3(1.),vec3(.76,.70,.80),big_*.75);c*=mix(vec3(1.),vec3(.80,.74,.78),thin_*.6);c*=1.-.12*grown-.06*hair*(.4+.6*cloud);c*=1.-.07*joint+.13*lean_;
float s_=lum(vLight/max(vDye.rgb,vec3(.05)));c*=mix(.50,1.28,smoothstep(.06,.80,s_))*mix(vec3(.93,.86,1.06),vec3(1.05,1.,.95),smoothstep(.2,.9,s_));
c*=mix(vec3(1.),.52+.96*film_,(.16+.62*flash)*(.45+.55*(1.-nv)));
vec3 q=seen(reflect(look,m),rough*.45);c+=q*mix(vec3(1.),.55+.9*film_,.25+.55*flash)*(.085+.075*flash+(1.-rough)*.95*pow(1.-nv,3.))*open_*(1.-.4*grown);`;

// Windows: bars of gold, panes that are each a little otherwise, and a room behind them that moves as one passes. dye: a number of its own, how bright, and which of the two shapes it has (street.py \`windows\`).
const panes = `if(vDye.b<.06){
// (The star: grains that boil, dark threads between them, arches of fire at its rim.)
vec3 o=normalize(vWay),p=o*5.+vec3(0.,seconds*.006,0.);p+=.45*sin(p.yzx*1.7+seconds*.02)+.22*sin(p.zxy*3.9+2.);vec3 q=o*17.;q+=.5*sin(q.yzx*.9+seconds*.03)+.25*sin(q.zxy*2.3+1.);vec3 g=plates_(q),g2=plates_(q*2.3+4.);float wide_=.5+.5*sin(p.x*1.3+sin(p.y*1.9)*1.4)*sin(p.z*1.5+p.x*.7),thread=1.-smoothstep(.02,.30,g.x),small_=1.-smoothstep(.0,.35,g2.x),rim_=1.-clamp(-dot(look,n),0.,1.);
float hot=clamp(.30+.62*wide_+.22*(g.y-.5)-.42*thread-.16*small_,0.,1.);hot=mix(hot,1.,pow(rim_,5.)*.35);c=mix(vec3(.85,.10,.006),vec3(3.1,1.05,.16),hot*hot)+vec3(1.6,1.25,.55)*smoothstep(.72,1.,hot)*1.5;c*=.62+.38*pow(1.-rim_,.5);
}else if(vDye.b>.38&&vDye.b<.62){
// (A ball that keeps a memory: clear glass, threads of light turning in it, and sparks.)
vec3 own=vDye.r<.16?vec3(1.,.40,.10):vDye.r<.33?vec3(1.,.58,.34):vDye.r<.50?vec3(.56,.38,1.):vDye.r<.66?vec3(.40,.60,1.):vDye.r<.83?vec3(1.,.46,.70):vec3(.34,.86,.78);vec3 o=refract(look,n,.72),p=vAt*6.+o*1.6;p+=.6*sin(p.yzx*1.6+1.)+.3*sin(p.zxy*3.3+2.);float px=length(fwidth(p)),t1=vein_(sin(p.x*1.3+p.y),.10),t2=vein_(sin(p.z*1.9-p.y*1.2+1.),.07),mist=.5+.5*sin(p.x*.8+p.z)*sin(p.y*.9+2.);vec3 s_=vAt*26.+o*9.,i_=floor(s_),h_=h3_(i_);float spark=smoothstep(.34,.12,length(s_-i_-.5-(h_-.5)*.3))*step(.90,h_.x)*smoothstep(1.6,.4,px*4.);
c=own*vDye.g*(.10+.62*mist*mist*nv+1.15*t1*(.3+nv)+.8*t2*nv+.5*pow(nv,6.))+mix(own,vec3(1.),.5)*spark*2.6*vDye.g;vec3 r=seen(reflect(look,n),.03);c+=r*(.06+.94*fr)*1.2+vec3(.9,.85,1.)*pow(max(dot(reflect(look,n),normalize(vec3(-.45,.80,.30))),0.),220.)*1.6;
}else{
vec2 p=vec2(vOn.x-1.,vOn.y),e=max(fwidth(p),vec2(1e-5));float great=step(.5,vDye.b),W=mix(.185,.33,great),S=mix(3.6,5.6,great),y=clamp(p.y,0.,1.),aa=max(e.x,e.y);
float hw=pow(max(1.-pow(y,2.7),0.),.9)*(.86+.20*sin(3.14159*min(y*1.25,1.)))*W,id=vDye.r*61.,near1=min(1.,.0045/aa+.25);
float bar=min(abs(p.x),9.);if(great>.5){bar=min(bar,abs(abs(p.x)-hw*.5));bar=min(bar,abs(abs(p.x)-abs(hw*cos(y*3.3))));bar=min(bar,min(abs(y-.20-.05*(1.-p.x*p.x/(hw*hw+1e-4))),abs(y-.47-.05*(1.-p.x*p.x/(hw*hw+1e-4)))));}else bar=min(bar,abs(abs(p.x)-abs(hw*sin(y*7.5))));
bar=min(bar,(hw-abs(p.x))*.8);float gold_=(1.-smoothstep(.0055,.0055+aa*1.2,bar))*near1,shade_=1.-smoothstep(.0,.030,bar)*.0-(1.-smoothstep(.004,.026,bar))*.35;
vec3 tx=normalize(cross(vec3(0.,1.,0.),n));float deep=max(-dot(look,n),.12);vec2 go=vec2(dot(look,tx)*sign(dot(cross(vec3(0.,1.,0.),n),tx)),look.y)/deep;
vec2 back=p+go*(2.6/S),mid=p+go*(1.1/S);float far_=smoothstep(.02,.06,aa);
// (The back of the room: niches in its wall, a floor that shines, a ceiling in the dark.)
vec2 cell=vec2(fract(back.x*4.2+id)-.5,back.y);float ax=max(fwidth(back.x)*4.2,fwidth(back.y)*2.),arch=1.-smoothstep(.0,ax+.01,max(abs(cell.x)-.30*sqrt(clamp(1.-pow(max(cell.y-.30,0.)/.34,2.),0.,1.)),max(cell.y-.64,.08-cell.y)));
float wall_=mix(.55,1.05,arch)*(1.-.45*smoothstep(.45,1.,back.y)),floor1=smoothstep(.05,.03,back.y);wall_=mix(wall_,.34+.3*arch,floor1);
// (Before it stems and hanging lamps.)
vec2 c2=vec2(fract(mid.x*2.3+id*1.7)-.5,mid.y);float am=max(fwidth(mid.x)*2.3,fwidth(mid.y)),stem=1.-smoothstep(.045,.05+am,abs(c2.x-.27)-.03*smoothstep(.5,1.,c2.y)),lamp1=length((vec2(c2.x+.18,(c2.y-.50-.16*fract(id*3.1))*2.3)));
float much=(1.-.62*stem)*wall_;vec3 warm_=mix(vec3(1.,.30,.055),vec3(1.,.47,.16),clamp(wall_*.9-.1,0.,1.));vec3 room=warm_*much*.80+vec3(1.,.70,.40)*((1.-smoothstep(.05,.06+am*1.3,lamp1))*2.6+.55*exp(-lamp1*7.));
room=mix(room,vec3(1.,.37,.09)*.62,far_*.7);vec2 pane_=vec2(floor((p.x/max(hw,.01))*2.+2.),floor(y*3.6));float each=.78+.44*hash_(pane_+id);
c=room*each*shade_*(.05+1.45*vDye.g)+vLight*.25;vec3 r=seen(reflect(look,normalize(n+(vec3(hash_(pane_+id+3.),hash_(pane_+id+5.),0.)-.5)*.05)),.05);c+=r*(.05+.75*fr);
c=mix(c,(r*.9+vec3(.16,.10,.05))*vec3(1.15,.74,.27)+vec3(.05,.025,.006),gold_);}`;

// The floor: great plates of pale marble in wide bows, a thread of gold in every third joint, and a polish that mirrors clearly.
const floor = `
if(over_>-9e3)discard;vec3 look=vAt-eye;float off=length(look);look/=off;vec2 p=vec2(vAt.x,-vAt.z),q_=p-vec2(0.,-46.);float px=max(length(dFdx(p)),length(dFdy(p))),r_=length(q_),row=floor(r_/3.2),fr_=r_/3.2-row,turn_=atan(q_.x,q_.y),along=turn_*(row+.5)*3.2/4.6+.5*mod(row,2.)+.16*sin(fr_*3.14159),col=floor(along),fa=along-col;
float a=hash_(vec2(row,col)),b=hash_(vec2(row,col)+9.1),e1=min(fr_,1.-fr_)*3.2,e2=min(fa,1.-fa)*4.6,edge_=min(e1,e2),w_=.0035,seam=(1.-smoothstep(w_,w_+px*1.2,edge_))*min(1.,w_/px*1.6+.10),thread=mod(row+(fr_>.5?1.:0.),3.)<.5?1.:0.,gold_=(1.-smoothstep(.011,.011+px*1.2,e1))*min(1.,.011/px*1.4+.12)*thread,bevel=1.-smoothstep(.0,.030,edge_);
vec3 at=vec3(p.x,a*9.,p.y),w=flows(at*.55),w2=flows(at.zxy*1.3+b*5.);float f1=dot(w,vec3(1.5,1.,1.1)),f2=dot(w2,vec3(.9,1.3,-1.2)),v1=vein_(sin(f1*1.5+.9*sin(f2*.8)),.035),v2=vein_(sin(f2*2.1+f1),.020),v3=vein_(sin(f2*5.3-f1*2.),.05)*smoothstep(.03,.006,px),cloud=.5+.5*sin(f1*.9+1.)*sin(f2*.6);
vec4 fine=texture2D(grain,vAt.xz*2.3+b*5.);vec3 l=texture2D(ground,vec2((vAt.x-lies.x)/(lies.y-lies.x),(-vAt.z-lies.z)/(lies.w-lies.z))).rgb;
vec3 c=l*.98*(.84+.30*a)*(.90+.18*cloud);c*=mix(vec3(1.),vec3(.62,.56,.66),v1*.7);c*=mix(vec3(1.),vec3(.74,.66,.70),v2*.55);c*=1.-.16*v3;
float nv=clamp(-look.y,0.,1.);vec3 film_=film_of(f1*.33+nv*.8+a);float flash=smoothstep(.62,.95,cloud);c*=mix(vec3(1.),.70+.62*film_,.10+.42*flash);c*=1.-.60*seam;
vec2 lean=(vec2(a,b)-.5)*.0016+(fine.ba-.5)*.0025;float rough=clamp(.050+.05*b+.07*(cloud-.5)+.10*v1,.02,.3);vec2 u=gl_FragCoord.xy/dots_+lean;
float long_=(.018+.30*rough)*mix(.5,1.2,smoothstep(1.,16.,off));vec3 s=vec3(0.);float sum=0.,lod=.4+rough*9.;for(int i=-5;i<=5;i++){float k=float(i)/5.,q=exp(-k*k*2.);vec2 v=u+vec2(0.,k*long_);vec3 h_=open_(textureLod(mirror,clamp(v,.002,.998),lod*(.5+.5*abs(k))).rgb);s+=h_*mix(vec3(1.),vec3(3.2,2.3,1.5),smoothstep(.5,2.2,lum(h_)))*q;sum+=q;}s/=sum;
float F=.20+.72*pow(1.-nv,3.);F*=1.-.5*rough;c=c*(1.-F*.6)+s*F*(1.-.5*seam)+s*bevel*.03*(1.-seam);vec3 g_=(s*.9+l*.5+vec3(.05,.03,.01))*vec3(1.25,.80,.29);c=mix(c,g_,gold_);`;

export default { head, pearl, panes, floor };
